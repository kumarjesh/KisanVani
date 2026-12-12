import React, { useState, useRef, useEffect } from 'react';
import { MapPin, Navigation, Check, ChevronDown, X, Search } from 'lucide-react';
import { MANDIS } from '../data/mockDatabase';
import { mandiService } from '../services/mandiService';

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Karnataka',
  'Telangana',
  'Maharashtra',
  'Madhya Pradesh',
  'Tamil Nadu',
  'Gujarat',
  'Rajasthan',
  'Uttar Pradesh',
  'Punjab',
  'Haryana',
  'Bihar',
  'West Bengal',
  'Odisha',
  'Kerala',
  'NCT of Delhi',
];

/**
 * CityMandiSelector - High-contrast city & Pan-India APMC mandi lock
 * Supports 11 major built-in hubs + GPS reverse-geocoded & manual Pan-India districts (~2,800+ APMCs).
 */
export default function CityMandiSelector({
  currentMandiId,
  onSelectMandi,
  language = 'hi',
  compactLayout = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [gpsFeedback, setGpsFeedback] = useState(null);
  const [customDistrict, setCustomDistrict] = useState('');
  const [customState, setCustomState] = useState('Andhra Pradesh');
  const [isSearchingCustom, setIsSearchingCustom] = useState(false);
  const gpsTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (gpsTimerRef.current) clearTimeout(gpsTimerRef.current);
    };
  }, []);

  const currentMandi = mandiService.getMandiById(currentMandiId);

  const getLocalizedMandiName = (mandi) => {
    if (!mandi) return '';
    if (language === 'kn') return mandi.kannadaName || mandi.name;
    if (language === 'te') return mandi.teluguName || mandi.name;
    if (language === 'en') return mandi.name;
    return mandi.hindiName || mandi.name;
  };

  const getGpsStatusText = () => {
    if (!gpsFeedback) return '';

    switch (gpsFeedback.type) {
      case 'unsupported':
        if (language === 'kn') return 'ಈ ಸಾಧನದಲ್ಲಿ GPS ಲಭ್ಯವಿಲ್ಲ';
        if (language === 'te') return 'ఈ పరికరంలో GPS అందుబాటులో లేదు';
        if (language === 'en') return 'GPS is not supported on this device';
        return 'GPS उपलब्ध नहीं है';
      case 'searching':
        if (language === 'kn') return 'ನಿಮ್ಮ ಸ್ಥಳ ಮತ್ತು ಜಿಲ್ಲೆಯನ್ನು ಹುಡುಕಲಾಗುತ್ತಿದೆ...';
        if (language === 'te') return 'మీ స్థానం మరియు జిల్లాను గుర్తిస్తున్నాము...';
        if (language === 'en') return 'Detecting your district & state...';
        return 'आपका जिला और मंडी खोज रहे हैं...';
      case 'found': {
        const mandiName = getLocalizedMandiName(gpsFeedback.mandi);
        const dist = gpsFeedback.distanceKm;
        const suffix = gpsFeedback.isDynamic
          ? ` (${gpsFeedback.mandi.state} • Live)`
          : ` (~${dist} km)`;
        if (language === 'kn') return `✅ ಹತ್ತಿರದ ಮಂಡಿ: ${mandiName}${suffix}`;
        if (language === 'te') return `✅ సమీప మార్కెట్: ${mandiName}${suffix}`;
        if (language === 'en') return `✅ Detected: ${mandiName}${suffix}`;
        return `✅ नजदीकी मंडी: ${mandiName}${suffix}`;
      }
      case 'error':
      default:
        if (language === 'kn') return 'GPS ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ ಅಥವಾ ಸಿಗ್ನಲ್ ದುರ್ಬಲವಾಗಿದೆ';
        if (language === 'te') return 'GPS అనుమతి లభించలేదు లేదా సిగ్నల్ బలహీనంగా ఉంది';
        if (language === 'en') return 'GPS permission denied or weak signal';
        return 'GPS अनुमति नहीं मिली या सिग्नल कमजोर है';
    }
  };

  const customMandis = Object.values(mandiService.getCustomMandisMap());
  const builtInMandis = Object.values(MANDIS);
  const karnatakaMandis = builtInMandis.filter(m => m.state === 'Karnataka');
  const otherMandis = builtInMandis.filter(m => m.state !== 'Karnataka');

  // Pan-India reverse-geocoded GPS detection (unlocks all ~2,800+ Agmarknet districts)
  const handleGPSDetect = () => {
    if (gpsTimerRef.current) {
      clearTimeout(gpsTimerRef.current);
      gpsTimerRef.current = null;
    }

    if (typeof window === 'undefined' || !navigator.geolocation) {
      setGpsFeedback({ type: 'unsupported' });
      return;
    }

    setGpsFeedback({ type: 'searching' });
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const userLat = pos.coords.latitude;
        const userLon = pos.coords.longitude;

        const result = await mandiService.resolveDistrictFromGPS(userLat, userLon);
        onSelectMandi(result.mandi.id);
        setGpsFeedback({
          type: 'found',
          mandi: result.mandi,
          distanceKm: result.distanceKm,
          isDynamic: result.isDynamic,
        });

        gpsTimerRef.current = setTimeout(() => {
          setIsOpen(false);
          setGpsFeedback(null);
        }, 1500);
      },
      (err) => {
        console.warn('GPS error:', err);
        setGpsFeedback({ type: 'error' });
        gpsTimerRef.current = setTimeout(() => setGpsFeedback(null), 2500);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleCustomSubmit = async (e) => {
    e.preventDefault();
    const cleanedDist = customDistrict.trim();
    if (!cleanedDist) return;
    setIsSearchingCustom(true);
    try {
      const geo = await mandiService.forwardGeocodeDistrict(cleanedDist, customState);
      const created = mandiService.registerCustomMandi({
        state: customState,
        district: cleanedDist,
        lat: geo?.lat ?? null,
        lon: geo?.lon ?? null,
      });
      onSelectMandi(created.id);
      setCustomDistrict('');
      setIsOpen(false);
    } finally {
      setIsSearchingCustom(false);
    }
  };

  const gpsStatusText = getGpsStatusText();

  return (
    <div className={compactLayout ? 'w-full min-w-0 select-none' : 'w-full px-3 mb-1.5 select-none'}>
      {/* City Mandi Pill Header */}
      <button
        onClick={() => setIsOpen(true)}
        aria-label="Change city APMC mandi"
        className="w-full min-h-[44px] py-1.5 px-2.5 bg-white border-2 border-agri rounded-2xl shadow-sm flex items-center justify-between active:scale-98 transition-transform hover:bg-cream-100/80"
      >
        <div className="flex items-center space-x-2 text-left min-w-0">
          <div className="w-7 h-7 rounded-full bg-agri-surface border border-agri flex items-center justify-center text-agri flex-shrink-0">
            <MapPin className="w-4 h-4 text-agri" strokeWidth={2.5} />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-black uppercase text-gray-500 tracking-wider leading-none truncate">
              {language === 'kn' ? 'ನಿಮ್ಮ ಮಂಡಿ (ಪ್ಯಾನ್-ಇಂಡಿಯಾ)' : language === 'te' ? 'మీ మార్కెట్ (పాన్-ఇండియా)' : language === 'en' ? 'Your Mandi (Pan-India)' : 'आपकी मंडी (अखिल भारतीय)'}
            </div>
            <div className="text-xs sm:text-sm font-black text-gray-950 leading-tight truncate mt-0.5">
              {getLocalizedMandiName(currentMandi)} • <span className="text-agri text-[11px] font-bold">{currentMandi.state}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-0.5 text-agri font-extrabold text-[11px] flex-shrink-0 ml-1">
          <span>{language === 'kn' ? 'ಬದಲಿಸಿ' : language === 'te' ? 'మార్చండి' : language === 'en' ? 'Change' : 'बदलें'}</span>
          <ChevronDown className="w-4 h-4" />
        </div>
      </button>

      {/* City Selection Modal / Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-2 sm:p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-[#FFFDF7] border-4 border-gray-900 rounded-3xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="p-3.5 bg-agri text-white flex items-center justify-between border-b-2 border-gray-900">
              <div className="flex items-center space-x-2">
                <MapPin className="w-5 h-5 text-amberGold" />
                <div>
                  <h3 className="text-lg font-black leading-tight">
                    {language === 'kn' ? 'ನಿಮ್ಮ ಮಾರುಕಟ್ಟೆ / ನಗರವನ್ನು ಆಯ್ಕೆಮಾಡಿ' : language === 'te' ? 'మీ మార్కెట్ ఎంచుకోండి' : language === 'en' ? 'Select Mandi / City' : 'अपनी मंडी / शहर चुनें'}
                  </h3>
                  <p className="text-[11px] text-green-100 font-semibold">
                    {language === 'kn' ? 'ನಿಮ್ಮ ನಗರದ ನೈಜ ಎಪಿಎಂಸಿ ದರಗಳನ್ನು ಮಾತ್ರ ತೋರಿಸಲಾಗುತ್ತದೆ' : language === 'te' ? 'మీ నగరం యొక్క నిజమైన APMC ధరలు మాత్రమే చూపబడతాయి' : language === 'en' ? 'Real APMC rates from your city will be shown' : 'सिर्फ आपके शहर के वास्तविक एपीएमसी भाव दिखाए जाएंगे'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  if (gpsTimerRef.current) clearTimeout(gpsTimerRef.current);
                  setGpsFeedback(null);
                  setIsOpen(false);
                }}
                className="w-8 h-8 rounded-full bg-white/20 text-white flex items-center justify-center font-bold"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* GPS Auto-Detect + Pan-India Manual Lookup */}
            <div className="p-3 border-b border-gray-200 bg-cream-100 space-y-2">
              <button
                onClick={handleGPSDetect}
                className="w-full py-2 px-3 bg-white border-2 border-agri text-agri rounded-xl font-black text-xs flex items-center justify-center space-x-2 shadow-sm active:scale-95"
              >
                <Navigation className="w-4 h-4 text-agri" />
                <span>{language === 'kn' ? 'GPS ಮೂಲಕ ನಿಮ್ಮ ಜಿಲ್ಲೆ ಹುಡುಕಿ (Auto-Detect)' : language === 'te' ? 'GPS ద్వారా మీ జిల్లా గుర్తించండి (Auto-Detect)' : language === 'en' ? 'Auto-Detect District with GPS (All India)' : 'GPS से अपना जिला व मंडी खोजें (Auto-Detect)'}</span>
              </button>
              {gpsStatusText && (
                <p className="text-center text-xs font-bold text-amber-900">
                  {gpsStatusText}
                </p>
              )}

              {/* Pan-India Custom District Lookup Form */}
              <form onSubmit={handleCustomSubmit} className="pt-1 border-t border-gray-300/70">
                <label className="text-[10px] font-black uppercase text-gray-600 tracking-wide block mb-1">
                  {language === 'kn' ? 'ಅಥವಾ ಯಾವುದೇ ಭಾರತೀಯ ಜಿಲ್ಲೆ ನಮೂದಿಸಿ:' : language === 'te' ? 'లేదా ఏదైనా జిల్లా పేరు నమోదు చేయండి:' : language === 'en' ? 'Or Query Any District in India:' : 'या भारत के किसी भी जिले का नाम लिखें:'}
                </label>
                <div className="flex items-center space-x-1.5">
                  <input
                    type="text"
                    value={customDistrict}
                    onChange={(e) => setCustomDistrict(e.target.value)}
                    placeholder={language === 'en' ? 'e.g. Guntur, Warangal' : 'उदा. Guntur, Warangal'}
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border-2 border-gray-700 bg-white text-xs font-bold text-gray-900 placeholder:text-gray-400"
                  />
                  <select
                    value={customState}
                    onChange={(e) => setCustomState(e.target.value)}
                    className="max-w-[115px] px-1.5 py-1.5 rounded-lg border-2 border-gray-700 bg-white text-[11px] font-bold text-gray-900"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    disabled={isSearchingCustom || !customDistrict.trim()}
                    className="px-2.5 py-1.5 rounded-lg bg-agri text-white text-xs font-black border-2 border-gray-900 disabled:opacity-50 flex items-center space-x-1 flex-shrink-0"
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>{language === 'en' ? 'Go' : language === 'kn' ? 'ಹುಡುಕು' : language === 'te' ? 'వెతుకు' : 'खोजें'}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Mandi List */}
            <div className="p-3 overflow-y-auto space-y-3">
              {/* Saved / GPS Custom Districts */}
              {customMandis.length > 0 && (
                <div>
                  <span className="text-xs font-black uppercase text-sky-900 tracking-wider block mb-1.5 px-1">
                    {language === 'kn' ? '🛰️ ಪ್ಯಾನ್-ಇಂಡಿಯಾ / GPS ಮಂಡಿಗಳು:' : language === 'te' ? '🛰️ పాన్-ఇండియా / GPS మార్కెట్లు:' : language === 'en' ? '🛰️ Pan-India / GPS Districts:' : '🛰️ आपकी खोज / GPS मंडियां:'}
                  </span>
                  <div className="space-y-1.5">
                    {customMandis.map((m) => {
                      const isSelected = m.id === currentMandiId;
                      return (
                        <button
                          key={m.id}
                          onClick={() => {
                            onSelectMandi(m.id);
                            setIsOpen(false);
                          }}
                          className={`w-full p-2.5 rounded-xl border-2 text-left flex items-center justify-between transition-all ${
                            isSelected
                              ? 'bg-sky-900 text-white border-sky-900 shadow font-black'
                              : 'bg-sky-50 hover:bg-sky-100 border-sky-400 text-gray-900 font-bold'
                          }`}
                        >
                          <div>
                            <div className="text-sm font-black">{getLocalizedMandiName(m)}</div>
                            <div className={`text-[11px] ${isSelected ? 'text-sky-100' : 'text-gray-600'}`}>
                              {m.district} • {m.state}
                            </div>
                          </div>
                          {isSelected && <Check className="w-5 h-5 text-white" strokeWidth={3} />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Karnataka APMCs */}
              <div>
                <span className="text-xs font-black uppercase text-agri tracking-wider block mb-1.5 px-1">
                  {language === 'kn' ? '🌾 ಕರ್ನಾಟಕ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆಗಳು (Karnataka APMCs):' : language === 'te' ? '🌾 కర్ణాటక మార్కెట్లు (Karnataka APMCs):' : language === 'en' ? '🌾 Karnataka APMCs:' : '🌾 कर्नाटक एपीएमसी (Karnataka APMCs):'}
                </span>
                <div className="space-y-1.5">
                  {karnatakaMandis.map((m) => {
                    const isSelected = m.id === currentMandiId;
                    return (
                      <button
                        key={m.id}
                        onClick={() => {
                          onSelectMandi(m.id);
                          setIsOpen(false);
                        }}
                        className={`w-full p-2.5 rounded-xl border-2 text-left flex items-center justify-between transition-all ${
                          isSelected
                            ? 'bg-agri text-white border-agri shadow font-black'
                            : 'bg-white hover:bg-cream-100 border-gray-300 text-gray-900 font-bold'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-black">
                            {getLocalizedMandiName(m)}
                          </div>
                          <div className={`text-[11px] ${isSelected ? 'text-green-100' : 'text-gray-500'}`}>
                            {m.famousFor} • {m.district}
                          </div>
                        </div>
                        {isSelected && <Check className="w-5 h-5 text-white" strokeWidth={3} />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Other States */}
              <div className="pt-2 border-t border-gray-200">
                <span className="text-xs font-black uppercase text-gray-600 tracking-wider block mb-1.5 px-1">
                  {language === 'kn' ? '📍 ಇತರೆ ಪ್ರಮುಖ ಮಂಡಿಗಳು (Other Major Hubs):' : language === 'te' ? '📍 ఇతర ముఖ్య మార్కెట్లు:' : language === 'en' ? '📍 Other Major Mandis:' : '📍 अन्य प्रमुख मंडियां (Other Major Hubs):'}
                </span>
                <div className="space-y-1.5">
                  {otherMandis.map((m) => {
                    const isSelected = m.id === currentMandiId;
                    return (
                      <button
                        key={m.id}
                        onClick={() => {
                          onSelectMandi(m.id);
                          setIsOpen(false);
                        }}
                        className={`w-full p-2.5 rounded-xl border-2 text-left flex items-center justify-between transition-all ${
                          isSelected
                            ? 'bg-agri text-white border-agri shadow font-black'
                            : 'bg-white hover:bg-cream-100 border-gray-300 text-gray-900 font-bold'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-black">
                            {getLocalizedMandiName(m)}
                          </div>
                          <div className={`text-[11px] ${isSelected ? 'text-green-100' : 'text-gray-500'}`}>
                            {m.famousFor} • {m.state}
                          </div>
                        </div>
                        {isSelected && <Check className="w-5 h-5 text-white" strokeWidth={3} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-3 bg-cream-100 border-t border-gray-300 text-center">
              <p className="text-[11px] font-bold text-gray-600">
                {language === 'kn' ? 'ನಿಮ್ಮ ಆಯ್ಕೆ ಮಾಡಿದ ಮಂಡಿ ಉಳಿಯುತ್ತದೆ. ಯಾವುದೇ ಪ್ರಶ್ನೆ ಕೇಳಿದಾಗ ಈ ನಗರದ ದರಗಳನ್ನೇ ನೀಡಲಾಗುತ್ತದೆ.' : language === 'te' ? 'మీ ఎంపిక చేసిన మార్కెట్ సేవ్ అవుతుంది. ప్రశ్నలకు ఈ నగర ధరలే చెప్పబడతాయి.' : language === 'en' ? 'Your chosen Mandi is saved. All queries will fetch rates from this city APMC.' : 'आपकी चुनी हुई मंडी सेव रहेगी। कोई भी सवाल पूछने पर इसी शहर के भाव बताए जाएंगे।'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
