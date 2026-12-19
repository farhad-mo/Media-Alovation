import React, { useState } from 'react';
import { Plane, Radio, Tv, Newspaper, Globe2, Building2 } from 'lucide-react';
import { MediaItem } from '../../types';
import { CATEGORY_LABELS } from '../../utils/formatters';

interface MediaVisualProps {
  media: Pick<MediaItem, 'name' | 'imageUrl' | 'visualTheme' | 'category'>;
  className?: string;
  showCaption?: boolean;
}

export const MediaVisual: React.FC<MediaVisualProps> = ({
  media,
  className = 'h-48 w-full',
  showCaption = true,
}) => {
  const [imgError, setImgError] = useState(false);

  if (media.imageUrl && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#F0EAE2] ${className}`}>
        <img
          src={media.imageUrl}
          alt={media.name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#242B36]/60 via-[#242B36]/10 to-transparent" />
      </div>
    );
  }

  const renderIcon = () => {
    switch (media.visualTheme) {
      case 'terminal':
      case 'lounge':
        return <Building2 className="h-7 w-7 text-[#F26B4F]" />;
      case 'digital':
        return <Tv className="h-7 w-7 text-[#FF963F]" />;
      case 'editorial':
        return <Newspaper className="h-7 w-7 text-[#242B36]" />;
      case 'billboard':
        return <Radio className="h-7 w-7 text-[#F26B4F]" />;
      case 'expo':
        return <Globe2 className="h-7 w-7 text-[#FF963F]" />;
      default:
        return <Plane className="h-7 w-7 text-[#F26B4F]" />;
    }
  };

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#FBE8D5] via-[#F7F4EE] to-[#F8DED5] ${className}`}
    >
      <svg
        viewBox="0 0 400 240"
        className="absolute inset-0 h-full w-full opacity-55"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M-20 190 Q 180 40 420 110"
          stroke="#F26B4F"
          strokeWidth="1.4"
          strokeDasharray="5 5"
        />
        <path
          d="M40 230 Q 220 95 410 175"
          stroke="#FF963F"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
        <circle cx="118" cy="112" r="3.5" fill="#F26B4F" />
        <circle cx="288" cy="96" r="3.5" fill="#F4CB69" />
        <circle cx="210" cy="140" r="2.5" fill="#242B36" fillOpacity="0.45" />
        <line x1="0" y1="60" x2="400" y2="60" stroke="#E8E2DA" />
        <line x1="0" y1="120" x2="400" y2="120" stroke="#E8E2DA" />
        <line x1="0" y1="180" x2="400" y2="180" stroke="#E8E2DA" />
        <line x1="133" y1="0" x2="133" y2="240" stroke="#E8E2DA" />
        <line x1="266" y1="0" x2="266" y2="240" stroke="#E8E2DA" />
      </svg>

      <div className="relative flex h-full flex-col items-center justify-center p-5 text-center">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] shadow-sm">
          {renderIcon()}
        </div>
        {showCaption && (
          <>
            <p className="text-[11px] font-semibold text-[#727780]">
              {CATEGORY_LABELS[media.category]}
            </p>
            <p className="mt-1 line-clamp-1 text-sm font-bold text-[#242B36]">{media.name}</p>
          </>
        )}
      </div>
    </div>
  );
};
