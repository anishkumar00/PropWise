# PropWise - AI-Powered Real Estate Platform

PropWise is a comprehensive real estate web application built for the Indian market, featuring an AI assistant for smart property recommendations, market insights, and interactive property exploration.

---

## 🏛️ Project Architecture

### Frontend (Static Multi-Page Application)
Built strictly with **HTML5, CSS3, and Vanilla JavaScript** (No React/Vite/Next.js frameworks).
- **Home (`index.html`)**: Hero search, featured property cards, value proposition, process guide, AI assistant preview, testimonials, and footer.
- **Properties Listing (`properties.html`)**: Real-time filtering by city, property type, BHK, price budget, status, search keyword, and sorting.
- **Property Details (`property-details.html`)**: Image gallery, detailed specs, amenities, location breakdown, interactive EMI calculator, and agent contact.
- **Dashboard (`dashboard.html`)**: User activity summary, saved properties (wishlist), price alerts, and profile management.
- **AI Assistant Interface (`chatbot.html`)**: Conversational interface with suggested prompts, property card recommendations, and demo fallback.
- **Authentication (`login.html`, `register.html`)**: Authentication flows with client-side form validation and storage.

### Stylesheets (`frontend/css/`)
- `style.css`: Core design system, navy blue (`#0a1628`) & gold (`#c9a84c`) theme, typography, components, and layout.
- `dashboard.css`: Dashboard-specific styles, sidebar, statistics cards, and activity tables.
- `responsive.css`: Breakpoints for desktop, tablet, and mobile layouts.

### JavaScript Modules (`frontend/js/`)
- `main.js`: Global property database, card generator, navbar scroll & toggle, toast notification system, and FastAPI stub clients (`window.API`).
- `properties.js`: Dynamic multi-filter engine, sorting algorithms, pagination, and grid/list view toggles.
- `chatbot.js`: Conversational handler, typing indicators, suggested prompt chips, and intelligent fallback logic.
- `dashboard.js`: Wishlist synchronisation via localStorage, stats recalculation, alert management, and profile editing.

---

## 🐍 Backend Architecture (Prepared Integration)
- **Framework**: Python FastAPI
- **Database**: PostgreSQL
- **ORM**: SQLAlchemy
- **Migrations**: Alembic
- **API Endpoint Stubs**: Configured under `window.API` in `main.js` targeting `http://localhost:8000/api/v1`.

---

## 🚀 Running the Frontend Locally

Since the frontend is built using standard HTML5/CSS3/JavaScript, you can run it using any local static web server.

### Option 1: Python HTTP Server (Recommended)
From the project root:
```bash
python -m http.server 3000 --directory frontend
```
Then visit: [http://localhost:3000](http://localhost:3000)

### Option 2: Node.js `serve` / `http-server`
```bash
npx serve frontend -l 3000
```

### Option 3: Direct Browser Launch
You can also open `frontend/index.html` directly in your web browser.
