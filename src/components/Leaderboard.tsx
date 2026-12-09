import { ChevronRight, RefreshCw } from 'lucide-react';
import { CandidateAvatar } from './CandidateAvatar.tsx';
import { COPY, type Lang } from '../i18n/translations.ts';
import type { CandidateConfig } from '../config/candidates.ts';
import type { LeaderboardEntry } from '../utils/pollMath.ts';

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  loading: boolean;
  error: string | null;
  hasVoted: boolean;
  lang: Lang;
  onRetry: () => void;
  onOpenProfile: (candidate: CandidateConfig) => void;
  onVote: (candidate: CandidateConfig) => void;
}

function formatNumber(n: number): string {
  return n.toLocaleString('en-IN');
}

export function Leaderboard({
  entries,
  loading,
  error,
  hasVoted,
  lang,
  onRetry,
  onOpenProfile,
  onVote,
}: LeaderboardProps) {
  const t = COPY[lang];

  if (loading && entries.length === 0) {
    return (
      <section
        id="leaderboard"
        aria-label={t.navLeaderboard}
        className="space-y-3.5 animate-section-fade"
        aria-busy="true"
      >
        <div className="bg-white rounded-[20px] p-5 shadow-[0_2px_14px_rgba(16,24,40,0.05)] animate-pulse">
          <div className="w-14 h-6 bg-[#f6f7fb] rounded-md mx-auto mb-4" />
          <div className="w-20 h-20 bg-[#f6f7fb] rounded-full mx-auto mb-3" />
          <div className="w-40 h-5 bg-[#f6f7fb] rounded mx-auto mb-2" />
          <div className="w-28 h-4 bg-[#f6f7fb] rounded mx-auto mb-4" />
          <div className="w-full h-11 bg-[#f6f7fb] rounded-[11px]" />
        </div>
        <div className="grid grid-cols-2 gap-3.5">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="bg-white rounded-[18px] p-4 shadow-[0_2px_14px_rgba(16,24,40,0.05)] animate-pulse h-56"
            />
          ))}
        </div>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="bg-white rounded-[16px] p-4 shadow-[0_2px_14px_rgba(16,24,40,0.05)] animate-pulse h-20"
          />
        ))}
      </section>
    );
  }

  if (error && entries.length === 0) {
    return (
      <section
        id="leaderboard"
        className="bg-white rounded-[20px] p-6 text-center shadow-[0_2px_14px_rgba(16,24,40,0.05)] animate-section-fade"
      >
        <p className="text-[15px] text-[#101828] font-normal mb-4">{t.errorLoadResults}</p>
        <button
          type="button"
          onClick={onRetry}
          className="min-h-[44px] px-5 rounded-[11px] bg-[#2563eb] text-white text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#1d4ed8] transition-colors"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>{t.retryLabel}</span>
        </button>
      </section>
    );
  }

  if (entries.length === 0) {
    return (
      <section
        id="leaderboard"
        className="bg-white rounded-[20px] p-6 text-center shadow-[0_2px_14px_rgba(16,24,40,0.05)] animate-section-fade"
      >
        <p className="text-[15px] text-[#667085] font-normal mb-4">{t.emptyLeaderboard}</p>
        <button
          type="button"
          onClick={onRetry}
          className="min-h-[44px] px-5 rounded-[11px] bg-[#2563eb] text-white text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#1d4ed8] transition-colors"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>{t.retryLabel}</span>
        </button>
      </section>
    );
  }

  const first = entries[0];
  const secondThird = entries.slice(1, 3);
  const rest = entries.slice(3);

  return (
    <section
      id="leaderboard"
      aria-label={t.navLeaderboard}
      className="space-y-3.5 animate-section-fade"
    >
      {/* Rank #1: Large centered card (max 2 font weights: font-bold + font-normal) */}
      {first && (
        <article
          data-testid="leaderboard-rank-1"
          className="bg-white rounded-[20px] p-5 shadow-[0_2px_16px_rgba(16,24,40,0.06)] text-center flex flex-col items-center"
        >
          <div className="inline-flex items-center px-3 py-1 rounded-[10px] brand-gradient-bg text-white text-xs font-bold tracking-tight mb-4">
            #1
          </div>

          <button
            type="button"
            onClick={() => onOpenProfile(first.candidate)}
            aria-label={`${first.candidate.name[lang]} — ${t.profileLink}`}
            className="group flex flex-col items-center rounded-2xl p-1"
          >
            <CandidateAvatar candidate={first.candidate} size="lg" lang={lang} />
            <h2 className="mt-3.5 text-xl font-bold text-[#101828] group-hover:text-[#2563eb] transition-colors">
              {first.candidate.name[lang]}
            </h2>
          </button>

          <p className="text-[15px] font-normal text-[#667085] mt-0.5">{first.candidate.party}</p>

          <div className="mt-3 flex items-baseline justify-center gap-2 tabular-nums">
            <span className="text-3xl font-bold text-[#101828]">{first.percentage.toFixed(1)}%</span>
            <span className="text-[15px] font-normal text-[#667085]">
              ({formatNumber(first.totalVotes)} {t.votesUnit})
            </span>
          </div>

          <div className="mt-5 w-full flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onOpenProfile(first.candidate)}
              className="min-h-[44px] px-4 rounded-[11px] bg-[#f6f7fb] text-sm font-bold text-[#101828] hover:bg-[#eaecf0] inline-flex items-center justify-center gap-1 transition-colors whitespace-nowrap shrink-0"
            >
              <span>{t.profileLink}</span>
              <ChevronRight className="w-4 h-4 text-[#667085]" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={hasVoted}
              onClick={() => onVote(first.candidate)}
              aria-label={
                hasVoted ? t.votedButton : `${t.voteForPrefix} ${first.candidate.name[lang]}`
              }
              className={`flex-1 min-h-[44px] px-5 rounded-[11px] text-sm font-bold transition-colors whitespace-nowrap ${
                hasVoted
                  ? 'bg-[#f2f4f7] text-[#667085] cursor-default'
                  : 'bg-[#2563eb] hover:bg-[#1d4ed8] text-white'
              }`}
            >
              {hasVoted ? t.votedButton : t.voteButton}
            </button>
          </div>
        </article>
      )}

      {/* Ranks #2 and #3: Side by side with aligned rows (max 2 font weights: font-bold + font-normal) */}
      {secondThird.length > 0 && (
        <div className="grid grid-cols-2 gap-3.5 items-stretch">
          {secondThird.map((entry) => (
            <article
              key={entry.candidate.id}
              data-testid={`leaderboard-rank-${entry.rank}`}
              className="bg-white rounded-[18px] p-4 sm:p-5 shadow-[0_2px_14px_rgba(16,24,40,0.05)] flex flex-col items-center text-center"
            >
              <div className="text-xs font-bold text-[#667085] mb-3 tabular-nums">
                #{entry.rank}
              </div>

              <button
                type="button"
                onClick={() => onOpenProfile(entry.candidate)}
                aria-label={`${entry.candidate.name[lang]} — ${t.profileLink}`}
                className="group flex flex-col items-center w-full"
              >
                <CandidateAvatar candidate={entry.candidate} size="md" lang={lang} />
                <h2 className="mt-3 text-[15px] font-bold text-[#101828] leading-snug min-h-[42px] flex items-center justify-center group-hover:text-[#2563eb] transition-colors">
                  {entry.candidate.name[lang]}
                </h2>
              </button>

              <p className="text-xs font-normal text-[#667085] min-h-[32px] flex items-center justify-center">
                {entry.candidate.party}
              </p>

              <div className="mt-2 tabular-nums">
                <div className="text-xl font-bold text-[#101828]">
                  {entry.percentage.toFixed(1)}%
                </div>
                <div className="text-xs font-normal text-[#667085]">
                  {formatNumber(entry.totalVotes)} {t.votesUnit}
                </div>
              </div>

              <div className="mt-auto pt-3.5 w-full flex flex-col gap-1.5">
                <button
                  type="button"
                  disabled={hasVoted}
                  onClick={() => onVote(entry.candidate)}
                  aria-label={
                    hasVoted ? t.votedButton : `${t.voteForPrefix} ${entry.candidate.name[lang]}`
                  }
                  className={`w-full min-h-[44px] px-3 rounded-[11px] text-sm font-bold transition-colors whitespace-nowrap ${
                    hasVoted
                      ? 'bg-[#f2f4f7] text-[#667085] cursor-default'
                      : 'bg-[#2563eb] hover:bg-[#1d4ed8] text-white'
                  }`}
                >
                  {hasVoted ? t.votedButton : t.voteButton}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenProfile(entry.candidate)}
                  className="w-full min-h-[44px] px-2 rounded-[10px] text-xs font-bold text-[#667085] hover:text-[#101828] hover:bg-[#f6f7fb] inline-flex items-center justify-center gap-0.5 transition-colors whitespace-nowrap"
                >
                  <span>{t.profileLink}</span>
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Ranks #4 and below: Compact rows (max 2 font weights: font-bold + font-normal) */}
      {rest.length > 0 && (
        <div className="space-y-3">
          {rest.map((entry) => (
            <article
              key={entry.candidate.id}
              data-testid={`leaderboard-rank-${entry.rank}`}
              className="bg-white rounded-[16px] p-4 shadow-[0_2px_12px_rgba(16,24,40,0.05)] flex items-center gap-3"
            >
              <span className="w-6 text-center text-xs font-bold text-[#667085] tabular-nums shrink-0">
                #{entry.rank}
              </span>

              <button
                type="button"
                onClick={() => onOpenProfile(entry.candidate)}
                aria-label={`${entry.candidate.name[lang]} — ${t.profileLink}`}
                className="shrink-0 rounded-full"
              >
                <CandidateAvatar candidate={entry.candidate} size="sm" lang={lang} />
              </button>

              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => onOpenProfile(entry.candidate)}
                  className="text-left block w-full group"
                >
                  <h2 className="text-[15px] font-bold text-[#101828] truncate group-hover:text-[#2563eb] transition-colors">
                    {entry.candidate.name[lang]}
                  </h2>
                </button>
                <div className="text-xs font-normal text-[#667085] truncate">
                  {entry.candidate.party}
                </div>
                <div className="mt-1 flex items-center gap-3 text-xs tabular-nums">
                  <span className="font-bold text-[#101828]">
                    {entry.percentage.toFixed(1)}%
                  </span>
                  <span className="font-normal text-[#667085]">
                    {formatNumber(entry.totalVotes)} {t.votesUnit}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenProfile(entry.candidate)}
                    className="text-[#2563eb] font-bold inline-flex items-center hover:underline py-1"
                  >
                    <span>{t.profileLink}</span>
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                disabled={hasVoted}
                onClick={() => onVote(entry.candidate)}
                aria-label={
                  hasVoted ? t.votedButton : `${t.voteForPrefix} ${entry.candidate.name[lang]}`
                }
                className={`min-h-[44px] px-4 rounded-[11px] text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${
                  hasVoted
                    ? 'bg-[#f2f4f7] text-[#667085] cursor-default'
                    : 'bg-[#2563eb] hover:bg-[#1d4ed8] text-white'
                }`}
              >
                {hasVoted ? t.votedButton : t.voteButton}
              </button>
            </article>
          ))}
        </div>
      )}

    </section>
  );
}
