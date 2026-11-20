import React from 'react';
import { X, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';

/**
 * DemoSimulatorModal - Evaluator-friendly drawer / chips to trigger every flow
 * without needing a microphone or regional accent.
 */
export default function DemoSimulatorModal({
  isOpen,
  onClose,
  onSimulateUtterance,
}) {
  if (!isOpen) return null;

  const scenarios = [
    {
      id: 'mandi_complete',
      badge: 'Scenario 1: Complete Mandi Query',
      badgeColor: 'bg-emerald-100 text-emerald-950 border-emerald-600',
      utterance: 'Aaj Nashik mandi mein kanda ka rate kya hai?',
      meaning: 'Nashik Onion price query (Code-switched "kanda" synonym)',
      confidence: 0.94,
      desc: 'Matches ₹2,100 modal, ₹2,450 high, +₹100 trend. Speaks Hindi aloud.',
    },
    {
      id: 'mandi_incomplete',
      badge: 'Scenario 2: Incomplete Query (Slot-Fill)',
      badgeColor: 'bg-amber-100 text-amber-950 border-amber-600',
      utterance: 'Tamatar ka bhav batao',
      meaning: 'Tomato rate requested, but Mandi location is missing',
      confidence: 0.92,
      desc: 'Enters SLOT_PROMPT, speaks "Aap kis mandi ka bhav...", opens 6s mic countdown.',
      hasQuickReply: true,
      quickReplySlot: 'Indore',
    },
    {
      id: 'weather_alert',
      badge: 'Scenario 3: Weather Alert & Spray Advisory',
      badgeColor: 'bg-sky-100 text-sky-950 border-sky-600',
      utterance: 'Agle do din mere gaon mein baarish hogi kya?',
      meaning: 'Will it rain in my village in next 2 days?',
      confidence: 0.95,
      desc: 'Returns 29°C, 80% Rain, CROSSED-OUT pesticide sprayer warning.',
    },
    {
      id: 'noisy_field',
      badge: 'Scenario 4: Noisy Outdoor Field (<0.40)',
      badgeColor: 'bg-orange-100 text-orange-950 border-orange-600',
      utterance: '[Tractor Engine & Wind Noise] ... rate ...',
      meaning: 'High background noise / confidence 0.28',
      confidence: 0.28,
      desc: 'Triggers "Hold phone closer" screen and auto-retries listening once.',
    },
    {
      id: 'ambiguous_phonetic',
      badge: 'Scenario 5: Phonetic Ambiguity (Aloo vs Aadu)',
      badgeColor: 'bg-purple-100 text-purple-950 border-purple-600',
      utterance: 'Aloo ya Aadu ka rate',
      meaning: 'Phonetic confusion between Potato (Aloo) and Peach (Aadu)',
      confidence: 0.56,
      desc: 'Triggers 2-Card ambiguous confirmation screen with vocal "Haan/Nahi".',
    },
    {
      id: 'consecutive_failures',
      badge: 'Scenario 6: 2x Failures -> Visual Grid',
      badgeColor: 'bg-rose-100 text-rose-950 border-rose-600',
      utterance: '*** Unintelligible Rural Murmur ***',
      meaning: 'Simulates 2 consecutive recognition failures',
      confidence: 0.20,
      desc: 'Immediately switches to the 6-button voice-guided visual grid.',
      forceFailures: 2,
    },
  ];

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
                डेमो सिमुलेटर (Utterance Simulator)
              </h3>
              <p className="text-xs text-green-100 font-semibold">
                बिना माइक या क्षेत्रीय उच्चारण के सभी 6 प्रवाह टेस्ट करें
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

        {/* List of Scenarios */}
        <div className="p-3 overflow-y-auto space-y-3 divide-y divide-gray-200">
          {scenarios.map((sc) => (
            <div key={sc.id} className="pt-3 first:pt-0">
              {/* Badge */}
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-black uppercase px-2 py-0.5 rounded-md border ${sc.badgeColor}`}>
                  {sc.badge}
                </span>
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
                    onSimulateUtterance(sc.utterance, sc.confidence, sc.forceFailures);
                  }}
                  className="flex-1 min-h-[46px] py-2 px-3 bg-agri hover:bg-agri-light active:scale-95 text-white font-black text-sm rounded-xl border-2 border-gray-900 shadow flex items-center justify-center space-x-1.5 transition-transform"
                >
                  <span>यह वाक्य चलाएं (Run Utterance)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* Quick Reply for Incomplete Slot */}
                {sc.hasQuickReply && (
                  <button
                    onClick={() => {
                      onClose();
                      onSimulateUtterance(sc.utterance, sc.confidence);
                      // After short pause, simulate user speaking missing slot "Indore"
                      setTimeout(() => {
                        onSimulateUtterance('Indore', 0.95);
                      }, 2500);
                    }}
                    className="min-h-[46px] py-2 px-3 bg-amberGold hover:bg-amberGold-light active:scale-95 text-black font-black text-xs rounded-xl border-2 border-gray-900 shadow transition-transform"
                  >
                    + स्लॉट Indore
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-3 bg-cream-100 border-t-2 border-gray-300 text-center">
          <p className="text-xs font-bold text-gray-600">
            प्रत्येक टेस्ट चिप सीधे असली NLP पार्सर और 0.9x स्पीच इंजन को चलाती है।
          </p>
        </div>
      </div>
    </div>
  );
}
