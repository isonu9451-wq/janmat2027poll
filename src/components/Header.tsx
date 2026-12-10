import { useEffect, useRef, useState } from 'react';
import { Download, Menu, X } from 'lucide-react';
import { COPY, type Lang } from '../i18n/translations.ts';
import { usePWAInstall } from '../hooks/usePWAInstall.ts';

export type InfoSectionKey = 'about' | 'contact' | 'privacy' | 'terms';

interface HeaderProps {
  lang: Lang;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onCloseMenu: () => void;
  onNavigateLeaderboard: () => void;
  onOpenDistricts: () => void;
  onOpenInfo: (section: InfoSectionKey) => void;
  onChangeLang: (lang: Lang) => void;
}

export function Header({
  lang,
  menuOpen,
  onToggleMenu,
  onCloseMenu,
  onNavigateLeaderboard,
  onOpenDistricts,
  onOpenInfo,
  onChangeLang,
}: HeaderProps) {
  const t = COPY[lang];
  const containerRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIosHint, setShowIosHint] = useState(false);

  useEffect(() => {
    if (!menuOpen) {
      setShowIosHint(false);
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseMenu();
        menuBtnRef.current?.focus();
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onCloseMenu();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuOpen, onCloseMenu]);

  const showInstallOption = !isInstalled && (isInstallable || isIOS);

  return (
    <header className="sticky top-0 z-40 bg-[#f6f7fb]/92 backdrop-blur-md border-b border-[#e4e7ec]/70">
      <div
        ref={containerRef}
        className="max-w-[600px] mx-auto px-4 h-16 flex items-center justify-between relative"
      >
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-3 rounded-xl py-1 pr-2 whitespace-nowrap shrink-0"
        >
          <span
            className="w-10 h-10 rounded-full brand-gradient-bg text-white text-base font-bold flex items-center justify-center shadow-sm shrink-0"
            aria-hidden="true"
          >
            {t.logoMark}
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-[16px] font-bold tracking-tight text-[#101828]">
              {t.brandTitle}
            </span>
            <span className="text-[12px] font-normal text-[#667085]">{t.brandSubtitle}</span>
          </span>
        </a>

        <button
          ref={menuBtnRef}
          type="button"
          onClick={onToggleMenu}
          aria-expanded={menuOpen}
          aria-controls="main-nav-menu"
          aria-label={menuOpen ? t.menuCloseLabel : t.menuOpenLabel}
          className="min-h-[44px] min-w-[44px] rounded-[11px] bg-white text-[#101828] flex items-center justify-center hover:bg-[#f9fafb] transition-colors shadow-[0_1px_4px_rgba(16,24,40,0.06)] border border-[#e4e7ec]/70"
        >
          {menuOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </button>

        {menuOpen && (
          <nav
            id="main-nav-menu"
            aria-label="Main navigation"
            className="absolute right-4 top-[68px] w-64 bg-white border border-[#e4e7ec]/80 rounded-[18px] shadow-xl py-2 z-50"
          >
            <button
              type="button"
              onClick={() => {
                onCloseMenu();
                onNavigateLeaderboard();
              }}
              className="w-full min-h-[44px] px-4 text-left text-sm font-medium text-[#101828] hover:bg-[#f6f7fb] flex items-center transition-colors"
            >
              {t.navLeaderboard}
            </button>
            <button
              type="button"
              onClick={() => {
                onCloseMenu();
                onOpenDistricts();
              }}
              className="w-full min-h-[44px] px-4 text-left text-sm font-medium text-[#101828] hover:bg-[#f6f7fb] flex items-center justify-between transition-colors"
            >
              <span>{t.navDistricts}</span>
              <span className="text-xs font-semibold text-[#2563eb]">75</span>
            </button>

            <div className="my-1.5 border-t border-[#e4e7ec]" />

            {(['about', 'contact', 'privacy', 'terms'] as InfoSectionKey[]).map((key) => {
              const labelMap: Record<InfoSectionKey, string> = {
                about: t.navAbout,
                contact: t.navContact,
                privacy: t.navPrivacy,
                terms: t.navTerms,
              };
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    onCloseMenu();
                    onOpenInfo(key);
                  }}
                  className="w-full min-h-[44px] px-4 text-left text-sm text-[#667085] hover:text-[#101828] hover:bg-[#f6f7fb] flex items-center transition-colors"
                >
                  {labelMap[key]}
                </button>
              );
            })}

            {showInstallOption && (
              <>
                <div className="my-1.5 border-t border-[#e4e7ec]" />
                {isInstallable ? (
                  <button
                    type="button"
                    onClick={async () => {
                      await install();
                      onCloseMenu();
                    }}
                    className="w-full min-h-[44px] px-4 text-left text-sm font-medium text-[#2563eb] hover:bg-[#f6f7fb] flex items-center gap-2 transition-colors"
                  >
                    <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t.installAppLabel}</span>
                  </button>
                ) : (
                  <div className="px-4 py-1">
                    <button
                      type="button"
                      onClick={() => setShowIosHint((prev) => !prev)}
                      className="w-full min-h-[44px] text-left text-sm font-medium text-[#2563eb] hover:bg-[#f6f7fb] flex items-center gap-2 rounded-lg transition-colors"
                    >
                      <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{t.installAppLabel}</span>
                    </button>
                    {showIosHint && (
                      <p className="mt-1 text-xs text-[#667085] leading-snug">
                        {t.installIosInstructions}
                      </p>
                    )}
                  </div>
                )}
              </>
            )}

            <div className="my-1.5 border-t border-[#e4e7ec]" />

            <div className="px-4 py-2">
              <div className="text-xs font-medium text-[#667085] mb-2">{t.languageLabel}</div>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#f6f7fb] rounded-[11px] border border-[#e4e7ec]">
                <button
                  type="button"
                  onClick={() => {
                    onChangeLang('en');
                    onCloseMenu();
                  }}
                  aria-pressed={lang === 'en'}
                  className={`min-h-[44px] rounded-[9px] text-xs font-semibold transition-colors ${
                    lang === 'en'
                      ? 'bg-white text-[#101828] shadow-xs border border-[#e4e7ec]'
                      : 'text-[#667085] hover:text-[#101828]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onChangeLang('hi');
                    onCloseMenu();
                  }}
                  aria-pressed={lang === 'hi'}
                  className={`min-h-[44px] rounded-[9px] text-xs font-semibold transition-colors ${
                    lang === 'hi'
                      ? 'bg-white text-[#101828] shadow-xs border border-[#e4e7ec]'
                      : 'text-[#667085] hover:text-[#101828]'
                  }`}
                >
                  हिन्दी
                </button>
              </div>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
