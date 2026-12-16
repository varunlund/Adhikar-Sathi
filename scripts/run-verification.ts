import dotenv from 'dotenv';
import { verificationEngine } from '../src/verification/verificationEngine';
import { datasetDiscoveryEngine } from '../src/discovery/datasetDiscoveryEngine';

dotenv.config();

async function main() {
  const args = process.argv.slice(2);
  const tierArg = args.find((a) => a.startsWith('--tier='));
  const tier = (tierArg ? tierArg.split('=')[1] : 'daily') as 'daily' | 'weekly' | 'monthly' | 'manual';
  const offlineMock = args.includes('--offline');
  const skipVerification = args.includes('--discovery-only');

  if (!skipVerification) {
    console.log(`[ADHIKAAR SAATHI Verification CLI] Starting "${tier}" verification job...`);
    const summary = await verificationEngine.runVerification({
      scheduleTier: tier,
      offlineMockCheck: offlineMock
    });
    console.log(JSON.stringify(summary, null, 2));
  }

  if (!offlineMock) {
    console.log(`[ADHIKAAR SAATHI Discovery CLI] Starting "${tier}" dataset discovery & accessibility check...`);
    const discoverySummary = await datasetDiscoveryEngine.runDiscovery({
      scheduleTier: tier,
      forceRefresh: tier === 'weekly' || tier === 'monthly' || tier === 'manual'
    });
    console.log(JSON.stringify(discoverySummary, null, 2));

    if (process.env.DATA_GOV_IN_API_KEY) {
      console.log('[ADHIKAAR SAATHI Discovery CLI] Syncing configured data.gov.in OGD connector...');
      const syncRes = await verificationEngine.syncWithConnector('data-gov-in');
      console.log(`OGD Sync: ${syncRes.fetchResult.status} — ${syncRes.fetchResult.message}`);
    }
  }

  await verificationEngine.syncFullRegistryToSupabase();
}

main().catch((err) => {
  console.error('Verification / discovery CLI run failed:', err);
  process.exit(1);
});
