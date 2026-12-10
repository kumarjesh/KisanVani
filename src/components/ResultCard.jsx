import React from 'react';
import { Volume2, Sparkles, TrendingUp, TrendingDown, Calendar, CheckCircle2, Sun } from 'lucide-react';
import { 
  CROP_ICONS, 
  RaincloudIcon, 
  CrossedOutSprayerIcon, 
  AllowedSprayerIcon
} from './icons/CustomIcons';

/**
 * ResultCard - High-contrast sunlight-readable results for:
 * 1. Single Crop Mandi Price Card
 * 2. Full City Market Catalog Card ("What vegetables are selling in my mandi today?")
 * 3. 30-Day Monthly Trend Card ("How have prices been over the past month?")
 * 4. Weather Forecast Card with Pesticide Spray Advisory
 * Fully localized for: Hindi (hi) | Kannada (kn) | Telugu (te) | English (en)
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
  const isCatalog = result.type === 'market_catalog';
  const isMonthlyTrend = result.type === 'monthly_trend';
  const isWeather = result.type === 'weather';

  const getCropDisplayName = (cropInfo) => {
    if (!cropInfo) return 'Crop';
    if (language === 'kn') return cropInfo.kannadaName || cropInfo.name;
    if (language === 'te') return cropInfo.teluguName || cropInfo.name;
    if (language === 'en') return cropInfo.name || cropInfo.hindiName;
    return cropInfo.hindiName || cropInfo.name;
  };

  const getMandiDisplayName = (mandiInfo) => {
    if (!mandiInfo) return 'Mandi';
    if (language === 'kn') return mandiInfo.kannadaName || mandiInfo.name;
    if (language === 'te') return mandiInfo.teluguName || mandiInfo.name;
    if (language === 'en') return mandiInfo.name;
    return mandiInfo.hindiName || mandiInfo.name;
  };

  const getReplayText = () => {
    switch (language) {
      case 'kn': return 'ಮತ್ತೆ ಕೇಳಿ (Replay)';
      case 'te': return 'మరలా వినండి (Replay)';
      case 'en': return 'Listen Again (Replay)';
      case 'hi':
      default: return 'फिर से सुनें (Replay)';
    }
  };

  const getSimulatorBtnText = () => {
    switch (language) {
      case 'kn': return 'ಡೆಮೊ ಸಿಮ್ಯುಲೇಟರ್';
      case 'te': return 'డెమో సిమ్యులేటర్';
      case 'en': return 'Demo Simulator';
      case 'hi':
      default: return 'डेमो सिमुलेटर';
    }
  };

  const getForecastDayTitle = (idx) => {
    switch (language) {
      case 'te':
        return idx === 0 ? 'ఈరోజు' : idx === 1 ? 'రేపు' : 'ఎల్లుండి';
      case 'kn':
        return idx === 0 ? 'ಇಂದು' : idx === 1 ? 'ನಾಳೆ' : 'ನಾಡಿದ್ದು';
      case 'en':
        return idx === 0 ? 'Today' : idx === 1 ? 'Tomorrow' : 'Day 3';
      case 'hi':
      default:
        return idx === 0 ? 'आज' : idx === 1 ? 'कल' : 'परसों';
    }
  };

  return (
    <div className="w-full px-3 my-2 select-none">
      
      {/* =========================================================================
          1. MARKET CATALOG CARD: "What vegetables are selling in my city mandi today?"
         ========================================================================= */}
      {isCatalog && result.catalog && (
        <div className="w-full bg-white border-3 border-gray-900 rounded-3xl p-4 shadow-xl text-gray-900 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between border-b-2 border-gray-200 pb-2 mb-3">
            <div className="flex items-center space-x-1.5">
              <span className="px-2.5 py-1 rounded-lg bg-agri text-white text-xs font-black uppercase tracking-wider">
                {language === 'kn' ? 'ಮಾರುಕಟ್ಟೆ ಸರಕುಗಳ ಪಟ್ಟಿ' : language === 'te' ? 'మార్కెట్ కూరగాయల జాబితా' : language === 'en' ? 'MANDI COMMODITY LIST' : 'मंडी आवक व भाव सूची'}
              </span>
              <span className="text-xs font-extrabold text-agri">
                {result.catalog.items.length} {language === 'kn' ? 'ಬೆಳೆಗಳು' : language === 'te' ? 'పంటలు' : language === 'en' ? 'Crops' : 'फसलें'}
              </span>
            </div>
            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
              result.catalog.isLiveAgmarknet
                ? 'bg-emerald-100 text-emerald-900 border-emerald-500'
                : 'bg-amber-50 text-amber-900 border-amber-400'
            }`}>
              {result.catalog.isLiveAgmarknet
                ? `🟢 LIVE • ${result.catalog.arrivalDate || 'Agmarknet'}`
                : (language === 'en' ? 'Reference List' : language === 'kn' ? 'ಸಂದರ್ಭ ಪಟ್ಟಿ' : language === 'te' ? 'సూచన ధరలు' : 'संदर्भ सूची')}
            </span>
          </div>

          <div className="text-center mb-3">
            <h3 className="text-xl font-black text-gray-950">
              {language === 'kn' ? 'ಇಂದು ನಿಮ್ಮ ಮಂಡಿಯಲ್ಲಿ ಮಾರಾಟವಾಗುತ್ತಿರುವ ಬೆಳೆಗಳು' : language === 'te' ? 'ఈరోజు మార్కెట్లో అమ్ముడవుతున్న కూరగాయలు' : language === 'en' ? 'Commodities Trading in Mandi Today' : 'आज आपकी मंडी में बिक रही सब्जियां'}
            </h3>
            <p className="text-xs font-bold text-gray-600">
              {result.catalog.mandi.name} • {result.catalog.mandi.state}
            </p>
          </div>

          {/* Grid of Vegetables in this specific city mandi */}
          <div className="grid grid-cols-2 gap-2.5 max-h-[300px] overflow-y-auto pr-1">
            {result.catalog.items.map((item, idx) => {
              const IconComp = CROP_ICONS[item.cropId] || null;
              return (
                <div 
                  key={idx}
                  className="bg-cream-100/70 border-2 border-gray-800 rounded-2xl p-2.5 flex flex-col justify-between shadow-sm"
                >
                  <div className="flex items-center space-x-2">
                    <div className="w-10 h-10 rounded-xl bg-white border border-gray-700 flex items-center justify-center p-0.5 flex-shrink-0">
                      {IconComp ? <IconComp className="w-7 h-7" /> : <span className="text-lg">🌾</span>}
                    </div>
                    <div className="min-w-0 leading-tight">
                      <span className="text-sm font-black text-gray-950 truncate block">
                        {getCropDisplayName(item.cropInfo)}
                      </span>
                      <span className="text-[10px] font-bold text-gray-500 truncate block">
                        {item.varietyName?.split(' ')[0]}
                      </span>
                    </div>
                  </div>

                  <div className="mt-2 pt-1 border-t border-gray-300 flex items-baseline justify-between">
                    <div>
                      <span className="text-xs text-gray-600 font-bold block leading-none">
                        {language === 'kn' ? 'ದರ:' : language === 'te' ? 'ధర:' : language === 'en' ? 'Modal:' : 'आम भाव:'}
                      </span>
                      <span className="text-base font-black text-agri">
                        ₹{item.modalPrice.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded ${
                      item.changeFromYesterday === null || item.changeFromYesterday === undefined
                        ? 'bg-emerald-100 text-emerald-900'
                        : item.changeFromYesterday > 0 
                        ? 'bg-emerald-100 text-emerald-950' 
                        : item.changeFromYesterday < 0 
                        ? 'bg-rose-100 text-rose-950' 
                        : 'bg-gray-200 text-gray-800'
                    }`}>
                      {item.changeFromYesterday === null || item.changeFromYesterday === undefined
                        ? 'LIVE'
                        : item.changeFromYesterday > 0 ? `+₹${item.changeFromYesterday}` : item.changeFromYesterday < 0 ? `-₹${Math.abs(item.changeFromYesterday)}` : '='}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =========================================================================
          2. MONTHLY TREND CARD: "What are the prices per month? (30-day analysis)"
         ========================================================================= */}
      {isMonthlyTrend && result.trendData && (
        <div className="w-full bg-white border-3 border-gray-900 rounded-3xl p-4 shadow-xl text-gray-900 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between border-b-2 border-gray-200 pb-2 mb-3">
            <span className="px-2.5 py-1 rounded-lg bg-indigo-900 text-white text-xs font-black uppercase tracking-wider flex items-center space-x-1">
              <Calendar className="w-3.5 h-3.5 mr-1" />
              <span>{language === 'kn' ? '30 ದಿನಗಳ ಮಾಸಿಕ ವಿಶ್ಲೇಷಣೆ' : language === 'te' ? '30 రోజుల విశ్లేషణ' : language === 'en' ? '30-DAY MONTHLY ANALYSIS' : '30 दिनों का मासिक विश्लेषण'}</span>
            </span>
            <span className="text-xs font-bold text-gray-700">
              {getMandiDisplayName(result.trendData.mandiInfo)}
            </span>
          </div>

          {/* Crop Title */}
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-14 h-14 rounded-2xl bg-cream-100 border-2 border-gray-800 flex items-center justify-center p-1">
              {CROP_ICONS[result.trendData.cropId] ? (
                React.createElement(CROP_ICONS[result.trendData.cropId], { className: "w-10 h-10" })
              ) : (
                <span className="text-2xl">🌾</span>
              )}
            </div>
            <div>
              <h2 className="text-2xl font-black text-gray-950 leading-tight">
                {getCropDisplayName(result.trendData.cropInfo)}
              </h2>
              <p className="text-xs font-bold text-indigo-900">
                {result.trendData.mandiInfo?.name} APMC • {language === 'en' ? 'Monthly Price Comparison' : language === 'kn' ? 'ಮಾಸಿಕ ದರ ಹೋಲಿಕೆ' : language === 'te' ? 'నెలవారీ ధర పోలిక' : 'मासिक भाव तुलना'}
              </p>
            </div>
          </div>

          {/* Comparison Cards: Today vs 30-Day Average */}
          <div className="grid grid-cols-2 gap-2 my-2">
            <div className="bg-emerald-50 border-2 border-emerald-700 rounded-2xl p-2.5 text-center">
              <span className="text-[10px] font-black uppercase text-emerald-900 block">
                {language === 'kn' ? 'ಇಂದಿನ ದರ (Today)' : language === 'te' ? 'ఈరోజు ధర (Today)' : language === 'en' ? "Today's Price" : 'आज का भाव (Today)'}
              </span>
              <span className="text-2xl sm:text-3xl font-black text-gray-950">
                ₹{result.trendData.currentPrice.toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] font-bold text-gray-600 block">
                {language === 'en' ? 'per quintal' : language === 'kn' ? 'ಪ್ರತಿ ಕ್ವಿಂಟಾಲ್‌ಗೆ' : language === 'te' ? 'క్వింటాలుకు' : 'प्रति क्विंटल'}
              </span>
            </div>

            <div className="bg-indigo-50 border-2 border-indigo-700 rounded-2xl p-2.5 text-center">
              <span className="text-[10px] font-black uppercase text-indigo-900 block">
                {language === 'kn' ? '30 ದಿನದ ಸರಾಸರಿ (Monthly Avg)' : language === 'te' ? '30 రోజుల సగటు' : language === 'en' ? '30-Day Average' : '30 दिन का औसत (Monthly Avg)'}
              </span>
              <span className="text-2xl sm:text-3xl font-black text-indigo-950">
                ₹{result.trendData.monthlyAverage.toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] font-bold text-gray-600 block">
                {language === 'en' ? 'per quintal' : language === 'kn' ? 'ಪ್ರತಿ ಕ್ವಿಂಟಾಲ್‌ಗೆ' : language === 'te' ? 'క్విಂಟాలుకు' : 'प्रति क्विंटल'}
              </span>
            </div>
          </div>

          {/* Trend Delta Pill */}
          <div className={`w-full py-2 px-3 rounded-xl border-2 flex items-center justify-between my-2 font-black text-xs ${
            result.trendData.diff >= 0
              ? 'bg-emerald-100 border-emerald-700 text-emerald-950'
              : 'bg-rose-100 border-rose-700 text-rose-950'
          }`}>
            <div className="flex items-center space-x-1.5">
              {result.trendData.diff >= 0 ? (
                <TrendingUp className="w-4 h-4 text-emerald-700" strokeWidth={3} />
              ) : (
                <TrendingDown className="w-4 h-4 text-rose-700" strokeWidth={3} />
              )}
              <span>
                {language === 'en'
                  ? `₹${Math.abs(result.trendData.diff)} ${result.trendData.diff >= 0 ? 'above' : 'below'} 30-day average`
                  : language === 'kn'
                  ? `ಸರಾಸರಿಗಿಂತ ${result.trendData.diff >= 0 ? '+' : '-'}₹${Math.abs(result.trendData.diff)} ${result.trendData.diff >= 0 ? 'ಹೆಚ್ಚಾಗಿದೆ' : 'ಕಡಿಮೆಯಾಗಿದೆ'}`
                  : language === 'te'
                  ? `సగటు కంటే ${result.trendData.diff >= 0 ? '+' : '-'}₹${Math.abs(result.trendData.diff)} ${result.trendData.diff >= 0 ? 'ఎక్కువ' : 'తక్కువ'}`
                  : result.trendData.diff >= 0 
                  ? `औसत से +₹${result.trendData.diff} अधिक चल रहा है` 
                  : `औसत से -₹${Math.abs(result.trendData.diff)} कम चल रहा है`}
              </span>
            </div>
            <span className="uppercase text-[10px] px-2 py-0.5 rounded bg-white border font-extrabold">
              {result.trendData.trend}
            </span>
          </div>

          {/* 30-Day High / Low Corridor */}
          <div className="bg-gray-50 border-2 border-gray-700 rounded-xl p-2 flex items-center justify-around my-2 text-center text-xs">
            <div>
              <span className="text-gray-500 font-bold block text-[10px]">
                {language === 'en' ? 'Monthly High' : language === 'kn' ? 'ತಿಂಗಳ ಗರಿಷ್ಠ (High)' : language === 'te' ? 'నెలవారీ గరిష్టం (High)' : 'महीने का सबसे ऊंचा (High)'}
              </span>
              <span className="font-black text-emerald-700 text-sm">₹{result.trendData.monthlyHigh}</span>
            </div>
            <div className="h-6 w-px bg-gray-300"></div>
            <div>
              <span className="text-gray-500 font-bold block text-[10px]">
                {language === 'en' ? 'Monthly Low' : language === 'kn' ? 'ತಿಂಗಳ ಕನಿಷ್ಠ (Low)' : language === 'te' ? 'నెలవారీ కనిష్టం (Low)' : 'महीने का सबसे निचला (Low)'}
              </span>
              <span className="font-black text-rose-700 text-sm">₹{result.trendData.monthlyLow}</span>
            </div>
          </div>

          {/* Advisory Box */}
          <div className="bg-cream-100 border-2 border-amberGold-dark rounded-xl p-2.5 mt-2 flex items-start space-x-2">
            <CheckCircle2 className="w-5 h-5 text-agri flex-shrink-0 mt-0.5" />
            <p className="text-xs font-black text-gray-900 leading-snug">
              {language === 'kn' 
                ? (result.trendData.recommendationKn || result.trendData.recommendationHi)
                : language === 'te' 
                ? result.trendData.recommendationTe 
                : language === 'en'
                ? (result.trendData.recommendationEn || result.trendData.recommendationHi)
                : result.trendData.recommendationHi}
            </p>
          </div>
        </div>
      )}

      {/* =========================================================================
          3. SINGLE CROP MANDI PRICE CARD
         ========================================================================= */}
      {isMandi && result.data && (
        <div className="w-full bg-white border-3 border-gray-900 rounded-3xl p-4 shadow-xl text-gray-900 overflow-hidden relative">
          {/* Top Header Tag */}
          <div className="flex items-center justify-between border-b-2 border-gray-200 pb-2 mb-3">
            <div className="flex items-center space-x-1.5">
              <span className="px-2.5 py-1 rounded-lg bg-agri text-white text-xs font-black uppercase tracking-wider">
                {language === 'kn' ? 'ಮಾರುಕಟ್ಟೆ ದರ' : language === 'te' ? 'మార్కెట్ ధరలు' : language === 'en' ? 'MANDI RATE' : 'मंडी भाव'}
              </span>
              <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                result.data.isLive
                  ? 'bg-emerald-100 text-emerald-900 border-emerald-500'
                  : 'bg-amber-50 text-amber-900 border-amber-400'
              }`}>
                {result.data.isLive
                  ? '🟢 LIVE'
                  : (language === 'en' ? 'Reference' : language === 'kn' ? 'ಸಂದರ್ಭ ದರ' : language === 'te' ? 'సూచన ధర' : 'संदर्भ भाव')}
              </span>
              <span className="text-[11px] font-bold text-gray-600 truncate">
                {result.data.lastUpdated}
              </span>
            </div>
            <span className="text-[11px] font-bold text-gray-700 bg-gray-100 px-2 py-0.5 rounded-md flex-shrink-0">
              {result.data.isLive
                ? result.data.arrivalQuantity
                : `${language === 'kn' ? 'ಆವಕ:' : language === 'te' ? 'రాక:' : language === 'en' ? 'Arrival:' : 'आवक:'} ${result.data.arrivalQuantity}`}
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
                {getCropDisplayName(result.cropInfo)}
              </h2>
              <p className="text-sm font-bold text-agri">
                {getMandiDisplayName(result.mandiInfo)} • <span className="text-gray-700 font-semibold">{result.data.varietyName}</span>
              </p>
            </div>
          </div>

          {/* Oversized Modal Price Highlight */}
          <div className="bg-[#E8F5E9] border-2 border-[#1B5E20] rounded-2xl p-3 text-center my-2 shadow-sm">
            <div className="text-xs font-black text-[#1B5E20] uppercase tracking-wider mb-0.5">
              {language === 'kn' ? 'ಇಂದಿನ ಸರಾಸರಿ ದರ (Modal Rate)' : language === 'te' ? 'ఈరోజు సగటు ధర (Modal Rate)' : language === 'en' ? "Today's Modal Rate" : 'आज का आम भाव (Modal Rate)'}
            </div>
            <div className="text-4xl sm:text-5xl font-black text-gray-950 tracking-tight">
              ₹{result.data.modalPrice.toLocaleString('en-IN')}
              <span className="text-base sm:text-lg font-bold text-gray-700 ml-1">
                {language === 'en' ? '/ Quintal' : language === 'kn' ? '/ ಕ್ವಿಂಟಾಲ್' : language === 'te' ? '/ క్వింటాల్' : '/ क्विंटल'}
              </span>
            </div>
          </div>

          {/* High / Low Range & Price Trend Arrow */}
          <div className="grid grid-cols-2 gap-2 mt-3">
            <div className="bg-gray-50 border-2 border-gray-700 rounded-xl p-2.5 flex flex-col justify-center">
              <span className="text-[11px] font-extrabold text-gray-600 uppercase">
                {language === 'kn' ? 'ದರ ವ್ಯಾಪ್ತಿ (Min - Max)' : language === 'te' ? 'ధర పరిధి (Min - Max)' : language === 'en' ? 'Range (Min - Max)' : 'भाव दायरा (Min - Max)'}
              </span>
              <span className="text-lg font-black text-gray-900 mt-0.5">
                ₹{result.data.minPrice.toLocaleString('en-IN')} - ₹{result.data.maxPrice.toLocaleString('en-IN')}
              </span>
            </div>

            {result.data.changeFromYesterday === null || result.data.changeFromYesterday === undefined ? (
              <div className="border-2 rounded-xl p-2.5 flex items-center space-x-2 bg-emerald-50 border-emerald-700 text-emerald-950">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 flex-shrink-0" strokeWidth={2.5} />
                <div>
                  <span className="text-xs font-black block leading-tight">
                    {language === 'en' ? 'Agmarknet Official' : language === 'kn' ? 'ಅಧಿಕೃತ ಎಗ್ಮಾರ್ಕ್‌ನೆಟ್' : language === 'te' ? 'అధికారిక అగ్మార్క్‌నెట్' : 'आधिकारिक एगमार्कनेट'}
                  </span>
                  <span className="text-[10px] text-emerald-800 font-bold block">
                    {result.data.arrivalDate || 'Govt APMC'}
                  </span>
                </div>
              </div>
            ) : (
              <div className={`border-2 rounded-xl p-2.5 flex items-center space-x-2 ${
                result.data.changeFromYesterday > 0
                  ? 'bg-emerald-50 border-emerald-700 text-emerald-950'
                  : result.data.changeFromYesterday < 0
                  ? 'bg-rose-50 border-rose-700 text-rose-950'
                  : 'bg-gray-50 border-gray-700 text-gray-900'
              }`}>
                {result.data.changeFromYesterday > 0 ? (
                  <TrendingUp className="w-6 h-6 text-emerald-700" strokeWidth={3} />
                ) : result.data.changeFromYesterday < 0 ? (
                  <TrendingDown className="w-6 h-6 text-rose-700" strokeWidth={3} />
                ) : (
                  <span className="text-xl font-black text-gray-600">=</span>
                )}
                <div>
                  <span className="text-xs font-black block">
                    {result.data.changeFromYesterday > 0 
                      ? `+₹${result.data.changeFromYesterday}` 
                      : result.data.changeFromYesterday < 0 
                      ? `-₹${Math.abs(result.data.changeFromYesterday)}` 
                      : '₹0'}
                  </span>
                  <span className="text-[10px] text-gray-600 font-bold block">
                    {language === 'en' ? 'vs Yesterday' : language === 'kn' ? 'ನಿನ್ನೆಗೆ ಹೋಲಿಸಿದರೆ' : language === 'te' ? 'నిన్నటితో పోలిస్తే' : 'कल के मुकाबले'}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          4. WEATHER FORECAST CARD (With Spray Advisory)
         ========================================================================= */}
      {isWeather && result.data && (
        <div className="w-full bg-white border-3 border-gray-900 rounded-3xl p-4 shadow-xl text-gray-900 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between border-b-2 border-gray-200 pb-2 mb-3">
            <div className="flex items-center space-x-1.5">
              <span className="px-2.5 py-1 rounded-lg bg-sky-900 text-white text-xs font-black uppercase tracking-wider">
                {language === 'kn' ? 'ಗ್ರಾಮದ ಹವಾಮಾನ' : language === 'te' ? 'గ్రామ వాతావరణం' : language === 'en' ? 'VILLAGE WEATHER' : 'गाँव का मौसम'}
              </span>
              <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                result.data.isLive
                  ? 'bg-emerald-100 text-emerald-900 border-emerald-500'
                  : 'bg-amber-50 text-amber-900 border-amber-400'
              }`}>
                {result.data.isLive
                  ? '🟢 LIVE • Open-Meteo'
                  : (language === 'en' ? 'Offline Cache' : language === 'kn' ? 'ಆಫ್‌ಲೈನ್' : language === 'te' ? 'ఆఫ్‌లైన్' : 'ऑफ़लाइन')}
              </span>
            </div>
            <span className="text-xs font-bold text-gray-600 text-right truncate max-w-[140px]">
              {result.data.mandiInfo ? getMandiDisplayName(result.data.mandiInfo) : result.data.locationName}
            </span>
          </div>

          {/* Today Weather Hero */}
          <div className="flex items-center justify-between my-2 bg-gradient-to-r from-sky-50 to-blue-50 border-2 border-sky-600 rounded-2xl p-3">
            <div>
              <span className="text-4xl font-black text-gray-950">
                {result.data.today.temperature}°C
              </span>
              <span className="text-sm font-black text-sky-900 block mt-0.5">
                {language === 'kn' ? (result.data.today.conditionKn || result.data.today.condition) : language === 'te' ? result.data.today.conditionTe : language === 'en' ? (result.data.today.conditionEn || result.data.today.condition) : result.data.today.conditionHi}
              </span>
              {(result.data.today.humidity || result.data.today.windSpeed) && (
                <div className="flex items-center space-x-2 mt-1 text-[11px] font-bold text-sky-950">
                  {result.data.today.humidity && <span>💧 {result.data.today.humidity}</span>}
                  {result.data.today.windSpeed && <span>💨 {result.data.today.windSpeed}</span>}
                </div>
              )}
            </div>

            <div className="text-center">
              <div className={`w-16 h-16 rounded-2xl border-2 flex items-center justify-center p-1 shadow-sm mb-1 ${
                result.data.today.rainProbability >= 40
                  ? 'bg-white border-sky-400'
                  : 'bg-amber-50 border-amber-400'
              }`}>
                {result.data.today.rainProbability >= 40 ? (
                  <RaincloudIcon className="w-12 h-12" />
                ) : (
                  <Sun className="w-10 h-10 text-amber-500" strokeWidth={2.5} />
                )}
              </div>
              <span className="text-[11px] font-black text-sky-900 bg-sky-200 px-2 py-0.5 rounded-full">
                {language === 'en' ? 'Rain' : language === 'kn' ? 'ಮಳೆ' : language === 'te' ? 'వర్షం' : 'बारिश'}: {result.data.today.rainProbability}%
              </span>
            </div>
          </div>

          {/* Critical Spraying Advisory Card */}
          <div className={`mt-3 p-3 rounded-2xl border-2 flex items-center space-x-3 shadow-md ${
            !result.data.today.sprayAdvisory
              ? 'bg-rose-50 border-rose-600 text-rose-950'
              : 'bg-emerald-50 border-emerald-600 text-emerald-950'
          }`}>
            <div className="flex-shrink-0">
              {!result.data.today.sprayAdvisory ? (
                <CrossedOutSprayerIcon className="w-14 h-14" />
              ) : (
                <AllowedSprayerIcon className="w-14 h-14" />
              )}
            </div>
            <div>
              <div className="text-sm sm:text-base font-black leading-tight">
                {!result.data.today.sprayAdvisory 
                  ? (language === 'kn' ? '⚠️ ಇಂದು ಕೀಟನಾಶಕ/ಔಷಧಿ ಸಿಂಪಡಣೆ ಮಾಡಬೇಡಿ!' : language === 'te' ? '⚠️ ఈరోజు క్రిమిసంహారక మందులు పిచికారీ చేయవద్దు!' : language === 'en' ? '⚠️ Do NOT Spray Pesticides Today!' : '⚠️ आज कीटनाशक/दवा का छिड़काव ना करें!')
                  : (language === 'kn' ? '✅ ಇಂದು ಔಷಧಿ ಸಿಂಪಡಣೆಗೆ ಅನುಕೂಲಕರ ಹವಾಮಾನ' : language === 'te' ? '✅ ఈరోజు పిచికారీకి అనుకూలమైన వాతావరణం' : language === 'en' ? '✅ Safe to Spray Pesticides Today' : '✅ आज छिड़काव के लिए अनुकूल मौसम')}
              </div>
              <p className="text-xs sm:text-sm font-bold text-gray-800 mt-1">
                {language === 'kn' ? (result.data.today.sprayReasonKn || result.data.today.sprayReasonHi) : language === 'te' ? result.data.today.sprayReasonTe : language === 'en' ? (result.data.today.sprayReasonEn || result.data.today.sprayReasonHi) : result.data.today.sprayReasonHi}
              </p>
            </div>
          </div>

          {/* 3-Day Forecast Strip */}
          <div className="mt-3 pt-2 border-t-2 border-gray-200">
            <span className="text-[11px] font-black text-gray-700 uppercase tracking-wide block mb-1.5">
              {language === 'kn' ? 'ಮುಂದಿನ 3 ದಿನಗಳ ಮುನ್ಸೂಚನೆ:' : language === 'te' ? 'తదుపరి 3 రోజుల సూచన:' : language === 'en' ? 'Next 3 Days Forecast:' : 'अगले 3 दिनों का पूर्वानुमान:'}
            </span>
            <div className="grid grid-cols-3 gap-1.5 text-center">
              {result.data.days.map((d, idx) => (
                <div key={idx} className="bg-gray-50 border-2 border-gray-700 rounded-xl p-1.5 flex flex-col items-center">
                  <span className="text-[10px] font-black text-gray-800 leading-none">{getForecastDayTitle(idx)}</span>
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

      {/* Action Bar */}
      <div className="w-full flex items-center space-x-2 mt-3">
        <button
          onClick={onReplayAudio}
          className="flex-1 min-h-[56px] py-3 px-3 bg-[#1B5E20] hover:bg-[#256d2b] active:scale-95 text-white font-black text-base rounded-2xl shadow-lg border-2 border-gray-900 flex items-center justify-center space-x-2 transition-transform cursor-pointer"
        >
          <Volume2 className={`w-6 h-6 ${isSpeaking ? 'animate-bounce' : ''}`} strokeWidth={2.5} />
          <span>{getReplayText()}</span>
        </button>

        <button
          onClick={onOpenSimulator}
          className="min-h-[56px] px-3.5 bg-amberGold hover:bg-amberGold-light active:scale-95 text-black font-black text-sm rounded-2xl shadow-lg border-2 border-gray-900 flex items-center space-x-1.5 transition-transform cursor-pointer"
        >
          <Sparkles className="w-5 h-5 text-black" strokeWidth={2.5} />
          <span>{getSimulatorBtnText()}</span>
        </button>
      </div>
    </div>
  );
}
