import React from 'react';
import { Volume2, Sparkles, TrendingUp, TrendingDown, Calendar, CheckCircle2, Sun } from 'lucide-react';
import { 
  CROP_ICONS, 
  RaincloudIcon, 
  CrossedOutSprayerIcon, 
  AllowedSprayerIcon
} from './icons/CustomIcons';

function SourceStatusPill({ isLive, liveLabel, fallbackLabel }) {
  return (
    <span
      className={`text-[10px] font-black px-2 py-0.5 rounded-full border whitespace-nowrap flex-shrink-0 ${
        isLive
          ? 'bg-emerald-100 text-emerald-900 border-emerald-500'
          : 'bg-amber-50 text-amber-900 border-amber-400'
      }`}
    >
      {isLive ? liveLabel : fallbackLabel}
    </span>
  );
}

/**
 * ResultCard - High-contrast sunlight-readable compact cards engineered to fit
 * completely within a single mobile viewport alongside the header and mic dock.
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
    <div className="w-full px-2.5 my-1 select-none flex-1 min-h-0 flex flex-col overflow-hidden">
      
      {/* =========================================================================
          1. MARKET CATALOG CARD: "What commodities are trading in my city mandi?"
         ========================================================================= */}
      {isCatalog && result.catalog && (
        <div className="w-full bg-white border-2 border-gray-900 rounded-2xl p-2.5 shadow-lg text-gray-900 overflow-hidden flex-1 min-h-0 flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-200 pb-1.5 mb-2 flex-shrink-0 gap-1">
            <div className="flex items-center space-x-1.5">
              <span className="px-2 py-0.5 rounded-md bg-agri text-white text-[10px] font-black uppercase tracking-wider whitespace-nowrap">
                {language === 'kn' ? 'ಮಾರುಕಟ್ಟೆ ಪಟ್ಟಿ' : language === 'te' ? 'మార్కెట్ జాబితా' : language === 'en' ? 'MANDI LIST' : 'मंडी सूची'}
              </span>
              <span className="text-[11px] font-extrabold text-agri whitespace-nowrap">
                {result.catalog.items.length} {language === 'kn' ? 'ಬೆಳೆಗಳು' : language === 'te' ? 'పంటలు' : language === 'en' ? 'Crops' : 'फसलें'}
              </span>
            </div>
            <SourceStatusPill
              isLive={result.catalog.isLiveAgmarknet}
              liveLabel={`🟢 LIVE • ${result.catalog.arrivalDate || 'Agmarknet'}`}
              fallbackLabel={language === 'en' ? 'Reference List' : language === 'kn' ? 'ಸಂದರ್ಭ ಪಟ್ಟಿ' : language === 'te' ? 'సూచన ధరలు' : 'संदर्भ सूची'}
            />
          </div>

          <div className="text-center mb-1.5 flex-shrink-0">
            <h3 className="text-sm sm:text-base font-black text-gray-950 leading-tight">
              {language === 'kn' ? 'ಇಂದು ನಿಮ್ಮ ಮಂಡಿಯಲ್ಲಿ ಮಾರಾಟವಾಗುತ್ತಿರುವ ಬೆಳೆಗಳು' : language === 'te' ? 'ఈరోజు మార్కెట్లో అమ్ముడవుతున్న కూరగాయలు' : language === 'en' ? 'Commodities Trading in Mandi Today' : 'आज आपकी मंडी में बिक रही फसलें व सब्जियां'}
            </h3>
            <p className="text-[11px] font-bold text-gray-600">
              {getMandiDisplayName(result.catalog.mandi)} • {language === 'kn' ? 'ಪ್ರತಿ ಕ್ವಿಂಟಾಲ್ (100 kg) ದರ' : language === 'te' ? 'ధరలు: క్వింటాల్ (100 kg) కు' : language === 'en' ? 'Rates per Quintal (100 kg)' : 'भाव: प्रति क्विंटल (100 किग्रा)'}
            </p>
          </div>

          {/* Scrollable Grid inside Card while keeping Outer Screen & Action Bar Pinned */}
          <div className="grid grid-cols-2 gap-2 overflow-y-auto overscroll-contain pr-1 flex-1 min-h-0">
            {result.catalog.items.map((item, idx) => {
              const IconComp = CROP_ICONS[item.cropId] || null;
              return (
                <div 
                  key={idx}
                  className="bg-cream-100/70 border border-gray-800 rounded-xl p-2 flex flex-col justify-between shadow-sm"
                >
                  <div className="flex items-center space-x-1.5">
                    <div className="w-8 h-8 rounded-lg bg-white border border-gray-700 flex items-center justify-center p-0.5 flex-shrink-0">
                      {IconComp ? <IconComp className="w-6 h-6" /> : <span className="text-base">🌾</span>}
                    </div>
                    <div className="min-w-0 leading-tight">
                      <span className="text-xs font-black text-gray-950 truncate block">
                        {getCropDisplayName(item.cropInfo)}
                      </span>
                      <span className="text-[9px] font-bold text-gray-500 truncate block">
                        {item.varietyName?.split(' ')[0]}
                      </span>
                    </div>
                  </div>

                  <div className="mt-1.5 pt-1 border-t border-gray-300 flex items-end justify-between gap-1">
                    <div className="min-w-0">
                      <span className="text-[10px] text-gray-600 font-bold block leading-none">
                        {language === 'kn' ? 'ದರ:' : language === 'te' ? 'ధర:' : language === 'en' ? 'Modal:' : 'आम भाव:'}
                      </span>
                      <div className="flex items-baseline flex-wrap">
                        <span className="text-sm font-black text-agri">
                          ₹{item.modalPrice.toLocaleString('en-IN')}
                        </span>
                        <span className="text-[9px] font-bold text-gray-600 ml-0.5 whitespace-nowrap">
                          {language === 'en' ? '/ Qtl' : language === 'kn' ? '/ ಕ್ವಿಂಟಾಲ್' : language === 'te' ? '/ క్వింటాల్' : '/ क्विंटल'}
                        </span>
                      </div>
                    </div>
                    <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded flex-shrink-0 ${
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
          2–4. MONTHLY TREND / SINGLE MANDI / WEATHER CARDS (Bounded above Action Bar)
         ========================================================================= */}
      {!isCatalog && (
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col">
          <div className="my-auto w-full">
          {/* 2. MONTHLY TREND CARD */}
          {isMonthlyTrend && result.trendData && (
        <div className="w-full bg-white border-2 border-gray-900 rounded-2xl p-2.5 sm:p-3 shadow-lg text-gray-900 overflow-hidden">
          <div className="flex items-center justify-between border-b border-gray-200 pb-1.5 mb-2 gap-1">
            <span className="px-2 py-0.5 rounded-md bg-indigo-900 text-white text-[10px] font-black uppercase tracking-wider flex items-center whitespace-nowrap">
              <Calendar className="w-3 h-3 mr-1" />
              <span>{language === 'kn' ? '30 ದಿನಗಳ ವಿಶ್ಲೇಷಣೆ' : language === 'te' ? '30 రోజుల విశ్లేషణ' : language === 'en' ? '30-DAY TREND' : '30 दिनों का विश्लेषण'}</span>
            </span>
            <span className="text-[11px] font-bold text-gray-700 truncate">
              {getMandiDisplayName(result.trendData.mandiInfo)}
            </span>
          </div>

          <div className="flex items-center space-x-2.5 mb-2">
            <div className="w-11 h-11 rounded-xl bg-cream-100 border-2 border-gray-800 flex items-center justify-center p-1 flex-shrink-0">
              {CROP_ICONS[result.trendData.cropId] ? (
                React.createElement(CROP_ICONS[result.trendData.cropId], { className: "w-8 h-8" })
              ) : (
                <span className="text-xl">🌾</span>
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-black text-gray-950 leading-tight truncate">
                {getCropDisplayName(result.trendData.cropInfo)}
              </h2>
              <p className="text-[11px] font-bold text-indigo-900 truncate">
                {result.trendData.mandiInfo?.name} • {language === 'en' ? 'Monthly Comparison' : language === 'kn' ? 'ಮಾಸಿಕ ದರ ಹೋಲಿಕೆ' : language === 'te' ? 'నెలవారీ ధర పోలిక' : 'मासिक भाव तुलना'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 my-1.5">
            <div className="bg-emerald-50 border-2 border-emerald-700 rounded-xl p-2 text-center">
              <span className="text-[9px] font-black uppercase text-emerald-900 block">
                {language === 'kn' ? 'ಇಂದಿನ ದರ (Today)' : language === 'te' ? 'ఈరోజు ధర (Today)' : language === 'en' ? "Today's Price" : 'आज का भाव (Today)'}
              </span>
              <span className="text-xl sm:text-2xl font-black text-gray-950">
                ₹{result.trendData.currentPrice.toLocaleString('en-IN')}
              </span>
              <span className="text-[9px] font-bold text-gray-600 block">
                {language === 'en' ? 'per quintal' : language === 'kn' ? 'ಪ್ರತಿ ಕ್ವಿಂಟಾಲ್‌ಗೆ' : language === 'te' ? 'క్వింటాలుకు' : 'प्रति क्विंटल'}
              </span>
            </div>

            <div className="bg-indigo-50 border-2 border-indigo-700 rounded-xl p-2 text-center">
              <span className="text-[9px] font-black uppercase text-indigo-900 block">
                {language === 'kn' ? '30 ದಿನದ ಸರಾಸರಿ' : language === 'te' ? '30 రోజుల సగటు' : language === 'en' ? '30-Day Average' : '30 दिन का औसत'}
              </span>
              <span className="text-xl sm:text-2xl font-black text-indigo-950">
                ₹{result.trendData.monthlyAverage.toLocaleString('en-IN')}
              </span>
              <span className="text-[9px] font-bold text-gray-600 block">
                {language === 'en' ? 'per quintal' : language === 'kn' ? 'ಪ್ರತಿ ಕ್ವಿಂಟಾಲ್‌ಗೆ' : language === 'te' ? 'క్వింటాలుకు' : 'प्रति क्विंटल'}
              </span>
            </div>
          </div>

          <div className={`w-full py-1.5 px-2.5 rounded-xl border flex items-center justify-between my-1.5 font-black text-[11px] ${
            result.trendData.diff >= 0
              ? 'bg-emerald-100 border-emerald-700 text-emerald-950'
              : 'bg-rose-100 border-rose-700 text-rose-950'
          }`}>
            <div className="flex items-center space-x-1">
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
            <span className="uppercase text-[9px] px-1.5 py-0.5 rounded bg-white border font-extrabold">
              {result.trendData.trend}
            </span>
          </div>

          <div className="bg-gray-50 border border-gray-700 rounded-xl p-1.5 flex items-center justify-around my-1 text-center text-xs">
            <div>
              <span className="text-gray-500 font-bold text-[10px] mr-1">High:</span>
              <span className="font-black text-emerald-700">₹{result.trendData.monthlyHigh}</span>
            </div>
            <div className="h-4 w-px bg-gray-300"></div>
            <div>
              <span className="text-gray-500 font-bold text-[10px] mr-1">Low:</span>
              <span className="font-black text-rose-700">₹{result.trendData.monthlyLow}</span>
            </div>
          </div>

          <div className="bg-cream-100 border border-amberGold-dark rounded-xl p-2 mt-1 flex items-start space-x-1.5">
            <CheckCircle2 className="w-4 h-4 text-agri flex-shrink-0 mt-0.5" />
            <p className="text-[11px] font-black text-gray-900 leading-snug line-clamp-2">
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
        <div className="w-full bg-white border-2 border-gray-900 rounded-2xl p-2.5 sm:p-3 shadow-lg text-gray-900 overflow-hidden relative">
          <div className="flex items-center justify-between border-b border-gray-200 pb-1.5 mb-2 gap-1">
            <div className="flex items-center space-x-1.5 min-w-0">
              <span className="px-2 py-0.5 rounded-md bg-agri text-white text-[10px] font-black uppercase tracking-wider whitespace-nowrap flex-shrink-0">
                {language === 'kn' ? 'ಮಾರುಕಟ್ಟೆ ದರ' : language === 'te' ? 'మార్కెట్ ధర' : language === 'en' ? 'MANDI RATE' : 'मंडी भाव'}
              </span>
              <SourceStatusPill
                isLive={result.data.isLive}
                liveLabel="🟢 LIVE"
                fallbackLabel={language === 'en' ? 'Reference' : language === 'kn' ? 'ಸಂದರ್ಭ' : language === 'te' ? 'సూచన' : 'संदर्भ'}
              />
            </div>
            <span className="text-[10px] font-bold text-gray-700 bg-gray-100 px-2 py-0.5 rounded-md truncate">
              {result.data.isLive
                ? result.data.lastUpdated
                : `${language === 'kn' ? 'ಆವಕ:' : language === 'te' ? 'రాక:' : language === 'en' ? 'Arrival:' : 'आवक:'} ${result.data.arrivalQuantity}`}
            </span>
          </div>

          <div className="flex items-center space-x-2.5 mb-2">
            <div className="w-12 h-12 rounded-xl bg-cream-100 border-2 border-gray-800 flex items-center justify-center p-1 shadow-inner flex-shrink-0">
              {CROP_ICONS[result.data.cropId] ? (
                React.createElement(CROP_ICONS[result.data.cropId], { className: "w-9 h-9" })
              ) : (
                <span className="text-2xl">🌾</span>
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-xl sm:text-2xl font-black text-gray-950 leading-tight truncate">
                {getCropDisplayName(result.cropInfo)}
              </h2>
              <p className="text-xs sm:text-sm font-bold text-agri truncate">
                {getMandiDisplayName(result.mandiInfo)} • <span className="text-gray-700 font-semibold">{result.data.varietyName}</span>
              </p>
            </div>
          </div>

          <div className="bg-[#E8F5E9] border-2 border-[#1B5E20] rounded-xl p-2 text-center my-1.5 shadow-sm">
            <div className="text-[10px] font-black text-[#1B5E20] uppercase tracking-wider">
              {language === 'kn' ? 'ಇಂದಿನ ಸರಾಸರಿ ದರ (Modal Rate)' : language === 'te' ? 'ఈరోజు సగటు ధర (Modal Rate)' : language === 'en' ? "Today's Modal Rate" : 'आज का आम भाव (Modal Rate)'}
            </div>
            <div className="text-3xl sm:text-4xl font-black text-gray-950 tracking-tight leading-tight">
              ₹{result.data.modalPrice.toLocaleString('en-IN')}
              <span className="text-sm sm:text-base font-bold text-gray-700 ml-1">
                {language === 'en' ? '/ Quintal' : language === 'kn' ? '/ ಕ್ವಿಂಟಾಲ್' : language === 'te' ? '/ క్వింటాల్' : '/ क्विंटल'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-2">
            <div className="bg-gray-50 border-2 border-gray-700 rounded-xl p-2 flex flex-col justify-center">
              <span className="text-[10px] font-extrabold text-gray-600 uppercase leading-none">
                {language === 'kn' ? 'ದರ ವ್ಯಾಪ್ತಿ (Min - Max)' : language === 'te' ? 'ధర పరిధి (Min - Max)' : language === 'en' ? 'Range (Min - Max)' : 'भाव दायरा (Min - Max)'}
              </span>
              <span className="text-sm sm:text-base font-black text-gray-900 mt-1">
                ₹{result.data.minPrice.toLocaleString('en-IN')} - ₹{result.data.maxPrice.toLocaleString('en-IN')}
              </span>
            </div>

            {result.data.changeFromYesterday === null || result.data.changeFromYesterday === undefined ? (
              <div className="border-2 rounded-xl p-2 flex items-center space-x-1.5 bg-emerald-50 border-emerald-700 text-emerald-950">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 flex-shrink-0" strokeWidth={2.5} />
                <div className="min-w-0">
                  <span className="text-[11px] font-black block leading-tight truncate">
                    {language === 'en' ? 'Agmarknet Official' : language === 'kn' ? 'ಅಧಿಕೃತ ಎಗ್ಮಾರ್ಕ್‌ನೆಟ್' : language === 'te' ? 'అధికారిక అగ్మార్క్‌నెట్' : 'आधिकारिक एगमार्कनेट'}
                  </span>
                  <span className="text-[10px] text-emerald-800 font-bold block">
                    {result.data.arrivalDate || 'Govt APMC'}
                  </span>
                </div>
              </div>
            ) : (
              <div className={`border-2 rounded-xl p-2 flex items-center space-x-1.5 ${
                result.data.changeFromYesterday > 0
                  ? 'bg-emerald-50 border-emerald-700 text-emerald-950'
                  : result.data.changeFromYesterday < 0
                  ? 'bg-rose-50 border-rose-700 text-rose-950'
                  : 'bg-gray-50 border-gray-700 text-gray-900'
              }`}>
                {result.data.changeFromYesterday > 0 ? (
                  <TrendingUp className="w-5 h-5 text-emerald-700 flex-shrink-0" strokeWidth={3} />
                ) : result.data.changeFromYesterday < 0 ? (
                  <TrendingDown className="w-5 h-5 text-rose-700 flex-shrink-0" strokeWidth={3} />
                ) : (
                  <span className="text-lg font-black text-gray-600">=</span>
                )}
                <div>
                  <span className="text-xs font-black block leading-tight">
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
        <div className="w-full bg-white border-2 border-gray-900 rounded-2xl p-2.5 sm:p-3 shadow-lg text-gray-900 overflow-hidden">
          <div className="flex items-center justify-between border-b border-gray-200 pb-1.5 mb-2 gap-1">
            <div className="flex items-center space-x-1.5 min-w-0">
              <span className="px-2 py-0.5 rounded-md bg-sky-900 text-white text-[10px] font-black uppercase tracking-wider whitespace-nowrap">
                {language === 'kn' ? 'ಗ್ರಾಮದ ಹವಾಮಾನ' : language === 'te' ? 'గ్రామ వాతావరణం' : language === 'en' ? 'VILLAGE WEATHER' : 'गाँव का मौसम'}
              </span>
              <SourceStatusPill
                isLive={result.data.isLive}
                liveLabel="🟢 LIVE • Open-Meteo"
                fallbackLabel={language === 'en' ? 'Offline Cache' : language === 'kn' ? 'ಆಫ್‌ಲೈನ್' : language === 'te' ? 'ఆఫ్‌లైన్' : 'ऑफ़लाइन'}
              />
            </div>
            <span className="text-[11px] font-bold text-gray-600 text-right truncate max-w-[125px]">
              {result.data.mandiInfo ? getMandiDisplayName(result.data.mandiInfo) : result.data.locationName}
            </span>
          </div>

          <div className="flex items-center justify-between my-1 bg-gradient-to-r from-sky-50 to-blue-50 border-2 border-sky-600 rounded-xl p-2">
            <div>
              <span className="text-3xl font-black text-gray-950 leading-none">
                {result.data.today.temperature}°C
              </span>
              <span className="text-xs sm:text-sm font-black text-sky-900 block mt-0.5">
                {language === 'kn' ? (result.data.today.conditionKn || result.data.today.condition) : language === 'te' ? result.data.today.conditionTe : language === 'en' ? (result.data.today.conditionEn || result.data.today.condition) : result.data.today.conditionHi}
              </span>
              {(result.data.today.humidity || result.data.today.windSpeed) && (
                <div className="flex items-center space-x-2 mt-0.5 text-[10px] font-bold text-sky-950">
                  {result.data.today.humidity && <span>💧 {result.data.today.humidity}</span>}
                  {result.data.today.windSpeed && <span>💨 {result.data.today.windSpeed}</span>}
                </div>
              )}
            </div>

            <div className="text-center flex-shrink-0">
              <div className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center p-1 shadow-sm mb-1 mx-auto ${
                result.data.today.rainProbability >= 40
                  ? 'bg-white border-sky-400'
                  : 'bg-amber-50 border-amber-400'
              }`}>
                {result.data.today.rainProbability >= 40 ? (
                  <RaincloudIcon className="w-9 h-9" />
                ) : (
                  <Sun className="w-8 h-8 text-amber-500" strokeWidth={2.5} />
                )}
              </div>
              <span className="text-[10px] font-black text-sky-900 bg-sky-200 px-2 py-0.5 rounded-full">
                {language === 'en' ? 'Rain' : language === 'kn' ? 'ಮಳೆ' : language === 'te' ? 'వర్షం' : 'बारिश'}: {result.data.today.rainProbability}%
              </span>
            </div>
          </div>

          <div className={`mt-1.5 p-2 rounded-xl border-2 flex items-center space-x-2.5 shadow-sm ${
            !result.data.today.sprayAdvisory
              ? 'bg-rose-50 border-rose-600 text-rose-950'
              : 'bg-emerald-50 border-emerald-600 text-emerald-950'
          }`}>
            <div className="flex-shrink-0">
              {!result.data.today.sprayAdvisory ? (
                <CrossedOutSprayerIcon className="w-10 h-10" />
              ) : (
                <AllowedSprayerIcon className="w-10 h-10" />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-black leading-tight">
                {!result.data.today.sprayAdvisory 
                  ? (language === 'kn' ? '⚠️ ಇಂದು ಕೀಟನಾಶಕ/ಔಷಧಿ ಸಿಂಪಡಣೆ ಮಾಡಬೇಡಿ!' : language === 'te' ? '⚠️ ఈరోజు క్రిమిసంహారక మందులు పిచికారీ చేయవద్దు!' : language === 'en' ? '⚠️ Do NOT Spray Pesticides Today!' : '⚠️ आज कीटनाशक/दवा का छिड़काव ना करें!')
                  : (language === 'kn' ? '✅ ಇಂದು ಔಷಧಿ ಸಿಂಪಡಣೆಗೆ ಅನುಕೂಲಕರ ಹವಾಮಾನ' : language === 'te' ? '✅ ఈరోజు పిచికారీకి అనుకూలమైన వాతావరణం' : language === 'en' ? '✅ Safe to Spray Pesticides Today' : '✅ आज छिड़काव के लिए अनुकूल मौसम')}
              </div>
              <p className="text-[11px] font-bold text-gray-800 mt-0.5 leading-snug">
                {language === 'kn' ? (result.data.today.sprayReasonKn || result.data.today.sprayReasonHi) : language === 'te' ? result.data.today.sprayReasonTe : language === 'en' ? (result.data.today.sprayReasonEn || result.data.today.sprayReasonHi) : result.data.today.sprayReasonHi}
              </p>
            </div>
          </div>

          <div className="mt-1.5 pt-1.5 border-t border-gray-200">
            <span className="text-[10px] font-black text-gray-700 uppercase tracking-wide block mb-1">
              {language === 'kn' ? 'ಮುಂದಿನ 3 ದಿನಗಳ ಮುನ್ಸೂಚನೆ:' : language === 'te' ? 'తదుపరి 3 రోజుల సూచన:' : language === 'en' ? 'Next 3 Days Forecast:' : 'अगले 3 दिनों का पूर्वानुमान:'}
            </span>
            <div className="grid grid-cols-3 gap-1.5 text-center">
              {result.data.days.map((d, idx) => (
                <div key={idx} className="bg-gray-50 border border-gray-700 rounded-xl p-1 flex flex-col items-center">
                  <span className="text-[9px] font-black text-gray-800 leading-none">{getForecastDayTitle(idx)}</span>
                  <span className="text-sm font-black text-gray-950 my-0.5">{d.temp}</span>
                  <span className="text-[10px] font-black text-sky-800 bg-sky-100 px-1.5 py-0.5 rounded-full leading-none">
                    🌧️ {d.rain}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
          </div>
        </div>
      )}

      {/* Action Bar (Always Pinned & Stationary below Card) */}
      <div className="w-full flex items-center space-x-2 mt-2 flex-shrink-0">
        <button
          onClick={onReplayAudio}
          className="flex-1 min-h-[48px] py-2 px-3 bg-[#1B5E20] hover:bg-[#256d2b] active:scale-95 text-white font-black text-xs sm:text-sm rounded-xl shadow-md border-2 border-gray-900 flex items-center justify-center space-x-1.5 transition-transform cursor-pointer"
        >
          <Volume2 className={`w-5 h-5 ${isSpeaking ? 'animate-bounce' : ''}`} strokeWidth={2.5} />
          <span className="truncate">{getReplayText()}</span>
        </button>

        <button
          onClick={onOpenSimulator}
          className="min-h-[48px] py-2 px-3 bg-amberGold hover:bg-amberGold-light active:scale-95 text-black font-black text-xs sm:text-sm rounded-xl shadow-md border-2 border-gray-900 flex items-center space-x-1 transition-transform cursor-pointer flex-shrink-0"
        >
          <Sparkles className="w-4 h-4 text-black" strokeWidth={2.5} />
          <span>{getSimulatorBtnText()}</span>
        </button>
      </div>
    </div>
  );
}
