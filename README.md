# VK Enterprises — Pre-Owned Vehicle Marketplace

**VK Enterprises** (founded by **Vignesh Kumar**) is a bilingual (**Tamil + English**) full-stack web application for buying and selling verified second-hand bikes, scooters, cars, and commercial vehicles across Tamil Nadu.

## Website Routes

- **`/`** — Home page with maroon-and-gold hero banner, quick vehicle search (`Type`, `Brand`, `Budget`), featured verified vehicles, highlight cards, and customer testimonials carousel.
- **`/vehicles`** and **`/buy`** — Full vehicle catalog with category tabs (`All`, `Bikes`, `Cars`, `Scooters`, `Commercial`), search input, dynamic brand filter, max budget filter, sorting, verified/sold badges, and pre-filled WhatsApp enquiry buttons.
- **`/sell`** — Validated vehicle valuation request form with optional photo URL or image upload + live thumbnail preview, 3-step selling guide, and thank-you modal.
- **`/about`** and **`/services`** — Company introduction, founder story, animated statistics counters (`500+`, `400+`, `10+`, `100%`), and 8 service cards.
- **`/faq`** — Expandable FAQ accordion loaded from the backend API.
- **`/contact`** — Business contact details, validated contact form saved to the database, Call/WhatsApp links, and embedded Tamil Nadu map.
- **`/admin`** — Hidden token-authenticated owner dashboard to add, edit, delete (with confirmation), or mark vehicles as sold, and view submitted sell requests and contact messages.

## Features

- **Bilingual Tamil & English UI (`தமிழ் | English`)** with Indian Rupee (`₹`) pricing and `KolamDivider` visual accents.
- **Responsive Layout**: Desktop navigation with active route highlight, mobile hamburger drawer, sticky mobile `Call Now` bar, and floating WhatsApp / Back-to-top buttons.
- **FastAPI REST API & Database Seeding**: Filterable/sortable vehicle queries, validated sell-request and contact endpoints, HMAC-signed bearer-token admin authentication, and automatic first-run seeding (8 sample vehicles, 4 testimonials, and 6 FAQs).

## Technology Stack

- **Frontend**: React 18 (UMD), Babel Standalone, Tailwind CSS (CDN), Google Fonts (`Noto Sans Tamil` and `Poppins`)
- **Backend**: FastAPI (Python), Pydantic, Uvicorn
- **Database**: MongoDB via PyMongo (with an automatic local JSON fallback when MongoDB is unavailable in development)
- **Hosting / Serverless**: Vercel (`vercel.json` + Python entrypoint at `api/index.py`)

## Project Structure

```text
vicky projects/
├── api/
│   └── index.py           # Vercel Python serverless entrypoint exporting FastAPI app
├── backend/
│   ├── main.py            # FastAPI app, API routes, auth, and SPA route serving
│   ├── db.py              # MongoDB connection, local JSON fallback, and seed data
│   └── requirements.txt   # Backend Python package list
├── frontend/
│   ├── index.html         # HTML shell, theme CSS variables, fonts, and CDN scripts
│   └── app.jsx            # Multi-page React frontend and /admin dashboard
├── .env.example           # Safe environment variable template (names only)
├── .gitignore             # Excludes .env files, local DB files, caches, and build artifacts
├── requirements.txt       # Root Python dependencies for Vercel
├── vercel.json            # Vercel rewrites for /api/* and frontend routes
└── README.md              # Project documentation
```

## Local Setup

1. **Install Python dependencies**
   ```bash
   pip install -r backend/requirements.txt
   ```

2. **Configure environment variables**
   Copy `.env.example` to `backend/.env` and fill in your own values:
   - `MONGO_URI` — MongoDB connection string (or local MongoDB URI; if unavailable locally, the app falls back to `backend/data/db.json`)
   - `MONGO_DB` — Database name
   - `ADMIN_USERNAME` — Owner login username for `/admin`
   - `ADMIN_PASSWORD` — Strong owner login password for `/admin`
   - `ADMIN_SECRET` — Secret key used to sign admin session tokens

   > **Security Notice:** Never commit or upload `backend/.env`, any `.env.*` files, or private database files (`backend/data/db.json`) to GitHub. These paths are excluded by `.gitignore`.

3. **Run the application locally**
   ```bash
   uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8000
   ```

4. **Open in browser**
   - Public website: `http://127.0.0.1:8000`
   - Admin panel: `http://127.0.0.1:8000/admin`

## Vercel Deployment

The repository includes `vercel.json`, `api/index.py`, and root `requirements.txt` to route `/api/*` requests to FastAPI and serve the frontend routes.

Before deploying to Vercel:
1. Configure `MONGO_URI` (e.g., a MongoDB Atlas connection string), `MONGO_DB`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `ADMIN_SECRET` in **Vercel Project Settings → Environment Variables**.
   *(A persistent cloud MongoDB URI is required in production because serverless `/tmp` storage is ephemeral across cold starts.)*
2. Ensure your MongoDB Atlas network access allows connections from Vercel.
3. Update `allow_origins` in `backend/main.py` to restrict CORS to your deployed domain.
