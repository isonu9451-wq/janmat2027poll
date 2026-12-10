import { useEffect, useRef } from 'react';

interface AgeWheelPickerProps {
  value: number;
  onChange: (age: number) => void;
  unitLabel: string;
}

const MIN_AGE = 18;
const MAX_AGE = 99;
const ITEM_HEIGHT = 44;
const AGES = Array.from({ length: MAX_AGE - MIN_AGE + 1 }, (_, i) => MIN_AGE + i);

export function AgeWheelPicker({ value, onChange, unitLabel }: AgeWheelPickerProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const isProgrammaticScroll = useRef(false);
  const scrollTimerRef = useRef<number | null>(null);

  const scrollToAge = (age: number, smooth: boolean) => {
    const el = listRef.current;
    if (!el) return;
    const idx = Math.max(0, Math.min(AGES.length - 1, age - MIN_AGE));
    isProgrammaticScroll.current = true;
    if (scrollTimerRef.current !== null) {
      window.clearTimeout(scrollTimerRef.current);
    }
    el.scrollTo({
      top: idx * ITEM_HEIGHT,
      behavior: smooth ? 'smooth' : 'auto',
    });
    scrollTimerRef.current = window.setTimeout(() => {
      isProgrammaticScroll.current = false;
      scrollTimerRef.current = null;
    }, smooth ? 380 : 60);
  };

  useEffect(() => {
    scrollToAge(value, false);
    return () => {
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
    };
    // Sync only on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleScroll = () => {
    if (isProgrammaticScroll.current) return;
    const el = listRef.current;
    if (!el) return;
    const idx = Math.round(el.scrollTop / ITEM_HEIGHT);
    const clamped = Math.max(0, Math.min(AGES.length - 1, idx));
    const nextAge = MIN_AGE + clamped;
    if (nextAge !== value) {
      onChange(nextAge);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = Math.min(MAX_AGE, value + 1);
      onChange(next);
      scrollToAge(next, true);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = Math.max(MIN_AGE, value - 1);
      onChange(prev);
      scrollToAge(prev, true);
    }
  };

  return (
    <div className="relative mx-auto w-full max-w-[260px] select-none">
      {/* Center selection highlight band */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[44px] rounded-[12px] bg-[#2563eb]/8 border border-[#2563eb]/25"
      />

      <div
        ref={listRef}
        role="listbox"
        tabIndex={0}
        aria-label={`Age ${value} ${unitLabel}`}
        onScroll={handleScroll}
        onKeyDown={handleKeyDown}
        className="h-[220px] overflow-y-auto snap-y snap-mandatory no-scrollbar py-[88px] rounded-[16px] border border-[#e4e7ec] bg-[#f6f7fb]/60"
      >
        {AGES.map((age) => {
          const isSelected = age === value;
          return (
            <button
              key={age}
              type="button"
              role="option"
              aria-selected={isSelected}
              onClick={() => {
                onChange(age);
                scrollToAge(age, true);
              }}
              className={`w-full h-[44px] snap-center flex items-center justify-center gap-1.5 tabular-nums transition-colors ${
                isSelected
                  ? 'text-lg font-bold text-[#2563eb]'
                  : 'text-base font-medium text-[#667085] hover:text-[#101828]'
              }`}
            >
              <span>{age}</span>
              {isSelected && <span className="text-xs font-semibold text-[#667085]">{unitLabel}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
