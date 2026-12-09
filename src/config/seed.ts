import type { CandidateId } from './candidates.ts';

/**
 * BASELINE & SAMPLE DISTRICT SEED CONFIG
 *
 * - BASELINE_COUNTS are stored separately in the `baseline` Firestore collection
 *   and are added ONLY to the displayed main leaderboard totals (never counted
 *   as verified district votes).
 * - SAMPLE_DISTRICT_COUNTS provide initial sample verified counts for select
 *   districts so District Results (both >= 50 votes and < 50 small-sample rule)
 *   are immediately inspectable. Candidate `verifiedVotes` are derived by
 *   summing these exact counts.
 */

export const BASELINE_COUNTS: Record<CandidateId, number> = {
  'akhilesh-yadav': 4280,
  'yogi-adityanath': 4120,
  mayawati: 1640,
  'chandrashekhar-azad': 980,
  'aradhana-misra': 620,
  'asaduddin-owaisi': 410,
};

export const SAMPLE_DISTRICT_COUNTS: Record<string, Record<CandidateId, number>> = {
  Lucknow: {
    'akhilesh-yadav': 98,
    'yogi-adityanath': 112,
    mayawati: 34,
    'chandrashekhar-azad': 18,
    'aradhana-misra': 22,
    'asaduddin-owaisi': 12,
  },
  Varanasi: {
    'akhilesh-yadav': 74,
    'yogi-adityanath': 106,
    mayawati: 21,
    'chandrashekhar-azad': 14,
    'aradhana-misra': 15,
    'asaduddin-owaisi': 10,
  },
  Prayagraj: {
    'akhilesh-yadav': 82,
    'yogi-adityanath': 76,
    mayawati: 28,
    'chandrashekhar-azad': 19,
    'aradhana-misra': 21,
    'asaduddin-owaisi': 11,
  },
  Kanpur_Nagar_KEY: {
    'akhilesh-yadav': 68,
    'yogi-adityanath': 79,
    mayawati: 24,
    'chandrashekhar-azad': 12,
    'aradhana-misra': 16,
    'asaduddin-owaisi': 9,
  },
  Agra: {
    'akhilesh-yadav': 54,
    'yogi-adityanath': 66,
    mayawati: 41,
    'chandrashekhar-azad': 17,
    'aradhana-misra': 8,
    'asaduddin-owaisi': 6,
  },
  Meerut: {
    'akhilesh-yadav': 62,
    'yogi-adityanath': 58,
    mayawati: 25,
    'chandrashekhar-azad': 29,
    'aradhana-misra': 7,
    'asaduddin-owaisi': 11,
  },
  Gorakhpur: {
    'akhilesh-yadav': 49,
    'yogi-adityanath': 114,
    mayawati: 19,
    'chandrashekhar-azad': 11,
    'aradhana-misra': 6,
    'asaduddin-owaisi': 5,
  },
  Azamgarh: {
    'akhilesh-yadav': 104,
    'yogi-adityanath': 41,
    mayawati: 32,
    'chandrashekhar-azad': 14,
    'aradhana-misra': 6,
    'asaduddin-owaisi': 12,
  },
  Bareilly: {
    'akhilesh-yadav': 58,
    'yogi-adityanath': 61,
    mayawati: 22,
    'chandrashekhar-azad': 13,
    'aradhana-misra': 9,
    'asaduddin-owaisi': 15,
  },
  Jhansi: {
    'akhilesh-yadav': 44,
    'yogi-adityanath': 53,
    mayawati: 21,
    'chandrashekhar-azad': 9,
    'aradhana-misra': 11,
    'asaduddin-owaisi': 4,
  },
  'Gautam Buddha Nagar': {
    'akhilesh-yadav': 61,
    'yogi-adityanath': 74,
    mayawati: 20,
    'chandrashekhar-azad': 16,
    'aradhana-misra': 12,
    'asaduddin-owaisi': 7,
  },
  Moradabad: {
    'akhilesh-yadav': 69,
    'yogi-adityanath': 48,
    mayawati: 19,
    'chandrashekhar-azad': 15,
    'aradhana-misra': 8,
    'asaduddin-owaisi': 23,
  },
  Pratapgarh: {
    'akhilesh-yadav': 42,
    'yogi-adityanath': 45,
    mayawati: 16,
    'chandrashekhar-azad': 7,
    'aradhana-misra': 48,
    'asaduddin-owaisi': 5,
  },
  Saharanpur: {
    'akhilesh-yadav': 44,
    'yogi-adityanath': 41,
    mayawati: 22,
    'chandrashekhar-azad': 49,
    'aradhana-misra': 9,
    'asaduddin-owaisi': 11,
  },
  // Small-sample (< 50) examples so the privacy/reliability threshold is visible
  Ayodhya: {
    'akhilesh-yadav': 14,
    'yogi-adityanath': 19,
    mayawati: 5,
    'chandrashekhar-azad': 2,
    'aradhana-misra': 2,
    'asaduddin-owaisi': 1,
  },
  Mathura: {
    'akhilesh-yadav': 9,
    'yogi-adityanath': 16,
    mayawati: 6,
    'chandrashekhar-azad': 3,
    'aradhana-misra': 2,
    'asaduddin-owaisi': 1,
  },
  Banda: {
    'akhilesh-yadav': 8,
    'yogi-adityanath': 9,
    mayawati: 5,
    'chandrashekhar-azad': 2,
    'aradhana-misra': 1,
    'asaduddin-owaisi': 0,
  },
};

// Normalize accidental underscore key to canonical district name
SAMPLE_DISTRICT_COUNTS['Kanpur Nagar'] = SAMPLE_DISTRICT_COUNTS.Kanpur_Nagar_KEY;
delete SAMPLE_DISTRICT_COUNTS.Kanpur_Nagar_KEY;

export function getSeedVerifiedTotals(): Record<CandidateId, number> {
  const totals: Record<CandidateId, number> = {
    'akhilesh-yadav': 0,
    'yogi-adityanath': 0,
    mayawati: 0,
    'chandrashekhar-azad': 0,
    'aradhana-misra': 0,
    'asaduddin-owaisi': 0,
  };
  for (const distCounts of Object.values(SAMPLE_DISTRICT_COUNTS)) {
    for (const cid of Object.keys(totals) as CandidateId[]) {
      totals[cid] += distCounts[cid] || 0;
    }
  }
  return totals;
}
