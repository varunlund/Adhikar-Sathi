import { LanguageCode } from '../types';

export const LANGUAGE_FULL_NAMES: Record<LanguageCode, string> = {
  en: 'English',
  hi: 'Hindi (हिन्दी - Devanagari script)',
  mr: 'Marathi (मराठी - Devanagari script)',
  bn: 'Bengali (বাংলা - Bengali script)',
  ta: 'Tamil (தமிழ் - Tamil script)',
  te: 'Telugu (తెలుగు - Telugu script)',
  gu: 'Gujarati (ગુજરાતી - Gujarati script)',
  kn: 'Kannada (ಕನ್ನಡ - Kannada script)',
  pa: 'Punjabi (ਪੰਜਾਬੀ - Gurmukhi script)',
  ml: 'Malayalam (മലയാളം - Malayalam script)'
};

export const ALL_INDIAN_STATES_CANONICAL = [
  'All India',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra & Nagar Haveli and Daman & Diu',
  'Delhi (NCT)',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry'
] as const;

export const STATE_TRANSLATIONS: Record<string, Partial<Record<LanguageCode, string>> & { en: string }> = {
  'All India': {
    en: 'All India',
    hi: 'संपूर्ण भारत',
    mr: 'संपूर्ण भारत',
    bn: 'সমগ্র ভারত',
    ta: 'அகில இந்தியா',
    te: 'భారతదేశం అంతటా',
    gu: 'સમગ્ર ભારત',
    kn: 'ಸಂಪೂರ್ಣ ಭಾರತ',
    pa: 'ਸਮੁੱਚਾ ਭਾਰਤ'
  },
  'Andhra Pradesh': {
    en: 'Andhra Pradesh',
    hi: 'आंध्र प्रदेश',
    mr: 'आंध्र प्रदेश',
    bn: 'অন্ধ্রপ্রদেশ',
    ta: 'ஆந்திரப் பிரதேசம்',
    te: 'ఆంధ్రప్రదేశ్',
    gu: 'આંધ્ર પ્રદેશ',
    kn: 'ಆಂಧ್ರಪ್ರದೇಶ',
    pa: 'ਆਂਧਰਾ ਪ੍ਰਦੇਸ਼'
  },
  'Arunachal Pradesh': {
    en: 'Arunachal Pradesh',
    hi: 'अरुणाचल प्रदेश',
    mr: 'अरुणाचल प्रदेश',
    bn: 'অরুণাচল প্রদেশ',
    ta: 'அருணாச்சலப் பிரதேசம்',
    te: 'అరుణాచల్ ప్రదేశ్',
    gu: 'અરુણાચલ પ્રદેશ',
    kn: 'ಅರುಣಾಚಲ ಪ್ರದೇಶ',
    pa: 'ਅਰੁਣਾਚਲ ਪ੍ਰਦੇਸ਼'
  },
  'Assam': {
    en: 'Assam',
    hi: 'असम',
    mr: 'आसाम',
    bn: 'আসাম',
    ta: 'அசாம்',
    te: 'అస్సాం',
    gu: 'આસામ',
    kn: 'ಅಸ್ಸಾಂ',
    pa: 'ਅਸਾਮ'
  },
  'Bihar': {
    en: 'Bihar',
    hi: 'बिहार',
    mr: 'बिहार',
    bn: 'বিহার',
    ta: 'பீகார்',
    te: 'బీహార్',
    gu: 'બિહાર',
    kn: 'ಬಿಹಾರ',
    pa: 'ਬਿਹਾਰ'
  },
  'Chhattisgarh': {
    en: 'Chhattisgarh',
    hi: 'छत्तीसगढ़',
    mr: 'छत्तीसगड',
    bn: 'ছত্তিশগড়',
    ta: 'சத்தீஸ்கர்',
    te: 'ఛత్తీస్‌గఢ్',
    gu: 'છત્તીસગઢ',
    kn: 'ಛತ್ತೀಸ್‌ಗಢ',
    pa: 'ਛੱਤੀਸਗੜ੍ਹ'
  },
  'Goa': {
    en: 'Goa',
    hi: 'गोवा',
    mr: 'गोवा',
    bn: 'গোয়া',
    ta: 'கோவா',
    te: 'గోవా',
    gu: 'ગોવા',
    kn: 'ಗೋವಾ',
    pa: 'ਗੋਆ'
  },
  'Gujarat': {
    en: 'Gujarat',
    hi: 'गुजरात',
    mr: 'गुजरात',
    bn: 'গুজরাট',
    ta: 'குஜராத்',
    te: 'గుజరాత్',
    gu: 'ગુજરાત',
    kn: 'ಗುಜರಾತ್',
    pa: 'ਗੁਜਰਾਤ'
  },
  'Haryana': {
    en: 'Haryana',
    hi: 'हरियाणा',
    mr: 'हरियाणा',
    bn: 'হরিয়ানা',
    ta: 'ஹரியானா',
    te: 'హర్యానా',
    gu: 'હરિયાણા',
    kn: 'ಹರಿಯಾಣ',
    pa: 'ਹਰਿਆਣਾ'
  },
  'Himachal Pradesh': {
    en: 'Himachal Pradesh',
    hi: 'हिमाचल प्रदेश',
    mr: 'हिमाचल प्रदेश',
    bn: 'হিমাচল প্রদেশ',
    ta: 'இமாச்சலப் பிரதேசம்',
    te: 'హిమాచల్ ప్రదేశ్',
    gu: 'હિમાચલ પ્રદેશ',
    kn: 'ಹಿಮಾಚಲ ಪ್ರದೇಶ',
    pa: 'ਹਿਮਾਚਲ ਪ੍ਰਦੇਸ਼'
  },
  'Jharkhand': {
    en: 'Jharkhand',
    hi: 'झारखंड',
    mr: 'झारखंड',
    bn: 'ঝাড়খণ্ড',
    ta: 'ஜார்கண்ட்',
    te: 'జార్ఖండ్',
    gu: 'ઝારખંડ',
    kn: 'ಜಾರ್ಖಂಡ್',
    pa: 'ਝਾਰਖੰਡ'
  },
  'Karnataka': {
    en: 'Karnataka',
    hi: 'कर्नाटक',
    mr: 'कर्नाटक',
    bn: 'কর্ণাটক',
    ta: 'கர்நாடகா',
    te: 'కర్ణాటక',
    gu: 'કર્ણાટક',
    kn: 'ಕರ್ನಾಟಕ',
    pa: 'ਕਰਨਾਟਕ'
  },
  'Kerala': {
    en: 'Kerala',
    hi: 'केरल',
    mr: 'केरळ',
    bn: 'কেরালা',
    ta: 'கேரளா',
    te: 'కేరళ',
    gu: 'કેરળ',
    kn: 'ಕೇರಳ',
    pa: 'ਕੇਰਲ'
  },
  'Madhya Pradesh': {
    en: 'Madhya Pradesh',
    hi: 'मध्य प्रदेश',
    mr: 'मध्य प्रदेश',
    bn: 'মধ্যপ্রদেশ',
    ta: 'மத்தியப் பிரதேசம்',
    te: 'మధ్యప్రదేశ్',
    gu: 'મધ્ય પ્રદેશ',
    kn: 'ಮಧ್ಯಪ್ರದೇಶ',
    pa: 'ਮੱਧ ਪ੍ਰਦੇਸ਼'
  },
  'Maharashtra': {
    en: 'Maharashtra',
    hi: 'महाराष्ट्र',
    mr: 'महाराष्ट्र',
    bn: 'মহারাষ্ট্র',
    ta: 'மகாராஷ்டிரா',
    te: 'మహారాష్ట్ర',
    gu: 'મહારાષ્ટ્ર',
    kn: 'ಮಹಾರಾಷ್ಟ್ರ',
    pa: 'ਮਹਾਰਾਸ਼ਟਰ'
  },
  'Manipur': {
    en: 'Manipur',
    hi: 'मणिपुर',
    mr: 'मणिपूर',
    bn: 'মণিপুর',
    ta: 'மணிப்பூர்',
    te: 'మణిపూర్',
    gu: 'મણિપુર',
    kn: 'ಮಣಿಪುರ',
    pa: 'ਮਨੀਪੁਰ'
  },
  'Meghalaya': {
    en: 'Meghalaya',
    hi: 'मेघालय',
    mr: 'मेघालय',
    bn: 'মেঘালয়',
    ta: 'மேகாலயா',
    te: 'మేఘాలయ',
    gu: 'મેઘાલય',
    kn: 'ಮೇಘಾಲಯ',
    pa: 'ਮੇਘਾਲਿਆ'
  },
  'Mizoram': {
    en: 'Mizoram',
    hi: 'मिजोरम',
    mr: 'मिझोराम',
    bn: 'মিজোরাম',
    ta: 'மிசோரம்',
    te: 'మిజోరం',
    gu: 'મિઝોરમ',
    kn: 'ಮಿಜೋರಾಂ',
    pa: 'ਮਿਜ਼ੋਰਮ'
  },
  'Nagaland': {
    en: 'Nagaland',
    hi: 'नागालैंड',
    mr: 'नागालँड',
    bn: 'নাগাল্যান্ড',
    ta: 'நாகாலாந்து',
    te: 'నాగాలాండ్',
    gu: 'નાગાલેન્ડ',
    kn: 'ನಾಗಾಲ್ಯಾಂಡ್',
    pa: 'ਨਾਗਾਲੈਂਡ'
  },
  'Odisha': {
    en: 'Odisha',
    hi: 'ओडिशा',
    mr: 'ओडिशा',
    bn: 'ওড়িশা',
    ta: 'ஒடிசா',
    te: 'ఒడిశా',
    gu: 'ઓડિશા',
    kn: 'ಒಡಿಶಾ',
    pa: 'ਓਡੀਸ਼ਾ'
  },
  'Punjab': {
    en: 'Punjab',
    hi: 'पंजाब',
    mr: 'पंजाब',
    bn: 'পাঞ্জাব',
    ta: 'பஞ்சாப்',
    te: 'పంజాబ్',
    gu: 'પંજાબ',
    kn: 'ಪಂಜಾಬ್',
    pa: 'ਪੰਜਾਬ'
  },
  'Rajasthan': {
    en: 'Rajasthan',
    hi: 'राजस्थान',
    mr: 'राजस्थान',
    bn: 'রাজস্থান',
    ta: 'ராஜஸ்தான்',
    te: 'రాజస్థాన్',
    gu: 'રાજસ્થાન',
    kn: 'ರಾಜಸ್ಥಾನ',
    pa: 'ਰਾਜਸਥਾਨ'
  },
  'Sikkim': {
    en: 'Sikkim',
    hi: 'सिक्किम',
    mr: 'सिक्कीम',
    bn: 'সিকিম',
    ta: 'சிக்கிம்',
    te: 'సిక్కిం',
    gu: 'સિક્કિમ',
    kn: 'ಸಿಕ್ಕಿಂ',
    pa: 'ਸਿੱਕਮ'
  },
  'Tamil Nadu': {
    en: 'Tamil Nadu',
    hi: 'तमिलनाडु',
    mr: 'तामिळनाडू',
    bn: 'তামিলনাড়ু',
    ta: 'தமிழ்நாடு',
    te: 'తమిళనాడు',
    gu: 'તમિલનાડુ',
    kn: 'ತಮಿಳುನಾಡು',
    pa: 'ਤਾਮਿਲਨਾਡੂ'
  },
  'Telangana': {
    en: 'Telangana',
    hi: 'तेलंगाना',
    mr: 'तेलंगणा',
    bn: 'তেলেঙ্গানা',
    ta: 'தெலங்கானா',
    te: 'తెలంగాణ',
    gu: 'તેલંગાણા',
    kn: 'ತೆಲಂಗಾಣ',
    pa: 'ਤੇਲੰਗਾਨਾ'
  },
  'Tripura': {
    en: 'Tripura',
    hi: 'त्रिपुरा',
    mr: 'त्रिपुरा',
    bn: 'ত্রিপুরা',
    ta: 'திரிபுரா',
    te: 'త్రిపుర',
    gu: 'ત્રિપુરા',
    kn: 'ತ್ರಿಪುರಾ',
    pa: 'ਤ੍ਰਿਪੁਰਾ'
  },
  'Uttar Pradesh': {
    en: 'Uttar Pradesh',
    hi: 'उत्तर प्रदेश',
    mr: 'उत्तर प्रदेश',
    bn: 'উত্তরপ্রদেশ',
    ta: 'உத்தரப் பிரதேசம்',
    te: 'ఉత్తరప్రదేశ్',
    gu: 'ઉત્તર પ્રદેશ',
    kn: 'ಉತ್ತರ ಪ್ರದೇಶ',
    pa: 'ਉੱਤਰ ਪ੍ਰਦੇਸ਼'
  },
  'Uttarakhand': {
    en: 'Uttarakhand',
    hi: 'उत्तराखंड',
    mr: 'उत्तराखंड',
    bn: 'উত্তরাখণ্ড',
    ta: 'உத்தரகாண்ட்',
    te: 'ఉత్తరాఖండ్',
    gu: 'ઉત્તરાખંડ',
    kn: 'ಉತ್ತರಾಖಂಡ',
    pa: 'ਉੱਤਰਾਖੰਡ'
  },
  'West Bengal': {
    en: 'West Bengal',
    hi: 'पश्चिम बंगाल',
    mr: 'पश्चिम बंगाल',
    bn: 'পশ্চিমবঙ্গ',
    ta: 'மேற்கு வங்காளம்',
    te: 'పశ్చిమ బెంగాల్',
    gu: 'પશ્ચિમ બંગાળ',
    kn: 'ಪಶ್ಚಿಮ ಬಂಗಾಳ',
    pa: 'ਪੱਛਮੀ ਬੰਗਾਲ'
  },
  'Andaman and Nicobar Islands': {
    en: 'Andaman and Nicobar Islands',
    hi: 'अंडमान और निकोबार द्वीप समूह',
    mr: 'अंदमान आणि निकोबार बेटे',
    bn: 'আন্দামান ও নিকোবর দ্বীপপুঞ্জ',
    ta: 'அந்தமான் மற்றும் நிக்கோபார் தீவுகள்',
    te: 'అండమాన్ మరియు నికోబార్ దీవులు',
    gu: 'આંદામાન અને નિકોબાર ટાપુઓ',
    kn: 'ಅಂಡಮಾನ್ ಮತ್ತು ನಿಕೋಬಾರ್ ದ್ವೀಪಗಳು',
    pa: 'ਅੰਡੇਮਾਨ ਅਤੇ ਨਿਕੋਬਾਰ ਟਾਪੂ'
  },
  'Chandigarh': {
    en: 'Chandigarh',
    hi: 'चंडीगढ़',
    mr: 'चंदीगड',
    bn: 'চণ্ডীগড়',
    ta: 'சண்டிகர்',
    te: 'చండీగఢ్',
    gu: 'ચંદીગઢ',
    kn: 'ಚಂಡೀಗಢ',
    pa: 'ਚੰਡੀਗੜ੍ਹ'
  },
  'Dadra & Nagar Haveli and Daman & Diu': {
    en: 'Dadra & Nagar Haveli and Daman & Diu',
    hi: 'दादरा और नगर हवेली और दमन और दीव',
    mr: 'दादरा व नगर हवेली आणि दमण व दीव',
    bn: 'দাদরা ও নগর হাভেলি এবং দমন ও দিউ',
    ta: 'தாத்ரா & நகர் ஹவேலி மற்றும் தமன் & தியூ',
    te: 'దాద్రా & నగర్ హవేలీ మరియు దమన్ & డయ్యూ',
    gu: 'દાદરા અને નગર હવેલી અને દમણ અને દીવ',
    kn: 'ದಾದ್ರಾ & ನಗರ್ ಹವೇಲಿ ಮತ್ತು ದಮನ್ & ದಿಯು',
    pa: 'ਦਾਦਰਾ ਅਤੇ ਨਗਰ ਹਵੇਲੀ ਅਤੇ ਦਮਨ ਅਤੇ ਦਿਉ'
  },
  'Delhi (NCT)': {
    en: 'Delhi (NCT)',
    hi: 'दिल्ली (एनसीटी)',
    mr: 'दिल्ली (NCT)',
    bn: 'দিল্লি (এনসিটি)',
    ta: 'டெல்லி (NCT)',
    te: 'ఢిల్లీ (NCT)',
    gu: 'દિલ્હી (NCT)',
    kn: 'ದೆಹಲಿ (NCT)',
    pa: 'ਦਿੱਲੀ (NCT)'
  },
  'Delhi': {
    en: 'Delhi',
    hi: 'दिल्ली',
    mr: 'दिल्ली',
    bn: 'দিল্লি',
    ta: 'டெல்லி',
    te: 'ఢిల్లీ',
    gu: 'દિલ્હી',
    kn: 'ದೆಹಲಿ',
    pa: 'ਦਿੱਲੀ'
  },
  'Jammu and Kashmir': {
    en: 'Jammu and Kashmir',
    hi: 'जम्मू और कश्मीर',
    mr: 'जम्मू आणि काश्मीर',
    bn: 'জম্মু ও কাশ্মীর',
    ta: 'ஜம்மு & காஷ்மீர்',
    te: 'జమ్మూ & కాశ్మీర్',
    gu: 'જમ્મુ અને કાશ્મીર',
    kn: 'ಜಮ್ಮು ಮತ್ತು ಕಾಶ್ಮೀರ',
    pa: 'ਜੰਮੂ ਅਤੇ ਕਸ਼ਮੀਰ'
  },
  'Ladakh': {
    en: 'Ladakh',
    hi: 'लद्दाख',
    mr: 'लडाख',
    bn: 'লাদাখ',
    ta: 'லடாக்',
    te: 'లడఖ్',
    gu: 'લદ્દાખ',
    kn: 'ಲಡಾಖ್',
    pa: 'ਲੱਦਾਖ'
  },
  'Lakshadweep': {
    en: 'Lakshadweep',
    hi: 'लक्षद्वीप',
    mr: 'लक्षद्वीप',
    bn: 'লাক্ষাদ্বীপ',
    ta: 'லட்சத்தீவு',
    te: 'లక్షద్వీప్',
    gu: 'લક્ષદ્વીપ',
    kn: 'ಲಕ್ಷದ್ವೀಪ',
    pa: 'ਲਕਸ਼ਦੀਪ'
  },
  'Puducherry': {
    en: 'Puducherry',
    hi: 'पुदुच्चेरी',
    mr: 'पुद्दुचेरी',
    bn: 'পুদুচেরি',
    ta: 'புதுச்சேரி',
    te: 'పుదుచ్చేరి',
    gu: 'પુડુચેરી',
    kn: 'ಪುದುಚೇರಿ',
    pa: 'ਪੁਡੂਚੇਰੀ'
  }
};

export function getLocalizedState(state: string | undefined, lang: LanguageCode): string {
  if (!state) return '';
  const exact = STATE_TRANSLATIONS[state];
  if (exact) return exact[lang] || exact.en;
  return state;
}

export const GENDER_TRANSLATIONS: Record<string, Partial<Record<LanguageCode, string>> & { en: string }> = {
  male: {
    en: 'Male',
    hi: 'पुरुष',
    mr: 'पुरुष',
    bn: 'পুরুষ',
    ta: 'ஆண்',
    te: 'పురుషుడు',
    gu: 'પુરુષ',
    kn: 'ಪುರುಷ',
    pa: 'ਪੁਰਸ਼'
  },
  female: {
    en: 'Female',
    hi: 'महिला',
    mr: 'महिला',
    bn: 'মহিলা',
    ta: 'பெண்',
    te: 'మహిళ',
    gu: 'મહિલા',
    kn: 'ಮಹಿಳೆ',
    pa: 'ਮਹਿਲਾ'
  },
  transgender: {
    en: 'Transgender',
    hi: 'ट्रांसजेंडर',
    mr: 'तृतीयपंथी',
    bn: 'তৃতীয় লিঙ্গ',
    ta: 'திருநங்கை / திருநம்பி',
    te: 'ట్రాన్స్‌జెండర్',
    gu: 'ટ્રાન્સજેન્ડર',
    kn: 'ತೃತೀಯ ಲಿಂಗಿ',
    pa: 'ਟ੍ਰਾਂਸਜੈਂਡਰ'
  },
  other: {
    en: 'Other',
    hi: 'अन्य',
    mr: 'इतर',
    bn: 'অন্যান্য',
    ta: 'மற்றவை',
    te: 'ఇతరులు',
    gu: 'અન્ય',
    kn: 'ಇತರೆ',
    pa: 'ਹੋਰ'
  },
  all: {
    en: 'All',
    hi: 'सभी',
    mr: 'सर्व',
    bn: 'সকল',
    ta: 'அனைத்து',
    te: 'అందరూ',
    gu: 'બધા',
    kn: 'ಎಲ್ಲಾ',
    pa: 'ਸਾਰੇ'
  }
};

export function getLocalizedGender(gender: string | undefined, lang: LanguageCode): string {
  if (!gender) return '';
  const entry = GENDER_TRANSLATIONS[gender.toLowerCase()];
  return entry ? (entry[lang] || entry.en) : gender;
}

export const CATEGORY_TRANSLATIONS: Record<string, Partial<Record<LanguageCode, string>> & { en: string }> = {
  General: {
    en: 'General',
    hi: 'सामान्य (General)',
    mr: 'खुला / सर्वसाधारण',
    bn: 'সাধারণ (General)',
    ta: 'பொதுப் பிரிவு (General)',
    te: 'జనరల్ (సాధారణ)',
    gu: 'સામાન્ય (General)',
    kn: 'ಸಾಮಾನ್ಯ (General)',
    pa: 'ਜਨਰਲ (General)'
  },
  OBC: {
    en: 'OBC',
    hi: 'ओबीसी (अन्य पिछड़ा वर्ग)',
    mr: 'ओबीसी (इतर मागासवर्गीय)',
    bn: 'ওবিসি (অন্যান্য অনগ্রসর শ্রেণি)',
    ta: 'ஓபிசி (பிற்படுத்தப்பட்ட வகுப்பு)',
    te: 'ఓబీసీ (వెనుకబడిన తరగతులు)',
    gu: 'ઓબીસી (અન્ય પછાત વર્ગ)',
    kn: 'ಒಬಿಸಿ (ಇತರೆ ಹಿಂದುಳಿದ ವರ್ಗ)',
    pa: 'ਓ.ਬੀ.ਸੀ. (ਹੋਰ ਪਛੜੀਆਂ ਸ਼੍ਰੇਣੀਆਂ)'
  },
  SC: {
    en: 'SC',
    hi: 'अनुसूचित जाति (SC)',
    mr: 'अनुसूचित जाती (SC)',
    bn: 'তপশিলি জাতি (SC)',
    ta: 'பட்டியல் சாதி (SC)',
    te: 'షెడ్యూల్డ్ కులం (SC)',
    gu: 'અનુસૂચિત જાતિ (SC)',
    kn: 'ಪರಿಶಿಷ್ಟ ಜಾತಿ (SC)',
    pa: 'ਅਨੁਸੂਚਿਤ ਜਾਤੀ (SC)'
  },
  ST: {
    en: 'ST',
    hi: 'अनुसूचित जनजाति (ST)',
    mr: 'अनुसूचित जमाती (ST)',
    bn: 'তপশিলি উপজাতি (ST)',
    ta: 'பட்டியல் பழங்குடியினர் (ST)',
    te: 'షెడ్యూల్డ్ తెగ (ST)',
    gu: 'અનુસૂચિત જનજાતિ (ST)',
    kn: 'ಪರಿಶಿಷ್ಟ ಪಂಗಡ (ST)',
    pa: 'ਅਨੁਸੂਚਿਤ ਕਬੀਲਾ (ST)'
  },
  EWS: {
    en: 'EWS',
    hi: 'ईडब्ल्यूएस (आर्थिक रूप से कमजोर)',
    mr: 'ईडब्ल्यूएस (आर्थिकदृष्ट्या दुर्बल)',
    bn: 'ইডব্লিউএস (অর্থনৈতিকভাবে দুর্বল)',
    ta: 'EWS (பொருளாதாரத்தில் பின்தங்கிய)',
    te: 'EWS (ఆర్థికంగా వెనుకబడిన)',
    gu: 'EWS (આર્થિક રીતે નબળો વર્ગ)',
    kn: 'EWS (ಆರ್ಥಿಕವಾಗಿ ಹಿಂದುಳಿದ)',
    pa: 'EWS (ਆਰਥਿਕ ਤੌਰ ਤੇ ਕਮਜ਼ੋਰ)'
  },
  Minority: {
    en: 'Minority',
    hi: 'अल्पसंख्यक (Minority)',
    mr: 'अल्पसंख्याक',
    bn: 'সংখ্যালঘু',
    ta: 'சிறுபான்மையினர்',
    te: 'మైనారిటీ',
    gu: 'લઘુમતી',
    kn: 'ಅಲ್ಪಸಂಖ್ಯಾತ',
    pa: 'ਘੱਟਗਿਣਤੀ'
  },
  All: {
    en: 'All',
    hi: 'सभी',
    mr: 'सर्व',
    bn: 'সকল',
    ta: 'அனைத்து',
    te: 'అన్నీ',
    gu: 'બધા',
    kn: 'ಎಲ್ಲಾ',
    pa: 'ਸਾਰੇ'
  }
};

export function getLocalizedCategory(cat: string | undefined, lang: LanguageCode): string {
  if (!cat) return '';
  const entry = CATEGORY_TRANSLATIONS[cat];
  return entry ? (entry[lang] || entry.en) : cat;
}

export const OCCUPATION_TRANSLATIONS: Record<string, Partial<Record<LanguageCode, string>> & { en: string }> = {
  student: {
    en: 'Student',
    hi: 'छात्र / विद्यार्थी',
    mr: 'विद्यार्थी',
    bn: 'ছাত্র / শিক্ষার্থী',
    ta: 'மாணவர்',
    te: 'విద్యార్థి',
    gu: 'વિદ્યાર્થી',
    kn: 'ವಿದ್ಯಾರ್ಥಿ',
    pa: 'ਵਿਦਿਆਰਥੀ'
  },
  farmer: {
    en: 'Farmer',
    hi: 'किसान',
    mr: 'शेतकरी',
    bn: 'কৃষক',
    ta: 'விவசாயி',
    te: 'రైతు',
    gu: 'ખેડૂત',
    kn: 'ರೈತ',
    pa: 'ਕਿਸਾਨ'
  },
  small_marginal_farmer: {
    en: 'Small / Marginal Farmer',
    hi: 'लघु एवं सीमांत किसान',
    mr: 'अल्पभूधारक शेतकरी',
    bn: 'ক্ষুদ্র ও প্রান্তিক কৃষক',
    ta: 'சிறு / குறு விவசாயி',
    te: 'చిన్న / సన్నకారు రైతు',
    gu: 'નાના અને સીમાંત ખેડૂત',
    kn: 'ಸಣ್ಣ / ಅತಿ ಸಣ್ಣ ರೈತ',
    pa: 'ਛੋਟਾ / ਸੀਮਾਂਤ ਕਿਸਾਨ'
  },
  agricultural_labour: {
    en: 'Agricultural Labourer',
    hi: 'कृषि मजदूर',
    mr: 'शेतमजूर',
    bn: 'কৃষি শ্রমিক',
    ta: 'விவசாயத் தொழிலாளி',
    te: 'వ్యవసాయ కూలీ',
    gu: 'ખેતમજૂર',
    kn: 'ಕೃಷಿ ಕಾರ್ಮಿಕ',
    pa: 'ਖੇਤ ਮਜ਼ਦੂਰ'
  },
  artisan_craftsman: {
    en: 'Artisan / Craftsman',
    hi: 'कारीगर / शिल्पकार',
    mr: 'कारागीर / हस्तकलाकार',
    bn: 'কারিগর / শিল্পী',
    ta: 'கைவினைஞர்',
    te: 'చేతివృత్తి కళాకారుడు',
    gu: 'કારીગર / હસ્તકલાકાર',
    kn: 'ಕುಶಲಕರ್ಮಿ',
    pa: 'ਕਾਰੀਗਰ / ਦਸਤਕਾਰ'
  },
  street_vendor: {
    en: 'Street Vendor / Hawker',
    hi: 'रेहड़ी-पटरी विक्रेता',
    mr: 'फेरीवाला / पथविक्रेता',
    bn: 'হকার / ফুটপাথ বিক্রেতা',
    ta: 'சாலையோர வியாபாரி',
    te: 'వీధి వ్యాపారి',
    gu: 'ફેરિયો / લારી-ગલ્લા વિક્રેતા',
    kn: 'ಬೀದಿ ಬದಿ ವ್ಯಾಪಾರಿ',
    pa: 'ਰੇਹੜੀ-ਫੜ੍ਹੀ ਵਿਕਰੇਤਾ'
  },
  daily_wage_worker: {
    en: 'Daily Wage Worker',
    hi: 'दैनिक वेतन भोगी / श्रमिक',
    mr: 'रोजंदारी कामगार',
    bn: 'দিনমজুর / শ্রমিক',
    ta: 'தினக்கூலித் தொழிலாளி',
    te: 'రోజువారీ కూలీ',
    gu: 'દૈનિક મજૂર',
    kn: 'ದಿನಗೂಲಿ ಕಾರ್ಮಿಕ',
    pa: 'ਦਿਹਾੜੀਦਾਰ ਮਜ਼ਦੂਰ'
  },
  salaried_private: {
    en: 'Employed (Private / Salaried)',
    hi: 'नौकरीपेशा (निजी क्षेत्र)',
    mr: 'खाजगी नोकरी / पगारदार',
    bn: 'বেসরকারি চাকরিজীবী',
    ta: 'தனியார் ஊழியர்',
    te: 'ప్రైవేట్ ఉద్యోగి',
    gu: 'ખાનગી નોકરીયાત',
    kn: 'ಖಾಸಗಿ ನೌಕರ',
    pa: 'ਪ੍ਰਾਈਵੇਟ ਨੌਕਰੀਪੇਸ਼ਾ'
  },
  salaried_govt: {
    en: 'Government Employee',
    hi: 'सरकारी कर्मचारी',
    mr: 'शासकीय कर्मचारी',
    bn: 'সরকারি কর্মচারী',
    ta: 'அரசு ஊழியர்',
    te: 'ప్రభుత్వ ఉద్యోగి',
    gu: 'સરકારી કર્મચારી',
    kn: 'ಸರ್ಕಾರಿ ನೌಕರ',
    pa: 'ਸਰਕਾਰੀ ਕਰਮਚਾਰੀ'
  },
  unemployed: {
    en: 'Unemployed / Job Seeker',
    hi: 'बेरोज़गार / रोजगार की तलाश में',
    mr: 'बेरोजगार / नोकरी शोधत असलेले',
    bn: 'বেকার / কর্মপ্রার্থী',
    ta: 'வேலையற்றவர்',
    te: 'నిరుద్యోగి',
    gu: 'બેરોજગાર',
    kn: 'ನಿರುದ್ಯೋಗಿ',
    pa: 'ਬੇਰੁਜ਼ਗਾਰ'
  },
  self_employed: {
    en: 'Self-Employed / Business Owner',
    hi: 'स्वरोजगार / व्यवसाय मालिक',
    mr: 'स्वयंरोजगार / व्यवसाय',
    bn: 'স্বনিযুক্ত / ব্যবসায়ী',
    ta: 'சுயதொழில் / வணிகர்',
    te: 'స్వయం ఉపాధి / వ్యాపారి',
    gu: 'સ્વરોજગાર / વ્યવસાયી',
    kn: 'ಸ್ವಯಂ ಉದ್ಯೋಗಿ / ವ್ಯಾಪಾರಿ',
    pa: 'ਸਵੈ-ਰੁਜ਼ਗਾਰ / ਵਪਾਰੀ'
  },
  homemaker: {
    en: 'Homemaker',
    hi: 'गृहिणी',
    mr: 'गृहिणी',
    bn: 'গৃহবধূ',
    ta: 'இல்லத்தரசி',
    te: 'గృహిణి',
    gu: 'ગૃહિણી',
    kn: 'ಗೃಹಿಣಿ',
    pa: 'ਘਰੇਲੂ ਔਰਤ'
  },
  senior_citizen: {
    en: 'Senior Citizen (60+)',
    hi: 'वरिष्ठ नागरिक (60+)',
    mr: 'ज्येष्ठ नागरिक (६०+)',
    bn: 'প্রবীণ নাগরিক (৬০+)',
    ta: 'மூத்த குடிமகன் (60+)',
    te: 'సీనియర్ సిటిజన్ (60+)',
    gu: 'વરિષ્ઠ નાગરિક (60+)',
    kn: 'ಹಿರಿಯ ನಾಗರಿಕ (60+)',
    pa: 'ਸੀਨੀਅਰ ਸਿਟੀਜ਼ਨ (60+)'
  },
  other: {
    en: 'Other',
    hi: 'अन्य',
    mr: 'इतर',
    bn: 'অন্যান্য',
    ta: 'மற்றவை',
    te: 'ఇతర',
    gu: 'અન્ય',
    kn: 'ಇತರೆ',
    pa: 'ਹੋਰ'
  },
  any: {
    en: 'Any',
    hi: 'कोई भी',
    mr: 'कोणतेही',
    bn: 'যেকোনো',
    ta: 'எதுவும்',
    te: 'ఏదైనా',
    gu: 'કોઈપણ',
    kn: 'ಯಾವುದಾದರೂ',
    pa: 'ਕੋਈ ਵੀ'
  }
};

export function getLocalizedOccupation(occ: string | undefined, lang: LanguageCode): string {
  if (!occ) return '';
  const entry = OCCUPATION_TRANSLATIONS[occ];
  return entry ? (entry[lang] || entry.en) : occ.replace(/_/g, ' ');
}

export const EDUCATION_TRANSLATIONS: Record<string, Partial<Record<LanguageCode, string>> & { en: string }> = {
  below_10th: {
    en: 'Below Class 10',
    hi: 'कक्षा 10 से कम',
    mr: '१० वी पेक्षा कमी',
    bn: 'দশম শ্রেণির নিচে',
    ta: '10-ஆம் வகுப்பிற்குக் கீழ்',
    te: '10వ తరగతి కంటే తక్కువ',
    gu: 'ધોરણ 10 થી નીચે',
    kn: '10ನೇ ತರಗತಿಗಿಂತ ಕಡಿಮೆ',
    pa: '10ਵੀਂ ਤੋਂ ਘੱਟ'
  },
  '10th_pass': {
    en: '10th Pass',
    hi: '10वीं पास',
    mr: '१० वी उत्तीर्ण',
    bn: 'দশম শ্রেণি পাস',
    ta: '10-ஆம் வகுப்பு தேர்ச்சி',
    te: '10వ తరగతి ఉత్తీర్ణత',
    gu: 'ધોરણ 10 પાસ',
    kn: '10ನೇ ತರಗತಿ ಪಾಸ್',
    pa: '10ਵੀਂ ਪਾਸ'
  },
  '11th_pass': {
    en: '11th Class / Intermediate',
    hi: 'कक्षा 11',
    mr: '११ वी',
    bn: 'একাদশ শ্রেণি',
    ta: '11-ஆம் வகுப்பு',
    te: '11వ తరగతి',
    gu: 'ધોરણ 11',
    kn: '11ನೇ ತರಗತಿ',
    pa: '11ਵੀਂ ਜਮਾਤ'
  },
  '12th_pass': {
    en: '12th Pass',
    hi: '12वीं पास',
    mr: '१२ वी उत्तीर्ण',
    bn: 'দ্বাদশ শ্রেণি পাস',
    ta: '12-ஆம் வகுப்பு தேர்ச்சி',
    te: '12వ తరగతి ఉత్తీర్ణత',
    gu: 'ધોરણ 12 પાસ',
    kn: '12ನೇ ತರಗತಿ ಪಾಸ್',
    pa: '12ਵੀਂ ਪਾਸ'
  },
  diploma: {
    en: 'Polytechnic / Diploma',
    hi: 'पॉलिटेक्निक / डिप्लोमा',
    mr: 'पॉलिटेक्निक / डिप्लोमा',
    bn: 'পলিটেকনিক / ডিপ্লোমা',
    ta: 'பாலிடெக்னிக் / டிப்ளமோ',
    te: 'పాలిటెక్నిక్ / డిప్లొమా',
    gu: 'પોલિટેકનિક / ડિપ્લોમા',
    kn: 'ಪಾಲಿಟೆಕ್ನಿಕ್ / ಡಿಪ್ಲೊಮಾ',
    pa: 'ਪੌਲੀਟੈਕਨਿਕ / ਡਿਪਲੋਮਾ'
  },
  undergraduate: {
    en: 'Undergraduate (Degree / B.Tech)',
    hi: 'स्नातक (डिग्री / बी.टेक)',
    mr: 'पदवी (डिग्री / बी.टेक)',
    bn: 'স্নাতক (ডিগ্রি / বি.টেক)',
    ta: 'இளங்கலை (பட்டம் / B.Tech)',
    te: 'డిగ్రీ / బి.టెక్',
    gu: 'સ્નાતક (ડિગ્રી / B.Tech)',
    kn: 'ಪದವಿ (B.Tech / ಪದವಿ)',
    pa: 'ਗ੍ਰੈਜੂਏਟ (ਡਿਗਰੀ / ਬੀ.ਟੈੱਕ)'
  },
  postgraduate: {
    en: 'Postgraduate (PG / Masters)',
    hi: 'स्नातकोत्तर (पीजी / मास्टर्स)',
    mr: 'पदव्युत्तर (PG / Masters)',
    bn: 'স্নাতকোত্তর (মাস্টার্স)',
    ta: 'முதுகலை (PG / Masters)',
    te: 'పోస్ట్ గ్రాడ్యుయేట్ (PG)',
    gu: 'અનુસ્નાતક (PG / Masters)',
    kn: 'ಸ್ನಾತಕೋತ್ತರ (PG / Masters)',
    pa: 'ਪੋਸਟ ਗ੍ਰੈਜੂਏਟ (PG / Masters)'
  },
  phd: {
    en: 'PhD / Research',
    hi: 'पीएचडी / शोध',
    mr: 'पीएचडी / संशोधन',
    bn: 'পিএইচডি / গবেষণা',
    ta: 'பிஎச்டி / ஆராய்ச்சி',
    te: 'పీహెచ్‌డీ / పరిశోధన',
    gu: 'પીએચડી / સંશોધન',
    kn: 'ಪಿಎಚ್‌ಡಿ / ಸಂಶೋಧನೆ',
    pa: 'ਪੀ.ਐੱਚ.ਡੀ. / ਖੋਜ'
  },
  vocational: {
    en: 'Vocational / ITI',
    hi: 'व्यावसायिक / आईटीआई',
    mr: 'व्यावसायिक / आयटीआय',
    bn: 'বৃত্তিমূলক / আইটিআই',
    ta: 'தொழிற்பயிற்சி / ITI',
    te: 'వృత్తి విద్యా / ITI',
    gu: 'વ્યાવસાયિક / ITI',
    kn: 'ವೃತ್ತಿಪರ / ITI',
    pa: 'ਵੋਕੇਸ਼ਨਲ / ਆਈ.ਟੀ.ਆਈ.'
  },
  any: {
    en: 'Any',
    hi: 'कोई भी',
    mr: 'कोणतेही',
    bn: 'যেকোনো',
    ta: 'எதுவும்',
    te: 'ఏదైనా',
    gu: 'કોઈપણ',
    kn: 'ಯಾವುದಾದರೂ',
    pa: 'ਕੋਈ ਵੀ'
  }
};

export function getLocalizedEducation(edu: string | undefined, lang: LanguageCode): string {
  if (!edu) return '';
  const entry = EDUCATION_TRANSLATIONS[edu];
  return entry ? (entry[lang] || entry.en) : edu.replace(/_/g, ' ');
}

export const RATION_CARD_TRANSLATIONS: Record<string, Partial<Record<LanguageCode, string>> & { en: string }> = {
  None: {
    en: 'No Ration Card / General APL',
    hi: 'कोई राशन कार्ड नहीं / सामान्य एपीएल',
    mr: 'रेशन कार्ड नाही / सर्वसाधारण APL',
    bn: 'রেশন কার্ড নেই / সাধারণ এপিএল',
    ta: 'ரேஷன் கார்டு இல்லை / பொது APL',
    te: 'రేషన్ కార్డ్ లేదు / సాధారణ APL',
    gu: 'રેશન કાર્ડ નથી / સામાન્ય APL',
    kn: 'ಪಡಿತರ ಚೀಟಿ ಇಲ್ಲ / ಸಾಮಾನ್ಯ APL',
    pa: 'ਕੋਈ ਰਾਸ਼ਨ ਕਾਰਡ ਨਹੀਂ / ਆਮ APL'
  },
  BPL: {
    en: 'BPL Card (Below Poverty Line)',
    hi: 'बीपीएल कार्ड (गरीबी रेखा से नीचे)',
    mr: 'BPL कार्ड (दारिद्र्यरेषेखालील)',
    bn: 'বিপিএল কার্ড (দারিদ্র্যসীমার নিচে)',
    ta: 'BPL கார்டு (வறுமைக் கோட்டுக்குக் கீழ்)',
    te: 'BPL కార్డ్ (దారిద్ర్య రేఖకు దిగువన)',
    gu: 'BPL કાર્ડ (ગરીબી રેખા નીચે)',
    kn: 'BPL ಕಾರ್ಡ್ (ಬಡತನ ರೇಖೆಗಿಂತ ಕೆಳಗೆ)',
    pa: 'BPL ਕਾਰਡ (ਗਰੀਬੀ ਰੇਖਾ ਤੋਂ ਹੇਠਾਂ)'
  },
  AAY: {
    en: 'Antyodaya Anna Yojana (AAY)',
    hi: 'अंत्योदय अन्न योजना (AAY / लाल कार्ड)',
    mr: 'अंत्योदय अन्न योजना (AAY)',
    bn: 'অন্ত্যোদয় অন্ন যোজনা (AAY)',
    ta: 'அந்த்யோதயா அன்ன யோஜனா (AAY)',
    te: 'అంత్యోదయ అన్న యోజన (AAY)',
    gu: 'અંત્યોદય અન્ન યોજના (AAY)',
    kn: 'ಅಂತ್ಯೋದಯ ಅನ್ನ ಯೋಜನೆ (AAY)',
    pa: 'ਅੰਤਯੋਦਿਆ ਅੰਨ ਯੋਜਨਾ (AAY)'
  },
  APL: {
    en: 'Above Poverty Line (APL)',
    hi: 'गरीबी रेखा से ऊपर (APL)',
    mr: 'दारिद्र्यरेषेवरील (APL)',
    bn: 'দারিদ্র্যসীমার উপরে (APL)',
    ta: 'வறுமைக் கோட்டுக்கு மேல் (APL)',
    te: 'దారిద్ర్య రేఖకు ఎగువన (APL)',
    gu: 'ગરીબી રેખા ઉપર (APL)',
    kn: 'ಬಡತನ ರೇಖೆಗಿಂತ ಮೇಲೆ (APL)',
    pa: 'ਗਰੀਬੀ ਰੇਖਾ ਤੋਂ ਉੱਪਰ (APL)'
  }
};

export function getLocalizedRationCard(card: string | undefined, lang: LanguageCode): string {
  if (!card) return '';
  const entry = RATION_CARD_TRANSLATIONS[card];
  return entry ? (entry[lang] || entry.en) : card;
}

export const SCHEME_CATEGORY_TRANSLATIONS: Record<string, Partial<Record<LanguageCode, string>> & { en: string }> = {
  ALL: {
    en: 'ALL',
    hi: 'सभी',
    mr: 'सर्व',
    bn: 'সব',
    ta: 'அனைத்தும்',
    te: 'అన్నీ',
    gu: 'બધા',
    kn: 'ಎಲ್ಲಾ',
    pa: 'ਸਾਰੇ'
  },
  Scholarship: {
    en: 'Scholarship',
    hi: 'छात्रवृत्ति',
    mr: 'शिष्यवृत्ती',
    bn: 'বৃত্তি',
    ta: 'கல்வி உதவித்தொகை',
    te: 'స్కాలర్‌షిప్',
    gu: 'શિષ્યવૃત્તિ',
    kn: 'ವಿದ್ಯಾರ್ಥಿವೇತನ',
    pa: 'ਵਜ਼ੀਫ਼ਾ'
  },
  Agriculture: {
    en: 'Agriculture',
    hi: 'कृषि',
    mr: 'कृषी',
    bn: 'কৃষি',
    ta: 'வேளாண்மை',
    te: 'వ్యవసాయం',
    gu: 'કૃષિ',
    kn: 'ಕೃಷಿ',
    pa: 'ਖੇਤੀਬਾੜੀ'
  },
  Healthcare: {
    en: 'Healthcare',
    hi: 'स्वास्थ्य सेवा',
    mr: 'आरोग्य सेवा',
    bn: 'স্বাস্থ্যসেবা',
    ta: 'மருத்துவம்',
    te: 'ఆరోగ్య సంరక్షణ',
    gu: 'આરોગ્ય સેવા',
    kn: 'ಆರೋಗ್ಯ ಸೇವೆ',
    pa: 'ਸਿਹਤ ਸੇਵਾ'
  },
  Housing: {
    en: 'Housing',
    hi: 'आवास',
    mr: 'गृहनिर्माण',
    bn: 'আবাসন',
    ta: 'வீட்டுவசதி',
    te: 'గృహనిర్మాణం',
    gu: 'આવાસ',
    kn: 'ವಸತಿ',
    pa: 'ਰਿਹਾਇਸ਼'
  },
  Livelihood: {
    en: 'Livelihood',
    hi: 'आजीविका',
    mr: 'उपजीविका',
    bn: 'জীবিকা',
    ta: 'வாழ்வாதாரம்',
    te: 'జీవనోపాధి',
    gu: 'આજીવિકા',
    kn: 'ಜೀವನೋಪಾಯ',
    pa: 'ਰੋਜ਼ੀ-ਰੋਟੀ'
  },
  'Social Security': {
    en: 'Social Security',
    hi: 'सामाजिक सुरक्षा',
    mr: 'सामाजिक सुरक्षा',
    bn: 'সামাজিক সুরক্ষা',
    ta: 'சமூகப் பாதுகாப்பு',
    te: 'సామాజిక భద్రత',
    gu: 'સામાજિક સુરક્ષા',
    kn: 'ಸಾಮಾಜಿಕ ಭದ್ರತೆ',
    pa: 'ਸਮਾਜਿਕ ਸੁਰੱਖਿਆ'
  },
  'Women & Child': {
    en: 'Women & Child',
    hi: 'महिला एवं बाल विकास',
    mr: 'महिला व बाल कल्याण',
    bn: 'নারী ও শিশু কল্যাণ',
    ta: 'பெண்கள் & குழந்தைகள்',
    te: 'మహిళా & శిశు సంక్షేమం',
    gu: 'મહિલા અને બાળ કલ્યાણ',
    kn: 'ಮಹಿಳಾ ಮತ್ತು ಮಕ್ಕಳ ಕಲ್ಯಾಣ',
    pa: 'ਮਹਿਲਾ ਅਤੇ ਬਾਲ ਭਲਾਈ',
    ml: 'സ്ത്രീ & ശിശു ക്ഷേമം'
  },
  'Skill & Employment': {
    en: 'Skill & Employment',
    hi: 'कौशल एवं रोजगार',
    mr: 'कौशल्य व रोजगार',
    bn: 'দক্ষতা ও কর্মসংস্থান',
    ta: 'திறன் & வேலைவாய்ப்பு',
    te: 'నైపుణ్యం & ఉపాధి',
    gu: 'કૌશલ્ય અને રોજગાર',
    kn: 'ಕೌಶಲ್ಯ ಮತ್ತು ಉದ್ಯೋಗ',
    pa: 'ਹੁਨਰ ਅਤੇ ਰੁਜ਼ਗਾਰ',
    ml: 'നൈപുണ്യവും തൊഴിലും'
  },
  Pension: {
    en: 'Pension',
    hi: 'पेंशन योजनाएं',
    mr: 'निवृत्तीवेतन',
    bn: 'পেনশন প্রকল্প',
    ta: 'ஓய்வூதியம்',
    te: 'పెన్షన్ పథకాలు',
    gu: 'પેન્શન યોજના',
    kn: 'ಪಿಂಚಣಿ ಯೋಜನೆ',
    pa: 'ਪੈਨਸ਼ਨ ਸਕੀਮਾਂ',
    ml: 'പെൻഷൻ പദ്ധതികൾ'
  },
  'Disability Assistance': {
    en: 'Disability Assistance',
    hi: 'दिव्यांग सहायता',
    mr: 'दिव्यांग सहाय्य',
    bn: 'প্রতিবন্ধী সহায়তা',
    ta: 'மாற்றுத்திறனாளி உதவி',
    te: 'దివ్యాంగుల సహాయం',
    gu: 'દિવ્યાંગ સહાય',
    kn: 'ದಿವ್ಯಾಂಗರ ನೆರವು',
    pa: 'ਦਿਵਿਆਂਗ ਸਹਾਇਤਾ',
    ml: 'ഭിന്നശേഷി സഹായം'
  },
  'MSME & Business': {
    en: 'MSME & Business',
    hi: 'एमएसएमई एवं व्यवसाय',
    mr: 'एमएसएमई व व्यवसाय',
    bn: 'এমএসএমই ও ব্যবসা',
    ta: 'குறு, சிறு தொழில் & வணிகம்',
    te: 'ఎంఎస్‌ఎంఈ & వ్యాపారం',
    gu: 'એમએસએમઈ અને વ્યવસાય',
    kn: 'ಎಂಎಸ್‌ಎಂಇ ಮತ್ತು ವ್ಯಾಪಾರ',
    pa: 'MSME ਅਤੇ ਕਾਰੋਬਾਰ',
    ml: 'MSME & ബിസിനസ്സ്'
  },
  'Rural & Tribal Welfare': {
    en: 'Rural & Tribal Welfare',
    hi: 'ग्रामीण एवं जनजातीय कल्याण',
    mr: 'ग्रामीण व आदिवासी कल्याण',
    bn: 'গ্রামীণ ও আদিবাসী কল্যাণ',
    ta: 'கிராமப்புற & பழங்குடியினர் நலன்',
    te: 'గ్రామీణ & గిరిజన సంక్షేమం',
    gu: 'ગ્રામીણ અને આદિજાતિ કલ્યાણ',
    kn: 'ಗ್ರಾಮೀಣ ಮತ್ತು ಬುಡಕಟ್ಟು ಕಲ್ಯಾಣ',
    pa: 'ਪੇਂਡੂ ਅਤੇ ਕਬਾਇਲੀ ਭਲਾਈ',
    ml: 'ഗ്രാമീണ & ഗോത്രവർഗ്ഗ ക്ഷേമം'
  },
  'Food & Nutrition': {
    en: 'Food & Nutrition',
    hi: 'खाद्य एवं पोषण',
    mr: 'अन्न व पोषण',
    bn: 'খাদ্য ও পুষ্টি',
    ta: 'உணவு & ஊட்டச்சத்து',
    te: 'ఆహారం & పోషకాహారం',
    gu: 'અન્ન અને પોષણ',
    kn: 'ಆಹಾರ ಮತ್ತು ಪೋಷಣೆ',
    pa: 'ਖੁਰਾਕ ਅਤੇ ਪੋਸ਼ਣ',
    ml: 'ഭക്ഷണവും പോഷകാഹാരവും'
  },
  'Labour Welfare': {
    en: 'Labour Welfare',
    hi: 'श्रम एवं कामगार कल्याण',
    mr: 'कामगार कल्याण',
    bn: 'শ্রমিক কল্যাণ',
    ta: 'தொழிலாளர் நலன்',
    te: 'కార్మిక సంక్షేమం',
    gu: 'શ્રમિક કલ્યાણ',
    kn: 'ಕಾರ್ಮಿಕ ಕಲ್ಯಾಣ',
    pa: 'ਕਿਰਤ ਭਲਾਈ',
    ml: 'തൊഴിലാളി ക്ഷേമം'
  }
};

export function getLocalizedSchemeCategory(cat: string, lang: LanguageCode): string {
  const entry = SCHEME_CATEGORY_TRANSLATIONS[cat];
  return entry ? (entry[lang] || entry.en) : cat;
}

export const JURISDICTION_TRANSLATIONS: Record<string, Partial<Record<LanguageCode, string>> & { en: string }> = {
  'Central (PAN India)': {
    en: 'Central (PAN India)',
    hi: 'केंद्रीय (अखिल भारतीय)',
    mr: 'केंद्रीय (संपूर्ण भारत)',
    bn: 'কেন্দ্রীয় (সমগ্র ভারত)',
    ta: 'மத்திய அரசு (அகில இந்தியா)',
    te: 'కేంద్ర ప్రభుత్వం (దేశవ్యాప్తంగా)',
    gu: 'કેન્દ્રીય (સમગ્ર ભારત)',
    kn: 'ಕೇಂದ್ರ (ಅಖಿಲ ಭಾರತ)',
    pa: 'ਕੇਂਦਰੀ (ਸਮੁੱਚਾ ਭਾਰਤ)',
    ml: 'കേന്ദ്ര സർക്കാർ (ഇന്ത്യ മുഴുവൻ)'
  },
  State: {
    en: 'State',
    hi: 'राज्य सरकार',
    mr: 'राज्य शासन',
    bn: 'রাজ্য সরকার',
    ta: 'மாநில அரசு',
    te: 'రాష్ట్ర ప్రభుత్వం',
    gu: 'રાજ્ય સરકાર',
    kn: 'ರಾಜ್ಯ ಸರ್ಕಾರ',
    pa: 'ਰਾਜ ਸਰਕਾਰ',
    ml: 'സംസ്ഥാന സർക്കാർ'
  },
  'Union Territory': {
    en: 'Union Territory',
    hi: 'केंद्र शासित प्रदेश',
    mr: 'केंद्रशासित प्रदेश',
    bn: 'কেন্দ্রশাসিত অঞ্চল',
    ta: 'யூனியன் பிரதேசம்',
    te: 'కేంద్రపాలిత ప్రాంతం',
    gu: 'કેન્દ્રશાસિત પ્રદેશ',
    kn: 'ಕೇಂದ್ರಾಡಳಿತ ಪ್ರದೇಶ',
    pa: 'ਕੇਂਦਰ ਸ਼ਾਸਤ ਪ੍ਰਦੇਸ਼',
    ml: 'കേന്ദ്രഭരണ പ്രദേശം'
  }
};

export function getLocalizedJurisdiction(jurisdiction: string, lang: LanguageCode): string {
  const entry = JURISDICTION_TRANSLATIONS[jurisdiction];
  return entry ? (entry[lang] || entry.en) : jurisdiction;
}
