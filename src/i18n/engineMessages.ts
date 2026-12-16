import { LanguageCode } from '../types';

export interface EngineLocaleDict {
  notProvided: string;
  orWord: string;
  yearsUnit: string;
  yrsUnit: string;
  lakhsUnit: string;
  acresUnit: string;
  perYear: string;
  upToPrefix: string;
  standardPathway: string;
  alternativePathway: string;
  ayushmanSeniorPathway: string;
  ayushmanBplPathway: string;

  // Missing field labels
  fieldAge: string;
  fieldGender: string;
  fieldState: string;
  fieldIncome: string;
  fieldCategory: string;
  fieldStudent: string;
  fieldOccupation: string;
  fieldEducation: string;
  fieldDisability: string;
  fieldRationCard: string;
  fieldLand: string;

  // Rule names
  ruleAge: string;
  ruleGender: string;
  ruleState: string;
  ruleIncome: string;
  ruleCategory: string;
  ruleStudent: string;
  ruleOccupation: string;
  ruleEducation: string;
  ruleDisability: string;
  ruleRation: string;
  ruleLand: string;

  // Rule descriptions & verdicts
  ageReqDesc: string;
  ageUnverified: string;
  ageMatched: string;
  ageUnmatched: string;
  ageFailReason: string;

  genderReqDesc: string;
  genderUnverified: string;
  genderMatched: string;
  genderUnmatched: string;
  genderFailReason: string;

  stateReqDesc: string;
  stateUnverified: string;
  stateMatched: string;
  stateUnmatched: string;
  stateFailReason: string;

  incomeReqDesc: string;
  incomeUnverified: string;
  incomeMatched: string;
  incomeUnmatched: string;
  incomeFailReason: string;

  catReqDesc: string;
  catUnverified: string;
  catMatched: string;
  catUnmatched: string;
  catFailReason: string;

  studentReqDesc: string;
  studentUnverified: string;
  studentMatched: string;
  studentUnmatched: string;
  studentFailReason: string;
  studentRequiredVal: string;
  studentActiveVal: string;
  studentNotVal: string;

  occReqDesc: string;
  occUnverified: string;
  occMatched: string;
  occUnmatched: string;
  occFailReason: string;

  eduReqDesc: string;
  eduUnverified: string;
  eduMatched: string;
  eduUnmatched: string;
  eduFailReason: string;

  pwdReqDesc: string;
  pwdUnverified: string;
  pwdMatched: string;
  pwdUnmatched: string;
  pwdFailReason: string;
  pwdReqVal: string;
  pwdYesVal: string;
  pwdNoVal: string;

  rationReqDesc: string;
  rationUnverified: string;
  rationMatched: string;
  rationUnmatched: string;
  rationFailReason: string;
  rationReqVal: string;
  rationNoVal: string;

  landReqDesc: string;
  landUnverified: string;
  landMatched: string;
  landUnmatched: string;
  landFailReason: string;

  // Overall summaries
  qualityVerified: string;
  qualityNeedsInfo: string;
  qualityNotMet: string;
  summaryEligible: string;
  summaryNeedsInfo: string;
  whatCanChangeNeedsInfo: string;
  disqualDefault: string;
  summaryNotMet: string;
  whatCanChangeNotMet: string;
}

const EN: EngineLocaleDict = {
  notProvided: 'Not provided',
  orWord: 'or',
  yearsUnit: 'years',
  yrsUnit: 'yrs',
  lakhsUnit: 'Lakhs',
  acresUnit: 'acres',
  perYear: '/ year',
  upToPrefix: 'Up to',
  standardPathway: 'Standard Eligibility Pathway',
  alternativePathway: 'Alternative Pathway {num}',
  ayushmanSeniorPathway: 'Ayushman Vaya Vandana (Senior Citizens aged 70+)',
  ayushmanBplPathway: 'Priority Household / BPL / Antyodaya Card Holder',

  fieldAge: 'Age',
  fieldGender: 'Gender',
  fieldState: 'State / Domicile',
  fieldIncome: 'Annual Family Income',
  fieldCategory: 'Social Category (Caste / Community)',
  fieldStudent: 'Student Status',
  fieldOccupation: 'Occupation / Profession',
  fieldEducation: 'Education Level',
  fieldDisability: 'Disability Status (PwD)',
  fieldRationCard: 'BPL / Ration Card Status',
  fieldLand: 'Agricultural Land Size (Acres)',

  ruleAge: 'Age Requirement',
  ruleGender: 'Gender Criteria',
  ruleState: 'State Domicile Requirement',
  ruleIncome: 'Income Ceiling',
  ruleCategory: 'Category Eligibility',
  ruleStudent: 'Student Status',
  ruleOccupation: 'Occupation Match',
  ruleEducation: 'Education Qualification',
  ruleDisability: 'Disability Criteria',
  ruleRation: 'Ration Card / BPL Status',
  ruleLand: 'Landholding Ceiling',

  ageReqDesc: 'Age between {min} and {max} years',
  ageUnverified: 'Age eligibility ({min} to {max} yrs) must be verified.',
  ageMatched: 'Age ({age} yrs) satisfies required range of {min}-{max} yrs.',
  ageUnmatched: 'Age is {age} yrs, but scheme requires {min} to {max} yrs.',
  ageFailReason: 'Age {age} is outside the allowed bracket ({min}-{max} yrs).',

  genderReqDesc: 'Gender must be: {allowed}',
  genderUnverified: 'Gender requirement ({allowed}) is unverified.',
  genderMatched: 'Gender ({gender}) matches scheme criteria.',
  genderUnmatched: 'Scheme is designated for {allowed}, but profile gender is {gender}.',
  genderFailReason: 'Designated exclusively for {allowed}.',

  stateReqDesc: 'Resident / Domicile of: {allowed}',
  stateUnverified: 'State domicile ({allowed}) must be verified.',
  stateMatched: 'State domicile ({state}) matches required state ({allowed}).',
  stateUnmatched: 'Scheme is limited to residents of {allowed}, but profile indicates {state}.',
  stateFailReason: 'Applicant is domiciled in {state}, but scheme is restricted to {allowed}.',

  incomeReqDesc: 'Annual family income must not exceed {maxFormatted}',
  incomeUnverified: 'Family income must be verified below {maxFormatted}.',
  incomeMatched: 'Family annual income ({income}) is within limit of {maxLimit}.',
  incomeUnmatched: 'Family income of {income} exceeds limit of {maxLimit}.',
  incomeFailReason: 'Income of {income} exceeds threshold of {maxLimit}.',

  catReqDesc: 'Social Category: {allowed}',
  catUnverified: 'Social category requirement ({allowed}) is unverified.',
  catMatched: 'Social category ({cat}) is eligible for this scheme.',
  catUnmatched: 'Scheme is designated for {allowed}, but profile category is {cat}.',
  catFailReason: 'Requires social category {allowed}, but profile is {cat}.',

  studentReqDesc: 'Applicant must be an actively enrolled student',
  studentUnverified: 'Active student enrollment must be confirmed.',
  studentMatched: 'Enrolled as an active student in an approved educational institution.',
  studentUnmatched: 'Scheme requires active enrollment in an educational institution.',
  studentFailReason: 'Scheme is exclusively for students enrolled in academic courses.',
  studentRequiredVal: 'Active Student',
  studentActiveVal: 'Active Student',
  studentNotVal: 'Not a Student',

  occReqDesc: 'Designated Occupations: {allowed}',
  occUnverified: 'Occupation requirement ({allowed}) is unverified.',
  occMatched: 'Occupation ({occ}) matches target beneficiary group.',
  occUnmatched: 'Scheme target group is {allowed}, but profile is {occ}.',
  occFailReason: 'Targeted to {allowed}, not {occ}.',

  eduReqDesc: 'Eligible Education Levels: {allowed}',
  eduUnverified: 'Education level ({allowed}) must be verified.',
  eduMatched: 'Education level ({edu}) meets course requirements.',
  eduUnmatched: 'Scheme requires education level in {allowed}, but profile has {edu}.',
  eduFailReason: 'Applicable for {allowed}.',

  pwdReqDesc: 'Person with Benchmark Disability (PwD, 40%+ disability)',
  pwdUnverified: 'PwD (Person with Benchmark Disability) status is unverified.',
  pwdMatched: 'Person with Benchmark Disability criterion satisfied.',
  pwdUnmatched: 'Scheme is earmarked exclusively for persons with benchmark disabilities.',
  pwdFailReason: 'Reserved for persons with disabilities.',
  pwdReqVal: 'PwD (min 40%)',
  pwdYesVal: 'Yes (PwD)',
  pwdNoVal: 'No disability',

  rationReqDesc: 'Valid BPL, Antyodaya (AAY), or Priority Household Food Security Card',
  rationUnverified: 'BPL or Antyodaya ration card possession must be confirmed.',
  rationMatched: 'Eligible household food security / BPL status ({card}) verified.',
  rationUnmatched: 'Scheme requires applicant family to possess a valid BPL or AAY ration card.',
  rationFailReason: 'Requires a valid BPL/AAY food security card.',
  rationReqVal: 'BPL/AAY Card',
  rationNoVal: 'No BPL Card',

  landReqDesc: 'Cultivable agricultural landholding up to {max} acres',
  landUnverified: 'Landholding size (up to {max} acres) must be verified.',
  landMatched: 'Agricultural landholding ({acres} acres) is within {max} acres limit.',
  landUnmatched: 'Landholding of {acres} acres exceeds scheme ceiling of {max} acres.',
  landFailReason: 'Land size ({acres} acres) exceeds {max} acres.',

  qualityVerified: 'Eligibility Criteria Verified',
  qualityNeedsInfo: 'Verification Required',
  qualityNotMet: 'Criteria Not Met',
  summaryEligible: 'All {count} verified mandatory criteria match the official guidelines based on supplied details.',
  summaryNeedsInfo: 'Criteria currently align, but {count} essential verification field(s) ({fields}) are required to confirm full eligibility.',
  whatCanChangeNeedsInfo: 'Provide {fields} to confirm whether you meet the official criteria.',
  disqualDefault: 'One or more mandatory eligibility criteria were not met.',
  summaryNotMet: 'Does not meet {count} mandatory requirement(s): {reasons}',
  whatCanChangeNotMet: 'Excluded due to: {reason}'
};

const HI: EngineLocaleDict = {
  notProvided: 'उपलब्ध नहीं',
  orWord: 'या',
  yearsUnit: 'वर्ष',
  yrsUnit: 'वर्ष',
  lakhsUnit: 'लाख',
  acresUnit: 'एकड़',
  perYear: '/ वर्ष',
  upToPrefix: 'अधिकतम',
  standardPathway: 'मानक पात्रता मार्ग',
  alternativePathway: 'वैकल्पिक मार्ग {num}',
  ayushmanSeniorPathway: 'आयुष्मान वय वंदना (70+ वर्ष के वरिष्ठ नागरिक)',
  ayushmanBplPathway: 'प्राथमिकता परिवार / BPL / अंत्योदय कार्डधारक',

  fieldAge: 'आयु',
  fieldGender: 'लिंग',
  fieldState: 'राज्य / निवास',
  fieldIncome: 'वार्षिक पारिवारिक आय',
  fieldCategory: 'सामाजिक श्रेणी (जाति / वर्ग)',
  fieldStudent: 'छात्र स्थिति',
  fieldOccupation: 'व्यवसाय / पेशा',
  fieldEducation: 'शैक्षणिक स्तर',
  fieldDisability: 'दिव्यांगता स्थिति (PwD)',
  fieldRationCard: 'BPL / राशन कार्ड स्थिति',
  fieldLand: 'कृषि भूमि (एकड़)',

  ruleAge: 'आयु मानदंड',
  ruleGender: 'लिंग मानदंड',
  ruleState: 'राज्य निवास मानदंड',
  ruleIncome: 'आय सीमा',
  ruleCategory: 'सामाजिक श्रेणी पात्रता',
  ruleStudent: 'छात्र स्थिति',
  ruleOccupation: 'व्यवसाय मिलान',
  ruleEducation: 'शैक्षणिक योग्यता',
  ruleDisability: 'दिव्यांगता मानदंड',
  ruleRation: 'राशन कार्ड / BPL स्थिति',
  ruleLand: 'भूमि सीमा',

  ageReqDesc: 'आयु {min} से {max} वर्ष के बीच होनी चाहिए',
  ageUnverified: 'आयु पात्रता ({min} से {max} वर्ष) सत्यापित करना आवश्यक है।',
  ageMatched: 'आयु ({age} वर्ष) आवश्यक सीमा ({min}-{max} वर्ष) के अनुरूप है।',
  ageUnmatched: 'आयु {age} वर्ष है, जबकि योजना के लिए {min} से {max} वर्ष आवश्यक है।',
  ageFailReason: 'आयु {age} वर्ष निर्धारित सीमा ({min}-{max} वर्ष) से बाहर है।',

  genderReqDesc: 'पात्र लिंग: {allowed}',
  genderUnverified: 'लिंग मानदंड ({allowed}) की पुष्टि आवश्यक है।',
  genderMatched: 'लिंग ({gender}) योजना के मानदंडों से मेल खाता है।',
  genderUnmatched: 'यह योजना {allowed} के लिए है, जबकि प्रोफ़ाइल में {gender} दर्ज है।',
  genderFailReason: 'केवल {allowed} के लिए निर्धारित।',

  stateReqDesc: 'निवास राज्य: {allowed}',
  stateUnverified: 'राज्य निवास ({allowed}) सत्यापित करना आवश्यक है।',
  stateMatched: 'राज्य निवास ({state}) आवश्यक राज्य ({allowed}) से मेल खाता है।',
  stateUnmatched: 'यह योजना केवल {allowed} के निवासियों के लिए है, जबकि प्रोफ़ाइल में {state} है।',
  stateFailReason: 'आवेदक {state} का निवासी है, जबकि योजना {allowed} तक सीमित है।',

  incomeReqDesc: 'वार्षिक पारिवारिक आय {maxFormatted} से अधिक नहीं होनी चाहिए',
  incomeUnverified: 'पारिवारिक आय {maxFormatted} से कम सत्यापित होनी चाहिए।',
  incomeMatched: 'वार्षिक पारिवारिक आय ({income}) निर्धारित सीमा ({maxLimit}) के भीतर है।',
  incomeUnmatched: 'पारिवारिक आय ({income}) निर्धारित सीमा ({maxLimit}) से अधिक है।',
  incomeFailReason: 'आय ({income}) सीमा ({maxLimit}) से अधिक है।',

  catReqDesc: 'सामाजिक श्रेणी: {allowed}',
  catUnverified: 'सामाजिक श्रेणी ({allowed}) की पुष्टि आवश्यक है।',
  catMatched: 'सामाजिक श्रेणी ({cat}) इस योजना के लिए पात्र है।',
  catUnmatched: 'योजना {allowed} श्रेणी के लिए है, जबकि प्रोफ़ाइल श्रेणी {cat} है।',
  catFailReason: 'आवश्यक श्रेणी {allowed}, परंतु प्रोफ़ाइल में {cat} है।',

  studentReqDesc: 'आवेदक का सक्रिय रूप से नामांकित छात्र होना आवश्यक है',
  studentUnverified: 'सक्रिय छात्र नामांकन की पुष्टि आवश्यक है।',
  studentMatched: 'मान्यता प्राप्त शैक्षणिक संस्थान में सक्रिय छात्र के रूप में नामांकित।',
  studentUnmatched: 'योजना के लिए शैक्षणिक संस्थान में सक्रिय छात्र नामांकन आवश्यक है।',
  studentFailReason: 'यह योजना केवल शैक्षणिक पाठ्यक्रमों में नामांकित छात्रों के लिए है।',
  studentRequiredVal: 'सक्रिय छात्र',
  studentActiveVal: 'सक्रिय छात्र',
  studentNotVal: 'छात्र नहीं',

  occReqDesc: 'निर्धारित व्यवसाय: {allowed}',
  occUnverified: 'व्यवसाय मानदंड ({allowed}) की पुष्टि आवश्यक है।',
  occMatched: 'व्यवसाय ({occ}) लक्षित लाभार्थी समूह से मेल खाता है।',
  occUnmatched: 'योजना {allowed} के लिए है, जबकि प्रोफ़ाइल में {occ} है।',
  occFailReason: 'यह {allowed} के लिए है, {occ} के लिए नहीं।',

  eduReqDesc: 'पात्र शैक्षणिक स्तर: {allowed}',
  eduUnverified: 'शैक्षणिक स्तर ({allowed}) की पुष्टि आवश्यक है।',
  eduMatched: 'शैक्षणिक स्तर ({edu}) पाठ्यक्रम आवश्यकताओं को पूरा करता है।',
  eduUnmatched: 'योजना के लिए शैक्षणिक स्तर {allowed} आवश्यक है, जबकि प्रोफ़ाइल में {edu} है।',
  eduFailReason: 'केवल {allowed} के लिए लागू।',

  pwdReqDesc: 'बेंचमार्क दिव्यांग व्यक्ति (PwD, 40%+ दिव्यांगता)',
  pwdUnverified: 'दिव्यांगता स्थिति (PwD) की पुष्टि आवश्यक है।',
  pwdMatched: 'बेंचमार्क दिव्यांग व्यक्ति का मानदंड पूरा हुआ।',
  pwdUnmatched: 'यह योजना केवल बेंचमार्क दिव्यांग व्यक्तियों के लिए है।',
  pwdFailReason: 'दिव्यांग व्यक्तियों के लिए आरक्षित।',
  pwdReqVal: 'PwD (न्यूनतम 40%)',
  pwdYesVal: 'हाँ (PwD)',
  pwdNoVal: 'दिव्यांगता नहीं',

  rationReqDesc: 'वैध BPL, अंत्योदय (AAY), या प्राथमिकता राशन कार्ड',
  rationUnverified: 'BPL या अंत्योदय राशन कार्ड होने की पुष्टि आवश्यक है।',
  rationMatched: 'पात्र खाद्य सुरक्षा / BPL स्थिति ({card}) सत्यापित।',
  rationUnmatched: 'योजना के लिए परिवार के पास वैध BPL या AAY राशन कार्ड होना आवश्यक है।',
  rationFailReason: 'वैध BPL/AAY खाद्य सुरक्षा कार्ड आवश्यक है।',
  rationReqVal: 'BPL/AAY कार्ड',
  rationNoVal: 'BPL कार्ड नहीं',

  landReqDesc: '{max} एकड़ तक कृषि योग्य भूमि',
  landUnverified: 'भूमि का आकार ({max} एकड़ तक) सत्यापित होना आवश्यक है।',
  landMatched: 'कृषि भूमि ({acres} एकड़) निर्धारित {max} एकड़ सीमा के भीतर है।',
  landUnmatched: '{acres} एकड़ भूमि निर्धारित {max} एकड़ सीमा से अधिक है।',
  landFailReason: 'भूमि आकार ({acres} एकड़) {max} एकड़ से अधिक है।',

  qualityVerified: 'पात्रता मानदंड सत्यापित',
  qualityNeedsInfo: 'सत्यापन आवश्यक',
  qualityNotMet: 'मानदंड पूरे नहीं हुए',
  summaryEligible: 'प्रदान विवरण के अनुसार सभी {count} अनिवार्य मानदंड आधिकारिक नियमों से मेल खाते हैं।',
  summaryNeedsInfo: 'मानदंड मेल खा रहे हैं, लेकिन पूर्ण पात्रता की पुष्टि हेतु {count} आवश्यक जानकारी ({fields}) चाहिए।',
  whatCanChangeNeedsInfo: 'आधिकारिक पात्रता की पुष्टि के लिए {fields} दर्ज करें।',
  disqualDefault: 'एक या अधिक अनिवार्य पात्रता मानदंड पूरे नहीं हुए।',
  summaryNotMet: '{count} अनिवार्य शर्त(शर्तें) पूरी नहीं हुईं: {reasons}',
  whatCanChangeNotMet: 'अपात्र होने का कारण: {reason}'
};

const MR: EngineLocaleDict = {
  notProvided: 'दिलेले नाही',
  orWord: 'किंवा',
  yearsUnit: 'वर्षे',
  yrsUnit: 'वर्षे',
  lakhsUnit: 'लाख',
  acresUnit: 'एकर',
  perYear: '/ वर्ष',
  upToPrefix: 'कमाल',
  standardPathway: 'मानक पात्रता मार्ग',
  alternativePathway: 'पर्यायी मार्ग {num}',
  ayushmanSeniorPathway: 'आयुष्मान वय वंदना (70+ ज्येष्ठ नागरिक)',
  ayushmanBplPathway: 'प्राधान्य कुटुंब / BPL / अंत्योदय कार्डधारक',

  fieldAge: 'वय',
  fieldGender: 'लिंग',
  fieldState: 'राज्य / अधिवास',
  fieldIncome: 'वार्षिक कौटुंबिक उत्पन्न',
  fieldCategory: 'सामाजिक प्रवर्ग (जात / गट)',
  fieldStudent: 'विद्यार्थी स्थिती',
  fieldOccupation: 'व्यवसाय',
  fieldEducation: 'शैक्षणिक स्तर',
  fieldDisability: 'दिव्यांग स्थिती (PwD)',
  fieldRationCard: 'BPL / रेशन कार्ड स्थिती',
  fieldLand: 'शेतजमीन क्षेत्र (एकर)',

  ruleAge: 'वय निकष',
  ruleGender: 'लिंग निकष',
  ruleState: 'राज्य अधिवास निकष',
  ruleIncome: 'उत्पन्न मर्यादा',
  ruleCategory: 'प्रवर्ग पात्रता',
  ruleStudent: 'विद्यार्थी स्थिती',
  ruleOccupation: 'व्यवसाय जुळणी',
  ruleEducation: 'शैक्षणिक पात्रता',
  ruleDisability: 'दिव्यांग निकष',
  ruleRation: 'रेशन कार्ड / BPL स्थिती',
  ruleLand: 'जमीन धारणा मर्यादा',

  ageReqDesc: 'वय {min} ते {max} वर्षांच्या दरम्यान असावे',
  ageUnverified: 'वय पात्रता ({min} ते {max} वर्षे) तपासणे आवश्यक आहे.',
  ageMatched: 'वय ({age} वर्षे) आवश्यक मर्यादेत ({min}-{max} वर्षे) बसते.',
  ageUnmatched: 'वय {age} वर्षे आहे, परंतु योजनेसाठी {min} ते {max} वर्षे आवश्यक आहे.',
  ageFailReason: 'वय {age} वर्षे अनुज्ञेय मर्यादेबाहेर ({min}-{max} वर्षे) आहे.',

  genderReqDesc: 'पात्र लिंग: {allowed}',
  genderUnverified: 'लिंग निकष ({allowed}) तपासणे आवश्यक आहे.',
  genderMatched: 'लिंग ({gender}) योजनेच्या निकषांशी जुळते.',
  genderUnmatched: 'ही योजना {allowed} साठी आहे, परंतु प्रोफाइलमध्ये {gender} आहे.',
  genderFailReason: 'फक्त {allowed} साठी राखीव.',

  stateReqDesc: 'रहिवासी / अधिवास राज्य: {allowed}',
  stateUnverified: 'राज्य अधिवास ({allowed}) तपासणे आवश्यक आहे.',
  stateMatched: 'राज्य अधिवास ({state}) आवश्यक राज्याशी ({allowed}) जुळतो.',
  stateUnmatched: 'ही योजना केवळ {allowed} रहिवाशांसाठी आहे, परंतु प्रोफाइलमध्ये {state} आहे.',
  stateFailReason: 'अर्जदार {state} मधील आहे, परंतु योजना {allowed} पुरती मर्यादित आहे.',

  incomeReqDesc: 'वार्षिक कौटुंबिक उत्पन्न {maxFormatted} पेक्षा जास्त नसावे',
  incomeUnverified: 'कौटुंबिक उत्पन्न {maxFormatted} पेक्षा कमी असल्याचे तपासणे आवश्यक आहे.',
  incomeMatched: 'वार्षिक उत्पन्न ({income}) कमाल मर्यादेत ({maxLimit}) आहे.',
  incomeUnmatched: 'कौटुंबिक उत्पन्न ({income}) मर्यादेपेक्षा ({maxLimit}) जास्त आहे.',
  incomeFailReason: 'उत्पन्न ({income}) कमाल मर्यादा ({maxLimit}) ओलांडते.',

  catReqDesc: 'सामाजिक प्रवर्ग: {allowed}',
  catUnverified: 'सामाजिक प्रवर्ग ({allowed}) तपासणे आवश्यक आहे.',
  catMatched: 'सामाजिक प्रवर्ग ({cat}) या योजनेसाठी पात्र आहे.',
  catUnmatched: 'योजना {allowed} साठी आहे, परंतु प्रोफाइल प्रवर्ग {cat} आहे.',
  catFailReason: 'आवश्यक प्रवर्ग {allowed}, परंतु प्रोफाइल {cat} आहे.',

  studentReqDesc: 'अर्जदार सक्रिय विद्यार्थी असणे आवश्यक आहे',
  studentUnverified: 'सक्रिय विद्यार्थी नोंदणीची पुष्टी आवश्यक आहे.',
  studentMatched: 'मान्यताप्राप्त शैक्षणिक संस्थेत सक्रिय विद्यार्थी म्हणून नोंदणीकृत.',
  studentUnmatched: 'योजनेसाठी शैक्षणिक संस्थेत सक्रिय प्रवेश आवश्यक आहे.',
  studentFailReason: 'ही योजना फक्त अभ्यासक्रमात प्रवेश घेतलेल्या विद्यार्थ्यांसाठी आहे.',
  studentRequiredVal: 'सक्रिय विद्यार्थी',
  studentActiveVal: 'सक्रिय विद्यार्थी',
  studentNotVal: 'विद्यार्थी नाही',

  occReqDesc: 'पात्र व्यवसाय: {allowed}',
  occUnverified: 'व्यवसाय निकष ({allowed}) तपासणे आवश्यक आहे.',
  occMatched: 'व्यवसाय ({occ}) लक्ष्यित लाभार्थी गटाशी जुळतो.',
  occUnmatched: 'योजना {allowed} साठी आहे, परंतु प्रोफाइल {occ} आहे.',
  occFailReason: '{allowed} साठी आहे, {occ} साठी नाही.',

  eduReqDesc: 'पात्र शैक्षणिक स्तर: {allowed}',
  eduUnverified: 'शैक्षणिक स्तर ({allowed}) तपासणे आवश्यक आहे.',
  eduMatched: 'शैक्षणिक स्तर ({edu}) अभ्यासक्रम अटी पूर्ण करतो.',
  eduUnmatched: 'योजनेसाठी {allowed} आवश्यक आहे, परंतु प्रोफाइलमध्ये {edu} आहे.',
  eduFailReason: 'फक्त {allowed} साठी लागू.',

  pwdReqDesc: 'बेंचमार्क दिव्यांग व्यक्ती (PwD, 40%+ दिव्यांगत्व)',
  pwdUnverified: 'दिव्यांग स्थिती (PwD) तपासणे आवश्यक आहे.',
  pwdMatched: 'बेंचमार्क दिव्यांग निकष पूर्ण झाला.',
  pwdUnmatched: 'ही योजना केवळ बेंचमार्क दिव्यांग व्यक्तींसाठी आहे.',
  pwdFailReason: 'दिव्यांग व्यक्तींसाठी राखीव.',
  pwdReqVal: 'PwD (किमान 40%)',
  pwdYesVal: 'होय (PwD)',
  pwdNoVal: 'दिव्यांग नाही',

  rationReqDesc: 'वैध BPL, अंत्योदय (AAY), किंवा प्राधान्य रेशन कार्ड',
  rationUnverified: 'BPL किंवा अंत्योदय रेशन कार्डची पुष्टी आवश्यक आहे.',
  rationMatched: 'पात्र अन्न सुरक्षा / BPL स्थिती ({card}) सत्यापित.',
  rationUnmatched: 'योजनेसाठी कुटुंबाकडे वैध BPL किंवा AAY रेशन कार्ड आवश्यक आहे.',
  rationFailReason: 'वैध BPL/AAY रेशन कार्ड आवश्यक आहे.',
  rationReqVal: 'BPL/AAY कार्ड',
  rationNoVal: 'BPL कार्ड नाही',

  landReqDesc: '{max} एकर पर्यंत शेतीयोग्य जमीन',
  landUnverified: 'जमिनीचे क्षेत्रफळ ({max} एकर पर्यंत) तपासणे आवश्यक आहे.',
  landMatched: 'शेतजमीन ({acres} एकर) कमाल {max} एकर मर्यादेत आहे.',
  landUnmatched: '{acres} एकर जमीन {max} एकर मर्यादेपेक्षा जास्त आहे.',
  landFailReason: 'जमिनीचे क्षेत्र ({acres} एकर) {max} एकरपेक्षा जास्त आहे.',

  qualityVerified: 'पात्रता निकष तपासले',
  qualityNeedsInfo: 'तपासणी आवश्यक',
  qualityNotMet: 'निकष पूर्ण नाहीत',
  summaryEligible: 'दिलेल्या माहितीनुसार सर्व {count} अनिवार्य निकष शासकीय नियमांशी जुळतात.',
  summaryNeedsInfo: 'निकष जुळत आहेत, परंतु पूर्ण पात्रतेसाठी {count} आवश्यक माहिती ({fields}) देणे गरजेचे आहे.',
  whatCanChangeNeedsInfo: 'अधिकृत पात्रतेची खात्री करण्यासाठी {fields} प्रदान करा.',
  disqualDefault: 'एक किंवा अधिक अनिवार्य पात्रता निकष पूर्ण झाले नाहीत.',
  summaryNotMet: '{count} अनिवार्य अट(अटी) पूर्ण होत नाहीत: {reasons}',
  whatCanChangeNotMet: 'अपात्रतेचे कारण: {reason}'
};

const BN: EngineLocaleDict = {
  notProvided: 'প্রদান করা হয়নি',
  orWord: 'বা',
  yearsUnit: 'বছর',
  yrsUnit: 'বছর',
  lakhsUnit: 'লক্ষ',
  acresUnit: 'একর',
  perYear: '/ বছর',
  upToPrefix: 'সর্বোচ্চ',
  standardPathway: 'মানক যোগ্যতার পথ',
  alternativePathway: 'বিকল্প পথ {num}',
  ayushmanSeniorPathway: 'আয়ুষ্মান বয় বন্দনা (৭০+ প্রবীণ নাগরিক)',
  ayushmanBplPathway: 'অগ্রাধিকার পরিবার / BPL / অন্ত্যোদয় কার্ডধারী',

  fieldAge: 'বয়স',
  fieldGender: 'লিঙ্গ',
  fieldState: 'রাজ্য / নিবাস',
  fieldIncome: 'বার্ষিক পারিবারিক আয়',
  fieldCategory: 'সামাজিক শ্রেণি',
  fieldStudent: 'শিক্ষার্থীর অবস্থা',
  fieldOccupation: 'পেশা',
  fieldEducation: 'শিক্ষাগত যোগ্যতা',
  fieldDisability: 'প্রতিবন্ধকতা (PwD)',
  fieldRationCard: 'BPL / রেশন কার্ড',
  fieldLand: 'কৃষিজমির পরিমাণ (একর)',

  ruleAge: 'বয়সের শর্ত',
  ruleGender: 'লিঙ্গের শর্ত',
  ruleState: 'রাজ্যের স্থায়ী বাসিন্দা',
  ruleIncome: 'আয়ের সীমা',
  ruleCategory: 'শ্রেণিগত যোগ্যতা',
  ruleStudent: 'শিক্ষার্থীর অবস্থা',
  ruleOccupation: 'পেশার মিল',
  ruleEducation: 'শিক্ষাগত যোগ্যতা',
  ruleDisability: 'প্রতিবন্ধকতা শর্ত',
  ruleRation: 'রেশন কার্ড / BPL',
  ruleLand: 'জমির সীমা',

  ageReqDesc: 'বয়স {min} থেকে {max} বছরের মধ্যে হতে হবে',
  ageUnverified: 'বয়সের যোগ্যতা ({min} থেকে {max} বছর) যাচাই করা প্রয়োজন।',
  ageMatched: 'বয়স ({age} বছর) নির্ধারিত সীমা ({min}-{max} বছর) পূরণ করে।',
  ageUnmatched: 'বয়স {age} বছর, কিন্তু প্রকল্পের জন্য {min} থেকে {max} বছর প্রয়োজন।',
  ageFailReason: 'বয়স {age} নির্ধারিত সীমার ({min}-{max} বছর) বাইরে।',

  genderReqDesc: 'যোগ্য লিঙ্গ: {allowed}',
  genderUnverified: 'লিঙ্গের শর্ত ({allowed}) যাচাই করা হয়নি।',
  genderMatched: 'লিঙ্গ ({gender}) প্রকল্পের শর্তের সাথে মিলেছে।',
  genderUnmatched: 'প্রকল্পটি {allowed}-দের জন্য, কিন্তু প্রোফাইলে {gender} রয়েছে।',
  genderFailReason: 'শুধুমাত্র {allowed}-দের জন্য নির্ধারিত।',

  stateReqDesc: 'স্থায়ী বাসিন্দা: {allowed}',
  stateUnverified: 'রাজ্যের নিবাস ({allowed}) যাচাই করতে হবে।',
  stateMatched: 'রাজ্যের নিবাস ({state}) প্রয়োজনীয় রাজ্য ({allowed})-এর সাথে মিলেছে।',
  stateUnmatched: 'প্রকল্পটি শুধুমাত্র {allowed}-এর বাসিন্দাদের জন্য, কিন্তু প্রোফাইলে {state} রয়েছে।',
  stateFailReason: 'আবেদনকারী {state}-এর বাসিন্দা, কিন্তু প্রকল্পটি {allowed}-এ সীমাবদ্ধ।',

  incomeReqDesc: 'বার্ষিক পারিবারিক আয় {maxFormatted}-এর বেশি হওয়া যাবে না',
  incomeUnverified: 'পারিবারিক আয় {maxFormatted}-এর নিচে কিনা যাচাই করতে হবে।',
  incomeMatched: 'পারিবারিক আয় ({income}) নির্ধারিত সীমার ({maxLimit}) মধ্যে রয়েছে।',
  incomeUnmatched: 'পারিবারিক আয় ({income}) নির্ধারিত সীমা ({maxLimit}) অতিক্রম করেছে।',
  incomeFailReason: 'আয় ({income}) সীমা ({maxLimit}) অতিক্রম করেছে।',

  catReqDesc: 'সামাজিক শ্রেণি: {allowed}',
  catUnverified: 'সামাজিক শ্রেণি ({allowed}) যাচাই করা হয়নি।',
  catMatched: 'সামাজিক শ্রেণি ({cat}) এই প্রকল্পের জন্য যোগ্য।',
  catUnmatched: 'প্রকল্পটি {allowed} শ্রেণির জন্য, কিন্তু প্রোফাইলে {cat} রয়েছে।',
  catFailReason: 'প্রয়োজনীয় শ্রেণি {allowed}, কিন্তু প্রোফাইলে {cat} রয়েছে।',

  studentReqDesc: 'আবেদনকারীকে অবশ্যই সক্রিয়ভাবে নথিভুক্ত শিক্ষার্থী হতে হবে',
  studentUnverified: 'সক্রিয় শিক্ষার্থী হিসেবে নথিভুক্তি নিশ্চিত করতে হবে।',
  studentMatched: 'অনুমোদিত শিক্ষা প্রতিষ্ঠানে সক্রিয় শিক্ষার্থী হিসেবে নথিভুক্ত।',
  studentUnmatched: 'প্রকল্পের জন্য শিক্ষা প্রতিষ্ঠানে সক্রিয়ভাবে অধ্যয়নরত হতে হবে।',
  studentFailReason: 'প্রকল্পটি শুধুমাত্র শিক্ষার্থীদের জন্য।',
  studentRequiredVal: 'সক্রিয় শিক্ষার্থী',
  studentActiveVal: 'সক্রিয় শিক্ষার্থী',
  studentNotVal: 'শিক্ষার্থী নন',

  occReqDesc: 'নির্ধারিত পেশা: {allowed}',
  occUnverified: 'পেশার শর্ত ({allowed}) যাচাই করা হয়নি।',
  occMatched: 'পেশা ({occ}) লক্ষ্যযুক্ত গোষ্ঠীর সাথে মিলেছে।',
  occUnmatched: 'প্রকল্পের লক্ষ্য {allowed}, কিন্তু প্রোফাইলে {occ} রয়েছে।',
  occFailReason: '{allowed}-এর জন্য নির্ধারিত, {occ}-এর জন্য নয়।',

  eduReqDesc: 'যোগ্য শিক্ষাগত স্তর: {allowed}',
  eduUnverified: 'শিক্ষাগত স্তর ({allowed}) যাচাই করতে হবে।',
  eduMatched: 'শিক্ষাগত স্তর ({edu}) কোর্সের শর্ত পূরণ করে।',
  eduUnmatched: 'প্রকল্পে {allowed} প্রয়োজন, কিন্তু প্রোফাইলে {edu} আছে।',
  eduFailReason: 'শুধুমাত্র {allowed}-এর জন্য প্রযোজ্য।',

  pwdReqDesc: 'বেঞ্চমার্ক প্রতিবন্ধী ব্যক্তি (PwD, ৪০%+)',
  pwdUnverified: 'প্রতিবন্ধকতার অবস্থা (PwD) যাচাই করা হয়নি।',
  pwdMatched: 'বেঞ্চমার্ক প্রতিবন্ধী শর্ত পূরণ হয়েছে।',
  pwdUnmatched: 'এই প্রকল্পটি শুধুমাত্র প্রতিবন্ধী ব্যক্তিদের জন্য।',
  pwdFailReason: 'প্রতিবন্ধী ব্যক্তিদের জন্য সংরক্ষিত।',
  pwdReqVal: 'PwD (ন্যূনতম ৪০%)',
  pwdYesVal: 'হ্যাঁ (PwD)',
  pwdNoVal: 'প্রতিবন্ধকতা নেই',

  rationReqDesc: 'বৈধ BPL, অন্ত্যোদয় (AAY), বা অগ্রাধিকার রেশন কার্ড',
  rationUnverified: 'BPL বা অন্ত্যোদয় রেশন কার্ডের তথ্য নিশ্চিত করতে হবে।',
  rationMatched: 'যোগ্য খাদ্য সুরক্ষা / BPL অবস্থা ({card}) যাচাই হয়েছে।',
  rationUnmatched: 'পরিবারের কাছে বৈধ BPL বা AAY রেশন কার্ড থাকতে হবে।',
  rationFailReason: 'বৈধ BPL/AAY রেশন কার্ড প্রয়োজন।',
  rationReqVal: 'BPL/AAY কার্ড',
  rationNoVal: 'BPL কার্ড নেই',

  landReqDesc: '{max} একর পর্যন্ত চাষযোগ্য কৃষিজমি',
  landUnverified: 'জমির পরিমাণ ({max} একর পর্যন্ত) যাচাই করতে হবে।',
  landMatched: 'কৃষিজমি ({acres} একর) {max} একরের সীমার মধ্যে আছে।',
  landUnmatched: '{acres} একর জমি নির্ধারিত {max} একর সীমার চেয়ে বেশি।',
  landFailReason: 'জমির পরিমাণ ({acres} একর) {max} একরের বেশি।',

  qualityVerified: 'যোগ্যতার শর্ত যাচাই হয়েছে',
  qualityNeedsInfo: 'তথ্য যাচাই প্রয়োজন',
  qualityNotMet: 'শর্ত পূরণ হয়নি',
  summaryEligible: 'প্রদত্ত তথ্য অনুযায়ী সব {count}টি বাধ্যতামূলক শর্ত সরকারি নির্দেশিকার সাথে মিলেছে।',
  summaryNeedsInfo: 'শর্তাবলি সামঞ্জস্যপূর্ণ, তবে পূর্ণ যোগ্যতা নিশ্চিত করতে {count}টি প্রয়োজনীয় তথ্য ({fields}) দরকার।',
  whatCanChangeNeedsInfo: 'সরকারি শর্ত পূরণ হচ্ছে কিনা তা নিশ্চিত করতে {fields} প্রদান করুন।',
  disqualDefault: 'এক বা একাধিক বাধ্যতামূলক যোগ্যতার শর্ত পূরণ হয়নি।',
  summaryNotMet: '{count}টি বাধ্যতামূলক শর্ত পূরণ হয়নি: {reasons}',
  whatCanChangeNotMet: 'বাদ পড়ার কারণ: {reason}'
};

const TA: EngineLocaleDict = {
  notProvided: 'வழங்கப்படவில்லை',
  orWord: 'அல்லது',
  yearsUnit: 'ஆண்டுகள்',
  yrsUnit: 'வயது',
  lakhsUnit: 'லட்சம்',
  acresUnit: 'ஏக்கர்',
  perYear: '/ ஆண்டு',
  upToPrefix: 'அதிகபட்சம்',
  standardPathway: 'நிலையான தகுதி வழிமுறை',
  alternativePathway: 'மாற்று வழிமுறை {num}',
  ayushmanSeniorPathway: 'ஆயுஷ்மான் வய வந்தனா (70+ மூத்த குடிமக்கள்)',
  ayushmanBplPathway: 'முன்னுரிமை குடும்பம் / BPL / அந்த்யோதயா அட்டைதாரர்',

  fieldAge: 'வயது',
  fieldGender: 'பாலினம்',
  fieldState: 'மாநிலம் / இருப்பிடம்',
  fieldIncome: 'குடும்ப ஆண்டு வருமானம்',
  fieldCategory: 'சமூகப் பிரிவு',
  fieldStudent: 'மாணவர் நிலை',
  fieldOccupation: 'தொழில் / பணி',
  fieldEducation: 'கல்வித் தகுதி',
  fieldDisability: 'மாற்றுத்திறனாளி நிலை (PwD)',
  fieldRationCard: 'BPL / ரேஷன் அட்டை நிலை',
  fieldLand: 'விவசாய நில அளவு (ஏக்கர்)',

  ruleAge: 'வயது வரம்பு',
  ruleGender: 'பாலின விதி',
  ruleState: 'மாநில இருப்பிட விதி',
  ruleIncome: 'வருமான உச்சவரம்பு',
  ruleCategory: 'வகுப்பு தகுதி',
  ruleStudent: 'மாணவர் நிலை',
  ruleOccupation: 'தொழில் பொருத்தம்',
  ruleEducation: 'கல்வித் தகுதி',
  ruleDisability: 'மாற்றுத்திறனாளி விதி',
  ruleRation: 'ரேஷன் அட்டை / BPL',
  ruleLand: 'நில உச்சவரம்பு',

  ageReqDesc: 'வயது {min} முதல் {max} ஆண்டுகளுக்குள் இருக்க வேண்டும்',
  ageUnverified: 'வயது தகுதி ({min} முதல் {max} வரை) சரிபார்க்கப்பட வேண்டும்.',
  ageMatched: 'வயது ({age}) தேவையான வரம்பிற்குள் ({min}-{max}) உள்ளது.',
  ageUnmatched: 'வயது {age}, ஆனால் திட்டத்திற்கு {min} முதல் {max} வயது தேவை.',
  ageFailReason: 'வயது {age} அனுமதிக்கப்பட்ட வரம்பிற்கு ({min}-{max}) வெளியே உள்ளது.',

  genderReqDesc: 'தகுதியான பாலினம்: {allowed}',
  genderUnverified: 'பாலின விதி ({allowed}) சரிபார்க்கப்படவில்லை.',
  genderMatched: 'பாலினம் ({gender}) திட்ட விதிகளுடன் பொருந்துகிறது.',
  genderUnmatched: 'இந்தத் திட்டம் {allowed}-க்கானது, ஆனால் சுயவிவரம் {gender} என உள்ளது.',
  genderFailReason: '{allowed}-க்கு மட்டுமே ஒதுக்கப்பட்டது.',

  stateReqDesc: 'வசிக்கும் மாநிலம்: {allowed}',
  stateUnverified: 'மாநில இருப்பிடம் ({allowed}) சரிபார்க்கப்பட வேண்டும்.',
  stateMatched: 'மாநில இருப்பிடம் ({state}) தேவையான மாநிலத்துடன் ({allowed}) பொருந்துகிறது.',
  stateUnmatched: 'இந்தத் திட்டம் {allowed} குடியிருப்பாளர்களுக்கு மட்டுமே, ஆனால் சுயவிவரம் {state} என உள்ளது.',
  stateFailReason: 'விண்ணப்பதாரர் {state}-ஐச் சேர்ந்தவர், ஆனால் திட்டம் {allowed}-க்கு மட்டுமே.',

  incomeReqDesc: 'குடும்ப ஆண்டு வருமானம் {maxFormatted}-க்கு மிகாமல் இருக்க வேண்டும்',
  incomeUnverified: 'குடும்ப வருமானம் {maxFormatted}-க்கு கீழ் உள்ளதா எனச் சரிபார்க்க வேண்டும்.',
  incomeMatched: 'குடும்ப ஆண்டு வருமானம் ({income}) வரம்பிற்குள் ({maxLimit}) உள்ளது.',
  incomeUnmatched: 'குடும்ப வருமானம் ({income}) வரம்பை ({maxLimit}) விட அதிகமாக உள்ளது.',
  incomeFailReason: 'வருமானம் ({income}) வரம்பை ({maxLimit}) தாண்டியுள்ளது.',

  catReqDesc: 'சமூகப் பிரிவு: {allowed}',
  catUnverified: 'சமூகப் பிரிவு ({allowed}) சரிபார்க்கப்படவில்லை.',
  catMatched: 'சமூகப் பிரிவு ({cat}) இத்திட்டத்திற்குத் தகுதியானது.',
  catUnmatched: 'திட்டம் {allowed} பிரிவினருக்கானது, ஆனால் சுயவிவரப் பிரிவு {cat}.',
  catFailReason: 'தேவையான பிரிவு {allowed}, ஆனால் சுயவிவரம் {cat}.',

  studentReqDesc: 'விண்ணப்பதாரர் தற்போது படிக்கும் மாணவராக இருக்க வேண்டும்',
  studentUnverified: 'மாணவர் சேர்க்கை உறுதி செய்யப்பட வேண்டும்.',
  studentMatched: 'அங்கீகரிக்கப்பட்ட கல்வி நிறுவனத்தில் படிக்கும் மாணவர்.',
  studentUnmatched: 'இத்திட்டத்திற்குக் கல்வி நிறுவனத்தில் மாணவராகப் படிக்க வேண்டும்.',
  studentFailReason: 'படிக்கும் மாணவர்களுக்கு மட்டுமே இத்திட்டம்.',
  studentRequiredVal: 'படிக்கும் மாணவர்',
  studentActiveVal: 'படிக்கும் மாணவர்',
  studentNotVal: 'மாணவர் அல்ல',

  occReqDesc: 'தகுதியான தொழில்கள்: {allowed}',
  occUnverified: 'தொழில் தகுதி ({allowed}) சரிபார்க்கப்படவில்லை.',
  occMatched: 'தொழில் ({occ}) இலக்கு குழுவுடன் பொருந்துகிறது.',
  occUnmatched: 'திட்டம் {allowed}-க்கானது, ஆனால் சுயவிவரம் {occ} என உள்ளது.',
  occFailReason: '{allowed}-க்கு மட்டுமே, {occ}-க்கு அல்ல.',

  eduReqDesc: 'தகுதியான கல்வி நிலைகள்: {allowed}',
  eduUnverified: 'கல்வி நிலை ({allowed}) சரிபார்க்கப்பட வேண்டும்.',
  eduMatched: 'கல்வி நிலை ({edu}) தேவைகளைப் பூர்த்தி செய்கிறது.',
  eduUnmatched: 'திட்டத்திற்கு {allowed} தேவை, ஆனால் சுயவிவரம் {edu} என உள்ளது.',
  eduFailReason: '{allowed}-க்கு மட்டுமே பொருந்தும்.',

  pwdReqDesc: 'குறைபாடுடைய மாற்றுத்திறனாளி (PwD, 40%+)',
  pwdUnverified: 'மாற்றுத்திறனாளி நிலை (PwD) சரிபார்க்கப்படவில்லை.',
  pwdMatched: 'மாற்றுத்திறனாளி தகுதி பூர்த்தி செய்யப்பட்டது.',
  pwdUnmatched: 'இத்திட்டம் மாற்றுத்திறனாளிகளுக்கு மட்டுமே.',
  pwdFailReason: 'மாற்றுத்திறனாளிகளுக்காக ஒதுக்கப்பட்டது.',
  pwdReqVal: 'PwD (குறைந்தபட்சம் 40%)',
  pwdYesVal: 'ஆம் (PwD)',
  pwdNoVal: 'மாற்றுத்திறனாளி அல்ல',

  rationReqDesc: 'செல்லுபடியாகும் BPL, அந்த்யோதயா (AAY) அல்லது முன்னுரிமை ரேஷன் அட்டை',
  rationUnverified: 'BPL அல்லது AAY ரேஷன் அட்டை உள்ளதா என உறுதி செய்ய வேண்டும்.',
  rationMatched: 'குடும்ப உணவுப் பாதுகாப்பு / BPL நிலை ({card}) சரிபார்க்கப்பட்டது.',
  rationUnmatched: 'குடும்பத்திடம் செல்லுபடியாகும் BPL அல்லது AAY ரேஷன் அட்டை இருக்க வேண்டும்.',
  rationFailReason: 'செல்லுபடியாகும் BPL/AAY அட்டை தேவை.',
  rationReqVal: 'BPL/AAY அட்டை',
  rationNoVal: 'BPL அட்டை இல்லை',

  landReqDesc: '{max} ஏக்கர் வரை விவசாய நிலம்',
  landUnverified: 'நில அளவு ({max} ஏக்கர் வரை) சரிபார்க்கப்பட வேண்டும்.',
  landMatched: 'விவசாய நிலம் ({acres} ஏக்கர்) {max} ஏக்கர் வரம்பிற்குள் உள்ளது.',
  landUnmatched: '{acres} ஏக்கர் நிலம் {max} ஏக்கர் வரம்பை விட அதிகம்.',
  landFailReason: 'நில அளவு ({acres} ஏக்கர்) {max} ஏக்கரை விட அதிகம்.',

  qualityVerified: 'தகுதி விதிகள் சரிபார்க்கப்பட்டன',
  qualityNeedsInfo: 'சரிபார்ப்பு தேவை',
  qualityNotMet: 'விதிகள் பொருந்தவில்லை',
  summaryEligible: 'வழங்கப்பட்ட விவரங்களின்படி அனைத்து {count} கட்டாய விதிகளும் அதிகாரப்பூர்வ வழிகாட்டுதல்களுடன் பொருந்துகின்றன.',
  summaryNeedsInfo: 'தற்போதைய விவரங்கள் பொருந்துகின்றன, ஆனால் முழுத் தகுதியை உறுதிப்படுத்த {count} கூடுதல் தகவல் ({fields}) தேவை.',
  whatCanChangeNeedsInfo: 'அதிகாரப்பூர்வ தகுதியை உறுதிப்படுத்த {fields} வழங்கவும்.',
  disqualDefault: 'ஒன்று அல்லது அதற்கு மேற்பட்ட கட்டாயத் தகுதி விதிகள் பூர்த்தி செய்யப்படவில்லை.',
  summaryNotMet: '{count} கட்டாய விதி(கள்) பொருந்தவில்லை: {reasons}',
  whatCanChangeNotMet: 'விலக்கப்பட்ட காரணம்: {reason}'
};

const TE: EngineLocaleDict = {
  notProvided: 'అందించబడలేదు',
  orWord: 'లేదా',
  yearsUnit: 'సంవత్సరాలు',
  yrsUnit: 'సం.',
  lakhsUnit: 'లక్షలు',
  acresUnit: 'ఎకరాలు',
  perYear: '/ సంవత్సరం',
  upToPrefix: 'గరిష్టంగా',
  standardPathway: 'ప్రామాణిక అర్హత మార్గం',
  alternativePathway: 'ప్రత్యామ్నాయ మార్గం {num}',
  ayushmanSeniorPathway: 'ఆయుష్మాన్ వయ వందన (70+ సీనియర్ సిటిజన్లు)',
  ayushmanBplPathway: 'ప్రాధాన్యత కుటుంబం / BPL / అంత్యోదయ కార్డ్ హోల్డర్',

  fieldAge: 'వయస్సు',
  fieldGender: 'లింగం',
  fieldState: 'రాష్ట్రం / నివాసం',
  fieldIncome: 'కుటుంబ వార్షిక ఆదాయం',
  fieldCategory: 'సామాజిక వర్గం',
  fieldStudent: 'విద్యార్థి స్థితి',
  fieldOccupation: 'వృత్తి',
  fieldEducation: 'విద్యార్హత',
  fieldDisability: 'దివ్యాంగ స్థితి (PwD)',
  fieldRationCard: 'BPL / రేషన్ కార్డ్ స్థితి',
  fieldLand: 'వ్యవసాయ భూమి (ఎకరాలు)',

  ruleAge: 'వయస్సు నిబంధన',
  ruleGender: 'లింగ నిబంధన',
  ruleState: 'రాష్ట్ర నివాస నిబంధన',
  ruleIncome: 'ఆదాయ పరిమితి',
  ruleCategory: 'వర్గ అర్హత',
  ruleStudent: 'విద్యార్థి స్థితి',
  ruleOccupation: 'వృత్తి సరిపోలిక',
  ruleEducation: 'విద్యార్హత',
  ruleDisability: 'దివ్యాంగ నిబంధన',
  ruleRation: 'రేషన్ కార్డ్ / BPL',
  ruleLand: 'భూమి పరిమితి',

  ageReqDesc: 'వయస్సు {min} నుండి {max} సంవత్సరాల మధ్య ఉండాలి',
  ageUnverified: 'వయస్సు అర్హత ({min} నుండి {max} సం.) ధృవీకరించాలి.',
  ageMatched: 'వయస్సు ({age} సం.) అవసరమైన పరిధికి ({min}-{max} సం.) సరిపోతుంది.',
  ageUnmatched: 'వయస్సు {age} సం., కానీ పథకానికి {min} నుండి {max} సం. ఉండాలి.',
  ageFailReason: 'వయస్సు {age} అనుమతించిన పరిధి ({min}-{max} సం.) వెలుపల ఉంది.',

  genderReqDesc: 'అర్హమైన లింగం: {allowed}',
  genderUnverified: 'లింగ నిబంధన ({allowed}) ధృవీకరించబడలేదు.',
  genderMatched: 'లింగం ({gender}) పథకం నిబంధనలకు సరిపోతుంది.',
  genderUnmatched: 'ఈ పథకం {allowed} కోసం, కానీ ప్రొఫైల్ {gender} గా ఉంది.',
  genderFailReason: '{allowed} కు మాత్రమే ప్రత్యేకించబడింది.',

  stateReqDesc: 'నివాస రాష్ట్రం: {allowed}',
  stateUnverified: 'రాష్ట్ర నివాసం ({allowed}) ధృవీకరించాలి.',
  stateMatched: 'రాష్ట్ర నివాసం ({state}) అవసరమైన రాష్ట్రంతో ({allowed}) సరిపోతుంది.',
  stateUnmatched: 'ఈ పథకం {allowed} నివాసితులకు మాత్రమే, కానీ ప్రొఫైల్‌లో {state} ఉంది.',
  stateFailReason: 'దరఖాస్తుదారు {state} వాసి, కానీ పథకం {allowed} కు పరిమితం.',

  incomeReqDesc: 'కుటుంబ వార్షిక ఆదాయం {maxFormatted} మించకూడదు',
  incomeUnverified: 'కుటుంబ ఆదాయం {maxFormatted} కంటే తక్కువగా ఉందని ధృవీకరించాలి.',
  incomeMatched: 'కుటుంబ ఆదాయం ({income}) గరిష్ట పరిమితి ({maxLimit}) లోపు ఉంది.',
  incomeUnmatched: 'కుటుంబ ఆదాయం ({income}) పరిమితి ({maxLimit}) మించింది.',
  incomeFailReason: 'ఆదాయం ({income}) పరిమితి ({maxLimit}) కంటే ఎక్కువ.',

  catReqDesc: 'సామాజిక వర్గం: {allowed}',
  catUnverified: 'సామాజిక వర్గం ({allowed}) ధృవీకరించబడలేదు.',
  catMatched: 'సామాజిక వర్గం ({cat}) ఈ పథకానికి అర్హమైనది.',
  catUnmatched: 'పథకం {allowed} వర్గానికి చెందినది, కానీ ప్రొఫైల్ {cat}.',
  catFailReason: 'అవసరమైన వర్గం {allowed}, కానీ ప్రొఫైల్ {cat}.',

  studentReqDesc: 'దరఖాస్తుదారు ప్రస్తుతం చదువుతున్న విద్యార్థి అయి ఉండాలి',
  studentUnverified: 'విద్యార్థి నమోదును నిర్ధారించాలి.',
  studentMatched: 'గుర్తింపు పొందిన విద్యాసంస్థలో చురుకైన విద్యార్థిగా నమోదు.',
  studentUnmatched: 'పథకం కోసం విద్యాసంస్థలో చదువుతున్న విద్యార్థి అయి ఉండాలి.',
  studentFailReason: 'చదువుతున్న విద్యార్థులకు మాత్రమే ఈ పథకం.',
  studentRequiredVal: 'చురుకైన విద్యార్థి',
  studentActiveVal: 'చురుకైన విద్యార్థి',
  studentNotVal: 'విద్యార్థి కాదు',

  occReqDesc: 'నిర్దేశించిన వృత్తులు: {allowed}',
  occUnverified: 'వృత్తి నిబంధన ({allowed}) ధృవీకరించబడలేదు.',
  occMatched: 'వృత్తి ({occ}) లక్షిత లబ్ధిదారుల వర్గానికి సరిపోతుంది.',
  occUnmatched: 'పథకం {allowed} కోసం, కానీ ప్రొఫైల్ {occ} గా ఉంది.',
  occFailReason: '{allowed} కు మాత్రమే, {occ} కు కాదు.',

  eduReqDesc: 'అర్హమైన విద్యా స్థాయిలు: {allowed}',
  eduUnverified: 'విద్యా స్థాయి ({allowed}) ధృవీకరించాలి.',
  eduMatched: 'విద్యా స్థాయి ({edu}) కోర్సు అవసరాలకు సరిపోతుంది.',
  eduUnmatched: 'పథకానికి {allowed} అవసరం, కానీ ప్రొఫైల్‌లో {edu} ఉంది.',
  eduFailReason: '{allowed} కు మాత్రమే వర్తిస్తుంది.',

  pwdReqDesc: 'బెంచ్‌మార్క్ దివ్యాంగ వ్యక్తి (PwD, 40%+)',
  pwdUnverified: 'దివ్యాంగ స్థితి (PwD) ధృవీకరించబడలేదు.',
  pwdMatched: 'దివ్యాంగ నిబంధన నెరవేరింది.',
  pwdUnmatched: 'ఈ పథకం దివ్యాంగుల కోసం మాత్రమే ప్రత్యేకించబడింది.',
  pwdFailReason: 'దివ్యాంగుల కోసం రిజర్వ్ చేయబడింది.',
  pwdReqVal: 'PwD (కనీసం 40%)',
  pwdYesVal: 'అవును (PwD)',
  pwdNoVal: 'దివ్యాంగత్వం లేదు',

  rationReqDesc: 'చెల్లుబాటు అయ్యే BPL, అంత్యోదయ (AAY), లేదా ప్రాధాన్యత రేషన్ కార్డ్',
  rationUnverified: 'BPL లేదా AAY రేషన్ కార్డ్ ఉన్నట్లు నిర్ధారించాలి.',
  rationMatched: 'కుటుంబ ఆహార భద్రత / BPL స్థితి ({card}) ధృవీకరించబడింది.',
  rationUnmatched: 'కుటుంబం వద్ద చెల్లుబాటు అయ్యే BPL లేదా AAY రేషన్ కార్డ్ ఉండాలి.',
  rationFailReason: 'చెల్లుబాటు అయ్యే BPL/AAY కార్డ్ అవసరం.',
  rationReqVal: 'BPL/AAY కార్డ్',
  rationNoVal: 'BPL కార్డ్ లేదు',

  landReqDesc: '{max} ఎకరాల వరకు వ్యవసాయ భూమి',
  landUnverified: 'భూమి విస్తీర్ణం ({max} ఎకరాల వరకు) ధృవీకరించాలి.',
  landMatched: 'వ్యవసాయ భూమి ({acres} ఎకరాలు) {max} ఎకరాల పరిమితిలో ఉంది.',
  landUnmatched: '{acres} ఎకరాల భూమి {max} ఎకరాల పరిమితిని మించింది.',
  landFailReason: 'భూమి విస్తీర్ణం ({acres} ఎకరాలు) {max} ఎకరాల కంటే ఎక్కువ.',

  qualityVerified: 'అర్హత నిబంధనలు ధృవీకరించబడ్డాయి',
  qualityNeedsInfo: 'ధృవీకరణ అవసరం',
  qualityNotMet: 'నిబంధనలు సరిపోలలేదు',
  summaryEligible: 'అందించిన వివరాల ప్రకారం మొత్తం {count} తప్పనిసరి నిబంధనలు అధికారిక మార్గదర్శకాలకు సరిపోతున్నాయి.',
  summaryNeedsInfo: 'నిబంధనలు సరిపోతున్నాయి, కానీ పూర్తి అర్హతను నిర్ధారించడానికి {count} అవసరమైన సమాచారం ({fields}) కావాలి.',
  whatCanChangeNeedsInfo: 'అధికారిక అర్హతను నిర్ధారించడానికి {fields} అందించండి.',
  disqualDefault: 'ఒకటి లేదా అంతకంటే ఎక్కువ తప్పనిసరి అర్హత నిబంధనలు నెరవేరలేదు.',
  summaryNotMet: '{count} తప్పనిసరి నిబంధన(లు) సరిపోలలేదు: {reasons}',
  whatCanChangeNotMet: 'మినహాయింపు కారణం: {reason}'
};

const GU: EngineLocaleDict = {
  notProvided: 'આપેલ નથી',
  orWord: 'અથવા',
  yearsUnit: 'વર્ષ',
  yrsUnit: 'વર્ષ',
  lakhsUnit: 'લાખ',
  acresUnit: 'એકર',
  perYear: '/ વર્ષ',
  upToPrefix: 'મહત્તમ',
  standardPathway: 'માનક પાત્રતા માર્ગ',
  alternativePathway: 'વૈકલ્પિક માર્ગ {num}',
  ayushmanSeniorPathway: 'આયુષ્માન વય વંદના (70+ વરિષ્ઠ નાગરિકો)',
  ayushmanBplPathway: 'અગ્રતા કુટુંબ / BPL / અંત્યોદય કાર્ડધારક',

  fieldAge: 'ઉંમર',
  fieldGender: 'જાતિ (લિંગ)',
  fieldState: 'રાજ્ય / નિવાસ',
  fieldIncome: 'વાર્ષિક કૌટુંબિક આવક',
  fieldCategory: 'સામાજિક વર્ગ',
  fieldStudent: 'વિદ્યાર્થી સ્થિતિ',
  fieldOccupation: 'વ્યવસાય',
  fieldEducation: 'શૈક્ષણિક સ્તર',
  fieldDisability: 'દિવ્યાંગ સ્થિતિ (PwD)',
  fieldRationCard: 'BPL / રેશન કાર્ડ',
  fieldLand: 'ખેતીની જમીન (એકર)',

  ruleAge: 'ઉંમરનો નિયમ',
  ruleGender: 'લિંગ માપદંડ',
  ruleState: 'રાજ્ય નિવાસ નિયમ',
  ruleIncome: 'આવક મર્યાદા',
  ruleCategory: 'વર્ગ પાત્રતા',
  ruleStudent: 'વિદ્યાર્થી સ્થિતિ',
  ruleOccupation: 'વ્યવસાય મેળ',
  ruleEducation: 'શૈક્ષણિક લાયકાત',
  ruleDisability: 'દિવ્યાંગ માપદંડ',
  ruleRation: 'રેશન કાર્ડ / BPL',
  ruleLand: 'જમીન મર્યાદા',

  ageReqDesc: 'ઉંમર {min} થી {max} વર્ષની વચ્ચે હોવી જોઈએ',
  ageUnverified: 'ઉંમર પાત્રતા ({min} થી {max} વર્ષ) ચકાસવી જરૂરી છે.',
  ageMatched: 'ઉંમર ({age} વર્ષ) જરૂરી મર્યાદા ({min}-{max} વર્ષ) મુજબ છે.',
  ageUnmatched: 'ઉંમર {age} વર્ષ છે, પરંતુ યોજના માટે {min} થી {max} વર્ષ જરૂરી છે.',
  ageFailReason: 'ઉંમર {age} વર્ષ માન્ય મર્યાદા ({min}-{max} વર્ષ) બહાર છે.',

  genderReqDesc: 'પાત્ર જાતિ: {allowed}',
  genderUnverified: 'જાતિનો નિયમ ({allowed}) ચકાસાયેલ નથી.',
  genderMatched: 'જાતિ ({gender}) યોજનાના નિયમો સાથે મેળ ખાય છે.',
  genderUnmatched: 'યોજના {allowed} માટે છે, પરંતુ પ્રોફાઇલમાં {gender} છે.',
  genderFailReason: 'ફક્ત {allowed} માટે નિર્ધારિત.',

  stateReqDesc: 'નિવાસી રાજ્ય: {allowed}',
  stateUnverified: 'રાજ્ય નિવાસ ({allowed}) ચકાસવું જરૂરી છે.',
  stateMatched: 'રાજ્ય નિવાસ ({state}) જરૂરી રાજ્ય ({allowed}) સાથે મેળ ખાય છે.',
  stateUnmatched: 'યોજના ફક્ત {allowed} ના રહેવાસીઓ માટે છે, પરંતુ પ્રોફાઇલમાં {state} છે.',
  stateFailReason: 'અરજદાર {state} ના છે, પરંતુ યોજના {allowed} પૂરતી મર્યાદિત છે.',

  incomeReqDesc: 'વાર્ષિક કૌટુંબિક આવક {maxFormatted} થી વધુ ન હોવી જોઈએ',
  incomeUnverified: 'કૌટુંબિક આવક {maxFormatted} થી ઓછી હોવાની ચકાસણી જરૂરી છે.',
  incomeMatched: 'કૌટુંબિક આવક ({income}) મહત્તમ મર્યાદા ({maxLimit}) ની અંદર છે.',
  incomeUnmatched: 'કૌટુંબિક આવક ({income}) મર્યાદા ({maxLimit}) કરતાં વધુ છે.',
  incomeFailReason: 'આવક ({income}) મર્યાદા ({maxLimit}) કરતાં વધુ છે.',

  catReqDesc: 'સામાજિક વર્ગ: {allowed}',
  catUnverified: 'સામાજિક વર્ગ ({allowed}) ચકાસાયેલ નથી.',
  catMatched: 'સામાજિક વર્ગ ({cat}) આ યોજના માટે પાત્ર છે.',
  catUnmatched: 'યોજના {allowed} વર્ગ માટે છે, પરંતુ પ્રોફાઇલ વર્ગ {cat} છે.',
  catFailReason: 'જરૂરી વર્ગ {allowed}, પરંતુ પ્રોફાઇલ {cat} છે.',

  studentReqDesc: 'અરજદાર સક્રિયપણે નોંધાયેલ વિદ્યાર્થી હોવો જોઈએ',
  studentUnverified: 'સક્રિય વિદ્યાર્થી નોંધણીની પુષ્ટિ જરૂરી છે.',
  studentMatched: 'માન્ય શૈક્ષણિક સંસ્થામાં સક્રિય વિદ્યાર્થી તરીકે નોંધાયેલ.',
  studentUnmatched: 'યોજના માટે શૈક્ષણિક સંસ્થામાં સક્રિય વિદ્યાર્થી હોવું જરૂરી છે.',
  studentFailReason: 'યોજના ફક્ત અભ્યાસ કરતા વિદ્યાર્થીઓ માટે છે.',
  studentRequiredVal: 'સક્રિય વિદ્યાર્થી',
  studentActiveVal: 'સક્રિય વિદ્યાર્થી',
  studentNotVal: 'વિદ્યાર્થી નથી',

  occReqDesc: 'નિર્ધારિત વ્યવસાયો: {allowed}',
  occUnverified: 'વ્યવસાયનો નિયમ ({allowed}) ચકાસાયેલ નથી.',
  occMatched: 'વ્યવસાય ({occ}) લક્ષિત લાભાર્થી જૂથ સાથે મેળ ખાય છે.',
  occUnmatched: 'યોજના {allowed} માટે છે, પરંતુ પ્રોફાઇલ {occ} છે.',
  occFailReason: '{allowed} માટે છે, {occ} માટે નહીં.',

  eduReqDesc: 'પાત્ર શૈક્ષણિક સ્તર: {allowed}',
  eduUnverified: 'શૈક્ષણિક સ્તર ({allowed}) ચકાસવું જરૂરી છે.',
  eduMatched: 'શૈક્ષણિક સ્તર ({edu}) કોર્સની જરૂરિયાતો પૂર્ણ કરે છે.',
  eduUnmatched: 'યોજના માટે {allowed} જરૂરી છે, પરંતુ પ્રોફાઇલમાં {edu} છે.',
  eduFailReason: 'ફક્ત {allowed} માટે લાગુ.',

  pwdReqDesc: 'બેન્ચમાર્ક દિવ્યાંગ વ્યક્તિ (PwD, 40%+)',
  pwdUnverified: 'દિવ્યાંગ સ્થિતિ (PwD) ચકાસાયેલ નથી.',
  pwdMatched: 'દિવ્યાંગ વ્યક્તિનો માપદંડ પૂર્ણ થયો.',
  pwdUnmatched: 'આ યોજના ફક્ત દિવ્યાંગ વ્યક્તિઓ માટે છે.',
  pwdFailReason: 'દિવ્યાંગ વ્યક્તિઓ માટે અનામત.',
  pwdReqVal: 'PwD (ઓછામાં ઓછું 40%)',
  pwdYesVal: 'હા (PwD)',
  pwdNoVal: 'દિવ્યાંગ નથી',

  rationReqDesc: 'માન્ય BPL, અંત્યોદય (AAY), અથવા અગ્રતા રેશન કાર્ડ',
  rationUnverified: 'BPL અથવા AAY રેશન કાર્ડની પુષ્ટિ જરૂરી છે.',
  rationMatched: 'પાત્ર ખાદ્ય સુરક્ષા / BPL સ્થિતિ ({card}) ચકાસાયેલ.',
  rationUnmatched: 'કુટુંબ પાસે માન્ય BPL અથવા AAY રેશન કાર્ડ હોવું જરૂરી છે.',
  rationFailReason: 'માન્ય BPL/AAY રેશન કાર્ડ જરૂરી છે.',
  rationReqVal: 'BPL/AAY કાર્ડ',
  rationNoVal: 'BPL કાર્ડ નથી',

  landReqDesc: '{max} એકર સુધી ખેતીલાયક જમીન',
  landUnverified: 'જમીનનું કદ ({max} એકર સુધી) ચકાસવું જરૂરી છે.',
  landMatched: 'ખેતીની જમીન ({acres} એકર) {max} એકરની મર્યાદામાં છે.',
  landUnmatched: '{acres} એકર જમીન {max} એકરની મર્યાદા કરતાં વધુ છે.',
  landFailReason: 'જમીન ({acres} એકર) {max} એકર કરતાં વધુ છે.',

  qualityVerified: 'પાત્રતાના નિયમો ચકાસાયા',
  qualityNeedsInfo: 'ચકાસણી જરૂરી',
  qualityNotMet: 'શરતો પૂરી થતી નથી',
  summaryEligible: 'આપેલી વિગતોના આધારે તમામ {count} ફરજિયાત નિયમો સત્તાવાર માર્ગદર્શિકા સાથે મેળ ખાય છે.',
  summaryNeedsInfo: 'નિયમો મેળ ખાય છે, પરંતુ સંપૂર્ણ પાત્રતાની પુષ્ટિ માટે {count} આવશ્યક માહિતી ({fields}) જરૂરી છે.',
  whatCanChangeNeedsInfo: 'સત્તાવાર પાત્રતાની પુષ્ટિ કરવા માટે {fields} આપો.',
  disqualDefault: 'એક અથવા વધુ ફરજિયાત પાત્રતા શરતો પૂરી થઈ નથી.',
  summaryNotMet: '{count} ફરજિયાત શરત(શરતો) પૂરી થતી નથી: {reasons}',
  whatCanChangeNotMet: 'બાકાત રાખવાનું કારણ: {reason}'
};

const KN: EngineLocaleDict = {
  notProvided: 'ಒದಗಿಸಲಾಗಿಲ್ಲ',
  orWord: 'ಅಥವಾ',
  yearsUnit: 'ವರ್ಷಗಳು',
  yrsUnit: 'ವರ್ಷ',
  lakhsUnit: 'ಲಕ್ಷ',
  acresUnit: 'ಎಕರೆ',
  perYear: '/ ವರ್ಷ',
  upToPrefix: 'ಗರಿಷ್ಠ',
  standardPathway: 'ಪ್ರಮಾಣಿತ ಅರ್ಹತಾ ಮಾರ್ಗ',
  alternativePathway: 'ಪರ್ಯಾಯ ಮಾರ್ಗ {num}',
  ayushmanSeniorPathway: 'ಆಯುಷ್ಮಾನ್ ವಯ ವಂದನಾ (70+ ಹಿರಿಯ ನಾಗರಿಕರು)',
  ayushmanBplPathway: 'ಆದ್ಯತಾ ಕುಟುಂಬ / BPL / ಅಂತ್ಯೋದಯ ಕಾರ್ಡ್‌ದಾರರು',

  fieldAge: 'ವಯಸ್ಸು',
  fieldGender: 'ಲಿಂಗ',
  fieldState: 'ರಾಜ್ಯ / ವಾಸಸ್ಥಳ',
  fieldIncome: 'ವಾರ್ಷಿಕ ಕುಟುಂಬ ಆದಾಯ',
  fieldCategory: 'ಸಾಮಾಜಿಕ ವರ್ಗ',
  fieldStudent: 'ವಿದ್ಯಾರ್ಥಿ ಸ್ಥಿತಿ',
  fieldOccupation: 'ವೃತ್ತಿ',
  fieldEducation: 'ಶಿಕ್ಷಣ ಮಟ್ಟ',
  fieldDisability: 'ವಿಕಲಚೇತನ ಸ್ಥಿತಿ (PwD)',
  fieldRationCard: 'BPL / ಪಡಿತರ ಚೀಟಿ',
  fieldLand: 'ಕೃಷಿ ಭೂಮಿ (ಎಕರೆ)',

  ruleAge: 'ವಯಸ್ಸಿನ ನಿಯಮ',
  ruleGender: 'ಲಿಂಗ ಮಾನದಂಡ',
  ruleState: 'ರಾಜ್ಯ ವಾಸಸ್ಥಳ ನಿಯಮ',
  ruleIncome: 'ಆದಾಯ ಮಿತಿ',
  ruleCategory: 'ವರ್ಗ ಅರ್ಹತೆ',
  ruleStudent: 'ವಿದ್ಯಾರ್ಥಿ ಸ್ಥಿತಿ',
  ruleOccupation: 'ವೃತ್ತಿ ಹೊಂದಾಣಿಕೆ',
  ruleEducation: 'ಶೈಕ್ಷಣಿಕ ಅರ್ಹತೆ',
  ruleDisability: 'ವಿಕಲಚೇತನ ನಿಯಮ',
  ruleRation: 'ಪಡಿತರ ಚೀಟಿ / BPL',
  ruleLand: 'ಭೂಮಿ ಮಿತಿ',

  ageReqDesc: 'ವಯಸ್ಸು {min} ರಿಂದ {max} ವರ್ಷಗಳ ನಡುವೆ ಇರಬೇಕು',
  ageUnverified: 'ವಯಸ್ಸಿನ ಅರ್ಹತೆ ({min} ರಿಂದ {max} ವರ್ಷ) ಪರಿಶೀಲಿಸಬೇಕು.',
  ageMatched: 'ವಯಸ್ಸು ({age} ವರ್ಷ) ಅಗತ್ಯವಿರುವ ಮಿತಿಗೆ ({min}-{max} ವರ್ಷ) ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ.',
  ageUnmatched: 'ವಯಸ್ಸು {age} ವರ್ಷ, ಆದರೆ ಯೋಜನೆಗೆ {min} ರಿಂದ {max} ವರ್ಷ ಅಗತ್ಯವಿದೆ.',
  ageFailReason: 'ವಯಸ್ಸು {age} ಅನುಮತಿಸಲಾದ ಮಿತಿಗಿಂತ ({min}-{max} ವರ್ಷ) ಹೊರಗಿದೆ.',

  genderReqDesc: 'ಅರ್ಹ ಲಿಂಗ: {allowed}',
  genderUnverified: 'ಲಿಂಗ ಮಾನದಂಡ ({allowed}) ಪರಿಶೀಲಿಸಲಾಗಿಲ್ಲ.',
  genderMatched: 'ಲಿಂಗ ({gender}) ಯೋಜನೆಯ ನಿಯಮಗಳಿಗೆ ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ.',
  genderUnmatched: 'ಯೋಜನೆ {allowed} ಗೆ ಮಾತ್ರ, ಆದರೆ ಪ್ರೊಫೈಲ್ {gender} ಆಗಿದೆ.',
  genderFailReason: '{allowed} ಗೆ ಮಾತ್ರ ಮೀಸಲಾಗಿದೆ.',

  stateReqDesc: 'ನಿವಾಸಿ ರಾಜ್ಯ: {allowed}',
  stateUnverified: 'ರಾಜ್ಯ ವಾಸಸ್ಥಳ ({allowed}) ಪರಿಶೀಲಿಸಬೇಕು.',
  stateMatched: 'ರಾಜ್ಯ ವಾಸಸ್ಥಳ ({state}) ಅಗತ್ಯವಿರುವ ರಾಜ್ಯಕ್ಕೆ ({allowed}) ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ.',
  stateUnmatched: 'ಯೋಜನೆ {allowed} ನಿವಾಸಿಗಳಿಗೆ ಮಾತ್ರ, ಆದರೆ ಪ್ರೊಫೈಲ್ {state} ಆಗಿದೆ.',
  stateFailReason: 'ಅರ್ಜಿದಾರರು {state} ನವರು, ಆದರೆ ಯೋಜನೆ {allowed} ಗೆ ಸೀಮಿತವಾಗಿದೆ.',

  incomeReqDesc: 'ವಾರ್ಷಿಕ ಕುಟುಂಬ ಆದಾಯ {maxFormatted} ಮೀರಬಾರದು',
  incomeUnverified: 'ಕುಟುಂಬ ಆದಾಯ {maxFormatted} ಗಿಂತ ಕಡಿಮೆ ಇದೆಯೇ ಎಂದು ಪರಿಶೀಲಿಸಬೇಕು.',
  incomeMatched: 'ಕುಟುಂಬ ಆದಾಯ ({income}) ಗರಿಷ್ಠ ಮಿತಿ ({maxLimit}) ಒಳಗಿದೆ.',
  incomeUnmatched: 'ಕುಟುಂಬ ಆದಾಯ ({income}) ಮಿತಿ ({maxLimit}) ಮೀರಿದೆ.',
  incomeFailReason: 'ಆದಾಯ ({income}) ಮಿತಿ ({maxLimit}) ಗಿಂತ ಹೆಚ್ಚಿದೆ.',

  catReqDesc: 'ಸಾಮಾಜಿಕ ವರ್ಗ: {allowed}',
  catUnverified: 'ಸಾಮಾಜಿಕ ವರ್ಗ ({allowed}) ಪರಿಶೀಲಿಸಲಾಗಿಲ್ಲ.',
  catMatched: 'ಸಾಮಾಜಿಕ ವರ್ಗ ({cat}) ಈ ಯೋಜನೆಗೆ ಅರ್ಹವಾಗಿದೆ.',
  catUnmatched: 'ಯೋಜನೆ {allowed} ವರ್ಗಕ್ಕೆ ಮಾತ್ರ, ಆದರೆ ಪ್ರೊಫೈಲ್ ವರ್ಗ {cat} ಆಗಿದೆ.',
  catFailReason: 'ಅಗತ್ಯವಿರುವ ವರ್ಗ {allowed}, ಆದರೆ ಪ್ರೊಫೈಲ್ {cat}.',

  studentReqDesc: 'ಅರ್ಜಿದಾರರು ಸಕ್ರಿಯವಾಗಿ ದಾಖಲಾದ ವಿದ್ಯಾರ್ಥಿಯಾಗಿರಬೇಕು',
  studentUnverified: 'ಸಕ್ರಿಯ ವಿದ್ಯಾರ್ಥಿ ದಾಖಲಾತಿಯನ್ನು ದೃಢೀಕರಿಸಬೇಕು.',
  studentMatched: 'ಮಾನ್ಯತೆ ಪಡೆದ ಶಿಕ್ಷಣ ಸಂಸ್ಥೆಯಲ್ಲಿ ಸಕ್ರಿಯ ವಿದ್ಯಾರ್ಥಿಯಾಗಿ ದಾಖಲಾಗಿದ್ದಾರೆ.',
  studentUnmatched: 'ಯೋಜನೆಗೆ ಶಿಕ್ಷಣ ಸಂಸ್ಥೆಯಲ್ಲಿ ಸಕ್ರಿಯ ವಿದ್ಯಾರ್ಥಿಯಾಗಿರಬೇಕು.',
  studentFailReason: 'ಶೈಕ್ಷಣಿಕ ಕೋರ್ಸ್‌ಗಳಲ್ಲಿ ಓದುತ್ತಿರುವ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಮಾತ್ರ.',
  studentRequiredVal: 'ಸಕ್ರಿಯ ವಿದ್ಯಾರ್ಥಿ',
  studentActiveVal: 'ಸಕ್ರಿಯ ವಿದ್ಯಾರ್ಥಿ',
  studentNotVal: 'ವಿದ್ಯಾರ್ಥಿ ಅಲ್ಲ',

  occReqDesc: 'ನಿಗದಿತ ವೃತ್ತಿಗಳು: {allowed}',
  occUnverified: 'ವೃತ್ತಿ ನಿಯಮ ({allowed}) ಪರಿಶೀಲಿಸಲಾಗಿಲ್ಲ.',
  occMatched: 'ವೃತ್ತಿ ({occ}) ಗುರಿ ಗುಂಪಿಗೆ ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ.',
  occUnmatched: 'ಯೋಜನೆ {allowed} ಗೆ, ಆದರೆ ಪ್ರೊಫೈಲ್ {occ} ಆಗಿದೆ.',
  occFailReason: '{allowed} ಗೆ ಮಾತ್ರ, {occ} ಗೆ ಅಲ್ಲ.',

  eduReqDesc: 'ಅರ್ಹ ಶಿಕ್ಷಣ ಮಟ್ಟಗಳು: {allowed}',
  eduUnverified: 'ಶಿಕ್ಷಣ ಮಟ್ಟ ({allowed}) ಪರಿಶೀಲಿಸಬೇಕು.',
  eduMatched: 'ಶಿಕ್ಷಣ ಮಟ್ಟ ({edu}) ಕೋರ್ಸ್ ಅಗತ್ಯತೆಗಳನ್ನು ಪೂರೈಸುತ್ತದೆ.',
  eduUnmatched: 'ಯೋಜನೆಗೆ {allowed} ಅಗತ್ಯವಿದೆ, ಆದರೆ ಪ್ರೊಫೈಲ್‌ನಲ್ಲಿ {edu} ಇದೆ.',
  eduFailReason: '{allowed} ಗೆ ಮಾತ್ರ ಅನ್ವಯಿಸುತ್ತದೆ.',

  pwdReqDesc: 'ಮಾನದಂಡ ವಿಕಲಚೇತನ ವ್ಯಕ್ತಿ (PwD, 40%+)',
  pwdUnverified: 'ವಿಕಲಚೇತನ ಸ್ಥಿತಿ (PwD) ಪರಿಶೀಲಿಸಲಾಗಿಲ್ಲ.',
  pwdMatched: 'ವಿಕಲಚೇತನ ಮಾನದಂಡ ಪೂರೈಸಿದೆ.',
  pwdUnmatched: 'ಈ ಯೋಜನೆಯು ವಿಕಲಚೇತನ ವ್ಯಕ್ತಿಗಳಿಗೆ ಮಾತ್ರ.',
  pwdFailReason: 'ವಿಕಲಚೇತನ ವ್ಯಕ್ತಿಗಳಿಗೆ ಮೀಸಲಾಗಿದೆ.',
  pwdReqVal: 'PwD (ಕನಿಷ್ಠ 40%)',
  pwdYesVal: 'ಹೌದು (PwD)',
  pwdNoVal: 'ವಿಕಲಚೇತನ ಇಲ್ಲ',

  rationReqDesc: 'ಮಾನ್ಯ BPL, ಅಂತ್ಯೋದಯ (AAY), ಅಥವಾ ಆದ್ಯತಾ ಪಡಿತರ ಚೀಟಿ',
  rationUnverified: 'BPL ಅಥವಾ AAY ಪಡಿತರ ಚೀಟಿ ಇರುವುದನ್ನು ದೃಢೀಕರಿಸಬೇಕು.',
  rationMatched: 'ಅರ್ಹ ಆಹಾರ ಭದ್ರತೆ / BPL ಸ್ಥಿತಿ ({card}) ದೃಢೀಕರಿಸಲಾಗಿದೆ.',
  rationUnmatched: 'ಕುಟುಂಬದ ಬಳಿ ಮಾನ್ಯ BPL ಅಥವಾ AAY ಪಡಿತರ ಚೀಟಿ ಇರಬೇಕು.',
  rationFailReason: 'ಮಾನ್ಯ BPL/AAY ಕಾರ್ಡ್ ಅಗತ್ಯವಿದೆ.',
  rationReqVal: 'BPL/AAY ಕಾರ್ಡ್',
  rationNoVal: 'BPL ಕಾರ್ಡ್ ಇಲ್ಲ',

  landReqDesc: '{max} ಎಕರೆವರೆಗೆ ಕೃಷಿ ಭೂಮಿ',
  landUnverified: 'ಭೂಮಿಯ ಪ್ರಮಾಣ ({max} ಎಕರೆವರೆಗೆ) ಪರಿಶೀಲಿಸಬೇಕು.',
  landMatched: 'ಕೃಷಿ ಭೂಮಿ ({acres} ಎಕರೆ) {max} ಎಕರೆ ಮಿತಿಯೊಳಗಿದೆ.',
  landUnmatched: '{acres} ಎಕರೆ ಭೂಮಿ {max} ಎಕರೆ ಮಿತಿಯನ್ನು ಮೀರಿದೆ.',
  landFailReason: 'ಭೂಮಿ ವಿಸ್ತೀರ್ಣ ({acres} ಎಕರೆ) {max} ಎಕರೆಗಿಂತ ಹೆಚ್ಚಿದೆ.',

  qualityVerified: 'ಅರ್ಹತಾ ನಿಯಮಗಳು ಪರಿಶೀಲಿಸಲ್ಪಟ್ಟಿವೆ',
  qualityNeedsInfo: 'ಪರಿಶೀಲನೆ ಅಗತ್ಯವಿದೆ',
  qualityNotMet: 'ನಿಯಮಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ',
  summaryEligible: 'ಒದಗಿಸಿದ ವಿವರಗಳ ಆಧಾರದ ಮೇಲೆ ಎಲ್ಲಾ {count} ಕಡ್ಡಾಯ ನಿಯಮಗಳು ಅಧಿಕೃತ ಮಾರ್ಗಸೂಚಿಗಳಿಗೆ ಹೊಂದಿಕೆಯಾಗುತ್ತವೆ.',
  summaryNeedsInfo: 'ನಿಯಮಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತಿವೆ, ಆದರೆ ಪೂರ್ಣ ಅರ್ಹತೆಯನ್ನು ದೃಢೀಕರಿಸಲು {count} ಅಗತ್ಯ ಮಾಹಿತಿ ({fields}) ಬೇಕಾಗಿದೆ.',
  whatCanChangeNeedsInfo: 'ಅಧಿಕೃತ ಅರ್ಹತೆಯನ್ನು ದೃಢೀಕರಿಸಲು {fields} ಒದಗಿಸಿ.',
  disqualDefault: 'ಒಂದು ಅಥವಾ ಹೆಚ್ಚು ಕಡ್ಡಾಯ ಅರ್ಹತಾ ನಿಯಮಗಳು ಪೂರೈಸಲ್ಪಟ್ಟಿಲ್ಲ.',
  summaryNotMet: '{count} ಕಡ್ಡಾಯ ನಿಯಮ(ಗಳು) ಪೂರೈಸಲ್ಪಟ್ಟಿಲ್ಲ: {reasons}',
  whatCanChangeNotMet: 'ಹೊರಗಿಡಲು ಕಾರಣ: {reason}'
};

const PA: EngineLocaleDict = {
  notProvided: 'ਦਿੱਤਾ ਨਹੀਂ ਗਿਆ',
  orWord: 'ਜਾਂ',
  yearsUnit: 'ਸਾਲ',
  yrsUnit: 'ਸਾਲ',
  lakhsUnit: 'ਲੱਖ',
  acresUnit: 'ਏਕੜ',
  perYear: '/ ਸਾਲ',
  upToPrefix: 'ਵੱਧ ਤੋਂ ਵੱਧ',
  standardPathway: 'ਮਿਆਰੀ ਯੋਗਤਾ ਮਾਰਗ',
  alternativePathway: 'ਵਿਕਲਪਿਕ ਮਾਰਗ {num}',
  ayushmanSeniorPathway: 'ਆਯੁਸ਼ਮਾਨ ਵਯ ਵੰਦਨਾ (70+ ਸੀਨੀਅਰ ਸਿਟੀਜ਼ਨ)',
  ayushmanBplPathway: 'ਤਰਜੀਹੀ ਪਰਿਵਾਰ / BPL / ਅੰਤਯੋਦਿਆ ਕਾਰਡਧਾਰਕ',

  fieldAge: 'ਉਮਰ',
  fieldGender: 'ਲਿੰਗ',
  fieldState: 'ਰਾਜ / ਰਿਹਾਇਸ਼',
  fieldIncome: 'ਸਾਲਾਨਾ ਪਰਿਵਾਰਕ ਆਮਦਨ',
  fieldCategory: 'ਸਮਾਜਿਕ ਸ਼੍ਰੇਣੀ',
  fieldStudent: 'ਵਿਦਿਆਰਥੀ ਸਥਿਤੀ',
  fieldOccupation: 'ਕਿੱਤਾ / ਪੇਸ਼ਾ',
  fieldEducation: 'ਵਿਦਿਅਕ ਯੋਗਤਾ',
  fieldDisability: 'ਦਿਵਿਆਂਗ ਸਥਿਤੀ (PwD)',
  fieldRationCard: 'BPL / ਰਾਸ਼ਨ ਕਾਰਡ',
  fieldLand: 'ਖੇਤੀਬਾੜੀ ਜ਼ਮੀਨ (ਏਕੜ)',

  ruleAge: 'ਉਮਰ ਦੀ ਸ਼ਰਤ',
  ruleGender: 'ਲਿੰਗ ਮਾਪਦੰਡ',
  ruleState: 'ਰਾਜ ਰਿਹਾਇਸ਼ ਸ਼ਰਤ',
  ruleIncome: 'ਆਮਦਨ ਸੀਮਾ',
  ruleCategory: 'ਸ਼੍ਰੇਣੀ ਯੋਗਤਾ',
  ruleStudent: 'ਵਿਦਿਆਰਥੀ ਸਥਿਤੀ',
  ruleOccupation: 'ਕਿੱਤਾ ਮੇਲ',
  ruleEducation: 'ਵਿਦਿਅਕ ਯੋਗਤਾ',
  ruleDisability: 'ਦਿਵਿਆਂਗ ਸ਼ਰਤ',
  ruleRation: 'ਰਾਸ਼ਨ ਕਾਰਡ / BPL',
  ruleLand: 'ਜ਼ਮੀਨ ਸੀਮਾ',

  ageReqDesc: 'ਉਮਰ {min} ਤੋਂ {max} ਸਾਲ ਦੇ ਵਿਚਕਾਰ ਹੋਣੀ ਚਾਹੀਦੀ ਹੈ',
  ageUnverified: 'ਉਮਰ ਯੋਗਤਾ ({min} ਤੋਂ {max} ਸਾਲ) ਦੀ ਪੜਤਾਲ ਜ਼ਰੂਰੀ ਹੈ।',
  ageMatched: 'ਉਮਰ ({age} ਸਾਲ) ਲੋੜੀਂਦੀ ਸੀਮਾ ({min}-{max} ਸਾਲ) ਅਨੁਸਾਰ ਹੈ।',
  ageUnmatched: 'ਉਮਰ {age} ਸਾਲ ਹੈ, ਪਰ ਸਕੀਮ ਲਈ {min} ਤੋਂ {max} ਸਾਲ ਲੋੜੀਂਦੇ ਹਨ।',
  ageFailReason: 'ਉਮਰ {age} ਸਾਲ ਨਿਰਧਾਰਤ ਸੀਮਾ ({min}-{max} ਸਾਲ) ਤੋਂ ਬਾਹਰ ਹੈ।',

  genderReqDesc: 'ਯੋਗ ਲਿੰਗ: {allowed}',
  genderUnverified: 'ਲਿੰਗ ਸ਼ਰਤ ({allowed}) ਦੀ ਪੁਸ਼ਟੀ ਨਹੀਂ ਹੋਈ।',
  genderMatched: 'ਲਿੰਗ ({gender}) ਸਕੀਮ ਦੀਆਂ ਸ਼ਰਤਾਂ ਨਾਲ ਮੇਲ ਖਾਂਦਾ ਹੈ।',
  genderUnmatched: 'ਇਹ ਸਕੀਮ {allowed} ਲਈ ਹੈ, ਪਰ ਪ੍ਰੋਫਾਈਲ ਵਿੱਚ {gender} ਹੈ।',
  genderFailReason: 'ਸਿਰਫ਼ {allowed} ਲਈ ਰਾਖਵੀਂ।',

  stateReqDesc: 'ਰਿਹਾਇਸ਼ੀ ਰਾਜ: {allowed}',
  stateUnverified: 'ਰਾਜ ਰਿਹਾਇਸ਼ ({allowed}) ਦੀ ਪੜਤਾਲ ਜ਼ਰੂਰੀ ਹੈ।',
  stateMatched: 'ਰਾਜ ਰਿਹਾਇਸ਼ ({state}) ਲੋੜੀਂਦੇ ਰਾਜ ({allowed}) ਨਾਲ ਮੇਲ ਖਾਂਦਾ ਹੈ।',
  stateUnmatched: 'ਇਹ ਸਕੀਮ ਸਿਰਫ਼ {allowed} ਦੇ ਵਸਨੀਕਾਂ ਲਈ ਹੈ, ਪਰ ਪ੍ਰੋਫਾਈਲ ਵਿੱਚ {state} ਹੈ।',
  stateFailReason: 'ਅਰਜ਼ੀਦਾਰ {state} ਦਾ ਵਸਨੀਕ ਹੈ, ਪਰ ਸਕੀਮ {allowed} ਤੱਕ ਸੀਮਤ ਹੈ।',

  incomeReqDesc: 'ਸਾਲਾਨਾ ਪਰਿਵਾਰਕ ਆਮਦਨ {maxFormatted} ਤੋਂ ਵੱਧ ਨਹੀਂ ਹੋਣੀ ਚਾਹੀਦੀ',
  incomeUnverified: 'ਪਰਿਵਾਰਕ ਆਮਦਨ {maxFormatted} ਤੋਂ ਘੱਟ ਹੋਣ ਦੀ ਪੁਸ਼ਟੀ ਜ਼ਰੂਰੀ ਹੈ।',
  incomeMatched: 'ਪਰਿਵਾਰਕ ਆਮਦਨ ({income}) ਨਿਰਧਾਰਤ ਸੀਮਾ ({maxLimit}) ਦੇ ਅੰਦਰ ਹੈ।',
  incomeUnmatched: 'ਪਰਿਵਾਰਕ ਆਮਦਨ ({income}) ਸੀਮਾ ({maxLimit}) ਤੋਂ ਵੱਧ ਹੈ।',
  incomeFailReason: 'ਆਮਦਨ ({income}) ਸੀਮਾ ({maxLimit}) ਤੋਂ ਵੱਧ ਹੈ।',

  catReqDesc: 'ਸਮਾਜਿਕ ਸ਼੍ਰੇਣੀ: {allowed}',
  catUnverified: 'ਸਮਾਜਿਕ ਸ਼੍ਰੇਣੀ ({allowed}) ਦੀ ਪੁਸ਼ਟੀ ਨਹੀਂ ਹੋਈ।',
  catMatched: 'ਸਮਾਜਿਕ ਸ਼੍ਰੇਣੀ ({cat}) ਇਸ ਸਕੀਮ ਲਈ ਯੋਗ ਹੈ।',
  catUnmatched: 'ਸਕੀਮ {allowed} ਸ਼੍ਰੇਣੀ ਲਈ ਹੈ, ਪਰ ਪ੍ਰੋਫਾਈਲ ਸ਼੍ਰੇਣੀ {cat} ਹੈ।',
  catFailReason: 'ਲੋੜੀਂਦੀ ਸ਼੍ਰੇਣੀ {allowed}, ਪਰ ਪ੍ਰੋਫਾਈਲ {cat} ਹੈ।',

  studentReqDesc: 'ਅਰਜ਼ੀਦਾਰ ਦਾ ਸਰਗਰਮ ਵਿਦਿਆਰਥੀ ਹੋਣਾ ਜ਼ਰੂਰੀ ਹੈ',
  studentUnverified: 'ਸਰਗਰਮ ਵਿਦਿਆਰਥੀ ਦਾਖ਼ਲੇ ਦੀ ਪੁਸ਼ਟੀ ਜ਼ਰੂਰੀ ਹੈ।',
  studentMatched: 'ਮਾਨਤਾ ਪ੍ਰਾਪਤ ਵਿਦਿਅਕ ਸੰਸਥਾ ਵਿੱਚ ਸਰਗਰਮ ਵਿਦਿਆਰਥੀ ਵਜੋਂ ਦਾਖ਼ਲ।',
  studentUnmatched: 'ਸਕੀਮ ਲਈ ਵਿਦਿਅਕ ਸੰਸਥਾ ਵਿੱਚ ਸਰਗਰਮ ਦਾਖ਼ਲਾ ਜ਼ਰੂਰੀ ਹੈ।',
  studentFailReason: 'ਇਹ ਸਕੀਮ ਸਿਰਫ਼ ਪੜ੍ਹ ਰਹੇ ਵਿਦਿਆਰਥੀਆਂ ਲਈ ਹੈ।',
  studentRequiredVal: 'ਸਰਗਰਮ ਵਿਦਿਆਰਥੀ',
  studentActiveVal: 'ਸਰਗਰਮ ਵਿਦਿਆਰਥੀ',
  studentNotVal: 'ਵਿਦਿਆਰਥੀ ਨਹੀਂ',

  occReqDesc: 'ਨਿਰਧਾਰਤ ਕਿੱਤੇ: {allowed}',
  occUnverified: 'ਕਿੱਤਾ ਸ਼ਰਤ ({allowed}) ਦੀ ਪੁਸ਼ਟੀ ਨਹੀਂ ਹੋਈ।',
  occMatched: 'ਕਿੱਤਾ ({occ}) ਟੀਚਾ ਸਮੂਹ ਨਾਲ ਮੇਲ ਖਾਂਦਾ ਹੈ।',
  occUnmatched: 'ਸਕੀਮ {allowed} ਲਈ ਹੈ, ਪਰ ਪ੍ਰੋਫਾਈਲ {occ} ਹੈ।',
  occFailReason: '{allowed} ਲਈ ਹੈ, {occ} ਲਈ ਨਹੀਂ।',

  eduReqDesc: 'ਯੋਗ ਵਿਦਿਅਕ ਪੱਧਰ: {allowed}',
  eduUnverified: 'ਵਿਦਿਅਕ ਪੱਧਰ ({allowed}) ਦੀ ਪੁਸ਼ਟੀ ਜ਼ਰੂਰੀ ਹੈ।',
  eduMatched: 'ਵਿਦਿਅਕ ਪੱਧਰ ({edu}) ਕੋਰਸ ਦੀਆਂ ਲੋੜਾਂ ਪੂਰੀਆਂ ਕਰਦਾ ਹੈ।',
  eduUnmatched: 'ਸਕੀਮ ਲਈ {allowed} ਲੋੜੀਂਦਾ ਹੈ, ਪਰ ਪ੍ਰੋਫਾਈਲ ਵਿੱਚ {edu} ਹੈ।',
  eduFailReason: 'ਸਿਰਫ਼ {allowed} ਲਈ ਲਾਗੂ।',

  pwdReqDesc: 'ਬੈਂਚਮਾਰਕ ਦਿਵਿਆਂਗ ਵਿਅਕਤੀ (PwD, 40%+)',
  pwdUnverified: 'ਦਿਵਿਆਂਗ ਸਥਿਤੀ (PwD) ਦੀ ਪੁਸ਼ਟੀ ਨਹੀਂ ਹੋਈ।',
  pwdMatched: 'ਬੈਂਚਮਾਰਕ ਦਿਵਿਆਂਗ ਸ਼ਰਤ ਪੂਰੀ ਹੋਈ।',
  pwdUnmatched: 'ਇਹ ਸਕੀਮ ਸਿਰਫ਼ ਦਿਵਿਆਂਗ ਵਿਅਕਤੀਆਂ ਲਈ ਹੈ।',
  pwdFailReason: 'ਦਿਵਿਆਂਗ ਵਿਅਕਤੀਆਂ ਲਈ ਰਾਖਵੀਂ।',
  pwdReqVal: 'PwD (ਘੱਟੋ-ਘੱਟ 40%)',
  pwdYesVal: 'ਹਾਂ (PwD)',
  pwdNoVal: 'ਦਿਵਿਆਂਗਤਾ ਨਹੀਂ',

  rationReqDesc: 'ਵੈਧ BPL, ਅੰਤਯੋਦਿਆ (AAY), ਜਾਂ ਤਰਜੀਹੀ ਰਾਸ਼ਨ ਕਾਰਡ',
  rationUnverified: 'BPL ਜਾਂ AAY ਰਾਸ਼ਨ ਕਾਰਡ ਹੋਣ ਦੀ ਪੁਸ਼ਟੀ ਜ਼ਰੂਰੀ ਹੈ।',
  rationMatched: 'ਯੋਗ ਖੁਰਾਕ ਸੁਰੱਖਿਆ / BPL ਸਥਿਤੀ ({card}) ਪੜਤਾਲ ਹੋਈ।',
  rationUnmatched: 'ਪਰਿਵਾਰ ਕੋਲ ਵੈਧ BPL ਜਾਂ AAY ਰਾਸ਼ਨ ਕਾਰਡ ਹੋਣਾ ਜ਼ਰੂਰੀ ਹੈ।',
  rationFailReason: 'ਵੈਧ BPL/AAY ਕਾਰਡ ਜ਼ਰੂਰੀ ਹੈ।',
  rationReqVal: 'BPL/AAY ਕਾਰਡ',
  rationNoVal: 'BPL ਕਾਰਡ ਨਹੀਂ',

  landReqDesc: '{max} ਏਕੜ ਤੱਕ ਖੇਤੀਬਾੜੀ ਜ਼ਮੀਨ',
  landUnverified: 'ਜ਼ਮੀਨ ਦਾ ਰਕਬਾ ({max} ਏਕੜ ਤੱਕ) ਪੜਤਾਲ ਕਰਨਾ ਜ਼ਰੂਰੀ ਹੈ।',
  landMatched: 'ਖੇਤੀਬਾੜੀ ਜ਼ਮੀਨ ({acres} ਏਕੜ) {max} ਏਕੜ ਸੀਮਾ ਦੇ ਅੰਦਰ ਹੈ।',
  landUnmatched: '{acres} ਏਕੜ ਜ਼ਮੀਨ {max} ਏਕੜ ਦੀ ਸੀਮਾ ਤੋਂ ਵੱਧ ਹੈ।',
  landFailReason: 'ਜ਼ਮੀਨ ਦਾ ਰਕਬਾ ({acres} ਏਕੜ) {max} ਏਕੜ ਤੋਂ ਵੱਧ ਹੈ।',

  qualityVerified: 'ਯੋਗਤਾ ਸ਼ਰਤਾਂ ਪੜਤਾਲੀਆਂ ਗਈਆਂ',
  qualityNeedsInfo: 'ਪੜਤਾਲ ਜ਼ਰੂਰੀ ਹੈ',
  qualityNotMet: 'ਸ਼ਰਤਾਂ ਪੂਰੀਆਂ ਨਹੀਂ ਹੋਈਆਂ',
  summaryEligible: 'ਦਿੱਤੇ ਗਏ ਵੇਰਵਿਆਂ ਅਨੁਸਾਰ ਸਾਰੀਆਂ {count} ਲਾਜ਼ਮੀ ਸ਼ਰਤਾਂ ਸਰਕਾਰੀ ਨਿਯਮਾਂ ਨਾਲ ਮੇਲ ਖਾਂਦੀਆਂ ਹਨ।',
  summaryNeedsInfo: 'ਸ਼ਰਤਾਂ ਮੇਲ ਖਾਂਦੀਆਂ ਹਨ, ਪਰ ਪੂਰੀ ਯੋਗਤਾ ਦੀ ਪੁਸ਼ਟੀ ਲਈ {count} ਜ਼ਰੂਰੀ ਜਾਣਕਾਰੀ ({fields}) ਚਾਹੀਦੀ ਹੈ।',
  whatCanChangeNeedsInfo: 'ਸਰਕਾਰੀ ਯੋਗਤਾ ਦੀ ਪੁਸ਼ਟੀ ਕਰਨ ਲਈ {fields} ਪ੍ਰਦਾਨ ਕਰੋ।',
  disqualDefault: 'ਇੱਕ ਜਾਂ ਵੱਧ ਲਾਜ਼ਮੀ ਯੋਗਤਾ ਸ਼ਰਤਾਂ ਪੂਰੀਆਂ ਨਹੀਂ ਹੋਈਆਂ।',
  summaryNotMet: '{count} ਲਾਜ਼ਮੀ ਸ਼ਰਤ(ਸ਼ਰਤਾਂ) ਪੂਰੀਆਂ ਨਹੀਂ ਹੋਈਆਂ: {reasons}',
  whatCanChangeNotMet: 'ਬਾਹਰ ਰੱਖਣ ਦਾ ਕਾਰਨ: {reason}'
};

const ML: EngineLocaleDict = {
  notProvided: 'നൽകിയിട്ടില്ല',
  orWord: 'അല്ലെങ്കിൽ',
  yearsUnit: 'വയസ്സ്',
  yrsUnit: 'വയ.',
  lakhsUnit: 'ലക്ഷം',
  acresUnit: 'ഏക്കർ',
  perYear: '/ വർഷം',
  upToPrefix: 'പരമാവധി',
  standardPathway: 'സാധാരണ യോഗ്യതാ മാനദണ്ഡം',
  alternativePathway: 'ബദൽ യോഗ്യതാ വഴി {num}',
  ayushmanSeniorPathway: 'ആയുഷ്മാൻ വയ വന്ദന (70+ മുതിർന്ന പൗരന്മാർ)',
  ayushmanBplPathway: 'മുൻഗണനാ കുടുംബം / BPL / അന്ത്യോദയ കാർഡ് ഉടമ',

  fieldAge: 'പ്രായം',
  fieldGender: 'ലിംഗഭേദം',
  fieldState: 'സംസ്ഥാനം / താമസസ്ഥലം',
  fieldIncome: 'വാർഷിക കുടുംബ വരുമാനം',
  fieldCategory: 'സാമൂഹിക വിഭാഗം',
  fieldStudent: 'വിദ്യാർത്ഥി പദവി',
  fieldOccupation: 'തൊഴിൽ',
  fieldEducation: 'വിദ്യാഭ്യാസ യോഗ്യത',
  fieldDisability: 'ഭിന്നശേഷി നില (PwD)',
  fieldRationCard: 'റേഷൻ കാർഡ് / BPL നില',
  fieldLand: 'കൃഷിഭൂമി വിസ്തൃതി',

  ruleAge: 'പ്രായപരിധി',
  ruleGender: 'ലിംഗഭേദ യോഗ്യത',
  ruleState: 'സംസ്ഥാന നിബന്ധന',
  ruleIncome: 'വാർഷിക കുടുംബ വരുമാന പരിധി',
  ruleCategory: 'സാമൂഹിക വിഭാഗ സംവരണം',
  ruleStudent: 'വിദ്യാർത്ഥി പ്രവേശനം',
  ruleOccupation: 'അർഹമായ തൊഴിൽ',
  ruleEducation: 'വിദ്യാഭ്യാസ നിലവാരം',
  ruleDisability: 'ഭിന്നശേഷി യോഗ്യത (PwD)',
  ruleRation: 'BPL / റേഷൻ കാർഡ് നില',
  ruleLand: 'കൃഷിഭൂമി പരിധി',

  ageReqDesc: 'അപേക്ഷകന്റെ പ്രായം {min} നും {max} നും ഇടയിലായിരിക്കണം',
  ageUnverified: 'പ്രായം ({min} - {max} വയസ്സ്) സ്ഥിരീകരിക്കേണ്ടതുണ്ട്.',
  ageMatched: 'പ്രായം ({age} വയസ്സ്) {min}–{max} പരിധിക്ക് ഉള്ളിലാണ്.',
  ageUnmatched: 'പ്രായം ({age} വയസ്സ്) ആവശ്യമായ {min}–{max} പരിധിക്ക് പുറത്താണ്.',
  ageFailReason: 'നൽകിയ പ്രായം {age} ആണ്; ആവശ്യം {min}–{max} വയസ്സ്.',

  genderReqDesc: 'യോഗ്യത: {allowed}',
  genderUnverified: 'ലിംഗഭേദം ({allowed}) സ്ഥിരീകരിക്കേണ്ടതുണ്ട്.',
  genderMatched: 'ലിംഗഭേദ നിബന്ധന ({gender}) പാലിക്കുന്നു.',
  genderUnmatched: 'പദ്ധതി {allowed} വിഭാഗത്തിന് മാത്രമാണ്; പ്രൊഫൈലിൽ {gender} ആണ്.',
  genderFailReason: '{allowed} വിഭാഗത്തിന് മാത്രം.',

  stateReqDesc: 'താമസസ്ഥലം: {allowed}',
  stateUnverified: 'സംസ്ഥാനം ({allowed}) സ്ഥിരീകരിക്കേണ്ടതുണ്ട്.',
  stateMatched: 'നിങ്ങളുടെ സംസ്ഥാനം ({state}) യോജിക്കുന്നു ({allowed}).',
  stateUnmatched: 'ഈ സംസ്ഥാന പദ്ധതി {allowed} നിവാസികൾക്കാണ്; നിങ്ങളുടെ സംസ്ഥാനം {state} ആണ്.',
  stateFailReason: 'നൽകിയ സംസ്ഥാനം {state} ആണ്; ആവശ്യം: {allowed}.',

  incomeReqDesc: 'വാർഷിക കുടുംബ വരുമാനം {maxFormatted} കവിയരുത്',
  incomeUnverified: 'വാർഷിക വരുമാനം ({maxFormatted} വരെ) പരിശോധിക്കണം.',
  incomeMatched: 'കുടുംബ വരുമാനം ({incomeFormatted}) {maxFormatted} പരിധിക്ക് താഴെയാണ്.',
  incomeUnmatched: 'കുടുംബ വരുമാനം ({incomeFormatted}) {maxFormatted} പരിധിയെക്കാൾ കൂടുതലാണ്.',
  incomeFailReason: 'വരുമാനം ₹{income} അനുവദിച്ച ₹{max} പരിധി കവിഞ്ഞു.',

  catReqDesc: 'സാമൂഹിക വിഭാഗം: {allowed}',
  catUnverified: 'സാമൂഹിക വിഭാഗം ({allowed}) പരിശോധിക്കണം.',
  catMatched: 'വിഭാഗം ({cat}) പദ്ധതി നിബന്ധനകളുമായി യോജിക്കുന്നു.',
  catUnmatched: 'വിഭാഗം ({cat}) ഈ പദ്ധതിയുടെ {allowed} പട്ടികയിൽ ഇല്ല.',
  catFailReason: 'വിഭാഗം {allowed} മാത്രം ബാധകമാണ്.',

  studentReqDesc: 'വിദ്യാലയത്തിൽ/കോളേജിൽ പഠിക്കുന്ന വിദ്യാർത്ഥി ആയിരിക്കണം',
  studentUnverified: 'നിലവിൽ പഠിക്കുന്ന വിദ്യാർത്ഥി ആണോ എന്ന് സ്ഥിരീകരിക്കണം.',
  studentMatched: 'വിദ്യാർത്ഥി പദവി സ്ഥിരീകരിച്ചു.',
  studentUnmatched: 'അംഗീകൃത സ്ഥാപനത്തിലെ വിദ്യാർത്ഥി ആയിരിക്കണം.',
  studentFailReason: 'വിദ്യാർത്ഥികൾക്ക് മാത്രമുള്ള പദ്ധതി.',
  studentRequiredVal: 'വിദ്യാർത്ഥി നിർബന്ധം',
  studentActiveVal: 'വിദ്യാർത്ഥി',
  studentNotVal: 'വിദ്യാർത്ഥി അല്ല',

  occReqDesc: 'തൊഴിൽ: {allowed}',
  occUnverified: 'തൊഴിൽ ({allowed}) സ്ഥിരീകരിക്കണം.',
  occMatched: 'തൊഴിൽ ({occ}) യോഗ്യമായ വിഭാഗത്തിൽ പെടുന്നു.',
  occUnmatched: 'നൽകിയ തൊഴിൽ ({occ}) ഈ പദ്ധതിയിൽ ഉൾപ്പെടുന്നില്ല.',
  occFailReason: '{allowed} വിഭാഗത്തിന് മാത്രമുള്ള പദ്ധതി.',

  eduReqDesc: 'വിദ്യാഭ്യാസം: {allowed}',
  eduUnverified: 'വിദ്യാഭ്യാസ യോഗ്യത ({allowed}) പരിശോധിക്കണം.',
  eduMatched: 'വിദ്യാഭ്യാസ യോഗ്യത ({edu}) നിബന്ധന പാലിക്കുന്നു.',
  eduUnmatched: 'പദ്ധതിക്ക് {allowed} ആവശ്യമാണ്; പ്രൊഫൈലിൽ {edu} ആണ്.',
  eduFailReason: '{allowed} യോഗ്യതയ്ക്ക് മാത്രം.',

  pwdReqDesc: '40%+ ഭിന്നശേഷി (PwD) വിഭാഗം',
  pwdUnverified: 'ഭിന്നശേഷി (PwD) നില സ്ഥിരീകരിക്കണം.',
  pwdMatched: 'ഭിന്നശേഷി (PwD) നിബന്ധന പാലിക്കുന്നു.',
  pwdUnmatched: 'ഈ പദ്ധതി ഭിന്നശേഷി (PwD) വിഭാഗത്തിന് മാത്രമാണ്.',
  pwdFailReason: 'ഭിന്നശേഷി വിഭാഗത്തിന് സംവരണം ചെയ്തത്.',
  pwdReqVal: 'PwD (40%+)',
  pwdYesVal: 'ഉണ്ട് (PwD)',
  pwdNoVal: 'ഇല്ല',

  rationReqDesc: 'സാധുവായ BPL / അന്ത്യോദയ (AAY) / മുൻഗണനാ റേഷൻ കാർഡ്',
  rationUnverified: 'BPL അല്ലെങ്കിൽ AAY റേഷൻ കാർഡ് നില സ്ഥിരീകരിക്കണം.',
  rationMatched: 'യോഗ്യമായ റേഷൻ കാർഡ് നില ({card}) സ്ഥിരീകരിച്ചു.',
  rationUnmatched: 'കുടുംബത്തിന് സാധുവായ BPL അല്ലെങ്കിൽ AAY റേഷൻ കാർഡ് ആവശ്യമാണ്.',
  rationFailReason: 'സാധുവായ BPL/AAY കാർഡ് ആവശ്യമാണ്.',
  rationReqVal: 'BPL/AAY കാർഡ്',
  rationNoVal: 'BPL കാർഡ് ഇല്ല',

  landReqDesc: 'പരമാവധി {max} ഏക്കർ കൃഷിഭൂമി',
  landUnverified: 'കൃഷിഭൂമി വിസ്തൃതി ({max} ഏക്കർ വരെ) സ്ഥിരീകരിക്കണം.',
  landMatched: 'കൃഷിഭൂമി ({acres} ഏക്കർ) {max} ഏക്കർ പരിധിക്ക് ഉള്ളിലാണ്.',
  landUnmatched: '{acres} ഏക്കർ ഭൂമി {max} ഏക്കർ പരിധി കവിയുന്നു.',
  landFailReason: 'ഭൂമി വിസ്തൃതി ({acres} ഏക്കർ) അനുവദിച്ച {max} ഏക്കറിൽ കൂടുതലാണ്.',

  qualityVerified: 'യോഗ്യതാ നിബന്ധനകൾ പരിശോധിച്ചു',
  qualityNeedsInfo: 'സ്ഥിരീകരണം ആവശ്യമാണ്',
  qualityNotMet: 'നിബന്ധനകൾ പാലിക്കുന്നില്ല',
  summaryEligible: 'നൽകിയ വിവരങ്ങൾ അനുസരിച്ച് {count} നിർബന്ധിത നിബന്ധനകളും ഔദ്യോഗിക നിയമങ്ങളുമായി യോജിക്കുന്നു.',
  summaryNeedsInfo: 'നൽകിയ വിവരങ്ങൾ യോജിക്കുന്നു, പക്ഷേ സ്ഥിരീകരിക്കാൻ {count} വിവരം ({fields}) കൂടി നൽകുക.',
  whatCanChangeNeedsInfo: 'യോഗ്യത ഉറപ്പിക്കാൻ {fields} നൽകുക.',
  disqualDefault: 'ഒന്നോ അതിലധികമോ നിർബന്ധിത നിബന്ധനകൾ പാലിച്ചില്ല.',
  summaryNotMet: '{count} നിർബന്ധിത നിബന്ധന പാലിച്ചില്ല: {reasons}',
  whatCanChangeNotMet: 'ഒഴിവാക്കാനുള്ള കാരണം: {reason}'
};

export const ENGINE_LOCALE_DICTS: Record<LanguageCode, EngineLocaleDict> = {
  en: EN,
  hi: HI,
  mr: MR,
  bn: BN,
  ta: TA,
  te: TE,
  gu: GU,
  kn: KN,
  pa: PA,
  ml: ML
};

export function em(
  lang: LanguageCode,
  key: keyof EngineLocaleDict,
  params?: Record<string, string | number>
): string {
  const dict = ENGINE_LOCALE_DICTS[lang] || ENGINE_LOCALE_DICTS.en;
  let str = dict[key] || ENGINE_LOCALE_DICTS.en[key];
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    });
  }
  return str;
}
