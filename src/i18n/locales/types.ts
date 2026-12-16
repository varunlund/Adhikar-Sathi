export interface SchemeLocaleContent {
  name: string;
  ministryOrDept: string;
  jurisdiction: string;
  state?: string;
  category: string;
  benefitSummary: string;
  benefitAmount?: string;
  briefDescription: string;
  detailedDescription: string;
  requiredDocuments: string[];
  applicationProcedure: string[];
  pathwayName?: string;
}

export type SchemeTranslationsMap = Record<string, SchemeLocaleContent>;
