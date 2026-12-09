import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { CANDIDATES } from '../config/candidates.ts';
import { COPY, type Lang } from '../i18n/translations.ts';
import type { InfoSectionKey } from './Header.tsx';

interface InfoModalProps {
  section: InfoSectionKey | null;
  lang: Lang;
  onClose: () => void;
}

export function InfoModal({ section, lang, onClose }: InfoModalProps) {
  const t = COPY[lang];
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!section) return;
    closeBtnRef.current?.focus();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [section, onClose]);

  if (!section) return null;

  const content = t.infoPages[section];
  const aboutPage = section === 'about' ? t.infoPages.about : null;
  const candidateCredits =
    section === 'about'
      ? CANDIDATES.filter((c) => c.imageUrl.trim() && c.photoCredit)
      : [];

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
        aria-labelledby="info-modal-title"
        className="w-full max-w-[600px] max-h-[85vh] bg-white rounded-t-[20px] sm:rounded-[20px] border border-[#e4e7ec] shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="px-5 py-3.5 border-b border-[#e4e7ec] flex items-center justify-between shrink-0">
          <h2 id="info-modal-title" className="text-base font-bold text-[#101828]">
            {content.title}
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t.closeLabel}
            className="min-h-[44px] min-w-[44px] rounded-[11px] text-[#667085] hover:text-[#101828] hover:bg-[#f6f7fb] flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-3 text-sm text-[#101828] leading-relaxed">
          {content.paragraphs.map((p, idx) => (
            <p key={idx} className="text-[#475467]">
              {p}
            </p>
          ))}

          {aboutPage && (
            <p className="pt-3 mt-3 border-t border-[#e4e7ec] text-xs text-[#667085] leading-relaxed">
              <span className="font-semibold text-[#101828]">{aboutPage.photoCreditsLabel}: </span>
              {candidateCredits.length > 0
                ? candidateCredits.map((c, idx) => (
                    <span key={c.id}>
                      {idx > 0 ? ' · ' : ''}
                      {c.name[lang]} (
                      <a
                        href={c.photoCredit!.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-[#2563eb] focus-visible:outline-2 focus-visible:outline-[#2563eb]"
                      >
                        {c.photoCredit!.author}
                      </a>
                      , {c.photoCredit!.license})
                    </span>
                  ))
                : aboutPage.photoCreditsText}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
