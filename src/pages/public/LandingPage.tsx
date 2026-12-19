import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  CalendarDays,
  Camera,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Globe,
  Handshake,
  MapPin,
  Monitor,
  Plane,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MediaCategory } from '../../types';
import {
  ALL_MEDIA_CATEGORIES,
  CATEGORY_LABELS,
  formatCompactCurrency,
  formatCompactNumber,
  formatNumberFa,
} from '../../utils/formatters';
import { ClosingCtaBanner } from '../../components/public/ClosingCtaBanner';

interface HeroCategoryCard {
  title: string;
  category: MediaCategory;
  image: string;
  alt: string;
  icon: 'plane' | 'pin' | 'monitor' | 'book' | 'calendar' | 'camera';
}

interface CommercialPartnerLogo {
  id: string;
  name: string;
  enName: string;
  accentColor: string;
  secondaryColor: string;
  mark: 'wing' | 'globe' | 'crest' | 'horizon' | 'compass' | 'peak' | 'sun' | 'delta';
}

/** Network headline numbers shown in the dark stats banner. Edit here. */
const NETWORK_STATS = {
  partners: '+۸۰',
  audience: '+۵۰۰K',
};

const COMMERCIAL_PARTNERS: CommercialPartnerLogo[] = [
  { id: 'iranair', name: 'ایران‌ایر', enName: 'Iran Air', accentColor: '#0B4A8B', secondaryColor: '#C89B3C', mark: 'wing' },
  { id: 'mahan', name: 'ماهان ایر', enName: 'Mahan Air', accentColor: '#1E3A8A', secondaryColor: '#E2622B', mark: 'crest' },
  { id: 'aseman', name: 'آسمان', enName: 'Aseman', accentColor: '#0284C7', secondaryColor: '#0F172A', mark: 'globe' },
  { id: 'taban', name: 'تابان ایر', enName: 'Taban Air', accentColor: '#15803D', secondaryColor: '#EAB308', mark: 'sun' },
  { id: 'qeshm', name: 'قشم ایر', enName: 'Qeshm Air', accentColor: '#0E7490', secondaryColor: '#F97316', mark: 'horizon' },
  { id: 'kishair', name: 'کیش ایر', enName: 'Kish Air', accentColor: '#1D4ED8', secondaryColor: '#06B6D4', mark: 'compass' },
  { id: 'zagros', name: 'زاگرس', enName: 'Zagros', accentColor: '#991B1B', secondaryColor: '#D97706', mark: 'peak' },
  { id: 'meraj', name: 'معراج', enName: 'Meraj', accentColor: '#0369A1', secondaryColor: '#C2410C', mark: 'delta' },
];

function renderPartnerMark(partner: CommercialPartnerLogo) {
  const c1 = partner.accentColor;
  const c2 = partner.secondaryColor;
  switch (partner.mark) {
    case 'wing':
      return (
        <svg viewBox="0 0 36 28" className="h-6 w-8 shrink-0" fill="none" aria-hidden="true">
          <path d="M4 20C10 10 20 5 32 5C25 10 20 14 14 21L4 20Z" fill={c1} />
          <path d="M12 22C17 16 23 13 30 12C25 16 21 20 16 23L12 22Z" fill={c2} />
        </svg>
      );
    case 'crest':
      return (
        <svg viewBox="0 0 36 28" className="h-6 w-8 shrink-0" fill="none" aria-hidden="true">
          <path d="M6 21L18 4L30 21L18 16L6 21Z" fill={c1} />
          <path d="M13 21L18 14L23 21H13Z" fill={c2} />
        </svg>
      );
    case 'globe':
      return (
        <svg viewBox="0 0 32 32" className="h-6 w-6 shrink-0" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="11" stroke={c1} strokeWidth="2.5" />
          <path d="M5 17C10 12 22 12 27 17" stroke={c2} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="16" cy="11" r="2.2" fill={c1} />
        </svg>
      );
    case 'sun':
      return (
        <svg viewBox="0 0 32 32" className="h-6 w-6 shrink-0" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="6" fill={c2} />
          <path d="M4 20C10 13 22 13 28 20L24 23C19 18 13 18 8 23L4 20Z" fill={c1} />
        </svg>
      );
    case 'horizon':
      return (
        <svg viewBox="0 0 36 28" className="h-6 w-8 shrink-0" fill="none" aria-hidden="true">
          <path d="M3 18C10 9 24 8 33 14" stroke={c1} strokeWidth="3" strokeLinecap="round" />
          <path d="M7 22C14 15 24 15 31 19" stroke={c2} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'compass':
      return (
        <svg viewBox="0 0 32 32" className="h-6 w-6 shrink-0" fill="none" aria-hidden="true">
          <path d="M16 3L27 16L16 29L5 16L16 3Z" stroke={c1} strokeWidth="2.4" />
          <path d="M16 9L21 16L16 23L11 16L16 9Z" fill={c2} />
        </svg>
      );
    case 'peak':
      return (
        <svg viewBox="0 0 36 28" className="h-6 w-8 shrink-0" fill="none" aria-hidden="true">
          <path d="M3 24L14 6L21 18L26 11L33 24H3Z" fill={c1} />
          <path d="M14 6L18 13L10 16L14 6Z" fill={c2} />
        </svg>
      );
    case 'delta':
      return (
        <svg viewBox="0 0 36 28" className="h-6 w-8 shrink-0" fill="none" aria-hidden="true">
          <path d="M4 22L28 6L22 22H4Z" fill={c1} />
          <path d="M16 22L32 10L28 22H16Z" fill={c2} />
        </svg>
      );
  }
}

const HERO_CATEGORIES: HeroCategoryCard[] = [
  {
    title: 'تبلیغات داخل پرواز',
    category: 'In-flight Magazine',
    image: '/src/assets/images/inflight_magazine_cabin_1797201469487.jpg',
    alt: 'کابین پرواز و فضای تبلیغاتی داخل هواپیما',
    icon: 'plane',
  },
  {
    title: 'تبلیغات فرودگاهی',
    category: 'Airport Billboards',
    image: '/src/assets/images/airport_billboard_exterior_1797201469769.jpg',
    alt: 'سازه‌ها و بیلبوردهای تبلیغاتی فرودگاه',
    icon: 'pin',
  },
  {
    title: 'نمایشگرها و سازه‌های تبلیغاتی',
    category: 'Airport Digital Screens',
    image: '/src/assets/images/airport_digital_screens_1797201469506.jpg',
    alt: 'نمایشگرهای دیجیتال سالن‌های فرودگاهی',
    icon: 'monitor',
  },
  {
    title: 'مجلات و نشریات تخصصی',
    category: 'Sponsored Aviation Content',
    image: '/src/assets/images/cat_aviation_digital_news_1797207820405.jpg',
    alt: 'مجله تخصصی داخل پرواز و نشریات هوانوردی',
    icon: 'book',
  },
  {
    title: 'رویدادها و نمایشگاه‌های هوانوردی',
    category: 'Aviation Events',
    image: '/src/assets/images/aviation_expo_conference_1797201470291.jpg',
    alt: 'نمایشگاه و همایش تخصصی صنعت هوانوردی',
    icon: 'calendar',
  },
  {
    title: 'خدمات تولید محتوا و کمپین',
    category: 'Aviation News Media',
    image: '/src/assets/images/service_creative_media_installation_1797255240671.jpg',
    alt: 'خدمات رسانه‌ای، دیجیتال و اجرای کمپین هوانوردی',
    icon: 'camera',
  },
];

const SHORT_CATEGORY_TAGS: Partial<Record<MediaCategory, string>> = {
  'In-flight Magazine': 'مجله داخل پرواز',
  'Airport Digital Screens': 'نمایشگر دیجیتال',
  'Airport Billboards': 'بیلبورد',
  'Terminal Ambient Advertising': 'تبلیغات محیطی',
  'CIP & VIP Lounges': 'سالن CIP',
  'Aviation Websites': 'وب‌سایت',
  'Aviation News Media': 'پایگاه خبری',
  'Sponsored Aviation Content': 'رپورتاژ تخصصی',
  'Aviation Social Media': 'شبکه اجتماعی',
  'Aviation Events': 'رویداد',
  'Aviation Training Centers': 'مرکز آموزش',
  'Aviation Services & Equipment': 'تجهیزات و خدمات',
};

function formatPublicMediaTitle(rawTitle: string): string {
  return rawTitle
    .replace(/^(نمونه\s+رسانه\s+|نمونه\s+)/, '')
    .replace(/\s*\(نمونه[^)]*\)/g, '')
    .replace(/\s+نمونه/g, '')
    .trim();
}

function formatPublicMediaDescription(rawDesc: string): string {
  return rawDesc
    .replace(/\s*\(داده\s*نمایشی\)/g, '')
    .replace(/\s*\(نمونه[^)]*\)/g, '')
    .replace(/\s+نمونه(?=\s|$|\.|،)/g, '')
    .trim();
}

function renderCategoryIcon(icon: HeroCategoryCard['icon']) {
  const cls = 'h-[18px] w-[18px] shrink-0 text-white/90';
  switch (icon) {
    case 'plane':
      return <Plane className={cls} />;
    case 'pin':
      return <MapPin className={cls} />;
    case 'monitor':
      return <Monitor className={cls} />;
    case 'book':
      return <BookOpen className={cls} />;
    case 'calendar':
      return <CalendarDays className={cls} />;
    case 'camera':
      return <Camera className={cls} />;
  }
}

const ORANGE_BTN =
  'inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-gradient-to-l from-[#F5944F] to-[#E8692F] font-bold text-white shadow-lg shadow-[#E2622B]/30 transition-all hover:brightness-110';

export const LandingPage: React.FC = () => {
  const { hash } = useLocation();
  const { media } = useApp();
  const [mediaOffset, setMediaOffset] = useState(0);
  const [partnerOffset, setPartnerOffset] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );
  const mediaViewportRef = useRef<HTMLDivElement | null>(null);
  const partnersViewportRef = useRef<HTMLDivElement | null>(null);
  const [mediaViewportW, setMediaViewportW] = useState(0);
  const [partnersViewportW, setPartnersViewportW] = useState(0);

  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const selectedMedia = useMemo(
    () =>
      media
        .filter((item) => item.active)
        .sort((a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating),
    [media]
  );

  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return;
    const observers: ResizeObserver[] = [];

    if (mediaViewportRef.current) {
      const update = () => {
        if (mediaViewportRef.current) {
          setMediaViewportW(mediaViewportRef.current.clientWidth);
        }
      };
      update();
      const ro = new ResizeObserver(update);
      ro.observe(mediaViewportRef.current);
      observers.push(ro);
    }

    if (partnersViewportRef.current) {
      const update = () => {
        if (partnersViewportRef.current) {
          setPartnersViewportW(partnersViewportRef.current.clientWidth);
        }
      };
      update();
      const ro = new ResizeObserver(update);
      ro.observe(partnersViewportRef.current);
      observers.push(ro);
    }

    return () => {
      observers.forEach((o) => o.disconnect());
    };
  }, [selectedMedia.length]);

  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.replace('#', ''));
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [hash]);

  const visibleCount = viewportWidth >= 1024 ? 4 : viewportWidth >= 640 ? 2 : 1;
  const maxMediaOffset = Math.max(0, selectedMedia.length - visibleCount);
  const safeMediaOffset = Math.min(mediaOffset, maxMediaOffset);
  const mediaSlideW = mediaViewportW > 0 ? Math.floor(mediaViewportW / visibleCount) : 0;
  const mediaTranslatePx = Math.round(safeMediaOffset * mediaSlideW);

  const visiblePartnersCount = viewportWidth >= 1024 ? 5 : viewportWidth >= 640 ? 3 : 2;
  const maxPartnerOffset = Math.max(0, COMMERCIAL_PARTNERS.length - visiblePartnersCount);
  const safePartnerOffset = Math.min(partnerOffset, maxPartnerOffset);
  const partnerSlideW =
    partnersViewportW > 0 ? Math.floor(partnersViewportW / visiblePartnersCount) : 0;
  const partnerTranslatePx = Math.round(safePartnerOffset * partnerSlideW);

  return (
    <div className="bg-gradient-to-b from-[#FDF6F0] via-[#FBF1E9] to-[#F8EBE0] text-[#16202C]">
      {/* 1. HERO */}
      <section className="relative isolate -mt-[74px] flex min-h-[440px] flex-col justify-between overflow-hidden bg-[#08101B] pt-[74px] text-white sm:min-h-[480px] lg:min-h-[520px]">
        {/* Preserved Original Hero Photo */}
        <div className="absolute inset-0 -z-20 overflow-hidden bg-[#08101B]">
          <img
            src="/assets/aistudio/Sunset_Landing_at_the_Terminal_42cf6031.png"
            alt="هواپیما و سالن ترمینال فرودگاه در نور طلایی غروب"
            referrerPolicy="no-referrer"
            decoding="sync"
            fetchPriority="high"
            className="h-full w-full object-cover object-[24%_center] md:object-center"
          />
        </div>
        {/* Measured Cinematic Scrims */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-l from-[#070E18]/92 via-[#0A1320]/56 via-48% to-[#0A1320]/16"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -z-10 h-28 bg-gradient-to-b from-[#070E18]/70 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 -z-10 h-28 bg-gradient-to-t from-[#070E18]/65 via-[#070E18]/18 to-transparent"
        />

        {/* Hero Main Content Row */}
        <div className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-between gap-8 px-4 pb-8 pt-10 sm:px-6 lg:px-8 lg:pb-10 lg:pt-12">
          {/* Right (RTL Primary): Headline & Actions */}
          <div className="hero-entrance-reveal max-w-xl">
            <div className="flex items-center gap-3 text-[11px] font-bold tracking-[0.14em] text-[#E4E8EE]/90 sm:text-xs">
              <span>شبکه تبلیغات صنعت هوانوردی</span>
              <span className="h-[1.5px] w-10 rounded-full bg-[#F5883F]" aria-hidden="true" />
            </div>

            <h1 className="mt-4 text-3xl font-black leading-[1.24] text-white sm:text-4xl lg:text-[46px] xl:text-[52px]">
              <span className="block">رسانه‌های هوانوردی،</span>
              <span className="mt-1.5 block text-[#F5944F]">یک شبکه یکپارچه</span>
            </h1>

            <p className="mt-4 max-w-md text-justify text-sm leading-[1.85] text-[#DCE2EA] sm:text-[15px]">
              فضایی حرفه‌ای برای اتصال برندها به ظرفیت‌های تبلیغاتی فرودگاه‌ها، خطوط هوایی و رسانه‌های تخصصی کشور.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4 sm:gap-5">
              <Link
                to="/marketplace"
                className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-full bg-gradient-to-l from-[#F7AE62] via-[#F28C43] to-[#E2622B] px-7 py-3.5 text-xs font-extrabold text-white shadow-[0_14px_34px_-8px_rgba(242,140,67,0.65)] transition-all duration-200 hover:brightness-105 active:scale-[0.98] sm:text-sm"
              >
                <span>جست‌وجوی رسانه‌ها</span>
                <ArrowLeft className="h-4 w-4" />
              </Link>

              <span className="hidden h-8 w-px bg-white/25 sm:inline-block" aria-hidden="true" />

              <Link
                to="/register"
                className="group inline-flex items-center gap-3 whitespace-nowrap text-xs font-bold text-white/95 transition-colors hover:text-[#F5944F] sm:text-sm"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/45 bg-white/5 backdrop-blur-sm transition-colors group-hover:border-[#F5944F] group-hover:bg-[#F5944F]/15">
                  <Handshake className="h-4 w-4 text-white transition-colors group-hover:text-[#F5944F]" />
                </span>
                <span>شروع همکاری</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CATEGORIES */}
      <section id="categories" className="scroll-mt-20 pb-8 pt-10 lg:pt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-9 w-[3px] rounded-full bg-[#E2622B]" aria-hidden="true" />
                <div>
                  <h2 className="text-xl font-extrabold text-[#16202C] sm:text-[22px]">
                    دسته‌بندی رسانه‌ها
                  </h2>
                  <p className="mt-1.5 text-xs font-medium text-[#5B636E]">
                    دسترسی به طیف گسترده‌ای از ظرفیت‌های تبلیغاتی در صنعت هوانوردی
                  </p>
                </div>
              </div>
            </div>
            <Link
              to="/marketplace"
              className="mt-1 shrink-0 whitespace-nowrap border-b border-[#E2622B]/60 pb-0.5 text-xs font-bold text-[#E2622B] transition-colors hover:text-[#B94D1E]"
            >
              مشاهده همه رسانه‌ها
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {HERO_CATEGORIES.map((item) => (
              <Link
                key={item.title}
                to={`/marketplace?category=${encodeURIComponent(item.category)}`}
                className="group relative aspect-[1/1.02] overflow-hidden rounded-[14px] bg-[#0B131E] shadow-[0_8px_20px_-8px_rgba(60,35,20,0.45)] transition-transform duration-300 hover:-translate-y-1"
              >
                <img
                  src={item.image}
                  alt={item.alt}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#08101B]/95 via-[#08101B]/25 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 px-3 pb-3.5">
                  <h3 className="flex-1 text-[11.5px] font-bold leading-snug text-white">
                    {item.title}
                  </h3>
                  {renderCategoryIcon(item.icon)}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 2.5 ABOUT ALOVATION EDITORIAL SHOWCASE */}
      <section className="py-5 lg:py-7">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[30px] border border-white/10 bg-[#0B131E] px-6 py-8 text-white shadow-[0_28px_60px_-28px_rgba(8,16,27,0.58)] sm:px-9 sm:py-10 lg:rounded-[34px] lg:px-12 lg:py-12">
            {/* Subtle warm atmospheric sheen + hairline frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(62%_75%_at_12%_18%,rgba(245,148,79,0.16),transparent_62%),radial-gradient(48%_58%_at_92%_88%,rgba(226,98,43,0.1),transparent_60%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-l from-transparent via-[#F5944F]/45 to-transparent"
            />

            <div className="relative grid grid-cols-1 items-center gap-9 lg:grid-cols-12 lg:gap-12">
              {/* Text Side (Right in RTL) */}
              <div className="lg:col-span-6">
                <div className="flex items-center gap-3 text-[11px] font-bold tracking-[0.14em] text-[#CBD2DC]">
                  <span>درباره ALOVATION</span>
                  <span className="h-[1.5px] w-10 rounded-full bg-[#F5944F]" aria-hidden="true" />
                </div>

                <h2 className="mt-4 text-2xl font-black leading-[1.35] text-white sm:text-3xl lg:text-[36px]">
                  نگاهی نو به{' '}
                  <span className="bg-gradient-to-l from-[#F8B077] to-[#E8692F] bg-clip-text text-transparent">
                    تبلیغات هوانوردی
                  </span>
                </h2>

                <p className="mt-4 max-w-xl text-justify text-[14px] leading-[1.95] text-[#C6CDD7]">
                  در شبکه یکپارچه ALOVATION، ظرفیت‌های تبلیغاتی فرودگاه‌ها، پروازها، سالن‌های CIP و رسانه‌های تخصصی هوانوردی را شفاف ببینید، مقایسه کنید و کمپین خود را بدون واسطه‌گری پراکنده اجرا نمایید.
                </p>

                {/* Crisp Editorial Value Points */}
                <div className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-3 sm:gap-5">
                  <div className="border-t border-white/12 pt-3.5">
                    <CheckCheck className="h-4 w-4 text-[#F5944F]" />
                    <p className="mt-2 text-[12.5px] font-bold text-white">رسانه‌های تاییدشده</p>
                    <p className="mt-1 text-justify text-[11.5px] leading-relaxed text-[#9DA8B6]">
                      دسترسی مستقیم به ظرفیت‌های معتبر و به‌روز صنعت
                    </p>
                  </div>
                  <div className="border-t border-white/12 pt-3.5">
                    <Globe className="h-4 w-4 text-[#F5944F]" />
                    <p className="mt-2 text-[12.5px] font-bold text-white">شفافیت تعرفه و مخاطب</p>
                    <p className="mt-1 text-justify text-[11.5px] leading-relaxed text-[#9DA8B6]">
                      مقایسه دقیق مشخصات، بازه اکران و برآورد دسترسی
                    </p>
                  </div>
                  <div className="border-t border-white/12 pt-3.5">
                    <Handshake className="h-4 w-4 text-[#F5944F]" />
                    <p className="mt-2 text-[12.5px] font-bold text-white">هماهنگی یکپارچه</p>
                    <p className="mt-1 text-justify text-[11.5px] leading-relaxed text-[#9DA8B6]">
                      از استعلام و رزرو تا گزارش اجرای کمپین در یک مسیر
                    </p>
                  </div>
                </div>

                {/* Compact Metrics Strip */}
                <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-4 border-y border-white/10 py-4">
                  <div className="tabular-nums">
                    <span className="block text-xl font-black text-white sm:text-2xl">
                      {NETWORK_STATS.partners}
                    </span>
                    <span className="mt-0.5 block text-[11px] font-medium text-[#A9B3C1]">
                      همکار رسانه‌ای فعال
                    </span>
                  </div>
                  <span className="hidden h-8 w-px bg-white/12 sm:block" aria-hidden="true" />
                  <div className="tabular-nums">
                    <span className="block text-xl font-black text-white sm:text-2xl">
                      {NETWORK_STATS.audience}
                    </span>
                    <span className="mt-0.5 block text-[11px] font-medium text-[#A9B3C1]">
                      مخاطب بالقوه ماهانه
                    </span>
                  </div>
                  <span className="hidden h-8 w-px bg-white/12 sm:block" aria-hidden="true" />
                  <div className="tabular-nums">
                    <span className="block text-xl font-black text-white sm:text-2xl">
                      {formatNumberFa(ALL_MEDIA_CATEGORIES.length)}
                    </span>
                    <span className="mt-0.5 block text-[11px] font-medium text-[#A9B3C1]">
                      دسته‌بندی تخصصی رسانه
                    </span>
                  </div>
                </div>

                {/* CTA Row */}
                <div className="mt-7 flex flex-wrap items-center gap-5">
                  <Link to="/about" className={`${ORANGE_BTN} px-6 py-3 text-[13px]`}>
                    <span>آشنایی بیشتر با ALOVATION</span>
                    <ArrowLeft className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/marketplace"
                    className="group inline-flex items-center gap-2 border-b border-white/30 pb-1 text-[12.5px] font-bold text-[#E5E9F0] transition-colors hover:border-[#F5944F] hover:text-[#F8B077]"
                  >
                    <span>مشاهده بازارچه رسانه‌ها</span>
                    <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
                  </Link>
                </div>
              </div>

              {/* Visual Side (Left in RTL) — Dual Editorial Composition */}
              <div className="relative lg:col-span-6">
                <div className="relative sm:pb-10 sm:pl-10">
                  {/* Primary Lounge Image */}
                  <div className="group relative h-[260px] w-full overflow-hidden rounded-[26px] border border-white/12 bg-[#121D2B] shadow-[0_24px_50px_-24px_rgba(0,0,0,0.65)] sm:h-[340px] lg:h-[380px]">
                    <img
                      src="/src/assets/images/airport_vip_lounge_1797201470579.jpg"
                      alt="فضای سالن تشریفات CIP با نمایشگرهای دیجیتال و چشم‌انداز باند فرودگاه"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#08101B]/80 via-[#08101B]/10 to-transparent"
                    />

                    {/* Subtle Corner Highlight Tag */}
                    <div className="absolute right-4 top-4 flex items-center gap-2.5 rounded-2xl border border-white/15 bg-[#0B131E]/80 px-3.5 py-2.5 text-white backdrop-blur-md sm:right-5 sm:top-5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F5944F]/20 text-[#F5944F]">
                        <Plane className="h-4 w-4" />
                      </span>
                      <div className="leading-tight">
                        <span className="block text-[11px] font-extrabold">تجربه ویژه</span>
                        <span className="mt-0.5 block text-[10px] text-[#CBD2DC]">
                          فرودگاه، CIP و پرواز
                        </span>
                      </div>
                    </div>

                    {/* Caption on Bottom Right (keeps left corner clean for inset) */}
                    <div className="absolute bottom-4 right-4 max-w-[230px] text-right sm:bottom-5 sm:right-5 sm:max-w-[260px]">
                      <p className="text-[12.5px] font-extrabold leading-snug text-white">
                        پوشش سراسری در نقاط طلایی سفر
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-[#D4DBE4]">
                        همراهی برند شما از گیت پرواز تا سالن‌های VIP و فضای داخل کابین
                      </p>
                    </div>
                  </div>

                  {/* Secondary Editorial Inset (bottom-left over empty dark lounge foreground) */}
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:absolute sm:bottom-0 sm:left-0 sm:mt-0 sm:block sm:w-[215px] lg:w-[240px]">
                    <div className="group overflow-hidden rounded-[20px] border-[4px] border-[#0B131E] bg-[#121D2B] shadow-[0_18px_36px_-14px_rgba(0,0,0,0.75)] ring-1 ring-white/15">
                      <div className="relative h-[150px] w-full overflow-hidden sm:h-[138px] lg:h-[150px]">
                        <img
                          src="/src/assets/images/cat_luxury_vip_cabin_1797208245535.jpg"
                          alt="کابین پرواز اختصاصی در نور غروب با مخاطبان رده‌بالا"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.05]"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#08101B]/75 via-transparent to-transparent"
                        />
                        <span className="absolute bottom-2.5 right-3 text-[11px] font-bold text-white">
                          رسانه‌های داخل پرواز
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ADVERTISERS & PROVIDERS */}
      <section className="py-4 lg:py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Advertisers (right) */}
            <div className="group relative flex min-h-[300px] overflow-hidden rounded-[22px] bg-[#F3E7DB] shadow-[0_14px_30px_-14px_rgba(80,50,30,0.3)]">
              <img
                src="/src/assets/images/panel_advertiser_bg_1797711634275.jpg"
                alt="ترمینال مدرن فرودگاهی در نور طلایی آفتاب با چشم‌انداز هواپیما"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover object-left transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-l from-[#FAF2E8]/96 via-[#F7ECE0]/82 via-52% to-[#F7ECE0]/15"
              />
              <div className="relative z-10 flex w-full flex-col justify-between p-7 sm:p-8 lg:w-[68%]">
                <div>
                  <h2 className="text-2xl font-black text-[#16202C]">برای تبلیغ‌دهندگان</h2>
                  <p className="mt-3 text-justify text-[12.5px] leading-[1.9] text-[#3F4650]">
                    بهترین فرصت‌های تبلیغاتی را در صنعت هوانوردی پیدا کنید و کمپین خود را هوشمندانه مدیریت کنید.
                  </p>
                  <ul className="mt-4 space-y-2">
                    {['جست‌وجوی رسانه‌های مناسب', 'دریافت پیش‌فاکتور', 'ردیابی اجرای کمپین'].map((b) => (
                      <li key={b} className="flex items-center gap-2 text-xs font-semibold text-[#1D2733]">
                        <CheckCheck className="h-4 w-4 shrink-0 text-[#E2622B]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-6">
                  <Link
                    to="/register?role=advertiser"
                    className={`${ORANGE_BTN} px-7 py-2.5 text-xs`}
                  >
                    ثبت‌نام تبلیغ‌دهنده
                  </Link>
                </div>
              </div>
            </div>

            {/* Providers (left) */}
            <div className="group relative flex min-h-[300px] overflow-hidden rounded-[22px] bg-[#0B131E] text-white shadow-[0_14px_30px_-14px_rgba(10,15,25,0.55)]">
              <img
                src="/src/assets/images/panel_provider_bg_1797711633424.jpg"
                alt="سالن فرودگاه مدرن با نمایشگرهای دیجیتال تبلیغاتی در گرگ‌ومیش"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover object-left transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-l from-[#0A1320]/96 via-[#0C1625]/82 via-52% to-[#0C1625]/18"
              />
              <div className="relative z-10 flex w-full flex-col justify-between p-7 sm:p-8 lg:w-[68%]">
                <div>
                  <h2 className="text-2xl font-black text-white">برای ارائه‌دهندگان رسانه</h2>
                  <p className="mt-3 text-justify text-[12.5px] leading-[1.9] text-[#D7DEE7]">
                    فرصتی بی‌نظیر برای معرفی ظرفیت‌های تبلیغاتی خود و دریافت درخواست‌های معتبر.
                  </p>
                  <ul className="mt-4 space-y-2">
                    {['معرفی ظرفیت‌های رسانه‌ای', 'دریافت درخواست‌های تبلیغاتی', 'مدیریت کمپین‌ها'].map((b) => (
                      <li key={b} className="flex items-center gap-2 text-xs font-semibold text-[#F3F5F8]">
                        <CheckCheck className="h-4 w-4 shrink-0 text-[#F5883F]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-6">
                  <Link
                    to="/register?role=provider"
                    className={`${ORANGE_BTN} px-7 py-2.5 text-xs`}
                  >
                    ثبت‌نام ارائه‌دهنده رسانه
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FEATURED MEDIA */}
      <section id="featured-media" className="scroll-mt-20 py-10 lg:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="h-9 w-[3px] rounded-full bg-[#E2622B]" aria-hidden="true" />
              <div>
                <h2 className="text-xl font-extrabold text-[#16202C] sm:text-[22px]">رسانه‌های منتخب</h2>
                <p className="mt-1.5 text-xs font-medium text-[#5B636E]">
                  پربازدیدترین ظرفیت‌های تبلیغاتی شبکه ALOVATION با جزئیات مخاطب و تعرفه پایه
                </p>
              </div>
            </div>
            <Link
              to="/marketplace"
              className="mt-1 whitespace-nowrap border-b border-[#E2622B]/60 pb-0.5 text-xs font-bold text-[#E2622B] transition-colors hover:text-[#B94D1E]"
            >
              مشاهده همه رسانه‌ها
            </Link>
          </div>

          <div className="relative mt-6">
            {selectedMedia.length > visibleCount && (
              <>
                <button
                  type="button"
                  onClick={() => setMediaOffset((p) => Math.max(0, p - 1))}
                  disabled={safeMediaOffset === 0}
                  aria-label="رسانه‌های قبلی"
                  className="absolute -right-4 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#E6DDD3] bg-white text-[#16202C] shadow-[0_8px_20px_rgba(22,32,44,0.14)] transition-all duration-200 hover:scale-105 hover:border-[#E2622B] hover:bg-[#E2622B] hover:text-white active:scale-95 disabled:opacity-35 disabled:hover:scale-100 disabled:hover:border-[#E6DDD3] disabled:hover:bg-white disabled:hover:text-[#16202C] lg:flex"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setMediaOffset((p) => Math.min(maxMediaOffset, p + 1))}
                  disabled={safeMediaOffset >= maxMediaOffset}
                  aria-label="رسانه‌های بعدی"
                  className="absolute -left-4 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#E6DDD3] bg-white text-[#16202C] shadow-[0_8px_20px_rgba(22,32,44,0.14)] transition-all duration-200 hover:scale-105 hover:border-[#E2622B] hover:bg-[#E2622B] hover:text-white active:scale-95 disabled:opacity-35 disabled:hover:scale-100 disabled:hover:border-[#E6DDD3] disabled:hover:bg-white disabled:hover:text-[#16202C] lg:flex"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </>
            )}

            {selectedMedia.length > 0 ? (
              <>
                <div ref={mediaViewportRef} className="overflow-hidden py-3 -my-3">
                  <div
                    className="flex transition-transform duration-[600ms] ease-[cubic-bezier(0.25,0.8,0.25,1)]"
                    style={{
                      transform:
                        mediaSlideW > 0
                          ? `translateX(${mediaTranslatePx}px)`
                          : `translateX(${safeMediaOffset * (100 / visibleCount)}%)`,
                    }}
                  >
                    {selectedMedia.map((item) => {
                      const title = formatPublicMediaTitle(item.persianTitle || item.name);
                      const shortDesc = formatPublicMediaDescription(item.description);
                      const categoryLabel = SHORT_CATEGORY_TAGS[item.category] || CATEGORY_LABELS[item.category];
                      return (
                        <div
                          key={item.id}
                          style={
                            mediaSlideW > 0
                              ? { width: `${mediaSlideW}px` }
                              : { flexBasis: `${100 / visibleCount}%` }
                          }
                          className="shrink-0 px-2.5"
                        >
                          <Link
                            to={`/marketplace/${item.id}`}
                            className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E6DDD3] bg-white shadow-[0_12px_28px_-16px_rgba(22,32,44,0.16)] transition-all duration-300 hover:-translate-y-1 hover:border-[#E2622B]/45 hover:shadow-[0_18px_36px_-16px_rgba(226,98,43,0.22)]"
                          >
                            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#121C29]">
                              {item.imageUrl ? (
                                <img
                                  src={item.imageUrl}
                                  alt={title}
                                  referrerPolicy="no-referrer"
                                  decoding="sync"
                                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                                />
                              ) : null}
                              <div
                                aria-hidden="true"
                                className="absolute inset-0 bg-gradient-to-t from-[#0B131E]/70 via-[#0B131E]/10 to-transparent"
                              />
                              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 px-4 pb-3 text-[11px] font-medium text-white/95">
                                <span className="inline-flex items-center gap-1.5 truncate">
                                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#F5883F]" />
                                  <span className="truncate">{item.airportName || item.city}</span>
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-1 flex-col p-5">
                              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#6E7580]">
                                <span className="truncate text-[#E2622B]">{categoryLabel}</span>
                                <span aria-hidden="true">·</span>
                                <span className="shrink-0">{item.city}</span>
                              </div>

                              <h3 className="mt-2 line-clamp-2 min-h-[2.75rem] text-[15px] font-extrabold leading-[1.45] text-[#16202C] transition-colors group-hover:text-[#E2622B]">
                                {title}
                              </h3>

                              <p className="mt-1.5 line-clamp-2 min-h-[2.45rem] text-justify text-xs leading-[1.7] text-[#5B636E]">
                                {shortDesc}
                              </p>

                              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#EFE6DC] pt-3.5">
                                <div>
                                  <span className="block text-[10.5px] font-medium text-[#6E7580]">
                                    مخاطب ماهانه
                                  </span>
                                  <span className="mt-1 block text-[13.5px] font-extrabold text-[#16202C] tabular-nums">
                                    {formatCompactNumber(item.monthlyAudience)} نفر
                                  </span>
                                </div>
                                <div className="border-r border-[#EFE6DC] pr-3">
                                  <span className="block text-[10.5px] font-medium text-[#6E7580]">
                                    شروع تعرفه
                                  </span>
                                  <span className="mt-1 block text-[13.5px] font-extrabold text-[#E2622B] tabular-nums">
                                    {formatCompactCurrency(item.basePrice, item.currency)}
                                  </span>
                                </div>
                              </div>

                              <div className="mt-4 flex items-center justify-between border-t border-[#F4EDE5] pt-3 text-[11.5px] font-bold text-[#16202C] transition-colors group-hover:text-[#E2622B]">
                                <span>مشاهده مشخصات و رزرو</span>
                                <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
                              </div>
                            </div>
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {maxMediaOffset > 0 && (
                  <div className="mt-5 flex items-center justify-center gap-3 lg:hidden">
                    <button
                      type="button"
                      onClick={() => setMediaOffset((p) => Math.max(0, p - 1))}
                      disabled={safeMediaOffset === 0}
                      aria-label="رسانه‌های قبلی"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6DDD3] bg-white text-[#16202C] shadow-sm transition-colors hover:border-[#E2622B] hover:text-[#E2622B] disabled:opacity-35"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMediaOffset((p) => Math.min(maxMediaOffset, p + 1))}
                      disabled={safeMediaOffset >= maxMediaOffset}
                      aria-label="رسانه‌های بعدی"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6DDD3] bg-white text-[#16202C] shadow-sm transition-colors hover:border-[#E2622B] hover:text-[#E2622B] disabled:opacity-35"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-2xl border border-[#E5DDD4] bg-white p-8 text-center">
                <p className="text-sm font-bold text-[#16202C]">
                  در حال حاضر رسانه‌ای برای نمایش فعال نیست.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. COMMERCIAL PARTNERS */}
      <section id="partners" className="py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-stretch gap-5 lg:flex-row lg:items-center">
            <div className="shrink-0 lg:w-[20%]">
              <h2 className="text-lg font-extrabold text-[#16202C] sm:text-xl">شرکای تجاری ما</h2>
              <p className="mt-1 text-[11px] text-[#5B636E]">همراه در مسیر توسعه صنعت هوانوردی</p>
            </div>
            <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-3">
              <button
                type="button"
                onClick={() => setPartnerOffset((p) => (p <= 0 ? maxPartnerOffset : p - 1))}
                aria-label="شرکای قبلی"
                className="flex h-10 w-8 shrink-0 items-center justify-center text-[#16202C] drop-shadow-[0_2px_2px_rgba(22,32,44,0.28)] transition-all duration-150 hover:scale-110 hover:text-[#E2622B] hover:drop-shadow-[0_4px_6px_rgba(226,98,43,0.34)] active:translate-y-px active:scale-95"
              >
                <ChevronRight className="h-6 w-6" strokeWidth={2.75} />
              </button>

              <div ref={partnersViewportRef} className="min-w-0 flex-1 overflow-hidden">
                <div
                  className="flex transition-transform duration-[600ms] ease-[cubic-bezier(0.25,0.8,0.25,1)]"
                  style={{
                    transform:
                      partnerSlideW > 0
                        ? `translateX(${partnerTranslatePx}px)`
                        : `translateX(${safePartnerOffset * (100 / visiblePartnersCount)}%)`,
                  }}
                >
                  {COMMERCIAL_PARTNERS.map((p, i) => (
                    <div
                      key={p.id}
                      style={
                        partnerSlideW > 0
                          ? { width: `${partnerSlideW}px` }
                          : { flexBasis: `${100 / visiblePartnersCount}%` }
                      }
                      className={`group flex h-16 shrink-0 cursor-default items-center justify-center px-3 transition-opacity duration-300 ${
                        i > 0 ? 'border-r border-[#E3D6CA]/75' : ''
                      }`}
                    >
                      <div
                        dir="ltr"
                        className="flex items-center gap-2.5 grayscale opacity-65 transition-all duration-300 group-hover:scale-105 group-hover:grayscale-0 group-hover:opacity-100"
                      >
                        {renderPartnerMark(p)}
                        <div className="flex flex-col text-left leading-none">
                          <span
                            className="text-[13px] font-black tracking-tight transition-colors duration-300"
                            style={{ color: p.accentColor }}
                          >
                            {p.enName}
                          </span>
                          <span className="mt-1 text-[10px] font-bold text-[#4B525C]" dir="rtl">
                            {p.name}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPartnerOffset((p) => (p >= maxPartnerOffset ? 0 : p + 1))}
                aria-label="شرکای بعدی"
                className="flex h-10 w-8 shrink-0 items-center justify-center text-[#16202C] drop-shadow-[0_2px_2px_rgba(22,32,44,0.28)] transition-all duration-150 hover:scale-110 hover:text-[#E2622B] hover:drop-shadow-[0_4px_6px_rgba(226,98,43,0.34)] active:translate-y-px active:scale-95"
              >
                <ChevronLeft className="h-6 w-6" strokeWidth={2.75} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. NETWORK STATS */}
      <section id="network-overview" className="scroll-mt-20 pb-8 pt-3">
        <div className="mx-auto max-w-[1200px] px-3 sm:px-4">
          <div className="relative overflow-hidden rounded-[26px] bg-[#0C1522] text-white shadow-2xl">
            <img
              src="/src/assets/images/hero_aviation_network_1797201469175.jpg"
              alt="هواپیما بر فراز شبکه رسانه‌های صنعت هوانوردی"
              referrerPolicy="no-referrer"
              className="absolute inset-y-0 right-0 h-full w-[62%] object-cover object-[60%_center] opacity-70"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#0C1522] from-35% via-[#0C1522]/90 to-[#0C1522]/10"
            />
            <div className="relative z-10 grid grid-cols-1 items-center gap-6 px-7 py-8 lg:grid-cols-[1.25fr_1.5fr_auto] lg:gap-8 lg:px-10">
              <div>
                <h2 className="text-xl font-extrabold leading-snug text-white sm:text-2xl">
                  شبکه‌ای قدرتمند برای رشد برند شما
                </h2>
                <p className="mt-2 text-[11px] leading-relaxed text-[#CBD2DC]">
                  با دسترسی به ظرفیت‌های متنوع رسانه‌ای در صنعت هوانوردی
                </p>
              </div>

              <div className="grid grid-cols-3 text-center">
                {[
                  { Icon: Handshake, value: NETWORK_STATS.partners, label: 'همکار رسانه‌ای' },
                  { Icon: Users, value: NETWORK_STATS.audience, label: 'مخاطب بالقوه' },
                  {
                    Icon: BarChart3,
                    value: `+${formatNumberFa(ALL_MEDIA_CATEGORIES.length)}`,
                    label: 'دسته‌بندی رسانه',
                  },
                ].map(({ Icon, value, label }, i) => (
                  <div
                    key={label}
                    className={`flex flex-col items-center px-2 ${i > 0 ? 'border-r border-white/15' : ''}`}
                  >
                    <Icon className="h-6 w-6 text-[#F5883F]" />
                    <span dir="ltr" className="mt-2 text-2xl font-black text-white">{value}</span>
                    <span className="mt-1 text-[11px] font-medium text-[#CBD2DC]">{label}</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-center lg:justify-end">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#F5883F]/60 bg-[#121D2D]/85 px-6 py-2.5 text-xs font-bold text-white transition-colors hover:border-[#F5883F] hover:bg-[#F5883F]"
                >
                  <span>بیشتر بدانید</span>
                  <ArrowLeft className="h-3.5 w-3.5 text-[#F5883F]" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CTA BANNER */}
      <ClosingCtaBanner
        eyebrow="همراهی در اکوسیستم رسانه‌ای هوانوردی"
        title="آماده‌اید تا برند خود را به آسمان برسانید؟"
        description="به شبکه تخصصی ALOVATION بپیوندید؛ رسانه‌های فرودگاهی، درون‌پروازی و دیجیتال را مقایسه کنید و کمپین بعدی خود را حرفه‌ای‌تر اجرا نمایید."
        primaryLabel="شروع همکاری"
        primaryTo="/register"
        secondaryLabel="مشاهده رسانه‌ها"
        secondaryTo="/marketplace"
        topSurfaceClassName="from-[#FBF2EB]"
        imageSrc="/src/assets/images/hero_cinematic_airport_tarmac_1797207819814.jpg"
        imageAlt="باند فرودگاه و هواپیما در غروب آفتاب"
      />
    </div>
  );
};
