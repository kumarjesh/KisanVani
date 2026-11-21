import React from 'react';
import { Volume2, Sparkles } from 'lucide-react';
import { 
  CROP_ICONS, 
  RaincloudIcon, 
  CrossedOutSprayerIcon, 
  AllowedSprayerIcon, 
  UpwardTrendArrow, 
  DownwardTrendArrow 
} from './icons/CustomIcons';

/**
 * ResultCard - Displays high-contrast Mandi Price Card or Weather Card
 * Fully localized across Hindi, Marathi, and Telugu.
 */
export default function ResultCard({
  result,
  language = 'hi',
  isSpeaking,
  onReplayAudio,
  onOpenSimulator,
}) {
  if (!result) return null;

  const isMandi = result.type === 'mandi';
  const isWeather = result.type === 'weather';

  // Crop name localized
  const getCropDisplayName = () => {
    if (!result.cropInfo) return 'Crop';
    if (language === 'mr') return result.cropInfo.marathiName || result.cropInfo.name;
    if (language === 'te') return result.cropInfo.teluguName || result.cropInfo.name;
    return result.cropInfo.hindiName || result.cropInfo.name;
  };

  // Mandi name localized
  const getMandiDisplayName = () => {
    if (!result.mandiInfo) return 'Mandi';
    if (language === 'mr') return `${result.mandiInfo.marathiName || result.mandiInfo.name} बाजारपेठ`;
    if (language === 'te') return `${result.mandiInfo.teluguName || result.mandiInfo.name} మార్కెట్`;
    return `${result.mandiInfo.hindiName || result.mandiInfo.name} मंडी`;
  };

  // Weather condition localized
  const getWeatherCondition = () => {
    if (!result.data || !result.data.today) return '';
    if (language === 'mr') return result.data.today.conditionMr || result.data.today.condition;
    if (language === 'te') return result.data.today.conditionTe || result.data.today.condition;
    return result.data.today.conditionHi || result.data.today.condition;
  };

  // Spray reason localized
  const getSprayReason = () => {
    if (!result.data || !result.data.today) return '';
    if (language === 'mr') return result.data.today.sprayReasonMr;
    if (language === 'te') return result.data.today.sprayReasonTe;
    return result.data.today.sprayReasonHi;
  };

  return (
    <div className="w-full px-3 my-2 select-none">
      {/* 1. Mandi Price Result Card */}
      {isMandi && result.data && (
        <div className="w-full bg-white border-3 border-gray-900 rounded-3xl p-4 shadow-xl text-gray-900 overflow-hidden relative">
          {/* Top Header Tag */}
          <div className="flex items-center justify-between border-b-2 border-gray-200 pb-2 mb-3">
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-1 rounded-lg bg-agri text-white text-xs font-black uppercase tracking-wider">
                {language === 'mr' ? 'बाजार भाव' : language === 'te' ? 'మార్కెట్ ధరలు' : 'मंडी भाव'}
              </span>
              <span className="text-xs font-extrabold text-gray-600">
                {result.data.lastUpdated}
              </span>
            </div>
            <span className="text-xs font-bold text-gray-700 bg-gray-100 px-2 py-0.5 rounded-md">
              {language === 'mr' ? 'आवक:' : language === 'te' ? 'రాక:' : 'आवक:'} {result.data.arrivalQuantity}
            </span>
          </div>

          {/* Crop Icon + Names */}
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-16 h-16 rounded-2xl bg-cream-100 border-2 border-gray-800 flex items-center justify-center p-1 shadow-inner">
              {CROP_ICONS[result.data.cropId] ? (
                React.createElement(CROP_ICONS[result.data.cropId], { className: "w-12 h-12" })
              ) : (
                <span className="text-3xl">🌾</span>
              )}
            </div>
            <div>
              <h2 className="text-2xl font-black text-gray-950 leading-tight">
                {getCropDisplayName()}
              </h2>
              <p className="text-sm font-bold text-agri">
                {getMandiDisplayName()} • <span className="text-gray-700 font-semibold">{result.data.varietyName}</span>
              </p>
            </div>
          </div>

          {/* Oversized Modal Price Highlight */}
          <div className="bg-[#E8F5E9] border-2 border-[#1B5E20] rounded-2xl p-3 text-center my-2 shadow-sm">
            <div className="text-xs font-black text-[#1B5E20] uppercase tracking-wider mb-0.5">
              {language === 'mr' ? 'आजचा सरासरी भाव (Modal Rate)' : language === 'te' ? 'ఈరోజు సగటు ధర (Modal Rate)' : 'आज का आम भाव (Modal Rate)'}
            </div>
            <div className="text-4xl sm:text-5xl font-black text-gray-950 tracking-tight">
              ₹{result.data.modalPrice.toLocaleString('en-IN')}
              <span className="text-base sm:text-lg font-bold text-gray-700 ml-1">
                {language === 'te' ? '/ క్వింటాల్' : '/ क्विंटल'}
              </span>
            </div>
          </div>

          {/* High / Low Range & Price Trend Arrow */}
          <div className="grid grid-cols-2 gap-2 mt-3">
            {/* Range */}
            <div className="bg-gray-50 border-2 border-gray-700 rounded-xl p-2.5 flex flex-col justify-center">
              <span className="text-[11px] font-extrabold text-gray-600 uppercase">
                {language === 'mr' ? 'भाव मर्यादा (Min - Max)' : language === 'te' ? 'ధర పరిధి (Min - Max)' : 'भाव दायरा (Min - Max)'}
              </span>
              <span className="text-lg font-black text-gray-900 mt-0.5">
                ₹{result.data.minPrice.toLocaleString('en-IN')} - ₹{result.data.maxPrice.toLocaleString('en-IN')}
              </span>
            </div>

            {/* Yesterday Change */}
            <div className={`border-2 rounded-xl p-2.5 flex items-center space-x-2 ${
              result.data.changeFromYesterday > 0
                ? 'bg-emerald-50 border-emerald-700 text-emerald-950'
                : result.data.changeFromYesterday < 0
                ? 'bg-rose-50 border-rose-700 text-rose-950'
                : 'bg-gray-50 border-gray-700 text-gray-900'
            }`}>
              {result.data.changeFromYesterday > 0 ? (
                <UpwardTrendArrow className="w-8 h-8 flex-shrink-0" />
              ) : result.data.changeFromYesterday < 0 ? (
                <DownwardTrendArrow className="w-8 h-8 flex-shrink-0" />
              ) : null}
              <div className="leading-tight">
                <span className="text-[11px] font-extrabold uppercase block">
                  {language === 'mr' ? 'कालपासून बदल' : language === 'te' ? 'నిన్నటి మార్పు' : 'कल से बदलाव'}
                </span>
                <span className="text-base font-black">
                  {result.data.changeFromYesterday > 0 
                    ? `+₹${result.data.changeFromYesterday} ${language === 'mr' ? 'वाढ' : language === 'te' ? 'పెరిగింది' : 'तेज'}` 
                    : result.data.changeFromYesterday < 0
                    ? `-₹${Math.abs(result.data.changeFromYesterday)} ${language === 'mr' ? 'घट' : language === 'te' ? 'తగ్గింది' : 'मंदी'}`
                    : (language === 'mr' ? 'स्थिर' : language === 'te' ? 'స్థిరం' : 'समान')}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Weather Forecast Result Card */}
      {isWeather && result.data && (
        <div className="w-full bg-white border-3 border-gray-900 rounded-3xl p-4 shadow-xl text-gray-900 overflow-hidden relative">
          {/* Header */}
          <div className="flex items-center justify-between border-b-2 border-gray-200 pb-2 mb-3">
            <span className="px-2.5 py-1 rounded-lg bg-sky-800 text-white text-xs font-black uppercase tracking-wider">
              {language === 'mr' ? 'हवामान इशारा व अंदाज' : language === 'te' ? 'వాతావరణ హెచ్చరిక మరియు సూచన' : 'मौसम चेतावनी व पूर्वानुमान'}
            </span>
            <span className="text-xs font-bold text-gray-700">
              {result.data.locationName}
            </span>
          </div>

          {/* Today's Weather Spotlight: 29°C & 80% Rain */}
          <div className="flex items-center justify-between bg-sky-50 border-2 border-sky-800 rounded-2xl p-3 mb-3 shadow-inner">
            <div className="flex items-center space-x-3">
              <div className="w-16 h-16 rounded-xl bg-white border-2 border-sky-800 flex items-center justify-center p-1">
                <RaincloudIcon className="w-12 h-12" />
              </div>
              <div>
                <div className="text-3xl sm:text-4xl font-black text-gray-950">
                  {result.data.today.temperature}°C
                </div>
                <div className="text-sm font-extrabold text-sky-900">
                  {getWeatherCondition()}
                </div>
              </div>
            </div>

            {/* Rain Probability Badge */}
            <div className="text-right">
              <span className="text-xs font-black text-sky-900 uppercase block">
                {language === 'mr' ? 'पाऊस शक्यता' : language === 'te' ? 'వర్ష సూచన' : 'बारिश संभावना'}
              </span>
              <span className="text-3xl font-black text-sky-800">
                {result.data.today.rainProbability}%
              </span>
            </div>
          </div>

          {/* CRITICAL PESTICIDE SPRAY ADVISORY (Crossed-Out Sprayer) */}
          <div className={`w-full rounded-2xl border-3 p-3 flex items-center space-x-3 shadow-md my-2 ${
            !result.data.today.sprayAdvisory
              ? 'bg-[#FFEBEE] border-[#C62828] text-[#B71C1C]'
              : 'bg-[#E8F5E9] border-[#2E7D32] text-[#1B5E20]'
          }`}>
            <div className="flex-shrink-0">
              {!result.data.today.sprayAdvisory ? (
                <CrossedOutSprayerIcon className="w-14 h-14" />
              ) : (
                <AllowedSprayerIcon className="w-14 h-14" />
              )}
            </div>
            <div>
              <div className="text-sm sm:text-base font-black leading-tight flex items-center space-x-1">
                <span>
                  {!result.data.today.sprayAdvisory 
                    ? (language === 'mr' ? '⚠️ आज कीटकनाशक/औषध फवारणी करू नका!' : language === 'te' ? '⚠️ ఈరోజు క్రిమిసంహారక మందులు పిచికారీ చేయవద్దు!' : '⚠️ आज कीटनाशक/दवा का छिड़काव ना करें!')
                    : (language === 'mr' ? '✅ आज फवारणीसाठी अनुकूल हवामान' : language === 'te' ? '✅ ఈరోజు పిచికారీకి అనుకూలమైన వాతావరణం' : '✅ आज छिड़काव के लिए अनुकूल मौसम')}
                </span>
              </div>
              <p className="text-xs sm:text-sm font-bold text-gray-800 mt-1">
                {getSprayReason()}
              </p>
            </div>
          </div>

          {/* 3-Day Forecast Strip */}
          <div className="mt-3 pt-2 border-t-2 border-gray-200">
            <span className="text-[11px] font-black text-gray-700 uppercase tracking-wide block mb-1.5">
              {language === 'mr' ? 'पुढील ३ दिवसांचा अंदाज:' : language === 'te' ? 'తదుపరి 3 రోజుల సూచన:' : 'अगले 3 दिनों का पूर्वानुमान:'}
            </span>
            <div className="grid grid-cols-3 gap-1.5 text-center">
              {result.data.days.map((d, idx) => (
                <div key={idx} className="bg-gray-50 border-2 border-gray-700 rounded-xl p-1.5 flex flex-col items-center">
                  <span className="text-[10px] font-black text-gray-700 leading-none">{d.day.split(' ')[0]}</span>
                  <span className="text-base font-black text-gray-950 my-0.5">{d.temp}</span>
                  <span className="text-[11px] font-black text-sky-800 bg-sky-100 px-1.5 py-0.5 rounded-full">
                    🌧️ {d.rain}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Result Card Action Bar */}
      <div className="w-full flex items-center space-x-2 mt-3">
        {/* "Phir Se Sunein" (Replay Audio) */}
        <button
          onClick={onReplayAudio}
          className="flex-1 min-h-[56px] py-3 px-3 bg-[#1B5E20] hover:bg-[#256d2b] active:scale-95 text-white font-black text-base rounded-2xl shadow-lg border-2 border-gray-900 flex items-center justify-center space-x-2 transition-transform"
        >
          <Volume2 className={`w-6 h-6 ${isSpeaking ? 'animate-bounce' : ''}`} strokeWidth={2.5} />
          <span>
            {language === 'mr' ? 'पुन्हा ऐका (Replay)' : language === 'te' ? 'మరలా వినండి (Replay)' : 'फिर से सुनें (Replay)'}
          </span>
        </button>

        {/* Demo Utterance Simulator Trigger */}
        <button
          onClick={onOpenSimulator}
          className="min-h-[56px] px-3.5 bg-amberGold hover:bg-amberGold-light active:scale-95 text-black font-black text-sm rounded-2xl shadow-lg border-2 border-gray-900 flex items-center space-x-1.5 transition-transform"
        >
          <Sparkles className="w-5 h-5 text-black" strokeWidth={2.5} />
          <span>
            {language === 'mr' ? 'डेमो सिम्युलेटर' : language === 'te' ? 'డెమో సిమ్యులేటర్' : 'डेमो सिमुलेटर'}
          </span>
        </button>
      </div>
    </div>
  );
}
