import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Search, Share2, Check, X } from 'lucide-react';
import { CandidateAvatar } from './CandidateAvatar.tsx';
import { AgeWheelPicker } from './AgeWheelPicker.tsx';
import { COPY, type Lang } from '../i18n/translations.ts';
import type { CandidateConfig } from '../config/candidates.ts';
import { DISTRICTS, REGIONS, type DistrictMeta } from '../config/districts.ts';
import { normalizeContact } from '../utils/validation.ts';
import { buildVoteShareData } from '../utils/pollMath.ts';
import type { ResultsPayload } from '../server/firestoreStore.ts';
import { useDialogAccessibility } from '../hooks/useDialogAccessibility.ts';

interface VoteSheetProps {
  candidate: CandidateConfig | null;
  lang: Lang;
  onClose: () => void;
  onVoteSuccess: (results: ResultsPayload) => void;
}

type VoteStep = 1 | 2 | 3 | 4 | 'success';

export function VoteSheet({
  candidate,
  lang,
  onClose,
  onVoteSuccess,
}: VoteSheetProps) {
  const t = COPY[lang];
  const [step, setStep] = useState<VoteStep>(1);

  // Step 1 state
  const [contact, setContact] = useState('');
  const [consent, setConsent] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [demoCodeHint, setDemoCodeHint] = useState<string | null>(null);
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [resendTimer, setResendTimer] = useState(0);
  const [voteToken, setVoteToken] = useState('');

  // Step 2 & 3 state
  const [age, setAge] = useState(25);
  const [districtSearch, setDistrictSearch] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictMeta | null>(null);

  // Shared UI state
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const contactInputRef = useRef<HTMLInputElement>(null);

  useDialogAccessibility(Boolean(candidate), dialogRef, onClose, contactInputRef);

  const resolveApiError = (code?: string, fallback?: string): string => {
    if (code && code in t.apiErrors) {
      return t.apiErrors[code as keyof typeof t.apiErrors];
    }
    return fallback || t.apiErrors.VOTE_SUBMIT_FAILED;
  };

  // Reset flow whenever a different candidate opens the sheet
  useEffect(() => {
    if (!candidate) return;
    setStep(1);
    setContact('');
    setConsent(false);
    setOtpSent(false);
    setDemoCodeHint(null);
    setOtpDigits(['', '', '', '', '', '']);
    setResendTimer(0);
    setVoteToken('');
    setAge(25);
    setDistrictSearch('');
    setSelectedDistrict(null);
    setSubmitting(false);
    setErrorMsg(null);
    setCopied(false);
  }, [candidate]);

  // Resend countdown timer
  useEffect(() => {
    if (resendTimer <= 0) return;
    const timer = setInterval(() => {
      setResendTimer((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendTimer]);

  const filteredDistricts = useMemo(() => {
    const q = districtSearch.trim().toLowerCase();
    if (!q) return DISTRICTS;
    return DISTRICTS.filter(
      (d) => d.name.toLowerCase().includes(q) || d.hi.includes(q) || d.region.toLowerCase().includes(q)
    );
  }, [districtSearch]);

  if (!candidate) return null;

  const currentStepNumber = step === 'success' ? 4 : step;

  const handleBack = () => {
    setErrorMsg(null);
    if (step === 1) {
      onClose();
      return;
    }
    if (step === 2) setStep(1);
    else if (step === 3) setStep(2);
    else if (step === 4) setStep(3);
    else onClose();
  };

  const handleSendOtp = async () => {
    setErrorMsg(null);
    const parsed = normalizeContact(contact);
    if (!parsed.valid) {
      setErrorMsg(
        lang === 'hi'
          ? 'कृपया वैध 10-अंकीय भारतीय मोबाइल नंबर या ईमेल दर्ज करें।'
          : 'Please enter a valid 10-digit Indian mobile number or email address.'
      );
      return;
    }
    if (!consent) {
      setErrorMsg(
        lang === 'hi'
          ? 'OTP प्राप्त करने के लिए कृपया गोपनीयता सहमति चुनें।'
          : 'Please accept the privacy consent before requesting an OTP.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contact: contact.trim(), consent: true }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        code?: string;
        error?: string;
        demoCode?: string;
      };
      if (res.status === 409 || data.code === 'ALREADY_VOTED') {
        setErrorMsg(t.alreadyVotedFriendly);
        return;
      }
      if (!res.ok || !data.ok) {
        setErrorMsg(resolveApiError(data.code, data.error || t.apiErrors.OTP_SEND_FAILED));
        return;
      }
      setOtpSent(true);
      setOtpDigits(['', '', '', '', '', '']);
      setDemoCodeHint(data.demoCode ?? null);
      setResendTimer(30);
      setTimeout(() => otpInputRefs.current[0]?.focus(), 50);
    } catch {
      setErrorMsg(
        lang === 'hi'
          ? 'नेटवर्क त्रुटि। कृपया पुनः प्रयास करें।'
          : 'Network error while sending OTP. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleOtpDigitChange = (idx: number, rawVal: string) => {
    const cleaned = rawVal.replace(/\D/g, '');
    if (cleaned.length > 1) {
      const chars = cleaned.slice(0, 6).split('');
      const next = [...otpDigits];
      chars.forEach((ch, offset) => {
        if (idx + offset < 6) next[idx + offset] = ch;
      });
      setOtpDigits(next);
      const focusTarget = Math.min(5, idx + chars.length);
      otpInputRefs.current[focusTarget]?.focus();
      return;
    }

    const next = [...otpDigits];
    next[idx] = cleaned;
    setOtpDigits(next);
    if (cleaned && idx < 5) {
      otpInputRefs.current[idx + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[idx] && idx > 0) {
      e.preventDefault();
      const next = [...otpDigits];
      next[idx - 1] = '';
      setOtpDigits(next);
      otpInputRefs.current[idx - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!text) return;
    e.preventDefault();
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < text.length; i++) {
      next[i] = text[i];
    }
    setOtpDigits(next);
    const focusIdx = Math.min(5, text.length - 1);
    otpInputRefs.current[Math.max(0, focusIdx)]?.focus();
  };

  const handleVerifyOtp = async () => {
    setErrorMsg(null);
    const code = otpDigits.join('');
    if (!/^\d{6}$/.test(code)) {
      setErrorMsg(
        lang === 'hi' ? 'कृपया सभी 6 अंक दर्ज करें।' : 'Please enter all 6 OTP digits.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contact: contact.trim(), code }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        code?: string;
        voteToken?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.voteToken) {
        setErrorMsg(resolveApiError(data.code, data.error || t.apiErrors.OTP_VERIFY_FAILED));
        return;
      }
      setVoteToken(data.voteToken);
      setStep(2);
    } catch {
      setErrorMsg(
        lang === 'hi'
          ? 'सत्यापन में त्रुटि हुई। कृपया पुनः प्रयास करें।'
          : 'Network error during verification. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCastVote = async () => {
    if (!selectedDistrict) return;
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contact: contact.trim(),
          voteToken,
          candidateId: candidate.id,
          age,
          district: selectedDistrict.name,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        code?: string;
        error?: string;
        results?: ResultsPayload;
      };
      if (res.status === 409 || data.code === 'ALREADY_VOTED') {
        setErrorMsg(t.alreadyVotedFriendly);
        return;
      }
      if (!res.ok || !data.ok || !data.results) {
        setErrorMsg(resolveApiError(data.code, data.error || t.apiErrors.VOTE_SUBMIT_FAILED));
        return;
      }
      onVoteSuccess(data.results);
      setStep('success');
    } catch {
      setErrorMsg(
        lang === 'hi'
          ? 'वोट दर्ज करने में समस्या आई। कृपया पुनः प्रयास करें।'
          : 'Network error while submitting vote. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleShareAfterVote = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}`;
    const shareData = buildVoteShareData(lang, shareUrl);
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
        // Fall back to clipboard link copy when native share is unavailable or blocked
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#101828]/50 flex items-end sm:items-center justify-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="vote-dialog-title"
        className="w-full max-w-[600px] max-h-[92vh] bg-white rounded-t-[20px] sm:rounded-[20px] border border-[#e4e7ec] shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Top bar with Back button, step progress, Close */}
        <div className="px-4 pt-3.5 pb-3 border-b border-[#e4e7ec] shrink-0 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleBack}
              aria-label={t.backLabel}
              className="min-h-[44px] px-2.5 rounded-[10px] text-sm font-semibold text-[#101828] hover:bg-[#f6f7fb] inline-flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t.backLabel}</span>
            </button>

            <div className="flex items-center gap-2 min-w-0">
              <CandidateAvatar candidate={candidate} size="sm" lang={lang} />
              <div className="min-w-0">
                <div id="vote-dialog-title" className="text-sm font-bold text-[#101828] truncate">
                  {candidate.name[lang]}
                </div>
                <div className="text-[11px] font-medium text-[#667085] truncate">
                  {candidate.party}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeLabel}
              className="min-h-[44px] min-w-[44px] rounded-[10px] text-[#667085] hover:text-[#101828] hover:bg-[#f6f7fb] flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* 4-step progress bar */}
          <div aria-label={`${t.stepLabel} ${currentStepNumber} ${t.ofLabel} 4`}>
            <div className="grid grid-cols-4 gap-1.5">
              {[1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className={`h-1.5 rounded-full transition-colors ${
                    idx <= currentStepNumber ? 'bg-[#2563eb]' : 'bg-[#e4e7ec]'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Step body */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1">
          {errorMsg && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-[12px] bg-[#ef4444]/8 border border-[#ef4444]/30 text-xs font-medium text-[#b91c1c]"
            >
              {errorMsg}
            </div>
          )}

          {/* STEP 1: Contact + same-screen 6-digit OTP */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-[#101828]">{t.voteStep1Title}</h2>
                <p className="text-xs text-[#667085] mt-1 leading-relaxed">{t.voteStep1Sub}</p>
              </div>

              <div>
                <label
                  htmlFor="vote-contact-input"
                  className="block text-xs font-semibold text-[#101828] mb-1.5"
                >
                  {t.contactLabel}
                </label>
                <div className="flex gap-2">
                  <input
                    ref={contactInputRef}
                    id="vote-contact-input"
                    type="text"
                    value={contact}
                    disabled={otpSent}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder={t.contactPlaceholder}
                    autoComplete="tel email"
                    className="flex-1 min-h-[44px] px-3.5 rounded-[11px] border border-[#e4e7ec] bg-white text-sm text-[#101828] placeholder:text-[#667085]/70 disabled:bg-[#f6f7fb] disabled:text-[#667085]"
                  />
                  {otpSent && (
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(false);
                        setDemoCodeHint(null);
                        setOtpDigits(['', '', '', '', '', '']);
                        setErrorMsg(null);
                      }}
                      className="min-h-[44px] px-3 rounded-[11px] border border-[#e4e7ec] text-xs font-semibold text-[#2563eb] hover:bg-[#f6f7fb] whitespace-nowrap"
                    >
                      {t.changeContact}
                    </button>
                  )}
                </div>
              </div>

              {!otpSent && (
                <>
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 w-5 h-5 rounded border-[#e4e7ec] accent-[#2563eb] shrink-0"
                    />
                    <span className="text-xs text-[#667085] leading-relaxed">{t.consentLabel}</span>
                  </label>

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSendOtp}
                    className="w-full min-h-[46px] px-5 rounded-[11px] bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                  >
                    {submitting ? t.sendingOtpButton : t.sendOtpButton}
                  </button>
                </>
              )}

              {otpSent && (
                <div className="pt-3 border-t border-[#e4e7ec] space-y-4">
                  {demoCodeHint && (
                    <div className="p-2.5 rounded-[10px] bg-[#2563eb]/8 border border-[#2563eb]/20 text-xs text-[#1e40af] font-medium flex items-center justify-between">
                      <span>{t.demoOtpNotice}</span>
                      <span className="font-bold tracking-widest tabular-nums">{demoCodeHint}</span>
                    </div>
                  )}

                  <div>
                    <div className="text-xs font-semibold text-[#101828] mb-2">{t.otpLabel}</div>
                    <div className="grid grid-cols-6 gap-1.5 sm:gap-2" role="group" aria-label={t.otpLabel}>
                      {otpDigits.map((digit, idx) => (
                        <input
                          key={idx}
                          ref={(el) => {
                            otpInputRefs.current[idx] = el;
                          }}
                          type="text"
                          inputMode="numeric"
                          pattern="\d*"
                          maxLength={6}
                          aria-label={`OTP digit ${idx + 1}`}
                          value={digit}
                          onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                          onPaste={handleOtpPaste}
                          className="h-12 text-center text-lg font-bold tabular-nums rounded-[11px] border border-[#e4e7ec] bg-white text-[#101828] focus:border-[#2563eb]"
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    {resendTimer > 0 ? (
                      <span className="text-[#667085] tabular-nums">
                        {t.resendIn} {resendTimer}s
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handleSendOtp}
                        className="min-h-[44px] font-semibold text-[#2563eb] hover:underline"
                      >
                        {t.resendOtp}
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleVerifyOtp}
                    className="w-full min-h-[46px] px-5 rounded-[11px] bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                  >
                    {submitting ? t.verifyingOtpButton : t.verifyOtpButton}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: Age wheel picker */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="text-center">
                <h2 className="text-lg font-bold text-[#101828]">{t.voteStep2Title}</h2>
                <p className="text-xs text-[#667085] mt-1">{t.voteStep2Sub}</p>
              </div>

              <AgeWheelPicker value={age} onChange={setAge} unitLabel={t.ageUnit} />

              <button
                type="button"
                onClick={() => setStep(3)}
                className="w-full min-h-[46px] px-5 rounded-[11px] bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold transition-colors"
              >
                {t.nextLabel}
              </button>
            </div>
          )}

          {/* STEP 3: Searchable 75 UP districts list */}
          {step === 3 && (
            <div className="space-y-3">
              <div>
                <h2 className="text-lg font-bold text-[#101828]">{t.voteStep3Title}</h2>
                <p className="text-xs text-[#667085] mt-1">{t.voteStep3Sub}</p>
              </div>

              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#667085] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={districtSearch}
                  onChange={(e) => setDistrictSearch(e.target.value)}
                  placeholder={t.searchDistrictPlaceholder}
                  aria-label={t.searchDistrictPlaceholder}
                  className="w-full min-h-[44px] pl-10 pr-3.5 rounded-[11px] border border-[#e4e7ec] bg-white text-sm text-[#101828] placeholder:text-[#667085]/70"
                />
              </div>

              <div
                className="max-h-[300px] overflow-y-auto border border-[#e4e7ec] rounded-[14px] divide-y divide-[#e4e7ec]"
                role="list"
              >
                {filteredDistricts.length === 0 ? (
                  <div className="p-6 text-center text-xs text-[#667085]">
                    {t.noDistrictsMatch}
                  </div>
                ) : (
                  filteredDistricts.map((dist) => {
                    const regionObj = REGIONS.find((r) => r.id === dist.region);
                    const isSelected = selectedDistrict?.slug === dist.slug;
                    return (
                      <button
                        key={dist.slug}
                        type="button"
                        role="listitem"
                        onClick={() => {
                          setSelectedDistrict(dist);
                          setStep(4);
                        }}
                        className={`w-full min-h-[46px] px-4 py-2.5 text-left flex items-center justify-between hover:bg-[#f6f7fb] transition-colors ${
                          isSelected ? 'bg-[#2563eb]/6' : 'bg-white'
                        }`}
                      >
                        <span className="text-sm font-medium text-[#101828]">
                          {lang === 'hi' ? `${dist.hi} (${dist.name})` : dist.name}
                        </span>
                        <span className="text-xs text-[#667085]">
                          {lang === 'hi' ? regionObj?.hi : regionObj?.en}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* STEP 4: Confirmation summary */}
          {step === 4 && selectedDistrict && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-[#101828]">{t.voteStep4Title}</h2>
                <p className="text-xs text-[#667085] mt-1">{t.voteStep4Sub}</p>
              </div>

              <dl className="bg-[#f6f7fb] border border-[#e4e7ec] rounded-[16px] p-4 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-xs font-semibold text-[#667085]">{t.confirmCandidate}</dt>
                  <dd className="text-right font-bold text-[#101828] flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: candidate.partyColor }}
                      aria-hidden="true"
                    />
                    <span>{candidate.name[lang]}</span>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-[#e4e7ec] pt-3">
                  <dt className="text-xs font-semibold text-[#667085]">{t.confirmAge}</dt>
                  <dd className="font-semibold text-[#101828] tabular-nums">
                    {age} {t.ageUnit}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-[#e4e7ec] pt-3">
                  <dt className="text-xs font-semibold text-[#667085]">{t.confirmDistrict}</dt>
                  <dd className="font-semibold text-[#101828]">
                    {lang === 'hi' ? selectedDistrict.hi : selectedDistrict.name}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                disabled={submitting}
                onClick={handleCastVote}
                className="w-full min-h-[46px] px-5 rounded-[11px] bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                {submitting ? t.castingVoteButton : t.castVoteButton}
              </button>
            </div>
          )}

          {/* SUCCESS SCREEN */}
          {step === 'success' && (
            <div className="py-4 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#12b76a]/12 text-[#12b76a] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#101828]">{t.voteSuccessTitle}</h2>
                <p className="text-sm text-[#667085] mt-1.5 leading-relaxed">{t.voteSuccessSub}</p>
              </div>

              <div className="pt-2 space-y-2.5">
                <button
                  type="button"
                  onClick={handleShareAfterVote}
                  className="w-full min-h-[46px] px-5 rounded-[11px] bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Share2 className="w-4 h-4" aria-hidden="true" />
                  <span>{t.sharePoll}</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full min-h-[44px] px-5 rounded-[11px] border border-[#e4e7ec] bg-white hover:bg-[#f6f7fb] text-sm font-semibold text-[#101828] transition-colors"
                >
                  {t.doneButton}
                </button>
              </div>

              {copied && (
                <div
                  role="status"
                  aria-live="polite"
                  data-testid="link-copied-toast"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#101828] text-white text-xs font-medium shadow-md"
                >
                  <Check className="w-3.5 h-3.5 text-[#12b76a]" aria-hidden="true" />
                  <span>{t.linkCopiedToast}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
