import { GovernmentScheme, LanguageCode } from '../../types';
import { getLocalizedState } from '../enums';
import { SchemeTranslationsMap } from '../locales/types';
import { SCHEMES_HI } from './hi';
import { SCHEMES_MR } from './mr';
import { SCHEMES_BN } from './bn';
import { SCHEMES_TA } from './ta';
import { SCHEMES_TE } from './te';
import { SCHEMES_GU } from './gu';
import { SCHEMES_KN } from './kn';
import { SCHEMES_PA } from './pa';

const SCHEME_LOCALE_MAPS: Partial<Record<LanguageCode, SchemeTranslationsMap>> = {
  hi: SCHEMES_HI,
  mr: SCHEMES_MR,
  bn: SCHEMES_BN,
  ta: SCHEMES_TA,
  te: SCHEMES_TE,
  gu: SCHEMES_GU,
  kn: SCHEMES_KN,
  pa: SCHEMES_PA
};

export interface LocalizedSchemeView extends GovernmentScheme {
  displayCategory: string;
  displayJurisdiction: string;
  displayState?: string;
  displayPathwayName?: string;
}

export function getLocalizedScheme(scheme: GovernmentScheme, lang: LanguageCode): LocalizedSchemeView {
  if (lang === 'en') {
    return {
      ...scheme,
      displayCategory: scheme.category,
      displayJurisdiction: scheme.jurisdiction,
      displayState: scheme.state ?? undefined,
      displayPathwayName: scheme.rules.pathwayName
    };
  }

  const localeMap = SCHEME_LOCALE_MAPS[lang];
  const tr = localeMap?.[scheme.id];

  if (!tr) {
    return {
      ...scheme,
      displayCategory: scheme.category,
      displayJurisdiction: scheme.jurisdiction,
      displayState: getLocalizedState(scheme.state ?? undefined, lang) || scheme.state || undefined,
      displayPathwayName: scheme.rules.pathwayName
    };
  }

  return {
    ...scheme,
    name: tr.name,
    ministryOrDept: tr.ministryOrDept,
    benefitSummary: tr.benefitSummary,
    benefitAmount: tr.benefitAmount || scheme.benefitAmount,
    briefDescription: tr.briefDescription,
    detailedDescription: tr.detailedDescription,
    requiredDocuments: tr.requiredDocuments,
    applicationProcedure: tr.applicationProcedure,
    displayCategory: tr.category,
    displayJurisdiction: tr.jurisdiction,
    displayState: tr.state || (scheme.state ? getLocalizedState(scheme.state, lang) : undefined),
    displayPathwayName: tr.pathwayName || scheme.rules.pathwayName
  };
}
