# Community Hero AI – Autonomous Hyperlocal Civic Intelligence Platform

An intelligent, multi-agent civic intelligence platform submitted for the Google AI Hackathon. This platform functions as an **Autonomous Civic AI Agent** to help citizens identify, verify, prioritize, track, and resolve community infrastructure and public safety hazards with minimal manual overhead.

---

## 🌌 Project Overview & Vision

Traditional municipal systems rely on manual complaint filings, slow routing channels, and lack transparent prioritization structures. **Community Hero AI** replaces bureaucratic delay with an automated, multi-agent grid powered by **Google Gemini 2.5 Flash**. 

Citizens capture a photo of a hazard—such as potholes, water leaks, or broken streetlights—and the platform autonomously coordinates classification, duplicate scouting, hazard scoring, municipal department routing, SLA resolution monitoring, and predictive analysis.

---

## 🛡️ The Core Problem

1. **Slow Human Triage**: Manual reviews of civic reports take days to categorize and route to correct departments.
2. **Duplicity & Spam**: Multiple residents submit tickets for the same incident, cluttering department pipelines.
3. **Ineffective Prioritization**: Critical safety issues (e.g., sparking electrical lines near schools) get lost behind low-priority queries.
4. **Bureaucratic Black Hole**: Citizens have no transparent view of the resolution timeline, decreasing civic engagement.

---

## 🛠️ The Solution: Multi-Agent Cluster Architecture

The core of the application revolves around **five intelligent autonomous agents** communicating through real-time Firestore pipelines:

```
                  ┌──────────────────────────────┐
                  │      Citizen Uploads Proof   │
                  └──────────────┬───────────────┘
                                 │
                        [1. Vision Agent]
                                 │
                  ┌──────────────▼───────────────┐
                  │     Detects Category,        │
                  │   Severity, Hazards via AI   │
                  └──────────────┬───────────────┘
                                 │
                        [2. Scout Agent]
                                 │
                  ┌──────────────▼───────────────┐
                  │  Geo-scans 500m for duplicates│
                  │   & clusters nearby tickets  │
                  └──────────────┬───────────────┘
                                 │
                       [3. Priority Agent]
                                 │
                  ┌──────────────▼───────────────┐
                  │  Computes continuous risk     │
                  │  index (schools/density etc) │
                  └──────────────┬───────────────┘
                                 │
                      [4. Resolution Agent]
                                 │
                  ┌──────────────▼───────────────┐
                  │ Registers 3,7,14-day timers  │
                  │ & triggers automated escalations│
                  └──────────────┬───────────────┘
                                 │
                       [5. Insight Agent]
                                 │
                  ┌──────────────▼───────────────┐
                  │ Forecasts hotspot patterns,   │
                  │ weekly summaries & department│
                  │           workloads          │
                  └──────────────────────────────┘
```

1. **Vision Agent (Gemini 2.5 Multimodal)**: Analyzes uploaded media to recognize the exact anomaly, assess hazard characteristics, and predict severity.
2. **Scout Agent (Browser GPS + Firestore Geocoding)**: Resolves coordinates, translates them into precise local addresses, and sweeps the local radius to prevent duplicate complaints.
3. **Priority Agent (Algorithmic Risk Core)**: Constantly recalculates a dynamic 0-100 severity index weighting variables such as population density, road classification, and public factors (schools, parks).
4. **Resolution Agent (Automated SLA Monitor)**: Implements automated reminders, priority escalations after 7 days, and formal Overdue state warnings after 14 days of unresolved status.
5. **Insight Agent (Predictive Analyst)**: Provides aggregate summaries, identifies historical correlations, and flags emerging hotspots.

---

## 🚀 Tech Stack & Google Integration

### Google Technologies Used
* **Gemini 2.5 Flash SDK (`@google/genai`)**: Orchestrates multimodal visual analysis, natural language conversational chat, and city strategic analytics.
* **Google Cloud Project Firebase (Firestore)**: Powers real-time, low-latency document and collection syncing.
* **Firebase Authentication**: Facilitates secure anonymous credential provisioning for instant testing.
* **Browser Geolocation API**: Captures instant mobile/desktop positioning for precise spatial mapping.

### Frontend & Visual System
* **React 19 & TypeScript**: Component architectures with absolute type safety.
* **Vite & esbuild**: Bundlers for instant, lightning-fast compilation and static asset compiling.
* **Tailwind CSS**: Custom modern styling with responsive design guidelines and glassmorphic panels.
* **Recharts & D3**: Interactive visualization engines for municipal dashboard metrics.
* **Lucide Icons**: Cohesive vector iconography system.

---

## 📂 Modular Project Structure

```
/
├── server.ts               # Express Backend API Proxy (Gemini Gateway)
├── src/
│   ├── main.tsx            # React Entry Point
│   ├── App.tsx             # Main Civic Dashboard Cockpit & Tab Navigation
│   ├── types/
│   │   └── index.ts        # Global TypeScript interfaces & types
│   ├── services/
│   │   ├── firebase.ts     # Firebase initializers, SF Center & Seeding Engines
│   │   └── api.ts          # Express API server connectors (Vision, Chat, Insights)
│   └── components/
│       ├── LandingPage.tsx       # Immersive platform landing page with statistics
│       ├── FallBackMap.tsx       # Vector-based visual SF map with responsive pin click
│       ├── ReportModal.tsx       # End-to-end report wizard with Vision analysis
│       ├── FloatingChat.tsx      # Draggable floating Gemini conversational chatbot
│       ├── ChartsDashboard.tsx   # Recharts reporting dashboard with department workloads
│       ├── UserGamification.tsx  # Gamified profile with badges, rank and leaderboards
│       └── AdminPanel.tsx        # Council admin panel for reviewing, updating & exporting
├── package.json            # Deployment configuration and project dependencies
└── tsconfig.json           # Strict TypeScript configuration parameters
```

---

## 💎 Design Highlights

* **Humanistic Tone**: Humble, literal human labels. No technical jargon, fake terminal telemetry, or simulated status tickers.
* **Glassmorphic Cockpits**: Clean borders, light backgrounds, rich spacing, and elegant Inter/Grotesk typography pairings.
* **Seeded Active Environment**: Automatically generates a robust active city map with 7 issues, comments, upvotes, and real-time logs on startup so the platform never appears empty.
* **Interactive Fallback Map**: Highly optimized vector-drawn map of San Francisco featuring zoom, pan, coordinates click, and hover cues, rendering flawlessly without dependency errors.

---

## ⚡ Setup & Local Development

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment**:
   Copy `.env.example` to `.env` and fill in your secrets:
   ```env
   GEMINI_API_KEY="YOUR_GOOGLE_AI_STUDIO_KEY"
   ```

3. **Launch Dev Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` to preview the live application.
