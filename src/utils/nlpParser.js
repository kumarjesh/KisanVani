/**
 * nlpParser.js - Agricultural NLP Code-Switching & Dialect Normalization Engine
 * Supports City-Specific APMCs (Karnataka, Maharashtra, MP, etc.),
 * Comprehensive Vegetable & Commodity Catalogs, 30-Day Monthly Trends, and Multilingual Synonyms.
 */

import { mandiService } from '../services/mandiService.js';

// Normalized synonym maps for crops (English, Hindi, Kannada, Telugu, Hinglish, Plurals & Dialects)
const CROP_SYNONYMS = {
  sweet_potato: [
    'sweet potato', 'shakarkand', 'chilagadadhumpa', 'genasu',
    'शकरकंद', 'रताळे', 'చిలగడదుంప', 'ಗೆಣಸು'
  ],
  bottle_gourd: [
    'bottle gourd', 'lauki', 'dudhi', 'sorakaya', 'anapakaya', 'sorekayi',
    'लौकी', 'दुधी', 'సొరకాయ', 'ఆనపకాయ', 'ಸೋರೆಕಾಯಿ'
  ],
  bitter_gourd: [
    'bitter gourd', 'karela', 'kakarakaya', 'hagalakayi',
    'करेला', 'కాకరకాయ', 'ಹಾಗಲಕಾಯಿ'
  ],
  ridge_gourd: [
    'ridge gourd', 'ridgeguard', 'turai', 'tori', 'beerakaya', 'heerekayi',
    'तोरई', 'బీరకాయ', 'ಹೀರೆಕಾಯಿ'
  ],
  tomato: [
    'tomato', 'tomatoes', 'tomatos', 'tamato', 'tamatoes', 'tometo', 'tometos', 'red tomato',
    'tamatar', 'tamaatar', 'tamata', 'tamater',
    'टमाटर', 'टोमेटो', 'टोमैटो', 'टमैटो', 'टमाटो', 'टोमॅटो',
    'టమాటా', 'టమాట', 'టమోటా', 'టొమాటో', 'టమోట', 'టమాటాలు', 'టమోటాలు',
    'ಟೊಮೆಟೊ', 'ಟೊಮೇಟೊ', 'ಟೊಮ್ಯಾಟೊ', 'ಟೊಮೋಟೊ', 'ಟಮಾಟ', 'ಟಮೊಟೊ', 'ಟೊಮೆಟೊಗಳು'
  ],
  onion: [
    'onion', 'onions', 'pyaz', 'pyaaz', 'piaz', 'kanda', 'kaanda', 'ulli', 'ullipaya', 'erragadda', 'eerulli', 'ullagaddi', 'ullegaddi',
    'प्याज', 'प्याज़', 'कांदा', 'कांदे',
    'ఉల్లిపాయ', 'ఎర్రగడ్డ', 'ఉల్లిపాయలు', 'గడ్డ',
    'ಈರುಳ್ಳಿ', 'ಉಳ್ಳಾಗಡ್ಡಿ', 'ಉಳ್ಳೆಗಡ್ಡಿ', 'ಈರುಳ್ಳಿಗಳು'
  ],
  potato: [
    'potato', 'potatoes', 'aloo', 'alu', 'aaloo', 'batata', 'bataata', 'bangaladumpa', 'uralagadda', 'aalugadde', 'alugadde', 'alugadda',
    'आलू', 'आलु', 'बटाटा', 'बटाटे',
    'బంగాళాదుంప', 'బంగాళదుంప', 'ఆలుగడ్డ', 'ఆలూ',
    'ಆಲೂಗಡ್ಡೆ', 'ಆಲೂ', 'ಆಲು'
  ],
  dry_chilli: [
    'dry chilli', 'dry chillies', 'red chilli', 'red chillies', 'guntur chilli',
    'lal mirch', 'endu mirchi', 'onamenasinakayi',
    'सूखी लाल मिर्च', 'लाल मिर्च', 'ఎండుమిర్చి', 'ಒಣ ಮೆಣಸಿನಕಾಯಿ'
  ],
  chilli: [
    'chilli', 'chili', 'chillies', 'chilis', 'mirchi', 'mirch', 'hari mirch', 'menasinakayi', 'pacchimirchi', 'byadgi', 'byadagi',
    'मिर्च', 'हरी मिर्च', 'मिरची', 'हिरवी मिरची',
    'పచ్చిమిర్చి', 'మిరపకాయ', 'మిరపకాయలు',
    'ಹಸಿರು ಮೆಣಸಿನಕಾಯಿ', 'ಮೆಣಸಿನಕಾಯಿ', 'ಬ್ಯಾಡಗಿ'
  ],
  capsicum: [
    'capsicum', 'capsicums', 'shimla mirch', 'dhobli', 'dhobali', 'dodda menasinakayi', 'bell pepper', 'bell peppers',
    'शिमला मिर्च', 'ढोबळी मिरची',
    'క్యాప్సికమ్', 'దొండకాయ', 'క్యాప్సికం',
    'ದೊಡ್ಡ ಮೆಣಸಿನಕಾಯಿ', 'ಕ್ಯಾಪ್ಸಿಕಂ'
  ],
  beans: [
    'beans', 'french beans', 'fali', 'farasbi', 'hurulikal', 'hurulikayi', 'ring beans',
    'बीन्स', 'फली', 'फरसबी',
    'బీన్స్', 'చిక్కుడుకాయ',
    'ಹುರುಳಿಕಾಯಿ', 'ಹುರುಳಿ'
  ],
  cabbage: [
    'cabbage', 'cabbages', 'patta gobhi', 'kobi', 'kosu', 'yale kosu', 'bandha gobi',
    'पत्ता गोभी', 'कोबी', 'बंधा गोभी',
    'క్యాబేజీ', 'ఎలెకోసు',
    'ಎಲೆಕೋಸು', 'ಕೋಸು'
  ],
  carrot: [
    'carrot', 'carrots', 'gajar', 'gajjari',
    'गाजर',
    'క్యారెట్', 'గజ్జరి',
    'ಕ್ಯಾರೆಟ್', 'ಗಜ್ಜರಿ'
  ],
  brinjal: [
    'brinjal', 'brinjals', 'baingan', 'vange', 'vankaya', 'badanekayi', 'eggplant', 'eggplants',
    'बैंगन', 'वांगे',
    'వంకాయ', 'వంకాయలు',
    'ಬದನೆಕಾಯಿ', 'ಬದನೆ'
  ],
  cauliflower: [
    'cauliflower', 'cauliflowers', 'phool gobhi', 'phool gobi', 'gobi', 'hookosu', 'hu kosu',
    'फूल गोभी', 'गोभी',
    'క్యాలీఫ్లవర్', 'గోబీ',
    'ಹೂಕೋಸು', 'ಗೋಬಿ'
  ],
  ginger: [
    'ginger', 'adrak', 'allam', 'shunti', 'adrakh',
    'अदरक', 'अदरख',
    'అల్లం',
    'ಶುಂಠಿ'
  ],
  garlic: [
    'garlic', 'lahsun', 'lasun', 'bellulli', 'vellulli',
    'लहसुन', 'लसूण',
    'వెల్లుల్లి',
    'ಬೆಳ್ಳುಳ್ಳಿ'
  ],
  okra: [
    'okra', 'bhindi', 'bhendi', 'bendakaya', 'bendekayi', 'ladyfinger', 'lady finger',
    'भिंडी', 'भेंडी',
    'బెండకాయ',
    'ಬೆಂಡೆಕಾಯಿ'
  ],
  cucumber: [
    'cucumber', 'cucumbers', 'kheera', 'kakdi', 'sauthekayi', 'dosakaya',
    'खीरा', 'ककड़ी',
    'దోసకాయ',
    'ಸೌತೆಕಾಯಿ'
  ],
  lemon: [
    'lemon', 'lemons', 'nimbu', 'nimbe', 'nimmakaya',
    'नींबू', 'लिंबू',
    'నిమ్మకాయ',
    'ನಿಂಬೆಹಣ್ಣು', 'ನಿಂಬೆ'
  ],
  coriander: [
    'coriander', 'dhaniya', 'kothambari', 'kothimeera',
    'धनिया', 'कोथिंबीर',
    'కొత్తిమీర',
    'ಕೊತ್ತಂಬರಿ'
  ],
  wheat: [
    'wheat', 'gehu', 'gehun', 'genhu', 'kanak', 'gahu', 'gahun', 'godhumalu', 'godhuma', 'godhi',
    'गेहूं', 'गेहू', 'गहू',
    'గోధుమలు', 'గోధుమ',
    'ಗೋಧಿ'
  ],
  rice: [
    'rice', 'paddy', 'dhan', 'chawal', 'bhatta', 'akki', 'biyyam', 'vari',
    'चावल', 'धान',
    'బియ్యం', 'వరి',
    'ಭತ್ತ', 'ಅಕ್ಕಿ'
  ],
  maize: [
    'maize', 'corn', 'bhutta', 'makka', 'jola', 'mokkajonna',
    'मक्का', 'भुट्टा',
    'మొక్కజొన్న',
    'ಜೋಳ'
  ],
  cotton: [
    'cotton', 'kapas', 'kapaas', 'hatti', 'patti', 'ruwi',
    'कपास', 'रूई',
    'పత్తి',
    'ಹತ್ತಿ'
  ],
  groundnut: [
    'groundnut', 'groundnuts', 'peanut', 'peanuts', 'moongfali', 'mungfali', 'shenga', 'kadalekayi', 'palli', 'verusenaga',
    'मूंगफली', 'शेंगदाणा',
    'పల్లీ', 'వేరుశనగ',
    'ಶೇಂಗಾ', 'ಕಡಲೆಕಾಯಿ'
  ],
  soybean: [
    'soybean', 'soybeans', 'soyabean', 'soya', 'soyabin', 'soya bean',
    'सोयाबीन', 'सोया',
    'సోయాబీన్',
    'ಸೋಯಾಬೀನ್'
  ],
  moong: [
    'moong', 'mung', 'green gram', 'pesalu', 'hesaru', 'hesarukalu',
    'मूंग', 'పెసలు', 'ಹೆಸರುಕಾಳು', 'ಹೆಸರು'
  ],
  urad: [
    'urad', 'urd dal', 'urd beans', 'black gram', 'minumulu', 'uddu',
    'उड़द', 'उदद', 'మినుములు', 'ಉದ್ದು'
  ],
  chana: [
    'chana', 'bengal gram', 'chickpea', 'chickpeas', 'sanagalu', 'kadale',
    'चना', 'శనగలు', 'ಕಡಲೆ'
  ],
  tur: [
    'tur dal', 'toor', 'arhar', 'red gram', 'kandulu', 'togari',
    'तुअर', 'अरहर', 'तूर', 'కందులు', 'ತೊಗರಿ'
  ],
  jowar: [
    'jowar', 'sorghum', 'jonna', 'jonnalu', 'bili jola',
    'ज्वार', 'జొన్నలు', 'ಜೋಳ'
  ],
  bajra: [
    'bajra', 'pearl millet', 'cumbu', 'sajjalu', 'sajje',
    'बाजरा', 'సజ్జలు', 'ಸಜ್ಜೆ'
  ],
  beetroot: [
    'beetroot', 'beet', 'chukandar', 'బీట్‌రూట్', 'బీట్ రూట్', 'चुकंदर', 'ಬೀಟ್‌ರೂಟ್'
  ],
  peas: [
    'peas', 'green peas', 'matar', 'batani', 'batanilu', 'batani',
    'हरी मटर', 'मटर', 'బఠానీ', 'పచ్చి బఠానీ', 'ಬಟಾಣಿ'
  ],
  radish: [
    'radish', 'raddish', 'mooli', 'mullangi', 'मूलंगी', 'मूली', 'ముల్లంగి', 'ಮೂಲಂಗಿ'
  ],
  drumstick: [
    'drumstick', 'sahjan', 'munaga', 'munagakaya', 'nuggekayi',
    'सहजन', 'మునగకాయ', 'నుಗ್ಗೆకాయ', 'ನುಗ್ಗೆಕಾಯಿ'
  ],
  mustard: [
    'mustard', 'sarson', 'aavalu', 'avalu', 'sasuve',
    'सरसों', 'आवालू', 'ఆవాలు', 'ಸಾಸಿವೆ'
  ],
  sapota: [
    'sapota', 'chikoo', 'chikoos', 'cheeku', 'sapodilla',
    'चीकू', 'సపోటా', 'ಸಪೋಟ'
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
    'hubballi', 'hubli', 'हुबली', 'हुबळी', 'ಹುಬ್ಬಳ್ಳಿ', 'హుబ్బళ్ళಿ'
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
  // Nearby APMC price comparison
  compare_nearby: [
    'highest', 'best price', 'selling highest', 'compare', 'nearby', 'adjacent', 'other mandi',
    'paas ki mandi', 'najdik ki mandi', 'kahan zyada', 'sabse zyada bhav', 'sabse ooncha',
    'किस मंडी में ज्यादा', 'पास की मंडी', 'तुलना', 'अधिक भाव',
    'ಸಮೀಪದ ಮಾರುಕಟ್ಟೆ', 'ಹತ್ತಿರದ ಮಂಡಿ', 'ಎಲ್ಲಿ ಹೆಚ್ಚು', 'ಹೋಲಿಕೆ',
    'సమీప మార్కెట్', 'దగ్గరలో ఏ మార్కెట్', 'ఎక్కడ ఎక్కువ', 'పోలిక'
  ],
  // Daily morning brief of saved crops + spray + disease
  morning_brief: [
    'morning brief', 'daily brief', 'my crops', 'saved crops', 'my brief', 'morning report',
    'subah ki report', 'meri fasal', 'meri fasalen', 'saved list',
    'सुबह की रिपोर्ट', 'मेरी फसलें', 'मेरी फसल',
    'ಬೆಳಗಿನ ವರದಿ', 'ನನ್ನ ಬೆಳೆಗಳು',
    'ఉదయం నివేదిక', 'ఉదయపు నివేదిక', 'నా పంటలు'
  ],
  // Monthly / 7-day price trend & chart analysis
  monthly_trend: [
    'mahine', 'mahina', 'pichle mahine', 'monthly', 'month', '30 din', '30 days',
    '7 day', '7 days', '7 din', 'weekly', 'week', 'saat din', 'chart', 'graph',
    'trend', 'history', 'average', 'ausat', 'pichhle 30 din',
    'महीने का भाव', 'मंथली', 'ट्रेंड', 'चार्ट', '7 दिन', 'साप्ताहिक', 'सरासरी',
    'నెలవారీ', 'గత నెల', '7 రోజుల', 'చార్ట్', 'ತಿಂಗಳ ಬೆಲೆ', '7 ದಿನಗಳ'
  ],
  // Weather forecast
  weather: [
    'weather', 'baarish', 'barish', 'barsaat', 'rain', 'raining', 'mausam', 'mosam',
    'varsham', 'vaatavaranam', 'megh', 'badal', 'male', 'havamana', 'spray', 'spraying',
    'disease', 'blight', 'fungus', 'pest',
    'today weather', 'todays weather', "today's weather", 'weather forecast',
    'बारिश', 'मौसम', 'बरसात', 'हवामान', 'छिड़काव', 'रोग',
    'ಹವಾಮಾನ', 'ಮಳೆ', 'ಇಂದಿನ ಹವಾಮಾನ', 'ಮಳೆ ಬರುತ್ತಾ', 'ಸಿಂಪಡಣೆ',
    'వర్షం', 'వాతావరణం', 'పిచికారీ'
  ],
  // General Market Catalog / All vegetables in mandi / "Monday rate" (Only when NO crop is named!)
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
    'ತರಕಾರಿಗಳು', 'ಏನು ಮಾರಾಟ', 'అన్ని కూరగాయలు', 'మార్కెట్లో ఏముంది', 'కూరగాయలు',
    'ధరలు ఎంత', 'ఈరోజు ధరలు', 'మార్కెట్ ధరలు'
  ],
  // Standard crop rate intent
  mandi_rate: [
    'rate', 'bhav', 'bhaav', 'price', 'prices', 'daam', 'dam', 'kimat', 'keemat', 'dar',
    'monday rate', 'mandi rate', 'monday rates', 'mandi rates',
    'भाव', 'दर', 'दाम', 'कीमत', 'रेट', 'ಬೆಲೆ', 'ದರ', 'ರೇಟ್', 'ರೇಟು', 'ಬೆಲೆಗಳು', 'ధర', 'ధరలు', 'రేటు'
  ]
};

/**
 * Extracts spoken quantity & weight unit (e.g., "20 bags of onion", "5 quintal wheat", "per kg")
 */
export function extractQuantityAndUnit(rawText = '') {
  const lower = String(rawText).toLowerCase();

  const unitMatchers = [
    {
      unitType: 'bag50',
      pattern: /(\d+(?:\.\d+)?)\s*(?:bags?|sacks?|bori(?:ya)?|katta(?:lu)?|basta(?:lu)?|baste|cheela(?:lu)?|बोरी|बोरियां|कट्टा|ಚೀಲ|ಬೋರಿ|బస్తా|బస్తాలు|బస్త)\b/i,
      perPattern: /\b(?:per|each|1|one)\s*(?:bag|sack|50\s*kg|बोरी|ಚೀಲ|బస్తా)\b/i,
    },
    {
      unitType: 'crate25',
      pattern: /(\d+(?:\.\d+)?)\s*(?:crates?|krate|trays?|dabba|क्रेट|ಕ್ರೇಟ್|క్రేట్|ట్రే)\b/i,
      perPattern: /\b(?:per|each|1|one)\s*(?:crate|tray|25\s*kg|क्रेट|ಕ್ರೇಟ್|క్రేట్)\b/i,
    },
    {
      unitType: 'quintal',
      pattern: /(\d+(?:\.\d+)?)\s*(?:quintals?|qtls?|qtl|kvintal|क्विंटल|ಕ್ವಿಂಟಾಲ್|క్వింటాల్|క్వింటాళ్లు)\b/i,
      perPattern: /\b(?:per|1|one)\s*(?:quintal|qtl|क्विंटल|ಕ್ವಿಂಟಾಲ್|క్వింటాల్)\b/i,
    },
    {
      unitType: 'kg',
      pattern: /(\d+(?:\.\d+)?)\s*(?:kilograms?|kilos?|kgs?|kg|किलो|ಕೆ\.?ಜಿ|కిలో|కిలోలు)\b/i,
      perPattern: /\b(?:per|prati|for\s+1)\s*(?:kg|kilo|kilogram|किलो|ಕೆ\.?ಜಿ|కిలో)\b/i,
    },
  ];

  // Note: Unicode word-boundaries can fail on Devanagari/Telugu/Kannada, so match cleanly without trailing \b
  const unicodePatterns = [
    { unitType: 'bag50', regex: /(\d+(?:\.\d+)?)\s*(bags?|sacks?|boriya|bori|kattalu|katta|bastalu|basta|baste|cheelalu|cheela|बोरियां|बोरी|कट्टा|ಚೀಲ|ಬೋರಿ|బస్తాలు|బస్తా)/i },
    { unitType: 'crate25', regex: /(\d+(?:\.\d+)?)\s*(crates?|krate|trays?|dabba|क्रेट|ಕ್ರೇಟ್|క్రేట్|ట్రే)/i },
    { unitType: 'quintal', regex: /(\d+(?:\.\d+)?)\s*(quintals?|qtls?|qtl|kvintal|क्विंटल|ಕ್ವಿಂಟಾಲ್|క్వింటాళ్లు|క్వింటాల్)/i },
    { unitType: 'kg', regex: /(\d+(?:\.\d+)?)\s*(kilograms?|kilos?|kgs?|kg|किलो|ಕೆ\.?ಜಿ|కిలోలు|కిలో)/i },
  ];

  for (const p of unicodePatterns) {
    const m = lower.match(p.regex);
    if (m && Number(m[1]) > 0) {
      return { quantity: Number(m[1]), unitType: p.unitType };
    }
  }

  for (const m of unitMatchers) {
    if (m.perPattern.test(lower)) {
      return { quantity: null, unitType: m.unitType };
    }
  }

  return { quantity: null, unitType: null };
}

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
 * CRITICAL RULE: If ANY crop/commodity is detected, it is ALWAYS a single-crop rate query!
 * It will NEVER return the catalog of all crops when a specific crop is asked!
 */
export function parseTranscript(rawTranscript = '', rawConfidence = 0.90, contextSlots = {}) {
  const normalized = normalizeText(rawTranscript);

  // 1. Check for quick affirmative / negative answers
  const isAffirmative = YES_WORDS.some(w => normalized.includes(w));
  const isNegative = NO_WORDS.some(w => normalized.includes(w));

  // 2. Slot Extraction: Crop (Clean extraction from normalized utterance)
  let detectedCrop = null;
  for (const [cropKey, synonyms] of Object.entries(CROP_SYNONYMS)) {
    if (synonyms.some(s => normalized.includes(s))) {
      detectedCrop = cropKey;
      break;
    }
  }

  // 3. Slot Extraction: Mandi / City
  let detectedMandi = null;
  for (const [mandiKey, synonyms] of Object.entries(MANDI_SYNONYMS)) {
    if (synonyms.some(s => normalized.includes(s))) {
      detectedMandi = mandiKey;
      break;
    }
  }

  // If mandi was not explicitly spoken in this utterance, inherit from preferred mandi or context
  if (!detectedMandi) {
    if (contextSlots.mandi) {
      detectedMandi = contextSlots.mandi;
    } else {
      try {
        detectedMandi = mandiService.getPreferredMandi();
      } catch (e) {
        detectedMandi = 'kolar';
      }
    }
  }

  // 3b. Slot Extraction: Quantity & Weight Unit (e.g., "20 bags onion", "5 quintal wheat")
  const { quantity: detectedQty, unitType: detectedUnit } = extractQuantityAndUnit(rawTranscript);

  // 4. Intent Detection: Smart Context Hierarchy
  let detectedIntent = null;

  // RULE A: Weather & Disease/Spray advisory has priority
  if (INTENT_SYNONYMS.weather.some(s => normalized.includes(s))) {
    detectedIntent = 'weather';
  }
  // RULE B: Morning Brief of saved crops + spray + disease
  else if (INTENT_SYNONYMS.morning_brief.some(s => normalized.includes(s))) {
    detectedIntent = 'morning_brief';
  }
  // RULE C: Nearby APMC Price Comparison ("Where is tomato selling highest near me?")
  else if (INTENT_SYNONYMS.compare_nearby.some(s => normalized.includes(s))) {
    detectedIntent = 'compare_nearby';
    if (!detectedCrop) {
      detectedCrop = contextSlots.crop || 'tomato';
    }
  }
  // RULE D: Monthly / 7-Day Trend if chart/trend words are present
  else if (INTENT_SYNONYMS.monthly_trend.some(s => normalized.includes(s))) {
    detectedIntent = 'monthly_trend';
  }
  // RULE E: If a SPECIFIC CROP is detected -> IT IS ALWAYS A SINGLE-CROP RATE QUERY!
  else if (detectedCrop) {
    detectedIntent = 'mandi_rate';
  }
  // RULE F: Market Catalog -> ONLY when NO specific crop is detected AND user asks for rates/mandi/catalog!
  else if (
    INTENT_SYNONYMS.market_catalog.some(s => normalized.includes(s)) ||
    INTENT_SYNONYMS.mandi_rate.some(s => normalized.includes(s)) ||
    normalized.includes('today') ||
    normalized.includes('aaj') ||
    normalized.includes('mandi') ||
    normalized.includes('monday') ||
    normalized.includes('bhav') ||
    normalized.includes('rate') ||
    normalized.includes('ಬೆಲೆ') ||
    normalized.includes('ರೇಟ್') ||
    normalized.includes('ధర')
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
  // Market catalog query is ONLY true if NO crop is named!
  const isMarketCatalogQuery = Boolean(detectedIntent === 'market_catalog' && !detectedCrop);
  const isMonthlyTrendQuery = Boolean(detectedIntent === 'monthly_trend');
  const isNearbyCompareQuery = Boolean(detectedIntent === 'compare_nearby');
  const isMorningBriefQuery = Boolean(detectedIntent === 'morning_brief');
  const isMandiComplete = Boolean(detectedCrop && detectedMandi && !isNearbyCompareQuery && !isMonthlyTrendQuery && !isMorningBriefQuery);
  const isMandiMissingLocation = Boolean(detectedCrop && !detectedMandi);
  const isWeatherQuery = Boolean(detectedIntent === 'weather');

  // ONLY mark low confidence if the transcript is essentially empty or 1-2 characters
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
      quantity: detectedQty,
      unitType: detectedUnit,
    },
    flags: {
      isMarketCatalogQuery,
      isMonthlyTrendQuery,
      isNearbyCompareQuery,
      isMorningBriefQuery,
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
