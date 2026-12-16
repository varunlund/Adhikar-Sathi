import {
  CitizenProfile,
  GovernmentScheme,
  EligibilityEvaluation,
  EligibilityStatus,
  RuleCheckResult,
  SchemeRuleConfig,
  LanguageCode
} from '../types';
import { em } from '../i18n/engineMessages';
import {
  getLocalizedState,
  getLocalizedGender,
  getLocalizedCategory,
  getLocalizedOccupation,
  getLocalizedEducation,
  getLocalizedRationCard
} from '../i18n/enums';

/**
 * ADHIKAAR SAATHI Deterministic Rule-Based Eligibility Engine
 *
 * Scoring and Ranking Formula:
 * ----------------------------
 * The engine does NOT use probabilistic AI or guessing to determine eligibility.
 * All eligibility checks are evaluated deterministically against structured scheme rules.
 *
 * Status Gates:
 * 1. LIKELY_ELIGIBLE:
 *    Every mandatory criterion is evaluated and definitively satisfied.
 *    Missing mandatory criteria = 0.
 *    Disqualifications = 0.
 * 2. MORE_INFO_REQUIRED:
 *    No mandatory criterion has failed, but one or more mandatory criteria are UNKNOWN
 *    (missing from the user's profile). Missing info is NEVER counted as a match,
 *    and NEVER treated as a negative disqualification.
 * 3. DOES_NOT_MATCH:
 *    At least one mandatory criterion has definitively failed and no alternative pathway applies.
 *
 * Ranking Priorities (Descending Order of Relevance):
 * Priority 1: Status Tier
 *             - LIKELY_ELIGIBLE: Base 10,000 points
 *             - MORE_INFO_REQUIRED: Base 5,000 points
 *             - DOES_NOT_MATCH: Base 0 points (hidden by default)
 * Priority 2: Stated Support Needs Match
 *             - Scheme category or tags align directly with user's selected support needs: +800 points
 * Priority 3: Criteria Fulfillment Ratio
 *             - (satisfiedMandatoryCount / totalMandatoryCount) * 1,000 points
 * Priority 4: Minimizing Unresolved Conditions
 *             - -(unverifiedMandatoryCount * 150 points)
 * Priority 5: Deterministic Tie-breaking
 *             - Stable string hash / ID comparison so rank never fluctuates between page reloads.
 */

interface PathwayEvaluation {
  pathwayName?: string;
  isDisqualified: boolean;
  hasMissingRequiredInfo: boolean;
  satisfiedMandatoryCount: number;
  totalMandatoryCount: number;
  unverifiedMandatoryCount: number;
  failedMandatoryCount: number;
  detailedChecks: RuleCheckResult[];
  matchedRules: string[];
  unmatchedRules: string[];
  missingFields: string[];
  unverifiedRules: string[];
}

function resolvePathwayName(rawName: string | undefined, idx: number, language: LanguageCode): string {
  if (!rawName) {
    return idx === 0
      ? em(language, 'standardPathway')
      : em(language, 'alternativePathway', { num: idx });
  }
  if (rawName.includes('Ayushman Vaya Vandana')) {
    return em(language, 'ayushmanSeniorPathway');
  }
  if (rawName.includes('Priority Household')) {
    return em(language, 'ayushmanBplPathway');
  }
  return idx === 0 ? em(language, 'standardPathway') : rawName;
}

/**
 * Evaluates a single rule configuration pathway against citizen profile.
 */
function evaluateSinglePathway(
  profile: CitizenProfile,
  rules: SchemeRuleConfig,
  language: LanguageCode,
  pathwayLabel?: string
): PathwayEvaluation {
  const detailedChecks: RuleCheckResult[] = [];
  const matchedRules: string[] = [];
  const unmatchedRules: string[] = [];
  const missingFields: string[] = [];
  const unverifiedRules: string[] = [];

  let isDisqualified = false;
  let hasMissingRequiredInfo = false;
  let satisfiedMandatoryCount = 0;
  let totalMandatoryCount = 0;
  let unverifiedMandatoryCount = 0;
  let failedMandatoryCount = 0;

  const yrsUnit = em(language, 'yrsUnit');
  const yearsUnit = em(language, 'yearsUnit');
  const notProvided = em(language, 'notProvided');

  // 1. Age Rule Evaluation
  if (rules.minAge !== undefined || rules.maxAge !== undefined) {
    totalMandatoryCount++;
    const min = rules.minAge ?? 0;
    const max = rules.maxAge ?? 120;
    const reqText = em(language, 'ageReqDesc', { min, max });

    if (profile.age === undefined || profile.age === null) {
      hasMissingRequiredInfo = true;
      unverifiedMandatoryCount++;
      missingFields.push(em(language, 'fieldAge'));
      unverifiedRules.push(em(language, 'ageUnverified', { min, max }));
      detailedChecks.push({
        ruleName: em(language, 'ruleAge'),
        description: reqText,
        satisfied: false,
        isMissingInfo: true,
        userValueDescription: notProvided,
        requiredValueDescription: `${min} - ${max} ${yearsUnit}`
      });
    } else {
      const isAgeValid = profile.age >= min && profile.age <= max;
      if (isAgeValid) {
        satisfiedMandatoryCount++;
        matchedRules.push(em(language, 'ageMatched', { age: profile.age, min, max }));
      } else {
        isDisqualified = true;
        failedMandatoryCount++;
        unmatchedRules.push(em(language, 'ageUnmatched', { age: profile.age, min, max }));
      }
      detailedChecks.push({
        ruleName: em(language, 'ruleAge'),
        description: reqText,
        satisfied: isAgeValid,
        isMissingInfo: false,
        userValueDescription: `${profile.age} ${yearsUnit}`,
        requiredValueDescription: `${min} - ${max} ${yearsUnit}`,
        failureReason: !isAgeValid ? em(language, 'ageFailReason', { age: profile.age, min, max }) : undefined
      });
    }
  }

  // 2. Gender Rule Evaluation
  if (rules.allowedGenders && rules.allowedGenders.length > 0 && !rules.allowedGenders.includes('all')) {
    totalMandatoryCount++;
    const allowedLocalized = rules.allowedGenders.map(g => getLocalizedGender(g, language));
    const orSep = ` ${em(language, 'orWord')} `;
    const allowedStr = allowedLocalized.join(', ');
    const reqText = em(language, 'genderReqDesc', { allowed: allowedLocalized.join(orSep) });

    if (!profile.gender || profile.gender === 'all') {
      hasMissingRequiredInfo = true;
      unverifiedMandatoryCount++;
      missingFields.push(em(language, 'fieldGender'));
      unverifiedRules.push(em(language, 'genderUnverified', { allowed: allowedStr }));
      detailedChecks.push({
        ruleName: em(language, 'ruleGender'),
        description: reqText,
        satisfied: false,
        isMissingInfo: true,
        userValueDescription: notProvided,
        requiredValueDescription: allowedStr
      });
    } else {
      const isGenderValid = rules.allowedGenders.includes(profile.gender);
      const userGenderLoc = getLocalizedGender(profile.gender, language);
      if (isGenderValid) {
        satisfiedMandatoryCount++;
        matchedRules.push(em(language, 'genderMatched', { gender: userGenderLoc }));
      } else {
        isDisqualified = true;
        failedMandatoryCount++;
        unmatchedRules.push(em(language, 'genderUnmatched', { allowed: allowedStr, gender: userGenderLoc }));
      }
      detailedChecks.push({
        ruleName: em(language, 'ruleGender'),
        description: reqText,
        satisfied: isGenderValid,
        isMissingInfo: false,
        userValueDescription: userGenderLoc,
        requiredValueDescription: allowedStr,
        failureReason: !isGenderValid ? em(language, 'genderFailReason', { allowed: allowedStr }) : undefined
      });
    }
  }

  // 3. State / Domicile Rule Evaluation
  if (rules.allowedStates && rules.allowedStates.length > 0 && !rules.allowedStates.includes('All India')) {
    totalMandatoryCount++;
    const allowedStatesLoc = rules.allowedStates.map(s => getLocalizedState(s, language)).join(', ');
    const reqText = em(language, 'stateReqDesc', { allowed: allowedStatesLoc });

    if (!profile.state) {
      hasMissingRequiredInfo = true;
      unverifiedMandatoryCount++;
      missingFields.push(em(language, 'fieldState'));
      unverifiedRules.push(em(language, 'stateUnverified', { allowed: allowedStatesLoc }));
      detailedChecks.push({
        ruleName: em(language, 'ruleState'),
        description: reqText,
        satisfied: false,
        isMissingInfo: true,
        userValueDescription: notProvided,
        requiredValueDescription: allowedStatesLoc
      });
    } else {
      const normUser = profile.state.trim().toLowerCase();
      const isStateValid = rules.allowedStates.some(s => s.trim().toLowerCase() === normUser);
      const userStateLoc = getLocalizedState(profile.state, language);
      if (isStateValid) {
        satisfiedMandatoryCount++;
        matchedRules.push(em(language, 'stateMatched', { state: userStateLoc, allowed: allowedStatesLoc }));
      } else {
        isDisqualified = true;
        failedMandatoryCount++;
        unmatchedRules.push(em(language, 'stateUnmatched', { allowed: allowedStatesLoc, state: userStateLoc }));
      }
      detailedChecks.push({
        ruleName: em(language, 'ruleState'),
        description: reqText,
        satisfied: isStateValid,
        isMissingInfo: false,
        userValueDescription: userStateLoc,
        requiredValueDescription: allowedStatesLoc,
        failureReason: !isStateValid ? em(language, 'stateFailReason', { state: userStateLoc, allowed: allowedStatesLoc }) : undefined
      });
    }
  }

  // 4. Annual Family Income Ceiling
  if (rules.maxFamilyIncome !== undefined) {
    totalMandatoryCount++;
    const maxInc = rules.maxFamilyIncome;
    const formattedMax = `₹${(maxInc / 100000).toFixed(1)} ${em(language, 'lakhsUnit')} (₹${maxInc.toLocaleString('en-IN')}) ${em(language, 'perYear')}`;
    const maxLimitShort = `₹${maxInc.toLocaleString('en-IN')}`;
    const reqText = em(language, 'incomeReqDesc', { maxFormatted: formattedMax });

    if (profile.annualFamilyIncome === undefined || profile.annualFamilyIncome === null) {
      hasMissingRequiredInfo = true;
      unverifiedMandatoryCount++;
      missingFields.push(em(language, 'fieldIncome'));
      unverifiedRules.push(em(language, 'incomeUnverified', { maxFormatted: formattedMax }));
      detailedChecks.push({
        ruleName: em(language, 'ruleIncome'),
        description: reqText,
        satisfied: false,
        isMissingInfo: true,
        userValueDescription: notProvided,
        requiredValueDescription: `${em(language, 'upToPrefix')} ${maxLimitShort}`
      });
    } else {
      const isIncomeValid = profile.annualFamilyIncome <= maxInc;
      const userIncStr = `₹${profile.annualFamilyIncome.toLocaleString('en-IN')}`;
      if (isIncomeValid) {
        satisfiedMandatoryCount++;
        matchedRules.push(em(language, 'incomeMatched', { income: userIncStr, maxLimit: maxLimitShort }));
      } else {
        isDisqualified = true;
        failedMandatoryCount++;
        unmatchedRules.push(em(language, 'incomeUnmatched', { income: userIncStr, maxLimit: maxLimitShort }));
      }
      detailedChecks.push({
        ruleName: em(language, 'ruleIncome'),
        description: reqText,
        satisfied: isIncomeValid,
        isMissingInfo: false,
        userValueDescription: userIncStr,
        requiredValueDescription: `${em(language, 'upToPrefix')} ${maxLimitShort}`,
        failureReason: !isIncomeValid ? em(language, 'incomeFailReason', { income: userIncStr, maxLimit: maxLimitShort }) : undefined
      });
    }
  }

  // 5. Social Category / Caste Rule Evaluation
  if (rules.allowedCategories && rules.allowedCategories.length > 0 && !rules.allowedCategories.includes('All')) {
    totalMandatoryCount++;
    const allowedCatsLoc = rules.allowedCategories.map(c => getLocalizedCategory(c, language)).join(', ');
    const reqText = em(language, 'catReqDesc', { allowed: allowedCatsLoc });

    if (!profile.casteCategory || profile.casteCategory === 'All') {
      hasMissingRequiredInfo = true;
      unverifiedMandatoryCount++;
      missingFields.push(em(language, 'fieldCategory'));
      unverifiedRules.push(em(language, 'catUnverified', { allowed: allowedCatsLoc }));
      detailedChecks.push({
        ruleName: em(language, 'ruleCategory'),
        description: reqText,
        satisfied: false,
        isMissingInfo: true,
        userValueDescription: notProvided,
        requiredValueDescription: allowedCatsLoc
      });
    } else {
      const isCatValid = rules.allowedCategories.includes(profile.casteCategory);
      const userCatLoc = getLocalizedCategory(profile.casteCategory, language);
      if (isCatValid) {
        satisfiedMandatoryCount++;
        matchedRules.push(em(language, 'catMatched', { cat: userCatLoc }));
      } else {
        isDisqualified = true;
        failedMandatoryCount++;
        unmatchedRules.push(em(language, 'catUnmatched', { allowed: allowedCatsLoc, cat: userCatLoc }));
      }
      detailedChecks.push({
        ruleName: em(language, 'ruleCategory'),
        description: reqText,
        satisfied: isCatValid,
        isMissingInfo: false,
        userValueDescription: userCatLoc,
        requiredValueDescription: allowedCatsLoc,
        failureReason: !isCatValid ? em(language, 'catFailReason', { allowed: allowedCatsLoc, cat: userCatLoc }) : undefined
      });
    }
  }

  // 6. Student / Education Enrollment Rule Evaluation
  if (rules.studentRequired) {
    totalMandatoryCount++;
    const reqText = em(language, 'studentReqDesc');

    if (profile.isStudent === undefined && profile.occupation === undefined) {
      hasMissingRequiredInfo = true;
      unverifiedMandatoryCount++;
      missingFields.push(em(language, 'fieldStudent'));
      unverifiedRules.push(em(language, 'studentUnverified'));
      detailedChecks.push({
        ruleName: em(language, 'ruleStudent'),
        description: reqText,
        satisfied: false,
        isMissingInfo: true,
        userValueDescription: notProvided,
        requiredValueDescription: em(language, 'studentRequiredVal')
      });
    } else {
      const isStudent = profile.isStudent === true || profile.occupation === 'student';
      if (isStudent) {
        satisfiedMandatoryCount++;
        matchedRules.push(em(language, 'studentMatched'));
      } else {
        isDisqualified = true;
        failedMandatoryCount++;
        unmatchedRules.push(em(language, 'studentUnmatched'));
      }
      detailedChecks.push({
        ruleName: em(language, 'ruleStudent'),
        description: reqText,
        satisfied: isStudent,
        isMissingInfo: false,
        userValueDescription: isStudent ? em(language, 'studentActiveVal') : em(language, 'studentNotVal'),
        requiredValueDescription: em(language, 'studentRequiredVal'),
        failureReason: !isStudent ? em(language, 'studentFailReason') : undefined
      });
    }
  }

  // 7. Occupation Rule Evaluation
  if (rules.allowedOccupations && rules.allowedOccupations.length > 0 && !rules.allowedOccupations.includes('any')) {
    totalMandatoryCount++;
    const allowedOccLoc = rules.allowedOccupations.map(o => getLocalizedOccupation(o, language)).join(', ');
    const reqText = em(language, 'occReqDesc', { allowed: allowedOccLoc });

    if (!profile.occupation || profile.occupation === 'any') {
      hasMissingRequiredInfo = true;
      unverifiedMandatoryCount++;
      missingFields.push(em(language, 'fieldOccupation'));
      unverifiedRules.push(em(language, 'occUnverified', { allowed: allowedOccLoc }));
      detailedChecks.push({
        ruleName: em(language, 'ruleOccupation'),
        description: reqText,
        satisfied: false,
        isMissingInfo: true,
        userValueDescription: notProvided,
        requiredValueDescription: allowedOccLoc
      });
    } else {
      const isOccValid = rules.allowedOccupations.includes(profile.occupation);
      const userOccLoc = getLocalizedOccupation(profile.occupation, language);
      if (isOccValid) {
        satisfiedMandatoryCount++;
        matchedRules.push(em(language, 'occMatched', { occ: userOccLoc }));
      } else {
        isDisqualified = true;
        failedMandatoryCount++;
        unmatchedRules.push(em(language, 'occUnmatched', { allowed: allowedOccLoc, occ: userOccLoc }));
      }
      detailedChecks.push({
        ruleName: em(language, 'ruleOccupation'),
        description: reqText,
        satisfied: isOccValid,
        isMissingInfo: false,
        userValueDescription: userOccLoc,
        requiredValueDescription: allowedOccLoc,
        failureReason: !isOccValid ? em(language, 'occFailReason', { allowed: allowedOccLoc, occ: userOccLoc }) : undefined
      });
    }
  }

  // 8. Education Level Rule Evaluation
  if (rules.allowedEducationLevels && rules.allowedEducationLevels.length > 0 && !rules.allowedEducationLevels.includes('any')) {
    totalMandatoryCount++;
    const allowedEduLoc = rules.allowedEducationLevels.map(e => getLocalizedEducation(e, language)).join(', ');
    const reqText = em(language, 'eduReqDesc', { allowed: allowedEduLoc });

    if (!profile.educationLevel || profile.educationLevel === 'any') {
      hasMissingRequiredInfo = true;
      unverifiedMandatoryCount++;
      missingFields.push(em(language, 'fieldEducation'));
      unverifiedRules.push(em(language, 'eduUnverified', { allowed: allowedEduLoc }));
      detailedChecks.push({
        ruleName: em(language, 'ruleEducation'),
        description: reqText,
        satisfied: false,
        isMissingInfo: true,
        userValueDescription: notProvided,
        requiredValueDescription: allowedEduLoc
      });
    } else {
      const isEduValid = rules.allowedEducationLevels.includes(profile.educationLevel);
      const userEduLoc = getLocalizedEducation(profile.educationLevel, language);
      if (isEduValid) {
        satisfiedMandatoryCount++;
        matchedRules.push(em(language, 'eduMatched', { edu: userEduLoc }));
      } else {
        isDisqualified = true;
        failedMandatoryCount++;
        unmatchedRules.push(em(language, 'eduUnmatched', { allowed: allowedEduLoc, edu: userEduLoc }));
      }
      detailedChecks.push({
        ruleName: em(language, 'ruleEducation'),
        description: reqText,
        satisfied: isEduValid,
        isMissingInfo: false,
        userValueDescription: userEduLoc,
        requiredValueDescription: allowedEduLoc,
        failureReason: !isEduValid ? em(language, 'eduFailReason', { allowed: allowedEduLoc }) : undefined
      });
    }
  }

  // 9. Disability Status (PwD)
  if (rules.disabilityRequired) {
    totalMandatoryCount++;
    const reqText = em(language, 'pwdReqDesc');

    if (profile.hasDisability === undefined) {
      hasMissingRequiredInfo = true;
      unverifiedMandatoryCount++;
      missingFields.push(em(language, 'fieldDisability'));
      unverifiedRules.push(em(language, 'pwdUnverified'));
      detailedChecks.push({
        ruleName: em(language, 'ruleDisability'),
        description: reqText,
        satisfied: false,
        isMissingInfo: true,
        userValueDescription: notProvided,
        requiredValueDescription: em(language, 'pwdReqVal')
      });
    } else if (profile.hasDisability === true) {
      const minPct = rules.minDisabilityPercentage ?? 40;
      if (profile.disabilityPercentage !== undefined && profile.disabilityPercentage < minPct) {
        isDisqualified = true;
        failedMandatoryCount++;
        unmatchedRules.push(`Disability percentage (${profile.disabilityPercentage}%) is below the ${minPct}% requirement.`);
        detailedChecks.push({
          ruleName: em(language, 'ruleDisability'),
          description: reqText,
          satisfied: false,
          isMissingInfo: false,
          userValueDescription: `${profile.disabilityPercentage}%`,
          requiredValueDescription: `${minPct}%+ PwD`,
          failureReason: `Requires at least ${minPct}% certified disability.`
        });
      } else {
        satisfiedMandatoryCount++;
        matchedRules.push(em(language, 'pwdMatched'));
        detailedChecks.push({
          ruleName: em(language, 'ruleDisability'),
          description: reqText,
          satisfied: true,
          isMissingInfo: false,
          userValueDescription: profile.disabilityPercentage !== undefined ? `${profile.disabilityPercentage}% PwD` : em(language, 'pwdYesVal'),
          requiredValueDescription: `${minPct}%+ PwD`
        });
      }
    } else {
      isDisqualified = true;
      failedMandatoryCount++;
      unmatchedRules.push(em(language, 'pwdUnmatched'));
      detailedChecks.push({
        ruleName: em(language, 'ruleDisability'),
        description: reqText,
        satisfied: false,
        isMissingInfo: false,
        userValueDescription: em(language, 'pwdNoVal'),
        requiredValueDescription: 'PwD',
        failureReason: em(language, 'pwdFailReason')
      });
    }
  }

  // 10. Ration Card / BPL Rule Evaluation
  if (rules.hasBplOrRationCard || rules.rationCardRequired) {
    totalMandatoryCount++;
    const reqText = em(language, 'rationReqDesc');

    if (profile.hasBplOrRationCard === undefined && (!profile.rationCardType || profile.rationCardType === 'None')) {
      hasMissingRequiredInfo = true;
      unverifiedMandatoryCount++;
      missingFields.push(em(language, 'fieldRationCard'));
      unverifiedRules.push(em(language, 'rationUnverified'));
      detailedChecks.push({
        ruleName: em(language, 'ruleRation'),
        description: reqText,
        satisfied: false,
        isMissingInfo: true,
        userValueDescription: notProvided,
        requiredValueDescription: em(language, 'rationReqVal')
      });
    } else if (profile.hasBplOrRationCard === true || profile.rationCardType === 'BPL' || profile.rationCardType === 'AAY') {
      satisfiedMandatoryCount++;
      const cardLoc = profile.rationCardType ? getLocalizedRationCard(profile.rationCardType, language) : 'BPL';
      matchedRules.push(em(language, 'rationMatched', { card: cardLoc }));
      detailedChecks.push({
        ruleName: em(language, 'ruleRation'),
        description: reqText,
        satisfied: true,
        isMissingInfo: false,
        userValueDescription: cardLoc,
        requiredValueDescription: em(language, 'rationReqVal')
      });
    } else {
      isDisqualified = true;
      failedMandatoryCount++;
      unmatchedRules.push(em(language, 'rationUnmatched'));
      detailedChecks.push({
        ruleName: em(language, 'ruleRation'),
        description: reqText,
        satisfied: false,
        isMissingInfo: false,
        userValueDescription: em(language, 'rationNoVal'),
        requiredValueDescription: em(language, 'rationReqVal'),
        failureReason: em(language, 'rationFailReason')
      });
    }
  }

  // 11. Agricultural Land Holding Size
  if (rules.maxLandHoldingAcres !== undefined) {
    totalMandatoryCount++;
    const maxLand = rules.maxLandHoldingAcres;
    const reqText = em(language, 'landReqDesc', { max: maxLand });

    if (profile.landHoldingAcres === undefined || profile.landHoldingAcres === null) {
      hasMissingRequiredInfo = true;
      unverifiedMandatoryCount++;
      missingFields.push(em(language, 'fieldLand'));
      unverifiedRules.push(em(language, 'landUnverified', { max: maxLand }));
      detailedChecks.push({
        ruleName: em(language, 'ruleLand'),
        description: reqText,
        satisfied: false,
        isMissingInfo: true,
        userValueDescription: notProvided,
        requiredValueDescription: `${em(language, 'upToPrefix')} ${maxLand} ${em(language, 'acresUnit')}`
      });
    } else {
      const isLandValid = profile.landHoldingAcres <= maxLand;
      if (isLandValid) {
        satisfiedMandatoryCount++;
        matchedRules.push(em(language, 'landMatched', { acres: profile.landHoldingAcres, max: maxLand }));
      } else {
        isDisqualified = true;
        failedMandatoryCount++;
        unmatchedRules.push(em(language, 'landUnmatched', { acres: profile.landHoldingAcres, max: maxLand }));
      }
      detailedChecks.push({
        ruleName: em(language, 'ruleLand'),
        description: reqText,
        satisfied: isLandValid,
        isMissingInfo: false,
        userValueDescription: `${profile.landHoldingAcres} ${em(language, 'acresUnit')}`,
        requiredValueDescription: `${em(language, 'upToPrefix')} ${maxLand} ${em(language, 'acresUnit')}`,
        failureReason: !isLandValid ? em(language, 'landFailReason', { acres: profile.landHoldingAcres, max: maxLand }) : undefined
      });
    }
  }

  // 12. District Applicability (when scheme is restricted to specific districts)
  if (rules.allowedDistricts && rules.allowedDistricts.length > 0) {
    totalMandatoryCount++;
    const allowedStr = rules.allowedDistricts.join(', ');
    if (!profile.district) {
      hasMissingRequiredInfo = true;
      unverifiedMandatoryCount++;
      missingFields.push('District');
      unverifiedRules.push(`District applicability (${allowedStr}) needs confirmation.`);
      detailedChecks.push({
        ruleName: 'District Applicability',
        description: `Available in districts: ${allowedStr}`,
        satisfied: false,
        isMissingInfo: true,
        userValueDescription: notProvided,
        requiredValueDescription: allowedStr
      });
    } else {
      const distValid = rules.allowedDistricts.some(
        d => d.trim().toLowerCase() === profile.district!.trim().toLowerCase()
      );
      if (distValid) {
        satisfiedMandatoryCount++;
        matchedRules.push(`District (${profile.district}) matches scheme district list.`);
      } else {
        isDisqualified = true;
        failedMandatoryCount++;
        unmatchedRules.push(`District (${profile.district}) is outside scheme coverage (${allowedStr}).`);
      }
      detailedChecks.push({
        ruleName: 'District Applicability',
        description: `Available in districts: ${allowedStr}`,
        satisfied: distValid,
        isMissingInfo: false,
        userValueDescription: profile.district,
        requiredValueDescription: allowedStr,
        failureReason: !distValid ? `Restricted to ${allowedStr}.` : undefined
      });
    }
  }

  // 13. Employment Status Rule Evaluation (if specified and occupation didn't already cover it)
  if (rules.allowedEmploymentStatuses && rules.allowedEmploymentStatuses.length > 0 && !rules.allowedOccupations) {
    totalMandatoryCount++;
    const inferredStatus =
      profile.employmentStatus ||
      (profile.occupation === 'student' || profile.isStudent
        ? 'student'
        : profile.occupation === 'unemployed'
          ? 'unemployed'
          : profile.occupation === 'self_employed' || profile.occupation === 'artisan_craftsman' || profile.occupation === 'street_vendor'
            ? 'self_employed'
            : profile.occupation === 'salaried_private' || profile.occupation === 'salaried_govt'
              ? 'employed'
              : profile.occupation === 'homemaker'
                ? 'homemaker'
                : profile.occupation === 'senior_citizen'
                  ? 'retired'
                  : undefined);

    const allowedStr = rules.allowedEmploymentStatuses.join(', ');
    if (!inferredStatus) {
      hasMissingRequiredInfo = true;
      unverifiedMandatoryCount++;
      missingFields.push('Employment Status');
      unverifiedRules.push(`Employment status (${allowedStr}) needs confirmation.`);
      detailedChecks.push({
        ruleName: 'Employment Status',
        description: `Eligible employment status: ${allowedStr}`,
        satisfied: false,
        isMissingInfo: true,
        userValueDescription: notProvided,
        requiredValueDescription: allowedStr
      });
    } else {
      const empValid = rules.allowedEmploymentStatuses.includes(inferredStatus);
      if (empValid) {
        satisfiedMandatoryCount++;
        matchedRules.push(`Employment status (${inferredStatus}) meets scheme criteria.`);
      } else {
        isDisqualified = true;
        failedMandatoryCount++;
        unmatchedRules.push(`Employment status (${inferredStatus}) does not match (${allowedStr}).`);
      }
      detailedChecks.push({
        ruleName: 'Employment Status',
        description: `Eligible employment status: ${allowedStr}`,
        satisfied: empValid,
        isMissingInfo: false,
        userValueDescription: inferredStatus,
        requiredValueDescription: allowedStr,
        failureReason: !empValid ? `Applicable only for ${allowedStr}.` : undefined
      });
    }
  }

  // 14. Minority Community Rule Evaluation
  if (rules.minorityRequired) {
    totalMandatoryCount++;
    const isMin = profile.isMinority ?? (profile.casteCategory === 'Minority' ? true : undefined);
    if (isMin === undefined) {
      hasMissingRequiredInfo = true;
      unverifiedMandatoryCount++;
      missingFields.push('Minority Community Status');
      unverifiedRules.push('Minority community status needs confirmation.');
      detailedChecks.push({
        ruleName: 'Minority Status',
        description: 'Requires belonging to a notified minority community',
        satisfied: false,
        isMissingInfo: true,
        userValueDescription: notProvided,
        requiredValueDescription: 'Notified Minority'
      });
    } else if (isMin) {
      satisfiedMandatoryCount++;
      matchedRules.push('Minority community requirement satisfied.');
      detailedChecks.push({
        ruleName: 'Minority Status',
        description: 'Requires belonging to a notified minority community',
        satisfied: true,
        isMissingInfo: false,
        userValueDescription: 'Yes',
        requiredValueDescription: 'Notified Minority'
      });
    } else {
      isDisqualified = true;
      failedMandatoryCount++;
      unmatchedRules.push('Reserved exclusively for notified minority communities.');
      detailedChecks.push({
        ruleName: 'Minority Status',
        description: 'Requires belonging to a notified minority community',
        satisfied: false,
        isMissingInfo: false,
        userValueDescription: 'No',
        requiredValueDescription: 'Notified Minority',
        failureReason: 'Reserved for notified minority communities.'
      });
    }
  }

  return {
    pathwayName: pathwayLabel,
    isDisqualified,
    hasMissingRequiredInfo,
    satisfiedMandatoryCount,
    totalMandatoryCount,
    unverifiedMandatoryCount,
    failedMandatoryCount,
    detailedChecks,
    matchedRules,
    unmatchedRules,
    missingFields,
    unverifiedRules
  };
}

/**
 * Checks if a scheme aligns with the user's explicit support needs or stated goals.
 */
function checkSupportNeedAlignment(profile: CitizenProfile, scheme: GovernmentScheme): boolean {
  if (!profile.supportNeeds || profile.supportNeeds.length === 0) {
    return false;
  }

  const categoryMap: Record<string, string[]> = {
    'education': ['scholarship', 'education', 'degree', 'college', 'engineering', 'school', 'education_loan'],
    'employment': ['livelihood', 'skill & employment', 'labour welfare', 'loan', 'microloan', 'msme', 'vendor', 'artisan', 'skill', 'apprenticeship'],
    'healthcare': ['healthcare', 'hospital', 'insurance', 'health', 'maternity'],
    'housing': ['housing', 'pucca_house', 'gramin', 'rural', 'urban', 'solar'],
    'agriculture': ['agriculture', 'farmer', 'kisan', 'land', 'crop_insurance', 'irrigation'],
    'business': ['livelihood', 'msme & business', 'loan', 'microloan', 'msme', 'vendor', 'business', 'entrepreneur'],
    'financial assistance': ['scholarship', 'social security', 'pension', 'dbt', 'income_support', 'financial_assistance', 'insurance'],
    'women': ['women & child', 'women_child', 'girl_child', 'savings', 'maternity', 'widow_pension'],
    'disability': ['disability assistance', 'disability', 'pwd', 'udid'],
    'food': ['food & nutrition', 'food', 'ration', 'nutrition'],
    'rural': ['rural & tribal welfare', 'rural', 'tribal', 'mgnrega']
  };

  const schemeCategoryLower = scheme.category.toLowerCase();
  const schemeTags = scheme.tags.map(t => t.toLowerCase());

  for (const need of profile.supportNeeds) {
    const needLower = need.toLowerCase().trim();
    if (schemeCategoryLower.includes(needLower) || needLower.includes(schemeCategoryLower)) {
      return true;
    }
    const mapped = categoryMap[needLower];
    if (mapped) {
      if (mapped.some(m => schemeCategoryLower.includes(m) || schemeTags.includes(m))) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Deterministic Rule-Based Eligibility Engine for ADHIKAAR SAATHI
 * Evaluates a CitizenProfile against Scheme rules without probabilistic hallucination.
 */
export function evaluateSchemeEligibility(
  profile: CitizenProfile,
  scheme: GovernmentScheme,
  language: LanguageCode = 'en'
): EligibilityEvaluation {
  if (
    !scheme.isActive ||
    scheme.schemeOperationalStatus === 'Discontinued' ||
    scheme.verificationStatus === 'Discontinued'
  ) {
    return {
      schemeId: scheme.id,
      status: 'DOES_NOT_MATCH',
      matchScore: 0,
      matchQualityLabel: 'Discontinued Scheme',
      rankScore: -5000,
      matchedRules: [],
      unmatchedRules: ['Official source indicates this scheme has been discontinued or closed.'],
      missingFields: [],
      unverifiedRules: [],
      detailedRuleChecks: [
        {
          ruleName: 'Operational Status',
          description: 'Scheme must be currently active',
          satisfied: false,
          isMissingInfo: false,
          userValueDescription: 'Citizen Inquiry',
          requiredValueDescription: 'Active Scheme',
          failureReason: 'Official source confirms this scheme has ended (preserved for historical record).'
        }
      ],
      satisfiedMandatoryCount: 0,
      totalMandatoryCount: 1,
      unverifiedMandatoryCount: 0,
      failedMandatoryCount: 1,
      satisfiedOptionalCount: 0,
      totalOptionalCount: 0,
      supportNeedMatch: false,
      reasonSummary: 'This scheme is marked Discontinued according to official records and is not currently active for new applications.',
      disqualificationReason: 'Scheme discontinued by official department.'
    };
  }

  const rules = scheme.rules;

  // Build candidate pathways: Primary rule set + any alternative pathways
  const pathwaysToEvaluate: { rules: SchemeRuleConfig; label?: string }[] = [];

  pathwaysToEvaluate.push({
    rules,
    label: resolvePathwayName(rules.pathwayName, 0, language)
  });

  if (rules.alternativePathways && rules.alternativePathways.length > 0) {
    rules.alternativePathways.forEach((alt, idx) => {
      pathwaysToEvaluate.push({
        rules: alt,
        label: resolvePathwayName(alt.pathwayName, idx + 1, language)
      });
    });
  }

  const evaluatedPathways = pathwaysToEvaluate.map(p =>
    evaluateSinglePathway(profile, p.rules, language, p.label)
  );

  const fullyEligiblePathway = evaluatedPathways.find(
    p => !p.isDisqualified && !p.hasMissingRequiredInfo && p.totalMandatoryCount > 0
  );

  let selectedPathway: PathwayEvaluation;
  let status: EligibilityStatus;

  if (fullyEligiblePathway) {
    status = 'LIKELY_ELIGIBLE';
    selectedPathway = fullyEligiblePathway;
  } else {
    const viablePendingPathway = evaluatedPathways.find(p => !p.isDisqualified && p.hasMissingRequiredInfo);

    if (viablePendingPathway) {
      status = 'MORE_INFO_REQUIRED';
      selectedPathway = viablePendingPathway;
    } else {
      status = 'DOES_NOT_MATCH';
      selectedPathway = [...evaluatedPathways].sort(
        (a, b) => b.satisfiedMandatoryCount - a.satisfiedMandatoryCount
      )[0] || evaluatedPathways[0];
    }
  }

  const supportNeedMatch = checkSupportNeedAlignment(profile, scheme);

  let matchScore: number;
  let matchQualityLabel: string;
  let reasonSummary: string;
  let whatCanChangeResult: string | undefined;
  let disqualificationReason: string | undefined;

  const totalMandatory = Math.max(1, selectedPathway.totalMandatoryCount);
  const satisfiedMandatory = selectedPathway.satisfiedMandatoryCount;
  const missingCount = selectedPathway.unverifiedMandatoryCount;

  if (status === 'LIKELY_ELIGIBLE') {
    const baseVerifiedScore = 85;
    const completenessBonus = supportNeedMatch ? 10 : 5;
    matchScore = Math.min(95, baseVerifiedScore + completenessBonus);

    matchQualityLabel = em(language, 'qualityVerified');
    reasonSummary = em(language, 'summaryEligible', { count: satisfiedMandatory });
    whatCanChangeResult = undefined;
  } else if (status === 'MORE_INFO_REQUIRED') {
    const verifiedRatio = satisfiedMandatory / (totalMandatory + missingCount);
    matchScore = Math.max(30, Math.min(55, Math.round(verifiedRatio * 50) + 15));

    const fieldsJoined = selectedPathway.missingFields.join(', ');
    matchQualityLabel = em(language, 'qualityNeedsInfo');
    reasonSummary = em(language, 'summaryNeedsInfo', {
      count: selectedPathway.missingFields.length,
      fields: fieldsJoined
    });
    whatCanChangeResult = em(language, 'whatCanChangeNeedsInfo', { fields: fieldsJoined });
  } else {
    const partialCredits = Math.round((satisfiedMandatory / totalMandatory) * 20);
    matchScore = Math.max(0, Math.min(25, partialCredits));

    matchQualityLabel = em(language, 'qualityNotMet');
    disqualificationReason = selectedPathway.unmatchedRules[0] || em(language, 'disqualDefault');
    reasonSummary = em(language, 'summaryNotMet', {
      count: selectedPathway.unmatchedRules.length,
      reasons: selectedPathway.unmatchedRules.join(' ')
    });
    whatCanChangeResult = em(language, 'whatCanChangeNotMet', {
      reason: disqualificationReason
    });
  }

  const statusTierWeight =
    status === 'LIKELY_ELIGIBLE' ? 10000 : status === 'MORE_INFO_REQUIRED' ? 5000 : 0;

  const supportWeight = supportNeedMatch ? 800 : 0;
  const fulfillmentWeight = Math.round((satisfiedMandatory / totalMandatory) * 1000);
  const unverifiedPenalty = missingCount * 150;

  const tieBreaker =
    scheme.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % 100;

  const rankScore = statusTierWeight + supportWeight + fulfillmentWeight - unverifiedPenalty + tieBreaker;

  return {
    schemeId: scheme.id,
    status,
    matchScore,
    matchQualityLabel,
    rankScore,
    matchedRules: selectedPathway.matchedRules,
    unmatchedRules: selectedPathway.unmatchedRules,
    missingFields: selectedPathway.missingFields,
    unverifiedRules: selectedPathway.unverifiedRules,
    detailedRuleChecks: selectedPathway.detailedChecks,
    satisfiedMandatoryCount: selectedPathway.satisfiedMandatoryCount,
    totalMandatoryCount: selectedPathway.totalMandatoryCount,
    unverifiedMandatoryCount: selectedPathway.unverifiedMandatoryCount,
    failedMandatoryCount: selectedPathway.failedMandatoryCount,
    satisfiedOptionalCount: 0,
    totalOptionalCount: 0,
    supportNeedMatch,
    reasonSummary,
    whatCanChangeResult,
    disqualificationReason,
    pathwayMatchedName: selectedPathway.pathwayName
  };
}

/**
 * Evaluates all government schemes against a citizen profile and sorts them
 * strictly according to the intelligent ranking priorities.
 */
export function evaluateAllSchemes(
  profile: CitizenProfile,
  schemes: GovernmentScheme[],
  language: LanguageCode = 'en'
): {
  scheme: GovernmentScheme;
  evaluation: EligibilityEvaluation;
}[] {
  const results = schemes.map(scheme => {
    const evaluation = evaluateSchemeEligibility(profile, scheme, language);
    return { scheme, evaluation };
  });

  return results.sort((a, b) => {
    if (b.evaluation.rankScore !== a.evaluation.rankScore) {
      return b.evaluation.rankScore - a.evaluation.rankScore;
    }
    return a.scheme.id.localeCompare(b.scheme.id);
  });
}
