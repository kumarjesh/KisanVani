# 🌾 KisanVani — Multilingual Voice-First Agricultural Assistant

> Hands-free, voice-driven market rate and weather intelligence for smallholder farmers in rural India.

KisanVani is a mobile-first, sunlight-readable web application designed specifically for rural farmers with low digital literacy. Utilizing browser-native Web Speech APIs (`SpeechRecognition` & `SpeechSynthesis`), it provides spoken APMC mandi crop prices and localized weather forecasts in regional languages (**Hindi**, **Kannada**, **Telugu**, and **English**) with code-switched dialectical speech.

---

## ⚡ Single-Command Docker Launch (Hackathon Ready)

Start the complete application with one command:

```bash
docker compose up --build
```

- **Port:** Open **`http://localhost:3000`** in your browser.
- **Zero API Keys Required:** Starts and displays the main screen immediately with built-in high-fidelity APMC auction databases and Web Speech APIs. No `.env` or external keys needed!

---

## 🌟 Key Features

1. **Specific Crop & Commodity Voice Intelligence:**
   - Ask for any specific vegetable or crop (e.g. *"What is the rate of today's tomato?"*, *"ಟೊಮೇಟೊ ಬೆಲೆ ಎಷ್ಟು?"*, *"ఉల్లిపಾಯ ధర ఎంత?"*, *"आज आलू का भाव क्या है?"*).
   - Gives the exact modal price, min-max auction range, and yesterday's difference for that specific crop only.
   - For general questions (e.g. *"What is today's mandi rate?"*, *"What crops are trading in APMC?"*), provides a complete city commodity catalog.

2. **Voice-First & Zero Paid Backend API Costs:**
   - Native Web Speech API integration (`SpeechRecognition` and `SpeechSynthesis`).
   - Speaks all responses aloud at **0.9x speed** for clear rural outdoor comprehension.
   - Intelligent localized voice engine for `hi-IN`, `kn-IN`, `te-IN`, and `en-IN`.
   - Clean speech synthesis queue abort to prevent audio pile-up.
   - Mobile autoplay safeguard with a one-tap touch unlock banner.

3. **Sunlight-Readable & Low-Literacy Visual Design:**
   - High-contrast warm cream background (`#FFFDF7`) to minimize glare under direct sunlight.
   - Deep agricultural green (`#1B5E20`) centered 160px mic button with animated idle halo.
   - Bright amber (`#FF8F00`) active listening state with countdown timer.
   - Oversized bold prices (`₹1,750 / Quintal`, `29°C`, `80% Rain`), large touch targets ($\ge 56\text{px}$), and custom high-contrast SVG vector icons.

4. **APMC Mandi Yard & City Support:**
   - **Ballari APMC** (Karnataka - Bellary Red Onion, Byadgi Chilli, Veggies)
   - **Kolar APMC** (Karnataka - Asia's 2nd Largest Tomato Market)
   - **Bengaluru (Yeshwanthpur)**, **Hubballi**, **Belagavi**, **Mysuru**
   - **Nashik (Lasalgaon)** (Maharashtra - Onion Capital)
   - **Indore**, **Azadpur (Delhi)**, **Pune**, **Karnal**
   - Real GPS auto-detection with Haversine nearest APMC matching.

5. **30-Day Monthly Price Trends & Spray Advisories:**
   - Historical 30-day average analysis vs current auction price.
   - Weather forecasts with pesticide spray advisories (Rain alerts with crossed-out sprayer icon).

6. **Evaluator Demo Utterance Simulator:**
   - Built-in evaluator drawer containing one-tap test chips for all flows (Single crop rates, full city catalogs, 30-day trends, weather spray alerts, noise retries, and phonetic ambiguity).

---

## 🚀 Local Development Setup

### Prerequisites
- Node.js >= 18
- Modern browser (Chrome / Edge / Safari on Android, iOS, or Desktop)

### Installation
```bash
# Clone the repository
git clone https://github.com/kumarjesh/KisanVani.git
cd KisanVani

# Install dependencies
npm install

# Start development server
npm run dev
```

### Production Build & Preview
```bash
npm run build
npm run preview
```
App runs locally on `http://localhost:3000`.

---

## 🐳 Docker Configuration
- **Dockerfile:** Node.js 20 Alpine container with production build.
- **docker-compose.yml:** Automatically builds and maps port `3000:3000`.
- **.env.example:** Fully documented with placeholder values. App starts 100% out-of-the-box without requiring `.env`.
