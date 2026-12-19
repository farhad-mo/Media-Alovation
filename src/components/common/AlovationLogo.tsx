import React from 'react';

interface AlovationLogoProps {
  compact?: boolean;
  showSubtitle?: boolean;
  darkSurface?: boolean;
  palette?: 'classic' | 'studio' | 'agency' | 'sunset';
}

export const AlovationLogo: React.FC<AlovationLogoProps> = ({
  compact = false,
  showSubtitle = false,
  darkSurface = false,
  palette = 'classic',
}) => {
  const isSunset = palette === 'sunset';
  const isAgency = palette === 'agency' || palette === 'studio';
  const titleColor = darkSurface ? 'text-[#FFFFFF]' : isAgency ? 'text-[#0D0D0D]' : 'text-[#252B32]';
  const subColor = darkSurface
    ? isSunset
      ? 'text-[#B9C2CF]'
      : isAgency
        ? 'text-[#A8A49B]'
        : 'text-[#D9B66F]'
    : 'text-[#6E6B64]';

  const gradStart = isSunset ? '#F28E49' : isAgency ? '#E63218' : '#E96F52';
  const gradEnd = isSunset ? '#D95826' : isAgency ? '#FF5238' : '#F29A55';
  const arcAccent = isAgency ? (darkSurface ? '#FFFFFF' : '#0D0D0D') : '#D9B66F';
  const boxFill = darkSurface ? (isAgency ? '#141414' : '#303B46') : '#FFFFFF';
  const boxStroke = darkSurface
    ? 'rgba(255,255,255,0.2)'
    : isAgency
      ? '#0D0D0D'
      : '#E6DFD5';
  const gradId = isSunset ? 'alovGradSunset' : isAgency ? 'alovGradAgency' : 'alovGrad';

  return (
    <span className="inline-flex items-center gap-3 whitespace-nowrap shrink-0 select-none" dir="ltr">
      {isSunset ? (
        <svg
          width="36"
          height="34"
          viewBox="0 0 38 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="shrink-0"
        >
          <defs>
            <linearGradient id={gradId} x1="4" y1="4" x2="34" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F59B56" />
              <stop offset="100%" stopColor="#D95322" />
            </linearGradient>
          </defs>
          <path
            d="M19 3L35 31L22.5 25.5L19 16.5L15.5 25.5L3 31L19 3Z"
            fill={`url(#${gradId})`}
          />
          <path
            d="M19 18L27 29.5L19 26L11 29.5L19 18Z"
            fill="#0B131E"
            fillOpacity="0.35"
          />
        </svg>
      ) : (
        <svg
          width="34"
          height="34"
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="shrink-0"
        >
          <defs>
            <linearGradient id={gradId} x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={gradStart} />
              <stop offset="100%" stopColor={gradEnd} />
            </linearGradient>
          </defs>
          <rect
            x="1"
            y="1"
            width="34"
            height="34"
            rx={isAgency ? '4' : '10'}
            fill={boxFill}
            stroke={boxStroke}
          />
          <path
            d="M7 24.5C11.5 15.5 19.5 11 29 10.5"
            stroke={`url(#${gradId})`}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M11.5 26C16 20 22 17.5 28 17.5"
            stroke={arcAccent}
            strokeOpacity={isAgency ? '0.45' : '1'}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="8" cy="24" r="2.2" fill={gradStart} />
          <circle cx="18.5" cy="14.5" r="2" fill={darkSurface ? '#FFFFFF' : '#0D0D0D'} />
          <circle cx="28.5" cy="10.5" r="2.5" fill={gradEnd} />
        </svg>
      )}

      {!compact && (
        <span className="flex flex-col text-left leading-none">
          <span
            className={`font-latin text-[18px] font-extrabold tracking-[0.12em] ${titleColor}`}
          >
            ALOVATION
          </span>
          {showSubtitle && (
            <span
              className={`font-latin mt-1 text-[9.5px] font-medium tracking-[0.06em] ${
                isSunset ? subColor : 'uppercase ' + subColor
              }`}
            >
              {isSunset ? 'Aviation Media Network' : 'AVIATION MEDIA NETWORK'}
            </span>
          )}
        </span>
      )}
    </span>
  );
};
