import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  Briefcase,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  FileSearch,
  Gem,
  Landmark,
  MapPin,
  PlaneTakeoff,
  Search,
  Target,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MediaCategory } from '../../types';
import {
  CATEGORY_LABELS,
  formatCompactCurrency,
  formatCompactNumber,
} from '../../utils/formatters';
import { ClosingCtaBanner } from '../../components/public/ClosingCtaBanner';

type GoalTabId = 'awareness' | 'vip' | 'b2b';

interface GoalTab {
  id: GoalTabId;
  label: string;
  headline: string;
  description: string;
  image: string;
  imageAlt: string;
  audience: string;
  recommendedCategory: MediaCategory;
  recommendedLabel: string;
  channels: string[];
  outcomes: string[];
}

const GOAL_TABS: GoalTab[] = [
  {
    id: 'awareness',
    label: 'آگاهی گسترده برند',
    headline: 'دیده‌شدن پیوسته برند در مسیرهای پرتردد فرودگاهی',
    description:
      'برای کمپین‌های معرفی محصول، کمپین‌های فصلی گردشگری، بانک‌ها و برندهای مصرفی که به دنبال بیشترین تکرار مشاهده توسط مسافران داخلی و بین‌المللی هستند.',
    image: '/src/assets/images/cat_terminal_ambient_1797207820952.jpg',
    imageAlt: 'فضای روشن ترمینال فرودگاه با نمایشگرهای دیجیتال تبلیغاتی',
    audience: 'مسافران پروازهای داخلی و خارجی، خانواده‌ها و همراهان',
    recommendedCategory: 'Airport Digital Screens',
    recommendedLabel: 'مشاهده نمایشگرهای دیجیتال فرودگاهی',
    channels: [
      'شبکه نمایشگرهای دیجیتال سالن‌های انتظار و گیت‌ها',
      'بیلبوردهای بزرگراهی و مسیر ورودی فرودگاه‌ها',
      'لایت‌باکس‌ها و سازه‌های محیطی سالن تحویل بار',
    ],
    outcomes: [
      'میانگین توقف بالا در سالن‌های انتظار پرواز',
      'پوشش هدفمند در شهرهای کلیدی (تهران، مشهد، شیراز، کیش)',
      'تکرار منظم پیام برند در طول روزهای کمپین',
    ],
  },
  {
    id: 'vip',
    label: 'جذب مشتریان VIP',
    headline: 'ارتباط مستقیم با مدیران ارشد، سرمایه‌گذاران و مسافران پروازی',
    description:
      'در فضاهای آرام و تشریفاتی بدون شلوغی رسانه‌های عمومی، پیام برند خود را در سطحی متمایز به مخاطبان با قدرت خرید بالا ارائه دهید.',
    image: '/src/assets/images/airport_vip_lounge_1797201470579.jpg',
    imageAlt: 'سالن تشریفات VIP فرودگاه با چشم‌انداز باند پرواز',
    audience: 'مدیران تجاری، مسافران پروازهای تجاری و گردشگران لوکس',
    recommendedCategory: 'CIP & VIP Lounges',
    recommendedLabel: 'مشاهده سالن‌های تشریفات CIP و VIP',
    channels: [
      'فضاهای برندینگ و استندهای اختصاصی سالن‌های CIP و VIP',
      'مجلات چاپی داخل پرواز و صفحات پشت جلد',
      'رپورتاژهای سبک زندگی و سفر در نشریات پروازی',
    ],
    outcomes: [
      'زمان مطالعه و تماس بالا با محتوای تبلیغاتی',
      'هم‌نشینی برند با تجربه سفر پریمیوم',
      'مناسب بانکداری اختصاصی، هتل‌ها، خودرو و برندهای لوکس',
    ],
  },
  {
    id: 'b2b',
    label: 'کمپین‌های تخصصی B2B',
    headline: 'دسترسی متمرکز به تصمیم‌گیران و فعالان صنعت هوانوردی',
    description:
      'اگر مخاطب شما مدیران ایرلاین‌ها، شرکت‌های خدمات فرودگاهی، آژانس‌های مسافرتی یا خریداران تجهیزات تخصصی است، کمپین را روی رسانه‌های حرفه‌ای متمرکز کنید.',
    image: '/src/assets/images/aviation_expo_conference_1797201470291.jpg',
    imageAlt: 'همایش و نمایشگاه تخصصی صنعت هوانوردی',
    audience: 'مدیران اجرایی، تأمین‌کنندگان، آژانس‌ها و متخصصان هوایی',
    recommendedCategory: 'Aviation Events',
    recommendedLabel: 'مشاهده رویدادها و رسانه‌های تخصصی',
    channels: [
      'اسپانسرشیپ همایش‌ها و نمایشگاه‌های تخصصی هوانوردی',
      'تبلیغات بنری و رپورتاژ در پایگاه‌های خبری هوایی',
      'حضور برند در شبکه‌های اجتماعی و مراکز آموزش تخصصی',
    ],
    outcomes: [
      'هدف‌گیری دقیق بدون هدررفت بودجه رسانه‌ای',
      'امکان ایجاد همکاری‌های سازمانی و لیدهای باکیفیت',
      'تقویت جایگاه تخصصی برند در بازار هوانوردی ایران',
    ],
  },
];

const WORKFLOW_STEPS = [
  {
    num: '۰۱',
    title: 'انتخاب هدف، شهر و رسانه‌ها',
    desc: 'در بازارگاه ALOVATION بر اساس استان، فرودگاه، نوع رسانه و مخاطب ماهانه جست‌وجو کنید و گزینه‌های برتر را کنار هم مقایسه نمایید.',
  },
  {
    num: '۰۲',
    title: 'درخواست پیش‌فاکتور (RFQ)',
    desc: 'بازه زمانی دلخواه را بر اساس تقویم هجری شمسی ثبت کنید و پیشنهادهای شفاف قیمت و تخفیف بسته‌ای را مستقیم دریافت کنید.',
  },
  {
    num: '۰۳',
    title: 'تأیید قرارداد و ارسال فایل',
    desc: 'پس از انتخاب پیشنهاد مناسب، قرارداد و فاکتور به‌صورت یکپارچه صادر می‌شود و فایل تبلیغاتی برای تأیید فنی و اکران ثبت می‌گردد.',
  },
  {
    num: '۰۴',
    title: 'ردیابی اجرا و دریافت گزارش',
    desc: 'وضعیت اکران هر رسانه، تاریخ شروع و پایان و مستندات تصویری اجرای کمپین را در یک پنل متمرکز پیگیری کنید.',
  },
];

const ADVERTISER_SECTORS = [
  {
    Icon: Landmark,
    title: 'بانک‌ها و خدمات مالی',
    desc: 'معرفی کارت‌های بانکی، خدمات اعتباری، صرافی و راهکارهای سرمایه‌گذاری به مسافران پرتردد.',
  },
  {
    Icon: PlaneTakeoff,
    title: 'هتل‌ها، گردشگری و آژانس‌ها',
    desc: 'جذب مستقیم مسافران پروازها برای تورها، مجموعه‌های اقامتی، مقاصد تفریحی و خدمات مسافرتی.',
  },
  {
    Icon: Gem,
    title: 'برندهای لوکس، خودرو و فناوری',
    desc: 'تقویت تصویر برند در محیط‌های پرتجربه و مدرن فرودگاهی و سالن‌های تشریفات.',
  },
  {
    Icon: Briefcase,
    title: 'آژانس‌های تبلیغاتی و B2B',
    desc: 'برنامه‌ریزی سریع‌تر کمپین مشتریان و دسترسی یکپارچه به فهرست رسانه‌های تخصصی کشور.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'آیا برای بررسی رسانه‌ها و تعرفه‌ها حتماً باید ثبت‌نام کنیم؟',
    a: 'خیر. همین حالا می‌توانید بازارگاه رسانه‌ها را بدون ثبت‌نام مرور کنید، جزئیات مخاطب و بازه تعرفه پایه را ببینید و پس از انتخاب گزینه‌ها، برای ارسال استعلام یا رزرو حساب تبلیغ‌دهنده بسازید.',
  },
  {
    q: 'چگونه از واقعی‌بودن مشخصات و ظرفیت رسانه‌ها مطمئن شویم؟',
    a: 'ارائه‌دهندگان رسانه پس از بررسی مدارک بهره‌برداری و کاتالوگ فنی تأیید می‌شوند. همچنین ابعاد، فرمت فایل، موقعیت مکانی و ظرفیت آزاد هر ماه به‌صورت شفاف در صفحه هر رسانه ثبت شده است.',
  },
  {
    q: 'آیا می‌توانیم برای چند فرودگاه یا رسانه به‌صورت هم‌زمان استعلام بگیریم؟',
    a: 'بله. می‌توانید رسانه‌های منتخب از شهرها و دسته‌بندی‌های مختلف را در صفحه مقایسه کنار هم بررسی کرده و درخواست استعلام خود را بر اساس زمان‌بندی کمپین ثبت نمایید.',
  },
  {
    q: 'واحد قیمت‌گذاری و زمان‌بندی کمپین‌ها در پلتفرم چیست؟',
    a: 'تمام تعرفه‌ها در بازار ایران به تومان نمایش داده می‌شوند و برنامه‌ریزی اکران، استعلام‌ها و قراردادها بر پایه تقویم هجری شمسی انجام می‌گیرد.',
  },
  {
    q: 'پس از شروع اکران چگونه اجرای کمپین را بررسی می‌کنیم؟',
    a: 'تمام مراحل سفارش از تأیید فایل تا شروع اکران و بارگذاری مستندات اجرا (عکس، گزارش پخش یا نسخه چاپی) در پنل اختصاصی کمپین شما ثبت و قابل پیگیری است.',
  },
];

function cleanPublicTitle(rawTitle: string): string {
  return rawTitle
    .replace(/^(نمونه\s+رسانه\s+|نمونه\s+)/, '')
    .replace(/\s*\(نمونه[^)]*\)/g, '')
    .replace(/\s+نمونه/g, '')
    .trim();
}

export const ForAdvertisersPage: React.FC = () => {
  const { media } = useApp();
  const [activeGoalId, setActiveGoalId] = useState<GoalTabId>('awareness');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const activeGoal = GOAL_TABS.find((t) => t.id === activeGoalId) || GOAL_TABS[0];

  const featuredSample = useMemo(
    () =>
      media
        .filter((m) => m.active)
        .sort((a, b) => Number(b.featured) - Number(a.featured) || b.monthlyAudience - a.monthlyAudience)
        .slice(0, 3),
    [media]
  );

  return (
    <div className="bg-[#FDF9F4] text-[#16202C]">
      {/* 1. HERO */}
      <section className="relative isolate overflow-hidden bg-[#0B131E] text-white">
        <img
          src="/src/assets/images/cat_luxury_vip_cabin_1797208245535.jpg"
          alt="کابین هواپیمای VIP بر فراز ابرها در نور طلایی غروب"
          referrerPolicy="no-referrer"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-l from-[#08101B]/95 via-[#0B131E]/72 to-[#0B131E]/25"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-t from-[#08101B] to-transparent"
        />

        <div className="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 lg:px-8 lg:pb-24 lg:pt-24">
          <div className="max-w-2xl">
            <p className="text-xs font-bold text-[#F5944F]">
              ویژه برندها، آژانس‌های تبلیغاتی، گردشگری، بانک‌ها و شرکت‌های تخصصی
            </p>
            <h1 className="mt-4 text-3xl font-black leading-[1.3] text-white sm:text-4xl lg:text-[44px]">
              برند خود را در لحظه سفر و توجه مسافران هوانوردی نمایش دهید
            </h1>
            <p className="mt-5 max-w-xl text-justify text-[15px] leading-[1.95] text-[#DCE3EC]">
              ظرفیت‌های تبلیغاتی فرودگاه‌ها، سالن‌های تشریفات CIP، مجلات داخل پرواز، رسانه‌های خبری و رویدادهای هوانوردی ایران را در یک پلتفرم شفاف کشف، مقایسه و برنامه‌ریزی کنید.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/register?role=advertiser"
                className="inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-gradient-to-l from-[#F5944F] to-[#E2622B] px-7 py-3.5 text-sm font-bold text-white shadow-[0_14px_30px_-10px_rgba(226,98,43,0.55)] transition-all hover:brightness-110"
              >
                <span>شروع برنامه‌ریزی کمپین</span>
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link
                to="/marketplace"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/35 bg-[#0B131E]/55 px-7 py-3.5 text-sm font-bold text-white backdrop-blur-md transition-colors hover:border-white/70 hover:bg-white/15"
              >
                <Search className="h-4 w-4" />
                <span>جست‌وجو در بازارگاه</span>
              </Link>
            </div>
          </div>

          {/* Proof Strip */}
          <div className="mt-14 grid grid-cols-2 gap-6 border-t border-white/15 pt-8 sm:grid-cols-4">
            {[
              { value: '+۸۰', label: 'همکار رسانه‌ای و بهره‌بردار' },
              { value: '+۵۰۰K', label: 'مخاطب بالقوه ماهانه در شبکه' },
              { value: '۱۲ دسته‌بندی', label: 'از فرودگاه تا رسانه دیجیتال' },
              { value: 'تعرفه شفاف', label: 'استعلام و مقایسه به تومان' },
            ].map((stat, idx) => (
              <div
                key={stat.value}
                className={idx > 0 ? 'sm:border-r sm:border-white/15 sm:pr-6' : ''}
              >
                <p dir={stat.value.startsWith('+') ? 'ltr' : undefined} className={`text-lg font-black text-white sm:text-xl tabular-nums ${stat.value.startsWith('+') ? 'text-right' : ''}`}>
                  {stat.value}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#B8C2CF]">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE GOAL SWITCHER */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-xl">
              <p className="text-xs font-bold text-[#E2622B]">انتخاب استراتژی کمپین</p>
              <h2 className="mt-2.5 text-2xl font-black leading-snug text-[#16202C] sm:text-3xl">
                کدام ترکیب رسانه‌ای با هدف برند شما هم‌خوان‌تر است؟
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="اهداف کمپین تبلیغاتی"
              className="inline-flex w-full overflow-x-auto rounded-xl border border-[#E6DDD3] bg-[#F4EDE4] p-1 sm:w-auto"
            >
              {GOAL_TABS.map((tab) => {
                const active = tab.id === activeGoalId;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveGoalId(tab.id)}
                    className={`flex-1 whitespace-nowrap rounded-lg px-4 py-2.5 text-xs font-bold transition-colors sm:flex-none ${
                      active
                        ? 'bg-[#16202C] text-white shadow-sm'
                        : 'text-[#5B636E] hover:text-[#16202C]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 items-stretch gap-8 overflow-hidden rounded-3xl border border-[#E6DDD3] bg-white lg:grid-cols-12">
            <div className="relative min-h-[280px] overflow-hidden bg-[#0B131E] lg:col-span-5 lg:min-h-full">
              <img
                src={activeGoal.image}
                alt={activeGoal.imageAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
            </div>

            <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-7">
              <div>
                <h3 className="text-xl font-black leading-snug text-[#16202C] sm:text-2xl">
                  {activeGoal.headline}
                </h3>
                <p className="mt-3 text-justify text-sm leading-[1.9] text-[#5B636E]">{activeGoal.description}</p>
                <p className="mt-4 text-xs font-bold text-[#16202C]">
                  مخاطب هدف: <span className="font-medium text-[#5B636E]">{activeGoal.audience}</span>
                </p>

                <div className="mt-6 grid grid-cols-1 gap-6 border-t border-[#EFE6DC] pt-6 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-extrabold text-[#16202C]">رسانه‌های پیشنهادی</p>
                    <ul className="mt-3 space-y-2.5">
                      {activeGoal.channels.map((ch) => (
                        <li key={ch} className="flex items-start gap-2 text-xs leading-relaxed text-[#4B525C]">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E2622B]" />
                          <span>{ch}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="sm:border-r sm:border-[#EFE6DC] sm:pr-6">
                    <p className="text-xs font-extrabold text-[#16202C]">نتایج مورد انتظار</p>
                    <ul className="mt-3 space-y-2.5">
                      {activeGoal.outcomes.map((out) => (
                        <li key={out} className="flex items-start gap-2 text-xs leading-relaxed text-[#4B525C]">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16202C]" />
                          <span>{out}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-[#F4EDE5] pt-5">
                <Link
                  to={`/marketplace?category=${encodeURIComponent(activeGoal.recommendedCategory)}`}
                  className="inline-flex items-center gap-2 whitespace-nowrap text-xs font-extrabold text-[#E2622B] transition-colors hover:text-[#B94D1E]"
                >
                  <span>{activeGoal.recommendedLabel}</span>
                  <ArrowLeft className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CAPABILITIES BENTO GRID */}
      <section className="border-y border-[#ECE3D8] bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-bold text-[#E2622B]">چرا خرید رسانه از ALOVATION؟</p>
            <h2 className="mt-2.5 text-2xl font-black leading-snug text-[#16202C] sm:text-3xl">
              تصمیم‌گیری سریع‌تر بر پایه اطلاعات واقعی و تعرفه شفاف
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-2xl bg-[#0B131E] p-7 text-white sm:p-9 lg:col-span-7">
              <img
                src="/src/assets/images/agency_campaign_showcase_1797256540012.jpg"
                alt="سازه تبلیغاتی مدرن در سالن ترمینال فرودگاه"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover opacity-35"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-l from-[#0B131E]/95 via-[#0B131E]/75 to-[#0B131E]/35"
              />
              <div className="relative z-10 max-w-md">
                <FileSearch className="h-6 w-6 text-[#F5944F]" />
                <h3 className="mt-4 text-xl font-black leading-snug text-white">
                  جست‌وجو، فیلتر و مقایسه هم‌زمان رسانه‌ها
                </h3>
                <p className="mt-3 text-justify text-sm leading-[1.85] text-[#D7DEE7]">
                  به‌جای تماس با ده‌ها شرکت مختلف، ظرفیت‌ها را بر اساس استان، شهر، فرودگاه، مخاطب ماهانه، ابعاد و تعرفه پایه در یک جدول مقایسه کنار هم ببینید.
                </p>
              </div>
              <Link
                to="/app/compare"
                className="relative z-10 mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-[#F5944F] hover:text-white"
              >
                <span>ورود به ابزار مقایسه</span>
                <ArrowLeft className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[#E6DDD3] bg-[#FDF9F4] p-7 sm:p-8 lg:col-span-5">
              <div>
                <Target className="h-6 w-6 text-[#E2622B]" />
                <h3 className="mt-4 text-lg font-black text-[#16202C]">
                  استعلام پیش‌فاکتور (RFQ) هدفمند
                </h3>
                <p className="mt-2.5 text-justify text-[13px] leading-[1.85] text-[#5B636E]">
                  بودجه، بازه زمانی و هدف کمپین را ثبت کنید تا از بهره‌برداران تأییدشده پیشنهاد رسمی با جزئیات هزینه تولید و تخفیف دریافت نمایید.
                </p>
              </div>
              <div className="mt-6 border-t border-[#E6DDD3] pt-4 text-xs font-semibold text-[#4B525C]">
                مقایسه آسان پیشنهادها پیش از نهایی‌کردن قرارداد
              </div>
            </div>

            <div className="rounded-2xl border border-[#E6DDD3] bg-[#FDF9F4] p-7 lg:col-span-4">
              <CalendarDays className="h-5 w-5 text-[#E2622B]" />
              <h3 className="mt-4 text-base font-black text-[#16202C]">برنامه‌ریزی با تقویم جلالی</h3>
              <p className="mt-2 text-justify text-xs leading-[1.85] text-[#5B636E]">
                تمامی بازه‌های رزرو، ظرفیت خالی ماهانه و زمان‌بندی کمپین‌ها کاملاً مطابق تقویم هجری شمسی تنظیم شده‌اند.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6DDD3] bg-[#FDF9F4] p-7 lg:col-span-4">
              <Building2 className="h-5 w-5 text-[#E2622B]" />
              <h3 className="mt-4 text-base font-black text-[#16202C]">مدیریت یکپارچه سفارش و فایل</h3>
              <p className="mt-2 text-justify text-xs leading-[1.85] text-[#5B636E]">
                مراحل تأیید فایل‌های تبلیغاتی، قرارداد، فاکتور و ارتباط مستقیم با ارائه‌دهنده رسانه در یک فضای متمرکز انجام می‌شود.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6DDD3] bg-[#FDF9F4] p-7 lg:col-span-4">
              <BarChart3 className="h-5 w-5 text-[#E2622B]" />
              <h3 className="mt-4 text-base font-black text-[#16202C]">ردیابی اجرا و مستندات کمپین</h3>
              <p className="mt-2 text-justify text-xs leading-[1.85] text-[#5B636E]">
                گزارش پیشرفت کمپین، مستندات تصویری اکران و خلاصه هزینه‌ها را برای ارائه به مدیران یا مشتریان آژانس آماده در اختیار دارید.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SAMPLE LIVE MEDIA PREVIEW */}
      {featuredSample.length > 0 && (
        <section className="py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold text-[#E2622B]">نمونه‌ای از بازارگاه</p>
                <h2 className="mt-2.5 text-2xl font-black text-[#16202C] sm:text-3xl">
                  فرصت‌های تبلیغاتی آماده رزرو و استعلام
                </h2>
              </div>
              <Link
                to="/marketplace"
                className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-bold text-[#E2622B] hover:text-[#B94D1E]"
              >
                <span>مشاهده همه رسانه‌ها</span>
                <ArrowLeft className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-9 grid grid-cols-1 gap-6 md:grid-cols-3">
              {featuredSample.map((item) => {
                const title = cleanPublicTitle(item.persianTitle || item.name);
                return (
                  <Link
                    key={item.id}
                    to={`/marketplace/${item.id}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-[#E6DDD3] bg-white transition-all duration-200 hover:-translate-y-1 hover:border-[#E2622B]/50 hover:shadow-[0_18px_36px_-16px_rgba(226,98,43,0.18)]"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0B131E]">
                      {item.imageUrl && (
                        <img
                          src={item.imageUrl}
                          alt={title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      )}
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#0B131E]/75 via-transparent to-transparent"
                      />
                      <span className="absolute bottom-3 right-4 inline-flex items-center gap-1.5 text-[11px] font-medium text-white">
                        <MapPin className="h-3.5 w-3.5 text-[#F5944F]" />
                        <span>{item.airportName || item.city}</span>
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-[11px] font-semibold text-[#6E7580]">
                        <span className="text-[#E2622B]">{CATEGORY_LABELS[item.category]}</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>{item.city}</span>
                      </p>
                      <h3 className="mt-2 line-clamp-2 min-h-[2.75rem] text-[15px] font-extrabold leading-[1.45] text-[#16202C] transition-colors group-hover:text-[#E2622B]">
                        {title}
                      </h3>
                      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#EFE6DC] pt-3.5">
                        <div>
                          <span className="block text-[10.5px] text-[#6E7580]">مخاطب ماهانه</span>
                          <span className="mt-1 block text-sm font-extrabold text-[#16202C] tabular-nums">
                            {formatCompactNumber(item.monthlyAudience)} نفر
                          </span>
                        </div>
                        <div className="border-r border-[#EFE6DC] pr-3">
                          <span className="block text-[10.5px] text-[#6E7580]">شروع تعرفه</span>
                          <span className="mt-1 block text-sm font-extrabold text-[#E2622B] tabular-nums">
                            {formatCompactCurrency(item.basePrice, item.currency)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 5. HOW IT WORKS (DARK BAND) */}
      <section className="bg-[#0B131E] py-16 text-white lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold text-[#F5944F]">نحوه اجرای کمپین</p>
              <h2 className="mt-2.5 text-2xl font-black text-white sm:text-3xl">
                از انتخاب رسانه تا گزارش اجرا در ۴ گام ساده
              </h2>
            </div>
            <Link
              to="/login?role=advertiser"
              className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-bold text-[#F5944F] hover:text-white"
            >
              <span>ورود به پنل تبلیغ‌دهندگان</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((step, i) => (
              <div
                key={step.num}
                className={`border-t border-white/15 pt-6 ${
                  i > 0 ? 'lg:border-r lg:border-t-0 lg:pr-7 lg:pt-0' : 'lg:border-t-0 lg:pt-0'
                }`}
              >
                <span className="text-2xl font-black text-[#F5944F] tabular-nums">{step.num}.</span>
                <h3 className="mt-3 text-base font-extrabold text-white">{step.title}</h3>
                <p className="mt-2.5 text-justify text-xs leading-[1.9] text-[#B8C2CF]">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. SECTORS */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-bold text-[#E2622B]">صنایع مناسب</p>
            <h2 className="mt-2.5 text-2xl font-black text-[#16202C] sm:text-3xl">
              بیشترین بازدهی برای چه برندها و کسب‌وکارهایی است؟
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ADVERTISER_SECTORS.map(({ Icon, title, desc }) => (
              <div
                key={title}
                className="flex flex-col border-t-2 border-[#E6DDD3] pt-5 transition-colors hover:border-[#E2622B]"
              >
                <Icon className="h-5 w-5 text-[#E2622B]" />
                <h3 className="mt-3.5 text-sm font-black text-[#16202C]">{title}</h3>
                <p className="mt-2 text-justify text-xs leading-[1.85] text-[#5B636E]">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FAQ */}
      <section className="border-t border-[#ECE3D8] bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-bold text-[#E2622B]">پرسش‌های متداول</p>
            <h2 className="mt-2 text-2xl font-black text-[#16202C] sm:text-3xl">
              پاسخ به سوالات رایج تبلیغ‌دهندگان
            </h2>
          </div>

          <div className="mt-10 divide-y divide-[#ECE3D8] border-y border-[#ECE3D8]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className={`transition-colors duration-500 ${isOpen ? 'bg-[#FDF9F4]/60' : 'bg-transparent'}`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className={`flex w-full items-center justify-between gap-4 px-2 py-5 text-right text-sm font-extrabold transition-colors duration-300 hover:text-[#E2622B] ${
                      isOpen ? 'text-[#E2622B]' : 'text-[#16202C]'
                    }`}
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen ? 'rotate-180 text-[#E2622B]' : 'text-[#6E7580]'
                      }`}
                    />
                  </button>
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p
                        className={`px-2 pb-5 text-justify text-[13px] leading-[1.9] text-[#5B636E] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isOpen ? 'translate-y-0' : '-translate-y-1.5'
                        }`}
                      >
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. CLOSING CTA */}
      <ClosingCtaBanner
        eyebrow="ویژه برندها و آژانس‌های تبلیغاتی"
        title="کمپین بعدی برندتان را هوشمندانه‌تر برنامه‌ریزی کنید"
        description="حساب تبلیغ‌دهنده بسازید، رسانه‌های منتخب فرودگاهی و پروازی را مقایسه کنید و اولین استعلام قیمت خود را ثبت نمایید."
        primaryLabel="ساخت حساب تبلیغ‌دهنده"
        primaryTo="/register?role=advertiser"
        secondaryLabel="جست‌وجوی رسانه‌ها"
        secondaryTo="/marketplace"
        topSurfaceClassName="from-white"
        imageSrc="/src/assets/images/agency_campaign_showcase_1797256540012.jpg"
        imageAlt="نمایش کمپین‌های برند در رسانه‌های صنعت هوانوردی"
      />
    </div>
  );
};
