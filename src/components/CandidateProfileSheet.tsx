import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { CandidateAvatar } from './CandidateAvatar.tsx';
import { COPY, type Lang } from '../i18n/translations.ts';
import type { CandidateConfig } from '../config/candidates.ts';

interface CandidateProfileSheetProps {
  candidate: CandidateConfig | null;
  hasVoted: boolean;
  lang: Lang;
  onClose: () => void;
  onVote: (candidate: CandidateConfig) => void;
}

export function CandidateProfileSheet({
  candidate,
  hasVoted,
  lang,
  onClose,
  onVote,
}: CandidateProfileSheetProps) {
  const t = COPY[lang];
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!candidate) return;
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [candidate, onClose]);

  if (!candidate) return null;

  const hasBioContent = Boolean(candidate.about[lang]?.trim() && candidate.timeline.length > 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#101828]/50 flex items-end sm:items-center justify-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-dialog-title"
        className="w-full max-w-[600px] max-h-[90vh] bg-white rounded-t-[20px] sm:rounded-[20px] border border-[#e4e7ec] shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Top bar */}
        <div className="px-5 pt-3.5 pb-3.5 border-b border-[#e4e7ec] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <CandidateAvatar candidate={candidate} size="md" lang={lang} />
            <div className="min-w-0">
              <h2 id="profile-dialog-title" className="text-lg font-bold text-[#101828] truncate">
                {candidate.name[lang]}
              </h2>
              <p className="text-xs font-medium text-[#667085] truncate">{candidate.party}</p>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t.closeLabel}
            className="min-h-[44px] min-w-[44px] rounded-[11px] text-[#667085] hover:text-[#101828] hover:bg-[#f6f7fb] flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable biographical body */}
        <div className="p-5 overflow-y-auto space-y-5 text-[15px]">
          {!hasBioContent ? (
            <p className="py-6 text-center text-[#667085]">{t.emptyProfile}</p>
          ) : (
            <>
              <dl className="space-y-3 border-b border-[#e4e7ec] pb-4">
                <div>
                  <dt className="text-xs font-semibold text-[#667085]">{t.bornLabel}</dt>
                  <dd className="text-[#101828] font-medium mt-0.5">{candidate.born[lang]}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-[#667085]">{t.currentRoleLabel}</dt>
                  <dd className="text-[#101828] font-medium mt-0.5">{candidate.currentRole[lang]}</dd>
                </div>
              </dl>

              <div>
                <h3 className="text-xs font-semibold text-[#667085] mb-1.5">{t.aboutSectionLabel}</h3>
                <p className="text-[#101828] leading-relaxed">{candidate.about[lang]}</p>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-[#667085] mb-2.5">{t.timelineLabel}</h3>
                <ol className="space-y-2.5 border-l border-[#e4e7ec] pl-4 ml-1">
                  {candidate.timeline.map((item) => (
                    <li key={item.year} className="relative">
                      <span
                        className="w-2 h-2 rounded-full bg-[#2563eb] absolute -left-[20.5px] top-1.5"
                        aria-hidden="true"
                      />
                      <div className="text-xs font-bold text-[#101828] tabular-nums">{item.year}</div>
                      <div className="text-[#667085] leading-snug mt-0.5 text-sm">{item[lang]}</div>
                    </li>
                  ))}
                </ol>
              </div>

              <p className="text-xs text-[#667085] leading-relaxed pt-2 border-t border-[#e4e7ec]">
                {t.profileFootnote}
              </p>
            </>
          )}
        </div>

        {/* Sticky bottom Vote CTA */}
        <div className="p-4 border-t border-[#e4e7ec] bg-white shrink-0">
          <button
            type="button"
            disabled={hasVoted}
            onClick={() => onVote(candidate)}
            className={`w-full min-h-[46px] px-5 rounded-[12px] text-sm font-bold transition-colors ${
              hasVoted
                ? 'bg-[#f2f4f7] text-[#667085] cursor-default'
                : 'bg-[#2563eb] hover:bg-[#1d4ed8] text-white'
            }`}
          >
            {hasVoted ? t.votedButton : `${t.voteForPrefix} ${candidate.name[lang]}`}
          </button>
        </div>
      </div>
    </div>
  );
}

