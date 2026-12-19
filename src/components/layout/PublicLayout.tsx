import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  CalendarDays,
  ChevronDown,
  Globe,
  Instagram,
  Layers,
  Linkedin,
  Menu,
  Monitor,
  Newspaper,
  Plane,
  Send,
  Wrench,
  X,
} from 'lucide-react';
import { AlovationLogo } from '../common/AlovationLogo';
import { MediaCategory } from '../../types';

interface MegaCategoryItem {
  category: MediaCategory;
  title: string;
  subtitle: string;
  image: string;
  alt: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MEGA_CATEGORIES: MegaCategoryItem[] = [
  {
    category: 'Airport Digital Screens',
    title: 'نمایشگرهای دیجیتال',
    subtitle: 'استند و ویدئووال‌های پرتردد ترمینال',
    image: '/src/assets/images/airport_digital_screens_1797201469506.jpg',
    alt: 'نمایشگرهای دیجیتال فرودگاهی',
    icon: Monitor,
  },
  {
    category: 'In-flight Magazine',
    title: 'مجلات پروازی',
    subtitle: 'تبلیغات درون کابین با زمان مطالعه بالا',
    image: '/src/assets/images/inflight_magazine_cabin_1797201469487.jpg',
    alt: 'مجله پروازی داخل کابین هواپیما',
    icon: BookOpen,
  },
  {
    category: 'Airport Billboards',
    title: 'بیلبوردهای فرودگاهی',
    subtitle: 'سازه‌های شاخص مسیر ورودی و محوطه',
    image: '/src/assets/images/airport_billboard_exterior_1797201469769.jpg',
    alt: 'بیلبورد خارجی فرودگاه',
    icon: Layers,
  },
  {
    category: 'CIP & VIP Lounges',
    title: 'سالن‌های CIP و VIP',
    subtitle: 'دسترسی مستقیم به مدیران و مسافران ویژه',
    image: '/src/assets/images/airport_vip_lounge_1797201470579.jpg',
    alt: 'سالن تشریفات اختصاصی فرودگاه',
    icon: Plane,
  },
  {
    category: 'Terminal Ambient Advertising',
    title: 'تبلیغات محیطی ترمینال',
    subtitle: 'پل هوایی، گیت‌ها و برندینگ فضایی',
    image: '/src/assets/images/cat_terminal_ambient_1797207820952.jpg',
    alt: 'تبلیغات محیطی در فضای ترمینال',
    icon: Building2,
  },
  {
    category: 'Aviation Websites',
    title: 'وب‌سایت‌های هوانوردی',
    subtitle: 'بنر و اسپانسرشیپ درگاه‌های رزرو و مرجع',
    image: '/src/assets/images/cat_aviation_digital_news_1797207820405.jpg',
    alt: 'رسانه‌ها و وب‌سایت‌های دیجیتال هوانوردی',
    icon: Globe,
  },
  {
    category: 'Aviation News Media',
    title: 'رسانه‌های خبری هوایی',
    subtitle: 'رپورتاژ و پوشش تخصصی صنعت پرواز',
    image: '/src/assets/images/agency_editorial_hero_1797256540592.jpg',
    alt: 'رسانه‌های خبری تخصصی هوانوردی',
    icon: Newspaper,
  },
  {
    category: 'Aviation Events',
    title: 'رویدادها و نمایشگاه‌ها',
    subtitle: 'حمایت مالی و حضور در رویدادهای هوایی',
    image: '/src/assets/images/aviation_expo_conference_1797201470291.jpg',
    alt: 'نمایشگاه و همایش صنعت هوانوردی',
    icon: CalendarDays,
  },
  {
    category: 'Aviation Services & Equipment',
    title: 'خدمات و تجهیزات هوایی',
    subtitle: 'رسانه‌های آشیانه، کترینگ و ناوگان',
    image: '/src/assets/images/cat_aviation_services_hangar_1797207821185.jpg',
    alt: 'خدمات فنی و آشیانه هواپیما',
    icon: Wrench,
  },
];

export const PublicLayout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCatsOpen, setMobileCatsOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [activeCatIndex, setActiveCatIndex] = useState(0);
  const closeTimerRef = useRef<number | null>(null);
  const { pathname, search } = useLocation();
  const isHome = pathname === '/';
  const [scrolled, setScrolled] = useState(false);

  const activeCategory = MEGA_CATEGORIES[activeCatIndex] || MEGA_CATEGORIES[0];

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const openMegaMenu = () => {
    clearCloseTimer();
    setMegaOpen(true);
  };

  const scheduleCloseMega = () => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setMegaOpen(false);
    }, 160);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMegaOpen(false);
    setMobileMenuOpen(false);
  }, [pathname, search]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      clearCloseTimer();
    };
  }, []);

  const navItems = [
    { to: '/', label: 'خانه', end: true },
    { to: '/marketplace', label: 'دسته‌بندی', hasMegaMenu: true },
    { to: '/how-it-works', label: 'نحوه همکاری' },
    { to: '/for-providers', label: 'ارائه دهندگان' },
    { to: '/for-advertisers', label: 'تبلیغ‌دهندگان' },
    { to: '/contact', label: 'تماس با ما' },
  ];

  const solidHeader = !isHome || scrolled || mobileMenuOpen || megaOpen;

  return (
    <div className="min-h-screen bg-[#FBF2EB] text-[#16202C]">
      <header
        className={`sticky top-0 z-40 transition-colors duration-200 ${
          solidHeader
            ? 'border-b border-white/10 bg-[#0B131E]/95 text-white backdrop-blur-md'
            : 'border-b border-transparent bg-transparent text-white'
        }`}
        onMouseLeave={scheduleCloseMega}
      >
        <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="whitespace-nowrap shrink-0">
            <AlovationLogo showSubtitle darkSurface palette="sunset" />
          </Link>

          <nav className="hidden items-center gap-6 lg:flex" aria-label="ناوبری اصلی">
            {navItems.map((item) =>
              item.hasMegaMenu ? (
                <button
                  key={item.to}
                  type="button"
                  onMouseEnter={openMegaMenu}
                  onFocus={openMegaMenu}
                  onClick={() => setMegaOpen((v) => !v)}
                  aria-expanded={megaOpen}
                  aria-haspopup="true"
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border-b-2 py-1 text-[13px] font-medium transition-colors ${
                    megaOpen || pathname.startsWith('/marketplace')
                      ? 'border-[#F08846] font-bold text-white'
                      : 'border-transparent text-[#CBD2DC] hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      megaOpen ? 'rotate-180 text-[#F08846]' : 'opacity-75'
                    }`}
                  />
                </button>
              ) : (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onMouseEnter={scheduleCloseMega}
                  className={({ isActive }) =>
                    `whitespace-nowrap shrink-0 border-b-2 py-1 text-[13px] font-medium transition-colors ${
                      isActive
                        ? 'border-[#F08846] font-bold text-white'
                        : 'border-transparent text-[#CBD2DC] hover:text-white'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              )
            )}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/register"
              className="hidden whitespace-nowrap shrink-0 rounded-full border border-white/30 bg-white/5 px-5 py-2 text-xs font-bold text-white transition-colors hover:border-white/60 hover:bg-white/15 sm:inline-flex"
            >
              ثبت‌نام
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center whitespace-nowrap shrink-0 rounded-full bg-gradient-to-l from-[#F08846] to-[#E2622B] px-6 py-2 text-xs font-bold text-white shadow-md shadow-[#E2622B]/30 transition-all hover:brightness-110"
            >
              ورود
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="rounded-full border border-white/25 p-2 text-white hover:bg-white/10 lg:hidden"
              aria-label="منوی ناوبری"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Desktop Mega Menu */}
        {megaOpen && (
          <div
            onMouseEnter={openMegaMenu}
            onMouseLeave={scheduleCloseMega}
            className="absolute inset-x-0 top-full hidden border-b border-white/10 bg-[#0D1624]/98 text-white shadow-[0_32px_64px_-24px_rgba(4,9,16,0.75)] backdrop-blur-xl lg:block"
          >
            <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
              <div className="grid grid-cols-12 items-stretch gap-7">
                {/* Right side (RTL start): 9 Categories in 3x3 grid */}
                <div className="col-span-8 flex flex-col justify-between">
                  <div>
                    <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                      <span className="text-xs font-bold text-[#F5944F]">
                        دسته‌بندی رسانه‌های صنعت هوانوردی
                      </span>
                      <span className="text-[11px] text-[#94A3B8]">
                        ۹ گروه منتخب برای برنامه‌ریزی کمپین
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-x-4 gap-y-2">
                      {MEGA_CATEGORIES.map((cat, idx) => {
                        const Icon = cat.icon;
                        const isActive = idx === activeCatIndex;
                        return (
                          <Link
                            key={cat.category}
                            to={`/marketplace?category=${encodeURIComponent(cat.category)}`}
                            onMouseEnter={() => setActiveCatIndex(idx)}
                            onFocus={() => setActiveCatIndex(idx)}
                            onClick={() => setMegaOpen(false)}
                            className={`group flex items-start gap-3 rounded-xl px-3 py-3 transition-colors duration-150 ${
                              isActive
                                ? 'bg-white/[0.08] text-white'
                                : 'text-[#CBD5E1] hover:bg-white/[0.06] hover:text-white'
                            }`}
                          >
                            <span
                              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors duration-150 ${
                                isActive
                                  ? 'bg-[#E2622B] text-white'
                                  : 'bg-white/[0.07] text-[#F5944F] group-hover:bg-[#E2622B] group-hover:text-white'
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-[13px] font-bold text-white">
                                {cat.title}
                              </p>
                              <p className="mt-1 line-clamp-1 text-[11px] leading-snug text-[#94A3B8]">
                                {cat.subtitle}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
                    <Link
                      to="/marketplace"
                      onClick={() => setMegaOpen(false)}
                      className="inline-flex items-center gap-1.5 font-bold text-[#F5944F] transition-colors hover:text-[#FBBF8B]"
                    >
                      <span>مشاهده همه ۱۲ دسته‌بندی رسانه</span>
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      to="/for-advertisers"
                      onClick={() => setMegaOpen(false)}
                      className="font-medium text-[#CBD5E1] transition-colors hover:text-white"
                    >
                      راهنمای انتخاب رسانه برای برندها
                    </Link>
                  </div>
                </div>

                {/* Left side (RTL end): Dynamic photo preview card */}
                <div className="col-span-4">
                  <Link
                    to={`/marketplace?category=${encodeURIComponent(activeCategory.category)}`}
                    onClick={() => setMegaOpen(false)}
                    className="group relative flex h-full min-h-[260px] flex-col justify-end overflow-hidden rounded-2xl border border-white/10 bg-[#080E18]"
                  >
                    <img
                      key={activeCategory.image}
                      src={activeCategory.image}
                      alt={activeCategory.alt}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#080E18] via-[#080E18]/55 to-transparent"
                    />
                    <div className="relative z-10 p-5">
                      <div className="mb-1.5 flex items-center gap-2">
                        <span aria-hidden="true" className="h-[2px] w-5 bg-[#F5944F]" />
                        <span className="text-[11px] font-bold text-[#F7B685]">پیش‌نمایش دسته</span>
                      </div>
                      <h3 className="text-lg font-extrabold text-white">{activeCategory.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#D8E0EA]">
                        {activeCategory.subtitle}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#F5944F] transition-transform duration-150 group-hover:-translate-x-1">
                        <span>مشاهده ظرفیت‌های این دسته</span>
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-white/10 bg-[#0B131E] px-4 py-5 text-white lg:hidden">
            <div className="flex flex-col gap-1.5">
              {navItems.map((item) =>
                item.hasMegaMenu ? (
                  <div key={item.to}>
                    <button
                      type="button"
                      onClick={() => setMobileCatsOpen((v) => !v)}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-[#E5E9F0] hover:bg-white/5 hover:text-[#F08846]"
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${
                          mobileCatsOpen ? 'rotate-180 text-[#F08846]' : ''
                        }`}
                      />
                    </button>
                    {mobileCatsOpen && (
                      <div className="mt-1 mr-3 flex flex-col gap-1 border-r border-white/10 pr-3">
                        {MEGA_CATEGORIES.map((cat) => (
                          <Link
                            key={cat.category}
                            to={`/marketplace?category=${encodeURIComponent(cat.category)}`}
                            onClick={() => {
                              setMobileMenuOpen(false);
                              setMobileCatsOpen(false);
                            }}
                            className="rounded-lg px-2.5 py-2 text-xs font-medium text-[#CBD5E1] hover:bg-white/5 hover:text-[#F5944F]"
                          >
                            {cat.title}
                          </Link>
                        ))}
                        <Link
                          to="/marketplace"
                          onClick={() => {
                            setMobileMenuOpen(false);
                            setMobileCatsOpen(false);
                          }}
                          className="px-2.5 py-2 text-xs font-bold text-[#F5944F]"
                        >
                          مشاهده همه ۱۲ دسته‌بندی
                        </Link>
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-xl px-3 py-2.5 text-sm font-semibold text-[#E5E9F0] hover:bg-white/5 hover:text-[#F08846]"
                  >
                    {item.label}
                  </Link>
                )
              )}
              <Link
                to="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-[#E5E9F0] hover:bg-white/5 hover:text-[#F08846]"
              >
                درباره ما
              </Link>
              <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-white/10 pt-3">
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-full border border-white/30 px-3 py-2.5 text-center text-sm font-bold text-white"
                >
                  ثبت‌نام
                </Link>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-full bg-gradient-to-l from-[#F08846] to-[#E2622B] px-3 py-2.5 text-center text-sm font-bold text-white"
                >
                  ورود
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="bg-[#0B131E] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-8 border-b border-white/10 py-9 lg:flex-row">
            <div className="flex items-center gap-2.5 shrink-0">
              <a
                href="https://www.aparat.com"
                aria-label="آپارات"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black text-white ring-1 ring-white/10 transition-colors hover:bg-[#F08846]"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="4" y="4" width="16" height="16" rx="4" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </a>
              <a
                href="https://www.instagram.com"
                aria-label="اینستاگرام"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black text-white ring-1 ring-white/10 transition-colors hover:bg-[#F08846]"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="https://telegram.org"
                aria-label="تلگرام"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black text-white ring-1 ring-white/10 transition-colors hover:bg-[#F08846]"
              >
                <Send className="h-4 w-4" />
              </a>
              <a
                href="https://www.linkedin.com"
                aria-label="لینکدین"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black text-white ring-1 ring-white/10 transition-colors hover:bg-[#F08846]"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            </div>

            <nav
              aria-label="لینک‌های فوتر"
              className="flex flex-wrap items-center justify-center gap-y-2 text-xs text-[#A9B3C1]"
            >
              <Link to="/" className="px-3 font-bold text-[#F08846] transition-colors hover:text-white">
                خانه
              </Link>
              <span className="text-white/15" aria-hidden="true">|</span>
              <Link to="/marketplace" className="px-3 transition-colors hover:text-white">
                دسته‌بندی
              </Link>
              <span className="text-white/15" aria-hidden="true">|</span>
              <Link to="/how-it-works" className="px-3 transition-colors hover:text-white">
                نحوه همکاری
              </Link>
              <span className="text-white/15" aria-hidden="true">|</span>
              <Link to="/for-providers" className="px-3 transition-colors hover:text-white">
                ارائه دهندگان
              </Link>
              <span className="text-white/15" aria-hidden="true">|</span>
              <Link to="/for-advertisers" className="px-3 transition-colors hover:text-white">
                تبلیغ‌دهندگان
              </Link>
              <span className="text-white/15" aria-hidden="true">|</span>
              <Link to="/about" className="px-3 transition-colors hover:text-white">
                درباره ما
              </Link>
              <span className="text-white/15" aria-hidden="true">|</span>
              <Link to="/contact" className="px-3 transition-colors hover:text-white">
                تماس با ما
              </Link>
            </nav>

            <Link to="/" className="shrink-0">
              <AlovationLogo showSubtitle darkSurface palette="sunset" />
            </Link>
          </div>

          <div className="py-5 text-center text-[11px] text-[#788292]">
            <p>ALOVATION © تمامی حقوق محفوظ است</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
