import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, Check } from 'lucide-react';
import './firebase.ts';
import { Header, type InfoSectionKey } from './components/Header.tsx';
import { Leaderboard } from './components/Leaderboard.tsx';
import { HomeDistrictSnapshot } from './components/HomeDistrictSnapshot.tsx';
import { CandidateProfileSheet } from './components/CandidateProfileSheet.tsx';
import { VoteSheet } from './components/VoteSheet.tsx';
import { DistrictResultsView } from './components/DistrictResultsView.tsx';
import { InfoModal } from './components/InfoModal.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { COPY, type Lang } from './i18n/translations.ts';
import type { CandidateConfig } from './config/candidates.ts';
import { findDistrict } from './config/districts.ts';
import type {
  DistrictDetailResult,
  DistrictSummary,
  LeaderboardEntry,
} from './utils/pollMath.ts';
import type { ResultsPayload } from './server/firestoreStore.ts';

const LANG_STORAGE_KEY = 'janmat_lang';
const VOTED_STORAGE_KEY = 'janmat_voted';
const VOTED_DISTRICT_STORAGE_KEY = 'janmat_voted_district';
const AUTO_REFRESH_MS = 60_000;

function readInitialLang(): Lang {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    return saved === 'hi' ? 'hi' : 'en';
  } catch {
    return 'en';
  }
}

function readInitialVoted(): boolean {
  try {
    return window.localStorage.getItem(VOTED_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function readInitialVotedDistrict(): string | null {
  try {
    const slug = window.localStorage.getItem(VOTED_DISTRICT_STORAGE_KEY);
    if (!slug) return null;
    return findDistrict(slug)?.slug ?? null;
  } catch {
    return null;
  }
}

function formatUpdatedTime(iso: string | null, lang: Lang): string {
  if (!iso) return '—';
  try {
    const date = new Date(iso);
    return date.toLocaleTimeString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return '—';
  }
}

export default function App() {
  const [lang, setLang] = useState<Lang>(readInitialLang);
  const [hasVoted, setHasVoted] = useState<boolean>(readInitialVoted);
  const [menuOpen, setMenuOpen] = useState(false);

  // Leaderboard state
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(false);

  // Home District Snapshot state
  const [districts, setDistricts] = useState<DistrictSummary[]>([]);
  const [districtsLoading, setDistrictsLoading] = useState(true);
  const [districtsError, setDistrictsError] = useState<string | null>(null);
  const [snapshotSlug, setSnapshotSlug] = useState<string | null>(readInitialVotedDistrict);
  const [snapshotDetail, setSnapshotDetail] = useState<DistrictDetailResult | null>(null);
  const [snapshotDetailLoading, setSnapshotDetailLoading] = useState(false);
  const [snapshotDetailError, setSnapshotDetailError] = useState<string | null>(null);

  // Modals / Sheets
  const [profileCandidate, setProfileCandidate] = useState<CandidateConfig | null>(null);
  const [voteCandidate, setVoteCandidate] = useState<CandidateConfig | null>(null);
  const [districtsOpen, setDistrictsOpen] = useState(false);
  const [districtsInitialSlug, setDistrictsInitialSlug] = useState<string | null>(null);
  const [infoSection, setInfoSection] = useState<InfoSectionKey | null>(null);

  const t = COPY[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [lang]);

  const fetchResults = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setError(null);
    }
    try {
      const res = await fetch('/api/results');
      if (!res.ok) throw new Error('Failed to fetch results');
      const data = (await res.json()) as ResultsPayload;
      setEntries(data.leaderboard || []);
      setUpdatedAt(data.updatedAt || new Date().toISOString());
      setError(null);
      setIsOffline(false);
    } catch {
      setIsOffline(true);
      if (!silent) {
        setError('Failed to load');
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, []);

  const fetchDistricts = useCallback(async (silent = false) => {
    if (!silent) {
      setDistrictsLoading(true);
      setDistrictsError(null);
    }
    try {
      const res = await fetch('/api/districts');
      if (!res.ok) throw new Error('Failed to fetch districts');
      const data = (await res.json()) as { districts?: DistrictSummary[] };
      setDistricts(data.districts || []);
      setDistrictsError(null);
    } catch {
      if (!silent) {
        setDistrictsError('Failed to load districts');
      }
    } finally {
      if (!silent) {
        setDistrictsLoading(false);
      }
    }
  }, []);

  const fetchSnapshotDetail = useCallback(async (slug: string, silent = false) => {
    if (!silent) {
      setSnapshotDetailLoading(true);
      setSnapshotDetailError(null);
    }
    try {
      const res = await fetch(`/api/districts/${encodeURIComponent(slug)}`);
      if (!res.ok) throw new Error('Failed to fetch district detail');
      const data = (await res.json()) as DistrictDetailResult;
      setSnapshotDetail(data);
      setSnapshotDetailError(null);
    } catch {
      if (!silent) {
        setSnapshotDetailError('Failed to load district detail');
      }
    } finally {
      if (!silent) {
        setSnapshotDetailLoading(false);
      }
    }
  }, []);

  // Initial load
  useEffect(() => {
    void fetchResults(false);
    void fetchDistricts(false);
  }, [fetchResults, fetchDistricts]);

  // Fetch district detail whenever snapshot selection changes
  useEffect(() => {
    if (!snapshotSlug) {
      setSnapshotDetail(null);
      setSnapshotDetailError(null);
      setSnapshotDetailLoading(false);
      return;
    }
    setSnapshotDetail(null);
    void fetchSnapshotDetail(snapshotSlug, false);
  }, [snapshotSlug, fetchSnapshotDetail]);

  // Auto-refresh leaderboard and district data every 60 seconds without flash,
  // and retry every 10 seconds while offline until data returns.
  useEffect(() => {
    const delayMs = isOffline ? 10_000 : AUTO_REFRESH_MS;
    const intervalId = window.setInterval(() => {
      void fetchResults(true);
      void fetchDistricts(true);
      if (snapshotSlug) {
        void fetchSnapshotDetail(snapshotSlug, true);
      }
    }, delayMs);

    return () => window.clearInterval(intervalId);
  }, [fetchResults, fetchDistricts, fetchSnapshotDetail, snapshotSlug, isOffline]);

  const scrollToLeaderboard = () => {
    const el = document.getElementById('leaderboard');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenDistricts = (slug?: string | null) => {
    setDistrictsInitialSlug(slug ?? null);
    setDistrictsOpen(true);
  };

  const handleVoteSuccess = (nextResults: ResultsPayload, votedDistrictSlug: string) => {
    setEntries(nextResults.leaderboard);
    setUpdatedAt(nextResults.updatedAt);
    setHasVoted(true);
    setSnapshotSlug(votedDistrictSlug);

    try {
      window.localStorage.setItem(VOTED_STORAGE_KEY, '1');
      window.localStorage.setItem(VOTED_DISTRICT_STORAGE_KEY, votedDistrictSlug);
    } catch {
      // Ignore storage errors
    }

    void fetchDistricts(true);
    void fetchSnapshotDetail(votedDistrictSlug, true);
  };

  return (
    <ErrorBoundary>
      <div id="top" className="min-h-screen bg-[#f6f7fb] text-[#101828] flex flex-col">
        <Header
          lang={lang}
          menuOpen={menuOpen}
          onToggleMenu={() => setMenuOpen((prev) => !prev)}
          onCloseMenu={() => setMenuOpen(false)}
          onNavigateLeaderboard={scrollToLeaderboard}
          onOpenDistricts={() => handleOpenDistricts(null)}
          onOpenInfo={(sec) => setInfoSection(sec)}
          onChangeLang={(next) => setLang(next)}
        />

        {/* Strictly 3 home sections: Hero, Leaderboard, District Snapshot */}
        <main className="flex-1 w-full max-w-[600px] mx-auto px-4 pt-8 pb-12 space-y-11 sm:space-y-14">
          {/* 1. Hero Section */}
          <section aria-labelledby="hero-heading" className="text-center space-y-4 animate-section-fade">
            {(() => {
              const formattedTime = formatUpdatedTime(updatedAt, lang);
              const pillAriaLabel = isOffline
                ? t.offlineRetrying
                : `${t.liveAriaPrefix} ${formattedTime}`;
              return (
                <div
                  role="status"
                  aria-live="polite"
                  aria-label={pillAriaLabel}
                  data-testid="live-status-pill"
                  className={`inline-flex items-center justify-center gap-2 px-3 min-[400px]:px-3.5 py-1.5 rounded-full text-[11px] min-[400px]:text-xs whitespace-nowrap max-w-full transition-colors ${
                    isOffline
                      ? 'bg-[#f2f4f7] text-[#667085]'
                      : 'bg-[#eff4ff] text-[#2563eb]'
                  }`}
                >
                  {isOffline ? (
                    <>
                      <span
                        data-testid="live-status-dot"
                        className="inline-flex h-2 w-2 rounded-full bg-[#98a2b3] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="font-medium">{t.offlineRetrying}</span>
                    </>
                  ) : (
                    <>
                      <span
                        data-testid="live-status-dot"
                        className="relative flex h-2 w-2 shrink-0"
                        aria-hidden="true"
                      >
                        <span className="live-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#12b76a]" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-[#12b76a]" />
                      </span>
                      <span className="font-bold uppercase tracking-wider shrink-0">
                        {t.liveLabel}
                      </span>
                      <span
                        className="hidden min-[340px]:inline-block w-px h-3 bg-[#2563eb]/25 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="font-normal tabular-nums truncate">
                        {t.pollOpen} · {t.updatedLabel} {formattedTime}
                      </span>
                    </>
                  )}
                </div>
              );
            })()}

            <h1
              id="hero-heading"
              className="text-[clamp(32px,9vw,44px)] font-bold tracking-[-0.025em] leading-[1.12] text-[#101828] text-balance"
            >
              {t.heroHeadingPrefix}
              <span className="brand-gradient-text">{t.heroHeadingHighlight}</span>
              {t.heroHeadingSuffix}
            </h1>

            <p className="text-[15px] sm:text-[16px] text-[#667085] max-w-[440px] mx-auto leading-relaxed">
              {t.heroSubtext}
            </p>

            <div className="pt-1 flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={scrollToLeaderboard}
                className="min-h-[44px] px-5 rounded-[11px] bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-[15px] font-semibold inline-flex items-center justify-center gap-1.5 shadow-xs transition-colors"
              >
                <span>{t.heroCta}</span>
                <ArrowDown className="w-4 h-4" aria-hidden="true" />
              </button>
              {hasVoted && (
                <span
                  data-testid="device-voted-pill"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#0d9488]"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.youVotedLabel}</span>
                </span>
              )}
            </div>
          </section>

          {/* 2. Leaderboard */}
          <Leaderboard
            entries={entries}
            loading={loading}
            error={error}
            hasVoted={hasVoted}
            lang={lang}
            onRetry={() => void fetchResults(false)}
            onOpenProfile={(c) => setProfileCandidate(c)}
            onVote={(c) => setVoteCandidate(c)}
          />

          {/* 3. Home District Snapshot */}
          <HomeDistrictSnapshot
            lang={lang}
            districts={districts}
            loading={districtsLoading}
            error={districtsError}
            selectedSlug={snapshotSlug}
            detail={snapshotDetail}
            detailLoading={snapshotDetailLoading}
            detailError={snapshotDetailError}
            onSelectDistrict={(slug) => setSnapshotSlug(slug)}
            onRetryDistricts={() => void fetchDistricts(false)}
            onRetryDetail={() => {
              if (snapshotSlug) void fetchSnapshotDetail(snapshotSlug, false);
            }}
            onSeeFullDistrict={(slug) => handleOpenDistricts(slug)}
          />
        </main>

        {/* Minimal Footer */}
        <footer className="w-full max-w-[600px] mx-auto px-4 pb-8 pt-6 text-center space-y-2.5">
          <nav aria-label="Footer navigation" className="flex items-center justify-center flex-wrap gap-4">
            {(['about', 'contact', 'privacy', 'terms'] as InfoSectionKey[]).map((key) => {
              const labels: Record<InfoSectionKey, string> = {
                about: t.navAbout,
                contact: t.navContact,
                privacy: t.navPrivacy,
                terms: t.navTerms,
              };
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setInfoSection(key)}
                  className="min-h-[44px] px-1.5 text-xs font-medium text-[#667085] hover:text-[#101828] transition-colors"
                >
                  {labels[key]}
                </button>
              );
            })}
          </nav>

          <p className="text-[11px] text-[#667085] leading-relaxed">{t.footerDisclaimer}</p>
        </footer>

        {/* Bottom Sheets & Full-Screen Views */}
        <CandidateProfileSheet
          candidate={profileCandidate}
          hasVoted={hasVoted}
          lang={lang}
          onClose={() => setProfileCandidate(null)}
          onVote={(c) => {
            setProfileCandidate(null);
            setVoteCandidate(c);
          }}
        />

        <VoteSheet
          candidate={voteCandidate}
          lang={lang}
          onClose={() => setVoteCandidate(null)}
          onVoteSuccess={handleVoteSuccess}
        />

        <DistrictResultsView
          open={districtsOpen}
          initialSlug={districtsInitialSlug}
          lang={lang}
          onClose={() => setDistrictsOpen(false)}
        />

        <InfoModal
          section={infoSection}
          lang={lang}
          onClose={() => setInfoSection(null)}
        />
      </div>
    </ErrorBoundary>
  );
}
