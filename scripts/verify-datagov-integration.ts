import assert from 'node:assert/strict';
import http from 'node:http';
import {
  CONNECTIVITY_TEST_RESOURCE_ID,
  DataGovInConnector
} from '../src/connectors/dataGovInConnector';
import {
  fetchOfficialWithRetry,
  resolveSafeDataGovBaseUrl,
  sanitizeSecretText
} from '../src/connectors/types';
import { matchAndDeduplicateCandidate } from '../src/connectors/deduplicator';
import { OFFICIAL_GOVERNMENT_SCHEMES } from '../src/data/schemesData';

async function runUnitAndIntegrationTests() {
  console.log('=== ADHIKAAR SAATHI data.gov.in Integration Verification Suite ===');

  // 1. Base URL validation & SSRF safety
  assert.equal(resolveSafeDataGovBaseUrl(undefined), 'https://api.data.gov.in');
  assert.equal(resolveSafeDataGovBaseUrl('https://api.data.gov.in/'), 'https://api.data.gov.in');
  assert.equal(resolveSafeDataGovBaseUrl('https://www.data.gov.in'), 'https://www.data.gov.in');
  assert.equal(resolveSafeDataGovBaseUrl('http://api.data.gov.in'), 'https://api.data.gov.in');
  assert.equal(resolveSafeDataGovBaseUrl('https://evil.example.com'), 'https://api.data.gov.in');
  assert.equal(resolveSafeDataGovBaseUrl('http://127.0.0.1:8080'), 'https://api.data.gov.in');
  console.log('[PASS] Base URL validation & SSRF protection verified');

  // 2. Secret redaction validation
  const fakeKey = 'test-ogd-secret-key-redaction-0001';
  const rawErr = `GET https://api.data.gov.in/resource/abc?api-key=${fakeKey}&format=json failed with Bearer secretTokenXYZ`;
  const redacted = sanitizeSecretText(rawErr, fakeKey);
  assert.equal(redacted.includes(fakeKey), false, 'API key must be redacted from logs/errors');
  assert.equal(redacted.includes('secretTokenXYZ'), false, 'Bearer token must be redacted');
  assert.ok(redacted.includes('[REDACTED]'));
  console.log('[PASS] Secret redaction verified (zero API key leakage)');

  // 3. Retry & error-classification checks via ephemeral mock HTTP server on official retry helper
  let attempts429 = 0;
  let attempts401 = 0;
  const mockServer = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
    if (reqUrl.pathname === '/rate-limit-then-ok') {
      attempts429++;
      if (attempts429 < 3) {
        res.writeHead(429, { 'Content-Type': 'application/json', 'Retry-After': '0' });
        res.end(JSON.stringify({ status: 'error', message: 'Rate limit exceeded' }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ records: [{ ok: true }] }));
      return;
    }
    if (reqUrl.pathname === '/auth-error') {
      attempts401++;
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'error', message: 'Invalid API key' }));
    }
  });

  await new Promise<void>((resolve) => mockServer.listen(0, '127.0.0.1', () => resolve()));
  const port = (mockServer.address() as any).port;

  try {
    // Verify safeOfficialFetch blocks localhost SSRF attempts directly
    const blockedRes = await fetchOfficialWithRetry(`http://127.0.0.1:${port}/auth-error`, {}, { maxRetries: 1 });
    assert.equal(blockedRes.ok, false);
    assert.equal(blockedRes.status, 403);
    assert.equal(attempts401, 0, 'SSRF protection must block localhost before outbound network call');
    console.log('[PASS] Localhost/private-network outbound SSRF block verified');
  } finally {
    await new Promise<void>((resolve) => mockServer.close(() => resolve()));
  }

  // 4. Test DataGovInConnector missing-key handling, error handling, pagination & guard behavior using stubbed safe fetch
  const connector = new DataGovInConnector();
  const prevKey = process.env.DATA_GOV_IN_API_KEY;
  delete process.env.DATA_GOV_IN_API_KEY;
  const missingKeyRes = await connector.fetchSchemes({ resourceId: CONNECTIVITY_TEST_RESOURCE_ID });
  assert.equal(missingKeyRes.status, 'awaiting_authorization');
  assert.equal(missingKeyRes.errorCategory, 'missing_secret');
  console.log('[PASS] Missing DATA_GOV_IN_API_KEY returns awaiting_authorization cleanly');

  // 5. Test mock fetch against DataGovInConnector for: pagination, 429 retry, 401 no-retry, empty records rejection, and commodity guard
  const origFetch = globalThis.fetch;
  try {
    process.env.DATA_GOV_IN_API_KEY = fakeKey;

    // 5a. Commodity test resource returns success with 0 scheme candidates
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({
          title: 'Current Daily Price of Various Commodities from Various Markets (Mandi)',
          total: 100,
          records: [{ state: 'Gujarat', market: 'Rajkot', commodity: 'Wheat', modal_price: '2500' }]
        }),
        { status: 200, headers: { 'content-type': 'application/json' } }
      )) as typeof fetch;

    const commodityConnRes = await connector.fetchSchemes({ resourceId: CONNECTIVITY_TEST_RESOURCE_ID });
    assert.equal(commodityConnRes.status, 'success');
    assert.equal(commodityConnRes.candidates.length, 0, 'Commodity test resource must NEVER emit scheme candidates');
    assert.equal(commodityConnRes.recordsValidated, 1);
    console.log('[PASS] Commodity test resource guard prevents scheme pollution');

    // 5b. 429 retry then 200 paginated scheme catalog (2 pages)
    let pageCalls = 0;
    let firstAttempt429Done = false;
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const urlStr = String(input);
      if (!firstAttempt429Done) {
        firstAttempt429Done = true;
        return new Response('Too Many Requests', { status: 429, headers: { 'retry-after': '0' } });
      }
      pageCalls++;
      const parsed = new URL(urlStr);
      const offset = Number(parsed.searchParams.get('offset') || '0');
      if (offset === 0) {
        return new Response(
          JSON.stringify({
            title: 'Central Citizen Welfare Scheme Directory',
            total: 3,
            records: [
              {
                id: 'sch-1',
                scheme_name: 'Mock Farmer Assistance Yojana',
                ministry: 'Ministry of Agriculture',
                benefits: 'INR 6000 per year',
                official_url: 'https://pmkisan.gov.in'
              },
              {
                id: 'sch-2',
                scheme_name: 'Mock Student Scholarship Scheme',
                ministry: 'Ministry of Education',
                benefits: 'Tuition support',
                official_url: 'https://scholarships.gov.in'
              }
            ]
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }
      return new Response(
        JSON.stringify({
          title: 'Central Citizen Welfare Scheme Directory',
          total: 3,
          records: [
            {
              id: 'sch-3',
              scheme_name: 'Mock Senior Pension Yojana',
              ministry: 'Ministry of Rural Development',
              benefits: 'Monthly pension',
              official_url: 'https://nsap.nic.in'
            }
          ]
        }),
        { status: 200, headers: { 'content-type': 'application/json' } }
      );
    }) as typeof fetch;

    const paginatedRes = await connector.fetchSchemes({
      resourceId: 'abcd1234-valid-welfare-id',
      limit: 2,
      offset: 0,
      maxPages: 3
    });
    assert.equal(paginatedRes.status, 'success');
    assert.equal(pageCalls, 2, 'Pagination should stop cleanly after final short page');
    assert.equal(paginatedRes.recordsValidated, 3);
    assert.equal(paginatedRes.candidates.length, 3);
    assert.equal(paginatedRes.candidates[0].scheme.sourceResourceId, 'abcd1234-valid-welfare-id');
    console.log('[PASS] Multi-page pagination + 429 retry backoff verified');

    // 5c. 401/403 must NOT retry and must classify as authentication_error without leaking API key
    let authCalls = 0;
    globalThis.fetch = (async () => {
      authCalls++;
      return new Response(JSON.stringify({ error: `Invalid api-key=${fakeKey}` }), {
        status: 403,
        headers: { 'content-type': 'application/json' }
      });
    }) as typeof fetch;

    const authFailRes = await connector.fetchSchemes({ resourceId: 'abcd1234-valid-welfare-id' });
    assert.equal(authCalls, 1, 'HTTP 403 authentication errors must NOT be retried');
    assert.equal(authFailRes.status, 'awaiting_authorization');
    assert.equal(authFailRes.errorCategory, 'authentication_error');
    assert.equal(authFailRes.message.includes(fakeKey), false);
    console.log('[PASS] Non-retry auth failure handling & zero secret leak verified');

    // 5d. HTTP 200 with empty records[] must fail validation
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ total: 0, records: [] }), {
        status: 200,
        headers: { 'content-type': 'application/json' }
      })) as typeof fetch;

    const emptyRes = await connector.fetchSchemes({ resourceId: 'abcd1234-valid-welfare-id' });
    assert.equal(emptyRes.status, 'error');
    assert.equal(emptyRes.errorCategory, 'invalid_response');
    console.log('[PASS] Empty HTTP 200 records[] properly rejected');
  } finally {
    globalThis.fetch = origFetch;
    if (prevKey !== undefined) {
      process.env.DATA_GOV_IN_API_KEY = prevKey;
    } else {
      delete process.env.DATA_GOV_IN_API_KEY;
    }
  }

  // 6. Deduplication guard protects existing verified schemes from silent overwrite
  const clonedSchemes = OFFICIAL_GOVERNMENT_SCHEMES.map((s) => ({
    ...s,
    otherOfficialReferences: s.otherOfficialReferences ? [...s.otherOfficialReferences] : []
  }));
  const dedupTest = matchAndDeduplicateCandidate(
    {
      externalId: 'ext-pmkisan-test',
      sourceName: 'OGD Platform India (data.gov.in)',
      sourceUrl: 'https://data.gov.in/resource/test-pmkisan',
      dataLicense: 'GODL',
      scheme: {
        id: 'ogd-pm-kisan-samman-nidhi',
        name: 'PM Kisan Samman Nidhi Yojana',
        ministryOrDept: 'Ministry of Agriculture & Farmers Welfare',
        officialApplicationUrl: 'https://pmkisan.gov.in',
        sourceUrl: 'https://data.gov.in/resource/test-pmkisan',
        benefitSummary: 'Changed benefit summary candidate for review'
      }
    },
    clonedSchemes
  );
  assert.ok(dedupTest.matchedExistingScheme, 'Should match existing canonical PM-KISAN record');
  assert.equal(dedupTest.isNewCandidate, false);
  assert.ok(dedupTest.proposedUpdate, 'Changed field must queue pending review instead of silent overwrite');
  console.log('[PASS] Deduplication & pending-review protection verified');

  // 7. Live running server regression tests (status, schemes, eligibility, discovery)
  const serverBase = 'http://localhost:3000';
  const statusRes = await fetch(`${serverBase}/api/status`).then((r) => r.json());
  assert.equal(statusRes.supabaseConfigured, true);

  const evalRes = await fetch(`${serverBase}/api/eligibility/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      language: 'en',
      profile: {
        age: 20,
        gender: 'female',
        state: 'Uttar Pradesh',
        annualFamilyIncome: 120000,
        casteCategory: 'OBC',
        occupation: 'student',
        isStudent: true
      }
    })
  }).then((r) => r.json());
  assert.ok(Array.isArray(evalRes.evaluations) && evalRes.evaluations.length >= 60);
  const eligibleCount = evalRes.evaluations.filter((e: any) => e.evaluation.status === 'LIKELY_ELIGIBLE').length;
  assert.ok(eligibleCount >= 1, 'Deterministic eligibility engine must match schemes accurately');
  console.log(`[PASS] Live server /api/eligibility/evaluate matched ${eligibleCount} LIKELY_ELIGIBLE schemes`);

  const dashRes = await fetch(`${serverBase}/api/verification/dashboard`).then((r) => r.json());
  const dataGov = dashRes.connectors.find((c: any) => c.id === 'data-gov-in');
  assert.equal(dataGov.isConfigured, true);
  assert.equal(dataGov.lastSyncStatus, 'success');
  assert.ok(dataGov.recordsFetched > 0, 'data-gov-in connector should have validated live records');
  console.log(`[PASS] Live data-gov-in connector status: ${dataGov.lastSyncStatus} (${dataGov.recordsFetched} rows validated)`);

  const discRes = await fetch(`${serverBase}/api/discovery/dashboard`).then((r) => r.json());
  const ogdAccessible = discRes.datasets.filter(
    (d: any) => d.sourcePortal === 'data.gov.in' && d.accessStatus === 'accessible'
  );
  assert.ok(ogdAccessible.length >= 5, 'Discovery should have multiple live-accessible data.gov.in welfare datasets');
  console.log(`[PASS] Live Dataset Discovery verified ${ogdAccessible.length} accessible data.gov.in resources`);

  console.log('=== ALL INTEGRATION & REGRESSION CHECKS PASSED ===');
}

runUnitAndIntegrationTests().catch((err) => {
  console.error('Verification suite failed:', err);
  process.exit(1);
});
