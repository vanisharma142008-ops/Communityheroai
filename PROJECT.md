# Project Description & Documentation: Community Hero AI

*This document contains the complete detailed project description, workflows, and diagrams. You can copy this content directly into your Google Doc submission.*

**Google Doc Link:** [Google Doc Submission Link (Placeholder - Insert your link here)]

---

## 📖 1. Problem Statement

Modern municipal administrations struggle with outdated, slow, and non-transparent citizen reporting tools. When citizens encounter public hazards—such as dangerous potholes, broken streetlights, gas/water leaks, or illegal garbage dumping—they face several critical friction points:

1. **Slow Human Triage & Manual Routing**: Reports are often collected via phone calls, static web forms, or emails. Municipal staff must manually review each report, categorize it, and forward it to the appropriate department. This manual triage takes days or weeks, delaying urgent repairs.
2. **Ticket Duplicity & Spam**: During a major issue (e.g., a burst water main on a busy street), multiple residents file independent complaints. This flood of identical tickets clogs municipal database pipelines, making it extremely difficult for administrative staff to identify new, distinct hazards.
3. **Ineffective Risk-Based Prioritization**: In typical ticket systems, complaints are handled on a "first-come, first-served" basis. A minor aesthetic issue can be addressed before a critical public safety hazard (like an exposed electrical cable near a playground or school zone) simply because it was reported earlier.
4. **Bureaucratic Black Hole**: Citizens feel disconnected because there is no transparent tracking system. Once a report is submitted, there is zero visibility into who is assigned to it, what action is being taken, or when it will be resolved. This lack of transparency erodes trust and lowers civic engagement.

---

## 💡 2. Selected Solution Overview

**Community Hero AI** is an autonomous, multi-agent civic intelligence platform designed to replace administrative bottlenecks with an automated, hyper-local coordination network. Powered by **Google Gemini 2.5 Flash**, the system serves as a 24/7 autonomous municipal coordinator.

### How It Works:
- **Instant Photo Analysis**: A citizen snaps a picture of a municipal issue. The platform instantly analyzes the image using multimodal AI to classify the issue, assess the level of severity, and extract hazard information.
- **Auto-Deduplication & Clustering**: Instead of flooding municipal queues, the platform automatically scans the local geographic radius of the issue. If it finds a matching report within 500 meters, it clusters them, upvoting the existing issue and adding the new report as verified proof.
- **Dynamic Civic Threat Indexing**: The system doesn't rely on arbitrary priority levels. It calculates a dynamic 0-100 hazard priority score based on proximity to vulnerable locations (schools, hospitals), road density, and real-time community upvotes.
- **Real-Time Public Cockpit**: Citizens can track every ticket on an interactive vector map of the city. A transparent audit trail logs exactly which autonomous agent did what, from initial classification to final resolution.

---

## ✨ 3. Key Features

### 🗺️ A. Interactive Vector-Based City Cockpit
- Custom-drawn vector map of San Francisco showing all active, pending, and resolved issues.
- Real-time geocoding and reverse-geocoding coordinates.
- Dynamic color-coded pins reflecting hazard severity (Critical = Red, High = Orange, Medium = Yellow, Low = Green).
- Detailed issue inspect sidebar featuring a timeline, community upvotes, and status actions.

### 🧠 B. The Five Autonomous AI Agents
1. **Vision Agent (Gemini 2.5 Multimodal)**:
   - Processes uploaded images instantly.
   - Detects the issue category (e.g., Pothole, Water Leak, Broken Streetlight, Sewage, Garbage).
   - Generates an automated descriptive summary, estimates hazard levels, and suggests the target municipal department.
2. **Scout Agent (Spatial De-duplicator)**:
   - Captures browser GPS and resolves exact street addresses.
   - Scans a 500m geohash radius to discover duplicate reports.
   - Automatically clusters overlapping reports to keep the pipeline clean.
3. **Priority Agent (Algorithmic Risk Core)**:
   - Computes a continuous Civic Threat Index (0 to 100).
   - Dynamically weights factors: `Severity Weight` + `Vulnerability Modifier (School proximity)` + `Density Modifier` + `Community Weight (Upvotes)`.
4. **Resolution Agent (Automated SLA Monitor)**:
   - Sets a resolution timer based on severity (e.g., 3 days for Critical, 7 days for High, 14 days for Medium/Low).
   - Triggers automatic priority escalation and formal alert statuses when deadlines are missed.
5. **Insight Agent (Predictive Analyst)**:
   - Evaluates historical municipal data in real-time.
   - Generates weekly aggregate reports, forecasts future hotspot spikes (e.g., pothole spikes due to weather, sewage bottlenecks), and identifies high-workload departments.

### 💬 C. Interactive AI Assistant (City Hero Chatbot)
- A conversational floating chatbot that helps residents answer local safety questions, search active tickets, or learn how to file complaints.
- Implements robust local fallback processing when Gemini API keys exceed quotas.

### 📊 D. Municipal Insights & Trend Graphs
- Beautiful visual analytics powered by **Recharts** and **D3**.
- Real-time bar charts mapping active department workloads.
- Pie charts showing category distribution across the city.
- Area charts displaying historical reporting vs. resolution trends.

---

## 🛠️ 4. Technologies Used

- **Frontend Core**: React 19, TypeScript, Vite, esbuild (for lightning-fast compilation and static asset compiling)
- **Styling**: Tailwind CSS (for modern UI, glassmorphic panels, and custom-designed responsive screens)
- **Visualization**: Recharts & D3 (to render clear, highly legible civic metrics, distributions, and trends)
- **State & Routing**: React Context and Client-Side State Router (Single-Page View Controller)
- **Icons**: Lucide Icons (unified vector iconography system)
- **Backend API Server**: Node.js & Express (proxies LLM calls, handles static assets, and runs development middleware)

---

## 🌐 5. Google Technologies Utilized

1. **Google Gemini 2.5 Flash SDK (`@google/genai`)**:
   - Handles advanced multimodal vision tasks (image recognition, object and safety detection).
   - Generates conversational responses for the neighborhood helper chatbot.
   - Synthesizes complex database parameters into executive municipal trend insights.
2. **Google Cloud Project & Firebase (Firestore)**:
   - Serves as the central real-time database.
   - Enables instant synchronization of issue updates, status updates, community comments, and upvotes between citizens and administrators.
3. **Firebase Authentication**:
   - Securely provisions instant anonymous credentials to let citizens test features without onboarding friction.
4. **Chrome / Android Geolocation Web APIs**:
   - Integrates hardware-level location awareness to place report pins exactly where hazards occur.

---

## 📐 6. Detailed Workflows & Diagrams

### 🔄 A. End-to-End Report Submission Workflow (Citizen View)
When a citizen snaps a photo of a hazard and submits a report, the request travels through a multi-stage pipeline:

```
[ Citizen Action ]
        │
        ▼
 ┌──────────────┐
 │ Upload Photo │ ───► Captures browser GPS coordinates
 └──────┬───────┘
        │
        ▼
 ┌────────────────────────────────────────────────────────┐
 │ 1. Vision Agent (Gemini 2.5 Multimodal)                │
 │    - Classifies issue (e.g. "Pothole")                 │
 │    - Rates Initial Severity (Critical/High/Med/Low)    │
 │    - Generates descriptive title & summary             │
 └──────────────────────┬─────────────────────────────────┘
                        │
                        ▼
 ┌────────────────────────────────────────────────────────┐
 │ 2. Scout Agent (Deduplication Check)                   │
 │    - Scans 500m radius of GPS coordinates              │
 │    - IF duplicate found: Increment upvote/verify count │
 │    - IF new issue: Create new issue document            │
 └──────────────────────┬─────────────────────────────────┘
                        │
                        ▼
 ┌────────────────────────────────────────────────────────┐
 │ 3. Priority Agent (Civic Threat Assessment)            │
 │    - Checks proximity to Schools/Hospitals (+20 pts)   │
 │    - Factors in area density and community reports     │
 │    - Generates dynamic Civic Threat Index (0-100)      │
 └──────────────────────┬─────────────────────────────────┘
                        │
                        ▼
 ┌────────────────────────────────────────────────────────┐
 │ 4. Resolution Agent (SLA Registration)                 │
 │    - Commits SLA countdown (e.g., Critical = 72 hours) │
 │    - Saves issue to Firestore collection               │
 └──────────────────────┬─────────────────────────────────┘
                        │
                        ▼
 ┌────────────────────────────────────────────────────────┐
 │ 5. Real-Time Map & Dashboard Refresh                  │
 │    - Pin appears instantly for all users               │
 └────────────────────────────────────────────────────────┘
```

---

### 🛡️ B. Resolution SLA Escalation Workflow (Resolution Agent)
The Resolution Agent continuously runs background checks on active issues to ensure municipal accountability:

```
                  ┌───────────────────────────────┐
                  │ Issue Saved in Active State   │
                  └──────────────┬────────────────┘
                                 │
                        [SLA Timer Starts]
                                 │
                  ┌──────────────▼────────────────┐
                  │  Has target duration passed?  │
                  └──────────────┬────────────────┘
                                 │
                   ┌─────────────┴─────────────┐
                   │                           │
                   ▼ (No)                      ▼ (Yes - Unresolved)
        ┌─────────────────────┐     ┌────────────────────────────────────┐
        │ Keep in active queue │     │ SLA Breach Triggered               │
        └─────────────────────┘     └──────────────────┬─────────────────┘
                                                       │
                                                       ▼
                                    ┌────────────────────────────────────┐
                                    │ Resolution Agent:                  │
                                    │ - Overdue alarm flag turned ON     │
                                    │ - Priority Index bumped (+15 pts)  │
                                    │ - Re-routed to senior supervisor   │
                                    └──────────────────┬─────────────────┘
                                                       │
                                                       ▼
                                    ┌────────────────────────────────────┐
                                    │ Appears on Admin Console           │
                                    │ highlighted with red SLA Breach tags│
                                    └────────────────────────────────────┘
```

---

### 📊 C. Civic Analytics Workflow (Insight Agent)
The Insight Agent processes collective state changes to supply intelligence to decision-makers:

```
┌─────────────────────────────────┐
│ Firestore Database collection   │
└────────────────┬────────────────┘
                 │
                 ▼
┌─────────────────────────────────┐
│ Insight Agent (Gemini Analyst)  │
│  - Aggregates categories        │
│  - Measures resolver efficiency │
│  - Tracks backlog trends        │
└────────────────┬────────────────┘
                 │
                 ▼
┌─────────────────────────────────┐
│ Recharts Dashboard Panel        │
│  - Renders Department Workloads  │
│  - Graphs Category Ratios       │
│  - Forecasts seasonal spikes    │
└─────────────────────────────────┘
```

---

### 💡 7. Summary of Solutions vs. Problem Statement

| Problem Identified | Community Hero AI Solution |
| :--- | :--- |
| **Manual Triage Delays** | **Vision Agent** automates categorization and routes to correct departments within seconds. |
| **Duplicate Ticket Clutter** | **Scout Agent** de-duplicates complaints inside a 500m radius and clusters reports under single nodes. |
| **Flat Prioritization** | **Priority Agent** computes dynamic threat indexes prioritizing vulnerable zones (hospitals, schools). |
| **The Bureaucratic Black Hole** | **Public Citizen Cockpit & Map** provides 100% transparent audit timelines of agent work. |

---
