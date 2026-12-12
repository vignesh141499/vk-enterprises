# VK Consultancy — Node.js + Express.js Backend

REST API backend for the **VK Consultancy** pre-owned vehicle marketplace (founded by **Vignesh Kumar**).

## Tech Stack
- Node.js & Express.js
- CORS (`cors`) & Environment config (`dotenv`)
- HMAC-SHA256 bearer-token authentication for `/api/admin/*`

## API Endpoints
- `GET /api/health` — Server health check
- `GET /api/about` — Business profile, founder details, story, mission, and counters
- `GET /api/services` — Bilingual list of 8 services
- `GET /api/vehicles` — List, filter (`type`, `brand`, `max_price`, `search`), and sort (`newest`, `price_asc`, `km_asc`) vehicles
- `GET /api/testimonials` — Customer reviews
- `GET /api/faqs` — Frequently asked questions
- `POST /api/sell-requests` — Submit a vehicle valuation request
- `POST /api/contact` — Submit a contact inquiry
- `POST /api/admin/login` — Authenticate owner session
- `POST /api/admin/vehicles`, `PUT /api/admin/vehicles/:id`, `PATCH /api/admin/vehicles/:id/sold`, `DELETE /api/admin/vehicles/:id`
- `GET /api/admin/sell-requests`, `GET /api/admin/contacts`

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and configure `PORT`, `CORS_ORIGIN`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `ADMIN_SECRET`.
3. Start the server:
   ```bash
   npm run dev   # development with nodemon
   npm start     # production
   ```

## Render Deployment
- **Root Directory:** `node-backend` (or deploy as its own repository)
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- Set `CORS_ORIGIN`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `ADMIN_SECRET` in Render Environment Variables.
