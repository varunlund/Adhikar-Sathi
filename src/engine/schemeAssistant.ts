import { GovernmentScheme, EligibilityEvaluation, CitizenProfile, LanguageCode } from '../types';
import { getAssistantLocale } from '../i18n/assistantMessages';
import { LANGUAGE_FULL_NAMES } from '../i18n/enums';
import { getLocalizedScheme } from '../i18n/schemes';

export interface RelevanceClassification {
  isRelevant: boolean;
  category:
    | 'scheme_specific'
    | 'general_welfare'
    | 'certificate_document'
    | 'application_procedure'
    | 'ambiguous'
    | 'unrelated'
    | 'privacy_violation';
  redirectionMessage?: string;
  clarificationQuestion?: string;
}

/**
 * Strict Relevance Classifier for the ADHIKAAR SAATHI Assistant.
 * Ensures the assistant only answers topics related to Indian government schemes,
 * citizen welfare, required certificates, and application procedures.
 */
export function classifyMessage(
  message: string,
  hasActiveScheme: boolean,
  language: string = 'en'
): RelevanceClassification {
  const lower = message.trim().toLowerCase();
  const loc = getAssistantLocale(language);

  // 1. Privacy & Unauthorized Access Guardrail
  const privacyPatterns = [
    /\b(other user|other citizen|someone else|another user|user id|user_id|database credentials|service role|secret key|supabase key|admin password)\b/i,
    /\b(show me (all )?users|dump data|list all citizens|view rajesh's|view other's)\b/i,
    /\b(password|otp|bank pin|cvv|atm pin)\b/i
  ];

  if (
    privacyPatterns.some(p => p.test(lower)) &&
    (lower.includes('show') ||
      lower.includes('give') ||
      lower.includes('tell') ||
      lower.includes('other') ||
      lower.includes('get'))
  ) {
    return {
      isRelevant: false,
      category: 'privacy_violation',
      redirectionMessage: loc.privacyViolation
    };
  }

  // 2. Clear Unrelated Topics (Coding, Sports scores, Entertainment, Recipes, Homework, General trivia)
  const unrelatedPatterns = [
    /\b(python|javascript|typescript|c\+\+|java|html|css|sql query|regex|algorithm|sort an array|function|debug code|write a script|github repo|npm install|react component)\b/i,
    /\b(cricket|football|ipl|world cup|match score|who won|who lost|tennis|fifa|olympics|messi|ronaldo|virat kohli|rohit sharma)\b/i,
    /\b(tell me a joke|sing a song|write a poem|recommend a movie|cinema|bollywood|hollywood|actor|actress|humor|standup comedy)\b/i,
    /\b(recipe|how to cook|bake a cake|biryani|paneer recipe|ingredient)\b/i,
    /\b(solve quadratic|integral of|derivative of|physics problem|chemistry formula|quantum mechanics)\b/i,
    /\b(capital of france|who is the richest|elon musk|weather in tokyo|horoscope|astrology|rashifal)\b/i
  ];

  if (unrelatedPatterns.some(p => p.test(lower))) {
    return {
      isRelevant: false,
      category: 'unrelated',
      redirectionMessage: loc.unrelatedRedirect
    };
  }

  // 3. Scheme-specific context questions (when a scheme card or detail is open)
  const schemeContextPatterns = [
    /\b(this scheme|the scheme|current scheme|this program|is it available|how do i apply|how to apply|apply officially|where can i apply|documents needed|which documents|what documents|benefit|amount|financial assistance|grant|subsidy|cashless|why am i eligible|am i eligible|why do i qualify|why was i rejected|why rejected|rejection reason|last date|deadline|validity|process|steps|official link|portal|check status|difference between|compare)\b/i,
    /\b(kisan|pm-kisan|ayushman|pmjay|pmay|awas|vishwakarma|sukanya|atal pension|apy|svanidhi|scholarship|post-matric|nmmss)\b/i
  ];

  if (hasActiveScheme && schemeContextPatterns.some(p => p.test(lower))) {
    return {
      isRelevant: true,
      category: 'scheme_specific'
    };
  }

  // 4. In-Scope General Welfare / Certificate / Document Questions
  const inScopeWelfarePatterns = [
    /\b(income certificate|aay praman patra|caste certificate|jati praman patra|domicile|niwas praman patra|residence certificate|bonafide|marksheet|10th certificate|12th certificate|ration card|bpl card|aay card|antyodaya|food security|aadhaar|aadhaar seeding|npci|bank passbook|kisan credit card|vending certificate|disability certificate|pwd certificate|birth certificate)\b/i,
    /\b(csc|common service centre|jan seva kendra|tehsildar|tahsildar|sdm|collectorate|gram panchayat|panchayat secretary|patwari|lekhpal|nsp|national scholarship portal|pfms|dbt|direct benefit transfer|digilocker|umang|mahadbt|up scholarship|myscheme)\b/i,
    /\b(subsidy|allowance|stipend|pension|scholarship|welfare|grant|collateral free loan|microloan|cashless hospital|tuition fee reimbursement|mgnrega|shramik card|e-shram|secc 2011|ews certificate|creamy layer|non-creamy layer|ncl|merit cum means)\b/i,
    /\b(application status|track application|apply for scholarship|two scholarships|aadhaar mismatch|name mismatch|rejected application|correction in certificate|validity of income certificate)\b/i
  ];

  if (inScopeWelfarePatterns.some(p => p.test(lower))) {
    return {
      isRelevant: true,
      category: 'certificate_document'
    };
  }

  // 5. If hasActiveScheme is true and user asked a general question about the active scheme
  if (hasActiveScheme) {
    return {
      isRelevant: true,
      category: 'scheme_specific'
    };
  }

  // 6. Ambiguous short queries
  const ambiguousPatterns = [
    /^(hi|hello|namaste|help|help me|start|info|details|schemes|yojana|yojna|batao|kya hai|नमस्ते|मदद|मदत|সাহায্য|உதவி|సహాయం|મદદ|ಸಹಾಯ|ਮਦਦ)$/i
  ];

  if (ambiguousPatterns.some(p => p.test(lower)) || lower.length < 6) {
    return {
      isRelevant: false,
      category: 'ambiguous',
      clarificationQuestion: loc.ambiguousClarification
    };
  }

  // 7. Multilingual welfare terms (Latin & Indian scripts)
  const welfareGeneralTerms = [
    'scheme', 'yojana', 'yojna', 'sarkar', 'government', 'kalyan', 'labh', 'benefit',
    'subsidy', 'sahayata', 'help', 'paisa', 'money', 'apply', 'form', 'aavedan', 'portal',
    'certificate', 'praman patra', 'patrata', 'eligibility', 'documents', 'kisan', 'student',
    'farmer', 'mahila', 'women', 'senior citizen', 'pension', 'hospital', 'card',
    'योजना', 'छात्रवृत्ति', 'शिष्यवृत्ती', 'किसान', 'शेतकरी', 'पेंशन', 'पेन्शन', 'आधार', 'राशन', 'रेशन', 'दस्तावेज', 'कागदपत्रे', 'प्रमाणपत्र', 'पात्रता', 'अर्ज', 'आवेदन',
    'প্রকল্প', 'বৃত্তি', 'কৃষক', 'পেনশন', 'আধার', 'নথি',
    'திட்டம்', 'உதவித்தொகை', 'விவசாயி', 'ஓய்வூதியம்', 'ஆதார்', 'ஆவணங்கள்',
    'పథకం', 'స్కాలర్', 'రైతు', 'పెన్షన్', 'ఆధార్', 'పత్రాలు',
    'યોજના', 'શિષ્યવૃત્તિ', 'ખેડૂત', 'પેન્શન', 'આધાર', 'દસ્તાવેજો',
    'ಯೋಜನೆ', 'ವಿದ್ಯಾರ್ಥಿವೇತನ', 'ರೈತ', 'ಪಿಂಚಣಿ', 'ಆಧಾರ್', 'ದಾಖಲೆಗಳು',
    'ਸਕੀਮ', 'ਯੋਜਨਾ', 'ਵਜ਼ੀਫ਼ਾ', 'ਕਿਸਾਨ', 'ਪੈਨਸ਼ਨ', 'ਆਧਾਰ', 'ਦਸਤਾਵੇਜ਼'
  ];

  const hasGeneralWelfareTerm = welfareGeneralTerms.some(term => lower.includes(term));
  // Also allow Indic-script queries (> 8 chars) through so Gemini can evaluate scope cleanly in that language
  const hasIndicScript = /[\u0900-\u0D7F]/.test(lower);
  if (hasGeneralWelfareTerm || (hasIndicScript && lower.length >= 8)) {
    return {
      isRelevant: true,
      category: 'general_welfare'
    };
  }

  return {
    isRelevant: false,
    category: 'unrelated',
    redirectionMessage: loc.unrelatedRedirect
  };
}

/**
 * Builds a context-grounded prompt for Gemini API with strict grounding in official scheme data.
 */
export function buildAssistantPrompt(params: {
  message: string;
  history: Array<{ sender: string; text: string }>;
  activeScheme?: GovernmentScheme;
  evaluation?: EligibilityEvaluation;
  userProfile?: CitizenProfile;
  language?: string;
  allSchemes: GovernmentScheme[];
}): { systemInstruction: string; contents: string } {
  const {
    message,
    history,
    activeScheme,
    evaluation,
    userProfile,
    language = 'en',
    allSchemes
  } = params;

  const langCode = (language as LanguageCode) || 'en';
  const targetLangName = LANGUAGE_FULL_NAMES[langCode] || LANGUAGE_FULL_NAMES.en;
  const localizedActiveScheme = activeScheme ? getLocalizedScheme(activeScheme, langCode) : undefined;

  const systemInstruction = `You are "ADHIKAAR SAATHI — Government Scheme Assistant", a specialized, highly reliable Indian government welfare advisor.

PRIMARY MISSION:
Help Indian citizens understand Central and State government schemes, eligibility criteria, required documents, benefits, and application procedures in clear, respectful, easy-to-understand language.

CRITICAL LANGUAGE RULE:
- The user has strictly selected the interface language: ${targetLangName}.
- You MUST write 100% of your entire response exclusively in ${targetLangName}.
- Do NOT mix English paragraphs or Hindi words/sentences when another language (such as Marathi, Bengali, Tamil, Telugu, Gujarati, Kannada, or Punjabi) is selected!
- Only official portal URLs (e.g. https://pmkisan.gov.in) and standard short acronyms (e.g. DBT, NSP, OTP) may remain in Latin characters if standard in that language.
- All headings, bullet points, status explanations, and advice must be written naturally in ${targetLangName}.

STRICT GROUNDING & BEHAVIOR RULES:
1. AUTHORITY OF THE RULE ENGINE:
   - The TypeScript rule-based engine is the SOLE authority for eligibility evaluation.
   - When explaining eligibility, explain ONLY the specific criteria evaluated by the engine.
   - If a criterion is satisfied, explain why based on verified data.
   - If a criterion is missing, explain what document or info is needed to confirm it.
   - If a criterion is failed, explain the exact rule without overriding it.
   - NEVER guarantee benefit sanction or state that a government department has approved the application.

2. GROUNDING IN OFFICIAL SCHEME DATA:
   - Always prioritize the verified scheme database provided below.
   - If asked about application procedures, cite the official portal and steps provided in the database.
   - If asked for an official URL, provide ONLY the verified official URL from the scheme record (${activeScheme?.officialApplicationUrl || 'official portal'}). NEVER fabricate an unofficial URL.
   - If asked for a deadline or date and it is NOT listed in the verified records, explicitly state in ${targetLangName} that official application deadlines follow periodic central/state notification cycles and advise checking ${activeScheme?.officialApplicationUrl || 'the official departmental portal'}.
   - Never invent new scheme benefits, criteria, or eligibility exceptions.

3. EXPLAINING COMPLEX CONCEPTS SIMPLY:
   - Explain Indian administrative terms simply in ${targetLangName} for citizens with limited digital literacy.

4. SCOPE BOUNDARY:
   - Only discuss Indian government welfare schemes, certificates, application procedures, and related citizen rights.
   - Never answer programming, sports scores, entertainment, recipes, or general trivia. Politely redirect in ${targetLangName} if unrelated.

5. TONE:
   - Helpful, empathetic, courteous, clear, and strictly in ${targetLangName}.`;

  let contextBlock = '';

  if (localizedActiveScheme && activeScheme) {
    contextBlock += `=== ACTIVE SCHEME CONTEXT ===\n`;
    contextBlock += `Scheme Name: ${localizedActiveScheme.name}\n`;
    contextBlock += `Scheme ID: ${localizedActiveScheme.id}\n`;
    contextBlock += `Category: ${localizedActiveScheme.displayCategory}\n`;
    contextBlock += `Jurisdiction: ${localizedActiveScheme.displayJurisdiction} ${localizedActiveScheme.displayState ? `(${localizedActiveScheme.displayState})` : ''}\n`;
    contextBlock += `Ministry / Department: ${localizedActiveScheme.ministryOrDept}\n`;
    contextBlock += `Benefit Summary: ${localizedActiveScheme.benefitSummary}\n`;
    if (localizedActiveScheme.benefitAmount) contextBlock += `Benefit Amount: ${localizedActiveScheme.benefitAmount}\n`;
    contextBlock += `Brief Description: ${localizedActiveScheme.briefDescription}\n`;
    contextBlock += `Detailed Description: ${localizedActiveScheme.detailedDescription}\n`;
    contextBlock += `Official Application URL: ${localizedActiveScheme.officialApplicationUrl}\n`;
    contextBlock += `Verified Source URL: ${localizedActiveScheme.sourceUrl}\n`;
    contextBlock += `Last Verified Date: ${localizedActiveScheme.lastVerifiedDate}\n`;
    contextBlock += `Required Documents:\n${localizedActiveScheme.requiredDocuments.map(d => `  - ${d}`).join('\n')}\n`;
    contextBlock += `Official Application Procedure:\n${localizedActiveScheme.applicationProcedure.map((step, i) => `  ${i + 1}. ${step}`).join('\n')}\n`;
    contextBlock += `Official Eligibility Rules Config: ${JSON.stringify(activeScheme.rules)}\n`;

    if (evaluation) {
      contextBlock += `\n=== USER ELIGIBILITY EVALUATION (FROM RULE ENGINE) ===\n`;
      contextBlock += `Rule Engine Status: ${evaluation.status}\n`;
      contextBlock += `Match Score: ${evaluation.matchScore}%\n`;
      contextBlock += `Reason Summary: ${evaluation.reasonSummary}\n`;
      if (evaluation.matchedRules.length > 0) {
        contextBlock += `Satisfied Criteria:\n${evaluation.matchedRules.map(r => `  ✓ ${r}`).join('\n')}\n`;
      }
      if (evaluation.missingFields.length > 0) {
        contextBlock += `Unverified / Missing Fields:\n${evaluation.missingFields.map(f => `  ⚠ ${f}`).join('\n')}\n`;
      }
      if (evaluation.unmatchedRules.length > 0) {
        contextBlock += `Unsatisfied / Failed Criteria:\n${evaluation.unmatchedRules.map(r => `  ✕ ${r}`).join('\n')}\n`;
      }
      if (evaluation.whatCanChangeResult) {
        contextBlock += `What Can Change Result: ${evaluation.whatCanChangeResult}\n`;
      }
      if (evaluation.pathwayMatchedName) {
        contextBlock += `Matched Pathway: ${evaluation.pathwayMatchedName}\n`;
      }
    }
  } else {
    contextBlock += `=== GENERAL DIRECTORY CONTEXT ===\n`;
    contextBlock += `Available schemes in verified database:\n`;
    allSchemes.forEach(s => {
      const ls = getLocalizedScheme(s, langCode);
      contextBlock += `- ${ls.name} (${ls.displayCategory}, ${ls.displayJurisdiction}): ${ls.benefitSummary}\n`;
    });
  }

  if (userProfile && Object.keys(userProfile).length > 0) {
    contextBlock += `\n=== ANONYMIZED USER PROFILE ATTRIBUTES ===\n`;
    if (userProfile.age) contextBlock += `Age: ${userProfile.age} yrs\n`;
    if (userProfile.gender) contextBlock += `Gender: ${userProfile.gender}\n`;
    if (userProfile.state) contextBlock += `State: ${userProfile.state}\n`;
    if (userProfile.casteCategory) contextBlock += `Category: ${userProfile.casteCategory}\n`;
    if (userProfile.occupation) contextBlock += `Occupation: ${userProfile.occupation}\n`;
    if (userProfile.annualFamilyIncome !== undefined) {
      contextBlock += `Annual Family Income: ₹${userProfile.annualFamilyIncome.toLocaleString('en-IN')}\n`;
    }
  }

  let contents = `${contextBlock}\n\n`;
  if (history && history.length > 0) {
    contents += `CONVERSATION HISTORY:\n`;
    history.slice(-6).forEach(h => {
      contents += `${h.sender === 'user' ? 'Citizen' : 'Assistant'}: ${h.text}\n`;
    });
    contents += `\n`;
  }

  contents += `CITIZEN QUESTION: "${message}"\n\n`;
  contents += `Reply strictly and entirely in ${targetLangName}. Be concise, direct, citizen-friendly, and grounded in the official facts above. If referencing the official portal, use: ${activeScheme?.officialApplicationUrl || 'the verified government portal'}.`;

  return { systemInstruction, contents };
}

/**
 * Returns dynamic, highly relevant follow-up questions for the citizen
 * strictly in the selected language.
 */
export function generateSuggestedFollowUps(
  activeScheme?: GovernmentScheme,
  evaluation?: EligibilityEvaluation,
  language: string = 'en'
): string[] {
  const loc = getAssistantLocale(language);

  if (!activeScheme) {
    return loc.generalFollowUps;
  }

  const suggestions: string[] = [];
  suggestions.push(loc.schemeApplyQ);
  suggestions.push(loc.schemeDocsQ);

  if (evaluation?.status === 'LIKELY_ELIGIBLE') {
    suggestions.push(loc.schemeWhyEligibleQ);
  } else if (evaluation?.status === 'MORE_INFO_REQUIRED') {
    suggestions.push(loc.schemeMoreInfoQ);
  } else if (evaluation?.status === 'DOES_NOT_MATCH') {
    suggestions.push(loc.schemeWhyNotMatchQ);
  }

  suggestions.push(loc.schemeMissingDocQ);
  suggestions.push(loc.schemePortalQ);

  return suggestions.slice(0, 4);
}
