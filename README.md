# 🌾 KisanVani — Multilingual Voice Agricultural Assistant

> Hands-free, voice-driven Pan-India APMC market intelligence, MSP benchmarking, and hourly weather spray advisories for smallholder farmers.

[![Docker Ready](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker&logoColor=white)](docker-compose.yml)
[![Vite](https://img.shields.io/badge/Vite-6.1-646CFF?logo=vite&logoColor=white)](package.json)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](package.json)
[![PWA / Android TWA](https://img.shields.io/badge/Android%20TWA-APK-3DDC84?logo=android&logoColor=white)](https://kisanvani-xi.vercel.app/)
[![Zero API Keys Required](https://img.shields.io/badge/API%20Keys-Zero%20Required-success)](.env.example)

🌐 **Live Web App:** [`https://kisanvani-xi.vercel.app/`](https://kisanvani-xi.vercel.app/)

---

## ⚡ Quick Start (Single-Command Docker Launch)

Run the full application locally with a single command:

```bash
docker compose up --build
```

- **Local URL:** Open **`http://localhost:3000`** (`3000:3000` in [docker-compose.yml](docker-compose.yml)).
- **Out-of-the-Box Startup:** Runs immediately without a `.env` file or secret API keys using Open-Meteo (zero-key weather & geocoding), BigDataCloud (zero-key reverse geocoding), device Web Speech APIs, and the built-in APMC benchmark store.
- **Optional Live Agmarknet Key:** Set `DATA_GOV_IN_API_KEY` in `.env` (see [.env.example](.env.example)) or host environment variables to enable live Government of India `data.gov.in` mandi feeds via `/api/mandi`.

---

## 🌟 Key Features & Capabilities

### 1. Pan-India Dynamic District Lookup (Beyond Fixed Hubs)
- **11 Built-In Major APMC Hubs:** Ballari, Kolar, Bengaluru (Yeshwanthpur), Hubballi, Belagavi, Mysuru, Nashik (Lasalgaon), Indore, Azadpur (Delhi), Pune (Gultekdi), and Karnal.
- **GPS Auto-Detect Across India:** Reverse-geocodes device coordinates into Indian **State & District** via BigDataCloud and queries `/api/mandi` dynamically across India's ~2,800+ Agmarknet APMCs.
- **Manual District Lookup:** Search any Indian District + State directly inside the Mandi selector modal (forward-geocoded via Open-Meteo for matching weather coordinates) with automatic Agmarknet district spelling normalization (`Ballari` → `Bellary`, `Hubballi`/`Hubli` → `Dharwad`, `Belgaum` → `Belagavi`, `Bangalore` → `Bengaluru`, `Mysore` → `Mysuru`).

### 2. Specific Crop Rates, Full APMC Catalogs & Nearby Comparison
- **Single-Crop Voice Queries:** Asking for a specific crop (e.g., *"What is the rate of today's tomato?"*, *"ಟೊಮೇಟೊ ಬೆಲೆ ಎಷ್ಟು?"*, *"ఉల్లిపాయ ధర ఎంత?"*, *"आज आलू का भाव क्या है?"*) isolates only that commodity's modal rate, min–max corridor, day-over-day delta, and MSP comparison across **39 supported crops & vegetables**.
- **Full Market Catalogs:** General queries (e.g., *"What is today's mandi rate?"*, *"Aaj mandi mein kya bik raha hai?"*) return the complete commodity list trading at the selected APMC, with tap-to-inspect drilldown per crop.
- **Nearby Mandi Price Comparison:** Asking *"Where is tomato selling highest near me?"* or tapping **Compare Nearby** queries nearby APMCs in parallel, ranking yards highest-to-lowest with approximate distance (`km`) and price spread (`+₹/qtl`).

### 3. Instant Per-Kg / Per-Bag Unit Converter & Voice Quantity Calculator
- **1-Tap Unit Switcher:** Flip displayed rates instantaneously across **`100kg (Qtl)`**, **`1 kg`**, **`50kg Bag`**, and **`25kg Crate`** on Single Crop, Market Catalog, Nearby Compare, and Morning Brief cards.
- **Spoken Quantity Valuation:** Asking *"Rate of 20 bags of onion in Nashik mandi"* extracts both quantity and unit, switches the unit toggle, displays the estimated harvest total, and speaks the calculated payout aloud.

### 4. Real 7-Day Price Charts, Genuine Daily Deltas & Auction Provenance
- **7-Day History Sparkline Chart:** Queries `/api/mandi?mode=history&days=7` in parallel across recent auction dates, merges with `localStorage` daily price snapshots, and plots a clean SVG trend sparkline alongside 7/30-day average comparison.
- **Authentic Day-over-Day Change:** Computes `changeFromYesterday` strictly when prior trading day records (`previousDayRecords`) exist in Agmarknet—never fabricated estimates.
- **Transparent Auction Provenance Drawer:** Tapping the live/reference status badge opens an official inspection drawer displaying **APMC Yard**, **District/State**, **Commodity**, **Variety/Grade**, **Arrival Date**, **Data Feed**, **Source Agency**, and a direct verification link to [`agmarknet.gov.in`](https://agmarknet.gov.in/).

### 5. Government MSP Comparison Bar
- Displays official Central Government **2026–27 MSP (Minimum Support Price)** floors beside live APMC modal rates for **13 regulated crops**: Wheat, Rice (Paddy), Maize, Jowar, Bajra, Moong, Urad, Chana, Tur, Groundnut, Soybean, Cotton, and Mustard.
- Shows green **`✅ Above MSP`** vs warning **`⚠️ Below MSP`** indicators to help smallholders guard against distress sales.

### 6. Live Open-Meteo Weather, Hourly Spraying Windows & Disease Warnings
- **Coordinate-Locked Live Weather:** Fetches real-time `current`, `daily`, and `hourly` conditions from Open-Meteo (zero API keys) for both built-in hubs and Pan-India dynamic districts.
- **Hourly Spraying Windows:** Analyzes daytime wind speed, rain probability, and WMO conditions to identify safe continuous spray hours and displays **Morning (`6AM–11AM`)**, **Afternoon (`12PM–4PM`)**, and **Evening (`5PM–8PM`)** blocks alongside the **Crossed-Out / Allowed Sprayer** icons.
- **Crop Disease & Weather Risk Alerts:** Flags sustained high humidity + moderate warmth (**Fungal / Blight Risk Alert**), hot dry spells (**Thrips & Heat Stress**), and cool humid nights (**Cool Dew / Mildew Watch**) across all 14 languages.
- **Localized 3-Day Forecast:** Spoken and rendered in the selected language (e.g., Telugu: `ఈరోజు`, `రేపు`, `ఎల్లుండి`; Kannada: `ಇಂದು`, `ನಾಳೆ`, `ನಾಡಿದ್ದು`; Hindi: `आज`, `कल`, `परसों`; English: `Today`, `Tomorrow`, `Day 3`, plus regional day labels across all 10 extra languages).

### 7. Saved "My Crops" & 1-Tap Morning Voice Brief
- Star (`⭐`) up to 5 favorite crops on any crop card (`localStorage` persisted).
- Tap **⭐ Brief** in the top bar—or ask *"Morning brief for my crops"*—for a single daily briefing summarizing starred crop rates, MSP status, today's best spray window, and disease alerts.

### 8. Multilingual Voice Engine (14 Languages), Pinned UI & Demo Simulator
- **14 Supported Languages + Dialect Synonyms:**
  - **Top 4 Tabs (Quick Switch):** **Hindi (हिंदी)**, **Kannada (ಕನ್ನಡ)**, **Telugu (తెలుగు)**, and **English (Test UI)**.
  - **10 Additional Languages (Dropdown Selector):** **Marathi (मराठी)**, **Tamil (தமிழ்)**, **Bengali (বাংলা)**, **Gujarati (ગુજરાતી)**, **Malayalam (മലയാളം)**, **Punjabi (ਪੰਜਾਬੀ)**, **Odia (ଓଡ଼ିଆ)**, **Assamese (অসমীয়া)**, **Urdu (اردو — full RTL layout)**, and **Nepali (नेपाली)**.
  - Recognizes regional code-switched crop names (*Pyaz / Kanda / Erragadda / Eerulli / Ullagaddi*, etc.) and regional Indic digits/scripts, speaking responses aloud at **0.9x speed** via native Web Speech APIs.
- **Single-Screen `100dvh` Mobile Layout:** Fixed top language tabs, dropdown & Pan-India mandi bar, internally scrollable result cards, and a pinned bottom **Listen Again (Replay)** + **Demo Simulator** action bar.
- **One-Tap Demo Simulator:** Pre-configured utterance chips covering Nearby APMC Comparison, Quantity/Bag Valuation, Morning Brief, City Catalog, 7-Day Chart, Regional Languages, Weather Advisory, Noise Retry, Slot Filling, and Phonetic Ambiguity fallback.

### 9. Offline PWA Mode & Persistent Data Snapshots
- **Cold-Boot Service Worker ([`public/sw.js`](public/sw.js)):** Registered in production (`src/main.jsx`) and build-stamped during `vite build` (`inject-sw-precache-assets` in `vite.config.js`) to precache `/`, `/index.html`, `/manifest.json`, icons, and hashed `/assets/*` bundles so the web app and Android TWA open cleanly with zero internet.
- **Last-Synced `localStorage` Snapshots:** Persists fetched live Agmarknet records (`kisanvani_live_mandi_snapshot`, 7-day retention), historical daily snapshots (`kisanvani_price_history`), and Open-Meteo forecasts + hourly spray windows (`kisanvani_weather_cache`, 72-hour retention), short-circuiting network requests instantaneously when offline (`navigator.onLine === false`) before falling back to static reference baselines (`MANDI_PRICES` / `WEATHER_FORECASTS`).
- **Honest Source Status & Graceful Offline Mic:** Displays localized offline status banners and differentiates **`🟢 LIVE`**, **`💾 Saved`** (`isCachedOffline`), and **`Reference`** pills across cards. When offline voice triggers a SpeechRecognition `'network'` error, KisanVani speaks a localized offline hint and opens the tappable crop/weather visual grid, automatically re-syncing live feeds once internet connectivity returns.

---

## 🔌 API & Data Architecture

| Endpoint / Provider | Purpose | Auth Required | Offline / Fallback Behavior |
| :--- | :--- | :--- | :--- |
| `/api/mandi` (`mode=live`) | Current + recent variety-wise `data.gov.in` Agmarknet auction prices & `previousDayRecords` | Optional `DATA_GOV_IN_API_KEY` | Short-circuits offline to saved `localStorage` Agmarknet snapshot (`💾 Saved`), or built-in APMC benchmark rates (`sample_apmc_feed` when key unset) |
| `/api/mandi` (`mode=history`) | Parallel multi-day chronological price history for 7-day SVG charts | Optional `DATA_GOV_IN_API_KEY` | Merges saved `localStorage` daily snapshots & monthly baselines cleanly offline |
| `api.open-meteo.com/v1/forecast` | Hyper-local current weather, hourly spray windows, & 3-day forecasts | None (Zero-key) | Short-circuits offline to last persisted Open-Meteo snapshot (`kisanvani_weather_cache`), then static `WEATHER_FORECASTS` |
| `api.bigdatacloud.net` & Open-Meteo Geocoding | Pan-India GPS State/District reverse lookup & manual district coordinates | None (Zero-key) | Falls back to Haversine nearest distance across the 11 built-in APMC hubs |

---

## 📱 Android Standalone App (TWA / Bubblewrap APK)

KisanVani is packaged as an Android Trusted Web Activity (TWA) using Bubblewrap CLI:
- **Package ID:** `com.kisanvani.app`
- **Target URL:** `https://kisanvani-xi.vercel.app/`
- **Digital Asset Links:** Configured at `public/.well-known/assetlinks.json`.
- **Full-Screen & Offline Display:** Launches in standalone mode with no top browser address bar; after one online launch to register the Service Worker (`public/sw.js`) and sync local snapshots, subsequent cold starts work offline without rebuilding the APK.

---

## 🚀 Local Development Setup (Without Docker)

### Prerequisites
- Node.js >= 18
- Modern Web Browser (Chrome, Edge, or Safari)

### Installation & Run
```bash
# Clone the repository
git clone https://github.com/kumarjesh/KisanVani.git
cd KisanVani

# Install dependencies
npm install

# Run Vite dev server (mounts /api/mandi middleware automatically)
npm run dev
```

### Production Build & Preview
```bash
npm run build
npm run preview
```
Open `http://localhost:3000`.

---

## 📂 Project Architecture

```text
KisanVani/
├── api/
│   └── mandi.js                      # Serverless & Vite middleware Agmarknet proxy (live + 7-day history + district aliases)
├── public/
│   ├── .well-known/
│   │   └── assetlinks.json           # Digital Asset Links for Android TWA
│   ├── manifest.json                 # Web App Manifest (PWA)
│   ├── sw.js                         # Offline Service Worker shell & asset precache template
│   └── icon-*.png / favicon.svg      # App icons
├── src/
│   ├── components/
│   │   ├── CityMandiSelector.jsx     # Pan-India GPS + State/District lookup & APMC selector modal
│   │   ├── DemoSimulatorModal.jsx    # Evaluator test chips & utterance simulator
│   │   ├── FallbackViews.jsx         # Noise retry, phonetic ambiguity, & tappable visual grid
│   │   ├── HeaderLanguagePill.jsx    # 4 primary language tabs + 10-language regional dropdown selector
│   │   ├── MicController.jsx         # 160px home mic & compact docked header mic
│   │   ├── ResultCard.jsx            # Catalog, single crop, unit converter, MSP bar, 7-day chart, nearby compare, weather, brief, saved badges & provenance
│   │   └── icons/CustomIcons.jsx     # Sunlight-readable SVG produce & sprayer icons
│   ├── data/
│   │   ├── langDictionaries.js       # 10 regional language metadata (RTL flag, STT/TTS locales), crop, mandi & unit translations
│   │   ├── langSpeechWeather.js      # Spoken TTS scripts, offline mic prompts, weather & disease copy for extra 10 languages
│   │   ├── mockDatabase.js           # 11 built-in APMCs, 39 crops, 13 Central MSP floors, reference prices & merged 14-language voice scripts
│   │   └── translations.js           # Unified 14-language UI & offline string packs + RTL helper
│   ├── hooks/
│   │   ├── useKisanStateMachine.js   # Finite voice state machine, online/offline resync, offline STT fallback, saved crops & queries
│   │   └── useVoiceEngine.js         # Web Speech API wrapper across 14 locales (STT & 0.9x TTS)
│   ├── services/
│   │   ├── mandiService.js           # Agmarknet live/history client, persistent offline snapshots, GPS lookup, nearby ranking, units & MSP
│   │   └── weatherService.js         # Open-Meteo client, persisted offline forecasts, hourly spray windows & disease risk rules
│   ├── utils/
│   │   └── nlpParser.js              # Multilingual dialect/Indic-script parser, quantity/unit extractor & intent classifier
│   ├── App.jsx                       # Pinned 100dvh frame, RTL support, offline banner, Morning Brief pill & state wiring
│   ├── index.css                     # Tailwind CSS setup
│   └── main.jsx                      # React entry point & production Service Worker registration
├── Dockerfile                        # Multi-stage production container
├── docker-compose.yml                # Single-command Docker launch (port 3000:3000)
├── vercel.json                       # Vercel bom1 region routing
├── vite.config.js                    # Vite build, SW asset injection plugin & /api/mandi dev/preview middleware
├── .env.example                      # Optional DATA_GOV_IN_API_KEY template
└── package.json                      # Dependencies & scripts
```

---

## 📄 License
This project is open source under the MIT License.
