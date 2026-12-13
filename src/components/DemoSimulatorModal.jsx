import React, { useState } from 'react';
import { X, Sparkles, ArrowRight, Layers, Calendar } from 'lucide-react';
import { EXTRA_LANGUAGES, t } from '../data/translations';

/**
 * DemoSimulatorModal - Evaluator-friendly drawer / chips to trigger every flow
 * without needing a microphone or regional accent.
 * Includes local city vegetable catalog and 30-day monthly trend simulation.
 */
export default function DemoSimulatorModal({
  isOpen,
  onClose,
  onSimulateUtterance,
  currentLanguage = 'hi',
  onChangeLanguage,
}) {
  const [selectedTab, setSelectedTab] = useState('all');

  if (!isOpen) return null;

  const scenarios = [
    // 0A. Nearby Mandi Price Comparison (NEW)
    {
      id: 'nearby_compare_en',
      lang: 'en',
      langBadge: 'Compare Mandis',
      badge: 'Compare Nearby APMCs (Highest Rate)',
      badgeColor: 'bg-sky-100 text-sky-950 border-sky-600',
      utterance: 'Where is tomato selling highest near me?',
      meaning: 'Ranks Kolar, Bengaluru, Ballari & nearby APMCs by modal price',
      confidence: 0.97,
      desc: 'Fetches live Agmarknet rates across 4 nearest APMCs to spot best payout.',
    },
    // 0B. Instant Per-Bag Quantity Valuation + MSP + Units (NEW)
    {
      id: 'quantity_bags_en',
      lang: 'en',
      langBadge: 'Unit & Bags',
      badge: 'Bag / Kg Valuation ("20 bags onion")',
      badgeColor: 'bg-amber-100 text-amber-950 border-amber-600',
      utterance: 'Rate of 20 bags of onion in Nashik mandi',
      meaning: 'Converts 50 kg bag rate automatically & speaks total harvest value',
      confidence: 0.96,
      targetMandi: 'nashik',
      desc: 'Auto-toggles to 50kg Bag, calculates 20 × Bag price, & speaks total ₹ payout.',
    },
    // 0C. 1-Tap Saved Crops Morning Brief (NEW)
    {
      id: 'morning_brief_en',
      lang: 'en',
      langBadge: 'Morning Brief',
      badge: 'Saved Crops + Spray Window + Disease Alert',
      badgeColor: 'bg-emerald-100 text-emerald-950 border-emerald-600',
      utterance: 'Give me morning brief for my crops',
      meaning: 'Combines starred crop rates, hourly spray slot & fungal/pest warning',
      confidence: 0.97,
      desc: '1-screen daily morning briefing with MSP check, Open-Meteo spray slot & blight risk.',
    },
    // 1. City Market Vegetable Catalog
    {
      id: 'city_market_catalog',
      lang: 'hi',
      langBadge: 'Mandi Catalog',
      badge: 'City Market: All Vegetables Today',
      badgeColor: 'bg-emerald-100 text-emerald-950 border-emerald-600',
      utterance: 'Aaj hamare Kolar mandi mein kaun kaun si sabziyan bik rahi hain?',
      meaning: 'Lists all vegetables currently trading in Kolar APMC with prices',
      confidence: 0.96,
      targetMandi: 'kolar',
      desc: 'Full local catalog with Quintal/Kg/Bag/Crate toggle & tap-to-inspect provenance.',
    },
    // 2. Real 7-Day & Monthly Sparkline Trend
    {
      id: 'monthly_price_trend',
      lang: 'hi',
      langBadge: '7-Day Chart',
      badge: '7-Day Live Trend & SVG Sparkline',
      badgeColor: 'bg-indigo-100 text-indigo-950 border-indigo-600',
      utterance: 'Tamatar ka 7 din ka bhav chart dikhao',
      meaning: 'Multi-day real Agmarknet price history sparkline for Tomato',
      confidence: 0.95,
      targetMandi: 'kolar',
      desc: 'Plots genuine daily Agmarknet auction prices + compares against 7/30-day average.',
    },
    // 3. Complete Mandi Query (Code-switched)
    {
      id: 'mandi_complete_hi',
      lang: 'hi',
      langBadge: 'हिंदी / Hinglish',
      badge: 'Scenario 1: Code-Switched Mandi Query',
      badgeColor: 'bg-emerald-100 text-emerald-950 border-emerald-600',
      utterance: 'Aaj Nashik mandi mein kanda ka rate kya hai?',
      meaning: 'Nashik Onion price query (Code-switched "kanda" synonym)',
      confidence: 0.94,
      targetMandi: 'nashik',
      desc: 'Matches ₹2,100 modal, ₹2,450 high, +₹100 trend. Speaks Hindi aloud.',
    },
    // 4. Kannada Mandi Query (Ballari APMC)
    {
      id: 'mandi_complete_kn',
      lang: 'kn',
      langBadge: 'ಕನ್ನಡ (Kannada)',
      badge: 'ಕನ್ನಡ ಮಾರುಕಟ್ಟೆ ಬೆಲೆ (Kannada Mandi Query)',
      badgeColor: 'bg-amber-100 text-amber-950 border-amber-600',
      utterance: 'ಇಂದು ಬಳ್ಳಾರಿ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಈರುಳ್ಳಿ ಬೆಲೆ ಎಷ್ಟು?',
      meaning: 'Ballari Onion price query in pure Kannada script',
      confidence: 0.96,
      targetMandi: 'ballari',
      desc: 'ಕನ್ನಡ ಧ್ವನಿ: "ಇಂದು ಬಳ್ಳಾರಿ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಈರುಳ್ಳಿಯ ಸರಾಸರಿ ಬೆಲೆ 2,100 ರೂಪಾಯಿ..."',
    },
    // 5. English UI & Voice Test Mode
    {
      id: 'mandi_complete_en',
      lang: 'en',
      langBadge: 'English (Test UI)',
      badge: 'English UI & Voice Test Mode',
      badgeColor: 'bg-blue-100 text-blue-950 border-blue-600',
      utterance: "What is today's tomato rate in Ballari mandi?",
      meaning: 'Ballari Tomato price query in English for UI inspection',
      confidence: 0.98,
      targetMandi: 'ballari',
      desc: 'English Voice: "In Ballari mandi, modal price of Tomato today is Rs 1,800 per quintal..."',
    },
    // 5. Telugu Mandi Query
    {
      id: 'mandi_complete_te',
      lang: 'te',
      langBadge: 'తెలుగు (Telugu)',
      badge: 'తెలుగు మార్కెట్ ధరలు (Telugu Mandi Query)',
      badgeColor: 'bg-purple-100 text-purple-950 border-purple-600',
      utterance: 'ఈరోజు నాసిక్ మార్కెట్‌లో ఉల్లిపాయ ధర ఎంత?',
      meaning: 'Nashik Onion price query in pure Telugu script',
      confidence: 0.96,
      targetMandi: 'nashik',
      desc: 'తెలుగు స్వరం: "ఈరోజు నాసిక్ మార్కెట్‌లో ఉల్లిపాయ సగటు ధర క్వింటాలుకు 2,100 రూపాయలు..."',
    },
    // 6. Incomplete Mandi Slot Filling
    {
      id: 'mandi_incomplete',
      lang: 'hi',
      langBadge: 'Slot Filling',
      badge: 'Scenario 2: Incomplete Query (Slot-Fill)',
      badgeColor: 'bg-amber-100 text-amber-950 border-amber-600',
      utterance: 'Tamatar ka bhav batao',
      meaning: 'Tomato rate requested, but Mandi location is missing',
      confidence: 0.92,
      desc: 'Enters SLOT_PROMPT, speaks "Aap kis mandi ka bhav...", opens 6s mic countdown.',
      hasQuickReply: true,
      quickReplySlot: 'Indore',
    },
    // 7. Weather Alert & Crossed-Out Sprayer
    {
      id: 'weather_alert_hi',
      lang: 'hi',
      langBadge: 'Weather Advisory',
      badge: 'Scenario 3: Weather & Spray Advisory',
      badgeColor: 'bg-sky-100 text-sky-950 border-sky-600',
      utterance: 'Agle do din mere gaon mein baarish hogi kya?',
      meaning: 'Will it rain in my village in next 2 days?',
      confidence: 0.95,
      desc: 'Returns 29°C, 80% Rain, CROSSED-OUT pesticide sprayer warning.',
    },
    // 8. Noisy Outdoor Field
    {
      id: 'noisy_field',
      lang: 'hi',
      langBadge: 'Fallback 1',
      badge: 'Scenario 4: Noisy Outdoor Field (<0.40)',
      badgeColor: 'bg-orange-100 text-orange-950 border-orange-600',
      utterance: '[Tractor Engine & Wind Noise] ... rate ...',
      meaning: 'High background noise / confidence 0.28',
      confidence: 0.28,
      desc: 'Triggers "Hold phone closer" screen and auto-retries listening once.',
    },
    // 9. Phonetic Ambiguity (Aloo vs Aadu)
    {
      id: 'ambiguous_phonetic',
      lang: 'hi',
      langBadge: 'Fallback 2',
      badge: 'Scenario 5: Phonetic Ambiguity (Aloo vs Aadu)',
      badgeColor: 'bg-purple-100 text-purple-950 border-purple-600',
      utterance: 'Aloo ya Aadu ka rate',
      meaning: 'Phonetic confusion between Potato (Aloo) and Peach (Aadu)',
      confidence: 0.56,
      desc: 'Triggers 2-Card ambiguous confirmation screen with vocal "Haan/Nahi".',
    },
    // 10. 2x Failures -> Visual Grid
    {
      id: 'consecutive_failures',
      lang: 'hi',
      langBadge: 'Fallback 3',
      badge: 'Scenario 6: 2x Failures -> Visual Grid',
      badgeColor: 'bg-rose-100 text-rose-950 border-rose-600',
      utterance: '*** Unintelligible Rural Murmur ***',
      meaning: 'Simulates 2 consecutive recognition failures',
      confidence: 0.20,
      desc: 'Immediately switches to the 6-button voice-guided visual grid.',
      forceFailures: 2,
    },
    // 11. Extra Languages Showcase Chips
    {
      id: 'extra_marathi_onion',
      lang: 'mr',
      langBadge: 'मराठी (Marathi)',
      badge: 'Marathi Voice: Nashik Onion',
      badgeColor: 'bg-orange-100 text-orange-950 border-orange-600',
      utterance: 'आज नाशिक मंडीत कांदा भाव किती आहे?',
      meaning: 'Marathi single-crop rate query for Nashik Onion',
      confidence: 0.96,
      targetMandi: 'nashik',
      desc: 'Switches app & TTS voice to Marathi (mr-IN).',
    },
    {
      id: 'extra_tamil_tomato',
      lang: 'ta',
      langBadge: 'தமிழ் (Tamil)',
      badge: 'Tamil Voice: Tomato Rate',
      badgeColor: 'bg-emerald-100 text-emerald-950 border-emerald-600',
      utterance: 'இன்று கோலார் சந்தையில் தக்காளி விலை என்ன?',
      meaning: 'Tamil native-script Tomato query for Kolar',
      confidence: 0.96,
      targetMandi: 'kolar',
      desc: 'Switches UI & TTS voice to Tamil (ta-IN).',
    },
    {
      id: 'extra_bengali_potato',
      lang: 'bn',
      langBadge: 'বাংলা (Bengali)',
      badge: 'Bengali Voice: Potato Rate',
      badgeColor: 'bg-sky-100 text-sky-950 border-sky-600',
      utterance: 'আজ আলু বাজার দর কত?',
      meaning: 'Bengali native-script Potato rate query',
      confidence: 0.95,
      targetMandi: 'bengaluru',
      desc: 'Switches UI & TTS voice to Bengali (bn-IN).',
    },
    {
      id: 'extra_punjabi_wheat',
      lang: 'pa',
      langBadge: 'ਪੰਜਾਬੀ (Punjabi)',
      badge: 'Punjabi Voice: Karnal Wheat + MSP',
      badgeColor: 'bg-amber-100 text-amber-950 border-amber-600',
      utterance: 'ਅੱਜ ਕਰਨਾਲ ਮੰਡੀ ਵਿੱਚ ਕਣਕ ਦਾ ਭਾਅ ਕੀ ਹੈ?',
      meaning: 'Punjabi Gurmukhi Wheat rate + MSP check in Karnal',
      confidence: 0.96,
      targetMandi: 'karnal',
      desc: 'Switches UI & TTS voice to Punjabi (pa-IN) with Wheat MSP bar.',
    },
    {
      id: 'extra_urdu_onion',
      lang: 'ur',
      langBadge: 'اردو (Urdu RTL)',
      badge: 'Urdu Voice & RTL UI Test',
      badgeColor: 'bg-purple-100 text-purple-950 border-purple-600',
      utterance: 'آج ناسک منڈی میں پیاز کا ریٹ کیا ہے؟',
      meaning: 'Urdu Perso-Arabic query triggering RTL card layout',
      confidence: 0.95,
      targetMandi: 'nashik',
      desc: 'Switches app to Right-to-Left Urdu UI & ur-IN/ur-PK voice.',
    },
  ];

  const extraCodeSet = new Set(EXTRA_LANGUAGES.map((l) => l.code));
  const filteredScenarios =
    selectedTab === 'all'
      ? scenarios
      : selectedTab === 'extra'
      ? scenarios.filter((s) => extraCodeSet.has(s.lang))
      : scenarios.filter((s) => s.lang === selectedTab);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-2 sm:p-4 select-none">
      <div 
        className="w-full max-w-lg bg-[#FFFDF7] border-4 border-gray-900 rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col animate-in fade-in slide-in-from-bottom-5"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="p-4 bg-agri text-white flex items-center justify-between border-b-3 border-gray-900">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-6 h-6 text-amberGold" />
            <div>
              <h3 className="text-xl font-black leading-tight">
                {t('simTitle', currentLanguage)}
              </h3>
              <p className="text-xs text-green-100 font-semibold">
                {t('simSub', currentLanguage)}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close simulator"
            className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center font-bold active:scale-95"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Language Filter Tabs */}
        <div className="flex items-center bg-[#EAE3D2] p-1.5 border-b border-gray-300 space-x-1">
          {[
            { id: 'all', label: 'All' },
            { id: 'hi', label: 'हिंदी' },
            { id: 'kn', label: 'ಕನ್ನಡ' },
            { id: 'te', label: 'తెలుగు' },
            { id: 'en', label: 'English' },
            { id: 'extra', label: '+10 Lang' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id)}
              className={`flex-1 py-1.5 px-1 rounded-xl text-xs font-black transition-all ${
                selectedTab === tab.id
                  ? 'bg-agri text-white shadow'
                  : 'bg-transparent text-gray-800 hover:bg-cream-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* List of Scenarios */}
        <div className="p-3 overflow-y-auto space-y-3 divide-y divide-gray-200">
          {filteredScenarios.map((sc) => (
            <div key={sc.id} className="pt-3 first:pt-0">
              {/* Badge */}
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center space-x-1.5">
                  <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-gray-800 text-white">
                    {sc.langBadge}
                  </span>
                  <span className={`text-[11px] font-black uppercase px-2 py-0.5 rounded-md border ${sc.badgeColor}`}>
                    {sc.badge}
                  </span>
                </div>
                <span className="text-xs font-black text-gray-700 bg-gray-200 px-2 py-0.5 rounded-full">
                  Conf: {(sc.confidence * 100).toFixed(0)}%
                </span>
              </div>

              {/* Spoken Utterance Box */}
              <div className="bg-white border-2 border-gray-800 rounded-xl p-2.5 shadow-sm">
                <p className="text-sm sm:text-base font-black text-gray-950">
                  &quot;{sc.utterance}&quot;
                </p>
                <p className="text-xs font-bold text-gray-600 mt-0.5">
                  {sc.meaning}
                </p>
              </div>

              <p className="text-xs font-semibold text-gray-700 mt-1 px-1">
                👉 {sc.desc}
              </p>

              {/* Action Buttons */}
              <div className="mt-2 flex items-center space-x-2">
                <button
                  onClick={() => {
                    onClose();
                    if (onChangeLanguage && sc.lang && sc.lang !== currentLanguage) {
                      onChangeLanguage(sc.lang);
                    }
                    onSimulateUtterance(sc.utterance, sc.confidence, sc.forceFailures, sc.lang, sc.targetMandi);
                  }}
                  className="flex-1 min-h-[46px] py-2 px-3 bg-agri hover:bg-agri-light active:scale-95 text-white font-black text-sm rounded-xl border-2 border-gray-900 shadow flex items-center justify-center space-x-1.5 transition-transform"
                >
                  <span>
                    {t('runBtn', currentLanguage)}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {sc.hasQuickReply && (
                  <button
                    onClick={() => {
                      onClose();
                      onSimulateUtterance(sc.utterance, sc.confidence, null, sc.lang, sc.targetMandi);
                      setTimeout(() => {
                        onSimulateUtterance('Indore', 0.95, null, sc.lang, 'indore');
                      }, 2500);
                    }}
                    className="min-h-[46px] py-2 px-3 bg-amberGold hover:bg-amberGold-light active:scale-95 text-black font-black text-xs rounded-xl border-2 border-gray-900 shadow transition-transform"
                  >
                    {currentLanguage === 'en' ? '+ Slot Indore' : currentLanguage === 'kn' ? '+ ಸ್ಲಾಟ್ Indore' : currentLanguage === 'te' ? '+ స్లాట్ Indore' : '+ स्लॉट Indore'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-3 bg-cream-100 border-t border-gray-300 text-center">
          <p className="text-xs font-bold text-gray-600">
            {t('simFooter', currentLanguage)}
          </p>
        </div>
      </div>
    </div>
  );
}
