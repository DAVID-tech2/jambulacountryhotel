# Jambula Country Hotel — Full-Stack Web App, PWA, AI Receptionist & Admin CMS

A production-ready, mobile-first Progressive Web App (PWA) for **Jambula Country Hotel** in **Jinja, Uganda** (*"Reconnect. Refresh. Relax"*).

## Extracted Hotel Contact Details (from Official Banner)
- **Primary Tel / WhatsApp:** `0754 383 359` (`+256 754 383 359`)
- **Secondary Tel:** `0772 221 673`
- **Email:** `info@jambulacountryhotel.com`
- **Location:** Jinja, Uganda

---

## Project Structure
```text
jambula-country-hotel/
├── frontend/               # React + TypeScript + Vite + Tailwind + Framer Motion + PWA
│   ├── public/images/      # Your 4 real Jambula Country Hotel photos (hero-1..4.webp)
│   ├── public/manifest.json
│   ├── public/sw.js        # Service worker for offline PWA shell
│   └── src/
│       ├── components/     # Navbar, Hero, About, Rooms, Dining, Events, Jinja, Gallery, Reviews, Contact, Footer, BookingModal, FloatingWidgets, AIReceptionistWidget
│       ├── context/        # AuthContext (Firebase Auth) & DataContext (Firestore live sync + local fallback)
│       ├── data/           # Default seeded rooms, menu, events, gallery, reviews, AI knowledge
│       ├── lib/            # Firebase client, ImageKit upload helper, UGX/USD & WhatsApp utils
│       └── pages/          # HomePage & AdminPage (/admin CMS)
├── backend/                # Node.js + Express + TypeScript (Render deployment)
│   └── src/
│       ├── index.ts        # /health, /api/chat, /api/imagekit/auth, /api/alerts/*
│       └── services/       # Gemini + Groq AI RAG, Firebase Admin, ImageKit, Nodemailer
└── render.yaml             # One-click Render Blueprint config
```

---

## 1. Local Development

### Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
Health check: `http://localhost:5000/health`

### Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173` (and `http://localhost:5173/admin` for the Admin CMS).

> **Note:** Even before adding Firebase or API keys, the frontend works end-to-end with realistic seeded data, localStorage persistence, a demo Admin CMS login (any email + 4+ character password), and a smart grounded AI Receptionist fallback.

---

## 2. Connect Firebase (Auth + Cloud Firestore)
1. Go to the [Firebase Console](https://console.firebase.google.com/) and create a free-tier project.
2. Enable **Authentication → Sign-in method → Email/Password**, and create your admin user account (e.g. `admin@jambulacountryhotel.com`).
3. Create a **Cloud Firestore** database.
4. Register a **Web App** in Project Settings and copy the config values into `frontend/.env`:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
5. Generate a **Service Account key** (Project Settings → Service accounts → Generate new private key) and paste its single-line JSON into `backend/.env` as `FIREBASE_SERVICE_ACCOUNT_JSON`.

Firestore collections used:
- `site_settings` (doc: `main`)
- `rooms`
- `menu_items`
- `events`
- `gallery`
- `testimonials`
- `ai_knowledge_base`
- `bookings`
- `messages`

---

## 3. Connect ImageKit (Free CDN & Admin Uploads)
1. Create a free account at [ImageKit.io](https://imagekit.io/).
2. Copy your **Public Key**, **Private Key**, and **URL Endpoint**:
   - Add `VITE_IMAGEKIT_PUBLIC_KEY` and `VITE_IMAGEKIT_URL_ENDPOINT` to `frontend/.env`.
   - Add `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`, and `IMAGEKIT_URL_ENDPOINT` to `backend/.env`.
3. Staff can now upload images directly from **Admin CMS → Rooms Manager / Gallery Manager**.

---

## 4. Deploy Backend to Render (Free Tier)
1. Push this repo to GitHub.
2. In [Render](https://render.com/), create a **New Web Service** (or use **Blueprint** to auto-read `render.yaml`).
3. Set Root Directory to `backend`, Build Command to `npm install && npm run build`, Start Command to `npm start`.
4. Add environment variables from `backend/.env.example`:
   - `GEMINI_API_KEY` (free tier from Google AI Studio)
   - `GROQ_API_KEY` (free fallback from console.groq.com)
   - `FRONTEND_URL` (your deployed frontend URL)
   - `FIREBASE_SERVICE_ACCOUNT_JSON`
   - `IMAGEKIT_*` and optional `SMTP_*` variables for booking email alerts.
5. Copy your Render URL (e.g. `https://jambula-api.onrender.com`) and set `VITE_API_BASE_URL` in your frontend host (Vercel / Netlify / Firebase Hosting).

---

## 5. Keep Backend Awake with UptimeRobot (Free)
1. Sign up at [UptimeRobot](https://uptimerobot.com/).
2. Click **Add New Monitor → HTTP(s)**.
3. URL: `https://YOUR-RENDER-URL.onrender.com/health`
4. Monitoring Interval: **Every 5 minutes**.
This keeps the free Render server warm so the **Jambula Receptionist** AI responds instantly.

---

## 6. Mobile Money Configuration
Go to `/admin` → **Site Content (CMS)** to update your live **MTN MoMo Merchant Code**, **Airtel Money Merchant Code**, **USD Exchange Rate**, phone numbers, and hero copy — changes immediately reflect on the website and in the AI Receptionist's responses.
