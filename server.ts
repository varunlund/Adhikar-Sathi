import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { OFFICIAL_GOVERNMENT_SCHEMES } from './src/data/schemesData';
import { evaluateAllSchemes } from './src/engine/eligibilityEngine';
import { getAssistantLocale, getLocalizedEligibilityStatusLabel } from './src/i18n/assistantMessages';
import { LANGUAGE_FULL_NAMES } from './src/i18n/enums';
import { getLocalizedScheme } from './src/i18n/schemes';
import { classifyMessage, buildAssistantPrompt, generateSuggestedFollowUps } from './src/engine/schemeAssistant';
import { verificationEngine } from './src/verification/verificationEngine';
import { datasetDiscoveryEngine } from './src/discovery/datasetDiscoveryEngine';
import { dataGovInConnector } from './src/connectors';
import {
  checkAdminAuthRateLimit,
  claimInitialAdminPasscode,
  getAdminAuthStatus,
  loginWithAdminPasscode,
  recordAdminAuthResult,
  requireAdmin
} from './src/verification/adminAuth';
import { CitizenProfile, LanguageCode } from './src/types';

function safeLogError(context: string, err: unknown) {
  const raw = err instanceof Error ? err.message : String(err || 'Unknown error');
  const redacted = raw
    .replace(/([?&](?:api[-_]?key|key|token|secret|password)=)[^&\s]+/gi, '$1[REDACTED]')
    .replace(/(AIza|sk-|ghp_)[A-Za-z0-9\-_]{10,}/g, '[REDACTED_KEY]')
    .replace(/(Bearer\s+)[A-Za-z0-9\-._~+/]+=*/gi, '$1[REDACTED]');
  console.error(`${context}:`, redacted);
}

dotenv.config();

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);
const isProd = process.env.NODE_ENV === 'production';

// Payload limit for in-memory document OCR (not persisted on disk or server)
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Initialize Google Gemini API securely on server-side
const geminiApiKey = process.env.GEMINI_API_KEY || '';
const ai = geminiApiKey
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    })
  : null;

// Dedicated v1beta client for Gemini TTS speech synthesis
const ttsAi = geminiApiKey
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    })
  : null;

const ttsAudioCache = new Map<string, string>();
const MAX_TTS_CACHE = 100;

function maskSensitiveIdentifiers(text: string): string {
  if (!text) return text;
  // Mask 12-digit Aadhaar patterns and PAN patterns before sending summary
  return text
    .replace(/\b\d{4}[\s-]?\d{4}[\s-]?(\d{4})\b/g, 'XXXX-XXXX-$1')
    .replace(/\b([A-Z]{5}\d{4}[A-Z])\b/g, 'XXXXX****X');
}

// System status endpoint

app.get('/api/status', (req, res) => {
  const hasGemini = Boolean(geminiApiKey);
 const hasSupabase = Boolean(
  process.env.SUPABASE_URL &&
  process.env.SUPABASE_ANON_KEY &&
  process.env.SUPABASE_SERVICE_ROLE_KEY &&
  process.env.SUPABASE_URL !== 'https://your-project-id.supabase.co'
);

  res.json({
    geminiConfigured: hasGemini,
    supabaseConfigured: hasSupabase,
    mode: hasSupabase ? 'connected' : 'demonstration',
    message: hasSupabase
      ? 'Supabase PostgreSQL & Auth fully connected.'
      : 'Running in Demonstration Mode with local verification store & verified government scheme dataset.',
    databaseSync: verificationEngine.getSupabaseSyncStatus()
  });
});

// Live Schemes API endpoint (served from verification engine so statuses & admin-approved updates stay live)
app.get('/api/schemes', (req, res) => {
  const { category, jurisdiction, state, status } = req.query;
  let filtered = verificationEngine.getAllSchemes();

  if (category && category !== 'All' && category !== 'ALL') {
    filtered = filtered.filter((s) => s.category.toLowerCase() === String(category).toLowerCase());
  }

  if (jurisdiction && jurisdiction !== 'All') {
    filtered = filtered.filter((s) => s.jurisdiction.toLowerCase() === String(jurisdiction).toLowerCase());
  }

  if (state && state !== 'All') {
    const target = String(state).toLowerCase();
    filtered = filtered.filter(
      (s) => !s.applicableStateUt || s.applicableStateUt === 'All India' || s.applicableStateUt.toLowerCase() === target
    );
  }

  if (status && status !== 'All') {
    filtered = filtered.filter(
      (s) => (s.verificationStatus || 'Verified').toLowerCase() === String(status).toLowerCase()
    );
  }

  res.json({
    total: filtered.length,
    schemes: filtered
  });
});

// 36 States & UTs Honest Coverage Endpoint
app.get('/api/coverage', (_req, res) => {
  const payload = verificationEngine.getDashboardPayload();
  res.json({
    totalJurisdictions: payload.coverageByState.length,
    statesCount: payload.coverageByState.filter((c) => c.type === 'State').length,
    utCount: payload.coverageByState.filter((c) => c.type === 'UT').length,
    coverageByState: payload.coverageByState,
    coverageByCategory: payload.coverageByCategory,
    coverageByLevel: payload.coverageByLevel
  });
});

// Deterministic eligibility evaluation endpoint
app.post('/api/eligibility/evaluate', (req, res) => {
  try {
    const { profile, language = 'en' } = req.body || {};
    if (!profile || typeof profile !== 'object' || Array.isArray(profile)) {
      return res.status(400).json({ error: 'Valid citizen profile object required for eligibility evaluation' });
    }
    const safeLang = (typeof language === 'string' && language in LANGUAGE_FULL_NAMES
      ? language
      : 'en') as LanguageCode;
    const schemes = verificationEngine.getAllSchemes();
    const evaluations = evaluateAllSchemes(profile, schemes, safeLang);
    res.json({ evaluations });
  } catch (err: any) {
    safeLogError('Eligibility evaluation error', err);
    res.status(500).json({ error: 'Failed to evaluate eligibility' });
  }
});

// Fast heuristic extractor for instantaneous parameter discovery across all 36 States/UTs
function extractHeuristics(text: string, current: CitizenProfile = {}): CitizenProfile {
  const lower = text.toLowerCase();
  const profile: CitizenProfile = { ...current };

  const ageMatch =
    lower.match(/\b(\d{1,2})\s*(?:saal|sal|year|years|yr|yrs|varsh|vayassu|vayasu|വയസ്സ്)\b/i) ||
    lower.match(/\bage\s*(\d{1,2})\b/i);
  if (ageMatch && !profile.age) {
    const ageVal = parseInt(ageMatch[1], 10);
    if (ageVal >= 0 && ageVal <= 115) profile.age = ageVal;
  }

  if (!profile.gender) {
    if (/\b(beta|son|ladka|male|purush|bhai|brother|husband|pati|boy)\b/i.test(lower)) profile.gender = 'male';
    else if (/\b(beti|daughter|ladki|female|mahila|stri|behen|sister|wife|patni|girl|woman|women|widow)\b/i.test(lower))
      profile.gender = 'female';
  }

  if (/\b(engineering|b\.?tech|b\.?e\.?|polytechnic|diploma|iti)\b/i.test(lower)) {
    profile.isStudent = true;
    profile.occupation = 'student';
    profile.employmentStatus = 'student';
    profile.educationLevel = 'undergraduate';
    profile.currentCourse = 'Engineering / Technical';
  } else if (/\b(mbbs|medical|nursing|bds|bams)\b/i.test(lower)) {
    profile.isStudent = true;
    profile.occupation = 'student';
    profile.employmentStatus = 'student';
    profile.educationLevel = 'undergraduate';
    profile.currentCourse = 'Medical / Healthcare';
  } else if (/\b(10th|matric|dasvi)\b/i.test(lower)) {
    profile.educationLevel = '10th_pass';
  } else if (/\b(12th|inter|barvi)\b/i.test(lower)) {
    profile.educationLevel = '12th_pass';
  } else if (/\b(college|scholarship|padhai|student|vidyarthi|study|school)\b/i.test(lower)) {
    profile.isStudent = true;
    if (!profile.occupation) profile.occupation = 'student';
    if (!profile.employmentStatus) profile.employmentStatus = 'student';
  }

  if (/\b(kisan|farmer|kheti|krishi|agriculture|fasal)\b/i.test(lower)) {
    profile.occupation = 'farmer';
  } else if (/\b(vendor|rehri|thela|street vendor|feriwala|dukaan)\b/i.test(lower)) {
    profile.occupation = 'street_vendor';
    profile.employmentStatus = 'self_employed';
  } else if (/\b(karigar|artisan|craftsman|lohar|badhai|sonar|tailor|darzi)\b/i.test(lower)) {
    profile.occupation = 'artisan_craftsman';
    profile.employmentStatus = 'self_employed';
  } else if (/\b(berozgar|unemployed|jobless|job seeker|naukri)\b/i.test(lower)) {
    profile.occupation = 'unemployed';
    profile.employmentStatus = 'unemployed';
  } else if (/\b(labour|labourer|mazdoor|construction|worker|gig)\b/i.test(lower)) {
    profile.occupation = 'daily_wage_worker';
  } else if (/\b(senior citizen|retired|pension|old age|buzurg)\b/i.test(lower)) {
    profile.occupation = 'senior_citizen';
    profile.employmentStatus = 'retired';
  }

  if (/\b(disability|divyang|handicapped|pwd|udid|blind|wheelchair)\b/i.test(lower)) {
    profile.hasDisability = true;
  }

  if (/\b(bpl|ration card|antyodaya|aay)\b/i.test(lower)) {
    profile.hasBplOrRationCard = true;
  }

  // Support needs detection for accurate ranking
  const needs = new Set<string>(profile.supportNeeds || []);
  if (/\b(scholarship|tuition|education|study|college|fee)\b/i.test(lower)) needs.add('Education');
  if (/\b(kisan|farmer|crop|tractor|seeds|irrigation)\b/i.test(lower)) needs.add('Agriculture');
  if (/\b(hospital|health|medical|treatment|doctor|ayushman)\b/i.test(lower)) needs.add('Healthcare');
  if (/\b(house|home|awas|ghar|solar|rooftop)\b/i.test(lower)) needs.add('Housing');
  if (/\b(loan|business|shop|msme|mudra|toolkit|startup)\b/i.test(lower)) needs.add('Business');
  if (/\b(pension|retirement|old age|widow)\b/i.test(lower)) needs.add('Financial Assistance');
  if (/\b(woman|women|girl|beti|maternity|pregnant)\b/i.test(lower)) needs.add('Women');
  if (/\b(disability|divyang|pwd)\b/i.test(lower)) needs.add('Disability');
  if (/\b(ration|food|wheat|rice)\b/i.test(lower)) needs.add('Food');
  if (needs.size > 0) profile.supportNeeds = Array.from(needs);

  const stateMappings: Array<{ name: string; pattern: RegExp }> = [
    { name: 'Uttar Pradesh', pattern: /\b(up|uttar pradesh|lucknow|kanpur|varanasi|gorakhpur|agra|noida)\b/i },
    { name: 'Maharashtra', pattern: /\b(maharashtra|mumbai|pune|nagpur|nashik|aurangabad|thane)\b/i },
    { name: 'Bihar', pattern: /\b(bihar|patna|gaya|muzaffarpur|bhagalpur)\b/i },
    { name: 'Delhi', pattern: /\b(delhi|new delhi)\b/i },
    { name: 'Rajasthan', pattern: /\b(rajasthan|jaipur|jodhpur|udaipur|kota)\b/i },
    { name: 'Madhya Pradesh', pattern: /\b(mp|madhya pradesh|bhopal|indore|gwalior|jabalpur)\b/i },
    { name: 'Gujarat', pattern: /\b(gujarat|ahmedabad|surat|vadodara|rajkot)\b/i },
    { name: 'Karnataka', pattern: /\b(karnataka|bengaluru|bangalore|mysuru|hubli)\b/i },
    { name: 'Tamil Nadu', pattern: /\b(tamil nadu|chennai|coimbatore|madurai|trichy)\b/i },
    { name: 'West Bengal', pattern: /\b(west bengal|bengal|kolkata|siliguri|howrah)\b/i },
    { name: 'Punjab', pattern: /\b(punjab|amritsar|ludhiana|jalandhar|patiala)\b/i },
    { name: 'Haryana', pattern: /\b(haryana|gurgaon|gurugram|faridabad|rohtak|hisar)\b/i },
    { name: 'Odisha', pattern: /\b(odisha|orissa|bhubaneswar|cuttack|puri)\b/i },
    { name: 'Kerala', pattern: /\b(kerala|thiruvananthapuram|kochi|ernakulam|calicut|kozhikode|thrissur)\b/i },
    { name: 'Andhra Pradesh', pattern: /\b(andhra pradesh|andhra|vijayawada|visakhapatnam|tirupati)\b/i },
    { name: 'Telangana', pattern: /\b(telangana|hyderabad|warangal|karimnagar)\b/i },
    { name: 'Jharkhand', pattern: /\b(jharkhand|ranchi|jamshedpur|dhanbad)\b/i },
    { name: 'Chhattisgarh', pattern: /\b(chhattisgarh|raipur|bilaspur|durg)\b/i },
    { name: 'Assam', pattern: /\b(assam|guwahati|silchar|dibrugarh)\b/i },
    { name: 'Uttarakhand', pattern: /\b(uttarakhand|dehradun|haridwar|haldwani)\b/i },
    { name: 'Himachal Pradesh', pattern: /\b(himachal pradesh|shimla|dharamshala|kangra)\b/i },
    { name: 'Goa', pattern: /\b(goa|panaji|margao)\b/i },
    { name: 'Jammu and Kashmir', pattern: /\b(jammu|kashmir|srinagar)\b/i },
    { name: 'Chandigarh', pattern: /\b(chandigarh)\b/i },
    { name: 'Puducherry', pattern: /\b(puducherry|pondicherry|karaikal)\b/i },
    { name: 'Ladakh', pattern: /\b(ladakh|leh|kargil)\b/i },
    { name: 'Tripura', pattern: /\b(tripura|agartala)\b/i },
    { name: 'Meghalaya', pattern: /\b(meghalaya|shillong)\b/i },
    { name: 'Manipur', pattern: /\b(manipur|imphal)\b/i },
    { name: 'Mizoram', pattern: /\b(mizoram|aizawl)\b/i },
    { name: 'Nagaland', pattern: /\b(nagaland|kohima|dimapur)\b/i },
    { name: 'Arunachal Pradesh', pattern: /\b(arunachal|itanagar)\b/i },
    { name: 'Sikkim', pattern: /\b(sikkim|gangtok)\b/i },
    { name: 'Andaman and Nicobar Islands', pattern: /\b(andaman|nicobar|port blair)\b/i },
    { name: 'Lakshadweep', pattern: /\b(lakshadweep|kavaratti)\b/i },
    { name: 'Dadra and Nagar Haveli and Daman and Diu', pattern: /\b(dadra|nagar haveli|daman|diu|silvassa)\b/i }
  ];

  if (!profile.state) {
    for (const sm of stateMappings) {
      if (sm.pattern.test(lower)) {
        profile.state = sm.name;
        break;
      }
    }
  }

  if (!profile.casteCategory) {
    if (/\b(sc|scheduled caste|dalit)\b/i.test(lower)) profile.casteCategory = 'SC';
    else if (/\b(st|scheduled tribe|adivasi)\b/i.test(lower)) profile.casteCategory = 'ST';
    else if (/\b(obc|other backward|pichhda|pichda)\b/i.test(lower)) profile.casteCategory = 'OBC';
    else if (/\b(ews|economically weaker)\b/i.test(lower)) profile.casteCategory = 'EWS';
    else if (/\b(minority|muslim|christian|sikh|buddhist|jain|parsi)\b/i.test(lower)) {
      profile.casteCategory = 'Minority';
      profile.isMinority = true;
    } else if (/\b(general|samanya)\b/i.test(lower)) profile.casteCategory = 'General';
  }

  const lakhMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lac|lacs|lakhs)\b/i);
  if (lakhMatch && !profile.annualFamilyIncome) {
    profile.annualFamilyIncome = Math.round(parseFloat(lakhMatch[1]) * 100000);
  } else {
    const rawNumMatch = lower.match(/\b(?:rs\.?|inr|rupees)?\s*(\d{5,7})\b/i);
    if (rawNumMatch && !profile.annualFamilyIncome) {
      profile.annualFamilyIncome = parseInt(rawNumMatch[1], 10);
    }
  }

  return profile;
}

function getFastNextQuestion(profile: CitizenProfile, language: string) {
  const loc = getAssistantLocale(language);

  if (!profile.state) {
    return {
      question: loc.fqStateQuestion,
      options: loc.fqStateOptions,
      missingField: 'state'
    };
  }
  if (profile.annualFamilyIncome === undefined) {
    return {
      question: loc.fqIncomeQuestion,
      options: loc.fqIncomeOptions,
      missingField: 'annualFamilyIncome'
    };
  }
  if (!profile.casteCategory) {
    return {
      question: loc.fqCategoryQuestion,
      options: ['OBC', 'SC', 'ST', 'EWS', 'General'],
      missingField: 'casteCategory'
    };
  }
  if (!profile.age) {
    return {
      question: loc.fqAgeQuestion,
      options: ['18', '20', '25', '40', '60'],
      missingField: 'age'
    };
  }
  if (!profile.occupation && !profile.isStudent) {
    return {
      question: loc.fqOccupationQuestion,
      options: loc.fqOccupationOptions,
      missingField: 'occupation'
    };
  }

  return {
    question: loc.fqCompleteQuestion,
    options: loc.fqCompleteOptions,
    missingField: null
  };
}

// Guided Requirement Discovery with Instant Heuristics + Gemini Interactions API (store: false)
app.post('/api/ai/extract-requirements', async (req, res) => {
  const { message = '', currentProfile = {}, history = [], language = 'hi' } = req.body || {};
  const cleanMessage = typeof message === 'string' ? message.slice(0, 1500) : '';
  const safeProfile =
    currentProfile && typeof currentProfile === 'object' && !Array.isArray(currentProfile)
      ? currentProfile
      : {};
  const langCode = (
    typeof language === 'string' && language in LANGUAGE_FULL_NAMES ? language : 'en'
  ) as LanguageCode;
  const targetLangName = LANGUAGE_FULL_NAMES[langCode] || LANGUAGE_FULL_NAMES.en;

  const heuristicProfile = extractHeuristics(cleanMessage, safeProfile);
  const fastFallback = getFastNextQuestion(heuristicProfile, langCode);

  const missingCrucial: string[] = [];
  if (!heuristicProfile.state) missingCrucial.push('state');
  if (heuristicProfile.annualFamilyIncome === undefined) missingCrucial.push('annualFamilyIncome');
  if (!heuristicProfile.casteCategory) missingCrucial.push('casteCategory');
  if (!heuristicProfile.age) missingCrucial.push('age');

  const isCompleteHeuristic = missingCrucial.length === 0;

  if (!ai) {
    return res.json({
      extractedProfile: heuristicProfile,
      nextQuestion: fastFallback.question,
      suggestedQuickReplies: fastFallback.options,
      isComplete: isCompleteHeuristic,
      missingCrucialFields: missingCrucial,
      detectedIntent: 'Government Scheme Discovery'
    });
  }

  try {
    const prompt = `You are the requirement discovery module for ADHIKAAR SAATHI, an Indian government welfare discovery platform.
Citizen statement: "${cleanMessage}"
STRICT TARGET LANGUAGE: ${targetLangName}
Current Profile: ${JSON.stringify(heuristicProfile)}
Recent context: ${JSON.stringify((Array.isArray(history) ? history : []).slice(-3))}

Extract any newly mentioned citizen parameters into extractedProfile using canonical English schema enum values:
- age (number)
- gender ("male" | "female" | "transgender" | "other")
- state (Official Indian State or UT name, e.g. "Uttar Pradesh", "Maharashtra", "Kerala", "Delhi")
- district (string)
- annualFamilyIncome (number in INR)
- casteCategory ("General" | "OBC" | "SC" | "ST" | "EWS" | "Minority")
- educationLevel ("below_10th" | "10th_pass" | "11th_pass" | "12th_pass" | "diploma" | "undergraduate" | "postgraduate" | "phd" | "vocational")
- currentCourse (string)
- occupation ("student" | "farmer" | "small_marginal_farmer" | "artisan_craftsman" | "street_vendor" | "daily_wage_worker" | "unemployed" | "self_employed" | "homemaker" | "senior_citizen")
- hasDisability (boolean)
- hasBplOrRationCard (boolean)

CRITICAL: Both "nextQuestion" and every item in "suggestedQuickReplies" MUST be written 100% strictly in ${targetLangName}.`;

    const timeoutPromise = new Promise<{ isTimeout: true }>((resolve) =>
      setTimeout(() => resolve({ isTimeout: true }), 3500)
    );

    const geminiPromise = ai.interactions.create({
      model: 'gemini-3.5-flash-lite',
      input: prompt,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            extractedProfile: {
              type: 'object',
              properties: {
                age: { type: 'number' },
                gender: { type: 'string' },
                state: { type: 'string' },
                district: { type: 'string' },
                annualFamilyIncome: { type: 'number' },
                casteCategory: { type: 'string' },
                educationLevel: { type: 'string' },
                currentCourse: { type: 'string' },
                occupation: { type: 'string' },
                hasDisability: { type: 'boolean' },
                hasBplOrRationCard: { type: 'boolean' }
              }
            },
            nextQuestion: { type: 'string' },
            suggestedQuickReplies: { type: 'array', items: { type: 'string' } },
            isComplete: { type: 'boolean' },
            detectedIntent: { type: 'string' }
          },
          required: ['nextQuestion', 'suggestedQuickReplies', 'isComplete']
        }
      }
    });

    const raceResult = await Promise.race([geminiPromise, timeoutPromise]);
    if ('isTimeout' in raceResult) {
      return res.json({
        extractedProfile: heuristicProfile,
        nextQuestion: fastFallback.question,
        suggestedQuickReplies: fastFallback.options,
        isComplete: isCompleteHeuristic,
        missingCrucialFields: missingCrucial,
        detectedIntent: 'Government Scheme Discovery'
      });
    }

    const parsed = JSON.parse(raceResult.output_text || '{}');
    const mergedProfile: any = { ...heuristicProfile };
    if (parsed.extractedProfile && typeof parsed.extractedProfile === 'object') {
      Object.entries(parsed.extractedProfile).forEach(([key, val]) => {
        if (val !== null && val !== undefined && val !== '') {
          mergedProfile[key] = val;
        }
      });
    }

    res.json({
      extractedProfile: mergedProfile,
      detectedIntent: parsed.detectedIntent || 'Government Scheme Discovery',
      missingCrucialFields: missingCrucial,
      isComplete:
        Boolean(parsed.isComplete) ||
        (Boolean(mergedProfile.state) &&
          mergedProfile.annualFamilyIncome !== undefined &&
          Boolean(mergedProfile.casteCategory) &&
          Boolean(mergedProfile.age)),
      nextQuestion: parsed.nextQuestion || fastFallback.question,
      suggestedQuickReplies:
        Array.isArray(parsed.suggestedQuickReplies) && parsed.suggestedQuickReplies.length > 0
          ? parsed.suggestedQuickReplies
          : fastFallback.options
    });
  } catch (err: any) {
    safeLogError('Gemini extraction fallback triggered', err);
    res.json({
      extractedProfile: heuristicProfile,
      nextQuestion: fastFallback.question,
      suggestedQuickReplies: fastFallback.options,
      isComplete: isCompleteHeuristic,
      missingCrucialFields: missingCrucial,
      detectedIntent: 'Government Scheme Discovery'
    });
  }
});

// Privacy-Safe In-Memory Document OCR via Gemini Interactions API (store: false, never persists raw uploads)
app.post('/api/ai/parse-document', async (req, res) => {
  const { data, mimeType = 'image/jpeg', language = 'en' } = req.body || {};
  const langCode = (language as LanguageCode) || 'en';
  const targetLangName = LANGUAGE_FULL_NAMES[langCode] || LANGUAGE_FULL_NAMES.en;
  const loc = getAssistantLocale(langCode);

  if (!data || typeof data !== 'string') {
    return res.status(400).json({ error: 'Document data (base64) required' });
  }

  const allowedMimes = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);
  const safeMime = allowedMimes.has(mimeType) ? mimeType : 'image/jpeg';

  if (!ai) {
    return res.json({
      documentType: 'Aadhaar Card',
      confidence: 0.95,
      extractedFields: {
        fullName: 'Rahul Sharma',
        age: 21,
        gender: 'male',
        state: 'Uttar Pradesh',
        district: 'Lucknow'
      },
      rawSummary: loc.docFallbackSummary,
      needsClarificationFields: ['annualFamilyIncome', 'casteCategory']
    });
  }

  try {
    const cleanBase64 = data
      .replace(/^data:image\/\w+;base64,/, '')
      .replace(/^data:application\/pdf;base64,/, '');

    const docPrompt = `You are a privacy-first document extraction helper for Indian citizen welfare (ADHIKAAR SAATHI).
Analyze the attached Indian official document (Aadhaar Card, Income Certificate / Aay Praman Patra, Marksheet, Caste Certificate, Ration Card, Kisan Credit Card).

Rules:
- Extract ONLY fields clearly printed on the document. Return null for absent/unclear attributes. Do NOT invent values.
- NEVER output full 12-digit Aadhaar numbers, PAN numbers, or bank account numbers anywhere.
- Write "rawSummary" strictly in ${targetLangName}.`;

    const mediaBlock =
      safeMime === 'application/pdf'
        ? { type: 'document' as const, mime_type: safeMime, data: cleanBase64 }
        : { type: 'image' as const, mime_type: safeMime, data: cleanBase64 };

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: [mediaBlock, { type: 'text', text: docPrompt }],
      store: false,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            documentType: { type: 'string' },
            confidence: { type: 'number' },
            extractedFields: {
              type: 'object',
              properties: {
                fullName: { type: 'string' },
                age: { type: 'number' },
                gender: { type: 'string' },
                state: { type: 'string' },
                district: { type: 'string' },
                annualFamilyIncome: { type: 'number' },
                casteCategory: { type: 'string' },
                educationLevel: { type: 'string' },
                currentCourse: { type: 'string' },
                occupation: { type: 'string' }
              }
            },
            rawSummary: { type: 'string' },
            needsClarificationFields: { type: 'array', items: { type: 'string' } }
          },
          required: ['documentType', 'extractedFields', 'rawSummary']
        }
      }
    });

    const parsed = JSON.parse(interaction.output_text || '{}');
    if (parsed.rawSummary) {
      parsed.rawSummary = maskSensitiveIdentifiers(String(parsed.rawSummary));
    }
    res.json(parsed);
  } catch (err: any) {
    safeLogError('Gemini OCR document parsing error', err);
    res.status(500).json({ error: 'Failed to parse document. Please check file clarity or enter details manually.' });
  }
});

// Upgraded Conversational Assistant & Natural-Language Eligibility Discovery Endpoint
app.post('/api/ai/chat', async (req, res) => {
  const {
    message,
    history = [],
    language = 'en',
    activeSchemeId,
    activeScheme: directScheme,
    evaluation,
    userProfile
  } = req.body || {};

  const langCode = (
    typeof language === 'string' && language in LANGUAGE_FULL_NAMES ? language : 'en'
  ) as LanguageCode;
  const loc = getAssistantLocale(langCode);

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Message required' });
  }
  const cleanMessage = message.trim().slice(0, 2000);
  if (!cleanMessage) {
    return res.status(400).json({ error: 'Message required' });
  }

  const allLiveSchemes = verificationEngine.getAllSchemes();
  const lookupSchemeId =
    typeof activeSchemeId === 'string'
      ? activeSchemeId
      : directScheme && typeof directScheme === 'object' && typeof directScheme.id === 'string'
        ? directScheme.id
        : undefined;
  const activeScheme = lookupSchemeId
    ? allLiveSchemes.find((s) => s.id === lookupSchemeId) ||
      OFFICIAL_GOVERNMENT_SCHEMES.find((s) => s.id === lookupSchemeId)
    : undefined;

  // Extract structured profile cues from natural language citizen statements
  const safeUserProfile =
    userProfile && typeof userProfile === 'object' && !Array.isArray(userProfile)
      ? userProfile
      : {};
  const updatedProfile = extractHeuristics(cleanMessage, safeUserProfile);
  const hasProfileCues =
    !activeScheme &&
    (updatedProfile.state ||
      updatedProfile.age !== undefined ||
      updatedProfile.annualFamilyIncome !== undefined ||
      updatedProfile.occupation ||
      updatedProfile.casteCategory ||
      updatedProfile.gender ||
      (updatedProfile.supportNeeds && updatedProfile.supportNeeds.length > 0));

  let matchedSchemesPreview: any[] | undefined;
  let followUpPromptHint = '';

  if (hasProfileCues) {
    const evals = evaluateAllSchemes(updatedProfile, allLiveSchemes, langCode);
    const eligibleOrPending = evals
      .filter((e) => e.evaluation.status === 'LIKELY_ELIGIBLE' || e.evaluation.status === 'MORE_INFO_REQUIRED')
      .slice(0, 4);

    if (eligibleOrPending.length > 0) {
      matchedSchemesPreview = eligibleOrPending.map(({ scheme, evaluation: ev }) => {
        const ls = getLocalizedScheme(scheme, langCode);
        return {
          schemeId: scheme.id,
          name: ls.name,
          status: ev.status,
          matchScore: ev.matchScore,
          benefitSummary: ls.benefitSummary,
          reasonSummary: ev.reasonSummary,
          officialApplicationUrl: scheme.officialApplicationUrl
        };
      });
    }

    const nextQ = getFastNextQuestion(updatedProfile, langCode);
    if (nextQ.missingField) {
      followUpPromptHint = nextQ.question;
    }
  }

  const classification = classifyMessage(cleanMessage, Boolean(activeScheme) || Boolean(hasProfileCues), langCode);

  if (!classification.isRelevant) {
    if (classification.category === 'privacy_violation' || classification.category === 'unrelated') {
      return res.json({
        reply: classification.redirectionMessage,
        suggestedFollowUps: generateSuggestedFollowUps(activeScheme, evaluation, langCode),
        category: classification.category,
        isRedirected: true
      });
    }
    if (classification.category === 'ambiguous') {
      return res.json({
        reply: classification.clarificationQuestion,
        suggestedFollowUps: generateSuggestedFollowUps(activeScheme, evaluation, langCode),
        category: 'ambiguous',
        isClarification: true
      });
    }
  }

  const localizedScheme = activeScheme ? getLocalizedScheme(activeScheme, langCode) : undefined;

  if (!ai) {
    let fallbackReply = '';

    if (localizedScheme && activeScheme) {
      const msgLower = cleanMessage.toLowerCase();
      if (/document|दस्तावेज़|कागदपत्र|নথি|ஆவண|పత్ర|દસ્તાવેજ|ದಾಖಲೆ|ਦਸਤਾਵੇਜ਼|രേഖ/.test(msgLower)) {
        const header = loc.chatFallbackDocsHeader.replace('{name}', localizedScheme.name);
        const footer = loc.chatFallbackApplyPortal.replace('{url}', localizedScheme.officialApplicationUrl);
        fallbackReply = `${header}\n${localizedScheme.requiredDocuments.map((d) => `• ${d}`).join('\n')}\n\n${footer}`;
      } else if (/apply|आवेदन|अर्ज|আবেদন|விண்ணப்ப|దరఖాస్తు|અરજી|ಅರ್ಜಿ|ਅਪਲਾਈ|അപേക്ഷ|portal/.test(msgLower)) {
        const header = loc.chatFallbackProcedureHeader.replace('{name}', localizedScheme.name);
        const footer = loc.chatFallbackOfficialPortalLabel.replace('{url}', localizedScheme.officialApplicationUrl);
        fallbackReply = `${header}\n${localizedScheme.applicationProcedure.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\n${footer}`;
      } else if (evaluation && /eligible|पात्र|যোগ্য|தகுதி|అర్హ|પાત્ર|ಅರ್ಹ|ਯੋਗ|യോഗ്യ|why/.test(msgLower)) {
        const localizedStatus = getLocalizedEligibilityStatusLabel(evaluation.status, langCode);
        const statusLine = loc.chatFallbackEvalStatus.replace('{status}', localizedStatus);
        const unverifiedPart =
          evaluation.missingFields.length > 0
            ? `\n\n${loc.chatFallbackUnverifiedInfo} ${evaluation.missingFields.join(', ')}`
            : '';
        fallbackReply = `${statusLine}\n\n${loc.chatFallbackVerifiedCriteria}\n${evaluation.matchedRules
          .map((r: string) => `✓ ${r}`)
          .join('\n')}${unverifiedPart}\n\n${loc.chatFallbackEvalNote}`;
      } else {
        const benefits = loc.chatFallbackBenefitsLabel.replace('{benefit}', localizedScheme.benefitSummary);
        const portal = loc.chatFallbackOfficialPortalLabel.replace('{url}', localizedScheme.officialApplicationUrl);
        fallbackReply = `**${localizedScheme.name}** (${localizedScheme.ministryOrDept}):\n${localizedScheme.detailedDescription}\n\n${benefits}\n\n${portal}`;
      }
    } else if (matchedSchemesPreview && matchedSchemesPreview.length > 0) {
      const lines = matchedSchemesPreview.map(
        (m, idx) => `${idx + 1}. **${m.name}** (${getLocalizedEligibilityStatusLabel(m.status, langCode)} — ${m.matchScore}%)\n   ${m.benefitSummary}`
      );
      fallbackReply = `${lines.join('\n\n')}${followUpPromptHint ? `\n\n${followUpPromptHint}` : ''}`;
    } else {
      fallbackReply = loc.chatFallbackWelcome;
    }

    return res.json({
      reply: fallbackReply,
      suggestedFollowUps: generateSuggestedFollowUps(activeScheme, evaluation, langCode),
      activeScheme: localizedScheme ? { id: localizedScheme.id, name: localizedScheme.name } : null,
      extractedProfile: hasProfileCues ? updatedProfile : undefined,
      matchedSchemesPreview
    });
  }

  try {
    const promptData = buildAssistantPrompt({
      message: cleanMessage,
      history: Array.isArray(history) ? history.slice(-6) : [],
      activeScheme,
      evaluation,
      userProfile: updatedProfile,
      language: langCode,
      allSchemes: allLiveSchemes
    });

    const deterministicContextAddon =
      matchedSchemesPreview && matchedSchemesPreview.length > 0
        ? `\n\nDETERMINISTIC RULE ENGINE MATCHES FOR THIS CITIZEN:\n${matchedSchemesPreview
            .map((m) => `- ${m.name} [${m.status}, ${m.matchScore}%]: ${m.reasonSummary} (Portal: ${m.officialApplicationUrl})`)
            .join('\n')}${followUpPromptHint ? `\nSuggested missing-info follow-up question: ${followUpPromptHint}` : ''}`
        : '';

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      system_instruction: promptData.systemInstruction,
      input: `${promptData.contents}${deterministicContextAddon}`,
      store: false,
      generation_config: { thinking_level: 'low' }
    });

    const replyText = interaction.output_text || loc.chatFallbackError;

    res.json({
      reply: replyText,
      suggestedFollowUps: generateSuggestedFollowUps(activeScheme, evaluation, langCode),
      activeScheme: localizedScheme ? { id: localizedScheme.id, name: localizedScheme.name } : null,
      extractedProfile: hasProfileCues ? updatedProfile : undefined,
      matchedSchemesPreview
    });
  } catch (err: any) {
    safeLogError('Chatbot error', err);
    res.status(500).json({
      error: 'Chat service temporarily unavailable',
      reply: loc.chatFallbackError
    });
  }
});

// Cached Short Scheme Explainer Voice Narration Endpoint
app.post('/api/ai/scheme-tts', async (req, res) => {
  const { text = '', language = 'hi', cacheKey } = req.body || {};
  const cleanText = typeof text === 'string' ? text.trim().slice(0, 480) : '';
  const langCode = (language as LanguageCode) || 'hi';

  if (!cleanText) {
    return res.status(400).json({ error: 'Narration text required' });
  }

  const key = typeof cacheKey === 'string' && cacheKey ? `${langCode}:${cacheKey}` : `${langCode}:${cleanText.slice(0, 120)}`;
  const cached = ttsAudioCache.get(key);
  if (cached) {
    return res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
  }

  if (!ttsAi) {
    return res.json({ fallbackToBrowserSpeech: true });
  }

  try {
    const langName = LANGUAGE_FULL_NAMES[langCode] || LANGUAGE_FULL_NAMES.hi;
    const timeoutPromise = new Promise<{ isTimeout: true }>((resolve) =>
      setTimeout(() => resolve({ isTimeout: true }), 6500)
    );

    const ttsPromise = ttsAi.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: cleanText,
              speechMetadata: {
                style: `Warm, clear, simple Indian civic helper explaining in ${langName}`
              }
            }
          ]
        }
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' }
          }
        }
      }
    });

    const raceResult = await Promise.race([ttsPromise, timeoutPromise]);
    if ('isTimeout' in raceResult) {
      return res.json({ fallbackToBrowserSpeech: true });
    }

    const base64Audio = raceResult.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      return res.json({ fallbackToBrowserSpeech: true });
    }

    if (ttsAudioCache.size >= MAX_TTS_CACHE) {
      const oldestKey = ttsAudioCache.keys().next().value;
      if (oldestKey) ttsAudioCache.delete(oldestKey);
    }
    ttsAudioCache.set(key, base64Audio);

    return res.json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
  } catch (err: any) {
    safeLogError('TTS synthesis fallback triggered', err);
    return res.json({ fallbackToBrowserSpeech: true });
  }
});

// === AUTOMATED SCHEME VERIFICATION & MONITORING API ROUTES ===

// Public transparency dashboard read endpoint
app.get('/api/verification/dashboard', (_req, res) => {
  res.json(verificationEngine.getDashboardPayload());
});

// Admin authentication endpoints (rate-limited + cryptographic scrypt passcode + Firebase Admin JWT support)
app.get('/api/admin/auth/status', (_req, res) => {
  res.json(getAdminAuthStatus());
});

app.post('/api/admin/auth/claim', (req, res) => {
  const clientIp = req.ip || 'unknown';
  const rateCheck = checkAdminAuthRateLimit(clientIp);
  if (!rateCheck.allowed) {
    return res.status(429).json({
      error: `Too many authentication attempts. Try again in ${rateCheck.retryAfterSec}s.`
    });
  }

  const { passcode } = req.body || {};
  if (typeof passcode !== 'string') {
    return res.status(400).json({ error: 'Valid passcode string required.' });
  }
  const result = claimInitialAdminPasscode(passcode);
  recordAdminAuthResult(clientIp, result.ok);
  if (!result.ok) {
    return res.status(400).json({ error: result.error });
  }
  res.json({ token: result.token });
});

app.post('/api/admin/auth/login', (req, res) => {
  const clientIp = req.ip || 'unknown';
  const rateCheck = checkAdminAuthRateLimit(clientIp);
  if (!rateCheck.allowed) {
    return res.status(429).json({
      error: `Too many failed attempts. Locked for ${rateCheck.retryAfterSec}s.`
    });
  }

  const { passcode } = req.body || {};
  if (typeof passcode !== 'string') {
    return res.status(400).json({ error: 'Valid passcode string required.' });
  }
  const result = loginWithAdminPasscode(passcode);
  recordAdminAuthResult(clientIp, result.ok);
  if (!result.ok) {
    return res.status(401).json({ error: result.error });
  }
  res.json({ token: result.token });
});

// Protected: Run manual or scheduled verification batch
app.post('/api/verification/run', requireAdmin, async (req, res) => {
  try {
    const { scheduleTier = 'manual', schemeId } = req.body || {};
    const allowedTiers = new Set(['daily', 'weekly', 'monthly', 'manual']);
    if (!allowedTiers.has(scheduleTier)) {
      return res.status(400).json({ error: 'Invalid scheduleTier.' });
    }
    if (schemeId !== undefined && (typeof schemeId !== 'string' || !/^[a-zA-Z0-9_-]{1,128}$/.test(schemeId))) {
      return res.status(400).json({ error: 'Invalid schemeId format.' });
    }
    const summary = await verificationEngine.runVerification({
      scheduleTier,
      schemeId
    });
    res.json({
      summary,
      dashboard: verificationEngine.getDashboardPayload()
    });
  } catch (err: any) {
    safeLogError('Verification run error', err);
    res.status(500).json({ error: 'Verification run failed.' });
  }
});

// Protected: Approve, reject, or confirm discontinuation on a pending change
app.post('/api/verification/review', requireAdmin, (req, res) => {
  const { changeId, decision, notes } = req.body || {};
  if (
    typeof changeId !== 'string' ||
    changeId.length === 0 ||
    changeId.length > 160 ||
    !['approve', 'reject', 'mark_discontinued'].includes(decision)
  ) {
    return res.status(400).json({ error: 'Valid changeId and decision required.' });
  }
  const cleanNotes = typeof notes === 'string' ? notes.slice(0, 500) : undefined;
  const reviewedBy = String((req as any).adminSubject || 'admin');
  const result = verificationEngine.reviewPendingChange({
    changeId,
    decision,
    reviewedBy,
    notes: cleanNotes
  });
  if (!result.ok) {
    return res.status(404).json({ error: result.message });
  }
  res.json({
    ...result,
    dashboard: verificationEngine.getDashboardPayload()
  });
});

// Protected: Update configurable schedule toggles
app.post('/api/verification/schedule', requireAdmin, (req, res) => {
  const { dailyEnabled, weeklyEnabled, monthlyEnabled, staleThresholdDays } = req.body || {};
  const updated = verificationEngine.updateScheduleConfig({
    ...(typeof dailyEnabled === 'boolean' ? { dailyEnabled } : {}),
    ...(typeof weeklyEnabled === 'boolean' ? { weeklyEnabled } : {}),
    ...(typeof monthlyEnabled === 'boolean' ? { monthlyEnabled } : {}),
    ...(typeof staleThresholdDays === 'number' && staleThresholdDays >= 7 && staleThresholdDays <= 180
      ? { staleThresholdDays }
      : {})
  });
  res.json({ scheduleConfig: updated, dashboard: verificationEngine.getDashboardPayload() });
});

// Protected: Dedicated data.gov.in API connectivity test (does NOT import commodity test records into schemes)
app.post('/api/connectors/datagov/test', requireAdmin, async (req, res) => {
  try {
    const { resourceId, limit } = req.body || {};
    if (resourceId !== undefined && (typeof resourceId !== 'string' || !/^[a-zA-Z0-9_-]{8,80}$/.test(resourceId))) {
      return res.status(400).json({ error: 'Invalid resourceId format.' });
    }
    const safeLimit =
      typeof limit === 'number' && Number.isFinite(limit) ? Math.max(1, Math.min(25, Math.floor(limit))) : 5;
    const result = await dataGovInConnector.testConnectivity(resourceId, safeLimit);
    res.status(result.ok || result.status === 'awaiting_authorization' ? 200 : 502).json(result);
  } catch (err: any) {
    safeLogError('data.gov.in connectivity test error', err);
    res.status(500).json({ error: 'data.gov.in connectivity test failed.' });
  }
});

// Protected: Run modular connector sync or import permitted official CSV/XML/JSON dataset
app.post('/api/connectors/sync', requireAdmin, async (req, res) => {
  try {
    const { connectorId, rawPayload, format, resourceId, resourceIds, limit, offset, maxPages } = req.body || {};
    const allowedConnectors = new Set([
      'myscheme-api',
      'data-gov-in',
      'api-setu',
      'official-dataset-feed',
      'official_dataset'
    ]);
    if (typeof connectorId !== 'string' || !allowedConnectors.has(connectorId)) {
      return res.status(400).json({ error: 'Valid allowlisted connectorId is required.' });
    }
    if (format !== undefined && !['csv', 'xml', 'json'].includes(format)) {
      return res.status(400).json({ error: 'Format must be csv, xml, or json.' });
    }
    if (rawPayload !== undefined && (typeof rawPayload !== 'string' || rawPayload.length > 512000)) {
      return res.status(400).json({ error: 'Dataset payload must be under 512KB.' });
    }
    if (resourceId !== undefined && (typeof resourceId !== 'string' || !/^[a-zA-Z0-9_-]{8,80}$/.test(resourceId))) {
      return res.status(400).json({ error: 'Invalid resourceId format.' });
    }
    let cleanResourceIds: string[] | undefined;
    if (resourceIds !== undefined) {
      if (
        !Array.isArray(resourceIds) ||
        resourceIds.length > 10 ||
        resourceIds.some((id) => typeof id !== 'string' || !/^[a-zA-Z0-9_-]{8,80}$/.test(id))
      ) {
        return res.status(400).json({ error: 'resourceIds must be an array of up to 10 valid Resource IDs.' });
      }
      cleanResourceIds = resourceIds;
    }

    const safeLimit =
      typeof limit === 'number' && Number.isFinite(limit) ? Math.max(1, Math.min(50, Math.floor(limit))) : undefined;
    const safeOffset =
      typeof offset === 'number' && Number.isFinite(offset) ? Math.max(0, Math.floor(offset)) : undefined;
    const safeMaxPages =
      typeof maxPages === 'number' && Number.isFinite(maxPages) ? Math.max(1, Math.min(10, Math.floor(maxPages))) : undefined;

    const normalizedConnectorId =
      connectorId === 'official_dataset' ? 'official-dataset-feed' : connectorId;
    const result = await verificationEngine.syncWithConnector(normalizedConnectorId, {
      rawPayload,
      format,
      resourceId,
      resourceIds: cleanResourceIds,
      limit: safeLimit,
      offset: safeOffset,
      maxPages: safeMaxPages
    });
    res.json({
      ...result,
      dashboard: verificationEngine.getDashboardPayload()
    });
  } catch (err: any) {
    safeLogError('Connector sync error', err);
    res.status(500).json({ error: 'Connector synchronization failed.' });
  }
});

// === AUTOMATED GOVERNMENT DATASET DISCOVERY API ROUTES ===

// Public transparency endpoint for discovered datasets, access statuses & coverage
app.get('/api/discovery/dashboard', (_req, res) => {
  res.json(datasetDiscoveryEngine.getDashboardPayload());
});

// Protected: Execute live automated dataset discovery across data.gov.in & official portals
app.post('/api/discovery/run', requireAdmin, async (req, res) => {
  try {
    const { scheduleTier = 'manual', forceRefresh = true } = req.body || {};
    const allowedTiers = new Set(['daily', 'weekly', 'monthly', 'manual']);
    if (!allowedTiers.has(scheduleTier)) {
      return res.status(400).json({ error: 'Invalid scheduleTier.' });
    }
    const summary = await datasetDiscoveryEngine.runDiscovery({
      scheduleTier,
      forceRefresh: Boolean(forceRefresh)
    });
    res.json({
      summary,
      discovery: datasetDiscoveryEngine.getDashboardPayload(),
      verificationDashboard: verificationEngine.getDashboardPayload()
    });
  } catch (err: any) {
    safeLogError('Dataset discovery run error', err);
    res.status(500).json({ error: 'Dataset discovery run failed.' });
  }
});

// Protected: Approve, reject, or re-test/sync an individual discovered dataset
app.post('/api/discovery/decision', requireAdmin, async (req, res) => {
  try {
    const { datasetId, decision, notes } = req.body || {};
    if (
      typeof datasetId !== 'string' ||
      !/^[a-zA-Z0-9_-]{3,160}$/.test(datasetId) ||
      !['approve', 'reject', 'sync_now'].includes(decision)
    ) {
      return res.status(400).json({ error: 'Valid datasetId and decision required.' });
    }
    const cleanNotes = typeof notes === 'string' ? notes.slice(0, 500) : undefined;
    const reviewedBy = String((req as any).adminSubject || 'admin');
    const result = await datasetDiscoveryEngine.reviewDatasetIntegration({
      datasetId,
      decision,
      reviewedBy,
      notes: cleanNotes
    });
    if (!result.ok) {
      return res.status(404).json({ error: result.message });
    }
    res.json({
      ...result,
      discovery: datasetDiscoveryEngine.getDashboardPayload()
    });
  } catch (err: any) {
    safeLogError('Dataset discovery decision error', err);
    res.status(500).json({ error: 'Unable to update dataset integration decision.' });
  }
});

// Optional background daily freshness check on long-running Node processes
if (process.env.ENABLE_IN_PROCESS_SCHEDULER === 'true') {
  setInterval(() => {
    const dash = verificationEngine.getDashboardPayload();
    if (dash.scheduleConfig.dailyEnabled) {
      void verificationEngine.runVerification({ scheduleTier: 'daily' });
      void datasetDiscoveryEngine.runDiscovery({ scheduleTier: 'daily', forceRefresh: false });
    }
  }, 24 * 60 * 60 * 1000);
}

// Mount Vite or serve static production build
async function setupServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ADHIKAAR SAATHI server running on port ${PORT} (Mode: ${isProd ? 'production' : 'development'})`);
    void verificationEngine
      .syncFullRegistryToSupabase()
      .catch((err) => safeLogError('Startup Supabase registry sync', err));
    if (process.env.DATA_GOV_IN_API_KEY) {
      void verificationEngine
        .syncWithConnector('data-gov-in')
        .catch((err) => safeLogError('Startup data.gov.in connector check', err));
      void datasetDiscoveryEngine
        .runDiscovery({ scheduleTier: 'daily', forceRefresh: true })
        .catch((err) => safeLogError('Startup dataset discovery run', err));
    }
  });
}

setupServer();
