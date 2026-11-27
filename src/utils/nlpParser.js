/**
 * nlpParser.js - Agricultural NLP Code-Switching & Dialect Normalization Engine
 * Supports City-Specific APMCs (Karnataka, Maharashtra, MP, etc.),
 * Vegetable Catalogs, 30-Day Monthly Trends, and Multilingual Synonyms.
 */

import { mandiService } from '../services/mandiService.js';

// Normalized synonym maps for crops
const CROP_SYNONYMS = {
  tomato: [
    'tomato', 'tamatar', 'tamaatar', 'tamata', 'tometo',
    'टमाटर', 'टोमॅटो', 'టమాటా', 'టమాట', 'ಟೊಮೆಟೊ', 'ಟೊಮೇಟೊ'
  ],
  onion: [
    'onion', 'pyaz', 'pyaaz', 'piaz', 'kanda', 'kaanda', 'ulli', 'ullipaya', 'erragadda', 'eerulli',
    'प्याज', 'कांदा', 'कांदे', 'ఉల్లిపాయ', 'ఎర్రగడ్డ', 'ಈರುಳ್ಳಿ', 'గడ్డ'
  ],
  potato: [
    'potato', 'aloo', 'alu', 'aaloo', 'batata', 'bataata', 'bangaladumpa', 'uralagadda', 'aalugadde',
    'आलू', 'आलु', 'बटाटा', 'बटाटे', 'బంగాళాదుంప', 'బంగాళదుంప', 'ಆಲೂಗಡ್ಡೆ'
  ],
  chilli: [
    'chilli', 'chili', 'mirchi', 'mirch', 'hari mirch', 'menasinakayi', 'pacchimirchi', 'byadgi',
    'मिर्च', 'हरी मिर्च', 'मिरची', 'हिरवी मिरची', 'పచ్చిమిర్చి', 'మిరపకాయ', 'ಹಸಿರು ಮೆಣಸಿನಕಾಯಿ', 'ಮೆಣಸಿನಕಾಯಿ'
  ],
  capsicum: [
    'capsicum', 'shimla mirch', 'dhobli', 'dhobali', 'dodda menasinakayi', 'bell pepper',
    'शिमला मिर्च', 'ढोबळी मिरची', 'క్యాప్సికమ్', 'దొండకాయ', 'ದೊಡ್ಡ ಮೆಣಸಿನಕಾಯಿ', 'ಕ್ಯಾಪ್ಸಿಕಂ'
  ],
  beans: [
    'beans', 'french beans', 'fali', 'farasbi', 'hurulikal', 'hurulikayi', 'ring beans',
    'बीन्स', 'फली', 'फरसबी', 'బీన్స్', 'చిక్కుడుకాయ', 'ಹುರುಳಿಕಾಯಿ'
  ],
  cabbage: [
    'cabbage', 'patta gobhi', 'kobi', 'kosu', 'yale kosu',
    'पत्ता गोभी', 'कोबी', 'క్యాబేజీ', 'ఎలెకోసు', 'ಎಲೆಕೋಸು'
  ],
  carrot: [
    'carrot', 'gajar', 'gajjari',
    'गाजर', 'క్యారెట్', 'ಕ್ಯಾರೆಟ್', 'ಗಜ್ಜರಿ'
  ],
  brinjal: [
    'brinjal', 'baingan', 'vange', 'vankaya', 'badanekayi', 'eggplant',
    'बैंगन', 'वांगे', 'వంకాయ', 'ಬದನೆಕಾಯಿ'
  ],
  wheat: [
    'wheat', 'gehu', 'gehun', 'genhu', 'kanak', 'gahu', 'gahun', 'godhumalu', 'godhuma', 'godhi',
    'गेहूं', 'गेहू', 'गहू', 'गोధుమలు', 'గోధుమ', 'ಗೋಧಿ'
  ],
  soybean: [
    'soybean', 'soyabean', 'soya', 'soyabin', 'soya bean',
    'सोयाबीन', 'सोया', 'సోయాబీన్', 'ಸೋಯಾಬೀನ್'
  ]
};

const MANDI_SYNONYMS = {
  // Karnataka APMCs
  ballari: [
    'ballari', 'bellary', 'bellari', 'ಬಳ್ಳಾರಿ', 'बल्लारी', 'బళ్లారి'
  ],
  kolar: [
    'kolar', 'kolara', 'कोलार', 'ಕೋಲಾರ', 'కోలార్'
  ],
  bengaluru: [
    'bengaluru', 'bangalore', 'yeshwanthpur', 'बेंगलुरु', 'यशवंतपुर', 'ಬೆಂಗಳೂರು', 'ಯಶವಂತಪುರ', 'బెంగళూరు'
  ],
  hubballi: [
    'hubballi', 'hubli', 'हुबली', 'हुबळी', 'ಹುಬ್ಬಳ್ಳಿ', 'హుబ్బళ్ళి'
  ],
  belagavi: [
    'belagavi', 'belgaum', 'बेलगावी', 'बेळगाव', 'ಬೆಳಗಾವಿ', 'బెలగావి'
  ],
  mysuru: [
    'mysuru', 'mysore', 'bandipalya', 'मैसूर', 'म्हैसूर', 'ಮೈಸೂರು', 'మైసూరు'
  ],

  // Other Major Mandis
  nashik: [
    'nashik', 'nasik', 'naasik', 'lasalgaon', 'नाशिक', 'नासिक', 'लासलगांव', 'నాసిక్', 'ನಾಸಿಕ್'
  ],
  indore: [
    'indore', 'indor', 'इन्दौर', 'इंदौर', 'ఇందోర్', 'ಇಂದೋರ್'
  ],
  azadpur: [
    'azadpur', 'azad pur', 'delhi', 'dilli', 'आजादपुर', 'आज़ादपुर', 'दिल्ली', 'ఆజాద్‌పూర్', 'ದೆಹಲಿ'
  ],
  pune: [
    'pune', 'poona', 'gultekdi', 'पुणे', 'పూణే', 'ಪುಣೆ'
  ],
  karnal: [
    'karnal', 'karnaal', 'करनाल', 'కర్నాల్', 'ಕರ್ನಾಲ್'
  ]
};

const INTENT_SYNONYMS = {
  // What is selling in the market today (Catalog of all vegetables in the local mandi)
  market_catalog: [
    'kya bik raha', 'sabziyan', 'sabji', 'sabzi', 'vegetables', 'catalog', 'list',
    'all crops', 'all vegetables', 'market mein kya', 'mandi mein kya', 'market list',
    'monday rate', 'monday rates', 'mandi rate', 'mandi rates',
    'today monday rate', 'todays monday rate', "today's monday rate",
    'today mandi rate', 'todays mandi rate', "today's mandi rate",
    'today rate', 'today rates', 'todays rate', "today's rate",
    'today price', 'today prices', "today's price",
    'commodity rate', 'commodity rates', 'commodity price', 'commodity prices',
    'market bhav', 'mandi bhav', 'aaj ka bhav', 'aaj ke bhav', 'aaj ka rate', 'aaj ke rate',
    'bhav kya hai', 'rate kya hai', 'daam kya hai', 'rates', 'rate', 'bhav', 'bhaav',
    'price', 'prices', 'daam', 'keemat',
    'सब्जियां', 'सब्जी', 'क्या बिक रहा', 'मार्केट लिस्ट', 'भाज्या', 'काय विकले',
    'मंडी भाव', 'आज का भाव', 'आज के भाव', 'आज का रेट', 'भाव क्या है', 'दाम क्या है', 'रेट क्या है',
    'तरకారಿಗಳು', 'ಏನು ಮಾರಾಟ', 'అన్ని కూరగాయలు', 'మార్కెట్లో ఏముంది', 'కూరగాయలు',
    'ధరలు ఎంత', 'ఈరోజు ధరలు', 'మార్కెట్ ధరలు'
  ],
  // Monthly price trend / 30-day historical analysis
  monthly_trend: [
    'mahine', 'mahina', 'pichle mahine', 'monthly', 'month', '30 din', '30 days',
    'trend', 'history', 'average', 'ausat', 'pichhle 30 din',
    'महीने का भाव', 'मंथली', 'ट्रेंड', '३० दिवस', 'सरासरी', 'నెలవారీ', 'గత నెల', 'తిಂಗಳ ಬೆಲೆ'
  ],
  // Standard single crop daily rate
  mandi_rate: [
    'rate', 'bhav', 'bhaav', 'price', 'prices', 'daam', 'dam', 'kimat', 'keemat', 'dar',
    'monday rate', 'mandi rate', 'monday rates', 'mandi rates',
    'भाव', 'दर', 'दाम', 'कीमत', 'रेट', 'ಬೆಲೆ', 'ದರ', 'ರೇಟ್', 'ರೇಟು', 'ಬೆಲೆಗಳು', 'ధర', 'ధరలు', 'రేటు'
  ],
  // Weather forecast
  weather: [
    'weather', 'baarish', 'barish', 'barsaat', 'rain', 'raining', 'mausam', 'mosam',
    'varsham', 'vaatavaranam', 'megh', 'badal', 'male', 'havamana',
    'today weather', 'todays weather', "today's weather", 'weather forecast',
    'बारिश', 'मौसम', 'बरसात', 'हवामान',
    'ಹವಾಮಾನ', 'ಮಳೆ', 'ಇಂದಿನ ಹವಾಮಾನ', 'ಮಳೆ ಬರುತ್ತಾ',
    'వర్షం', 'వాతావరణం'
  ]
};

// Words that indicate affirmation (for ambiguity resolution)
const YES_WORDS = ['haan', 'ha', 'sahi', 'avunu', 'yes', 'yep', 'thik', 'bilkul', 'हाँ', 'అవును', 'ಹೌದು', 'ಸರಿ', 'ಖಂಡಿತ'];
const NO_WORDS = ['nahi', 'na', 'vaddu', 'kaadhu', 'no', 'nope', 'galat', 'नहीं', 'వద్దు', 'కాదు', 'ಬೇಡ', 'ಇಲ್ಲ', 'ತಪ್ಪು'];

/**
 * Normalizes text by removing punctuation, extra spaces, and lowercasing
 */
export function normalizeText(text = '') {
  return text
    .toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?'"॥।]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Parses user speech transcript, detects intent, extracts entities, and scores confidence.
 * Defaults Mandi to the farmer's preferred city mandi if not explicitly stated!
 */
export function parseTranscript(rawTranscript = '', rawConfidence = 0.90, contextSlots = {}) {
  const normalized = normalizeText(rawTranscript);

  // 1. Check for quick affirmative / negative answers
  const isAffirmative = YES_WORDS.some(w => normalized.includes(w));
  const isNegative = NO_WORDS.some(w => normalized.includes(w));

  // 2. Slot Extraction: Crop
  let detectedCrop = contextSlots.crop || null;
  for (const [cropKey, synonyms] of Object.entries(CROP_SYNONYMS)) {
    if (synonyms.some(s => normalized.includes(s))) {
      detectedCrop = cropKey;
      break;
    }
  }

  // 3. Slot Extraction: Mandi / City
  let detectedMandi = contextSlots.mandi || null;
  for (const [mandiKey, synonyms] of Object.entries(MANDI_SYNONYMS)) {
    if (synonyms.some(s => normalized.includes(s))) {
      detectedMandi = mandiKey;
      break;
    }
  }

  // Default to farmer's preferred city mandi if not explicitly stated
  if (!detectedMandi) {
    try {
      detectedMandi = mandiService.getPreferredMandi();
    } catch (e) {
      detectedMandi = 'kolar';
    }
  }

  // 4. Intent Detection: Smart Context Hierarchy
  let detectedIntent = contextSlots.intent || null;

  // Check Weather first if weather keywords are present
  if (INTENT_SYNONYMS.weather.some(s => normalized.includes(s))) {
    detectedIntent = 'weather';
  } 
  // Check Monthly Trend if monthly keywords are present
  else if (INTENT_SYNONYMS.monthly_trend.some(s => normalized.includes(s))) {
    detectedIntent = 'monthly_trend';
  }
  // Check Market Catalog (General Mandi Rates / What is selling / "Monday rate")
  else if (
    INTENT_SYNONYMS.market_catalog.some(s => normalized.includes(s)) ||
    normalized.includes('monday rate') ||
    normalized.includes('mandi rate') ||
    normalized.includes('today rate') ||
    normalized.includes('market rate')
  ) {
    // If a specific crop was also named (e.g. "tomato monday rate"), route to single crop rate
    if (detectedCrop) {
      detectedIntent = 'mandi_rate';
    } else {
      detectedIntent = 'market_catalog';
    }
  }
  // If a specific crop is named without explicit intent words (e.g. "Tomato", "Aloo ka bhav")
  else if (detectedCrop) {
    detectedIntent = 'mandi_rate';
  }
  // If rate words are present without any crop named (e.g. "rates", "bhav", "price")
  else if (INTENT_SYNONYMS.mandi_rate.some(s => normalized.includes(s))) {
    detectedIntent = 'market_catalog';
  }
  // Fallback: If user asks anything else with "aaj" or "today" or "mandi" or "monday"
  else if (
    normalized.includes('today') ||
    normalized.includes('aaj') ||
    normalized.includes('mandi') ||
    normalized.includes('monday') ||
    normalized.includes('bhav') ||
    normalized.includes('rate')
  ) {
    detectedIntent = 'market_catalog';
  }

  // 5. Slot Extraction: Timeframe
  let timeframe = 'today';
  if (normalized.includes('kal') || normalized.includes('tomorrow') || normalized.includes('రేపు') || normalized.includes('ನಾಳೆ')) {
    timeframe = 'tomorrow';
  } else if (normalized.includes('agle do din') || normalized.includes('next 2 days') || normalized.includes('2 days') || normalized.includes('రెండు రోజులు')) {
    timeframe = '2_days';
  } else if (normalized.includes('mahine') || normalized.includes('monthly') || normalized.includes('30 din') || normalized.includes('trend')) {
    timeframe = 'monthly';
  }

  // 6. Phonetic Ambiguity Detection
  let isPhoneticallyAmbiguous = false;
  let ambiguityCandidate = null;
  let ambiguityAlternate = null;

  if (normalized.includes('aadu') || normalized.includes('आडू') || normalized.includes('adu')) {
    isPhoneticallyAmbiguous = true;
    ambiguityCandidate = 'Aloo (Potato)';
    ambiguityAlternate = 'Aadu (Peach)';
    detectedCrop = 'potato';
  } else if ((rawConfidence >= 0.40 && rawConfidence < 0.70) && detectedCrop === 'potato') {
    isPhoneticallyAmbiguous = true;
    ambiguityCandidate = 'Aloo (Potato)';
    ambiguityAlternate = 'Aadu (Peach)';
  } else if ((rawConfidence >= 0.40 && rawConfidence < 0.70) && detectedCrop === 'onion') {
    isPhoneticallyAmbiguous = true;
    ambiguityCandidate = 'Kanda (Onion)';
    ambiguityAlternate = 'Karela (Bitter Gourd)';
  }

  // 7. Boolean evaluation flags
  const isMarketCatalogQuery = Boolean(detectedIntent === 'market_catalog');
  const isMonthlyTrendQuery = Boolean(detectedIntent === 'monthly_trend');
  const isMandiComplete = Boolean(detectedIntent === 'mandi_rate' && detectedCrop && detectedMandi);
  const isMandiMissingLocation = Boolean(detectedIntent === 'mandi_rate' && detectedCrop && !detectedMandi);
  const isWeatherQuery = Boolean(detectedIntent === 'weather');

  // ONLY mark low confidence if the transcript is essentially empty or 1-2 characters
  // If the user spoke real recognizable words, NEVER discard it as acoustic noise!
  const hasMeaningfulText = normalized.length >= 3;
  const isLowConfidence = !hasMeaningfulText || (rawConfidence < 0.35 && normalized.length < 5);

  return {
    rawTranscript,
    normalized,
    confidence: rawConfidence,
    intent: detectedIntent,
    slots: {
      crop: detectedCrop,
      mandi: detectedMandi,
      location: detectedMandi,
      timeframe,
    },
    flags: {
      isMarketCatalogQuery,
      isMonthlyTrendQuery,
      isMandiComplete,
      isMandiMissingLocation,
      isWeatherQuery,
      isPhoneticallyAmbiguous,
      ambiguityCandidate,
      ambiguityAlternate,
      isAffirmative,
      isNegative,
      isLowConfidence,
      isAmbiguousConfidence: rawConfidence >= 0.40 && rawConfidence < 0.70,
    }
  };
}
