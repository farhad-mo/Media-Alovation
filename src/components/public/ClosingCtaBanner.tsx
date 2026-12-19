import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface ClosingCtaBannerProps {
  eyebrow?: string;
  title: string;
  description: string;
  primaryLabel: string;
  primaryTo: string;
  secondaryLabel?: string;
  secondaryTo?: string;
  imageSrc?: string;
  imageAlt?: string;
  /** Top surface color matching the section immediately above this banner. */
  topSurfaceClassName?: string;
}

export const ClosingCtaBanner: React.FC<ClosingCtaBannerProps> = ({
  eyebrow = 'شروع همکاری با ALOVATION',
  title,
  description,
  primaryLabel,
  primaryTo,
  secondaryLabel,
  secondaryTo,
  imageSrc = '/src/assets/images/hero_luxury_aviation_terminal_1797208245712.jpg',
  imageAlt = 'فضای مدرن ترمینال فرودگاهی و رسانه‌های صنعت هوانوردی',
  topSurfaceClassName = 'from-[#FBF2EB]',
}) => {
  return (
    <section className={`relative bg-gradient-to-b ${topSurfaceClassName} from-50% to-[#0B131E] to-50% pt-4 pb-6 sm:pt-6 sm:pb-8`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[26px] border border-white/12 bg-[#0D1726] shadow-[0_24px_56px_-26px_rgba(11,19,30,0.62)]">
          {/* Full-bleed centered photography */}
          <img
            src={imageSrc}
            alt={imageAlt}
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-50 transition-transform duration-700"
          />

          {/* Balanced radial + vertical scrim for crisp centered contrast */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_78%_90%_at_50%_50%,rgba(11,19,30,0.72)_0%,rgba(11,19,30,0.88)_62%,rgba(8,14,24,0.96)_100%)]"
          />

          {/* Subtle top warm hairline + atmospheric sunset glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-l from-transparent via-[#F5944F]/55 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-0 h-44 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E2622B]/22 blur-3xl"
          />

          <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center px-6 py-8 text-center sm:px-10 sm:py-10 lg:py-11">
            <div className="mb-3 flex items-center justify-center gap-3">
              <span aria-hidden="true" className="h-px w-8 bg-gradient-to-l from-[#F5944F] to-transparent" />
              <span className="text-[11px] font-bold tracking-wide text-[#F7B685]">
                {eyebrow}
              </span>
              <span aria-hidden="true" className="h-px w-8 bg-gradient-to-r from-[#F5944F] to-transparent" />
            </div>

            <h2 className="text-xl font-black leading-[1.35] text-white sm:text-2xl lg:text-[30px]">
              {title}
            </h2>

            <p className="mt-2.5 max-w-xl text-center text-[13px] leading-[1.85] text-[#D3DBE5] sm:text-sm">
              {description}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                to={primaryTo}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-l from-[#F5944F] to-[#E2622B] px-6 py-2.5 text-xs font-bold text-white shadow-[0_10px_24px_-8px_rgba(226,98,43,0.65)] transition-all duration-150 hover:brightness-110 active:scale-[0.98] sm:px-7 sm:py-3 sm:text-[13px]"
              >
                <span>{primaryLabel}</span>
                <ArrowLeft className="h-4 w-4" />
              </Link>
              {secondaryLabel && secondaryTo && (
                <Link
                  to={secondaryTo}
                  className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full border border-white/25 bg-white/8 px-6 py-2.5 text-xs font-bold text-white backdrop-blur-sm transition-colors duration-150 hover:border-white/55 hover:bg-white/15 sm:py-3 sm:text-[13px]"
                >
                  {secondaryLabel}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
