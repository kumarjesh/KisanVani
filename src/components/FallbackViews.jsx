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
  const badgeText = language === 'mr' 
    ? 'मागे जास्त आवाज आहे (Background Noise)' 
    : language === 'te' 
    ? 'వెనుక శబ్దం ఎక్కువగా ఉంది (Background Noise)' 
    : 'पीछे शोर अधिक है (Background Noise)';

  const headingText = language === 'mr' 
    ? 'कृपया फोन तोंडाजवळ आणा' 
    : language === 'te' 
    ? 'దయచేసి ఫోన్ నోటి దగ్గర పెట్టండి' 
    : 'कृपया फोन को मुंह के पास लाएं';

  const subText = language === 'mr' 
    ? 'शेतात मागे खूप आवाज आहे. कृपया फोन तोंडाजवळ आणून पुन्हा बोला.' 
    : language === 'te' 
    ? 'పొలంలో వెనుక శబ్దం ఉంది. దయచేసి ఫోన్ దగ్గరగా పెట్టి మళ్ళీ మాట్లాడండి.' 
    : 'खेत में पीछे शोर ज्यादा है। कृपया फोन को मुंह के पास लाकर दोबारा बोलें।';

  const btnText = language === 'mr' 
    ? 'जवळ आणून पुन्हा बोला (Retry)' 
    : language === 'te' 
    ? 'మళ్ళీ మాట్లాడండి (Retry)' 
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
  const badgeText = language === 'mr' ? 'खात्री करा (Confirmation)' : language === 'te' ? 'నిర్ధారణ (Confirmation)' : 'संदेह पुष्टि (Check Confirmation)';
  const headingText = language === 'mr' 
    ? 'तुम्ही "बटाटा" म्हणालात का?' 
    : language === 'te' 
    ? 'మీరు "బంగాళాదుంప" అన్నారా?' 
    : 'क्या आपने "आलू" कहा?';
  const subText = language === 'mr' 
    ? '"हो" बोला, किंवा खालील योग्य चित्रावर हात लावा:' 
    : language === 'te' 
    ? '"అవును" చెప్పండి, లేదా కింద సరైన చిత్రాన్ని తాకండి:' 
    : '"हाँ" बोलें, या नीचे सही चित्र पर हाथ लगाएं:';

  const yesLabel = language === 'mr' ? 'हो, बटाटा' : language === 'te' ? 'అవును, బంగాళాదుంప' : 'हाँ, आलू';
  const noLabel = language === 'mr' ? 'नाही, इतर पीक' : language === 'te' ? 'కాదు, ఇతర పంట' : 'नहीं, आडू / अन्य';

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
          <span className="text-xs font-bold text-emerald-800 mt-0.5">
            (Yes, Potato)
          </span>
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
          <span className="text-xs font-bold text-rose-800 mt-0.5">
            (No, Other Crop)
          </span>
          <div className="mt-2 w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center">
            <X className="w-5 h-5" strokeWidth={3} />
          </div>
        </button>
      </div>

      <div className="mt-2 text-xs font-extrabold text-gray-500 flex items-center justify-center space-x-1">
        <Volume2 className="w-4 h-4 text-agri" />
        <span>
          {language === 'mr' ? 'माइक सुरू आहे: "हो" किंवा "नाही" बोलू शकता' : language === 'te' ? 'మైక్ ఆన్‌లో ఉంది: "అవును" లేదా "కాదు" అనవచ్చు' : 'माइक चालू है: "हाँ" या "नहीं" बोल सकते हैं'}
        </span>
      </div>
    </div>
  );
}

// 3. 6-Button Voice-Guided Visual Grid (After 2 consecutive failures)
export function VisualGridView({ onSelect, onBackToVoice, language = 'hi' }) {
  const getCropTitle = (item) => {
    if (language === 'mr') return item.mr;
    if (language === 'te') return item.te;
    return item.hi;
  };

  const gridItems = [
    { id: 'onion', type: 'crop', hi: 'प्याज़ (कांदा)', mr: 'कांदा', te: 'ఉల్లిపాయ', eng: 'Onion', icon: CROP_ICONS.onion, bg: 'bg-purple-50', border: 'border-purple-600' },
    { id: 'tomato', type: 'crop', hi: 'टमाटर', mr: 'टोमॅटो', te: 'టమాటా', eng: 'Tomato', icon: CROP_ICONS.tomato, bg: 'bg-red-50', border: 'border-red-600' },
    { id: 'wheat', type: 'crop', hi: 'गेहूं (गहू)', mr: 'गहू', te: 'గోధుమలు', eng: 'Wheat', icon: CROP_ICONS.wheat, bg: 'bg-amber-50', border: 'border-amber-600' },
    { id: 'soybean', type: 'crop', hi: 'सोयाबीन', mr: 'सोयाबीन', te: 'సోయాబీన్', eng: 'Soybean', icon: CROP_ICONS.soybean, bg: 'bg-lime-50', border: 'border-lime-600' },
    { id: 'potato', type: 'crop', hi: 'आलू (बटाटा)', mr: 'बटाटा', te: 'బంగాళాదుంప', eng: 'Potato', icon: CROP_ICONS.potato, bg: 'bg-yellow-50', border: 'border-yellow-700' },
    { id: 'weather', type: 'weather', hi: 'गाँव का मौसम', mr: 'गावातील हवामान', te: 'గ్రామ వాతావరణం', eng: 'Village Weather', icon: RaincloudIcon, bg: 'bg-sky-50', border: 'border-sky-700' },
  ];

  const badgeText = language === 'mr' ? 'दृश्य मदत मोड (Visual Assistant)' : language === 'te' ? 'దృశ్య సహాయ మోడ్ (Visual Assistant)' : 'दृश्य सहायता मोड (Visual Assistant)';
  const headingText = language === 'mr' ? 'पीक किंवा हवामानावर हात लावा' : language === 'te' ? 'పంట లేదా వాతావరణాన్ని తాకండి' : 'फसल या मौसम पर हाथ लगाएं';
  const subText = language === 'mr' ? 'दाबताच भाव किंवा हवामान बोलून सांगितले जाईल' : language === 'te' ? 'తాకగానే ధర లేదా వాతావరణం వినిపిస్తుంది' : 'दबाते ही भाव या मौसम बोलकर बताया जाएगा';
  const backText = language === 'mr' ? 'आवाजाने विचारा (माइक सुरू करा)' : language === 'te' ? 'స్వరంతో అడగండి (మైక్ ప్రారంభించండి)' : 'आवाज़ से पूछें (माइक चालू करें)';

  return (
    <div className="w-full bg-white border-3 border-gray-900 rounded-3xl p-4 my-2 shadow-2xl select-none">
      <div className="text-center mb-3">
        <span className="inline-block px-3 py-1 rounded-full bg-rose-100 border border-rose-500 text-rose-950 text-xs font-black uppercase tracking-wider mb-1">
          {badgeText}
        </span>
        <h2 className="text-2xl font-black text-gray-950 leading-tight">
          {headingText}
        </h2>
        <p className="text-xs sm:text-sm font-bold text-gray-700">
          {subText}
        </p>
      </div>

      {/* 6-Button Illustrated Grid */}
      <div className="grid grid-cols-2 gap-3">
        {gridItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onSelect(item.type, item.id)}
              className={`min-h-[110px] p-2.5 rounded-2xl border-3 ${item.border} ${item.bg} active:scale-95 shadow-md flex flex-col items-center justify-center transition-transform hover:brightness-105 cursor-pointer`}
            >
              <div className="w-14 h-14 rounded-xl bg-white border-2 border-gray-800 flex items-center justify-center p-1 mb-1 shadow-sm">
                <IconComponent className="w-10 h-10" />
              </div>
              <span className="text-base font-black text-gray-950 text-center leading-tight">
                {getCropTitle(item)}
              </span>
              <span className="text-[11px] font-bold text-gray-600 uppercase">
                {item.eng}
              </span>
            </button>
          );
        })}
      </div>

      {/* Return to Voice Mode Button */}
      <button
        onClick={onBackToVoice}
        className="w-full mt-4 min-h-[50px] py-2.5 px-4 bg-emerald-800 hover:bg-emerald-900 active:scale-95 text-white font-black text-sm rounded-xl shadow border-2 border-emerald-950 flex items-center justify-center space-x-2 transition-transform cursor-pointer"
      >
        <Mic className="w-4 h-4 text-amber-300" />
        <span>{backText}</span>
      </button>
    </div>
  );
}
