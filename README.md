# 🌾 KisanVani — Multilingual Voice-First Agricultural Assistant

> Hands-free, voice-driven market rate and weather intelligence for smallholder farmers in rural India.

KisanVani is a mobile-first, sunlight-readable web application designed specifically for rural farmers with low digital literacy. Utilizing browser-native Web Speech APIs (`SpeechRecognition` & `SpeechSynthesis`), it provides spoken mandi (market) crop prices and localized weather forecasts in regional languages (**Hindi**, **Marathi**, and **Telugu**) and code-switched dialectical speech.

---

## 🌟 Key Features

1. **Voice-First & Zero Paid Backend API Costs:**
   - Native Web Speech API integration (`SpeechRecognition` and `SpeechSynthesis`).
   - Speaks all responses aloud at **0.9x speed** for clear rural outdoor comprehension.
   - Intelligent localized voice picker for `hi-IN`, `mr-IN`, and `te-IN` with `en-IN` fallback.
   - Clean speech synthesis queue abort to prevent audio pile-up.
   - Mobile autoplay-block detection with a one-tap touch unlock banner.

2. **Sunlight-Readable & Low-Literacy Visual Design:**
   - High-contrast warm cream background (`#FFFDF7`) to minimize glare under direct sunlight.
   - Deep agricultural green (`#1B5E20`) centered 160px mic button with animated idle halo.
   - Bright amber (`#FF8F00`) active listening state with animated waveform bars.
   - Oversized bold prices (`₹2,100 / Quintal`, `29°C`, `80% Rain`), large touch targets ($\ge 56\text{px}$), and custom high-contrast SVG vector icons (Onion, Tomato, Wheat, Soybean, Potato, Raincloud, and Crossed-Out Pesticide Sprayer).

3. **5-Step Finite State Machine (`useKisanStateMachine`):**
   - **Step 1 (`IDLE`):** Auto-greeting *"Namaste Kisan Bhai..."* + tap-to-unlock banner.
   - **Step 2 (`LISTENING`):** Amber mic, live interim/final transcript streaming, entity chips.
   - **Step 3 (`SLOT_PROMPT`):** Missing Mandi slot detection $\rightarrow$ speaks *"Aap kis mandi ka bhav jaanna chahte hain?"* $\rightarrow$ 6s countdown mic window.
   - **Step 4 (`SPEAKING`):** Queries `mockDatabase.js` and delivers spoken response alongside visual card.
   - **Step 5 (`FOLLOW_UP`):** 2 seconds after speech completes, speaks *"Kya aap kisi aur fasal ka bhav..."* $\rightarrow$ 6-second active listen countdown.

4. **Resilient Noise & Ambiguity Fallback Logic:**
   - **Noise Handling (`confidence < 0.40`):** Prompts *"Khet mein peeche shor zyada hai..."* with visual "hold phone closer" icon and auto-retries listening once.
   - **Phonetic Ambiguity (`0.40 - 0.70` or "Aloo" vs "Aadu"):** Displays 2 large tappable cards with spoken confirmation prompt.
   - **2 Consecutive Failures $\rightarrow$ Visual Grid (`VISUAL_GRID`):** Automatically switches to a 6-button illustrated card grid with voice-readout on tap and return to voice mode.

5. **Evaluator Demo Utterance Simulator:**
   - Bottom drawer containing one-tap test chips for all 6 prompt flows (Complete Mandi, Slot-fill missing mandi, Weather Alert with Crossed-out Sprayer, Noisy Field, Phonetic Ambiguity, and 2x Failures).

---

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18
- Modern browser (Chrome / Edge / Safari on Android or iOS)

### Installation
```bash
# Clone the repository
git clone https://github.com/your-username/KisanVani.git
cd KisanVani

# Install dependencies
npm install

# Start development server
npm run dev
```

### Production Build
```bash
npm run build
npm run preview
```

---

## 📱 Supported Mandis & Crops
- **5 Mandis:** Nashik, Indore, Azadpur (Delhi), Pune, Karnal.
- **5 Crops:** Onion (कांदा / प्याज), Tomato (टमाटर), Wheat (गहू / गेहूं), Soybean (सोयाबीन), Potato (बटाटा / आलू).
- **Exact Prompt Match:** Nashik Onion matches Modal ₹2,100 / Quintal, High ₹2,450, Low ₹1,800, and +₹100 change from yesterday.
