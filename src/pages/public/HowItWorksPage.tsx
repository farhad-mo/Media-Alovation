import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  FileSignature,
  Handshake,
  Layers,
  Megaphone,
  Search,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { ClosingCtaBanner } from '../../components/public/ClosingCtaBanner';

type TrackId = 'advertiser' | 'provider';

interface StepItem {
  num: string;
  title: string;
  desc: string;
  output: string;
}

const TRACK_DATA: Record<
  TrackId,
  {
    label: string;
    heading: string;
    subtitle: string;
    image: string;
    imageAlt: string;
    ctaLabel: string;
    ctaTo: string;
    secondaryLabel: string;
    secondaryTo: string;
    steps: StepItem[];
  }
> = {
  advertiser: {
    label: 'مسیر تبلیغ‌دهندگان',
    heading: 'از انتخاب رسانه تا گزارش اجرا در یک مسیر شفاف',
    subtitle:
      'برندها و آژانس‌های تبلیغاتی بدون تماس‌های پراکنده و استعلام‌های سنتی، کل چرخه خرید رسانه هوانوردی را در یک پنل یکپارچه مدیریت می‌کنند.',
    image: '/src/assets/images/cat_terminal_ambient_1797207820952.jpg',
    imageAlt: 'فضای روشن ترمینال فرودگاه با نمایشگرهای تبلیغاتی دیجیتال',
    ctaLabel: 'شروع به‌عنوان تبلیغ‌دهنده',
    ctaTo: '/register?role=advertiser',
    secondaryLabel: 'جست‌وجو در بازارگاه',
    secondaryTo: '/marketplace',
    steps: [
      {
        num: '۰۱',
        title: 'کشف و مقایسه رسانه‌ها',
        desc: 'بر اساس استان، شهر، فرودگاه، نوع رسانه و بودجه جست‌وجو کنید و گزینه‌های منتخب را با مشخصات فنی، مخاطب ماهانه و تعرفه پایه کنار هم مقایسه نمایید.',
        output: 'خروجی: فهرست کوتاه رسانه‌های متناسب با هدف کمپین',
      },
      {
        num: '۰۲',
        title: 'ثبت درخواست استعلام (RFQ)',
        desc: 'بازه زمانی دلخواه را بر پایه تقویم هجری شمسی و هدف تبلیغاتی مشخص کنید تا پیشنهاد رسمی قیمت و شرایط تخفیف از ارائه‌دهنده دریافت شود.',
        output: 'خروجی: پیش‌فاکتور رسمی با تفکیک هزینه اکران و تولید',
      },
      {
        num: '۰۳',
        title: 'تأیید قرارداد و ارسال فایل',
        desc: 'پس از انتخاب بهترین پیشنهاد، قرارداد و فاکتور به‌صورت ساختاریافته ثبت می‌شود و فایل‌های گرافیکی یا ویدیویی برای تأیید فنی بارگذاری می‌گردند.',
        output: 'خروجی: سفارش نهایی‌شده و زمان‌بندی قطعی اکران',
      },
      {
        num: '۰۴',
        title: 'اجرا و دریافت مستندات',
        desc: 'روند اکران را در پنل پیگیری کنید و در پایان دوره، مستندات تصویری و گزارش اجرای کمپین را برای ارزیابی و ارائه به تیم بازاریابی دریافت نمایید.',
        output: 'خروجی: پرونده کامل اجرا و گزارش عملکرد کمپین',
      },
    ],
  },
  provider: {
    label: 'مسیر ارائه‌دهندگان رسانه',
    heading: 'عرضه ساختاریافته ظرفیت‌ها و فروش سریع‌تر به برندها',
    subtitle:
      'فرودگاه‌ها، ایرلاین‌ها، نشریات داخل پرواز و رسانه‌های تخصصی، دارایی‌های خود را یک بار ثبت می‌کنند و درخواست‌های معتبر و هدفمند دریافت می‌نمایند.',
    image: '/src/assets/images/airport_digital_screens_1797201469506.jpg',
    imageAlt: 'نمایشگرهای دیجیتال عمودی در سالن اصلی فرودگاه',
    ctaLabel: 'شروع به‌عنوان ارائه‌دهنده رسانه',
    ctaTo: '/register?role=provider',
    secondaryLabel: 'ورود به پنل',
    secondaryTo: '/login?role=provider',
    steps: [
      {
        num: '۰۱',
        title: 'ثبت‌نام و احراز هویت',
        desc: 'اطلاعات مجموعه و مدارک بهره‌برداری یا نمایندگی رسانه را ارسال کنید تا حساب شما با نشان تأییدشده در شبکه فعال شود.',
        output: 'خروجی: پروفایل رسمی و قابل اعتماد برای برندها',
      },
      {
        num: '۰۲',
        title: 'معرفی دارایی‌ها و تقویم جلالی',
        desc: 'مشخصات فنی، ابعاد، تصاویر، نرخ پایه به تومان و تعداد اسلات‌های آزاد هر ماه را برای هر جایگاه رسانه‌ای تعریف نمایید.',
        output: 'خروجی: کاتالوگ آنلاین و تقویم ظرفیت به‌روز',
      },
      {
        num: '۰۳',
        title: 'پاسخ به استعلام‌ها و ارسال پیشنهاد',
        desc: 'درخواست‌های ثبت‌شده با بودجه و زمان‌بندی دقیق در پنل شما نمایش داده می‌شوند؛ پیشنهاد نهایی و شرایط همکاری را مستقیماً ارسال کنید.',
        output: 'خروجی: توافق شفاف و تأیید سفارش بدون واسطه اضافی',
      },
      {
        num: '۰۴',
        title: 'اکران، مستندسازی و تسویه',
        desc: 'پس از تأیید فایل تبلیغاتی، اکران را انجام داده، عکس یا گزارش اجرا را بارگذاری کنید و وضعیت مالی و تسویه هر سفارش را پیگیری نمایید.',
        output: 'خروجی: سابقه معتبر اجرا و گزارش شفاف درآمد',
      },
    ],
  },
};

const COLLABORATION_MODELS = [
  {
    Icon: Search,
    title: 'رزرو مستقیم',
    subtitle: 'مناسب رسانه‌های با تعرفه ثابت',
    desc: 'برای نمایشگرهای دیجیتال، صفحات مجله یا بنرهای تخصصی که قیمت و ظرفیت ماهانه مشخص دارند و برندها می‌توانند سریع‌تر سفارش ثبت کنند.',
  },
  {
    Icon: Target,
    title: 'استعلام قیمت (RFQ)',
    subtitle: 'مناسب بسته‌های سفارشی',
    desc: 'برای بیلبوردهای بزرگ، کمپین‌های چندفرودگاهی یا درخواست‌هایی که نیاز به پیشنهاد قیمت اختصاصی، تخفیف حجمی یا شرایط تولید دارند.',
  },
  {
    Icon: Handshake,
    title: 'اسپانسرشیپ و رویداد',
    subtitle: 'مناسب نمایشگاه‌ها و همایش‌ها',
    desc: 'حمایت مالی از همایش‌های تخصصی هوانوردی، غرفه‌های نمایشگاهی و برنامه‌های برندینگ ویژه در سالن‌های تشریفات.',
  },
  {
    Icon: Layers,
    title: 'کمپین ترکیبی',
    subtitle: 'مناسب برندهای ملی و آژانس‌ها',
    desc: 'ترکیب هم‌زمان رسانه‌های فرودگاهی، داخل پرواز و دیجیتال برای پوشش کامل مسیر سفر مسافر در چندین شهر کشور.',
  },
];

const QUALITY_STANDARDS = [
  {
    Icon: ShieldCheck,
    title: 'احراز هویت طرفین',
    desc: 'بررسی مشخصات و مجوزهای ارائه‌دهندگان رسانه برای حفظ امنیت و اعتماد در تمام تعاملات تجاری.',
  },
  {
    Icon: CalendarDays,
    title: 'هم‌زمانی با تقویم جلالی',
    desc: 'تمام بازه‌های اکران، ظرفیت خالی، پیش‌فاکتورها و قراردادها مطابق تقویم رسمی هجری شمسی تنظیم می‌شوند.',
  },
  {
    Icon: FileSignature,
    title: 'شفافیت تعرفه و قرارداد',
    desc: 'تفکیک روشن هزینه اکران، هزینه چاپ یا نصب، تخفیف‌های دوره‌ای و شرایط قرارداد پیش از نهایی‌شدن سفارش.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'شروع همکاری با ALOVATION چقدر زمان می‌برد؟',
    a: 'ایجاد حساب کاربری کمتر از دو دقیقه زمان می‌برد. پس از ثبت اطلاعات اولیه، تبلیغ‌دهندگان بلافاصله می‌توانند استعلام ثبت کنند و مدارک ارائه‌دهندگان رسانه نیز برای فعال‌سازی نشان تأییدشده بررسی می‌شود.',
  },
  {
    q: 'آیا تمام ارتباطات و مذاکرات داخل پلتفرم انجام می‌شود؟',
    a: 'بله. صندوق پیام اختصاصی، ثبت درخواست استعلام، ارسال پیشنهاد قیمت، تأیید فایل تبلیغاتی و مستندسازی اجرا همگی در پنل ثبت می‌شوند تا هیچ جزئیاتی از سفارش گم نشود.',
  },
  {
    q: 'اگر چند رسانه مختلف را هم‌زمان بخواهیم چگونه اقدام کنیم؟',
    a: 'می‌توانید رسانه‌های مدنظر را از بازارگاه انتخاب و در صفحه مقایسه کنار هم بررسی کنید، سپس برای هر کدام درخواست استعلام ثبت کرده یا از طریق صفحه تماس با تیم تجاری برای طراحی بسته ترکیبی هماهنگ شوید.',
  },
  {
    q: 'مستندات پایان کمپین شامل چه مواردی است؟',
    a: 'بسته به نوع رسانه، تصاویر اجرا‌شده از نمایشگر یا بیلبورد، لینک و اسکرین‌شات انتشار دیجیتال، نسخه چاپی مجله یا گزارش پخش دوره‌ای در پرونده سفارش بارگذاری می‌شود.',
  },
];

export const HowItWorksPage: React.FC = () => {
  const [activeTrack, setActiveTrack] = useState<TrackId>('advertiser');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const track = TRACK_DATA[activeTrack];

  return (
    <div className="bg-[#FDF9F4] text-[#16202C]">
      {/* 1. HERO */}
      <section className="relative isolate overflow-hidden bg-[#0B131E] text-white">
        <img
          src="/src/assets/images/hero_aviation_network_1797201469175.jpg"
          alt="هواپیما بر فراز شبکه یکپارچه تبلیغات هوانوردی"
          referrerPolicy="no-referrer"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-l from-[#08101B]/95 via-[#0B131E]/80 to-[#0B131E]/45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 -z-10 h-28 bg-gradient-to-t from-[#08101B] to-transparent"
        />

        <div className="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 lg:px-8 lg:pb-24 lg:pt-24">
          <div className="max-w-2xl">
            <p className="text-xs font-bold text-[#F5944F]">راهنمای جامع همکاری با ALOVATION</p>
            <h1 className="mt-4 text-3xl font-black leading-[1.3] text-white sm:text-4xl lg:text-[44px]">
              همکاری شفاف بین برندها و رسانه‌های صنعت هوانوردی
            </h1>
            <p className="mt-5 max-w-xl text-justify text-[15px] leading-[1.95] text-[#DCE3EC]">
              ALOVATION فرایند سنتی و پراکنده خرید و فروش تبلیغات فرودگاهی، پروازی و تخصصی را به یک جریان کاری روشن، مستند و قابل پیگیری تبدیل کرده است.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-gradient-to-l from-[#F5944F] to-[#E2622B] px-7 py-3.5 text-sm font-bold text-white shadow-[0_14px_30px_-10px_rgba(226,98,43,0.55)] transition-all hover:brightness-110"
              >
                <span>شروع همکاری</span>
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link
                to="/marketplace"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/35 bg-[#0B131E]/55 px-7 py-3.5 text-sm font-bold text-white backdrop-blur-md transition-colors hover:border-white/70 hover:bg-white/15"
              >
                <span>مشاهده بازارگاه رسانه‌ها</span>
              </Link>
            </div>
          </div>

          <div className="mt-14 grid grid-cols-2 gap-6 border-t border-white/15 pt-8 sm:grid-cols-4">
            {[
              { value: '۴ مرحله', label: 'از کشف رسانه تا مستندسازی اجرا' },
              { value: '۲ نقش اختصاصی', label: 'پنل مجزا برای برندها و رسانه‌ها' },
              { value: '۴ مدل همکاری', label: 'رزرو مستقیم، RFQ، رویداد و ترکیبی' },
              { value: '۱۰۰٪ شفاف', label: 'تفکیک هزینه، زمان‌بندی و گزارش‌ها' },
            ].map((item, idx) => (
              <div
                key={item.value}
                className={idx > 0 ? 'sm:border-r sm:border-white/15 sm:pr-6' : ''}
              >
                <p className="text-lg font-black text-white sm:text-xl tabular-nums">{item.value}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#B8C2CF]">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE DUAL-TRACK WORKFLOW */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-xl">
              <p className="text-xs font-bold text-[#E2622B]">انتخاب مسیر شما</p>
              <h2 className="mt-2.5 text-2xl font-black text-[#16202C] sm:text-3xl">
                فرایند کار برای هر دو سوی بازار دقیقاً چگونه است؟
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="مسیر همکاری"
              className="inline-flex w-full rounded-xl border border-[#E6DDD3] bg-[#F4EDE4] p-1 sm:w-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTrack === 'advertiser'}
                onClick={() => setActiveTrack('advertiser')}
                className={`inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-5 py-2.5 text-xs font-bold transition-colors sm:flex-none ${
                  activeTrack === 'advertiser'
                    ? 'bg-[#16202C] text-white shadow-sm'
                    : 'text-[#5B636E] hover:text-[#16202C]'
                }`}
              >
                <Megaphone className="h-3.5 w-3.5" />
                <span>مسیر تبلیغ‌دهندگان</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTrack === 'provider'}
                onClick={() => setActiveTrack('provider')}
                className={`inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-5 py-2.5 text-xs font-bold transition-colors sm:flex-none ${
                  activeTrack === 'provider'
                    ? 'bg-[#16202C] text-white shadow-sm'
                    : 'text-[#5B636E] hover:text-[#16202C]'
                }`}
              >
                <Building2 className="h-3.5 w-3.5" />
                <span>مسیر ارائه‌دهندگان رسانه</span>
              </button>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            {/* Visual Context Card */}
            <div className="relative flex min-h-[320px] flex-col justify-end overflow-hidden rounded-3xl bg-[#0B131E] p-7 text-white sm:p-9 lg:col-span-5">
              <img
                src={track.image}
                alt={track.imageAlt}
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#08101B]/95 via-[#0B131E]/65 to-[#0B131E]/25"
              />
              <div className="relative z-10">
                <p className="text-xs font-bold text-[#F5944F]">{track.label}</p>
                <h3 className="mt-2.5 text-xl font-black leading-snug text-white sm:text-2xl">
                  {track.heading}
                </h3>
                <p className="mt-3 text-justify text-[13px] leading-[1.85] text-[#DCE3EC]">{track.subtitle}</p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    to={track.ctaTo}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-l from-[#F5944F] to-[#E2622B] px-5 py-2.5 text-xs font-bold text-white transition-all hover:brightness-110"
                  >
                    <span>{track.ctaLabel}</span>
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to={track.secondaryTo}
                    className="whitespace-nowrap rounded-full border border-white/35 bg-white/10 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                  >
                    {track.secondaryLabel}
                  </Link>
                </div>
              </div>
            </div>

            {/* 4-Step Timeline */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {track.steps.map((step) => (
                <div
                  key={step.num}
                  className="flex flex-col justify-between rounded-2xl border border-[#E6DDD3] bg-white p-6 transition-colors hover:border-[#E2622B]/45"
                >
                  <div>
                    <span className="text-xl font-black text-[#E2622B] tabular-nums">{step.num}.</span>
                    <h4 className="mt-3 text-[15px] font-black text-[#16202C]">{step.title}</h4>
                    <p className="mt-2 text-justify text-xs leading-[1.85] text-[#5B636E]">{step.desc}</p>
                  </div>
                  <p className="mt-5 flex items-start gap-2 border-t border-[#F4EDE5] pt-3.5 text-[11px] font-semibold text-[#2C3540]">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E2622B]" />
                    <span>{step.output}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. COLLABORATION MODELS */}
      <section className="border-y border-[#ECE3D8] bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-bold text-[#E2622B]">مدل‌های همکاری</p>
            <h2 className="mt-2.5 text-2xl font-black text-[#16202C] sm:text-3xl">
              منعطف با ابعاد و نوع هر کمپین تبلیغاتی
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {COLLABORATION_MODELS.map(({ Icon, title, subtitle, desc }) => (
              <div
                key={title}
                className="flex flex-col rounded-2xl border border-[#E6DDD3] bg-[#FDF9F4] p-6"
              >
                <Icon className="h-5 w-5 text-[#E2622B]" />
                <h3 className="mt-4 text-base font-black text-[#16202C]">{title}</h3>
                <p className="mt-1 text-[11px] font-bold text-[#6E7580]">{subtitle}</p>
                <p className="mt-3 text-justify text-xs leading-[1.85] text-[#5B636E]">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. STANDARDS (DARK BAND) */}
      <section className="bg-[#0B131E] py-16 text-white lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-bold text-[#F5944F]">استانداردهای شبکه</p>
            <h2 className="mt-2.5 text-2xl font-black text-white sm:text-3xl">
              اصولی که هر همکاری را مطمئن و قابل اتکا می‌کند
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {QUALITY_STANDARDS.map(({ Icon, title, desc }, i) => (
              <div
                key={title}
                className={`border-t border-white/15 pt-6 ${
                  i > 0 ? 'md:border-r md:border-t-0 md:pr-8 md:pt-0' : 'md:border-t-0 md:pt-0'
                }`}
              >
                <Icon className="h-6 w-6 text-[#F5944F]" />
                <h3 className="mt-4 text-base font-extrabold text-white">{title}</h3>
                <p className="mt-2.5 text-justify text-xs leading-[1.9] text-[#B8C2CF]">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FAQ */}
      <section className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-bold text-[#E2622B]">پرسش‌های متداول</p>
            <h2 className="mt-2 text-2xl font-black text-[#16202C] sm:text-3xl">
              نکات کلیدی پیش از شروع همکاری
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

      {/* 6. CLOSING CTA */}
      <ClosingCtaBanner
        eyebrow="آغاز همکاری دوطرفه"
        title="آماده‌اید اولین همکاری خود را در ALOVATION آغاز کنید؟"
        description="نقش خود را به‌عنوان تبلیغ‌دهنده یا ارائه‌دهنده رسانه انتخاب کنید و بدون واسطه وارد پنل اختصاصی مدیریت کمپین و ظرفیت‌ها شوید."
        primaryLabel="تبلیغ‌دهنده هستم"
        primaryTo="/register?role=advertiser"
        secondaryLabel="ارائه‌دهنده رسانه هستم"
        secondaryTo="/register?role=provider"
        topSurfaceClassName="from-white"
        imageSrc="/src/assets/images/cat_luxury_vip_cabin_1797208245535.jpg"
        imageAlt="کابین پرواز ویژه و فضای رسانه‌ای هوانوردی"
      />
    </div>
  );
};
