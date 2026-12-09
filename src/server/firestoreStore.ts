import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  writeBatch,
  runTransaction,
  serverTimestamp,
  Timestamp,
  type Firestore,
} from 'firebase/firestore';
import { CANDIDATES, CANDIDATE_IDS, type CandidateId } from '../config/candidates.ts';
import { DISTRICTS, findDistrict } from '../config/districts.ts';
import { BASELINE_COUNTS, SAMPLE_DISTRICT_COUNTS, getSeedVerifiedTotals } from '../config/seed.ts';
import {
  buildDistrictDetail,
  buildDistrictSummary,
  computeLeaderboard,
  computePartyLeadCounts,
  type DistrictDetailResult,
  type DistrictSummary,
  type LeaderboardEntry,
} from '../utils/pollMath.ts';

interface FirebaseAppletConfig {
  projectId: string;
  appId: string;
  apiKey: string;
  authDomain: string;
  firestoreDatabaseId: string;
  storageBucket: string;
  messagingSenderId: string;
}

function loadFirebaseConfig(): FirebaseAppletConfig {
  const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  const raw = fs.readFileSync(configPath, 'utf-8');
  return JSON.parse(raw) as FirebaseAppletConfig;
}

const firebaseConfig = loadFirebaseConfig();
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db: Firestore = getFirestore(app, firebaseConfig.firestoreDatabaseId);

function getHashSalt(): string {
  const envSalt = process.env.HASH_SALT?.trim();
  if (envSalt) return envSalt;
  // Deterministic preview fallback when HASH_SALT secret is not yet configured
  return `preview-salt-${firebaseConfig.appId}`;
}

export function hashContact(normalizedContact: string): string {
  return crypto.createHash('sha256').update(`${getHashSalt()}:${normalizedContact}`).digest('hex');
}

export function hashValue(value: string): string {
  return crypto.createHash('sha256').update(`${getHashSalt()}:${value}`).digest('hex');
}

export function safeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, 'utf-8'), Buffer.from(b, 'utf-8'));
}

let seedPromise: Promise<void> | null = null;

async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = (async () => {
      try {
        const sentinelRef = doc(db, 'meta', 'seedStatus');
        const sentinelSnap = await getDoc(sentinelRef);
        if (sentinelSnap.exists()) {
          return;
        }

        const batch = writeBatch(db);
        const verifiedTotals = getSeedVerifiedTotals();

        for (const cid of CANDIDATE_IDS) {
          batch.set(doc(db, 'candidates', cid), {
            id: cid,
            verifiedVotes: verifiedTotals[cid] ?? 0,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          batch.set(doc(db, 'baseline', cid), {
            candidateId: cid,
            count: BASELINE_COUNTS[cid] ?? 0,
            createdAt: serverTimestamp(),
          });
        }

        for (const [districtName, counts] of Object.entries(SAMPLE_DISTRICT_COUNTS)) {
          const meta = findDistrict(districtName);
          if (!meta) continue;
          const total = Object.values(counts).reduce((acc, v) => acc + v, 0);
          batch.set(doc(db, 'districtStats', meta.slug), {
            district: meta.name,
            region: meta.region,
            counts,
            total,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        batch.set(sentinelRef, {
          seeded: true,
          createdAt: serverTimestamp(),
        });

        await batch.commit();
      } catch (err) {
        // Allow retry on transient startup failure
        seedPromise = null;
        throw err;
      }
    })();
  }
  return seedPromise;
}

export interface ResultsPayload {
  updatedAt: string;
  leaderboard: LeaderboardEntry[];
  totalVerified: number;
  totalBaseline: number;
}

export interface DistrictsPayload {
  updatedAt: string;
  districts: DistrictSummary[];
  partyLeads: { party: string; partyColor: string; count: number }[];
}

const CACHE_TTL_MS = 5000;
let cachedResults: { data: ResultsPayload; expiresAt: number } | null = null;
let cachedDistricts: { data: DistrictsPayload; expiresAt: number } | null = null;

export function invalidateCaches(): void {
  cachedResults = null;
  cachedDistricts = null;
}

export async function getResults(): Promise<ResultsPayload> {
  await ensureSeeded();

  if (cachedResults && cachedResults.expiresAt > Date.now()) {
    return cachedResults.data;
  }

  const [candSnap, baseSnap] = await Promise.all([
    getDocs(collection(db, 'candidates')),
    getDocs(collection(db, 'baseline')),
  ]);

  const verifiedMap: Record<string, number> = {};
  candSnap.forEach((d) => {
    const data = d.data();
    verifiedMap[d.id] = typeof data.verifiedVotes === 'number' ? data.verifiedVotes : 0;
  });

  const baselineMap: Record<string, number> = {};
  baseSnap.forEach((d) => {
    const data = d.data();
    baselineMap[d.id] = typeof data.count === 'number' ? data.count : 0;
  });

  const leaderboard = computeLeaderboard(verifiedMap, baselineMap);
  const totalVerified = leaderboard.reduce((acc, r) => acc + r.verifiedVotes, 0);
  const totalBaseline = leaderboard.reduce((acc, r) => acc + r.baselineVotes, 0);

  const payload: ResultsPayload = {
    updatedAt: new Date().toISOString(),
    leaderboard,
    totalVerified,
    totalBaseline,
  };

  cachedResults = { data: payload, expiresAt: Date.now() + CACHE_TTL_MS };
  return payload;
}

export async function getAllDistrictResults(): Promise<DistrictsPayload> {
  await ensureSeeded();

  if (cachedDistricts && cachedDistricts.expiresAt > Date.now()) {
    return cachedDistricts.data;
  }

  const distSnap = await getDocs(collection(db, 'districtStats'));
  const statsBySlug: Record<string, Record<string, number>> = {};
  distSnap.forEach((d) => {
    const data = d.data();
    if (data && typeof data.counts === 'object' && data.counts !== null) {
      statsBySlug[d.id] = data.counts as Record<string, number>;
    }
  });

  const districts = DISTRICTS.map((meta) => buildDistrictSummary(meta, statsBySlug[meta.slug]));
  const partyLeads = computePartyLeadCounts(districts);

  const payload: DistrictsPayload = {
    updatedAt: new Date().toISOString(),
    districts,
    partyLeads,
  };

  cachedDistricts = { data: payload, expiresAt: Date.now() + CACHE_TTL_MS };
  return payload;
}

export async function getSingleDistrictResult(nameOrSlug: string): Promise<DistrictDetailResult | null> {
  await ensureSeeded();
  const meta = findDistrict(nameOrSlug);
  if (!meta) return null;

  const snap = await getDoc(doc(db, 'districtStats', meta.slug));
  const counts = snap.exists() ? (snap.data().counts as Record<string, number>) : undefined;
  return buildDistrictDetail(meta, counts);
}

export async function hasAlreadyVoted(contactHash: string): Promise<boolean> {
  await ensureSeeded();
  const voteSnap = await getDoc(doc(db, 'votes', contactHash));
  return voteSnap.exists();
}

export async function saveOtpChallenge(contactHash: string, code: string): Promise<void> {
  await ensureSeeded();
  const otpRef = doc(db, 'otpRequests', contactHash);
  const existingSnap = await getDoc(otpRef);
  const codeHash = hashValue(`${contactHash}:${code}`);
  const expiresAt = Timestamp.fromMillis(Date.now() + 5 * 60 * 1000);

  if (existingSnap.exists()) {
    await updateDoc(otpRef, {
      codeHash,
      expiresAt,
      attempts: 0,
      verified: false,
      verifiedTokenHash: '',
      updatedAt: serverTimestamp(),
    });
  } else {
    await setDoc(otpRef, {
      codeHash,
      expiresAt,
      attempts: 0,
      verified: false,
      verifiedTokenHash: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
}

export type OtpVerifyOutcome =
  | { ok: true; voteToken: string }
  | { ok: false; status: number; code: string; message: string };

export async function verifyOtpChallenge(contactHash: string, code: string): Promise<OtpVerifyOutcome> {
  await ensureSeeded();
  const otpRef = doc(db, 'otpRequests', contactHash);
  const snap = await getDoc(otpRef);

  if (!snap.exists()) {
    return { ok: false, status: 400, code: 'OTP_NOT_FOUND', message: 'Please request an OTP first.' };
  }

  const data = snap.data();
  const expiresAtMs = data.expiresAt instanceof Timestamp ? data.expiresAt.toMillis() : 0;
  if (Date.now() > expiresAtMs) {
    return { ok: false, status: 400, code: 'OTP_EXPIRED', message: 'OTP has expired. Please request a new one.' };
  }

  const attempts = typeof data.attempts === 'number' ? data.attempts : 0;
  if (attempts >= 5) {
    return {
      ok: false,
      status: 429,
      code: 'OTP_LOCKED',
      message: 'Too many invalid OTP attempts. Please request a new OTP.',
    };
  }

  const expectedHash = typeof data.codeHash === 'string' ? data.codeHash : '';
  const providedHash = hashValue(`${contactHash}:${code}`);

  if (!safeEqualHex(expectedHash, providedHash)) {
    await updateDoc(otpRef, {
      attempts: attempts + 1,
      updatedAt: serverTimestamp(),
    });
    return { ok: false, status: 400, code: 'OTP_INVALID', message: 'Incorrect 6-digit OTP code.' };
  }

  const voteToken = crypto.randomBytes(24).toString('hex');
  const verifiedTokenHash = hashValue(voteToken);

  await updateDoc(otpRef, {
    verified: true,
    verifiedTokenHash,
    updatedAt: serverTimestamp(),
  });

  return { ok: true, voteToken };
}

export type VoteCommitOutcome =
  | { ok: true; results: ResultsPayload }
  | { ok: false; status: number; code: string; message: string };

function emptyCountsMap(): Record<CandidateId, number> {
  return Object.fromEntries(CANDIDATES.map((c) => [c.id, 0])) as Record<CandidateId, number>;
}

export async function commitVerifiedVote(params: {
  contactHash: string;
  voteToken: string;
  candidateId: CandidateId;
  age: number;
  districtName: string;
}): Promise<VoteCommitOutcome> {
  await ensureSeeded();
  const districtMeta = findDistrict(params.districtName);
  if (!districtMeta) {
    return { ok: false, status: 400, code: 'INVALID_DISTRICT', message: 'Invalid district selected.' };
  }

  const otpRef = doc(db, 'otpRequests', params.contactHash);
  const voteRef = doc(db, 'votes', params.contactHash);
  const candRef = doc(db, 'candidates', params.candidateId);
  const distRef = doc(db, 'districtStats', districtMeta.slug);

  const providedTokenHash = hashValue(params.voteToken);

  try {
    await runTransaction(db, async (tx) => {
      // Phase 1: All reads first
      const [otpSnap, voteSnap, candSnap, distSnap] = await Promise.all([
        tx.get(otpRef),
        tx.get(voteRef),
        tx.get(candRef),
        tx.get(distRef),
      ]);

      if (voteSnap.exists()) {
        throw new Error('ALREADY_VOTED');
      }

      if (!otpSnap.exists()) {
        throw new Error('OTP_NOT_VERIFIED');
      }

      const otpData = otpSnap.data();
      const expiresAtMs = otpData.expiresAt instanceof Timestamp ? otpData.expiresAt.toMillis() : 0;
      const storedTokenHash = typeof otpData.verifiedTokenHash === 'string' ? otpData.verifiedTokenHash : '';

      if (!otpData.verified || !storedTokenHash || Date.now() > expiresAtMs) {
        throw new Error('OTP_NOT_VERIFIED');
      }

      if (!safeEqualHex(storedTokenHash, providedTokenHash)) {
        throw new Error('INVALID_TOKEN');
      }

      if (!candSnap.exists()) {
        throw new Error('INVALID_CANDIDATE');
      }

      const prevVerifiedVotes =
        typeof candSnap.data().verifiedVotes === 'number' ? candSnap.data().verifiedVotes : 0;

      const nextCounts = emptyCountsMap();
      let prevTotal = 0;
      if (distSnap.exists()) {
        const distData = distSnap.data();
        const rawCounts = (distData.counts ?? {}) as Record<string, number>;
        for (const cid of CANDIDATE_IDS) {
          nextCounts[cid] = typeof rawCounts[cid] === 'number' ? rawCounts[cid] : 0;
        }
        prevTotal = typeof distData.total === 'number' ? distData.total : 0;
      }
      nextCounts[params.candidateId] = (nextCounts[params.candidateId] ?? 0) + 1;

      // Phase 2: All atomic writes inside the transaction
      tx.set(voteRef, {
        candidateId: params.candidateId,
        age: params.age,
        district: districtMeta.name,
        createdAt: serverTimestamp(),
      });

      tx.update(candRef, {
        verifiedVotes: prevVerifiedVotes + 1,
        updatedAt: serverTimestamp(),
      });

      if (distSnap.exists()) {
        tx.update(distRef, {
          counts: nextCounts,
          total: prevTotal + 1,
          updatedAt: serverTimestamp(),
        });
      } else {
        tx.set(distRef, {
          district: districtMeta.name,
          region: districtMeta.region,
          counts: nextCounts,
          total: 1,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      // Consume the OTP session token so it cannot be replayed
      tx.update(otpRef, {
        verified: false,
        verifiedTokenHash: '',
        updatedAt: serverTimestamp(),
      });
    });

    invalidateCaches();
    const results = await getResults();
    return { ok: true, results };
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg === 'ALREADY_VOTED') {
      return {
        ok: false,
        status: 409,
        code: 'ALREADY_VOTED',
        message: 'A vote has already been cast using this mobile number or email.',
      };
    }
    if (msg === 'OTP_NOT_VERIFIED' || msg === 'INVALID_TOKEN') {
      return {
        ok: false,
        status: 401,
        code: 'OTP_NOT_VERIFIED',
        message: 'OTP verification expired or invalid. Please verify again.',
      };
    }
    if (msg === 'INVALID_CANDIDATE') {
      return { ok: false, status: 400, code: 'INVALID_CANDIDATE', message: 'Invalid candidate.' };
    }
    throw err;
  }
}
