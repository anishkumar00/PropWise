"""API v1 endpoints for the Property Recommendation System."""

from fastapi import APIRouter, HTTPException, Query, status

from app.services.recommender import (
    PropertyNotFoundError,
    RecommenderInitializationError,
    list_properties,
    recommend_properties_with_scores,
)

router = APIRouter(prefix="/recommend", tags=["Recommendations"])


@router.get("/properties")
def get_available_properties():
    """Return all available property names for recommendations."""
    try:
        names = list_properties()
        return {"count": len(names), "properties": names}
    except RecommenderInitializationError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc


@router.get("/")
def get_recommendations(
    property_name: str = Query(..., min_length=1, description="Exact PropertyName from dataset"),
    top_n: int = Query(5, description="Number of similar properties to return"),
):
    """Return top_n similar properties for the given property_name."""
    try:
        recommendations = recommend_properties_with_scores(
            property_name=property_name,
            top_n=top_n,
        )
        return {
            "property_name": property_name,
            "top_n": top_n,
            "count": len(recommendations),
            "recommendations": recommendations,
        }
    except PropertyNotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc
    except RecommenderInitializationError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
