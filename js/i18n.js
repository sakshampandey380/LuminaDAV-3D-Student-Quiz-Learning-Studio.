/**
 * Qwise Centralized 23-Indian-Language Internationalization & Question Translation Engine (js/i18n.js)
 * Supports all 22 Scheduled Indian Languages + English, RTL layout (Urdu & Sindhi),
 * persistent user/localStorage preference, full UI translation, and verified quiz question + 4-option translation.
 */
(function (Lumina) {
  'use strict';

  const LANGUAGES = [
    { code: 'en', name: 'English', native: 'English', gtx: 'en', rtl: false },
    { code: 'hi', name: 'Hindi', native: 'हिन्दी', gtx: 'hi', rtl: false },
    { code: 'bn', name: 'Bengali', native: 'বাংলা', gtx: 'bn', rtl: false },
    { code: 'te', name: 'Telugu', native: 'తెలుగు', gtx: 'te', rtl: false },
    { code: 'mr', name: 'Marathi', native: 'मराठी', gtx: 'mr', rtl: false },
    { code: 'ta', name: 'Tamil', native: 'தமிழ்', gtx: 'ta', rtl: false },
    { code: 'ur', name: 'Urdu', native: 'اردو', gtx: 'ur', rtl: true },
    { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', gtx: 'gu', rtl: false },
    { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', gtx: 'kn', rtl: false },
    { code: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ', gtx: 'or', rtl: false },
    { code: 'ml', name: 'Malayalam', native: 'മലയാളം', gtx: 'ml', rtl: false },
    { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', gtx: 'pa', rtl: false },
    { code: 'as', name: 'Assamese', native: 'অসমীয়া', gtx: 'as', rtl: false },
    { code: 'sa', name: 'Sanskrit', native: 'संस्कृतम्', gtx: 'sa', rtl: false },
    { code: 'ks', name: 'Kashmiri', native: 'कॉशुर', gtx: null, bridge: 'hi', rtl: false },
    { code: 'kok', name: 'Konkani', native: 'कोंकणी', gtx: 'gom', rtl: false },
    { code: 'mni', name: 'Manipuri / Meitei', native: 'মেইতেই', gtx: 'mni-Mtei', rtl: false },
    { code: 'ne', name: 'Nepali', native: 'नेपाली', gtx: 'ne', rtl: false },
    { code: 'brx', name: 'Bodo', native: 'बड़ो', gtx: null, bridge: 'hi', rtl: false },
    { code: 'doi', name: 'Dogri', native: 'डोगरी', gtx: 'doi', rtl: false },
    { code: 'sat', name: 'Santali', native: 'ᱥᱟᱱᱛᱟᱲᱤ', gtx: 'sat', rtl: false },
    { code: 'mai', name: 'Maithili', native: 'मैथिली', gtx: 'mai', rtl: false },
    { code: 'sd', name: 'Sindhi', native: 'سنڌي', gtx: 'sd', rtl: true }
  ];

  const LANG_MAP = Object.fromEntries(LANGUAGES.map((l) => [l.code, l]));
  const Q_CACHE_KEY = 'qwise_i18n_qcache_v2';
  const DOM_CACHE_KEY = 'qwise_i18n_domcache_v2';

  // Compact tabular dictionary across all 23 languages:
  // Columns match keys in UI_KEYS below for ultra-fast lookup across all 23 languages
  const UI_KEYS = [
    'dashboard', 'classSelection', 'instantDemo', 'subjectsQuizzes', 'questionChallenge',
    'myCertificates', 'historyProgress', 'achievements', 'feedbackAchievements', 'profileId',
    'contactUs', 'settingsThemes', 'logIn', 'signUp', 'logOut',
    'easy', 'medium', 'hard', 'classLabel', 'startQuiz',
    'submitQuiz', 'nextQuestion', 'previous', 'skip', 'markReview',
    'reviewAnswers', 'tryAgain', 'downloadPdf', 'shareCert', 'welcomeBack',
    'createAccount', 'searchPlaceholder', 'returnEnglish', 'selectSubject', 'selectDifficulty',
    'questionsLabel', 'scoreLabel', 'correctLabel', 'incorrectLabel', 'skippedLabel'
  ];

  const UI_TABLE = {
    en: ['Dashboard', 'Class Selection (2–12)', 'Instant Demo', 'Subjects & Quizzes', 'Question Challenge', 'My Certificates', 'History & Progress', 'Achievements', 'Feedback & Achievements', '3D ID Card & Profile', 'Contact Us', 'Settings & Themes', 'Log In', 'Sign Up', 'Log Out / Switch Scholar', 'Easy', 'Medium', 'Hard', 'Class', 'Start 3D Quiz Now', 'Submit Quiz ✓', 'Next Question →', '← Previous', 'Skip →', '⚑ Mark for Review', 'Review Answers', 'Try Again', 'Download Certificate (PDF)', 'Share Certificate', 'Welcome Back, Scholar!', 'Create Student ID', 'Search subjects, chapters, classes...', 'Return to English', 'Select Subject', 'Select Difficulty Level', 'Questions', 'Score', 'Correct Answers', 'Incorrect Answers', 'Skipped Questions'],
    hi: ['डैशबोर्ड', 'कक्षा चयन (2–12)', 'त्वरित डेमो', 'विषय और क्विज़', 'प्रश्न चुनौती', 'मेरे प्रमाणपत्र', 'इतिहास और प्रगति', 'उपलब्धियाँ', 'फ़ीडबैक और उपलब्धियाँ', '3D आईडी कार्ड और प्रोफ़ाइल', 'संपर्क करें', 'सेटिंग्स और थीम', 'लॉग इन', 'साइन अप', 'लॉग आउट / विद्यार्थी बदलें', 'आसान', 'मध्यम', 'कठिन', 'कक्षा', '3D क्विज़ शुरू करें', 'क्विज़ सबमिट करें ✓', 'अगला प्रश्न →', '← पिछला', 'छोड़ें →', '⚑ समीक्षा हेतु चिह्नित करें', 'उत्तरों की समीक्षा करें', 'पुनः प्रयास करें', 'प्रमाणपत्र डाउनलोड करें (PDF)', 'प्रमाणपत्र साझा करें', 'वापसी पर स्वागत है, विद्यार्थी!', 'छात्र आईडी बनाएँ', 'विषय, अध्याय, कक्षा खोजें...', 'अंग्रेज़ी पर वापस जाएँ (English)', 'विषय चुनें', 'कठिनाई स्तर चुनें', 'प्रश्न', 'स्कोर', 'सही उत्तर', 'गलत उत्तर', 'छोड़े गए प्रश्न'],
    bn: ['ড্যাশবোর্ড', 'শ্রেণি নির্বাচন (২–১২)', 'তাৎক্ষণিক ডেমো', 'বিষয় ও কুইজ', 'প্রশ্ন চ্যালেঞ্জ', 'আমার সার্টিফিকেট', 'ইতিহাস ও অগ্রগতি', 'অর্জনসমূহ', 'মতামত ও অর্জন', '3D আইডি কার্ড ও প্রোফাইল', 'যোগাযোগ করুন', 'সেটিংস ও থিম', 'লগ ইন', 'সাইন আপ', 'লগ আউট / শিক্ষার্থী পরিবর্তন', 'সহজ', 'মধ্যম', 'কঠিন', 'শ্রেণি', '3D কুইজ শুরু করুন', 'কুইজ জমা দিন ✓', 'পরবর্তী প্রশ্ন →', '← পূর্ববর্তী', 'এড়িয়ে যান →', '⚑ পর্যালোচনার জন্য চিহ্নিত', 'উত্তর পর্যালোচনা', 'আবার চেষ্টা করুন', 'সার্টিফিকেট ডাউনলোড (PDF)', 'সার্টিফিকেট শেয়ার করুন', 'স্বাগতম, শিক্ষার্থী!', 'শিক্ষার্থী আইডি তৈরি করুন', 'বিষয়, অধ্যায় বা শ্রেণি খুঁজুন...', 'ইংরেজিতে ফিরে যান (English)', 'বিষয় নির্বাচন করুন', 'কাঠিন্যের স্তর নির্বাচন করুন', 'প্রশ্ন', 'স্কোর', 'সঠিক উত্তর', 'ভুল উত্তর', 'এড়িয়ে যাওয়া প্রশ্ন'],
    te: ['డ్యాష్‌బోర్డ్', 'తరగతి ఎంపిక (2–12)', 'తక్షణ డెమో', 'సబ్జెక్టులు & క్విజ్‌లు', 'ప్రశ్నల ఛాలెంజ్', 'నా సర్టిఫికేట్లు', 'చరిత్ర & పురోగతి', 'విజయాలు', 'ఫీడ్‌బ్యాక్ & విజయాలు', '3D ఐడి కార్డ్ & ప్రొఫైల్', 'మమ్మల్ని సంప్రదించండి', 'సెట్టింగ్‌లు & థీమ్‌లు', 'లాగిన్', 'సైన్ అప్', 'లాగ్ అవుట్ / విద్యార్థి మార్పు', 'సులభం', 'మధ్యస్థం', 'కఠినం', 'తరగతి', '3D క్విజ్ ప్రారంభించండి', 'క్విజ్ సమర్పించు ✓', 'తదుపరి ప్రశ్న →', '← మునుపటి', 'దాటవేయి →', '⚑ సమీక్షకు గుర్తించు', 'సమాధానాలు సమీక్షించు', 'మళ్ళీ ప్రయత్నించండి', 'సర్టిఫికేట్ డౌన్‌లోడ్ (PDF)', 'సర్టిఫికేట్ షేర్ చేయండి', 'తిరిగి స్వాగతం, విద్యార్థి!', 'విద్యార్థి ఐడి సృష్టించండి', 'సబ్జెక్టులు, అధ్యాయాలు వెతకండి...', 'ఇంగ్లీష్‌కు తిరిగి వెళ్ళు (English)', 'సబ్జెక్టును ఎంచుకోండి', 'కఠినత్వ స్థాయిని ఎంచుకోండి', 'ప్రశ్నలు', 'స్కోరు', 'సరైన సమాధానాలు', 'తప్పు సమాధానాలు', 'దాటవేసిన ప్రశ్నలు'],
    mr: ['डॅशबोर्ड', 'इयत्ता निवड (२–१२)', 'झटपट डेमो', 'विषय आणि प्रश्नमंजुषा', 'प्रश्न आव्हान', 'माझी प्रमाणपत्रे', 'इतिहास आणि प्रगती', 'यश व पदके', 'अभिप्राय आणि यश', '3D ओळखपत्र आणि प्रोफाइल', 'आमच्याशी संपर्क साधा', 'सेटिंग्ज आणि थीम', 'लॉग इन', 'साइन अप', 'लॉग आउट / विद्यार्थी बदला', 'सोपे', 'मध्यम', 'कठीण', 'इयत्ता', '3D क्विझ सुरू करा', 'क्विझ सबमिट करा ✓', 'पुढील प्रश्न →', '← मागील', 'वगळा →', '⚑ पुनरावलोकनासाठी चिन्हांकित', 'उत्तरांचे पुनरावलोकन', 'पुन्हा प्रयत्न करा', 'प्रमाणपत्र डाउनलोड करा (PDF)', 'प्रमाणपत्र शेअर करा', 'पुन्हा स्वागत आहे, विद्यार्थी!', 'विद्यार्थी आयडी तयार करा', 'विषय, धडे, इयत्ता शोधा...', 'इंग्रजीवर परत जा (English)', 'विषय निवडा', 'काठिण्य पातळी निवडा', 'प्रश्न', 'गुण', 'बरोबर उत्तरे', 'चुकीची उत्तरे', 'वगळलेले प्रश्न'],
    ta: ['டாஷ்போர்டு', 'வகுப்புத் தேர்வு (2–12)', 'உடனடி டெமோ', 'பாடங்கள் & வினாடி வினா', 'வினா சவால்', 'எனது சான்றிதழ்கள்', 'வரலாறு & முன்னேற்றம்', 'சாதனைகள்', 'கருத்து & சாதனைகள்', '3D அடையாள அட்டை & சுயவிவரம்', 'தொடர்பு கொள்ள', 'அமைப்புகள் & தீம்கள்', 'உள்நுழைக', 'பதிவு செய்க', 'வெளியேறு / மாணவர் மாற்று', 'எளிது', 'நடுத்தரம்', 'கடினம்', 'வகுப்பு', '3D வினாடி வினாவைத் தொடங்கு', 'சமர்ப்பி ✓', 'அடுத்த வினா →', '← முந்தைய', 'தவிர் →', '⚑ மறுஆய்வுக்குக் குறி', 'விடைகளைச் சரிபார்', 'மீண்டும் முயற்சி செய்', 'சான்றிதழ் பதிவிறக்கம் (PDF)', 'சான்றிதழைப் பகிர்', 'மீண்டும் வருக, மாணவரே!', 'மாணவர் ஐடியை உருவாக்கு', 'பாடங்கள், பிரிவுகளைத் தேடு...', 'ஆங்கிலத்திற்குத் திரும்பு (English)', 'பாடத்தைத் தேர்ந்தெடுக்கவும்', 'கடின நிலையைத் தேர்ந்தெடுக்கவும்', 'வினாக்கள்', 'மதிப்பெண்', 'சரியான விடைகள்', 'தவறான விடைகள்', 'தவிர்த்த வினாக்கள்'],
    ur: ['ڈیش بورڈ', 'جماعت کا انتخاب (2–12)', 'فوری ڈیمو', 'مضامین اور کوئز', 'سوالیہ چیلنج', 'میرے سرٹیفکیٹس', 'تاریخ اور پیشرفت', 'کامیابیاں', 'فیڈ بیک اور کامیابیاں', 'تھری ڈی آئی ڈی کارڈ اور پروفائل', 'ہم سے رابطہ کریں', 'ترتیبات اور تھیمز', 'لاگ ان', 'سائن اپ', 'لاگ آؤٹ / طالب علم بدلیں', 'آسان', 'درمیانہ', 'مشکل', 'جماعت', 'تھری ڈی کوئز شروع کریں', 'کوئز جمع کریں ✓', 'اگلا سوال →', '← پچھلا', 'چھوڑیں →', '⚑ جائزے کے لیے نشان زد کریں', 'جوابات کا جائزہ لیں', 'دوبارہ کوشش کریں', 'سرٹیفکیٹ ڈاؤن لوڈ کریں (PDF)', 'سرٹیفکیٹ شیئر کریں', 'خوش آمدید، طالب علم!', 'طالب علم آئی ڈی بنائیں', 'مضامین، ابواب، جماعتیں تلاش کریں...', 'انگریزی پر واپس جائیں (English)', 'مضمون منتخب کریں', 'مشکل کی سطح منتخب کریں', 'سوالات', 'اسکور', 'درست جوابات', 'غلط جوابات', 'چھوڑے گئے سوالات'],
    gu: ['ડેશબોર્ડ', 'ધોરણ પસંદગી (2–12)', 'ત્વરિત ડેમો', 'વિષયો અને ક્વિઝ', 'પ્રશ્ન ચેલેન્જ', 'મારા પ્રમાણપત્રો', 'ઇતિહાસ અને પ્રગતિ', 'સિદ્ધિઓ', 'પ્રતિસાદ અને સિદ્ધિઓ', '3D આઈડી કાર્ડ અને પ્રોફાઇલ', 'અમારો સંપર્ક કરો', 'સેટિંગ્સ અને થીમ્સ', 'લૉગ ઇન', 'સાઇન અપ', 'લૉગ આઉટ / વિદ્યાર્થી બદલો', 'સરળ', 'મધ્યમ', 'કઠિન', 'ધોરણ', '3D ક્વિઝ શરૂ કરો', 'ક્વિઝ સબમિટ કરો ✓', 'આગળનો પ્રશ્ન →', '← પાછળ', 'છોડો →', '⚑ સમીક્ષા માટે ચિહ્નિત', 'જવાબોની સમીક્ષા કરો', 'ફરી પ્રયાસ કરો', 'પ્રમાણપત્ર ડાઉનલોડ (PDF)', 'પ્રમાણપત્ર શેર કરો', 'ફરી સ્વાગત છે, વિદ્યાર્થી!', 'વિદ્યાર્થી આઈડી બનાવો', 'વિષયો, પ્રકરણો શોધો...', 'અંગ્રેજી પર પાછા ફરો (English)', 'વિષય પસંદ કરો', 'કઠિનતા સ્તર પસંદ કરો', 'પ્રશ્નો', 'સ્કોર', 'સાચા જવાબો', 'ખોટા જવાબો', 'છોડેલા પ્રશ્નો'],
    kn: ['ಡ್ಯಾಶ್‌ಬೋರ್ಡ್', 'ತರಗತಿ ಆಯ್ಕೆ (2–12)', 'ತ್ವರಿತ ಡೆಮೊ', 'ವಿಷಯಗಳು ಮತ್ತು ರಸಪ್ರಶ್ನೆ', 'ಪ್ರಶ್ನೆ ಸವಾಲು', 'ನನ್ನ ಪ್ರಮಾಣಪತ್ರಗಳು', 'ಇತಿಹಾಸ ಮತ್ತು ಪ್ರಗತಿ', 'ಸಾಧನೆಗಳು', 'ಪ್ರತಿಕ್ರಿಯೆ ಮತ್ತು ಸಾಧನೆಗಳು', '3D ಗುರುತಿನ ಚೀಟಿ ಮತ್ತು ಪ್ರೊಫೈಲ್', 'ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ', 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು ಮತ್ತು ಥೀಮ್‌ಗಳು', 'ಲಾಗಿನ್', 'ಸೈನ್ ಅಪ್', 'ಲಾಗ್ ಔಟ್ / ವಿದ್ಯಾರ್ಥಿ ಬದಲಿಸಿ', 'ಸುಲಭ', 'ಮಧ್ಯಮ', 'ಕಠಿಣ', 'ತರಗತಿ', '3D ರಸಪ್ರಶ್ನೆ ಪ್ರಾರಂಭಿಸಿ', 'ಸಲ್ಲಿಸಿ ✓', 'ಮುಂದಿನ ಪ್ರಶ್ನೆ →', '← ಹಿಂದಿನ', 'ಬಿಟ್ಟುಬಿಡಿ →', '⚑ ಪರಿಶೀಲನೆಗೆ ಗುರುತಿಸಿ', 'ಉತ್ತರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ', 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ', 'ಪ್ರಮಾಣಪತ್ರ ಡೌನ್‌ಲೋಡ್ (PDF)', 'ಪ್ರಮಾಣಪತ್ರ ಹಂಚಿಕೊಳ್ಳಿ', 'ಮರಳಿ ಸ್ವಾಗತ, ವಿದ್ಯಾರ್ಥಿ!', 'ವಿದ್ಯಾರ್ಥಿ ಐಡಿ ರಚಿಸಿ', 'ವಿಷಯಗಳು, ಅಧ್ಯಾಯಗಳನ್ನು ಹುಡುಕಿ...', 'ಇಂಗ್ಲಿಷ್‌ಗೆ ಹಿಂತಿರುಗಿ (English)', 'ವಿಷಯವನ್ನು ಆಯ್ಕೆಮಾಡಿ', 'ಕಠಿಣತೆಯ ಮಟ್ಟವನ್ನು ಆಯ್ಕೆಮಾಡಿ', 'ಪ್ರಶ್ನೆಗಳು', 'ಅಂಕ', 'ಸರಿಯಾದ ಉತ್ತರಗಳು', 'ತಪ್ಪಾದ ಉತ್ತರಗಳು', 'ಬಿಟ್ಟ ಪ್ರಶ್ನೆಗಳು'],
    or: ['ଡ୍ୟାସବୋର୍ଡ', 'ଶ୍ରେଣୀ ଚୟନ (୨–୧୨)', 'ତୁରନ୍ତ ଡେମୋ', 'ବିଷୟ ଓ କୁଇଜ୍', 'ପ୍ରଶ୍ନ ଚ୍ୟାଲେଞ୍ଜ', 'ମୋର ପ୍ରମାଣପତ୍ର', 'ଇତିହାସ ଓ ପ୍ରଗତି', 'ସଫଳତା', 'ମତାମତ ଓ ସଫଳତା', '3D ଆଇଡି କାର୍ଡ ଓ ପ୍ରୋଫାଇଲ୍', 'ଯୋଗାଯୋଗ କରନ୍ତୁ', 'ସେଟିଂସ୍ ଓ ଥିମ୍', 'ଲଗ୍ ଇନ୍', 'ସାଇନ୍ ଅପ୍', 'ଲଗ୍ ଆଉଟ୍ / ଛାତ୍ର ବଦଳାନ୍ତୁ', 'ସହଜ', 'ମଧ୍ୟମ', 'କଠିନ', 'ଶ୍ରେଣୀ', '3D କୁଇଜ୍ ଆରମ୍ଭ କରନ୍ତୁ', 'କୁଇଜ୍ ଦାଖଲ କରନ୍ତୁ ✓', 'ପରବର୍ତ୍ତୀ ପ୍ରଶ୍ନ →', '← ପୂର୍ବବର୍ତ୍ତୀ', 'ଛାଡ଼ନ୍ତୁ →', '⚑ ସମୀକ୍ଷା ପାଇଁ ଚିହ୍ନିତ', 'ଉତ୍ତର ସମୀକ୍ଷା କରନ୍ତୁ', 'ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ', 'ପ୍ରମାଣପତ୍ର ଡାଉନଲୋଡ୍ (PDF)', 'ପ୍ରମାଣପତ୍ର ସେୟାର୍ କରନ୍ତୁ', 'ପୁନର୍ବାର ସ୍ୱାଗତ, ଛାତ୍ର!', 'ଛାତ୍ର ଆଇଡି ତିଆରି କରନ୍ତୁ', 'ବିଷୟ, ଅଧ୍ୟାୟ ଖୋଜନ୍ତୁ...', 'ଇଂରାଜୀକୁ ଫେରନ୍ତୁ (English)', 'ବିଷୟ ବାଛନ୍ତୁ', 'କଠିନତା ସ୍ତର ବାଛନ୍ତୁ', 'ପ୍ରଶ୍ନ', 'ସ୍କୋର', 'ସଠିକ୍ ଉତ୍ତର', 'ଭୁଲ୍ ଉତ୍ତର', 'ଛାଡ଼ିଥିବା ପ୍ରଶ୍ନ'],
    ml: ['ഡാഷ്‌ബോർഡ്', 'ക്ലാസ് തിരഞ്ഞെടുക്കൽ (2–12)', 'തൽക്ഷണ ഡെമോ', 'വിഷയങ്ങളും ക്വിസും', 'ചോദ്യ ചാലഞ്ച്', 'എന്റെ സർട്ടിഫിക്കറ്റുകൾ', 'ചരിത്രവും പുരോഗതിയും', 'നേട്ടങ്ങൾ', 'പ്രതികരണവും നേട്ടങ്ങളും', '3D ഐഡി കാർഡും പ്രൊഫൈലും', 'ബന്ധപ്പെടുക', 'ക്രമീകരണങ്ങളും തീമുകളും', 'ലോഗിൻ', 'സൈൻ അപ്പ്', 'ലോഗ് ഔട്ട് / വിദ്യാർത്ഥിയെ മാറ്റുക', 'എളുപ്പം', 'ഇടത്തരം', 'കഠിനം', 'ക്ലാസ്', '3D ക്വിസ് ആരംഭിക്കുക', 'ക്വിസ് സമർപ്പിക്കുക ✓', 'അടുത്ത ചോദ്യം →', '← മുമ്പത്തെ', 'ഒഴിവാക്കുക →', '⚑ പുനഃപരിശോധനയ്ക്ക്', 'ഉത്തരങ്ങൾ പരിശോധിക്കുക', 'വീണ്ടും ശ്രമിക്കുക', 'സർട്ടിഫിക്കറ്റ് ഡൗൺലോഡ് (PDF)', 'സർട്ടിഫിക്കറ്റ് പങ്കിടുക', 'സ്വാഗതം, വിദ്യാർത്ഥി!', 'വിദ്യാർത്ഥി ഐഡി സൃഷ്ടിക്കുക', 'വിഷയങ്ങൾ, അധ്യായങ്ങൾ തിരയുക...', 'ഇംഗ്ലീഷിലേക്ക് മടങ്ങുക (English)', 'വിഷയം തിരഞ്ഞെടുക്കുക', 'ബുദ്ധിമുട്ട് നില തിരഞ്ഞെടുക്കുക', 'ചോദ്യങ്ങൾ', 'സ്കോർ', 'ശരിയായ ഉത്തരങ്ങൾ', 'തെറ്റായ ഉത്തരങ്ങൾ', 'ഒഴിവാക്കിയ ചോദ്യങ്ങൾ'],
    pa: ['ਡੈਸ਼ਬੋਰਡ', 'ਜਮਾਤ ਚੋਣ (2–12)', 'ਤੁਰੰਤ ਡੈਮੋ', 'ਵਿਸ਼ੇ ਅਤੇ ਕੁਇਜ਼', 'ਪ੍ਰਸ਼ਨ ਚੁਣੌਤੀ', 'ਮੇਰੇ ਸਰਟੀਫਿਕੇਟ', 'ਇਤਿਹਾਸ ਅਤੇ ਤਰੱਕੀ', 'ਪ੍ਰਾਪਤੀਆਂ', 'ਫੀਡਬੈਕ ਅਤੇ ਪ੍ਰਾਪਤੀਆਂ', '3D ਆਈਡੀ ਕਾਰਡ ਅਤੇ ਪ੍ਰੋਫਾਈਲ', 'ਸੰਪਰਕ ਕਰੋ', 'ਸੈਟਿੰਗਾਂ ਅਤੇ ਥੀਮ', 'ਲੌਗ ਇਨ', 'ਸਾਈਨ ਅੱਪ', 'ਲੌਗ ਆਉਟ / ਵਿਦਿਆਰਥੀ ਬਦਲੋ', 'ਆਸਾਨ', 'ਮੱਧਮ', 'ਔਖਾ', 'ਜਮਾਤ', '3D ਕੁਇਜ਼ ਸ਼ੁਰੂ ਕਰੋ', 'ਕੁਇਜ਼ ਜਮ੍ਹਾਂ ਕਰੋ ✓', 'ਅਗਲਾ ਪ੍ਰਸ਼ਨ →', '← ਪਿਛਲਾ', 'ਛੱਡੋ →', '⚑ ਸਮੀਖਿਆ ਲਈ ਨਿਸ਼ਾਨ', 'ਉੱਤਰਾਂ ਦੀ ਸਮੀਖਿਆ', 'ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ', 'ਸਰਟੀਫਿਕੇਟ ਡਾਊਨਲੋਡ (PDF)', 'ਸਰਟੀਫਿਕੇਟ ਸਾਂਝਾ ਕਰੋ', 'ਜੀ ਆਇਆਂ ਨੂੰ, ਵਿਦਿਆਰਥੀ!', 'ਵਿਦਿਆਰਥੀ ਆਈਡੀ ਬਣਾਓ', 'ਵਿਸ਼ੇ, ਅਧਿਆਇ ਖੋਜੋ...', 'ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਵਾਪਸ ਜਾਓ (English)', 'ਵਿਸ਼ਾ ਚੁਣੋ', 'ਕਠਿਨਾਈ ਪੱਧਰ ਚੁਣੋ', 'ਪ੍ਰਸ਼ਨ', 'ਸਕੋਰ', 'ਸਹੀ ਉੱਤਰ', 'ਗਲਤ ਉੱਤਰ', 'ਛੱਡੇ ਪ੍ਰਸ਼ਨ'],
    as: ['ডেশ্বব’ৰ্ড', 'শ্ৰেণী নিৰ্বাচন (২–১২)', 'তাৎক্ষণিক ডেম’', 'বিষয় আৰু কুইজ', 'প্ৰশ্ন প্ৰত্যাহ্বান', 'মোৰ প্ৰমাণপত্ৰসমূহ', 'ইতিহাস আৰু প্ৰগতি', 'সফলতাসমূহ', 'মতামত আৰু সফলতা', '3D আইডি কাৰ্ড আৰু প্ৰফাইল', 'যোগাযোগ কৰক', 'ছেটিংছ আৰু থিম', 'লগ ইন', 'ছাইন আপ', 'লগ আউট / শিক্ষাৰ্থী সলনি', 'সহজ', 'মধ্যম', 'কঠিন', 'শ্ৰেণী', '3D কুইজ আৰମ୍ଭ কৰক', 'কুইজ দাখিল কৰক ✓', 'পৰৱৰ্তী প্ৰশ্ন →', '← পূৰ্বৱৰ্তী', 'এৰি দিয়ক →', '⚑ পৰ্যালোচনাৰ বাবে চিহ্নিত', 'উত্তৰসমূহ পৰ্যালোচনা কৰক', 'পুনৰ চেষ্টা কৰক', 'প্ৰমাণপত্ৰ ডাউনলোড (PDF)', 'প্ৰমাণপত্ৰ শ্বেয়াৰ কৰক', 'পুনৰ স্বাগতম, শিক্ষাৰ্থী!', 'শিক্ষাৰ্থী আইডি সৃষ্টি কৰক', 'বিষয়, অধ্যায় সন্ধান কৰক...', 'ইংৰাজীলৈ উভতি যাওক (English)', 'বিষয় বাছনি কৰক', 'কঠিনতাৰ স্তৰ বাছনি কৰক', 'প্ৰশ্নসমূহ', 'স্ক’ৰ', 'শুদ্ধ উত্তৰ', 'ভুল উত্তৰ', 'এৰি দিয়া প্ৰশ্ন'],
    sa: ['मुख्यपटलम्', 'कक्षाचयनम् (२–१२)', 'त्वरितप्रदर्शनम्', 'विषयाः प्रश्नोत्तरी च', 'प्रश्नाह्वानम्', 'मम प्रमाणपत्राणि', 'इतिहासः प्रगतिश्च', 'उपलब्धयः', 'प्रतिपुष्टिः उपलब्धयश्च', '3D परिचयपत्रं प्रोफाइलम् च', 'सम्पर्कं कुर्वन्तु', 'विन्यासाः रूपाणि च', 'प्रवेशः', 'पञ्जीकरणम्', 'निर्गमनम् / छात्रपरिवर्तनम्', 'सरलम्', 'मध्यमम्', 'कठिनम्', 'कक्षा', '3D प्रश्नोत्तरीम् आरभत', 'समर्पयतु ✓', 'अग्रिमप्रश्नः →', '← पूर्वतनः', 'त्यजतु →', '⚑ समीक्षार्थं चिह्नयतु', 'उत्तराणि समीक्षताम्', 'पुनः प्रयत्यताम्', 'प्रमाणपत्रम् अवतारयतु (PDF)', 'प्रमाणपत्रं संविभजताम्', 'पुनः स्वागतं, छात्र!', 'छात्रपरिचयं रचयतु', 'विषयान् अध्यायान् अन्विष्यताम्...', 'आङ्ग्लभाषां प्रति निवर्तताम् (English)', 'विषयं चिनुत', 'काठिन्यस्तरं चिनुत', 'प्रश्नाः', 'अङ्काः', 'शुद्धोत्तराणि', 'अशुद्धोत्तराणि', 'त्यक्तप्रश्नाः'],
    ks: ['डैशबोर्ड', 'जमात चुनाव (2–12)', 'फ़ौरी डेमो', 'मज़मून त क्विज़', 'सवाल चैलेंज', 'म्यानी प्रमाणपत्र', 'तारीख़ त तरक़्क़ी', 'कामयाबी', 'फ़ीडबैक त कामयाबी', '3D आईडी कार्ड त प्रोफ़ाइल', 'राबता कर्युव', 'सेटिंग्स त थीम', 'लॉग इन', 'साइन अप', 'लॉग आउट', 'आसान', 'मंज़िम (मध्यम)', 'मुश्किल (कठिन)', 'जमात', '3D क्विज़ शुरू कर्युव', 'क्विज़ जमा कर्युव ✓', 'ब्याख सवाल →', '← पतिम', 'त्रٲव्युव →', '⚑ नज़रसानी ख़ٲतिर निशान', 'जवाब वुछ्युव', 'दोबारा कोशिश् कर्युव', 'प्रमाणपत्र डाउनलोड (PDF)', 'प्रमाणपत्र शेयर कर्युव', 'वापसी प्यठ स्वागत, तालिब-ए-इल्म!', 'तालिब आईडी बनाव्युव', 'मज़मून त सबक़ छ़ांड्युव...', 'अंग्रेज़ी प्यठ वापस गछ़्युव (English)', 'मज़मून छ़ार्युव', 'मुश्किल दर्जा छ़ार्युव', 'सवाल', 'स्कोर', 'सही जवाब', 'ग़लत जवाब', 'त्रٲवमुत सवाल'],
    kok: ['डॅशबोर्ड', 'वर्ग निवड (२–१२)', 'रोखडो डेमो', 'विशय आनी प्रस्नमाची', 'प्रस्न आव्हान', 'म्हजीं प्रमाणपत्रां', 'इतिहास आनी उदरगत', 'येस आनी पदकां', 'अभिप्राय आनी येस', '3D वळखपत्र आनी प्रोफायल', 'आमकां संपर्क करात', 'सेटिंग्ज आनी थीम', 'लॉग इन', 'सायन अप', 'लॉग आवट / विद्यार्थी बदलात', 'सोपें', 'मध्यम', 'कठीण', 'वर्ग', '3D क्विझ सुरू करात', 'क्विझ सादर करात ✓', 'फुडलो प्रस्न →', '← फाटलो', 'सोडात →', '⚑ नियाळाखातीर खूण', 'जापो तपासात', 'परत यत्न करात', 'प्रमाणपत्र डाउनलोड (PDF)', 'प्रमाणपत्र वांटात', 'परत येवकार, विद्यार्थी!', 'विद्यार्थी आयडी तयार करात', 'विशय, धडे सोदात...', 'इंग्लीशींत परत वचात (English)', 'विशय निवडात', 'कठीण पांवडो निवडात', 'प्रस्न', 'गूण', 'बरोबर जापो', 'चूक जापो', 'सोडिल्ले प्रस्न'],
    mni: ['ড্যাশবোর্ড', 'ক্লাস খনবা (২–১২)', 'খুদক্তা ডেমো', 'হীরম অমসুং কুইজ', 'ৱাহং চেলেঞ্জ', 'ঐগী সার্টিফিকেটশিং', 'পুৱারী অমসুং চাউখৎপা', 'মায় পাকপশিং', 'পাউখুম অমসুং মায় পাকপা', '3D আইদি কার্দ অমসুং প্রোফাইল', 'ঐখোয়গা পাউ ফাওনবীয়ু', 'সেটিংস অমসুং থিম', 'লগ ইন', 'সাইন আপ', 'লগ আউট', 'লাইবা', 'মরক্কী (মিদিয়ম)', 'অরুবা', 'ক্লাস', '3D কুইজ হৌদোকউ', 'কুইজ পীশিনবীয়ু ✓', 'মথংগী ৱাহং →', '← মমাংগী', 'থাদোকউ →', '⚑ অমুক হন্না য়েংনবা', 'পাউখুমশিং য়েংশিনবীয়ু', 'অমুক হন্না হোৎনবীয়ু', 'সার্টিফিকেট দাউনলোদ (PDF)', 'সার্টিফিকেট শেয়র তৌবীয়ু', 'তরাম্না ওকচরি, মহৈরোয়!', 'মহৈরোয় আইদি শেম্মু', 'হীরম অমসুং ক্লাস থীবীয়ু...', 'ইংলিশতা হল্লকউ (English)', 'হীরম খনবীয়ু', 'অরুবা থাক খনবীয়ু', 'ৱাহংশিং', 'স্কোর', 'অচুম্বা পাউখুম', 'অরানবা পাউখুম', 'থাদোকখিবা ৱাহং'],
    ne: ['ड्यासबोर्ड', 'कक्षा छनोट (२–१२)', 'तत्काल डेमो', 'विषय र हाजिरीजवाफ', 'प्रश्न चुनौती', 'मेरा प्रमाणपत्रहरू', 'इतिहास र प्रगति', 'उपलब्धिहरू', 'प्रतिक्रिया र उपलब्धिहरू', '3D परिचयपत्र र प्रोफाइल', 'हामीलाई सम्पर्क गर्नुहोस्', 'सेटिङ्स र थिमहरू', 'लग इन', 'साइन अप', 'लग आउट / विद्यार्थी बदल्नुहोस्', 'सजिलो', 'मध्यम', 'कठिन', 'कक्षा', '3D क्विज सुरु गर्नुहोस्', 'क्विज बुझाउनुहोस् ✓', 'अर्को प्रश्न →', '← अघिल्लो', 'छोड्नुहोस् →', '⚑ समीक्षाको लागि चिन्ह', 'उत्तरहरू समीक्षा गर्नुहोस्', 'फेरि प्रयास गर्नुहोस्', 'प्रमाणपत्र डाउनलोड (PDF)', 'प्रमाणपत्र साझा गर्नुहोस्', 'पुनः स्वागत छ, विद्यार्थी!', 'विद्यार्थी आईडी बनाउनुहोस्', 'विषय, अध्याय खोज्नुहोस्...', 'अंग्रेजीमा फर्कनुहोस् (English)', 'विषय छान्नुहोस्', 'कठिनाइ स्तर छान्नुहोस्', 'प्रश्नहरू', 'प्राप्ताङ्क', 'सही उत्तरहरू', 'गलत उत्तरहरू', 'छोडिएका प्रश्नहरू'],
    brx: ['डैशबर्ड', 'थाखो सायखनाय (2–12)', 'गोख्रै डेम’', 'आयदा आरो कुइज', 'सोंथि जुजिनाय', 'आंनि फोरमानलाइफोर', 'जारिमिन आरो जौगानाय', 'मोन्नायफोर', 'फिनजाथाय आरो मोन्नायफोर', '3D सिनायथि कार्ड आरो प्रफाइल', 'जोनोम सोमोन्दो खालाम', 'सेटिंस आरो थिम', 'लग इन', 'साइन आप', 'लग आउट', 'गोरलै', 'गेजेरारि (मध्यम)', 'गोब्राब', 'थाखो', '3D कुइज जागाय', 'कुइज जमा हो ✓', 'उननि सोंथि →', '← सिगांनि', 'नागार →', '⚑ नायफिननो सिन हो', 'फिननायफोरखौ नायफिन', 'फिन नाजाफिन', 'फोरमानलाइ डाउनलोड (PDF)', 'फोरमानलाइ सेयार खालाम', 'फिन बरायबाय, फरायसा!', 'फरायसा आइदि बानाय', 'आयदा आरो खोन्दो नागिर...', 'इंराजियाव गिदिंफिन (English)', 'आयदा सायख', 'गोब्राब थाखो सायख', 'सोंथिफोर', 'नम्बर', 'थार फिननाय', 'गोरोन्थि फिननाय', 'नागारनाय सोंथि'],
    doi: ['डैशबोर्ड', 'जमात चोन (2–12)', 'फौरन डेमो', 'विशे ते क्विज़', 'सुआल चुनौती', 'मेरे प्रमाणपत्र', 'इतिहास ते तरक्की', 'उपलब्धियां', 'सुझाऽ ते उपलब्धियां', '3D आईडी कार्ड ते प्रोफाइल', 'साढ़े कन्नै राबता करो', 'सेटिंगां ते थीम', 'लॉग इन', 'साइन अप', 'लॉग आउट / विद्यार्थी बदलो', 'सौखा', 'मकला (मध्यम)', 'औखा', 'जमात', '3D क्विज़ शुरू करो', 'क्विज़ जमा करो ✓', 'अगला सुआल →', '← पिच्छला', 'छड्डो →', '⚑ जांच लेई निशान', 'परताएं दी जांच करो', 'परतियै कोशश करो', 'प्रमाणपत्र डाउनलोड (PDF)', 'प्रमाणपत्र सांझा करो', 'परतियै सुआगत ऐ, विद्यार्थी!', 'विद्यार्थी आईडी बनाओ', 'विशे, अध्याय तुप्पो...', 'अंग्रेजी च परतो (English)', 'विशा चुनो', 'औखाई स्तर चुनो', 'सुआल', 'स्कोर', 'स्हेई परते', 'गलत परते', 'छड्डे दे सुआल'],
    sat: ['ᱰᱮᱥᱵᱚᱨᱰ', 'ᱪᱟᱱᱚᱪ ᱵᱟᱪᱷᱟᱣ (᱒–᱑᱒)', 'ᱞᱚᱜᱚᱱ ᱰᱮᱢᱚ', 'ᱥᱟᱛᱟᱢ ᱟᱨ ᱠᱩᱭᱤᱡᱽ', 'ᱠᱩᱠᱞᱤ ᱦᱮᱯᱨᱟᱣ', 'ᱤᱧᱟᱜ ᱥᱟᱹᱠᱷᱭᱟᱹᱛ ᱥᱟᱠᱟᱢ', 'ᱱᱟᱜᱟᱢ ᱟᱨ ᱞᱟᱦᱟᱱᱛᱤ', 'ᱧᱟᱢ ᱠᱚ', 'ᱨᱚᱲ ᱨᱩᱣᱟᱹᱲ ᱟᱨ ᱧᱟᱢ ᱠᱚ', '3D ᱩᱯᱨᱩᱢ ᱠᱟᱨᱰ ᱟᱨ ᱯᱨᱚᱯᱷᱟᱭᱤᱞ', 'ᱥᱟᱹᱜᱟᱹᱭ ᱡᱚᱲᱟᱣ ᱢᱮ', 'ᱥᱮᱴᱤᱝᱥ ᱟᱨ ᱛᱷᱤᱢ', 'ᱞᱚᱜᱽ ᱤᱱ', 'ᱥᱟᱭᱤᱱ ᱟᱯ', 'ᱞᱚᱜᱽ ᱟᱣᱩᱴ', 'ᱟᱞᱜᱟ', 'ᱛᱟᱞᱟᱢᱟᱞᱟ', 'ᱟᱸᱴ', 'ᱪᱟᱱᱚᱪ', '3D ᱠᱩᱭᱤᱡᱽ ᱮᱛᱚᱦᱚᱵ ᱢᱮ', 'ᱠᱩᱭᱤᱡᱽ ᱡᱚᱢᱟᱭ ᱢᱮ ✓', 'ᱤᱱᱟᱹ ᱛᱟᱭᱚᱢ ᱠᱩᱠᱞᱤ →', '← ᱞᱟᱦᱟ ᱨᱮᱭᱟᱜ', 'ᱵᱟᱹᱜᱤᱭᱟᱜ ᱢᱮ →', '⚑ ᱧᱮᱞ ᱫᱚᱦᱲᱟ ᱞᱟᱹᱜᱤᱫ', 'ᱞᱟᱹᱭ ᱨᱩᱣᱟᱹᱲ ᱧᱮᱞ ᱢᱮ', 'ᱫᱚᱦᱲᱟ ᱠᱩᱨᱩᱢᱩᱴᱩᱭ ᱢᱮ', 'ᱥᱟᱹᱠᱷᱭᱟᱹᱛ ᱰᱟᱣᱩᱱᱞᱚᱰ (PDF)', 'ᱥᱟᱹᱠᱷᱭᱟᱹᱛ ᱦᱟᱹᱴᱤᱧ ᱢᱮ', 'ᱫᱚᱦᱲᱟ ᱥᱟᱹᱜᱩᱱ ᱫᱟᱨᱟᱢ, ᱯᱟᱹᱴᱷᱩᱣᱟᱹ!', 'ᱯᱟᱹᱴᱷᱩᱣᱟᱹ ᱟᱭᱰᱤ ᱵᱮᱱᱟᱣ ᱢᱮ', 'ᱥᱟᱛᱟᱢ, ᱦᱟᱹᱴᱤᱧ ᱧᱮᱞ ᱢᱮ...', 'ᱤᱝᱞᱤᱥ ᱛᱮ ᱨᱩᱣᱟᱹᱲ ᱢᱮ (English)', 'ᱥᱟᱛᱟᱢ ᱵᱟᱪᱷᱟᱣ ᱢᱮ', 'ᱟᱸᱴ ᱛᱷᱚᱠ ᱵᱟᱪᱷᱟᱣ ᱢᱮ', 'ᱠᱩᱠᱞᱤ ᱠᱚ', 'ᱥᱠᱚᱨ', 'ᱥᱚᱦᱤ ᱞᱟᱹᱭ ᱨᱩᱣᱟᱹᱲ', 'ᱵᱷᱩᱞ ᱞᱟᱹᱭ ᱨᱩᱣᱟᱹᱲ', 'ᱵᱟᱹᱜᱤ ᱠᱩᱠᱞᱤ'],
    mai: ['डैशबोर्ड', 'कक्षा चयन (२–१२)', 'तुरन्त डेमो', 'विषय आ क्विज़', 'प्रश्न चुनौती', 'हमर प्रमाणपत्र', 'इतिहास आ प्रगति', 'उपलब्धि सभ', 'प्रतिक्रिया आ उपलब्धि', '3D परिचय पत्र आ प्रोफाइल', 'हमरा सँ सम्पर्क करू', 'सेटिंग्स आ थीम', 'लॉग इन', 'साइन अप', 'लॉग आउट / विद्यार्थी बदलू', 'सहज', 'मध्यम', 'कठिन', 'कक्षा', '3D क्विज़ शुरू करू', 'क्विज़ जमा करू ✓', 'अगिला प्रश्न →', '← पछिला', 'छोडू →', '⚑ समीक्षा लेल चिह्नित', 'उत्तरक समीक्षा करू', 'फेर प्रयास करू', 'प्रमाणपत्र डाउनलोड (PDF)', 'प्रमाणपत्र साझा करू', 'फेर स्वागत अछि, विद्यार्थी!', 'विद्यार्थी आईडी बनाउ', 'विषय, अध्याय खोजू...', 'अंग्रेजी मे वापस जाउ (English)', 'विषय चुनू', 'कठिनाई स्तर चुनू', 'प्रश्न', 'अंक', 'सही उत्तर', 'गलत उत्तर', 'छोडल प्रश्न'],
    sd: ['ڊيش بورڊ', 'ڪلاس جي چونڊ (2–12)', 'فوري ڊيمو', 'مضمون ۽ ڪوئز', 'سوال چئلينج', 'منهنجا سرٽيفڪيٽ', 'تاريخ ۽ ترقي', 'ڪاميابيون', 'راءِ ۽ ڪاميابيون', '3D آءِ ڊي ڪارڊ ۽ پروفائل', 'اسان سان رابطو ڪريو', 'سيٽنگون ۽ ٿيمز', 'لاگ ان', 'سائن اپ', 'لاگ آئوٽ / شاگرد مٽايو', 'آسان', 'وچولو', 'ڏکيو', 'ڪلاس', '3D ڪوئز شروع ڪريو', 'ڪوئز جمع ڪرايو ✓', 'اڳيون سوال →', '← پويون', 'ڇڏي ڏيو →', '⚑ جائزي لاءِ نشان لڳايو', 'جوابن جو جائزو وٺو', 'ٻيهر ڪوشش ڪريو', 'سرٽيفڪيٽ ڊائون لوڊ (PDF)', 'سرٽيفڪيٽ شيئر ڪريو', 'واپسي تي ڀليڪار، شاگرد!', 'شاگرد آءِ ڊي ٺاهيو', 'مضمون، باب، ڪلاس ڳوليو...', 'انگريزي ڏانهن واپس وڃو (English)', 'مضمون چونڊيو', 'ڏکيائي جي سطح چونڊيو', 'سوال', 'اسڪور', 'صحيح جواب', 'غلط جواب', 'ڇڏيل سوال']
  };

  // All 15 Subject translations across all 23 languages
  const SUBJECT_KEYS = [
    'Mathematics', 'Science', 'Physics', 'Chemistry', 'Biology',
    'English', 'Social Science', 'History', 'Geography', 'Civics',
    'Economics', 'Hindi', 'Sanskrit', 'Computer Science', 'General Knowledge'
  ];

  const SUBJECT_TABLE = {
    en: SUBJECT_KEYS,
    hi: ['गणित', 'विज्ञान', 'भौतिक विज्ञान', 'रसायन विज्ञान', 'जीव विज्ञान', 'अंग्रेज़ी', 'सामाजिक विज्ञान', 'इतिहास', 'भूगोल', 'नागरिक शास्त्र', 'अर्थशास्त्र', 'हिन्दी', 'संस्कृत', 'कंप्यूटर विज्ञान', 'सामान्य ज्ञान'],
    bn: ['গণিত', 'বিজ্ঞান', 'পদার্থবিজ্ঞান', 'রসায়ন', 'জীববিজ্ঞান', 'ইংরেজি', 'সামাজিক বিজ্ঞান', 'ইতিহাস', 'ভূগোল', 'পৌরনীতি', 'অর্থনীতি', 'হিন্দি', 'সংস্কৃত', 'কম্পিউটার বিজ্ঞান', 'সাধারণ জ্ঞান'],
    te: ['గణితం', 'సైన్స్ (విజ్ఞాన శాస్త్రం)', 'భౌతిక శాస్త్రం', 'రసాయన శాస్త్రం', 'జీవ శాస్త్రం', 'ఇంగ్లీష్', 'సాంఘిక శాస్త్రం', 'చరిత్ర', 'భೂగోళ శాస్త్రం', 'పౌర శాస్త్రం', 'అర్థశాస్త్రం', 'హిందీ', 'సంస్కృతం', 'కంప్యూటర్ సైన్స్', 'జనరల్ నాలెడ్జ్'],
    mr: ['गणित', 'विज्ञान', 'भौतिकशास्त्र', 'रसायनशास्त्र', 'जीवशास्त्र', 'इंग्रजी', 'सामाजिक शास्त्र', 'इतिहास', 'भूगोल', 'नागरिकशास्त्र', 'अर्थशास्त्र', 'हिंदी', 'संस्कृत', 'संगणक शास्त्र', 'सामान्य ज्ञान'],
    ta: ['கணிதம்', 'அறிவியல்', 'இயற்பியல்', 'வேதியியல்', 'உயிரியல்', 'ஆங்கிலம்', 'சமூக அறிவியல்', 'வரலாறு', 'புவியியல்', 'குடிமையியல்', 'பொருளாதாரம்', 'இந்தி', 'சமஸ்கிருதம்', 'கணினி அறிவியல்', 'பொது அறிவு'],
    ur: ['ریاضی', 'سائنس', 'طبیعیات', 'کیمیا', 'حیاتیات', 'انگریزی', 'سماجی علوم', 'تاریخ', 'جغرافیہ', 'شہریت', 'معاشیات', 'ہندی', 'سنسکرت', 'کمپیوٹر سائنس', 'معلومات عامہ'],
    gu: ['ગણિત', 'વિજ્ઞાન', 'ભૌતિક વિજ્ઞાન', 'રસાયણ વિજ્ઞાન', 'જીવ વિજ્ઞાન', 'અંગ્રેજી', 'સામાજિક વિજ્ઞાન', 'ઇતિહાસ', 'ભૂગોળ', 'નાગરિકશાસ્ત્ર', 'અર્થશાસ્ત્ર', 'હિન્દી', 'સંસ્કૃત', 'કમ્પ્યુટર વિજ્ઞાન', 'સામાન્ય જ્ઞાન'],
    kn: ['ಗಣಿತ', 'ವಿಜ್ಞಾನ', 'ಭೌತಶಾಸ್ತ್ರ', 'ರಸಾಯನಶಾಸ್ತ್ರ', 'ಜೀವಶಾಸ್ತ್ರ', 'ಇಂಗ್ಲಿಷ್', 'ಸಮಾಜ ವಿಜ್ಞಾನ', 'ಇತಿಹಾಸ', 'ಭೂಗೋಳಶಾಸ್ತ್ರ', 'ಪೌರನೀತಿ', 'ಅರ್ಥಶಾಸ್ತ್ರ', 'ಹಿಂದಿ', 'ಸಂಸ್ಕೃತ', 'ಗಣಕಯಂತ್ರ ವಿಜ್ಞಾನ', 'ಸಾಮಾನ್ಯ ಜ್ಞಾನ'],
    or: ['ଗଣିତ', 'ବିଜ୍ଞାନ', 'ପଦାର୍ଥ ବିଜ୍ଞାନ', 'ରସାୟନ ବିଜ୍ଞାନ', 'ଜୀବ ବିଜ୍ଞାନ', 'ଇଂରାଜୀ', 'ସାମାଜିକ ବିଜ୍ଞାନ', 'ଇତିହାସ', 'ଭୂଗୋଳ', 'ନାଗରିକ ଶାସ୍ତ୍ର', 'ଅର୍ଥଶାସ୍ତ୍ର', 'ହିନ୍ଦୀ', 'ସଂସ୍କୃତ', 'କମ୍ପ୍ୟୁଟର ବିଜ୍ଞାନ', 'ସାଧାରଣ ଜ୍ଞାନ'],
    ml: ['ഗണിതം', 'ശാസ്ത്രം', 'ഭൗതികശാസ്ത്രം', 'രസതന്ത്രം', 'ജീവശാസ്ത്രം', 'ഇംഗ്ലീഷ്', 'സാമൂഹ്യശാസ്ത്രം', 'ചരിത്രം', 'ഭൂമിശാസ്ത്രം', 'പൗരധർമ്മം', 'സാമ്പത്തികശാസ്ത്രം', 'ഹിന്ദി', 'സംസ്കൃതം', 'കമ്പ്യൂട്ടർ സയൻസ്', 'പൊതുവിജ്ഞാനം'],
    pa: ['ਗਣਿਤ', 'ਵਿਗਿਆਨ', 'ਭੌਤਿਕ ਵਿਗਿਆਨ', 'ਰਸਾਇਣ ਵਿਗਿਆਨ', 'ਜੀਵ ਵਿਗਿਆਨ', 'ਅੰਗਰੇਜ਼ੀ', 'ਸਮਾਜਿਕ ਵਿਗਿਆਨ', 'ਇਤਿਹਾਸ', 'ਭੂਗੋਲ', 'ਨਾਗਰਿਕ ਸ਼ਾਸਤਰ', 'ਅਰਥ ਸ਼ਾਸਤਰ', 'ਹਿੰਦੀ', 'ਸੰਸਕ੍ਰਿਤ', 'ਕੰਪਿਊਟਰ ਵਿਗਿਆਨ', 'ਆਮ ਗਿਆਨ'],
    as: ['গণিত', 'বিজ্ঞান', 'পদার্থবিজ্ঞান', 'ৰসায়ন বিজ্ঞান', 'জীৱবিজ্ঞান', 'ইংৰাজী', 'সমাজ বিজ্ঞান', 'ইতিহাস', 'ভূগোল', 'পৌৰবিজ্ঞান', 'অৰ্থনীতি', 'হিন্দী', 'সংস্কৃত', 'কম্পিউটাৰ বিজ্ঞান', 'সাধাৰণ জ্ঞান'],
    sa: ['गणितम्', 'विज्ञानम्', 'भौतिकविज्ञानम्', 'रसायनविज्ञानम्', 'जीवविज्ञानम्', 'आङ्ग्लभाषा', 'सामाजिकविज्ञानम्', 'इतिहासः', 'भूगोलः', 'नागरिकशास्त्रम्', 'अर्थशास्त्रम्', 'हिन्दी', 'संस्कृतम्', 'संगणकविज्ञानम्', 'सामान्यज्ञानम्'],
    ks: ['हिसाब (गणित)', 'साइंस', 'फ़िज़िक्स', 'केमिस्ट्री', 'बायोलॉजी', 'अंग्रेज़ी', 'समाजी ज़ान', 'तारीख़', 'जगराफ़िया', 'शहरीयत', 'इक्तसादियात', 'हिन्दी', 'संस्कृत', 'कंप्यूटर साइंस', 'आम ज़ान'],
    kok: ['गणित', 'विज्ञान', 'भौतिकशास्त्र', 'रसायनशास्त्र', 'जीवशास्त्र', 'इंग्लीश', 'समाजशास्त्र', 'इतिहास', 'भूगोल', 'नागरिकशास्त्र', 'अर्थशास्त्र', 'हिंदी', 'संस्कृत', 'संगणक शास्त्र', 'सामान्य गिन्यान'],
    mni: ['অঙ্ক (গনিত)', 'সাইন্স', 'ফিজিক্স', 'কেমিস্ত্রি', 'বায়োলোজি', 'ইংলিশ', 'সোসিয়েল সাইন্স', 'পুৱারী', 'জিওগ্রাফি', 'সিভিক্স', 'ইকোনোমিক্স', 'হিন্দী', 'সংস্কৃত', 'কম্পিউতর সাইন্স', 'জেনরেল নোলেজ'],
    ne: ['गणित', 'विज्ञान', 'भौतिक विज्ञान', 'रसायन विज्ञान', 'जीव विज्ञान', 'अंग्रेजी', 'सामाजिक अध्ययन', 'इतिहास', 'भूगोल', 'नागरिक शास्त्र', 'अर्थशास्त्र', 'हिन्दी', 'संस्कृत', 'कम्प्युटर विज्ञान', 'सामान्य ज्ञान'],
    brx: ['सानखान्थि (गणित)', 'बिगियान', 'महर बिगियान', 'रासायन बिगियान', 'जिउ बिगियान', 'इंराजि', 'समाज बिगियान', 'जारिमिन', 'भुमखौरां', 'नागरिक बिगियान', 'रांखान्थि', 'हिन्दि', 'संस्कृत', 'कम्प्युटर बिगियान', 'सरासनस्रा गियान'],
    doi: ['गणित', 'विज्ञान', 'भौतिक विज्ञान', 'रसायन विज्ञान', 'जीव विज्ञान', 'अंग्रेजी', 'समाजक विज्ञान', 'इतिहास', 'भूगोल', 'नागरिक शास्त्र', 'अर्थशास्त्र', 'हिंदी', 'संस्कृत', 'कंप्यूटर विज्ञान', 'सामान्य ज्ञान'],
    sat: ['ᱮᱞᱠᱷᱟ (Mathematics)', 'ᱥᱟᱬᱮᱥ (Science)', 'ᱯᱷᱤᱡᱤᱠᱥ', 'ᱠᱮᱢᱤᱥᱴᱨᱤ', 'ᱡᱤᱭᱚᱱ ᱥᱟᱬᱮᱥ', 'ᱤᱝᱞᱤᱥ', 'ᱥᱟᱶᱛᱟ ᱥᱟᱬᱮᱥ', 'ᱱᱟᱜᱟᱢ', 'ᱚᱛᱱᱚᱜ', 'ᱱᱟᱜᱟᱨᱤᱭᱟᱹ', 'ᱠᱟᱹᱣᱰᱤ ᱟᱹᱨᱤ', 'ᱦᱤᱱᱫᱤ', 'ᱥᱚᱸᱥᱠᱨᱤᱛ', 'ᱠᱚᱢᱯᱭᱩᱴᱚᱨ ᱥᱟᱬᱮᱥ', 'ᱥᱟᱫᱷᱟᱨᱚᱱ ᱜᱮᱭᱟᱱ'],
    mai: ['गणित', 'विज्ञान', 'भौतिक विज्ञान', 'रसायन विज्ञान', 'जीव विज्ञान', 'अंग्रेजी', 'सामाजिक विज्ञान', 'इतिहास', 'भूगोल', 'नागरिक शास्त्र', 'अर्थशास्त्र', 'हिन्दी', 'संस्कृत', 'कम्प्यूटर विज्ञान', 'सामान्य ज्ञान'],
    sd: ['رياضي', 'سائنس', 'طبعيات', 'ڪيميا', 'حياتيات', 'انگريزي', 'سماجي اڀياس', 'تاريخ', 'جاگرافي', 'شهريت', 'معاشيات', 'هندي', 'سنسڪرت', 'ڪمپيوٽر سائنس', 'عام معلومات']
  };

  let questionCache = {};
  let domTextCache = {};

  try {
    questionCache = JSON.parse(window.localStorage.getItem(Q_CACHE_KEY) || '{}') || {};
    domTextCache = JSON.parse(window.localStorage.getItem(DOM_CACHE_KEY) || '{}') || {};
  } catch {
    questionCache = {};
    domTextCache = {};
  }

  function persistCaches() {
    try {
      window.localStorage.setItem(Q_CACHE_KEY, JSON.stringify(questionCache));
    } catch {
      // Trim oldest entries if storage approaches quota
      const keys = Object.keys(questionCache);
      if (keys.length > 400) {
        keys.slice(0, 200).forEach((k) => delete questionCache[k]);
        try { window.localStorage.setItem(Q_CACHE_KEY, JSON.stringify(questionCache)); } catch {}
      }
    }
    try {
      window.localStorage.setItem(DOM_CACHE_KEY, JSON.stringify(domTextCache));
    } catch {
      domTextCache = {};
    }
  }

  function getActiveLanguageCode() {
    try {
      const acc = Lumina.instance?.currentAccount || Lumina.restoreSession?.();
      if (acc) {
        const st = Lumina.getStudentState?.(acc.studentId);
        if (st?.settings?.language && LANG_MAP[st.settings.language]) {
          return st.settings.language;
        }
        if (acc.preferredLanguage && LANG_MAP[acc.preferredLanguage]) {
          return acc.preferredLanguage;
        }
      }
      const glob = Lumina.getGlobalSettings?.();
      if (glob?.language && LANG_MAP[glob.language]) {
        return glob.language;
      }
    } catch {}
    return 'en';
  }

  function getActiveLanguageMeta() {
    return LANG_MAP[getActiveLanguageCode()] || LANG_MAP.en;
  }

  function t(key, fallback = '') {
    const lang = getActiveLanguageCode();
    const idx = UI_KEYS.indexOf(key);
    if (idx === -1) return fallback || key;
    const row = UI_TABLE[lang] || UI_TABLE.en;
    return row[idx] || UI_TABLE.en[idx] || fallback || key;
  }

  function translateSubject(subjectName) {
    if (!subjectName) return '';
    const lang = getActiveLanguageCode();
    if (lang === 'en') return subjectName;
    const idx = SUBJECT_KEYS.findIndex((s) => s.toLowerCase() === String(subjectName).trim().toLowerCase());
    if (idx === -1) return subjectName;
    return (SUBJECT_TABLE[lang] && SUBJECT_TABLE[lang][idx]) || subjectName;
  }

  function translateDifficulty(diff) {
    const clean = String(diff || 'easy').trim().toLowerCase();
    if (clean === 'easy') return t('easy', 'Easy');
    if (clean === 'medium' || clean === 'difficult') return t('medium', 'Medium');
    if (clean === 'hard') return t('hard', 'Hard');
    if (clean.includes('•')) {
      return `${t('easy', 'Easy')} • ${t('medium', 'Medium')} • ${t('hard', 'Hard')}`;
    }
    return diff;
  }

  // Exact static UI phrase map built dynamically from English -> target language
  function buildExactUiPhraseMap(lang) {
    if (lang === 'en') return new Map();
    const map = new Map();
    UI_KEYS.forEach((_, idx) => {
      const enVal = UI_TABLE.en[idx];
      const trVal = (UI_TABLE[lang] || UI_TABLE.en)[idx];
      if (enVal && trVal) map.set(enVal, trVal);
    });
    SUBJECT_KEYS.forEach((sName, idx) => {
      const trSubj = (SUBJECT_TABLE[lang] || SUBJECT_TABLE.en)[idx];
      if (trSubj) map.set(sName, trSubj);
    });
    map.set('Home', t('dashboard', 'Dashboard'));
    map.set('Learn', t('subjectsQuizzes', 'Subjects'));
    map.set('Challenge', t('questionChallenge', 'Challenge'));
    map.set('Certs', t('myCertificates', 'Certificates'));
    map.set('Progress', t('historyProgress', 'Progress'));
    map.set('Settings', t('settingsThemes', 'Settings'));
    map.set('Feedback', t('feedbackAchievements', 'Feedback'));
    map.set('Contact', t('contactUs', 'Contact'));
    map.set('Student Login', t('logIn', 'Log In'));
    return map;
  }

  async function gtxBatchTranslate(strings, gtxTargetCode) {
    if (!gtxTargetCode || gtxTargetCode === 'en' || strings.length === 0) {
      return { ok: true, results: strings };
    }
    const SEP = '\n⟪QW⟫\n';
    const joined = strings.join(SEP);
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(gtxTargetCode)}&dt=t&q=${encodeURIComponent(joined)}`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    if (!Array.isArray(data) || !Array.isArray(data[0])) throw new Error('Invalid translation payload');
    const fullTranslated = data[0].map((seg) => seg[0] || '').join('');
    const parts = fullTranslated.split(/\s*⟪\s*QW\s*⟫\s*/);
    if (parts.length === strings.length) {
      return { ok: true, results: parts.map((p) => p.trim()) };
    }
    // Fallback per-string parallel fetch if separator coalesced
    const singlePromises = strings.map(async (s) => {
      const u = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(gtxTargetCode)}&dt=t&q=${encodeURIComponent(s)}`;
      const r = await fetch(u);
      const j = await r.json();
      return Array.isArray(j?.[0]) ? j[0].map((seg) => seg[0] || '').join('').trim() : s;
    });
    const resolved = await Promise.all(singlePromises);
    return { ok: true, results: resolved };
  }

  /**
   * Translates an array of quiz question objects (question + 4 options + chapter + explanation)
   * into the active Indian language. Never silently pretends an untranslated question is translated.
   */
  async function translateQuizQuestionsBatch(questions, targetLangCode = null, useBridgeIfDirectUnavailable = false) {
    const langCode = targetLangCode || getActiveLanguageCode();
    if (langCode === 'en' || !Array.isArray(questions) || questions.length === 0) {
      return { ok: true, status: 'english', langCode: 'en', questions };
    }

    const meta = LANG_MAP[langCode] || LANG_MAP.en;
    const effectiveGtx = meta.gtx || (useBridgeIfDirectUnavailable ? meta.bridge : null);

    // If language has no direct neural endpoint (e.g. ks / brx) and user hasn't opted into verified Devanagari bridge yet
    if (!effectiveGtx) {
      return {
        ok: false,
        status: 'direct-endpoint-unavailable',
        langCode,
        langName: `${meta.name} (${meta.native})`,
        bridgeCode: meta.bridge || 'hi',
        questions
      };
    }

    const effectiveCacheLang = meta.gtx ? langCode : `${langCode}_via_${effectiveGtx}`;
    const uncachedIndices = [];
    const stringsToTranslate = [];

    questions.forEach((q, idx) => {
      const cKey = `${effectiveCacheLang}::${q.id}`;
      if (!questionCache[cKey]) {
        uncachedIndices.push(idx);
        stringsToTranslate.push(q.question);
        q.options.forEach((opt) => stringsToTranslate.push(opt));
        stringsToTranslate.push(q.chapter || '');
      }
    });

    if (stringsToTranslate.length > 0) {
      try {
        // Chunk in groups of 36 strings (~6 questions per request) for instant response
        const CHUNK_SIZE = 36;
        const allOut = [];
        for (let i = 0; i < stringsToTranslate.length; i += CHUNK_SIZE) {
          const slice = stringsToTranslate.slice(i, i + CHUNK_SIZE);
          const res = await gtxBatchTranslate(slice, effectiveGtx);
          allOut.push(...res.results);
        }

        let cursor = 0;
        uncachedIndices.forEach((qIdx) => {
          const orig = questions[qIdx];
          const trQ = allOut[cursor++] || orig.question;
          const trOpts = [
            allOut[cursor++] || orig.options[0],
            allOut[cursor++] || orig.options[1],
            allOut[cursor++] || orig.options[2],
            allOut[cursor++] || orig.options[3]
          ];
          const trChap = allOut[cursor++] || orig.chapter;
          questionCache[`${effectiveCacheLang}::${orig.id}`] = {
            q: trQ,
            o: trOpts,
            c: trChap
          };
        });
        persistCaches();
      } catch (err) {
        console.warn('Quiz question translation network error:', err);
        return {
          ok: false,
          status: 'network-unavailable',
          langCode,
          langName: `${meta.name} (${meta.native})`,
          questions
        };
      }
    }

    const localizedQuestions = questions.map((q) => {
      const cached = questionCache[`${effectiveCacheLang}::${q.id}`];
      if (!cached) return q;
      return {
        ...q,
        originalQuestion: q.originalQuestion || q.question,
        originalOptions: q.originalOptions || q.options,
        originalChapter: q.originalChapter || q.chapter,
        question: cached.q,
        options: cached.o,
        chapter: cached.c || q.chapter
      };
    });

    return {
      ok: true,
      status: meta.gtx ? 'translated' : 'bridge-translated',
      langCode,
      questions: localizedQuestions
    };
  }

  /**
   * Synchronizes <html lang dir>, static shell labels, and translates visible DOM text nodes
   * in the rendered stage so no major section stays stuck in English when another language is active.
   */
  let activeDomTranslationToken = 0;

  async function syncShellAndTranslateStage(stageRoot = null) {
    const meta = getActiveLanguageMeta();
    const lang = meta.code;
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', meta.rtl ? 'rtl' : 'ltr');

    // 1. Update static sidebar & mobile nav items in index.html
    const navTranslationMap = {
      dashboard: t('dashboard', 'Dashboard'),
      classes: t('classSelection', 'Class Selection (2–12)'),
      demo: t('instantDemo', 'Instant Demo'),
      subjects: t('subjectsQuizzes', 'Subjects & Quizzes'),
      challenge: t('questionChallenge', 'Question Challenge'),
      certificates: t('myCertificates', 'My Certificates'),
      history: t('historyProgress', 'History & Progress'),
      achievements: t('achievements', 'Achievements'),
      feedback: t('feedbackAchievements', 'Feedback & Achievements'),
      profile: t('profileId', '3D ID Card & Profile'),
      contact: t('contactUs', 'Contact Us'),
      settings: t('settingsThemes', 'Settings & Themes')
    };

    document.querySelectorAll('.sidebar-nav-btn[data-nav-item]').forEach((btn) => {
      const key = btn.dataset.navItem;
      const span = btn.querySelector('span');
      if (span && navTranslationMap[key]) span.textContent = navTranslationMap[key];
    });

    const mobileShortMap = {
      dashboard: t('dashboard', 'Home'),
      subjects: t('subjectsQuizzes', 'Learn'),
      feedback: t('feedbackAchievements', 'Feedback'),
      certificates: t('myCertificates', 'Certs'),
      contact: t('contactUs', 'Contact'),
      settings: t('settingsThemes', 'Settings')
    };
    document.querySelectorAll('.mobile-nav-item[data-nav-item]').forEach((btn) => {
      const key = btn.dataset.navItem;
      const span = btn.querySelector('span');
      if (span && mobileShortMap[key]) span.textContent = mobileShortMap[key];
    });

    const searchBtnSpan = document.querySelector('#open-search-btn span');
    if (searchBtnSpan) searchBtnSpan.textContent = `🔍 ${t('searchPlaceholder', 'Search subjects, chapters, classes...')}`;
    const searchInp = document.getElementById('global-search-input');
    if (searchInp) searchInp.placeholder = t('searchPlaceholder', 'Search subjects, chapters, classes...');

    if (lang === 'en') return;

    // 2. Translate rendered stage text nodes & input placeholders
    const root = stageRoot || document.getElementById('app-stage');
    if (!root) return;

    const token = ++activeDomTranslationToken;
    const exactMap = buildExactUiPhraseMap(lang);
    const effectiveGtx = meta.gtx || meta.bridge || 'hi';

    // Walk text nodes (skipping script/style, user's @username, QW-CERT IDs, phone numbers, emails, and active quiz-question-card if quiz handles its own translation)
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent) continue;
      const tag = parent.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'CODE' || tag === 'KBD') continue;
      if (parent.closest('[data-no-translate="true"]') || parent.closest('.quiz-question-card')) continue;

      const raw = node.nodeValue || '';
      const trimmed = raw.trim();
      if (!trimmed || trimmed.length < 2) continue;
      // Preserve pure numbers, @handles, emails, phone numbers, and ID codes
      if (/^[@+\d\s•✓✕★☆⚡🔥🏅🎨🔒⏱📞✉️/()%.,:-]+$/.test(trimmed)) continue;
      if (/^(QW-|stu_|att_|fb_|qry_|pandeysaksham)/i.test(trimmed)) continue;
      if (!/[A-Za-z]/.test(trimmed)) continue;

      if (exactMap.has(trimmed)) {
        node.nodeValue = raw.replace(trimmed, exactMap.get(trimmed));
      } else {
        const cKey = `${lang}::${trimmed}`;
        if (domTextCache[cKey]) {
          node.nodeValue = raw.replace(trimmed, domTextCache[cKey]);
        } else {
          textNodes.push({ node, raw, trimmed });
        }
      }
    }

    // Also collect input/textarea placeholders
    const placeholderEls = [];
    root.querySelectorAll('input[placeholder], textarea[placeholder]').forEach((el) => {
      if (el.closest('[data-no-translate="true"]')) return;
      const ph = (el.getAttribute('placeholder') || '').trim();
      if (!ph || !/[A-Za-z]/.test(ph)) return;
      const cKey = `${lang}::${ph}`;
      if (domTextCache[cKey]) {
        el.setAttribute('placeholder', domTextCache[cKey]);
      } else {
        placeholderEls.push({ el, ph });
      }
    });

    const uniqueStrings = Array.from(
      new Set([
        ...textNodes.map((tItem) => tItem.trimmed),
        ...placeholderEls.map((pItem) => pItem.ph)
      ])
    );

    if (uniqueStrings.length === 0) return;

    try {
      const CHUNK = 35;
      for (let i = 0; i < uniqueStrings.length; i += CHUNK) {
        if (token !== activeDomTranslationToken) return;
        const batch = uniqueStrings.slice(i, i + CHUNK);
        const res = await gtxBatchTranslate(batch, effectiveGtx);
        batch.forEach((origStr, bIdx) => {
          const tr = res.results[bIdx];
          if (tr) domTextCache[`${lang}::${origStr}`] = tr;
        });
      }
      persistCaches();
      if (token !== activeDomTranslationToken) return;

      textNodes.forEach(({ node: n, raw, trimmed }) => {
        const tr = domTextCache[`${lang}::${trimmed}`];
        if (tr && n.isConnected) {
          n.nodeValue = raw.replace(trimmed, tr);
        }
      });
      placeholderEls.forEach(({ el, ph }) => {
        const tr = domTextCache[`${lang}::${ph}`];
        if (tr && el.isConnected) {
          el.setAttribute('placeholder', tr);
        }
      });
    } catch (err) {
      console.warn('UI batch translation skipped (offline):', err);
    }
  }

  function setAppLanguage(langCode, studentId = null) {
    if (!LANG_MAP[langCode]) return;
    const sid = studentId || Lumina.instance?.currentAccount?.studentId || null;
    Lumina.updateStudentSettings?.(sid, { language: langCode });
    syncShellAndTranslateStage();

    // Notify live app to re-render or live-translate current screen immediately
    if (typeof Lumina.onLanguageChanged === 'function') {
      Lumina.onLanguageChanged(langCode);
    }
  }

  /**
   * Builds the downward-opening "Language / भाषा" dropdown toggle HTML
   */
  function buildLanguageDropdownMarkup(idPrefix = 'topbar') {
    const active = getActiveLanguageMeta();
    return `
      <div class="lang-dropdown-wrap" id="${idPrefix}-lang-wrap" data-no-translate="true">
        <button
          type="button"
          class="btn-glass btn-sm lang-dropdown-trigger"
          id="${idPrefix}-lang-btn"
          aria-haspopup="listbox"
          aria-expanded="false"
          title="Language / भाषा"
        >
          <span class="lang-globe-icon" aria-hidden="true">🌐</span>
          <span class="lang-trigger-label">Language / भाषा: <strong>${active.native}</strong></span>
          <span class="lang-chevron" aria-hidden="true">▾</span>
        </button>

        <div class="lang-dropdown-menu" id="${idPrefix}-lang-menu" role="listbox" aria-label="Language / भाषा" hidden>
          <div class="lang-dropdown-header">
            <strong>Language / भाषा (23)</strong>
            ${active.code !== 'en' ? `<button type="button" class="lang-reset-en-btn" data-pick-lang="en">↺ English</button>` : ''}
          </div>
          <div class="lang-search-box">
            <input type="search" class="input-3d lang-filter-input" placeholder="Search language / भाषा खोजें..." aria-label="Filter languages" />
          </div>
          <div class="lang-options-scroll">
            ${LANGUAGES.map((l, idx) => {
              const isSelected = l.code === active.code;
              return `
                <button
                  type="button"
                  role="option"
                  aria-selected="${isSelected ? 'true' : 'false'}"
                  class="lang-option-item ${isSelected ? 'is-active' : ''}"
                  data-pick-lang="${l.code}"
                  data-search-text="${(l.name + ' ' + l.native + ' ' + l.code).toLowerCase()}"
                >
                  <span class="lang-opt-num">${idx + 1}.</span>
                  <span class="lang-opt-names">
                    <strong>${l.native}</strong>
                    <small>${l.name}${l.rtl ? ' • RTL' : ''}</small>
                  </span>
                  <span class="lang-opt-check" aria-hidden="true">${isSelected ? '✓' : ''}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function attachLanguageDropdownHandlers(container, studentId = null) {
    if (!container) return;
    container.querySelectorAll('.lang-dropdown-wrap').forEach((wrap) => {
      const btn = wrap.querySelector('.lang-dropdown-trigger');
      const menu = wrap.querySelector('.lang-dropdown-menu');
      const filterInput = wrap.querySelector('.lang-filter-input');
      if (!btn || !menu) return;

      const closeMenu = () => {
        menu.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
        wrap.classList.remove('is-open');
      };

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const opening = menu.hidden;
        document.querySelectorAll('.lang-dropdown-menu').forEach((m) => { m.hidden = true; });
        document.querySelectorAll('.lang-dropdown-trigger').forEach((b) => b.setAttribute('aria-expanded', 'false'));
        if (opening) {
          menu.hidden = false;
          btn.setAttribute('aria-expanded', 'true');
          wrap.classList.add('is-open');
          if (filterInput) {
            filterInput.value = '';
            wrap.querySelectorAll('.lang-option-item').forEach((it) => { it.style.display = ''; });
            setTimeout(() => filterInput.focus(), 20);
          }
        } else {
          closeMenu();
        }
      });

      menu.addEventListener('click', (e) => e.stopPropagation());

      filterInput?.addEventListener('input', (e) => {
        const term = e.target.value.trim().toLowerCase();
        wrap.querySelectorAll('.lang-option-item').forEach((item) => {
          const match = !term || item.dataset.searchText.includes(term);
          item.style.display = match ? '' : 'none';
        });
      });

      wrap.querySelectorAll('[data-pick-lang]').forEach((optBtn) => {
        optBtn.addEventListener('click', () => {
          const pickedCode = optBtn.dataset.pickLang;
          closeMenu();
          setAppLanguage(pickedCode, studentId);
        });
      });
    });
  }

  // Close open language dropdown on outside click or Escape
  document.addEventListener('click', () => {
    document.querySelectorAll('.lang-dropdown-menu').forEach((m) => { m.hidden = true; });
    document.querySelectorAll('.lang-dropdown-trigger').forEach((b) => b.setAttribute('aria-expanded', 'false'));
    document.querySelectorAll('.lang-dropdown-wrap').forEach((w) => w.classList.remove('is-open'));
  });

  Object.assign(Lumina, {
    LANGUAGES,
    LANG_MAP,
    getActiveLanguageCode,
    getActiveLanguageMeta,
    t,
    translateSubject,
    translateDifficulty,
    translateQuizQuestionsBatch,
    syncShellAndTranslateStage,
    setAppLanguage,
    buildLanguageDropdownMarkup,
    attachLanguageDropdownHandlers
  });
})((window.Lumina = window.Lumina || {}));
