# TripSynth — AI Travel Itinerary Planner

**TripSynth** is a full-stack MERN + Gemini AI travel planning studio that turns either a natural-language trip prompt or an uploaded booking confirmation (flight ticket, hotel voucher, or PDF/image) into a structured, shareable day-by-day itinerary.

---

## Features

- **Dual AI Synthesis**
  - **Prompt-to-Itinerary:** Describe your destination, pace, and interests (or pick from quick destination ideas) to generate a day-by-day plan and tailored packing checklist.
  - **Booking PDF & Image Extraction:** Upload flight tickets, hotel vouchers, or confirmation screenshots (PDF, PNG, JPG up to 5 MB) via Cloudinary + Gemini multimodal parsing to extract confirmation numbers, dates, and travel timelines.
  - **Resilient AI Fallback:** Automatic retry and model fallback (`gemini-2.5-flash` → `gemini-2.5-flash-lite` → `gemini-2.0-flash`) during transient API demand spikes.
- **Editorial Light-Mode Workspace**
  - Warm alabaster (`#FAF9F6`) and ocean teal (`#0D6E6E`) design with `Instrument Serif` + `Plus Jakarta Sans` typography and an animated cartographic flight-route backdrop.
  - Searchable and sortable trip library with live trip, day, and booking counters.
- **Interactive Itinerary & Exports**
  - Interactive packing checklist with completion tracking.
  - One-click **Copy share link** (`/itinerary/share/:token`), **Add to calendar (`.ics`)** export, and print-ready **PDF** layout.
- **Production-Ready Backend**
  - JWT authentication with `bcryptjs` password hashing and CORS origin whitelisting.
  - Automatic MongoDB connection retry with exponential backoff and a `/health` endpoint for Render monitoring.

---

## Tech Stack

| Layer          | Technologies                                              |
| :------------- | :-------------------------------------------------------- |
| **Frontend**   | React 19, Vite 8, Tailwind CSS v4, React Router v7, Axios |
| **Backend**    | Node.js (`>=20`), Express 5, Mongoose 9, JWT, Bcrypt.js   |
| **AI & Media** | Google Gemini API (`@google/genai`), Cloudinary, Multer   |
| **Database**   | MongoDB Atlas                                             |

---

## Project Structure

```text
travel-ai-itinerary/
├── backend/
│   ├── config/          # MongoDB retry connection & Cloudinary upload config
│   ├── controllers/     # Auth & itinerary request handlers
│   ├── middleware/      # JWT route protection
│   ├── models/          # Mongoose User & Itinerary schemas
│   ├── routes/          # /api/auth and /api/itinerary routers
│   ├── utils/           # Gemini AI synthesis & fallback engine
│   ├── .npmrc           # legacy-peer-deps=true for Render installs
│   └── server.js        # Express app, /health check, and keep-alive
└── frontend/
    ├── public/          # Custom TripSynth SVG favicon
    └── src/
        ├── components/  # BrandMark, Navbar, Footer, AuthShowcase, TravelBackdrop
        ├── context/     # AuthContext (JWT session state)
        ├── pages/       # Login, Register, Dashboard, ViewItinerary
        └── services/    # Axios client with automatic auth header injection
```

---

## API Reference

### Health

| Method | Endpoint  | Description                                        |
| :----- | :-------- | :------------------------------------------------- |
| `GET`  | `/`       | Basic API status check                             |
| `GET`  | `/health` | Returns server uptime and MongoDB connection state |

### Authentication

| Method | Endpoint             | Description                      | Body                        |
| :----- | :------------------- | :------------------------------- | :-------------------------- |
| `POST` | `/api/auth/register` | Create a new user account        | `{ name, email, password }` |
| `POST` | `/api/auth/login`    | Authenticate user and return JWT | `{ email, password }`       |

### Itineraries

| Method | Endpoint                         | Auth       | Description                                                 |
| :----- | :------------------------------- | :--------- | :---------------------------------------------------------- |
| `POST` | `/api/itinerary/generate-prompt` | Bearer JWT | Generate itinerary from `{ title, prompt }`                 |
| `POST` | `/api/itinerary/upload`          | Bearer JWT | Parse uploaded `document` (`multipart/form-data`, max 5 MB) |
| `GET`  | `/api/itinerary/history`         | Bearer JWT | Fetch all itineraries for the signed-in user                |
| `GET`  | `/api/itinerary/share/:token`    | Public     | Fetch a shared itinerary by token                           |

---

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/Anmol1578/Travel-AI-Itinerary.git
cd Travel-AI-Itinerary
```

### 2. Configure and start the Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
FRONTEND_URL=http://localhost:5173
```

Start the development server:

```bash
npm run dev
```

### 3. Configure and start the Frontend

```bash
cd ../frontend
npm install
```

Create `frontend/.env` (optional locally—defaults to `http://localhost:5000/api`):

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start Vite:

```bash
npm run dev
```

---

## Deployment Notes (Render)

- **Backend Web Service:** Root directory `backend`, Build Command `npm install`, Start Command `npm start`. Add all environment variables from `backend/.env` plus `BACKEND_URL` (optional self-ping keep-alive) in Render's **Environment** tab, and allow `0.0.0.0/0` in MongoDB Atlas **Network Access**.
- **Frontend Static Site:** Root directory `frontend`, Build Command `npm install && npm run build`, Publish Directory `dist`, with `VITE_API_BASE_URL` pointing to your Render backend `/api` URL and a rewrite rule (`/*` → `/index.html`).
