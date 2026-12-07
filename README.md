<div align="center">

<img src="frontend/public/favicon.svg" width="68" height="68" alt="TripSynth Logo" />

# TripSynth

### AI Travel Itinerary Planner &amp; Booking Synthesizer

Turn natural-language trip ideas or flight and hotel confirmations into structured, shareable day-by-day itineraries.

<br />

<p>
  <img src="https://skillicons.dev/icons?i=react,vite,tailwind,nodejs,express,mongodb&theme=light" alt="Tech Stack Logos" />
</p>

<p>
  <img src="https://img.shields.io/badge/React-19-18181B?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8-18181B?style=flat-square&logo=vite&logoColor=646CFF" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-18181B?style=flat-square&logo=tailwindcss&logoColor=06B6D4" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Node.js-20+-0D6E6E?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js 20+" />
  <img src="https://img.shields.io/badge/Express-5-0D6E6E?style=flat-square&logo=express&logoColor=white" alt="Express 5" />
  <img src="https://img.shields.io/badge/MongoDB-Atlas-0D6E6E?style=flat-square&logo=mongodb&logoColor=white" alt="MongoDB Atlas" />
  <img src="https://img.shields.io/badge/Gemini_AI-Multimodal-0D6E6E?style=flat-square&logo=googlegemini&logoColor=white" alt="Gemini AI" />
  <img src="https://img.shields.io/badge/Cloudinary-Media-0D6E6E?style=flat-square&logo=cloudinary&logoColor=white" alt="Cloudinary" />
</p>

<p>
  <a href="#features">Features</a> &nbsp;·&nbsp;
  <a href="#architecture">Architecture</a> &nbsp;·&nbsp;
  <a href="#project-structure">Structure</a> &nbsp;·&nbsp;
  <a href="#api-reference">API</a> &nbsp;·&nbsp;
  <a href="#local-setup">Local Setup</a> &nbsp;·&nbsp;
  <a href="#deployment-render">Deployment</a>
</p>

</div>

---

## Features

| Capability                          | Description                                                                                                                                                           |
| :---------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Prompt-to-Itinerary**             | Describe your destination, pace, and interests (or start from quick destination ideas) to generate a complete day-by-day schedule and packing list.                   |
| **Booking PDF &amp; Image Parsing** | Upload flight tickets, boarding passes, or hotel vouchers (`PDF`, `PNG`, `JPG` up to `5 MB`) via Cloudinary and extract confirmation codes, dates, and timelines.     |
| **Resilient Gemini Fallback**       | Automatic retry and model fallback (`gemini-2.5-flash` → `gemini-2.5-flash-lite` → `gemini-2.0-flash`) to handle transient API demand spikes.                         |
| **Editorial Light-Mode UI**         | Warm alabaster (`#FAF9F6`) and ocean teal (`#0D6E6E`) interface with `Instrument Serif` + `Plus Jakarta Sans` typography and an animated cartographic route backdrop. |
| **Interactive &amp; Export-Ready**  | Check off packing items live, copy public share links (`/itinerary/share/:token`), export `.ics` calendar events, or print clean PDFs.                                |
| **Hardened Production Backend**     | JWT authentication, `bcryptjs` password hashing, CORS origin whitelisting, `/health` probe, and exponential-backoff MongoDB connection retries.                       |

---

## Architecture

```mermaid
flowchart LR
  Client["React 19 + Vite + Tailwind v4"] -->|JWT + JSON / FormData| API["Express 5 API"]
  API --> Auth["Auth Middleware & Bcrypt"]
  API --> Cloud["Cloudinary (PDF / Image Storage)"]
  API --> AI["Gemini"]
  API --> DB["MongoDB Atlas (Mongoose 9)"]
```

---

## Project Structure

```text
travel-ai-itinerary/
├── backend/
│   ├── config/          # MongoDB retry connector & Cloudinary storage rules
│   ├── controllers/     # Auth & itinerary business logic
│   ├── middleware/      # JWT verification & deleted-user guard
│   ├── models/          # Mongoose User & Itinerary schemas
│   ├── routes/          # /api/auth and /api/itinerary endpoints
│   ├── utils/           # Gemini multimodal parser & fallback engine
│   ├── .npmrc           # legacy-peer-deps=true for clean cloud installs
│   └── server.js        # Express server, CORS, /health check, and keep-alive
└── frontend/
    ├── public/          # Custom TripSynth SVG favicon
    └── src/
        ├── components/  # BrandMark, Navbar, Footer, AuthShowcase, TravelBackdrop
        ├── context/     # AuthContext for JWT session persistence
        ├── pages/       # Login, Register, Dashboard, ViewItinerary
        └── services/    # Axios client with automatic Bearer token injection
```

---

## API Reference

<details>
<summary><strong>Health &amp; Authentication Endpoints</strong></summary>

| Method | Endpoint             | Auth   | Description                                | Payload                     |
| :----- | :------------------- | :----- | :----------------------------------------- | :-------------------------- |
| `GET`  | `/`                  | Public | Basic API status check                     | —                           |
| `GET`  | `/health`            | Public | Server uptime and MongoDB connection state | —                           |
| `POST` | `/api/auth/register` | Public | Register a new user account                | `{ name, email, password }` |
| `POST` | `/api/auth/login`    | Public | Authenticate user and issue 7-day JWT      | `{ email, password }`       |

</details>

<details open>
<summary><strong>Itinerary Endpoints</strong></summary>

| Method | Endpoint                         | Auth             | Description                                                      |
| :----- | :------------------------------- | :--------------- | :--------------------------------------------------------------- |
| `POST` | `/api/itinerary/generate-prompt` | `Bearer <token>` | Synthesize an itinerary from `{ title, prompt }`                 |
| `POST` | `/api/itinerary/upload`          | `Bearer <token>` | Parse an uploaded `document` (`multipart/form-data`, max `5 MB`) |
| `GET`  | `/api/itinerary/history`         | `Bearer <token>` | Retrieve all saved itineraries for the authenticated user        |
| `GET`  | `/api/itinerary/share/:token`    | Public           | Fetch a read-only shared itinerary by its share token            |

</details>

---

## Local Setup

### Prerequisites

- **Node.js** `>= 20.0.0`
- **MongoDB Atlas** cluster URI
- **Google Gemini** API key
- **Cloudinary** account credentials

### 1. Clone the repository

```bash
git clone https://github.com/Anmol1578/Travel-AI-Itinerary.git
cd Travel-AI-Itinerary
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_random_64_char_secret
GEMINI_API_KEY=your_gemini_api_key
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
FRONTEND_URL=http://localhost:5173
```

Start the API server:

```bash
npm run dev
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

Create `frontend/.env` _(optional locally — defaults to `http://localhost:5000/api`)_:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the Vite dev server:

```bash
npm run dev
```

---

## Deployment (Render)

### Backend Web Service

- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/health`
- **Environment Variables:** Set all keys from `backend/.env` (with `FRONTEND_URL` pointing to your Render Static Site URL and optional `BACKEND_URL` for keep-alive). Ensure MongoDB Atlas **Network Access** permits `0.0.0.0/0`.

### Frontend Static Site

- **Root Directory:** `frontend`
- **Build Command:** `npm install && npm run build`
- **Publish Directory:** `dist`
- **Environment Variable:** `VITE_API_BASE_URL=https://<your-backend-service>.onrender.com/api`
- **Redirects / Rewrites:** Add a **Rewrite** rule `/*` → `/index.html` for client-side routing.
