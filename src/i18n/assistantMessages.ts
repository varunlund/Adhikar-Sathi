import { LanguageCode, EligibilityStatus } from '../types';

export interface AssistantLocaleStrings {
  privacyViolation: string;
  unrelatedRedirect: string;
  ambiguousClarification: string;

  generalFollowUps: string[];
  schemeApplyQ: string;
  schemeDocsQ: string;
  schemeWhyEligibleQ: string;
  schemeMoreInfoQ: string;
  schemeWhyNotMatchQ: string;
  schemeMissingDocQ: string;
  schemePortalQ: string;

  // Fast questionnaire next questions (server fallback)
  fqStateQuestion: string;
  fqStateOptions: string[];
  fqIncomeQuestion: string;
  fqIncomeOptions: string[];
  fqCategoryQuestion: string;
  fqAgeQuestion: string;
  fqOccupationQuestion: string;
  fqOccupationOptions: string[];
  fqCompleteQuestion: string;
  fqCompleteOptions: string[];

  // Server chat fallbacks
  chatFallbackDocsHeader: string;
  chatFallbackApplyPortal: string;
  chatFallbackProcedureHeader: string;
  chatFallbackOfficialPortalLabel: string;
  chatFallbackEvalStatus: string;
  chatFallbackVerifiedCriteria: string;
  chatFallbackUnverifiedInfo: string;
  chatFallbackEvalNote: string;
  chatFallbackOverview: string;
  chatFallbackBenefitsLabel: string;
  chatFallbackWelcome: string;
  chatFallbackError: string;
  statusLikelyEligible: string;
  statusMoreInfoRequired: string;
  statusDoesNotMatch: string;
  docFallbackSummary: string;
}

const ASST_EN: AssistantLocaleStrings = {
  privacyViolation:
    "For citizen privacy and security, ADHIKAAR SAATHI never exposes other citizens' profiles or private account data. You can only access your own profile and saved schemes. Also, never share passwords, OTPs, or bank PINs.",
  unrelatedRedirect:
    "I'm your ADHIKAAR SAATHI Government Scheme Assistant. I can help you understand government schemes, eligibility, required documents, benefits, and application procedures. Would you like help with a scheme?",
  ambiguousClarification:
    'Could you please specify which government scheme, certificate (such as an Income or Caste certificate), or type of citizen support (education, farming, healthcare, housing, or pension) you would like assistance with?',

  generalFollowUps: [
    'How to obtain an Income Certificate?',
    'What is DBT and Aadhaar seeding?',
    'Which scholarships exist for college students?',
    'What schemes are available for small farmers?'
  ],
  schemeApplyQ: 'How do I apply for this scheme?',
  schemeDocsQ: 'Which documents will I need?',
  schemeWhyEligibleQ: 'Why am I eligible for this scheme?',
  schemeMoreInfoQ: 'What information is needed to confirm my eligibility?',
  schemeWhyNotMatchQ: 'Why does my profile not match this scheme?',
  schemeMissingDocQ: "What if I don't have one of these documents?",
  schemePortalQ: 'Where can I apply officially?',

  fqStateQuestion: 'Please specify your state of residence or select from below:',
  fqStateOptions: ['Uttar Pradesh', 'Maharashtra', 'Bihar', 'Rajasthan', 'Madhya Pradesh', 'Other State'],
  fqIncomeQuestion: 'What is your approximate annual household income?',
  fqIncomeOptions: ['Below ₹1 Lakh', '₹1.5 Lakh – ₹2.5 Lakh', '₹2.5 Lakh – ₹5 Lakh', '₹5 Lakh – ₹8 Lakh', '₹8 Lakh+'],
  fqCategoryQuestion: 'Which social category do you belong to? (Needed for accurate scheme benefits)',
  fqAgeQuestion: "What is the beneficiary's age in years?",
  fqOccupationQuestion: 'What is your primary current occupation or status?',
  fqOccupationOptions: ['Student', 'Farmer', 'Artisan / Craftsman', 'Street Vendor', 'Self Employed'],
  fqCompleteQuestion: 'All primary parameters discovered! Would you like to view your matching government schemes now?',
  fqCompleteOptions: ['Yes, View Schemes', 'Edit Details'],

  chatFallbackDocsHeader: '**{name}** required key documents:',
  chatFallbackApplyPortal: 'Apply on the official portal at: {url}',
  chatFallbackProcedureHeader: '**{name}** Application Procedure:',
  chatFallbackOfficialPortalLabel: 'Official Portal: {url}',
  chatFallbackEvalStatus: 'Your evaluation status: **{status}** (evaluated by the rule engine).',
  chatFallbackVerifiedCriteria: 'Verified criteria:',
  chatFallbackUnverifiedInfo: 'Unverified conditions:',
  chatFallbackEvalNote: 'Note: Final sanction requires document verification on the official portal.',
  chatFallbackOverview: '**{name}** eligibility overview:',
  chatFallbackBenefitsLabel: 'Benefits: {benefit}',
  chatFallbackWelcome:
    'Welcome to ADHIKAAR SAATHI Government Scheme Assistant. To learn about Income Certificates, Caste Certificates, or any Central/State welfare scheme (such as PM-KISAN, Ayushman Bharat, or Post-Matric Scholarships), please ask your question or select an active scheme.',
  chatFallbackError: 'Sorry, unable to process your request at the moment. Please try again.',
  statusLikelyEligible: 'Likely Eligible',
  statusMoreInfoRequired: 'More Information Required',
  statusDoesNotMatch: 'Does Not Currently Match',
  docFallbackSummary: 'Aadhaar Card identified. Extracted Name, Age, Gender, and State domicile.'
};

const ASST_HI: AssistantLocaleStrings = {
  privacyViolation:
    'नागरिक गोपनीयता और सुरक्षा के तहत, अधिकार साथी किसी अन्य नागरिक या उपयोगकर्ता का व्यक्तिगत डेटा साझा नहीं करता है। आप केवल अपनी व्यक्तिगत प्रोफ़ाइल और सहेजी गई योजनाएं देख सकते हैं। कृपया अपना पासवर्ड, ओटीपी या बैंक पिन कभी साझा न करें।',
  unrelatedRedirect:
    'मैं आपका अधिकार साथी सरकारी योजना सहायक हूँ। मैं आपको सरकारी योजनाओं, पात्रता, आवश्यक दस्तावेज़ों, लाभों और आवेदन प्रक्रियाओं को समझने में मदद कर सकता हूँ। क्या आप किसी सरकारी योजना या प्रमाण पत्र के बारे में जानना चाहते हैं?',
  ambiguousClarification:
    'कृपया बताएं कि आप किस सरकारी योजना, प्रमाण पत्र (जैसे आय या जाति प्रमाण पत्र), या कल्याणकारी सहायता (शिक्षा, कृषि, स्वास्थ्य, आवास, या पेंशन) के बारे में जानकारी चाहते हैं?',

  generalFollowUps: [
    'आय प्रमाण पत्र (Income Certificate) कैसे बनवाएं?',
    'डीबीटी (DBT) और आधार सीडिंग क्या है?',
    'कॉलेज छात्रों के लिए कौन सी छात्रवृत्तियां हैं?',
    'किसानों के लिए कौन सी सरकारी योजनाएं उपलब्ध हैं?'
  ],
  schemeApplyQ: 'इस योजना के लिए आवेदन कैसे करें?',
  schemeDocsQ: 'आवेदन हेतु कौन से दस्तावेज़ आवश्यक हैं?',
  schemeWhyEligibleQ: 'मेरी प्रोफ़ाइल इस योजना के लिए पात्र क्यों है?',
  schemeMoreInfoQ: 'पात्रता पक्की करने के लिए कौन सी जानकारी चाहिए?',
  schemeWhyNotMatchQ: 'मेरी प्रोफ़ाइल इस योजना से मेल क्यों नहीं खाती?',
  schemeMissingDocQ: 'यदि कोई दस्तावेज़ उपलब्ध न हो तो क्या करें?',
  schemePortalQ: 'आधिकारिक आवेदन पोर्टल का लिंक क्या है?',

  fqStateQuestion: 'कृपया अपना गृह राज्य बताएं या नीचे से चुनें:',
  fqStateOptions: ['उत्तर प्रदेश', 'महाराष्ट्र', 'बिहार', 'राजस्थान', 'मध्य प्रदेश', 'अन्य राज्य'],
  fqIncomeQuestion: 'आपके परिवार की कुल वार्षिक आय कितनी है?',
  fqIncomeOptions: ['₹1 लाख से कम', '₹1.5 लाख – ₹2.5 लाख', '₹2.5 लाख – ₹5 लाख', '₹5 लाख – ₹8 लाख', '₹8 लाख+'],
  fqCategoryQuestion: 'आप किस सामाजिक श्रेणी से संबंध रखते हैं? (छात्रवृत्ति व लाभ नियमों हेतु आवश्यक)',
  fqAgeQuestion: 'लाभार्थी की उम्र (वर्षों में) कितनी है?',
  fqOccupationQuestion: 'वर्तमान मुख्य व्यवसाय या स्थिति क्या है?',
  fqOccupationOptions: ['छात्र', 'किसान', 'कारीगर / शिल्पकार', 'रेहड़ी-पटरी विक्रेता', 'स्वरोजगार'],
  fqCompleteQuestion: 'सभी प्राथमिक विवरण प्राप्त हो चुके हैं। क्या आप सरकारी योजनाओं की पात्रता देखना चाहते हैं?',
  fqCompleteOptions: ['हाँ, योजनाएं दिखाएं', 'विवरण में सुधार करें'],

  chatFallbackDocsHeader: '**{name}** हेतु आवश्यक मुख्य दस्तावेज़:',
  chatFallbackApplyPortal: 'आधिकारिक पोर्टल पर आवेदन करने हेतु: {url}',
  chatFallbackProcedureHeader: '**{name}** आवेदन प्रक्रिया:',
  chatFallbackOfficialPortalLabel: 'आधिकारिक पोर्टल: {url}',
  chatFallbackEvalStatus: 'आपकी प्रोफ़ाइल स्थिति: **{status}** (नियम इंजन द्वारा मूल्यांकित)।',
  chatFallbackVerifiedCriteria: 'सत्यापित शर्तें:',
  chatFallbackUnverifiedInfo: 'अपुष्ट जानकारी:',
  chatFallbackEvalNote: 'नोट: अंतिम स्वीकृति आधिकारिक पोर्टल पर सत्यापन के बाद ही होती है।',
  chatFallbackOverview: '**{name}** के पात्रता नियम:',
  chatFallbackBenefitsLabel: 'लाभ: {benefit}',
  chatFallbackWelcome:
    'अधिकार साथी सरकारी योजना सहायक में आपका स्वागत है। आय प्रमाण पत्र, जाति प्रमाण पत्र या किसी भी सरकारी योजना (जैसे पीएम किसान, आयुष्मान भारत, छात्रवृत्ति) के बारे में पूछने के लिए कोई योजना चुनें या प्रश्न लिखें।',
  chatFallbackError: 'माफ़ कीजिए, तकनीकी कारण से उत्तर नहीं मिल सका। कृपया पुनः प्रयास करें।',
  statusLikelyEligible: 'पात्रता की प्रबल संभावना',
  statusMoreInfoRequired: 'अतिरिक्त जानकारी आवश्यक',
  statusDoesNotMatch: 'वर्तमान में मानदंडों से मेल नहीं खाता',
  docFallbackSummary: 'आधार कार्ड की पहचान हुई। नाम, आयु, लिंग और राज्य निवास निकाला गया।'
};

const ASST_MR: AssistantLocaleStrings = {
  privacyViolation:
    'नागरिक गोपनीयता व सुरक्षेसाठी, अधिकार साथी कधीही इतर नागरिकांची वैयक्तिक माहिती उघड करत नाही. तुम्ही फक्त तुमची स्वतःची प्रोफाइल व जतन केलेल्या योजना पाहू शकता. पासवर्ड, OTP किंवा बँक पिन कधीही शेअर करू नका.',
  unrelatedRedirect:
    'मी तुमचा अधिकार साथी सरकारी योजना सहाय्यक आहे. मी तुम्हाला सरकारी योजना, पात्रता, आवश्यक कागदपत्रे, लाभ आणि अर्ज प्रक्रिया समजून घेण्यात मदत करू शकतो. तुम्हाला कोणत्या योजनेबद्दल माहिती हवी आहे?',
  ambiguousClarification:
    'कृपया सांगा की तुम्हाला कोणत्या सरकारी योजनेबद्दल, प्रमाणपत्राबद्दल (जसे की उत्पन्न किंवा जात प्रमाणपत्र), किंवा मदतीबद्दल (शिक्षण, शेती, आरोग्य, घरकुल किंवा पेन्शन) माहिती हवी आहे?',

  generalFollowUps: [
    'उत्पन्नाचा दाखला (Income Certificate) कसा काढावा?',
    'DBT आणि आधार सीडिंग म्हणजे काय?',
    'महाविद्यालयीन विद्यार्थ्यांसाठी कोणत्या शिष्यवृत्ती आहेत?',
    'शेतकऱ्यांसाठी कोणत्या सरकारी योजना उपलब्ध आहेत?'
  ],
  schemeApplyQ: 'या योजनेसाठी अर्ज कसा करावा?',
  schemeDocsQ: 'कोणती कागदपत्रे लागतील?',
  schemeWhyEligibleQ: 'मी या योजनेसाठी पात्र का आहे?',
  schemeMoreInfoQ: 'पात्रता निश्चित करण्यासाठी कोणती माहिती हवी आहे?',
  schemeWhyNotMatchQ: 'माझी प्रोफाइल या योजनेशी का जुळत नाही?',
  schemeMissingDocQ: 'एखादे कागदपत्र नसेल तर काय करावे?',
  schemePortalQ: 'अधिकृतपणे अर्ज कुठे करावा?',

  fqStateQuestion: 'कृपया तुमचे राहण्याचे राज्य निवडा किंवा सांगा:',
  fqStateOptions: ['महाराष्ट्र', 'उत्तर प्रदेश', 'बिहार', 'राजस्थान', 'मध्य प्रदेश', 'इतर राज्य'],
  fqIncomeQuestion: 'तुमच्या कुटुंबाचे वार्षिक उत्पन्न अंदाजे किती आहे?',
  fqIncomeOptions: ['₹१ लाखापेक्षा कमी', '₹१.५ लाख – ₹२.५ लाख', '₹२.५ लाख – ₹५ लाख', '₹५ लाख – ₹८ लाख', '₹८ लाख+'],
  fqCategoryQuestion: 'तुम्ही कोणत्या सामाजिक प्रवर्गात येता? (अचूक योजनेच्या लाभासाठी आवश्यक)',
  fqAgeQuestion: 'लाभार्थ्याचे वय (वर्षांमध्ये) किती आहे?',
  fqOccupationQuestion: 'तुमचा सध्याचा मुख्य व्यवसाय किंवा स्थिती काय आहे?',
  fqOccupationOptions: ['विद्यार्थी', 'शेतकरी', 'कारागीर / हस्तकलाकार', 'फेरीवाला', 'स्वयंरोजगार'],
  fqCompleteQuestion: 'सर्व प्राथमिक माहिती मिळाली आहे! तुम्हाला आता जुळणाऱ्या सरकारी योजना पाहायच्या आहेत का?',
  fqCompleteOptions: ['होय, योजना पहा', 'माहिती बदला'],

  chatFallbackDocsHeader: '**{name}** साठी आवश्यक मुख्य कागदपत्रे:',
  chatFallbackApplyPortal: 'अधिकृत पोर्टलवर अर्ज करण्यासाठी: {url}',
  chatFallbackProcedureHeader: '**{name}** अर्ज प्रक्रिया:',
  chatFallbackOfficialPortalLabel: 'अधिकृत पोर्टल: {url}',
  chatFallbackEvalStatus: 'तुमची पात्रता स्थिती: **{status}** (नियम इंजिनद्वारे तपासलेले).',
  chatFallbackVerifiedCriteria: 'तपासलेले निकष:',
  chatFallbackUnverifiedInfo: 'अपूर्ण माहिती:',
  chatFallbackEvalNote: 'टीप: अंतिम मंजुरी अधिकृत पोर्टलवरील कागदपत्र पडताळणीनंतर दिली जाते.',
  chatFallbackOverview: '**{name}** पात्रता माहिती:',
  chatFallbackBenefitsLabel: 'लाभ: {benefit}',
  chatFallbackWelcome:
    'अधिकार साथी सरकारी योजना सहाय्यकामध्ये स्वागत आहे. उत्पन्न प्रमाणपत्र, जात प्रमाणपत्र किंवा कोणत्याही सरकारी योजनेबद्दल (उदा. पीएम-किसान, आयुष्मान भारत, शिष्यवृत्ती) प्रश्न विचारा किंवा योजना निवडा.',
  chatFallbackError: 'क्षमस्व, तांत्रिक कारणामुळे उत्तर मिळू शकले नाही. कृपया पुन्हा प्रयत्न करा.',
  statusLikelyEligible: 'पात्रतेची शक्यता आहे',
  statusMoreInfoRequired: 'अधिक माहिती आवश्यक',
  statusDoesNotMatch: 'सध्या निकष जुळत नाहीत',
  docFallbackSummary: 'आधार कार्ड ओळखले गेले. नाव, वय, लिंग आणि राज्य अधिवास काढला गेला.'
};

const ASST_BN: AssistantLocaleStrings = {
  privacyViolation:
    'নাগরিক গোপনীয়তা ও নিরাপত্তার জন্য অধিকার সাথী কখনো অন্য নাগরিকের তথ্য প্রকাশ করে না। আপনি শুধু আপনার নিজের প্রোফাইল ও সংরক্ষিত প্রকল্প দেখতে পারবেন। পাসওয়ার্ড, OTP বা ব্যাংক পিন কখনো শেয়ার করবেন না।',
  unrelatedRedirect:
    'আমি আপনার অধিকার সাথী সরকারি প্রকল্প সহায়ক। আমি আপনাকে সরকারি প্রকল্প, যোগ্যতা, প্রয়োজনীয় নথিপত্র, সুবিধা ও আবেদনের পদ্ধতি বুঝতে সাহায্য করতে পারি। আপনি কি কোনো প্রকল্প সম্পর্কে জানতে চান?',
  ambiguousClarification:
    'অনুগ্রহ করে জানান আপনি কোন সরকারি প্রকল্প, শংসাপত্র (যেমন আয় বা জাতিগত শংসাপত্র), বা সহায়তার ধরন (শিক্ষা, কৃষি, স্বাস্থ্য, আবাসন বা পেনশন) সম্পর্কে জানতে চান?',

  generalFollowUps: [
    'আয়ের শংসাপত্র (Income Certificate) কীভাবে পাবেন?',
    'DBT এবং আধার সিডিং কী?',
    'কলেজ শিক্ষার্থীদের জন্য কী কী বৃত্তি আছে?',
    'ক্ষুদ্র কৃষকদের জন্য কী কী সরকারি প্রকল্প রয়েছে?'
  ],
  schemeApplyQ: 'এই প্রকল্পে কীভাবে আবেদন করব?',
  schemeDocsQ: 'কী কী নথিপত্র লাগবে?',
  schemeWhyEligibleQ: 'আমি কেন এই প্রকল্পের জন্য যোগ্য?',
  schemeMoreInfoQ: 'আমার যোগ্যতা নিশ্চিত করতে আর কী তথ্য প্রয়োজন?',
  schemeWhyNotMatchQ: 'আমার প্রোফাইল কেন এই প্রকল্পের সাথে মিলছে না?',
  schemeMissingDocQ: 'এই নথিগুলির কোনোটি না থাকলে কী করব?',
  schemePortalQ: 'অফিসিয়ালি কোথায় আবেদন করব?',

  fqStateQuestion: 'অনুগ্রহ করে আপনার বসবাসের রাজ্য জানান বা নিচ থেকে বেছে নিন:',
  fqStateOptions: ['পশ্চিমবঙ্গ', 'উত্তরপ্রদেশ', 'মহারাষ্ট্র', 'বিহার', 'রাজস্থান', 'অন্যান্য রাজ্য'],
  fqIncomeQuestion: 'আপনার পরিবারের আনুমানিক বার্ষিক আয় কত?',
  fqIncomeOptions: ['₹১ লক্ষের কম', '₹১.৫ লক্ষ – ₹২.৫ লক্ষ', '₹২.৫ লক্ষ – ₹৫ লক্ষ', '₹৫ লক্ষ – ₹৮ লক্ষ', '₹৮ লক্ষ+'],
  fqCategoryQuestion: 'আপনি কোন সামাজিক শ্রেণির অন্তর্গত? (সঠিক প্রকল্প সুবিধার জন্য প্রয়োজন)',
  fqAgeQuestion: 'সুবিধাভোগীর বয়স কত বছর?',
  fqOccupationQuestion: 'আপনার বর্তমান প্রধান পেশা বা অবস্থান কী?',
  fqOccupationOptions: ['শিক্ষার্থী', 'কৃষক', 'কারিগর / শিল্পী', 'রাস্তার হকার', 'স্বনিযুক্ত'],
  fqCompleteQuestion: 'সব প্রাথমিক তথ্য পাওয়া গেছে! আপনি কি এখন আপনার যোগ্য সরকারি প্রকল্পগুলো দেখতে চান?',
  fqCompleteOptions: ['হ্যাঁ, প্রকল্প দেখুন', 'তথ্য সম্পাদনা করুন'],

  chatFallbackDocsHeader: '**{name}**-এর জন্য প্রয়োজনীয় প্রধান নথি:',
  chatFallbackApplyPortal: 'অফিসিয়াল পোর্টালে আবেদন করুন: {url}',
  chatFallbackProcedureHeader: '**{name}** আবেদনের নিয়মাবলী:',
  chatFallbackOfficialPortalLabel: 'অফিসিয়াল পোর্টাল: {url}',
  chatFallbackEvalStatus: 'আপনার মূল্যায়নের অবস্থা: **{status}** (নিয়ম ইঞ্জিন দ্বারা পরীক্ষিত)।',
  chatFallbackVerifiedCriteria: 'যাচাইকৃত শর্তাবলি:',
  chatFallbackUnverifiedInfo: 'অযাচাইকৃত শর্ত:',
  chatFallbackEvalNote: 'বিঃদ্রঃ: অফিসিয়াল পোর্টালে নথি যাচাইয়ের পরেই চূড়ান্ত অনুমোদন হয়।',
  chatFallbackOverview: '**{name}** যোগ্যতার বিবরণ:',
  chatFallbackBenefitsLabel: 'সুবিধা: {benefit}',
  chatFallbackWelcome:
    'অধিকার সাথী সরকারি প্রকল্প সহায়কে স্বাগতম। আয়ের শংসাপত্র, জাতিগত শংসাপত্র বা যেকোনো সরকারি প্রকল্প (যেমন পিএম-কিষান, আয়ুষ্মান ভারত, বৃত্তি) সম্পর্কে জানতে প্রশ্ন করুন বা প্রকল্প নির্বাচন করুন।',
  chatFallbackError: 'দুঃখিত, এই মুহূর্তে উত্তর দেওয়া যাচ্ছে না। অনুগ্রহ করে আবার চেষ্টা করুন।',
  statusLikelyEligible: 'যোগ্য হওয়ার জোরালো সম্ভাবনা',
  statusMoreInfoRequired: 'আরও তথ্য প্রয়োজন',
  statusDoesNotMatch: 'বর্তমানে মিলছে না',
  docFallbackSummary: 'আধার কার্ড শনাক্ত হয়েছে। নাম, বয়স, লিঙ্গ এবং রাজ্য পাওয়া গেছে।'
};

const ASST_TA: AssistantLocaleStrings = {
  privacyViolation:
    'குடிமக்களின் தனியுரிமை மற்றும் பாதுகாப்பிற்காக, அதிகார் சாதி மற்றவர்களின் தனிப்பட்ட தகவல்களை ஒருபோதும் பகிராது. உங்கள் சுயவிவரம் மற்றும் சேமித்த திட்டங்களை மட்டுமே பார்க்க முடியும். கடவுச்சொல், OTP அல்லது வங்கி PIN-ஐப் பகிர வேண்டாம்.',
  unrelatedRedirect:
    'நான் உங்கள் அதிகார் சாதி அரசுத் திட்ட உதவியாளர். அரசுத் திட்டங்கள், தகுதி, தேவையான ஆவணங்கள், நன்மைகள் மற்றும் விண்ணப்பிக்கும் முறைகளைப் புரிந்துகொள்ள உதவுகிறேன். எந்தத் திட்டத்தைப் பற்றி அறிய விரும்புகிறீர்கள்?',
  ambiguousClarification:
    'நீங்கள் எந்த அரசுத் திட்டம், சான்றிதழ் (வருமானம் அல்லது சாதிச் சான்றிதழ் போன்றவை), அல்லது உதவி வகை (கல்வி, விவசாயம், மருத்துவம், வீட்டுவசதி அல்லது ஓய்வூதியம்) குறித்து அறிய விரும்புகிறீர்கள்?',

  generalFollowUps: [
    'வருமானச் சான்றிதழ் (Income Certificate) பெறுவது எப்படி?',
    'DBT மற்றும் ஆதார் இணைப்பு என்றால் என்ன?',
    'கல்லூரி மாணவர்களுக்கு என்னென்ன கல்வி உதவித்தொகைகள் உள்ளன?',
    'சிறு விவசாயிகளுக்கு உள்ள அரசுத் திட்டங்கள் யாவை?'
  ],
  schemeApplyQ: 'இந்தத் திட்டத்திற்கு எப்படி விண்ணப்பிப்பது?',
  schemeDocsQ: 'என்னென்ன ஆவணங்கள் தேவைப்படும்?',
  schemeWhyEligibleQ: 'இந்தத் திட்டத்திற்கு நான் ஏன் தகுதியானவன்?',
  schemeMoreInfoQ: 'என் தகுதியை உறுதிப்படுத்த என்ன தகவல் தேவை?',
  schemeWhyNotMatchQ: 'என் சுயவிவரம் ஏன் இந்தத் திட்டத்துடன் பொருந்தவில்லை?',
  schemeMissingDocQ: 'இந்த ஆவணங்களில் ஒன்று என்னிடம் இல்லையென்றால் என்ன செய்வது?',
  schemePortalQ: 'அதிகாரப்பூர்வமாக எங்கே விண்ணப்பிக்கலாம்?',

  fqStateQuestion: 'தயவுசெய்து உங்கள் வசிக்கும் மாநிலத்தைக் குறிப்பிடவும் அல்லது கீழே தேர்ந்தெடுக்கவும்:',
  fqStateOptions: ['தமிழ்நாடு', 'உத்தரப் பிரதேசம்', 'மகாராஷ்டிரா', 'கர்நாடகா', 'கேரளா', 'மற்ற மாநிலம்'],
  fqIncomeQuestion: 'உங்கள் குடும்பத்தின் ஆண்டு வருமானம் தோராயமாக எவ்வளவு?',
  fqIncomeOptions: ['₹1 லட்சத்திற்கும் கீழ்', '₹1.5 லட்சம் – ₹2.5 லட்சம்', '₹2.5 லட்சம் – ₹5 லட்சம்', '₹5 லட்சம் – ₹8 லட்சம்', '₹8 லட்சம்+'],
  fqCategoryQuestion: 'நீங்கள் எந்த சமூகப் பிரிவைச் சேர்ந்தவர்? (சரியான திட்டப் பலன்களுக்குத் தேவை)',
  fqAgeQuestion: 'பயனாளியின் வயது என்ன?',
  fqOccupationQuestion: 'உங்கள் தற்போதைய முதன்மைத் தொழில் அல்லது நிலை என்ன?',
  fqOccupationOptions: ['மாணவர்', 'விவசாயி', 'கைவினைஞர்', 'சாலையோர வியாபாரி', 'சுயதொழில்'],
  fqCompleteQuestion: 'அனைத்து அடிப்படை விவரங்களும் பெறப்பட்டன! உங்களுக்குப் பொருந்தும் அரசுத் திட்டங்களைப் பார்க்க விரும்புகிறீர்களா?',
  fqCompleteOptions: ['ஆம், திட்டங்களைக் காட்டு', 'விவரங்களைத் திருத்து'],

  chatFallbackDocsHeader: '**{name}** திட்டத்திற்குத் தேவையான முக்கிய ஆவணங்கள்:',
  chatFallbackApplyPortal: 'அதிகாரப்பூர்வ தளத்தில் விண்ணப்பிக்கவும்: {url}',
  chatFallbackProcedureHeader: '**{name}** விண்ணப்பிக்கும் முறை:',
  chatFallbackOfficialPortalLabel: 'அதிகாரப்பூர்வ தளம்: {url}',
  chatFallbackEvalStatus: 'உங்கள் மதிப்பீட்டு நிலை: **{status}** (விதி இயந்திரத்தால் சரிபார்க்கப்பட்டது).',
  chatFallbackVerifiedCriteria: 'சரிபார்க்கப்பட்ட விதிகள்:',
  chatFallbackUnverifiedInfo: 'சரிபார்க்கப்படாத நிபந்தனைகள்:',
  chatFallbackEvalNote: 'குறிப்பு: அதிகாரப்பூர்வ தளத்தில் ஆவணச் சரிபார்ப்பிற்குப் பின்னரே இறுதி ஒப்புதல் வழங்கப்படும்.',
  chatFallbackOverview: '**{name}** தகுதி விவரங்கள்:',
  chatFallbackBenefitsLabel: 'நன்மைகள்: {benefit}',
  chatFallbackWelcome:
    'அதிகார் சாதி அரசுத் திட்ட உதவியாளருக்கு வரவேற்கிறோம். வருமானச் சான்றிதழ், சாதிச் சான்றிதழ் அல்லது அரசுத் திட்டங்கள் (PM-KISAN, ஆயுஷ்மான் பாரத், உதவித்தொகை) குறித்துக் கேட்கத் திட்டத்தைத் தேர்ந்தெடுக்கவும் அல்லது கேள்வி கேட்கவும்.',
  chatFallbackError: 'மன்னிக்கவும், தற்போது உங்கள் கோரிக்கையைச் செயல்படுத்த முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
  statusLikelyEligible: 'தகுதி பெற அதிக வாய்ப்புள்ளது',
  statusMoreInfoRequired: 'கூடுதல் தகவல் தேவை',
  statusDoesNotMatch: 'தற்போது பொருந்தவில்லை',
  docFallbackSummary: 'ஆதார் அட்டை அடையாளம் காணப்பட்டது. பெயர், வயது, பாலினம் மற்றும் மாநிலம் எடுக்கப்பட்டது.'
};

const ASST_TE: AssistantLocaleStrings = {
  privacyViolation:
    'పౌరుల గోప్యత మరియు భద్రత కోసం, అధికార్ సాథీ ఇతర పౌరుల వ్యక్తిగత డేటాను ఎప్పుడూ బహిర్గతం చేయదు. మీరు మీ స్వంత ప్రొఫైల్ మరియు సేవ్ చేసిన పథకాలను మాత్రమే చూడగలరు. పాస్‌వర్డ్‌లు, OTPలు లేదా బ్యాంక్ PINలను ఎప్పుడూ షేర్ చేయవద్దు.',
  unrelatedRedirect:
    'నేను మీ అధికార్ సాథీ ప్రభుత్వ పథక సహాయకుడిని. ప్రభుత్వ పథకాలు, అర్హత, అవసరమైన పత్రాలు, ప్రయోజనాలు మరియు దరఖాస్తు విధానాలను అర్థం చేసుకోవడానికి నేను మీకు సహాయం చేయగలను. ఏ పథకం గురించి తెలుసుకోవాలనుకుంటున్నారు?',
  ambiguousClarification:
    'దయచేసి మీరు ఏ ప్రభుత్వ పథకం, సర్టిఫికెట్ (ఆదాయ లేదా కుల ధృవీకరణ పత్రం వంటివి), లేదా సహాయం (విద్య, వ్యవసాయం, ఆరోగ్యం, గృహనిర్మాణం లేదా పెన్షన్) గురించి సహాయం కోరుకుంటున్నారో తెలపండి?',

  generalFollowUps: [
    'ఆదాయ ధృవీకరణ పత్రం (Income Certificate) ఎలా పొందాలి?',
    'DBT మరియు ఆధార్ సీడింగ్ అంటే ఏమిటి?',
    'కళాశాల విద్యార్థులకు ఏయే స్కాలర్‌షిప్‌లు ఉన్నాయి?',
    'చిన్న రైతులకు అందుబాటులో ఉన్న ప్రభుత్వ పథకాలు ఏవి?'
  ],
  schemeApplyQ: 'ఈ పథకానికి ఎలా దరఖాస్తు చేయాలి?',
  schemeDocsQ: 'ఏయే పత్రాలు అవసరం అవుతాయి?',
  schemeWhyEligibleQ: 'నేను ఈ పథకానికి ఎందుకు అర్హుడిని?',
  schemeMoreInfoQ: 'నా అర్హతను నిర్ధారించడానికి ఏ సమాచారం అవసరం?',
  schemeWhyNotMatchQ: 'నా ప్రొఫైల్ ఈ పథకంతో ఎందుకు సరిపోలడం లేదు?',
  schemeMissingDocQ: 'ఈ పత్రాలలో ఒకటి నా వద్ద లేకపోతే ఏమి చేయాలి?',
  schemePortalQ: 'అధికారికంగా ఎక్కడ దరఖాస్తు చేయాలి?',

  fqStateQuestion: 'దయచేసి మీరు నివసిస్తున్న రాష్ట్రాన్ని తెలపండి లేదా క్రింది నుండి ఎంచుకోండి:',
  fqStateOptions: ['ఆంధ్రప్రదేశ్', 'తెలంగాణ', 'ఉత్తరప్రదేశ్', 'మహారాష్ట్ర', 'కర్ణాటక', 'ఇతర రాష్ట్రం'],
  fqIncomeQuestion: 'మీ కుటుంబ వార్షిక ఆదాయం సుమారుగా ఎంత?',
  fqIncomeOptions: ['₹1 లక్ష కంటే తక్కువ', '₹1.5 లక్ష – ₹2.5 లక్ష', '₹2.5 లక్ష – ₹5 లక్ష', '₹5 లక్ష – ₹8 లక్ష', '₹8 లక్ష+'],
  fqCategoryQuestion: 'మీరు ఏ సామాజిక వర్గానికి చెందినవారు? (ఖచ్చితమైన పథక ప్రయోజనాల కోసం అవసరం)',
  fqAgeQuestion: 'లబ్ధిదారుని వయస్సు ఎంత?',
  fqOccupationQuestion: 'మీ ప్రస్తుత ప్రధాన వృత్తి లేదా స్థితి ఏమిటి?',
  fqOccupationOptions: ['విద్యార్థి', 'రైతు', 'చేతివృత్తి కళాకారుడు', 'వీధి వ్యాపారి', 'స్వయం ఉపాధి'],
  fqCompleteQuestion: 'అన్ని ప్రాథమిక వివరాలు సేకరించబడ్డాయి! మీరు ఇప్పుడు మీకు సరిపోయే ప్రభుత్వ పథకాలను చూడాలనుకుంటున్నారా?',
  fqCompleteOptions: ['అవును, పథకాలు చూపించు', 'వివరాలు సవరించు'],

  chatFallbackDocsHeader: '**{name}** కోసం అవసరమైన ముఖ్య పత్రాలు:',
  chatFallbackApplyPortal: 'అధికారిక పోర్టల్‌లో దరఖాస్తు చేయండి: {url}',
  chatFallbackProcedureHeader: '**{name}** దరఖాస్తు విధానం:',
  chatFallbackOfficialPortalLabel: 'అధికారిక పోర్టల్: {url}',
  chatFallbackEvalStatus: 'మీ అర్హత స్థితి: **{status}** (రూల్ ఇంజిన్ ద్వారా అంచనా వేయబడింది).',
  chatFallbackVerifiedCriteria: 'ధృవీకరించబడిన నిబంధనలు:',
  chatFallbackUnverifiedInfo: 'ధృవీకరించని నిబంధనలు:',
  chatFallbackEvalNote: 'గమనిక: అధికారిక పోర్టల్‌లో పత్రాల పరిశీలన తర్వాతే తుది మంజూరు ఉంటుంది.',
  chatFallbackOverview: '**{name}** అర్హత వివరాలు:',
  chatFallbackBenefitsLabel: 'ప్రయోజనాలు: {benefit}',
  chatFallbackWelcome:
    'అధికార్ సాథీ ప్రభుత్వ పథక సహాయకుడికి స్వాగతం. ఆదాయ ధృవీకరణ పత్రం, కుల ధృవీకరణ పత్రం లేదా ఏదైనా ప్రభుత్వ పథకం (PM-KISAN, ఆయుష్మాన్ భారత్, స్కాలర్‌షిప్‌లు) గురించి తెలుసుకోవడానికి పథకాన్ని ఎంచుకోండి లేదా మీ ప్రశ్న అడగండి.',
  chatFallbackError: 'క్షమించండి, ప్రస్తుతం మీ అభ్యర్థనను ప్రాసెస్ చేయలేకపోతున్నాము. దయచేసి మళ్లీ ప్రయత్నించండి.',
  statusLikelyEligible: 'అర్హత ఉండే అవకాశం ఉంది',
  statusMoreInfoRequired: 'మరింత సమాచారం అవసరం',
  statusDoesNotMatch: 'ప్రస్తుతం సరిపోలడం లేదు',
  docFallbackSummary: 'ఆధార్ కార్డ్ గుర్తించబడింది. పేరు, వయస్సు, లింగం మరియు రాష్ట్రం వివరాలు తీసుకోబడ్డాయి.'
};

const ASST_GU: AssistantLocaleStrings = {
  privacyViolation:
    'નાગરિકોની ગોપનીયતા અને સુરક્ષા માટે, અધિકાર સાથી ક્યારેય અન્ય નાગરિકની વ્યક્તિગત માહિતી જાહેર કરતું નથી. તમે ફક્ત તમારી પોતાની પ્રોફાઇલ અને સાચવેલી યોજનાઓ જોઈ શકો છો. પાસવર્ડ, OTP કે બેંક PIN ક્યારેય શેર કરશો નહીં.',
  unrelatedRedirect:
    'હું તમારો અધિકાર સાથી સરકારી યોજના સહાયક છું. હું તમને સરકારી યોજનાઓ, પાત્રતા, જરૂરી દસ્તાવેજો, લાભો અને અરજી પ્રક્રિયા સમજવામાં મદદ કરી શકું છું. શું તમને કોઈ યોજના વિશે મદદ જોઈએ છે?',
  ambiguousClarification:
    'કૃપા કરી જણાવો કે તમે કઈ સરકારી યોજના, પ્રમાણપત્ર (જેમ કે આવક કે જાતિ પ્રમાણપત્ર), અથવા સહાય (શિક્ષણ, ખેતી, આરોગ્ય, આવાસ કે પેન્શન) વિશે માહિતી મેળવવા માંગો છો?',

  generalFollowUps: [
    'આવકનું પ્રમાણપત્ર (Income Certificate) કેવી રીતે મેળવવું?',
    'DBT અને આધાર સીડિંગ શું છે?',
    'કોલેજના વિદ્યાર્થીઓ માટે કઈ શિષ્યવૃત્તિઓ ઉપલબ્ધ છે?',
    'નાના ખેડૂતો માટે કઈ સરકારી યોજનાઓ છે?'
  ],
  schemeApplyQ: 'આ યોજના માટે અરજી કેવી રીતે કરવી?',
  schemeDocsQ: 'કયા દસ્તાવેજોની જરૂર પડશે?',
  schemeWhyEligibleQ: 'હું આ યોજના માટે કેમ પાત્ર છું?',
  schemeMoreInfoQ: 'મારી પાત્રતાની પુષ્ટિ કરવા માટે કઈ માહિતી જરૂરી છે?',
  schemeWhyNotMatchQ: 'મારી પ્રોફાઇલ આ યોજના સાથે કેમ મેળ ખાતી નથી?',
  schemeMissingDocQ: 'જો મારી પાસે આમાંથી કોઈ દસ્તાવેજ ન હોય તો શું કરવું?',
  schemePortalQ: 'સત્તાવાર રીતે ક્યાં અરજી કરવી?',

  fqStateQuestion: 'કૃપા કરી તમારું રહેવાનું રાજ્ય જણાવો અથવા નીચેથી પસંદ કરો:',
  fqStateOptions: ['ગુજરાત', 'મહારાષ્ટ્ર', 'ઉત્તર પ્રદેશ', 'રાજસ્થાન', 'મધ્ય પ્રદેશ', 'અન્ય રાજ્ય'],
  fqIncomeQuestion: 'તમારા પરિવારની અંદાજિત વાર્ષિક આવક કેટલી છે?',
  fqIncomeOptions: ['₹1 લાખથી ઓછી', '₹1.5 લાખ – ₹2.5 લાખ', '₹2.5 લાખ – ₹5 લાખ', '₹5 લાખ – ₹8 લાખ', '₹8 લાખ+'],
  fqCategoryQuestion: 'તમે કયા સામાજિક વર્ગમાં આવો છો? (યોજનાના સચોટ લાભ માટે જરૂરી)',
  fqAgeQuestion: 'લાભાર્થીની ઉંમર (વર્ષમાં) કેટલી છે?',
  fqOccupationQuestion: 'તમારો હાલનો મુખ્ય વ્યવસાય અથવા સ્થિતિ શું છે?',
  fqOccupationOptions: ['વિદ્યાર્થી', 'ખેડૂત', 'કારીગર / શિલ્પકાર', 'શેરી વિક્રેતા', 'સ્વરોજગાર'],
  fqCompleteQuestion: 'તમામ પ્રાથમિક વિગતો મળી ગઈ છે! શું તમે હવે તમારી પાત્ર સરકારી યોજનાઓ જોવા માંગો છો?',
  fqCompleteOptions: ['હા, યોજનાઓ જુઓ', 'વિગતો સુધારો'],

  chatFallbackDocsHeader: '**{name}** માટે જરૂરી મુખ્ય દસ્તાવેજો:',
  chatFallbackApplyPortal: 'સત્તાવાર પોર્ટલ પર અરજી કરો: {url}',
  chatFallbackProcedureHeader: '**{name}** અરજી પ્રક્રિયા:',
  chatFallbackOfficialPortalLabel: 'સત્તાવાર પોર્ટલ: {url}',
  chatFallbackEvalStatus: 'તમારી મૂલ્યાંકન સ્થિતિ: **{status}** (નિયમ એન્જિન દ્વારા તપાસાયેલ).',
  chatFallbackVerifiedCriteria: 'ચકાસાયેલ શરતો:',
  chatFallbackUnverifiedInfo: 'અચકાસાયેલ શરતો:',
  chatFallbackEvalNote: 'નોંધ: સત્તાવાર પોર્ટલ પર દસ્તાવેજ ચકાસણી બાદ જ અંતિમ મંજૂરી મળે છે.',
  chatFallbackOverview: '**{name}** પાત્રતા વિગતો:',
  chatFallbackBenefitsLabel: 'લાભ: {benefit}',
  chatFallbackWelcome:
    'અધિકાર સાથી સરકારી યોજના સહાયકમાં આપનું સ્વાગત છે. આવક પ્રમાણપત્ર, જાતિ પ્રમાણપત્ર અથવા કોઈપણ સરકારી યોજના (જેમ કે પીએમ-કિસાન, આયુષ્માન ભારત, શિષ્યવૃત્તિ) વિશે જાણવા માટે પ્રશ્ન પૂછો અથવા યોજના પસંદ કરો.',
  chatFallbackError: 'માફ કરશો, અત્યારે તમારી વિનંતી પર પ્રક્રિયા થઈ શકી નથી. કૃપા કરી ફરી પ્રયાસ કરો.',
  statusLikelyEligible: 'પાત્રતાની પૂરી શક્યતા',
  statusMoreInfoRequired: 'વધુ માહિતી જરૂરી',
  statusDoesNotMatch: 'હાલમાં શરતો મેળ ખાતી નથી',
  docFallbackSummary: 'આધાર કાર્ડની ઓળખ થઈ. નામ, ઉંમર, જાતિ અને રાજ્ય નિવાસ લેવામાં આવ્યું.'
};

const ASST_KN: AssistantLocaleStrings = {
  privacyViolation:
    'ನಾಗರಿಕರ ಗೌಪ್ಯತೆ ಮತ್ತು ಭದ್ರತೆಗಾಗಿ, ಅಧಿಕಾರ ಸಾಥಿ ಇತರ ನಾಗರಿಕರ ವೈಯಕ್ತಿಕ ಮಾಹಿತಿಯನ್ನು ಎಂದಿಗೂ ಹಂಚಿಕೊಳ್ಳುವುದಿಲ್ಲ. ನೀವು ನಿಮ್ಮ ಸ್ವಂತ ಪ್ರೊಫೈಲ್ ಮತ್ತು ಉಳಿಸಿದ ಯೋಜನೆಗಳನ್ನು ಮಾತ್ರ ನೋಡಬಹುದು. ಪಾಸ್‌ವರ್ಡ್, OTP ಅಥವಾ ಬ್ಯಾಂಕ್ PIN ಅನ್ನು ಎಂದಿಗೂ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.',
  unrelatedRedirect:
    'ನಾನು ನಿಮ್ಮ ಅಧಿಕಾರ ಸಾಥಿ ಸರ್ಕಾರಿ ಯೋಜನಾ ಸಹಾಯಕ. ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು, ಅರ್ಹತೆ, ಅಗತ್ಯ ದಾಖಲೆಗಳು, ಪ್ರಯೋಜನಗಳು ಮತ್ತು ಅರ್ಜಿ ಪ್ರಕ್ರಿಯೆಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಲು ನಾನು ಸಹಾಯ ಮಾಡುತ್ತೇನೆ. ನಿಮಗೆ ಯಾವ ಯೋಜನೆಯ ಬಗ್ಗೆ ಮಾಹಿತಿ ಬೇಕು?',
  ambiguousClarification:
    'ದಯವಿಟ್ಟು ನೀವು ಯಾವ ಸರ್ಕಾರಿ ಯೋಜನೆ, ಪ್ರಮಾಣಪತ್ರ (ಆದಾಯ ಅಥವಾ ಜಾತಿ ಪ್ರಮಾಣಪತ್ರದಂತಹ), ಅಥವಾ ನಾಗರಿಕ ಸೌಲಭ್ಯ (ಶಿಕ್ಷಣ, ಕೃಷಿ, ಆರೋಗ್ಯ, ವಸತಿ ಅಥವಾ ಪಿಂಚಣಿ) ಕುರಿತು ಸಹಾಯ ಬಯಸುತ್ತೀರಿ ಎಂದು ತಿಳಿಸಿ?',

  generalFollowUps: [
    'ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ (Income Certificate) ಪಡೆಯುವುದು ಹೇಗೆ?',
    'DBT ಮತ್ತು ಆಧಾರ್ ಸೀಡಿಂಗ್ ಎಂದರೇನು?',
    'ಕಾಲೇಜು ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಯಾವ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳಿವೆ?',
    'ಸಣ್ಣ ರೈತರಿಗೆ ಯಾವ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು ಲಭ್ಯವಿವೆ?'
  ],
  schemeApplyQ: 'ಈ ಯೋಜನೆಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸುವುದು ಹೇಗೆ?',
  schemeDocsQ: 'ಯಾವ ದಾಖಲೆಗಳು ಬೇಕಾಗುತ್ತವೆ?',
  schemeWhyEligibleQ: 'ನಾನು ಈ ಯೋಜನೆಗೆ ಏಕೆ ಅರ್ಹನಾಗಿದ್ದೇನೆ?',
  schemeMoreInfoQ: 'ನನ್ನ ಅರ್ಹತೆಯನ್ನು ಖಚಿತಪಡಿಸಲು ಯಾವ ಮಾಹಿತಿ ಬೇಕು?',
  schemeWhyNotMatchQ: 'ನನ್ನ ಪ್ರೊಫೈಲ್ ಈ ಯೋಜನೆಗೆ ಏಕೆ ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ?',
  schemeMissingDocQ: 'ಈ ದಾಖಲೆಗಳಲ್ಲಿ ಒಂದು ನನ್ನ ಬಳಿ ಇಲ್ಲದಿದ್ದರೆ ಏನು ಮಾಡಬೇಕು?',
  schemePortalQ: 'ಅಧಿಕೃತವಾಗಿ ಎಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಬಹುದು?',

  fqStateQuestion: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ವಾಸಸ್ಥಳದ ರಾಜ್ಯವನ್ನು ತಿಳಿಸಿ ಅಥವಾ ಕೆಳಗಿನಿಂದ ಆಯ್ಕೆಮಾಡಿ:',
  fqStateOptions: ['ಕರ್ನಾಟಕ', 'ಮಹಾರಾಷ್ಟ್ರ', 'ಉತ್ತರ ಪ್ರದೇಶ', 'ತಮಿಳುನಾಡು', 'ಆಂಧ್ರಪ್ರದೇಶ', 'ಇತರೆ ರಾಜ್ಯ'],
  fqIncomeQuestion: 'ನಿಮ್ಮ ಕುಟುಂಬದ ಅಂದಾಜು ವಾರ್ಷಿಕ ಆದಾಯ ಎಷ್ಟು?',
  fqIncomeOptions: ['₹1 ಲಕ್ಷಕ್ಕಿಂತ ಕಡಿಮೆ', '₹1.5 ಲಕ್ಷ – ₹2.5 ಲಕ್ಷ', '₹2.5 ಲಕ್ಷ – ₹5 ಲಕ್ಷ', '₹5 ಲಕ್ಷ – ₹8 ಲಕ್ಷ', '₹8 ಲಕ್ಷ+'],
  fqCategoryQuestion: 'ನೀವು ಯಾವ ಸಾಮಾಜಿಕ ವರ್ಗಕ್ಕೆ ಸೇರಿದವರು? (ನಿಖರ ಯೋಜನಾ ಪ್ರಯೋಜನಗಳಿಗೆ ಅಗತ್ಯ)',
  fqAgeQuestion: 'ಫಲಾನುಭವಿಯ ವಯಸ್ಸು ಎಷ್ಟು ವರ್ಷ?',
  fqOccupationQuestion: 'ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಮುಖ್ಯ ವೃತ್ತಿ ಅಥವಾ ಸ್ಥಿತಿ ಏನು?',
  fqOccupationOptions: ['ವಿದ್ಯಾರ್ಥಿ', 'ರೈತ', 'ಕುಶಲಕರ್ಮಿ', 'ಬೀದಿ ಬದಿ ವ್ಯಾಪಾರಿ', 'ಸ್ವಯಂ ಉದ್ಯೋಗಿ'],
  fqCompleteQuestion: 'ಎಲ್ಲಾ ಪ್ರಾಥಮಿಕ ವಿವರಗಳನ್ನು ಪಡೆಯಲಾಗಿದೆ! ಈಗ ನಿಮಗೆ ಹೊಂದಿಕೆಯಾಗುವ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ನೋಡಲು ಬಯಸುತ್ತೀರಾ?',
  fqCompleteOptions: ['ಹೌದು, ಯೋಜನೆಗಳನ್ನು ತೋರಿಸಿ', 'ವಿವರಗಳನ್ನು ತಿದ್ದುಪಡಿ ಮಾಡಿ'],

  chatFallbackDocsHeader: '**{name}** ಯೋಜನೆಗೆ ಅಗತ್ಯವಿರುವ ಪ್ರಮುಖ ದಾಖಲೆಗಳು:',
  chatFallbackApplyPortal: 'ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ: {url}',
  chatFallbackProcedureHeader: '**{name}** ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ವಿಧಾನ:',
  chatFallbackOfficialPortalLabel: 'ಅಧಿಕೃತ ಪೋರ್ಟಲ್: {url}',
  chatFallbackEvalStatus: 'ನಿಮ್ಮ ಮೌಲ್ಯಮಾಪನ ಸ್ಥಿತಿ: **{status}** (ನಿಯಮ ಎಂಜಿನ್‌ನಿಂದ ಮೌಲ್ಯಮಾಪನ ಮಾಡಲಾಗಿದೆ).',
  chatFallbackVerifiedCriteria: 'ಪರಿಶೀಲಿಸಿದ ನಿಯಮಗಳು:',
  chatFallbackUnverifiedInfo: 'ಪರಿಶೀಲಿಸದ ಷರತ್ತುಗಳು:',
  chatFallbackEvalNote: 'ಗಮನಿಸಿ: ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ದಾಖಲೆ ಪರಿಶೀಲನೆಯ ನಂತರವೇ ಅಂತಿಮ ಮಂಜೂರಾತಿ ನೀಡಲಾಗುತ್ತದೆ.',
  chatFallbackOverview: '**{name}** ಅರ್ಹತಾ ವಿವರಗಳು:',
  chatFallbackBenefitsLabel: 'ಪ್ರಯೋಜನಗಳು: {benefit}',
  chatFallbackWelcome:
    'ಅಧಿಕಾರ ಸಾಥಿ ಸರ್ಕಾರಿ ಯೋಜನಾ ಸಹಾಯಕಕ್ಕೆ ಸ್ವಾಗತ. ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ, ಜಾತಿ ಪ್ರಮಾಣಪತ್ರ ಅಥವಾ ಯಾವುದೇ ಸರ್ಕಾರಿ ಯೋಜನೆ (PM-KISAN, ಆಯುಷ್ಮಾನ್ ಭಾರತ್, ವಿದ್ಯಾರ್ಥಿವೇತನ) ಕುರಿತು ತಿಳಿಯಲು ಯೋಜನೆ ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ಪ್ರಶ್ನೆ ಕೇಳಿ.',
  chatFallbackError: 'ಕ್ಷಮಿಸಿ, ಸದ್ಯಕ್ಕೆ ನಿಮ್ಮ ವಿನಂತಿಯನ್ನು ಪ್ರಕ್ರಿಯೆಗೊಳಿಸಲು ಸಾಧ್ಯವಾಗುತ್ತಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  statusLikelyEligible: 'ಅರ್ಹತೆಯ ಬಲವಾದ ಸಾಧ್ಯತೆ',
  statusMoreInfoRequired: 'ಹೆಚ್ಚಿನ ಮಾಹಿತಿ ಅಗತ್ಯವಿದೆ',
  statusDoesNotMatch: 'ಪ್ರಸ್ತುತ ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ',
  docFallbackSummary: 'ಆಧಾರ್ ಕಾರ್ಡ್ ಗುರುತಿಸಲಾಗಿದೆ. ಹೆಸರು, ವಯಸ್ಸು, ಲಿಂಗ ಮತ್ತು ರಾಜ್ಯದ ಮಾಹಿತಿಯನ್ನು ತೆಗೆದುಕೊಳ್ಳಲಾಗಿದೆ.'
};

const ASST_PA: AssistantLocaleStrings = {
  privacyViolation:
    'ਨਾਗਰਿਕਾਂ ਦੀ ਗੁਪਤਤਾ ਅਤੇ ਸੁਰੱਖਿਆ ਲਈ, ਅਧਿਕਾਰ ਸਾਥੀ ਕਦੇ ਵੀ ਕਿਸੇ ਹੋਰ ਨਾਗਰਿਕ ਦੀ ਨਿੱਜੀ ਜਾਣਕਾਰੀ ਸਾਂਝੀ ਨਹੀਂ ਕਰਦਾ। ਤੁਸੀਂ ਸਿਰਫ਼ ਆਪਣੀ ਪ੍ਰੋਫਾਈਲ ਅਤੇ ਸਾਂਭੀਆਂ ਸਕੀਮਾਂ ਹੀ ਦੇਖ ਸਕਦੇ ਹੋ। ਪਾਸਵਰਡ, OTP ਜਾਂ ਬੈਂਕ PIN ਕਦੇ ਸਾਂਝਾ ਨਾ ਕਰੋ।',
  unrelatedRedirect:
    'ਮੈਂ ਤੁਹਾਡਾ ਅਧਿਕਾਰ ਸਾਥੀ ਸਰਕਾਰੀ ਸਕੀਮ ਸਹਾਇਕ ਹਾਂ। ਮੈਂ ਤੁਹਾਨੂੰ ਸਰਕਾਰੀ ਸਕੀਮਾਂ, ਯੋਗਤਾ, ਲੋੜੀਂਦੇ ਦਸਤਾਵੇਜ਼, ਲਾਭ ਅਤੇ ਅਰਜ਼ੀ ਪ੍ਰਕਿਰਿਆ ਸਮਝਣ ਵਿੱਚ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ। ਕੀ ਤੁਸੀਂ ਕਿਸੇ ਸਕੀਮ ਬਾਰੇ ਮਦਦ ਚਾਹੁੰਦੇ ਹੋ?',
  ambiguousClarification:
    'ਕਿਰਪਾ ਕਰਕੇ ਦੱਸੋ ਕਿ ਤੁਸੀਂ ਕਿਸ ਸਰਕਾਰੀ ਸਕੀਮ, ਸਰਟੀਫਿਕੇਟ (ਜਿਵੇਂ ਆਮਦਨ ਜਾਂ ਜਾਤੀ ਸਰਟੀਫਿਕੇਟ), ਜਾਂ ਸਹਾਇਤਾ (ਸਿੱਖਿਆ, ਖੇਤੀਬਾੜੀ, ਸਿਹਤ, ਰਿਹਾਇਸ਼ ਜਾਂ ਪੈਨਸ਼ਨ) ਬਾਰੇ ਜਾਣਕਾਰੀ ਚਾਹੁੰਦੇ ਹੋ?',

  generalFollowUps: [
    'ਆਮਦਨ ਸਰਟੀਫਿਕੇਟ (Income Certificate) ਕਿਵੇਂ ਬਣਵਾਈਏ?',
    'DBT ਅਤੇ ਆਧਾਰ ਸੀਡਿੰਗ ਕੀ ਹੁੰਦੀ ਹੈ?',
    'ਕਾਲਜ ਵਿਦਿਆਰਥੀਆਂ ਲਈ ਕਿਹੜੇ ਵਜ਼ੀਫ਼ੇ ਉਪਲਬਧ ਹਨ?',
    'ਛੋਟੇ ਕਿਸਾਨਾਂ ਲਈ ਕਿਹੜੀਆਂ ਸਰਕਾਰੀ ਸਕੀਮਾਂ ਹਨ?'
  ],
  schemeApplyQ: 'ਇਸ ਸਕੀਮ ਲਈ ਅਪਲਾਈ ਕਿਵੇਂ ਕਰੀਏ?',
  schemeDocsQ: 'ਕਿਹੜੇ ਦਸਤਾਵੇਜ਼ ਲੋੜੀਂਦੇ ਹੋਣਗੇ?',
  schemeWhyEligibleQ: 'ਮੈਂ ਇਸ ਸਕੀਮ ਲਈ ਯੋਗ ਕਿਉਂ ਹਾਂ?',
  schemeMoreInfoQ: 'ਮੇਰੀ ਯੋਗਤਾ ਦੀ ਪੁਸ਼ਟੀ ਕਰਨ ਲਈ ਕਿਹੜੀ ਜਾਣਕਾਰੀ ਚਾਹੀਦੀ ਹੈ?',
  schemeWhyNotMatchQ: 'ਮੇਰੀ ਪ੍ਰੋਫਾਈਲ ਇਸ ਸਕੀਮ ਨਾਲ ਮੇਲ ਕਿਉਂ ਨਹੀਂ ਖਾਂਦੀ?',
  schemeMissingDocQ: 'ਜੇਕਰ ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਕੋਈ ਦਸਤਾਵੇਜ਼ ਨਾ ਹੋਵੇ ਤਾਂ ਕੀ ਕਰੀਏ?',
  schemePortalQ: 'ਸਰਕਾਰੀ ਤੌਰ ਤੇ ਕਿੱਥੇ ਅਪਲਾਈ ਕਰ ਸਕਦੇ ਹਾਂ?',

  fqStateQuestion: 'ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਰਿਹਾਇਸ਼ੀ ਰਾਜ ਦੱਸੋ ਜਾਂ ਹੇਠਾਂ ਤੋਂ ਚੁਣੋ:',
  fqStateOptions: ['ਪੰਜਾਬ', 'ਹਰਿਆਣਾ', 'ਉੱਤਰ ਪ੍ਰਦੇਸ਼', 'ਮਹਾਰਾਸ਼ਟਰ', 'ਰਾਜਸਥਾਨ', 'ਹੋਰ ਰਾਜ'],
  fqIncomeQuestion: 'ਤੁਹਾਡੇ ਪਰਿਵਾਰ ਦੀ ਅੰਦਾਜ਼ਨ ਸਾਲਾਨਾ ਆਮਦਨ ਕਿੰਨੀ ਹੈ?',
  fqIncomeOptions: ['₹1 ਲੱਖ ਤੋਂ ਘੱਟ', '₹1.5 ਲੱਖ – ₹2.5 ਲੱਖ', '₹2.5 ਲੱਖ – ₹5 ਲੱਖ', '₹5 ਲੱਖ – ₹8 ਲੱਖ', '₹8 ਲੱਖ+'],
  fqCategoryQuestion: 'ਤੁਸੀਂ ਕਿਸ ਸਮਾਜਿਕ ਸ਼੍ਰੇਣੀ ਨਾਲ ਸਬੰਧਤ ਹੋ? (ਸਹੀ ਸਕੀਮ ਲਾਭਾਂ ਲਈ ਜ਼ਰੂਰੀ)',
  fqAgeQuestion: 'ਲਾਭਪਾਤਰੀ ਦੀ ਉਮਰ ਕਿੰਨੇ ਸਾਲ ਹੈ?',
  fqOccupationQuestion: 'ਤੁਹਾਡਾ ਮੌਜੂਦਾ ਮੁੱਖ ਕਿੱਤਾ ਜਾਂ ਸਥਿਤੀ ਕੀ ਹੈ?',
  fqOccupationOptions: ['ਵਿਦਿਆਰਥੀ', 'ਕਿਸਾਨ', 'ਕਾਰੀਗਰ / ਦਸਤਕਾਰ', 'ਰੇਹੜੀ-ਫੜ੍ਹੀ ਵਿਕਰੇਤਾ', 'ਸਵੈ-ਰੁਜ਼ਗਾਰ'],
  fqCompleteQuestion: 'ਸਾਰੀ ਮੁੱਢਲੀ ਜਾਣਕਾਰੀ ਮਿਲ ਗਈ ਹੈ! ਕੀ ਤੁਸੀਂ ਹੁਣ ਆਪਣੀਆਂ ਯੋਗ ਸਰਕਾਰੀ ਸਕੀਮਾਂ ਦੇਖਣਾ ਚਾਹੁੰਦੇ ਹੋ?',
  fqCompleteOptions: ['ਹਾਂ, ਸਕੀਮਾਂ ਦਿਖਾਓ', 'ਵੇਰਵਿਆਂ ਵਿੱਚ ਸੋਧ ਕਰੋ'],

  chatFallbackDocsHeader: '**{name}** ਲਈ ਲੋੜੀਂਦੇ ਮੁੱਖ ਦਸਤਾਵੇਜ਼:',
  chatFallbackApplyPortal: 'ਸਰਕਾਰੀ ਪੋਰਟਲ ਤੇ ਅਪਲਾਈ ਕਰੋ: {url}',
  chatFallbackProcedureHeader: '**{name}** ਅਰਜ਼ੀ ਦੇਣ ਦੀ ਪ੍ਰਕਿਰਿਆ:',
  chatFallbackOfficialPortalLabel: 'ਸਰਕਾਰੀ ਪੋਰਟਲ: {url}',
  chatFallbackEvalStatus: 'ਤੁਹਾਡੀ ਯੋਗਤਾ ਸਥਿਤੀ: **{status}** (ਨਿਯਮ ਇੰਜਣ ਵੱਲੋਂ ਪੜਤਾਲ ਕੀਤੀ ਗਈ)।',
  chatFallbackVerifiedCriteria: 'ਪੜਤਾਲੀਆਂ ਸ਼ਰਤਾਂ:',
  chatFallbackUnverifiedInfo: 'ਅਪ੍ਰਮਾਣਿਤ ਸ਼ਰਤਾਂ:',
  chatFallbackEvalNote: 'ਨੋਟ: ਸਰਕਾਰੀ ਪੋਰਟਲ ਤੇ ਦਸਤਾਵੇਜ਼ਾਂ ਦੀ ਪੜਤਾਲ ਤੋਂ ਬਾਅਦ ਹੀ ਅੰਤਿਮ ਮਨਜ਼ੂਰੀ ਮਿਲਦੀ ਹੈ।',
  chatFallbackOverview: '**{name}** ਯੋਗਤਾ ਵੇਰਵੇ:',
  chatFallbackBenefitsLabel: 'ਲਾਭ: {benefit}',
  chatFallbackWelcome:
    'ਅਧਿਕਾਰ ਸਾਥੀ ਸਰਕਾਰੀ ਸਕੀਮ ਸਹਾਇਕ ਵਿੱਚ ਤੁਹਾਡਾ ਸਵਾਗਤ ਹੈ। ਆਮਦਨ ਸਰਟੀਫਿਕੇਟ, ਜਾਤੀ ਸਰਟੀਫਿਕੇਟ ਜਾਂ ਕਿਸੇ ਵੀ ਸਰਕਾਰੀ ਸਕੀਮ (ਜਿਵੇਂ PM-KISAN, ਆਯੁਸ਼ਮਾਨ ਭਾਰਤ, ਵਜ਼ੀਫ਼ੇ) ਬਾਰੇ ਪੁੱਛਣ ਲਈ ਸਕੀਮ ਚੁਣੋ ਜਾਂ ਸਵਾਲ ਲਿਖੋ।',
  chatFallbackError: 'ਮਾਫ਼ ਕਰਨਾ, ਫ਼ਿਲਹਾਲ ਤੁਹਾਡੀ ਬੇਨਤੀ ਤੇ ਕਾਰਵਾਈ ਨਹੀਂ ਹੋ ਸਕੀ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
  statusLikelyEligible: 'ਯੋਗ ਹੋਣ ਦੀ ਪੂਰੀ ਸੰਭਾਵਨਾ',
  statusMoreInfoRequired: 'ਹੋਰ ਜਾਣਕਾਰੀ ਦੀ ਲੋੜ ਹੈ',
  statusDoesNotMatch: 'ਮੌਜੂਦਾ ਸ਼ਰਤਾਂ ਅਨੁਸਾਰ ਮੇਲ ਨਹੀਂ ਖਾਂਦਾ',
  docFallbackSummary: 'ਆਧਾਰ ਕਾਰਡ ਦੀ ਪਛਾਣ ਹੋਈ। ਨਾਮ, ਉਮਰ, ਲਿੰਗ ਅਤੇ ਰਾਜ ਨਿਵਾਸ ਕੱਢਿਆ ਗਿਆ।'
};

const ASST_ML: AssistantLocaleStrings = {
  privacyViolation:
    'പൗരന്മാരുടെ സ്വകാര്യതയ്ക്കും സുരക്ഷയ്ക്കും വേണ്ടി അധികാർ സാഥി മറ്റ് ഉപയോക്താക്കളുടെ വിവരങ്ങളോ പാസ്‌വേഡുകളോ OTPയോ ഒരിക്കലും പങ്കുവയ്ക്കുന്നില്ല.',
  unrelatedRedirect:
    'ഞാൻ അധികാർ സാഥി സർക്കാർ പദ്ധതി സഹായിയാണ്. സർക്കാർ പദ്ധതികൾ, യോഗ്യത, രേഖകൾ, അപേക്ഷാ ഘട്ടങ്ങൾ എന്നിവയിൽ നിങ്ങളെ സഹായിക്കാം.',
  ambiguousClarification:
    'ഏത് സർക്കാർ പദ്ധതിയെക്കുറിച്ചോ സർട്ടിഫിക്കറ്റിനെക്കുറിച്ചോ (ഉദാ. വരുമാനം, ജാതി, സ്കോളർഷിപ്പ്, കർഷക സഹായം, പെൻഷൻ) അറിയാനാണ് നിങ്ങൾ ആഗ്രഹിക്കുന്നത്?',

  generalFollowUps: [
    'വരുമാന സർട്ടിഫിക്കറ്റ് എങ്ങനെ എടുക്കാം?',
    'DBTയും ആധാർ സീഡിംഗും എന്താണ്?',
    'കോളേജ് വിദ്യാർത്ഥികൾക്ക് ഏതൊക്കെ സ്കോളർഷിപ്പുകൾ ഉണ്ട്?',
    'ചെറുകിട കർഷകർക്കുള്ള പദ്ധതികൾ ഏതൊക്കെയാണ്?'
  ],
  schemeApplyQ: 'ഈ പദ്ധതിക്ക് എങ്ങനെ അപേക്ഷിക്കാം?',
  schemeDocsQ: 'ഏതൊക്കെ രേഖകൾ ആവശ്യമാണ്?',
  schemeWhyEligibleQ: 'ഞാൻ എന്തുകൊണ്ട് ഈ പദ്ധതിക്ക് യോഗ്യനാണ്?',
  schemeMoreInfoQ: 'യോഗ്യത ഉറപ്പിക്കാൻ കൂടുതൽ വിവരങ്ങൾ എന്താണ് വേണ്ടത്?',
  schemeWhyNotMatchQ: 'എന്തുകൊണ്ടാണ് എന്റെ പ്രൊഫൈൽ യോജിക്കാത്തത്?',
  schemeMissingDocQ: 'ഈ രേഖകളിൽ ഒന്ന് ഇല്ലെങ്കിൽ എന്ത് ചെയ്യണം?',
  schemePortalQ: 'ഔദ്യോഗികമായി എവിടെ അപേക്ഷിക്കാം?',

  fqStateQuestion: 'ദയവായി നിങ്ങളുടെ സംസ്ഥാനം തിരഞ്ഞെടുക്കുക:',
  fqStateOptions: ['കേരളം', 'തമിഴ്നാട്', 'കർണാടക', 'മഹാരാഷ്ട്ര', 'ഉത്തർപ്രദേശ്', 'മറ്റ് സംസ്ഥാനം'],
  fqIncomeQuestion: 'നിങ്ങളുടെ ഏകദേശ വാർഷിക കുടുംബ വരുമാനം എത്രയാണ്?',
  fqIncomeOptions: ['₹1 ലക്ഷത്തിൽ താഴെ', '₹1.5 ലക്ഷം – ₹2.5 ലക്ഷം', '₹2.5 ലക്ഷം – ₹5 ലക്ഷം', '₹5 ലക്ഷം – ₹8 ലക്ഷം', '₹8 ലക്ഷത്തിന് മുകളിൽ'],
  fqCategoryQuestion: 'നിങ്ങൾ ഏത് സാമൂഹിക വിഭാഗത്തിൽ പെടുന്നു?',
  fqAgeQuestion: 'അപേക്ഷകന്റെ പ്രായം എത്ര വർഷമാണ്?',
  fqOccupationQuestion: 'നിങ്ങളുടെ പ്രധാന തൊഴിൽ അല്ലെങ്കിൽ പദവി എന്താണ്?',
  fqOccupationOptions: ['വിദ്യാർത്ഥി', 'കർഷകൻ', 'കൈത്തൊഴിലാളി', 'തെരുവ് കച്ചവടക്കാരൻ', 'സ്വയംതൊഴിൽ'],
  fqCompleteQuestion: 'പ്രധാന വിവരങ്ങൾ ലഭിച്ചു! ഇനി നിങ്ങൾക്ക് യോജിച്ച സർക്കാർ പദ്ധതികൾ കാണണോ?',
  fqCompleteOptions: ['അതെ, പദ്ധതികൾ കാണുക', 'വിവരങ്ങൾ തിരുത്തുക'],

  chatFallbackDocsHeader: '**{name}** പദ്ധതിക്ക് ആവശ്യമായ പ്രധാന രേഖകൾ:',
  chatFallbackApplyPortal: 'ഔദ്യോഗിക പോർട്ടലിൽ അപേക്ഷിക്കുക: {url}',
  chatFallbackProcedureHeader: '**{name}** അപേക്ഷിക്കേണ്ട വിധം:',
  chatFallbackOfficialPortalLabel: 'ഔദ്യോഗിക പോർട്ടൽ: {url}',
  chatFallbackEvalStatus: 'നിങ്ങളുടെ യോഗ്യതാ നില: **{status}** (റൂൾ എഞ്ചിൻ പ്രകാരം പരിശോധിച്ചത്).',
  chatFallbackVerifiedCriteria: 'പരിശോധിച്ച നിബന്ധനകൾ:',
  chatFallbackUnverifiedInfo: 'പരിശോധിക്കേണ്ട വിവരങ്ങൾ:',
  chatFallbackEvalNote: 'കുറിപ്പ്: ഔദ്യോഗിക പോർട്ടലിൽ രേഖകൾ പരിശോധിച്ച ശേഷമാണ് അന്തിമ അനുമതി ലഭിക്കുക.',
  chatFallbackOverview: '**{name}** പദ്ധതി വിവരങ്ങൾ:',
  chatFallbackBenefitsLabel: 'ആനുകൂല്യം: {benefit}',
  chatFallbackWelcome:
    'അധികാർ സാഥി സർക്കാർ പദ്ധതി സഹായിയിലേക്ക് സ്വാഗതം. നിങ്ങളുടെ ആവശ്യം, പ്രായം, സംസ്ഥാനം, വരുമാനം എന്നിവ പറഞ്ഞാൽ യോജിച്ച പദ്ധതികൾ കണ്ടെത്തിത്തരാം.',
  chatFallbackError: 'ക്ഷമിക്കണം, ഇപ്പോൾ ഉത്തരം നൽകാൻ കഴിഞ്ഞില്ല. ദയവായി വീണ്ടും ശ്രമിക്കുക.',
  statusLikelyEligible: 'യോഗ്യതയ്ക്ക് സാധ്യത',
  statusMoreInfoRequired: 'കൂടുതൽ വിവരങ്ങൾ ആവശ്യമാണ്',
  statusDoesNotMatch: 'നിലവിൽ യോജിക്കുന്നില്ല',
  docFallbackSummary: 'രേഖ തിരിച്ചറിഞ്ഞു. പേര്, പ്രായം, ലിംഗഭേദം, സംസ്ഥാനം എന്നിവ വായിച്ചു.'
};

export const ASSISTANT_LOCALE_DICTS: Record<LanguageCode, AssistantLocaleStrings> = {
  en: ASST_EN,
  hi: ASST_HI,
  mr: ASST_MR,
  bn: ASST_BN,
  ta: ASST_TA,
  te: ASST_TE,
  gu: ASST_GU,
  kn: ASST_KN,
  pa: ASST_PA,
  ml: ASST_ML
};

export function getAssistantLocale(lang?: string): AssistantLocaleStrings {
  const code = (lang || 'en') as LanguageCode;
  return ASSISTANT_LOCALE_DICTS[code] || ASSISTANT_LOCALE_DICTS.en;
}

export function getLocalizedEligibilityStatusLabel(status: EligibilityStatus, lang?: string): string {
  const dict = getAssistantLocale(lang);
  if (status === 'LIKELY_ELIGIBLE') return dict.statusLikelyEligible;
  if (status === 'MORE_INFO_REQUIRED') return dict.statusMoreInfoRequired;
  return dict.statusDoesNotMatch;
}
