import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, MapPin, RefreshCw, Search, X } from 'lucide-react';
import { DISTRICTS, REGIONS } from '../config/districts.ts';
import { COPY, type Lang } from '../i18n/translations.ts';
import {
  getTopDistrictsByVotes,
  type DistrictDetailResult,
  type DistrictSummary,
} from '../utils/pollMath.ts';

interface HomeDistrictSnapshotProps {
  lang: Lang;
  districts: DistrictSummary[];
  loading: boolean;
  error: string | null;
  selectedSlug: string | null;
  detail: DistrictDetailResult | null;
  detailLoading: boolean;
  detailError: string | null;
  onSelectDistrict: (slug: string | null) => void;
  onRetryDistricts: () => void;
  onRetryDetail: () => void;
  onSeeFullDistrict: (slug: string) => void;
}

export function HomeDistrictSnapshot({
  lang,
  districts,
  loading,
  error,
  selectedSlug,
  detail,
  detailLoading,
  detailError,
  onSelectDistrict,
  onRetryDistricts,
  onRetryDetail,
  onSeeFullDistrict,
}: HomeDistrictSnapshotProps) {
  const t = COPY[lang];
  const [query, setQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);

  const selectedMeta = useMemo(
    () => DISTRICTS.find((d) => d.slug === selectedSlug) ?? null,
    [selectedSlug]
  );

  // Sync query input label when a district is selected externally (e.g. after voting)
  useEffect(() => {
    if (selectedMeta) {
      setQuery(lang === 'hi' ? selectedMeta.hi : selectedMeta.name);
      setDropdownOpen(false);
    } else {
      setQuery('');
    }
  }, [selectedMeta, lang]);

  // Close picker dropdown on Escape or outside click
  useEffect(() => {
    if (!dropdownOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropdownOpen(false);
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [dropdownOpen]);

  const matchingDistricts = useMemo(() => {
    const q = query.trim().toLowerCase();
    // If input matches the currently selected district verbatim, show full list on focus so user can easily switch
    if (
      selectedMeta &&
      (q === selectedMeta.name.toLowerCase() || q === selectedMeta.hi.toLowerCase())
    ) {
      return DISTRICTS;
    }
    if (!q) return DISTRICTS;
    return DISTRICTS.filter(
      (d) => d.name.toLowerCase().includes(q) || d.hi.includes(q) || d.region.toLowerCase().includes(q)
    );
  }, [query, selectedMeta]);

  const topDistricts = useMemo(() => getTopDistrictsByVotes(districts, 3), [districts]);

  const regionLabel = useMemo(() => {
    if (!detail) return '';
    const found = REGIONS.find((r) => r.id === detail.region);
    return found ? (lang === 'hi' ? found.hi : found.en) : detail.region;
  }, [detail, lang]);

  return (
    <section
      id="your-district"
      aria-labelledby="district-snapshot-title"
      className="animate-section-fade"
    >
      <div className="mb-3.5">
        <h2
          id="district-snapshot-title"
          className="text-[24px] font-bold tracking-tight text-[#101828]"
        >
          {t.snapshotTitle}
        </h2>
        <p className="text-[15px] font-normal text-[#667085] mt-1">{t.snapshotSubtitle}</p>
      </div>

      <div className="bg-white rounded-[20px] p-4 sm:p-5 shadow-[0_2px_14px_rgba(16,24,40,0.05)] space-y-4">
        {/* Searchable district picker */}
        <div ref={pickerRef} className="relative">
          <Search
            className="w-4 h-4 text-[#667085] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            role="combobox"
            aria-expanded={dropdownOpen}
            aria-controls="home-district-listbox"
            aria-label={t.snapshotPlaceholder}
            value={query}
            onFocus={() => setDropdownOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setDropdownOpen(true);
            }}
            placeholder={t.snapshotPlaceholder}
            className="w-full min-h-[44px] pl-10 pr-11 rounded-[11px] border border-[#e4e7ec] bg-[#f6f7fb]/60 focus:bg-white text-[15px] font-normal text-[#101828] placeholder:text-[#667085]"
          />
          {(selectedSlug || query) && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                onSelectDistrict(null);
                setDropdownOpen(false);
              }}
              aria-label={t.snapshotClear}
              className="absolute right-0 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center text-[#667085] hover:text-[#101828] rounded-[11px]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}

          {dropdownOpen && (
            <div
              id="home-district-listbox"
              role="listbox"
              aria-label={t.snapshotPlaceholder}
              className="absolute left-0 right-0 mt-1.5 max-h-60 overflow-y-auto bg-white border border-[#e4e7ec] rounded-[14px] shadow-xl z-30 divide-y divide-[#e4e7ec]/60"
            >
              {matchingDistricts.length === 0 ? (
                <div className="p-4 text-center text-sm font-normal text-[#667085]">
                  {t.noDistrictsMatch}
                </div>
              ) : (
                matchingDistricts.map((dist) => {
                  const regionObj = REGIONS.find((r) => r.id === dist.region);
                  const isActive = dist.slug === selectedSlug;
                  return (
                    <button
                      key={dist.slug}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onClick={() => {
                        onSelectDistrict(dist.slug);
                        setDropdownOpen(false);
                      }}
                      className={`w-full min-h-[44px] px-4 py-2 text-left flex items-center justify-between gap-3 hover:bg-[#f6f7fb] transition-colors ${
                        isActive ? 'bg-[#2563eb]/6' : 'bg-white'
                      }`}
                    >
                      <span className="text-sm font-bold text-[#101828] truncate">
                        {lang === 'hi' ? `${dist.hi} (${dist.name})` : dist.name}
                      </span>
                      <span className="text-xs font-normal text-[#667085] shrink-0">
                        {lang === 'hi' ? regionObj?.hi : regionObj?.en}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Body States: Loading / Error / Empty / Selected */}
        {loading && districts.length === 0 ? (
          <div className="space-y-3 animate-pulse pt-1" aria-busy="true">
            <div className="h-4 w-48 bg-[#f6f7fb] rounded" />
            <div className="flex flex-wrap gap-2">
              <div className="h-11 w-28 bg-[#f6f7fb] rounded-[10px]" />
              <div className="h-11 w-32 bg-[#f6f7fb] rounded-[10px]" />
              <div className="h-11 w-24 bg-[#f6f7fb] rounded-[10px]" />
            </div>
          </div>
        ) : error && districts.length === 0 ? (
          <div className="py-3 text-center space-y-3">
            <p className="text-[15px] font-normal text-[#667085]">{t.errorLoadDistricts}</p>
            <button
              type="button"
              onClick={onRetryDistricts}
              className="min-h-[44px] px-4 rounded-[11px] bg-[#2563eb] text-white text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#1d4ed8] transition-colors"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>{t.retryLabel}</span>
            </button>
          </div>
        ) : !selectedSlug ? (
          /* Empty State: prompt + 3 quick-pick chips */
          <div className="space-y-3 pt-0.5">
            <p className="text-[15px] font-normal text-[#667085] leading-relaxed">
              {t.snapshotEmptyPrompt}
            </p>
            {topDistricts.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {topDistricts.map((d) => (
                  <button
                    key={d.slug}
                    type="button"
                    onClick={() => onSelectDistrict(d.slug)}
                    className="min-h-[44px] px-3.5 rounded-[10px] bg-[#f6f7fb] hover:bg-[#eaecf0] text-sm font-bold text-[#101828] inline-flex items-center gap-1.5 transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#2563eb] shrink-0" aria-hidden="true" />
                    <span>{lang === 'hi' ? d.hi : d.district}</span>
                    <span className="text-xs font-normal text-[#667085] tabular-nums">
                      ({d.total.toLocaleString('en-IN')})
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : detailLoading && !detail ? (
          <div className="space-y-3 animate-pulse pt-1" aria-busy="true">
            <div className="flex justify-between">
              <div className="h-5 w-32 bg-[#f6f7fb] rounded" />
              <div className="h-5 w-24 bg-[#f6f7fb] rounded" />
            </div>
            <div className="h-3 w-full bg-[#f6f7fb] rounded-full" />
            <div className="space-y-2 pt-1">
              <div className="h-5 w-full bg-[#f6f7fb] rounded" />
              <div className="h-5 w-full bg-[#f6f7fb] rounded" />
              <div className="h-5 w-full bg-[#f6f7fb] rounded" />
            </div>
          </div>
        ) : detailError && !detail ? (
          <div className="py-3 text-center space-y-3">
            <p className="text-[15px] font-normal text-[#667085]">{t.errorLoadDistricts}</p>
            <button
              type="button"
              onClick={onRetryDetail}
              className="min-h-[44px] px-4 rounded-[11px] bg-[#2563eb] text-white text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#1d4ed8] transition-colors"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>{t.retryLabel}</span>
            </button>
          </div>
        ) : detail ? (
          /* Selected State */
          <div className="space-y-4 pt-1">
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <div className="text-base font-bold text-[#101828]">
                  {lang === 'hi' ? detail.hi : detail.district}
                </div>
                <div className="text-xs font-normal text-[#667085] mt-0.5">{regionLabel}</div>
              </div>
              <div className="text-right tabular-nums shrink-0">
                <span className="text-sm font-bold text-[#101828]">
                  {detail.total.toLocaleString('en-IN')}
                </span>{' '}
                <span className="text-xs font-normal text-[#667085]">{t.verifiedVotesLabel}</span>
              </div>
            </div>

            {!detail.hasEnoughData ? (
              <div className="rounded-[12px] bg-[#f6f7fb] p-4 text-center">
                <div className="text-[15px] font-bold text-[#101828]">
                  {t.notEnoughVotesYet}
                </div>
                <div className="text-xs font-normal text-[#667085] mt-1 tabular-nums">
                  {detail.total.toLocaleString('en-IN')} / 50 {t.verifiedVotesLabel}
                </div>
              </div>
            ) : (
              <>
                {/* One stacked horizontal bar in party colors */}
                <div
                  className="h-3 w-full rounded-full overflow-hidden flex bg-[#f2f4f7]"
                  role="img"
                  aria-label={detail.breakdown
                    .slice(0, 3)
                    .map((r) => `${r.candidate.name[lang]} ${r.percentage.toFixed(1)}%`)
                    .join(', ')}
                >
                  {detail.breakdown.map((row) =>
                    row.percentage > 0 ? (
                      <div
                        key={row.candidate.id}
                        style={{
                          width: `${row.percentage}%`,
                          backgroundColor: row.candidate.partyColor,
                        }}
                        title={`${row.candidate.name[lang]}: ${row.percentage.toFixed(1)}%`}
                      />
                    ) : null
                  )}
                </div>

                {/* Top 3 candidates */}
                <ul className="space-y-2.5">
                  {detail.breakdown.slice(0, 3).map((row) => (
                    <li
                      key={row.candidate.id}
                      className="flex items-center justify-between gap-3 text-[15px]"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: row.candidate.partyColor }}
                          aria-hidden="true"
                        />
                        <span className="font-normal text-[#101828] truncate">
                          {row.candidate.name[lang]}
                        </span>
                      </div>
                      <span className="font-bold text-[#101828] tabular-nums shrink-0">
                        {row.percentage.toFixed(1)}%
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}

            <button
              type="button"
              onClick={() => onSeeFullDistrict(detail.slug)}
              className="min-h-[44px] inline-flex items-center gap-1 text-sm font-bold text-[#2563eb] hover:underline -ml-1 px-1 rounded-lg"
            >
              <span>{t.snapshotSeeFull}</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>

      <p className="text-xs font-normal text-[#667085] mt-2.5 px-1">{t.snapshotNote}</p>
    </section>
  );
}
