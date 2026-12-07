"""Property Recommendation System service preserving the original notebook algorithm."""

from __future__ import annotations

import ast
import json
import logging
import re
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import StandardScaler

from app.core.config import BACKEND_DIR

logger = logging.getLogger(__name__)

DATASET_PATH: Path = BACKEND_DIR / "ml_artifacts" / "appartments.csv"


class RecommenderInitializationError(RuntimeError):
    """Raised when the recommendation dataset or matrices fail to initialize."""


class PropertyNotFoundError(LookupError):
    """Raised when a requested property name does not exist in the dataset."""


# Module-level cached state (initialized once at startup)
_df: pd.DataFrame | None = None
_property_names: list[str] = []
_name_to_pos: dict[str, int] = {}
_cosine_sim_matrix: np.ndarray | None = None


def _extract_list(value: Any) -> list[str]:
    """Extract facility strings using the original regex parsing logic."""
    if pd.isna(value):
        return []
    return re.findall(r"'(.*?)'", str(value))


def _refined_parse_modified_v2(detail_str: Any) -> dict[str, Any]:
    """Parse PriceDetails JSON per BHK category (preserving Lakhs-to-Crores conversion)."""
    if pd.isna(detail_str):
        return {}
    try:
        details = json.loads(str(detail_str).replace("'", '"'))
    except Exception:
        return {}

    extracted: dict[str, Any] = {}
    for bhk, detail in details.items():
        if not isinstance(detail, dict):
            continue
        extracted[f"building type_{bhk}"] = detail.get("building_type")

        area = str(detail.get("area", ""))
        area_parts = area.split("-")
        if len(area_parts) == 1:
            try:
                val = float(area_parts[0].replace(",", "").replace(" sq.ft.", "").strip())
                extracted[f"area low {bhk}"] = val
                extracted[f"area high {bhk}"] = val
            except ValueError:
                extracted[f"area low {bhk}"] = None
                extracted[f"area high {bhk}"] = None
        elif len(area_parts) == 2:
            try:
                extracted[f"area low {bhk}"] = float(
                    area_parts[0].replace(",", "").replace(" sq.ft.", "").strip()
                )
                extracted[f"area high {bhk}"] = float(
                    area_parts[1].replace(",", "").replace(" sq.ft.", "").strip()
                )
            except ValueError:
                extracted[f"area low {bhk}"] = None
                extracted[f"area high {bhk}"] = None

        price_range = str(detail.get("price-range", ""))
        price_parts = price_range.split("-")
        if len(price_parts) == 2:
            try:
                low_val = float(
                    price_parts[0]
                    .replace("₹", "")
                    .replace(" Cr", "")
                    .replace(" L", "")
                    .strip()
                )
                high_val = float(
                    price_parts[1]
                    .replace("₹", "")
                    .replace(" Cr", "")
                    .replace(" L", "")
                    .strip()
                )
                if "L" in price_parts[0]:
                    low_val /= 100
                if "L" in price_parts[1]:
                    high_val /= 100
                extracted[f"price low {bhk}"] = low_val
                extracted[f"price high {bhk}"] = high_val
            except ValueError:
                extracted[f"price low {bhk}"] = None
                extracted[f"price high {bhk}"] = None

    return extracted


def _distance_to_meters(distance_str: Any) -> float | None:
    """Convert distance strings (Km/KM/Meter/meter) into meters."""
    try:
        s = str(distance_str)
        if "Km" in s or "KM" in s:
            return float(s.split()[0]) * 1000
        if "Meter" in s or "meter" in s:
            return float(s.split()[0])
        return None
    except Exception:
        return None


def initialize_recommender(dataset_path: Path | None = None) -> int:
    """Load appartments.csv once and precompute all three similarity matrices."""
    global _df, _property_names, _name_to_pos, _cosine_sim_matrix

    path = dataset_path or DATASET_PATH
    if not path.exists():
        logger.error("Recommendation dataset not found at %s", path)
        raise RecommenderInitializationError("Recommendation dataset file is missing.")

    try:
        raw_df = pd.read_csv(path)
        if 22 in raw_df.index:
            df = raw_df.drop(22).reset_index(drop=True)
        else:
            df = raw_df.reset_index(drop=True)

        required_cols = {
            "PropertyName",
            "PropertySubName",
            "Link",
            "PriceDetails",
            "TopFacilities",
            "LocationAdvantages",
        }
        missing_cols = required_cols - set(df.columns)
        if missing_cols:
            raise RecommenderInitializationError(
                f"Dataset is missing required columns: {sorted(missing_cols)}"
            )

        # 1. TopFacilities -> TF-IDF + cosine_sim1
        facilities_lists = df["TopFacilities"].apply(_extract_list)
        facilities_str = facilities_lists.apply(" ".join)
        tfidf_vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2))
        tfidf_matrix = tfidf_vectorizer.fit_transform(facilities_str)
        cosine_sim1 = cosine_similarity(tfidf_matrix, tfidf_matrix)

        # 2. PriceDetails -> parsed features + OHE + StandardScaler + cosine_sim2
        data_refined: list[dict[str, Any]] = []
        for _, row in df.iterrows():
            features = _refined_parse_modified_v2(row["PriceDetails"])
            features["PropertyName"] = row["PropertyName"]
            data_refined.append(features)

        df_final_refined_v2 = pd.DataFrame(data_refined).set_index("PropertyName")
        if "building type_Land" in df_final_refined_v2.columns:
            df_final_refined_v2["building type_Land"] = df_final_refined_v2[
                "building type_Land"
            ].replace({"": "Land"})

        categorical_columns = df_final_refined_v2.select_dtypes(
            include=["object", "string"]
        ).columns.tolist()
        ohe_df = pd.get_dummies(
            df_final_refined_v2, columns=categorical_columns, drop_first=True
        ).fillna(0)
        ohe_df_normalized = StandardScaler().fit_transform(ohe_df)
        cosine_sim2 = cosine_similarity(ohe_df_normalized)

        # 3. LocationAdvantages -> distances in meters + fillna(54000) + StandardScaler + cosine_sim3
        location_matrix: dict[int, dict[str, float | None]] = {}
        for idx, row in df.iterrows():
            value = row["LocationAdvantages"]
            if pd.isna(value):
                location_matrix[int(idx)] = {}
                continue
            try:
                data = ast.literal_eval(str(value))
                distances = {
                    loc: _distance_to_meters(dist) for loc, dist in data.items()
                }
                location_matrix[int(idx)] = distances
            except Exception:
                logger.warning("Failed to parse LocationAdvantages at row %s", idx)
                location_matrix[int(idx)] = {}

        location_df = pd.DataFrame.from_dict(location_matrix, orient="index").reindex(
            df.index
        )
        location_df = location_df.fillna(54000)
        location_df_normalized = StandardScaler().fit_transform(location_df)
        cosine_sim3 = cosine_similarity(location_df_normalized)

        # 4. Exact combined similarity formula from notebook Cell 46
        combined_matrix = 30 * cosine_sim1 + 20 * cosine_sim2 + 8 * cosine_sim3

        _df = df
        _property_names = df["PropertyName"].astype(str).tolist()
        _name_to_pos = {name: pos for pos, name in enumerate(_property_names)}
        _cosine_sim_matrix = combined_matrix

        logger.info(
            "PropWise recommender initialized with %d properties.", len(_property_names)
        )
        return len(_property_names)
    except RecommenderInitializationError:
        raise
    except Exception as exc:
        logger.exception("Failed to initialize PropWise recommender")
        raise RecommenderInitializationError(
            "Failed to initialize recommendation engine from dataset."
        ) from exc


def _ensure_initialized() -> None:
    if _df is None or _cosine_sim_matrix is None:
        initialize_recommender()


def list_properties() -> list[str]:
    """Return all available property names in dataset order."""
    _ensure_initialized()
    return list(_property_names)


def recommend_properties_with_scores(
    property_name: str, top_n: int = 5
) -> list[dict[str, Any]]:
    """Return top_n similar properties for property_name using positional indexing."""
    _ensure_initialized()
    assert _df is not None and _cosine_sim_matrix is not None

    if property_name not in _name_to_pos:
        raise PropertyNotFoundError(f"Property '{property_name}' not found.")

    if top_n < 1 or top_n >= len(_property_names):
        raise ValueError(
            f"top_n must be between 1 and {len(_property_names) - 1}."
        )

    pos = _name_to_pos[property_name]
    sim_scores = list(enumerate(_cosine_sim_matrix[pos]))
    sorted_scores = sorted(sim_scores, key=lambda x: x[1], reverse=True)

    # Exclude the selected property itself
    filtered = [(idx, score) for idx, score in sorted_scores if idx != pos][:top_n]

    results: list[dict[str, Any]] = []
    for idx, score in filtered:
        row = _df.iloc[idx]
        results.append(
            {
                "PropertyName": str(row["PropertyName"]),
                "SimilarityScore": round(float(score), 6),
                "PropertySubName": None
                if pd.isna(row["PropertySubName"])
                else str(row["PropertySubName"]),
                "Link": None if pd.isna(row["Link"]) else str(row["Link"]),
                "PriceDetails": None
                if pd.isna(row["PriceDetails"])
                else str(row["PriceDetails"]),
            }
        )
    return results
