import { useEffect, useState } from 'react';
import type { CandidateConfig } from '../config/candidates.ts';

interface CandidateAvatarProps {
  candidate: CandidateConfig;
  size?: 'sm' | 'md' | 'lg';
  lang: 'en' | 'hi';
}

const SIZE_CLASSES = {
  sm: 'w-11 h-11 text-xs',
  md: 'w-14 h-14 text-sm',
  lg: 'w-20 h-20 text-lg',
} as const;

const SIZE_PIXELS = {
  sm: 44,
  md: 56,
  lg: 80,
} as const;

export function CandidateAvatar({ candidate, size = 'md', lang }: CandidateAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [candidate.imageUrl]);

  const showImage = Boolean(candidate.imageUrl && candidate.imageUrl.trim() && !imgFailed);
  const px = SIZE_PIXELS[size];

  return (
    <div
      className={`${SIZE_CLASSES[size]} rounded-full shrink-0 flex items-center justify-center overflow-hidden bg-[#f6f7fb] font-semibold text-[#101828] select-none`}
      style={{
        boxShadow: `0 0 0 3px ${candidate.partyColor}, 0 0 0 5px #ffffff`,
      }}
    >
      {showImage ? (
        <img
          src={candidate.imageUrl}
          alt={candidate.name[lang]}
          width={px}
          height={px}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-[center_top]"
        />
      ) : (
        <span aria-hidden="true">{candidate.initials}</span>
      )}
    </div>
  );
}
