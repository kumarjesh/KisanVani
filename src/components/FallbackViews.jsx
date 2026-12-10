import React from 'react';
import { Smartphone, Check, X, RotateCcw, Volume2, Mic } from 'lucide-react';
import { CROP_ICONS, PotatoIcon, RaincloudIcon } from './icons/CustomIcons';

/**
 * FallbackViews - Houses the 3 specialized fallback and assistance screens:
 * 1. Hold-phone-closer noise prompt (NOISE_RETRY)
 * 2. 2-Card ambiguous confirm view (AMBIGUOUS_CONFIRM)
 * 3. 6-Button voice-guided visual grid (VISUAL_GRID)
 * Fully localized across Hindi, Marathi, and Telugu.
 */

// 1. Noise Retry View
export function NoiseRetryView({ onRetry, language = 'hi' }) {
  const badgeText = language === 'kn' 
    ? 'ಹಿನ್ನೆಲೆಯಲ್ಲಿ ಶಬ್ದ ಹೆಚ್ಚಾಗಿದೆ (Background Noise)' 
    : language === 'te' 
    ? 'వెనుక శబ్దం ఎక్కువగా ఉంది (Background Noise)' 
    : language === 'en'
    ? 'Too Much Background Noise'
    : 'पीछे शोर अधिक है (Background Noise)';

  const headingText = language === 'kn' 
    ? 'ದಯವಿಟ್ಟು ಫೋನ್ ಅನ್ನು ಹತ್ತಿರ ಹಿಡಿಯಿರಿ' 
    : language === 'te' 
    ? 'దయచేసి ఫోన్ నోటి దగ్గర పెట్టండి' 
    : language === 'en'
    ? 'Please Bring Phone Closer to Mouth'
    : 'कृपया फोन को मुंह के पास लाएं';

  const subText = language === 'kn' 
    ? 'ಹೊಲದಲ್ಲಿ ಶಬ್ದ ಹೆಚ್ಚಾಗಿದೆ. ದಯವಿಟ್ಟು ಫೋನ್ ಹತ್ತಿರ ತಂದು ಮತ್ತೆ ಮಾತನಾಡಿ.' 
    : language === 'te' 
    ? 'పొలంలో వెనుక శబ్దం ఉంది. దಯచేసి ఫోನ್ దగ్గరగా పెట్టి మళ్ళీ మాట్లాడండి.' 
    : language === 'en'
    ? 'Field noise detected. Please bring phone closer and speak again.'
    : 'खेत में पीछे शोर ज्यादा है। कृपया फोन को मुंह के पास लाकर दोबारा बोलें।';

  const btnText = language === 'kn' 
    ? 'ಹತ್ತಿರ ತಂದು ಮತ್ತೆ ಮಾತನಾಡಿ (Retry)' 
    : language === 'te' 
    ? 'మళ్ళీ మాట్లాడండి (Retry)' 
    : language === 'en'
    ? 'Bring Closer & Speak (Retry)'
    : 'पास लाकर दोबारा बोलें (Retry)';

  return (
    <div className="w-full bg-amber-50 border-3 border-amber-600 rounded-3xl p-5 my-3 shadow-xl text-center select-none">
      <div className="w-20 h-20 mx-auto rounded-full bg-amber-200 border-3 border-amber-700 flex items-center justify-center mb-3 animate-bounce">
        <Smartphone className="w-12 h-12 text-amber-900" strokeWidth={2.5} />
      </div>

      <span className="inline-block px-3 py-1 rounded-full bg-amber-600 text-white text-xs font-black uppercase tracking-wider mb-2">
        {badgeText}
      </span>

      <h3 className="text-xl font-black text-gray-950 mb-1 leading-snug">
        {headingText}
      </h3>

      <p className="text-sm font-bold text-gray-700 mb-4">
        &ldquo;{subText}&rdquo;
      </p>

      <button
        onClick={onRetry}
        className="w-full min-h-[56px] py-3 px-4 bg-amberGold hover:bg-amberGold-light active:scale-95 text-black font-black text-lg rounded-2xl shadow-lg border-2 border-gray-900 flex items-center justify-center space-x-2 transition-transform cursor-pointer"
      >
        <RotateCcw className="w-6 h-6 text-black" strokeWidth={2.5} />
        <span>{btnText}</span>
      </button>
    </div>
  );
}

// 2. 2-Card Ambiguous Confirmation View (e.g. Aloo vs Aadu)
export function AmbiguousConfirmView({ ambiguityData, onConfirm, language = 'hi' }) {
  const badgeText = language === 'kn' ? 'ದೃಢೀಕರಣ (Confirmation)' : language === 'te' ? 'నిర్ధారణ (Confirmation)' : language === 'en' ? 'Confirm Crop' : 'संदेह पुष्टि (Check Confirmation)';
  const headingText = language === 'kn' 
    ? 'ನೀವು "ಆಲೂಗಡ್ಡೆ" ಎಂದು ಹೇಳಿದ್ದೀರಾ?' 
    : language === 'te' 
    ? 'మీరు "బంగాళాదుంప" అన్నారా?' 
    : language === 'en'
    ? 'Did you say "Potato"?'
    : 'क्या आपने "आलू" कहा?';
  const subText = language === 'kn' 
    ? '"ಹೌದು" ಎಂದು ಹೇಳಿ ಅಥವಾ ಕೆಳಗಿನ ಚಿತ್ರವನ್ನು ಒತ್ತಿ:' 
    : language === 'te' 
    ? '"అవును" చెప్పండి, లేదా కింద సరైన చిత్రాన్ని తాకండి:' 
    : language === 'en'
    ? 'Say "Yes" or tap the correct picture below:'
    : '"हाँ" बोलें, या नीचे सही चित्र पर हाथ लगाएं:';

  const yesLabel = language === 'kn' ? 'ಹೌದು, ಆಲೂಗಡ್ಡೆ' : language === 'te' ? 'అవును, బంగాళాదుంప' : language === 'en' ? 'Yes, Potato' : 'हाँ, आलू';
  const noLabel = language === 'kn' ? 'ಇಲ್ಲ, ಬೇರೆ ಬೆಳೆ' : language === 'te' ? 'కాదు, ఇతర పంట' : language === 'en' ? 'No, Other Crop' : 'नहीं, आडू / अन्य';

  return (
    <div className="w-full bg-white border-3 border-gray-900 rounded-3xl p-4 my-3 shadow-2xl text-center select-none">
      <span className="inline-block px-3 py-1 rounded-full bg-amber-200 border border-amber-600 text-amber-950 text-xs font-black uppercase tracking-wider mb-2">
        {badgeText}
      </span>

      <h3 className="text-xl font-black text-gray-950 mb-1 leading-snug">
        {headingText}
      </h3>

      <p className="text-xs sm:text-sm font-bold text-gray-700 mb-3">
        {subText}
      </p>

      {/* 2 Big Tappable Cards */}
      <div className="grid grid-cols-2 gap-3 my-2">
        {/* Option 1: Aloo (Confirmed) */}
        <button
          onClick={() => onConfirm(true)}
          className="min-h-[140px] p-3 rounded-2xl border-3 border-emerald-600 bg-emerald-50 hover:bg-emerald-100 active:scale-95 flex flex-col items-center justify-center shadow-md transition-transform cursor-pointer"
        >
          <div className="w-16 h-16 rounded-xl bg-white border-2 border-emerald-600 flex items-center justify-center p-1 mb-2">
            <PotatoIcon className="w-12 h-12" />
          </div>
          <span className="text-lg font-black text-emerald-950 leading-tight">
            {yesLabel}
          </span>
          {language !== 'en' && (
            <span className="text-xs font-bold text-emerald-800 mt-0.5">
              (Yes, Potato)
            </span>
          )}
          <div className="mt-2 w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center">
            <Check className="w-5 h-5" strokeWidth={3} />
          </div>
        </button>

        {/* Option 2: Aadu / Other */}
        <button
          onClick={() => onConfirm(false)}
          className="min-h-[140px] p-3 rounded-2xl border-3 border-rose-500 bg-rose-50 hover:bg-rose-100 active:scale-95 flex flex-col items-center justify-center shadow-md transition-transform cursor-pointer"
        >
          <div className="w-16 h-16 rounded-xl bg-white border-2 border-rose-500 flex items-center justify-center p-1 mb-2 text-3xl">
            🍑
          </div>
          <span className="text-lg font-black text-rose-950 leading-tight">
            {noLabel}
          </span>
          {language !== 'en' && (
            <span className="text-xs font-bold text-rose-800 mt-0.5">
              (No, Other Crop)
            </span>
          )}
          <div className="mt-2 w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center">
            <X className="w-5 h-5" strokeWidth={3} />
          </div>
        </button>
      </div>

      <div className="mt-2 text-xs font-extrabold text-gray-500 flex items-center justify-center space-x-1">
        <Volume2 className="w-4 h-4 text-agri" />
        <span>
          {language === 'kn' ? 'ಮೈಕ್ ಆನ್ ಆಗಿದೆ: "ಹೌದು" ಅಥವಾ "ಇಲ್ಲ" ಎಂದು ಹೇಳಬಹುದು' : language === 'te' ? 'మైక్ ఆన్‌లో ఉంది: "అవును" లేదా "కాదు" అనవచ్చు' : language === 'en' ? 'Mic active: Say "Yes" or "No"' : 'माइक चालू है: "हाँ" या "नहीं" बोल सकते हैं'}
        </span>
      </div>
    </div>
  );
}

// 3. 6-Button Voice-Guided Visual Grid (After 2 consecutive failures)
export function VisualGridView({ onSelect, onBackToVoice, language = 'hi' }) {
  const getCropTitle = (item) => {
    if (language === 'kn') return item.kn;
    if (language === 'te') return item.te;
    if (language === 'en') return item.en;
    return item.hi;
  };

  const gridItems = [
    { id: 'onion', type: 'crop', hi: 'प्याज़ (कांदा)', kn: 'ಈರುಳ್ಳಿ (Onion)', te: 'ఉల్లిపాయ', en: 'Onion', icon: CROP_ICONS.onion, bg: 'bg-purple-50', border: 'border-purple-600' },
    { id: 'tomato', type: 'crop', hi: 'टमाटर', kn: 'ಟೊಮೆಟೊ (Tomato)', te: 'టమాటా', en: 'Tomato', icon: CROP_ICONS.tomato, bg: 'bg-red-50', border: 'border-red-600' },
    { id: 'wheat', type: 'crop', hi: 'गेहूं (गहू)', kn: 'ಗೋಧಿ (Wheat)', te: 'గోధుಮలు', en: 'Wheat', icon: CROP_ICONS.wheat, bg: 'bg-amber-50', border: 'border-amber-600' },
    { id: 'soybean', type: 'crop', hi: 'सोयाबीन', kn: 'ಸೋಯಾಬೀನ್ (Soybean)', te: 'సోయాబీన్', en: 'Soybean', icon: CROP_ICONS.soybean, bg: 'bg-lime-50', border: 'border-lime-600' },
    { id: 'potato', type: 'crop', hi: 'आलू (बटाटा)', kn: 'ಆಲೂಗಡ್ಡೆ (Potato)', te: 'బంగాళాదుంప', en: 'Potato', icon: CROP_ICONS.potato, bg: 'bg-yellow-50', border: 'border-yellow-700' },
    { id: 'weather', type: 'weather', hi: 'गाँव का मौसम', kn: 'ಊರಿನ ಹವಾಮಾನ', te: 'గ್ರಾಮ వాతావరణం', en: 'Village Weather', icon: RaincloudIcon, bg: 'bg-sky-50', border: 'border-sky-700' },
  ];

  const badgeText = language === 'kn' ? 'ದೃಶ್ಯ ಸಹಾಯ ಮೋಡ್ (Visual Assistant)' : language === 'te' ? 'దృశ్య సహాయ మోడ్ (Visual Assistant)' : language === 'en' ? 'Visual Assistant Mode' : 'दृश्य सहायता मोड (Visual Assistant)';
  const headingText = language === 'kn' ? 'ಬೆಳೆ ಅಥವಾ ಹವಾಮಾನದ ಮೇಲೆ ಕೈ ಇಡಿ' : language === 'te' ? 'పంట లేదా వాతావరణాన్ని తాకండి' : language === 'en' ? 'Tap Crop or Weather' : 'फसल या मौसम पर हाथ लगाएं';
  const subText = language === 'kn' ? 'ಒತ್ತಿದ ತಕ್ಷಣ ಬೆಲೆ ಅಥವಾ ಹವಾಮಾನವನ್ನು ಧ್ವನಿಯಲ್ಲಿ ತಿಳಿಸಲಾಗುವುದು' : language === 'te' ? 'తాకగానే ధర లేదా వాతావరణం వినిపిస్తుంది' : language === 'en' ? 'Spoken rates or weather forecast will play immediately' : 'दबाते ही भाव या मौसम बोलकर बताया जाएगा';
  const backText = language === 'kn' ? 'ಧ್ವನಿಯ ಮೂಲಕ ಕೇಳಿ (ಮೈಕ್ ಆನ್ ಮಾಡಿ)' : language === 'te' ? 'స్వరంతో అడగండి (మైక్ ప్రారంభించండి)' : language === 'en' ? 'Ask by Voice (Turn on Mic)' : 'आवाज़ से पूछें (माइक चालू करें)';

  return (
    <div className="w-full bg-white border-2 border-gray-900 rounded-2xl p-3 my-1 shadow-xl select-none">
      <div className="text-center mb-2">
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-rose-100 border border-rose-500 text-rose-950 text-[10px] font-black uppercase tracking-wider mb-1">
          {badgeText}
        </span>
        <h2 className="text-lg font-black text-gray-950 leading-tight">
          {headingText}
        </h2>
        <p className="text-[11px] font-bold text-gray-700">
          {subText}
        </p>
      </div>

      {/* 6-Button Illustrated Grid */}
      <div className="grid grid-cols-2 gap-2">
        {gridItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onSelect(item.type, item.id)}
              className={`min-h-[80px] p-2 rounded-xl border-2 ${item.border} ${item.bg} active:scale-95 shadow-sm flex flex-col items-center justify-center transition-transform hover:brightness-105 cursor-pointer`}
            >
              <div className="w-10 h-10 rounded-lg bg-white border border-gray-800 flex items-center justify-center p-0.5 mb-1 shadow-sm">
                <IconComponent className="w-7 h-7" />
              </div>
              <span className="text-sm font-black text-gray-950 text-center leading-tight">
                {getCropTitle(item)}
              </span>
              {language !== 'en' && (
                <span className="text-[10px] font-bold text-gray-600 uppercase">
                  {item.en}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Return to Voice Mode Button */}
      <button
        onClick={onBackToVoice}
        className="w-full mt-2.5 min-h-[42px] py-2 px-3 bg-emerald-800 hover:bg-emerald-900 active:scale-95 text-white font-black text-xs sm:text-sm rounded-xl shadow border-2 border-emerald-950 flex items-center justify-center space-x-2 transition-transform cursor-pointer"
      >
        <Mic className="w-4 h-4 text-amber-300" />
        <span>{backText}</span>
      </button>
    </div>
  );
}
