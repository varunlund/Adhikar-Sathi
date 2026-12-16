import { GovernmentScheme, PendingSchemeChange, SchemeOfficialReference } from '../types';
import { NormalizedSchemeCandidate } from './types';

function normalizeToken(value: string): string {
  return value
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\b(yojana|scheme|pradhan mantri|pm|chief minister|cm|mukhyamantri|central|state|govt|government)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface DeduplicationOutcome {
  matchedExistingScheme: GovernmentScheme | null;
  mergedReferenceAdded: boolean;
  proposedUpdate: Omit<PendingSchemeChange, 'id' | 'previousHash' | 'newHash'> | null;
  isNewCandidate: boolean;
}

/**
 * Matches an incoming normalized candidate against the canonical verified scheme registry.
 * Prevents duplicate scheme rows across portals (e.g., myScheme vs Ministry vs State portal)
 * and attaches alternate portal references into `otherOfficialReferences`.
 * Never silently overwrites verified fields — emits a `proposedUpdate` for admin review instead.
 */
export function matchAndDeduplicateCandidate(
  candidate: NormalizedSchemeCandidate,
  existingSchemes: GovernmentScheme[]
): DeduplicationOutcome {
  const candNormName = normalizeToken(candidate.scheme.name);
  const candUrl = candidate.scheme.officialApplicationUrl.toLowerCase().replace(/\/+$/, '');

  const match = existingSchemes.find((s) => {
    if (s.id === candidate.scheme.id) return true;
    const existingAppUrl = s.officialApplicationUrl.toLowerCase().replace(/\/+$/, '');
    const sameAppUrl = existingAppUrl === candUrl && normalizeToken(s.name) === candNormName;
    if (sameAppUrl) return true;

    const existingNorm = normalizeToken(s.name);
    if (existingNorm && candNormName && existingNorm === candNormName) {
      const sameState =
        (s.applicableStateUt || 'All India').toLowerCase() ===
        (candidate.scheme.applicableStateUt || 'All India').toLowerCase();
      if (sameState) return true;
    }

    if (
      s.otherOfficialReferences?.some(
        (ref) =>
          (ref.externalSourceId && ref.externalSourceId === candidate.externalId) ||
          ref.sourceUrl.toLowerCase().replace(/\/+$/, '') === candidate.sourceUrl.toLowerCase().replace(/\/+$/, '')
      )
    ) {
      return true;
    }

    return false;
  });

  if (!match) {
    return {
      matchedExistingScheme: null,
      mergedReferenceAdded: false,
      proposedUpdate: null,
      isNewCandidate: true
    };
  }

  const refs: SchemeOfficialReference[] = [...(match.otherOfficialReferences || [])];
  const refExists = refs.some(
    (r) =>
      r.sourceUrl.toLowerCase().replace(/\/+$/, '') === candidate.sourceUrl.toLowerCase().replace(/\/+$/, '') ||
      (candidate.externalId && r.externalSourceId === candidate.externalId)
  );

  if (!refExists) {
    refs.push({
      sourceName: candidate.sourceName,
      sourceUrl: candidate.sourceUrl,
      externalSourceId: candidate.externalId,
      lastCheckedAt: new Date().toISOString()
    });
    match.otherOfficialReferences = refs;
  }

  // Compare key factual fields without silently overwriting active verified records
  const changedFields: string[] = [];
  const previousValues: Record<string, unknown> = {};
  const proposedValues: Record<string, unknown> = {};

  const checkField = (field: keyof GovernmentScheme) => {
    const incoming = candidate.scheme[field];
    const current = match[field];
    if (
      incoming !== undefined &&
      incoming !== null &&
      String(incoming).trim() !== '' &&
      JSON.stringify(incoming) !== JSON.stringify(current)
    ) {
      changedFields.push(String(field));
      previousValues[String(field)] = current ?? null;
      proposedValues[String(field)] = incoming;
    }
  };

  checkField('benefitSummary');
  checkField('benefitAmount');
  checkField('applicationOpeningDate');
  checkField('applicationClosingDate');
  checkField('officialApplicationUrl');
  checkField('schemeOperationalStatus');

  if (changedFields.length === 0) {
    return {
      matchedExistingScheme: match,
      mergedReferenceAdded: !refExists,
      proposedUpdate: null,
      isNewCandidate: false
    };
  }

  return {
    matchedExistingScheme: match,
    mergedReferenceAdded: !refExists,
    proposedUpdate: {
      schemeId: match.id,
      schemeName: match.name,
      sourceName: candidate.sourceName,
      sourceUrl: candidate.sourceUrl,
      detectedAt: new Date().toISOString(),
      changedFields,
      previousValues,
      proposedValues,
      reason: `Field differences detected via ${candidate.sourceName} cross-portal sync.`,
      status: 'pending'
    },
    isNewCandidate: false
  };
}
