import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronRight, Search } from 'lucide-react';
import { COPY, type Lang } from '../i18n/translations.ts';
import { REGIONS, type RegionId } from '../config/districts.ts';
import type { DistrictDetailResult, DistrictSummary } from '../utils/pollMath.ts';

interface DistrictResultsViewProps {
  open: boolean;
  initialSlug?: string | null;
  lang: Lang;
  onClose: () => void;
}

type SortMode = 'az' | 'votes';

export function DistrictResultsView({
  open,
  initialSlug = null,
  lang,
  onClose,
}: DistrictResultsViewProps) {
  const t = COPY[lang];
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [districts, setDistricts] = useState<DistrictSummary[]>([]);
  const [partyLeads, setPartyLeads] = useState<
    { party: string; partyColor: string; count: number }[]
  >([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<RegionId | 'All'>('All');
  const [sortMode, setSortMode] = useState<SortMode>('az');

  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detail, setDetail] = useState<DistrictDetailResult | null>(null);

  const backBtnRef = useRef<HTMLButtonElement>(null);

  const loadDistricts = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/districts');
      if (!res.ok) throw new Error('Failed to load');
      const data = (await res.json()) as {
        districts: DistrictSummary[];
        partyLeads: { party: string; partyColor: string; count: number }[];
      };
      setDistricts(data.districts || []);
      setPartyLeads(data.partyLeads || []);
    } catch {
      setError(t.errorLoadResults);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    void loadDistricts();
    if (initialSlug) {
      void handleOpenDetail(initialSlug);
    } else {
      setSelectedSlug(null);
      setDetail(null);
    }
    setTimeout(() => backBtnRef.current?.focus(), 50);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialSlug]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedSlug) {
          setSelectedSlug(null);
          setDetail(null);
        } else {
          onClose();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, selectedSlug, onClose]);

  const handleOpenDetail = async (slug: string) => {
    setSelectedSlug(slug);
    setDetailLoading(true);
    setDetail(null);
    try {
      const res = await fetch(`/api/districts/${encodeURIComponent(slug)}`);
      if (!res.ok) throw new Error('Failed to load detail');
      const data = (await res.json()) as DistrictDetailResult;
      setDetail(data);
    } catch {
      setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = districts.filter((d) => {
      if (regionFilter !== 'All' && d.region !== regionFilter) return false;
      if (!q) return true;
      return d.district.toLowerCase().includes(q) || d.hi.includes(q);
    });

    if (sortMode === 'votes') {
      return [...list].sort((a, b) => {
        if (b.total !== a.total) return b.total - a.total;
        return a.district.localeCompare(b.district);
      });
    }
    return [...list].sort((a, b) => a.district.localeCompare(b.district));
  }, [districts, searchQuery, regionFilter, sortMode]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.districtResultsTitle}
      className="fixed inset-0 z-50 bg-[#f6f7fb] flex flex-col overflow-hidden"
    >
      {/* Top Bar */}
      <header className="sticky top-0 z-10 bg-white border-b border-[#e4e7ec]">
        <div className="max-w-[600px] mx-auto px-4 h-16 flex items-center gap-3">
          <button
            ref={backBtnRef}
            type="button"
            onClick={() => {
              if (selectedSlug) {
                setSelectedSlug(null);
                setDetail(null);
              } else {
                onClose();
              }
            }}
            aria-label={t.backLabel}
            className="min-h-[44px] px-2.5 -ml-2 rounded-[10px] text-sm font-semibold text-[#101828] hover:bg-[#f6f7fb] inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t.backLabel}</span>
          </button>

          <h1 className="text-base font-bold text-[#101828] truncate">
            {selectedSlug && detail
              ? lang === 'hi'
                ? detail.hi
                : detail.district
              : t.districtResultsTitle}
          </h1>
        </div>
      </header>

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-[600px] mx-auto px-4 py-5 space-y-4">
          {selectedSlug ? (
            /* DISTRICT DETAIL VIEW */
            detailLoading ? (
              <div className="space-y-3 animate-pulse">
                <div className="h-24 bg-white border border-[#e4e7ec] rounded-[18px]" />
                <div className="h-64 bg-white border border-[#e4e7ec] rounded-[18px]" />
              </div>
            ) : detail ? (
              <div className="space-y-4">
                <div className="bg-white border border-[#e4e7ec] rounded-[18px] p-4 shadow-xs">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-[#101828]">
                        {lang === 'hi' ? detail.hi : detail.district}
                      </h2>
                      <p className="text-xs font-medium text-[#667085] mt-0.5">
                        {lang === 'hi'
                          ? REGIONS.find((r) => r.id === detail.region)?.hi
                          : detail.region}
                      </p>
                    </div>
                    <div className="text-right tabular-nums">
                      <div className="text-lg font-bold text-[#101828]">
                        {detail.total.toLocaleString('en-IN')}
                      </div>
                      <div className="text-xs text-[#667085]">{t.verifiedVotesLabel}</div>
                    </div>
                  </div>
                  <p className="mt-3 pt-3 border-t border-[#e4e7ec] text-xs text-[#667085]">
                    {t.districtSourceNote}
                  </p>
                </div>

                {!detail.hasEnoughData ? (
                  <div className="bg-white border border-[#e4e7ec] rounded-[18px] p-6 text-center shadow-xs">
                    <div className="text-base font-bold text-[#101828]">
                      {t.notEnoughVotesYet}
                    </div>
                    <div className="text-sm text-[#667085] mt-1 tabular-nums">
                      {detail.total.toLocaleString('en-IN')} / 50 {t.verifiedVotesLabel}
                    </div>
                    <p className="text-xs text-[#667085] mt-3 leading-relaxed">
                      {t.districtMinSampleNote}
                    </p>
                  </div>
                ) : (
                  <div className="bg-white border border-[#e4e7ec] rounded-[18px] p-4 shadow-xs space-y-4">
                    {detail.breakdown.map((row) => (
                      <div key={row.candidate.id} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-sm">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: row.candidate.partyColor }}
                              aria-hidden="true"
                            />
                            <span className="font-semibold text-[#101828] truncate">
                              {row.candidate.name[lang]}
                            </span>
                            <span className="text-xs text-[#667085] shrink-0">
                              {row.candidate.partyShort}
                            </span>
                          </div>
                          <div className="flex items-baseline gap-2 shrink-0 tabular-nums">
                            <span className="font-bold text-[#101828]">
                              {row.percentage.toFixed(1)}%
                            </span>
                            <span className="text-xs text-[#667085]">
                              ({row.votes.toLocaleString('en-IN')})
                            </span>
                          </div>
                        </div>

                        {/* Horizontal percentage bar (only allowed on district detail view) */}
                        <div className="h-2.5 w-full rounded-full bg-[#f6f7fb] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${Math.max(2, row.percentage)}%`,
                              backgroundColor: row.candidate.partyColor,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white border border-[#e4e7ec] rounded-[18px] p-6 text-center space-y-3">
                <p className="text-sm text-[#667085]">{t.errorLoadDistricts}</p>
                <button
                  type="button"
                  onClick={() => {
                    if (selectedSlug) void handleOpenDetail(selectedSlug);
                  }}
                  className="min-h-[44px] px-4 rounded-[11px] bg-[#2563eb] text-white text-sm font-semibold hover:bg-[#1d4ed8] transition-colors"
                >
                  {t.retryLabel}
                </button>
              </div>
            )
          ) : (
            /* ALL 75 DISTRICTS LIST VIEW */
            <>
              {/* Optional summary: Districts led by */}
              {partyLeads.length > 0 && (
                <div className="bg-white border border-[#e4e7ec] rounded-[16px] p-3.5 shadow-xs">
                  <div className="text-xs font-semibold text-[#667085] mb-2">
                    {t.districtsLedBy}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                    {partyLeads.map((item) => (
                      <div key={item.party} className="inline-flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.partyColor }}
                          aria-hidden="true"
                        />
                        <span className="font-medium text-[#101828]">{item.party}</span>
                        <span className="font-bold text-[#101828] tabular-nums">{item.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Search & Sort row */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-[#667085] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchDistrictPlaceholder}
                    aria-label={t.searchDistrictPlaceholder}
                    className="w-full min-h-[44px] pl-10 pr-3.5 rounded-[11px] border border-[#e4e7ec] bg-white text-sm text-[#101828] placeholder:text-[#667085]/70"
                  />
                </div>

                <div className="inline-flex p-1 bg-white border border-[#e4e7ec] rounded-[11px] shrink-0">
                  <button
                    type="button"
                    onClick={() => setSortMode('az')}
                    aria-pressed={sortMode === 'az'}
                    className={`min-h-[36px] px-2.5 rounded-[8px] text-xs font-semibold transition-colors whitespace-nowrap ${
                      sortMode === 'az'
                        ? 'bg-[#2563eb] text-white'
                        : 'text-[#667085] hover:text-[#101828]'
                    }`}
                  >
                    {t.sortAZ}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSortMode('votes')}
                    aria-pressed={sortMode === 'votes'}
                    className={`min-h-[36px] px-2.5 rounded-[8px] text-xs font-semibold transition-colors whitespace-nowrap ${
                      sortMode === 'votes'
                        ? 'bg-[#2563eb] text-white'
                        : 'text-[#667085] hover:text-[#101828]'
                    }`}
                  >
                    {t.sortMostVotes}
                  </button>
                </div>
              </div>

              {/* Region filter chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                <button
                  type="button"
                  onClick={() => setRegionFilter('All')}
                  aria-pressed={regionFilter === 'All'}
                  className={`min-h-[38px] px-3 rounded-[10px] text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                    regionFilter === 'All'
                      ? 'bg-[#101828] text-white border-[#101828]'
                      : 'bg-white text-[#667085] border-[#e4e7ec] hover:text-[#101828]'
                  }`}
                >
                  {t.districtAllRegions}
                </button>
                {REGIONS.map((region) => {
                  const active = regionFilter === region.id;
                  return (
                    <button
                      key={region.id}
                      type="button"
                      onClick={() => setRegionFilter(region.id)}
                      aria-pressed={active}
                      className={`min-h-[38px] px-3 rounded-[10px] text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                        active
                          ? 'bg-[#101828] text-white border-[#101828]'
                          : 'bg-white text-[#667085] border-[#e4e7ec] hover:text-[#101828]'
                      }`}
                    >
                      {lang === 'hi' ? region.hi : region.en}
                    </button>
                  );
                })}
              </div>

              {/* Disclaimer line */}
              <p className="text-xs text-[#667085]">{t.districtSourceNote}</p>

              {/* Districts list */}
              {loading ? (
                <div className="space-y-2 animate-pulse">
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className="h-16 bg-white border border-[#e4e7ec] rounded-[14px]"
                    />
                  ))}
                </div>
              ) : error ? (
                <div className="bg-white border border-[#e4e7ec] rounded-[16px] p-5 text-center">
                  <p className="text-sm text-[#101828] mb-3">{error}</p>
                  <button
                    type="button"
                    onClick={loadDistricts}
                    className="min-h-[44px] px-4 rounded-[11px] bg-[#2563eb] text-white text-sm font-semibold"
                  >
                    {t.retryLabel}
                  </button>
                </div>
              ) : filteredAndSorted.length === 0 ? (
                <div className="bg-white border border-[#e4e7ec] rounded-[16px] p-6 text-center text-xs text-[#667085]">
                  {t.noDistrictsMatch}
                </div>
              ) : (
                <div className="bg-white border border-[#e4e7ec] rounded-[18px] divide-y divide-[#e4e7ec] shadow-xs overflow-hidden">
                  {filteredAndSorted.map((d) => (
                    <button
                      key={d.slug}
                      type="button"
                      onClick={() => handleOpenDetail(d.slug)}
                      className="w-full min-h-[58px] px-4 py-3 text-left flex items-center justify-between gap-3 hover:bg-[#f6f7fb] transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#101828] truncate">
                          {lang === 'hi' ? d.hi : d.district}
                        </div>
                        <div className="text-xs text-[#667085] tabular-nums mt-0.5">
                          {d.total.toLocaleString('en-IN')} {t.verifiedVotesLabel}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {d.hasEnoughData && d.leader ? (
                          <div className="text-right">
                            <div className="flex items-center justify-end gap-1.5 text-xs font-semibold text-[#101828]">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: d.leader.partyColor }}
                                aria-hidden="true"
                              />
                              <span>
                                {lang === 'hi' ? d.leader.nameHi : d.leader.nameEn}
                              </span>
                            </div>
                            <div className="text-xs font-bold text-[#101828] tabular-nums mt-0.5">
                              {d.leader.percentage.toFixed(1)}%
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-[#667085]">
                            {t.notEnoughVotesYet}
                          </span>
                        )}
                        <ChevronRight className="w-4 h-4 text-[#667085]" aria-hidden="true" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
