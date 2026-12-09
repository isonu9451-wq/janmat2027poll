import { CANDIDATES, type CandidateConfig, type CandidateId } from '../config/candidates.ts';
import { DISTRICTS, type DistrictMeta, type RegionId } from '../config/districts.ts';

export const MIN_DISTRICT_SAMPLE = 50;

export interface LeaderboardEntry {
  rank: number;
  candidate: CandidateConfig;
  verifiedVotes: number;
  baselineVotes: number;
  totalVotes: number;
  percentage: number;
}

export interface DistrictCandidateBreakdown {
  candidate: CandidateConfig;
  votes: number;
  percentage: number;
}

export interface DistrictSummary {
  district: string;
  hi: string;
  slug: string;
  region: RegionId;
  total: number;
  hasEnoughData: boolean;
  leader: {
    candidateId: CandidateId;
    nameEn: string;
    nameHi: string;
    party: string;
    partyColor: string;
    percentage: number;
  } | null;
}

export interface DistrictDetailResult {
  district: string;
  hi: string;
  slug: string;
  region: RegionId;
  total: number;
  hasEnoughData: boolean;
  breakdown: DistrictCandidateBreakdown[];
}

/**
 * Largest-remainder rounding to tenths (0.1%) so percentages always sum to 100.0%.
 */
export function allocatePercentagesTenths(counts: number[]): number[] {
  const sum = counts.reduce((acc, n) => acc + n, 0);
  if (sum <= 0) {
    return counts.map(() => 0);
  }
  const exactTenths = counts.map((c) => (c * 1000) / sum);
  const floored = exactTenths.map((v) => Math.floor(v));
  let remainder = 1000 - floored.reduce((acc, v) => acc + v, 0);

  const order = exactTenths
    .map((v, idx) => ({ idx, frac: v - floored[idx], raw: counts[idx] }))
    .sort((a, b) => {
      if (b.frac !== a.frac) return b.frac - a.frac;
      return b.raw - a.raw;
    });

  for (let i = 0; i < remainder; i++) {
    floored[order[i % order.length].idx] += 1;
  }

  return floored.map((t) => Number((t / 10).toFixed(1)));
}

export function computeLeaderboard(
  verifiedCounts: Record<string, number>,
  baselineCounts: Record<string, number>
): LeaderboardEntry[] {
  const rows = CANDIDATES.map((candidate) => {
    const verifiedVotes = Math.max(0, Math.floor(verifiedCounts[candidate.id] ?? 0));
    const baselineVotes = Math.max(0, Math.floor(baselineCounts[candidate.id] ?? 0));
    const totalVotes = verifiedVotes + baselineVotes;
    return {
      candidate,
      verifiedVotes,
      baselineVotes,
      totalVotes,
    };
  });

  rows.sort((a, b) => {
    if (b.totalVotes !== a.totalVotes) return b.totalVotes - a.totalVotes;
    return a.candidate.name.en.localeCompare(b.candidate.name.en);
  });

  const percentages = allocatePercentagesTenths(rows.map((r) => r.totalVotes));

  return rows.map((row, idx) => ({
    rank: idx + 1,
    candidate: row.candidate,
    verifiedVotes: row.verifiedVotes,
    baselineVotes: row.baselineVotes,
    totalVotes: row.totalVotes,
    percentage: percentages[idx],
  }));
}

export function buildDistrictSummary(
  meta: DistrictMeta,
  countsMap: Record<string, number> | undefined
): DistrictSummary {
  const counts = CANDIDATES.map((c) => Math.max(0, Math.floor(countsMap?.[c.id] ?? 0)));
  const total = counts.reduce((acc, v) => acc + v, 0);
  const hasEnoughData = total >= MIN_DISTRICT_SAMPLE;

  if (!hasEnoughData) {
    return {
      district: meta.name,
      hi: meta.hi,
      slug: meta.slug,
      region: meta.region,
      total,
      hasEnoughData: false,
      leader: null,
    };
  }

  const percentages = allocatePercentagesTenths(counts);
  let bestIdx = 0;
  for (let i = 1; i < counts.length; i++) {
    if (counts[i] > counts[bestIdx]) {
      bestIdx = i;
    }
  }
  const leaderCand = CANDIDATES[bestIdx];

  return {
    district: meta.name,
    hi: meta.hi,
    slug: meta.slug,
    region: meta.region,
    total,
    hasEnoughData: true,
    leader: {
      candidateId: leaderCand.id,
      nameEn: leaderCand.name.en,
      nameHi: leaderCand.name.hi,
      party: leaderCand.party,
      partyColor: leaderCand.partyColor,
      percentage: percentages[bestIdx],
    },
  };
}

export function buildDistrictDetail(
  meta: DistrictMeta,
  countsMap: Record<string, number> | undefined
): DistrictDetailResult {
  const rawRows = CANDIDATES.map((candidate) => ({
    candidate,
    votes: Math.max(0, Math.floor(countsMap?.[candidate.id] ?? 0)),
  }));
  const total = rawRows.reduce((acc, r) => acc + r.votes, 0);
  const hasEnoughData = total >= MIN_DISTRICT_SAMPLE;

  rawRows.sort((a, b) => {
    if (b.votes !== a.votes) return b.votes - a.votes;
    return a.candidate.name.en.localeCompare(b.candidate.name.en);
  });

  const percentages = hasEnoughData
    ? allocatePercentagesTenths(rawRows.map((r) => r.votes))
    : rawRows.map(() => 0);

  return {
    district: meta.name,
    hi: meta.hi,
    slug: meta.slug,
    region: meta.region,
    total,
    hasEnoughData,
    breakdown: rawRows.map((row, idx) => ({
      candidate: row.candidate,
      votes: row.votes,
      percentage: percentages[idx],
    })),
  };
}

export function computePartyLeadCounts(summaries: DistrictSummary[]) {
  const counts: Record<string, { party: string; partyColor: string; count: number }> = {};
  for (const s of summaries) {
    if (!s.hasEnoughData || !s.leader) continue;
    const key = s.leader.party;
    if (!counts[key]) {
      counts[key] = { party: key, partyColor: s.leader.partyColor, count: 0 };
    }
    counts[key].count += 1;
  }
  return Object.values(counts).sort((a, b) => b.count - a.count);
}

export function getAllDistrictCount(): number {
  return DISTRICTS.length;
}

export function getTopDistrictsByVotes(
  districts: DistrictSummary[],
  limit = 3
): DistrictSummary[] {
  return [...districts]
    .sort((a, b) => {
      if (b.total !== a.total) return b.total - a.total;
      return a.district.localeCompare(b.district);
    })
    .slice(0, Math.max(0, limit));
}

export function buildVoteShareData(
  lang: 'en' | 'hi',
  url: string
): { title: string; text: string; url: string } {
  return {
    title: 'Janmat',
    text:
      lang === 'hi'
        ? 'मैंने जनमत · यूपी 2027 पोल में वोट दिया। आप भी वोट दें:'
        : 'I voted on Janmat · UP 2027 poll. Cast your vote:',
    url,
  };
}

