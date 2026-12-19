import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  Inbox,
  Layers,
  Newspaper,
  Plane,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { ClosingCtaBanner } from '../../components/public/ClosingCtaBanner';

type InventoryTabId = 'airport' | 'inflight' | 'digital';

interface InventoryTab {
  id: InventoryTabId;
  label: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  formats: string[];
  details: string[];
}

const INVENTORY_TABS: InventoryTab[] = [
  {
    id: 'airport',
    label: 'رسانه‌های فرودگاهی',
    title: 'بیلبوردها، نمایشگرهای دیجیتال و فضاهای محیطی ترمینال',
    description:
      'دارایی‌های پرتردد خود در سالن‌های انتظار، مسیر ورودی، تحویل بار، گیت‌های پرواز و محوطه بیرونی فرودگاه را با مشخصات فنی دقیق و تقویم اکران به نمایش بگذارید.',
    image: '/src/assets/images/airport_digital_screens_1797201469506.jpg',
    imageAlt: 'نمایشگرهای دیجیتال عمودی در سالن اصلی ترمینال فرودگاه',
    formats: [
      'نمایشگرهای دیجیتال و ویدیووال‌های 4K',
      'بیلبوردهای بزرگراهی و مسیر ورودی فرودگاه',
      'لایت‌باکس‌ها، ستون‌ها و استندهای محیطی ترمینال',
      'فضاهای برندینگ اختصاصی در سالن‌های CIP و VIP',
    ],
    details: [
      'ثبت ابعاد، فرمت فایل، مدت لوپ و نرخ پایه ماهانه',
      'مدیریت ظرفیت خالی هر ماه بر پایه تقویم جلالی',
      'تفکیک هزینه اکران از هزینه چاپ و نصب (در صورت وجود)',
    ],
  },
  {
    id: 'inflight',
    label: 'پروازی و نشریات',
    title: 'مجلات داخل پرواز و رسانه‌های اختصاصی خطوط هوایی',
    description:
      'فرصت‌های تبلیغاتی با زمان مطالعه بالا در کابین پرواز را مستقیماً به برندهای گردشگری، بانکی، لوکس و شرکت‌های سازمانی معرفی کنید.',
    image: '/src/assets/images/inflight_magazine_cabin_1797201469487.jpg',
    imageAlt: 'مجله تخصصی داخل پرواز روی صندلی کابین هواپیما',
    formats: [
      'صفحات تبلیغاتی تمام‌صفحه و دوصفحه‌ای مجله داخل پرواز',
      'پشت جلد و صفحات ویژه شماره‌های مناسبتی',
      'رپورتاژهای تحلیلی و محتوای حمایت‌شده تخصصی',
      'اقلام برندینگ داخل کابین و مسیر سوارشدن مسافر',
    ],
    details: [
      'معرفی مسیرهای پروازی و میانگین مخاطب ماهانه',
      'تعیین مهلت تحویل فایل چاپی و ضوابط نشر',
      'ثبت تخفیف‌های بسته‌ای برای قراردادهای چندشماره',
    ],
  },
  {
    id: 'digital',
    label: 'دیجیتال و رویدادها',
    title: 'پرتال‌های خبری، شبکه‌های تخصصی و نمایشگاه‌های هوانوردی',
    description:
      'از جایگاه‌های بنری وب‌سایت‌ها و کمپین‌های خبری تخصصی تا اسپانسرشیپ همایش‌ها، نمایشگاه‌ها و مراکز آموزش هوانوردی را یکجا عرضه کنید.',
    image: '/src/assets/images/aviation_expo_conference_1797201470291.jpg',
    imageAlt: 'نمایشگاه و رویداد تخصصی صنعت هوانوردی',
    formats: [
      'بنرها و جایگاه‌های ویژه وب‌سایت‌ها و پایگاه‌های خبری هوانوردی',
      'رپورتاژ آگهی و تولید محتوای تخصصی در شبکه‌های اجتماعی',
      'حمایت مالی و غرفه‌سازی در نمایشگاه‌ها و رویدادهای هوایی',
      'فضای معرفی برند در مراکز آموزش تخصصی هوانوردی',
    ],
    details: [
      'تعریف مدل همکاری رزرو مستقیم، RFQ یا اسپانسرشیپ',
      'ارائه آمار بازدید، CTR یا ظرفیت شرکت‌کنندگان رویداد',
      'ثبت و ارسال مستندات اجرای کمپین پس از انتشار',
    ],
  },
];

const WORKFLOW_STEPS = [
  {
    num: '۰۱',
    title: 'ثبت مجموعه و احراز هویت',
    desc: 'مشخصات سازمان، اطلاعات تماس و مدارک بهره‌برداری یا نمایندگی رسانه را در فرم ثبت‌نام ارسال کنید تا حساب شما بررسی و تأیید شود.',
  },
  {
    num: '۰۲',
    title: 'معرفی دارایی‌ها و تقویم ظرفیت',
    desc: 'هر رسانه را با موقعیت مکانی، تصاویر، مشخصات فنی، نرخ پایه به تومان و اسلات‌های خالی بر اساس تقویم هجری شمسی ثبت کنید.',
  },
  {
    num: '۰۳',
    title: 'دریافت استعلام و ارسال پیشنهاد',
    desc: 'برندها و آژانس‌های تبلیغاتی درخواست‌های واقعی خود را ارسال می‌کنند؛ پیشنهاد قیمت، شرایط تخفیف و زمان‌بندی را مستقیم از پنل پاسخ دهید.',
  },
  {
    num: '۰۴',
    title: 'اجرای کمپین، مستندسازی و تسویه',
    desc: 'پس از تأیید قرارداد و دریافت فایل تبلیغاتی، اکران را مدیریت کرده، مستندات اجرا را بارگذاری کنید و وضعیت مالی و تسویه را پیگیری نمایید.',
  },
];

const PROVIDER_TYPES = [
  {
    Icon: Building2,
    title: 'بهره‌برداران فرودگاهی',
    desc: 'مجریان نمایشگرها، بیلبوردها، لایت‌باکس‌ها و فضاهای محیطی ترمینال‌های داخلی و بین‌المللی.',
  },
  {
    Icon: Plane,
    title: 'شرکت‌های هواپیمایی',
    desc: 'واحدهای بازرگانی ایرلاین‌ها برای فروش ظرفیت‌های کابین، نشریه داخل پرواز و همکاری‌های برندینگ.',
  },
  {
    Icon: Newspaper,
    title: 'رسانه‌ها و ناشران تخصصی',
    desc: 'پایگاه‌های خبری، مجلات چاپی و دیجیتال، وب‌سایت‌ها و صفحات تخصصی فعالان صنعت هوانوردی.',
  },
  {
    Icon: Layers,
    title: 'برگزارکنندگان رویداد و سالن‌های CIP',
    desc: 'مدیران سالن‌های تشریفات فرودگاهی، همایش‌ها، نمایشگاه‌های هوایی و مراکز آموزشی.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'آیا ثبت‌نام و معرفی رسانه‌ها در ALOVATION هزینه اولیه دارد؟',
    a: 'خیر. ایجاد حساب ارائه‌دهنده رسانه، ثبت اطلاعات فنی دارایی‌ها و انتشار ظرفیت‌ها در بازارگاه بدون هزینه اولیه انجام می‌شود و مدل همکاری مالی به‌صورت شفاف در قرارداد و پیش از شروع کمپین مشخص می‌گردد.',
  },
  {
    q: 'چگونه کنترل قیمت‌گذاری و ظرفیت خالی رسانه‌ها در اختیار ما می‌ماند؟',
    a: 'در پنل اختصاصی ارائه‌دهندگان می‌توانید برای هر دارایی نرخ پایه، نرخ فصلی، هزینه تولید/نصب و تعداد اسلات‌های آزاد هر ماه را بر پایه تقویم جلالی به‌روزرسانی کنید. هیچ رزروی بدون بررسی و تأیید نهایی شما قطعی نمی‌شود.',
  },
  {
    q: 'تفاوت بین همکاری «رزرو مستقیم» و «استعلام قیمت (RFQ)» چیست؟',
    a: 'در رسانه‌های با تعرفه و مشخصات ثابت می‌توانید گزینه رزرو مستقیم را فعال کنید. برای جایگاه‌های خاص، بیلبوردهای بزرگ، بسته‌های ترکیبی یا رویدادها نیز می‌توانید مدل RFQ Only را انتخاب کنید تا ابتدا پیشنهاد اختصاصی ارسال نمایید.',
  },
  {
    q: 'احراز هویت ارائه‌دهندگان چه مدارکی نیاز دارد و چرا مهم است؟',
    a: 'بسته به نوع رسانه، مجوز رسمی فعالیت، گواهی بهره‌برداری یا کاتالوگ فنی رسانه بررسی می‌شود. نشان تأیید‌شده باعث افزایش اعتماد برندها و دریافت درخواست‌های سازمانی باکیفیت‌تر می‌شود.',
  },
  {
    q: 'فرایند دریافت فایل تبلیغاتی و تأیید محتوا چگونه انجام می‌شود؟',
    a: 'پس از ثبت سفارش، فایل‌های گرافیکی یا ویدیویی از طریق همین پلتفرم ارسال می‌شوند و تا پیش از تأیید تطابق با ضوابط فنی و مقررات فرودگاهی/چاپی توسط شما، وارد مرحله اجرا نمی‌شوند.',
  },
];

export const ForProvidersPage: React.FC = () => {
  const [activeTabId, setActiveTabId] = useState<InventoryTabId>('airport');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const activeTab = INVENTORY_TABS.find((t) => t.id === activeTabId) || INVENTORY_TABS[0];

  return (
    <div className="bg-[#FDF9F4] text-[#16202C]">
      {/* 1. HERO */}
      <section className="relative isolate overflow-hidden bg-[#0B131E] text-white">
        <img
          src="/src/assets/images/hero_modern_aviation_atelier_1797255241040.jpg"
          alt="ترمینال مدرن فرودگاهی با چشم‌انداز هواپیما در نور گرگ‌ومیش"
          referrerPolicy="no-referrer"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-l from-[#08101B]/95 via-[#0B131E]/75 to-[#0B131E]/35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-t from-[#08101B] to-transparent"
        />

        <div className="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 lg:px-8 lg:pb-24 lg:pt-24">
          <div className="max-w-2xl">
            <p className="text-xs font-bold text-[#F5944F]">
              ویژه ارائه‌دهندگان رسانه، فرودگاه‌ها، ایرلاین‌ها و نشریات تخصصی
            </p>
            <h1 className="mt-4 text-3xl font-black leading-[1.3] text-white sm:text-4xl lg:text-[44px]">
              ظرفیت‌های تبلیغاتی خود را در یک شبکه رسمی و شفاف عرضه کنید
            </h1>
            <p className="mt-5 max-w-xl text-justify text-[15px] leading-[1.95] text-[#DCE3EC]">
              به‌جای مدیریت پراکنده تماس‌ها، اکسل‌ها و پیشنهادهای دستی، همه دارایی‌های فرودگاهی، پروازی، دیجیتال و رویدادی خود را در ALOVATION معرفی کنید و از برندها و آژانس‌های معتبر درخواست مستقیم دریافت نمایید.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/register?role=provider"
                className="inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-gradient-to-l from-[#F5944F] to-[#E2622B] px-7 py-3.5 text-sm font-bold text-white shadow-[0_14px_30px_-10px_rgba(226,98,43,0.55)] transition-all hover:brightness-110"
              >
                <span>ثبت‌نام ارائه‌دهنده رسانه</span>
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link
                to="/login?role=provider"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/35 bg-[#0B131E]/55 px-7 py-3.5 text-sm font-bold text-white backdrop-blur-md transition-colors hover:border-white/70 hover:bg-white/15"
              >
                <span>ورود به پنل</span>
              </Link>
            </div>
          </div>

          {/* Proof Strip */}
          <div className="mt-14 grid grid-cols-2 gap-6 border-t border-white/15 pt-8 sm:grid-cols-4">
            {[
              { value: '۱۲ دسته‌بندی', label: 'پشتیبانی از انواع دارایی رسانه‌ای' },
              { value: 'تقویم جلالی', label: 'کنترل ماهانه اسلات‌های آزاد و رزروشده' },
              { value: 'RFQ مستقیم', label: 'دریافت استعلام ساختاریافته از برندها' },
              { value: 'تسویه شفاف', label: 'مدیریت قرارداد، فاکتور و مستندات اجرا' },
            ].map((stat, idx) => (
              <div
                key={stat.value}
                className={idx > 0 ? 'sm:border-r sm:border-white/15 sm:pr-6' : ''}
              >
                <p className="text-lg font-black text-white sm:text-xl tabular-nums">{stat.value}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#B8C2CF]">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE INVENTORY SHOWCASE */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-xl">
              <p className="text-xs font-bold text-[#E2622B]">چه ظرفیت‌هایی می‌توانید ثبت کنید؟</p>
              <h2 className="mt-2.5 text-2xl font-black leading-snug text-[#16202C] sm:text-3xl">
                ساختار استاندارد برای نمایش حرفه‌ای هر نوع رسانه هوانوردی
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="گروه‌های دارایی رسانه‌ای"
              className="inline-flex w-full overflow-x-auto rounded-xl border border-[#E6DDD3] bg-[#F4EDE4] p-1 sm:w-auto"
            >
              {INVENTORY_TABS.map((tab) => {
                const active = tab.id === activeTabId;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTabId(tab.id)}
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
                src={activeTab.image}
                alt={activeTab.imageAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center transition-transform duration-500"
              />
            </div>

            <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-7">
              <div>
                <h3 className="text-xl font-black leading-snug text-[#16202C] sm:text-2xl">
                  {activeTab.title}
                </h3>
                <p className="mt-3 text-sm leading-[1.9] text-[#5B636E]">{activeTab.description}</p>

                <div className="mt-7 grid grid-cols-1 gap-6 border-t border-[#EFE6DC] pt-6 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-extrabold text-[#16202C]">انواع قابل ثبت</p>
                    <ul className="mt-3 space-y-2.5">
                      {activeTab.formats.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-xs leading-relaxed text-[#4B525C]">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E2622B]" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="sm:border-r sm:border-[#EFE6DC] sm:pr-6">
                    <p className="text-xs font-extrabold text-[#16202C]">اطلاعاتی که مدیریت می‌کنید</p>
                    <ul className="mt-3 space-y-2.5">
                      {activeTab.details.map((d) => (
                        <li key={d} className="flex items-start gap-2 text-xs leading-relaxed text-[#4B525C]">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16202C]" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-[#F4EDE5] pt-5">
                <Link
                  to="/register?role=provider"
                  className="inline-flex items-center gap-2 whitespace-nowrap text-xs font-extrabold text-[#E2622B] transition-colors hover:text-[#B94D1E]"
                >
                  <span>شروع ثبت این دسته‌بندی</span>
                  <ArrowLeft className="h-3.5 w-3.5" />
                </Link>
                <span aria-hidden="true" className="text-[#D6CBBF]">·</span>
                <Link
                  to="/marketplace"
                  className="whitespace-nowrap text-xs font-semibold text-[#5B636E] transition-colors hover:text-[#16202C]"
                >
                  مشاهده نمونه آگهی‌ها در بازارگاه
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
            <p className="text-xs font-bold text-[#E2622B]">چرا پنل ارائه‌دهندگان ALOVATION؟</p>
            <h2 className="mt-2.5 text-2xl font-black leading-snug text-[#16202C] sm:text-3xl">
              ابزارهای واقعی فروش رسانه، نه فقط یک لیست ساده
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Wide Feature Card */}
            <div className="relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-2xl bg-[#0B131E] p-7 text-white sm:p-9 lg:col-span-7">
              <img
                src="/src/assets/images/service_creative_media_installation_1797255240671.jpg"
                alt="سازه دیجیتال منحنی در راهروی ترمینال فرودگاه"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover opacity-40"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-l from-[#0B131E]/95 via-[#0B131E]/75 to-[#0B131E]/35"
              />
              <div className="relative z-10 max-w-md">
                <CalendarDays className="h-6 w-6 text-[#F5944F]" />
                <h3 className="mt-4 text-xl font-black leading-snug text-white">
                  تقویم ظرفیت جلالی و مدیریت اسلات‌های اکران
                </h3>
                <p className="mt-3 text-justify text-sm leading-[1.85] text-[#D7DEE7]">
                  وضعیت هر ماه را با تفکیک دقیق «آزاد»، «رزرو موقت» و «تکمیل‌شده» به‌روز نگه دارید تا از تداخل اکران جلوگیری شود و تیم فروش همیشه تصویر شفافی داشته باشد.
                </p>
              </div>
              <p className="relative z-10 mt-6 text-xs font-semibold text-[#F5944F]">
                پشتیبانی از نرخ پایه، نرخ فصلی و هزینه چاپ یا نصب
              </p>
            </div>

            {/* Secondary Card */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#E6DDD3] bg-[#FDF9F4] p-7 sm:p-8 lg:col-span-5">
              <div>
                <Inbox className="h-6 w-6 text-[#E2622B]" />
                <h3 className="mt-4 text-lg font-black text-[#16202C]">
                  دریافت درخواست‌های هدفمند (RFQ)
                </h3>
                <p className="mt-2.5 text-justify text-[13px] leading-[1.85] text-[#5B636E]">
                  به‌جای تماس‌های پراکنده، تمام استعلام‌ها شامل بودجه، بازه زمانی، شهر و نوع کمپین به‌صورت ساختاریافته وارد صندوق پنل شما می‌شوند.
                </p>
              </div>
              <div className="mt-6 border-t border-[#E6DDD3] pt-4 text-xs font-semibold text-[#4B525C]">
                پاسخ سریع با پیشنهاد قیمت و شرایط تخفیف اختصاصی
              </div>
            </div>

            {/* Bottom Row 3 Cards */}
            <div className="rounded-2xl border border-[#E6DDD3] bg-[#FDF9F4] p-7 lg:col-span-4">
              <ShieldCheck className="h-5 w-5 text-[#E2622B]" />
              <h3 className="mt-4 text-base font-black text-[#16202C]">تأیید رسمی و اعتبار برند</h3>
              <p className="mt-2 text-justify text-xs leading-[1.85] text-[#5B636E]">
                با تکمیل مدارک بهره‌برداری و احراز هویت مجموعه، رسانه‌های شما با وضعیت تأیید‌شده در معرض دید تصمیم‌گیران برندها قرار می‌گیرند.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6DDD3] bg-[#FDF9F4] p-7 lg:col-span-4">
              <FileCheck2 className="h-5 w-5 text-[#E2622B]" />
              <h3 className="mt-4 text-base font-black text-[#16202C]">قرارداد و مستندسازی یکپارچه</h3>
              <p className="mt-2 text-justify text-xs leading-[1.85] text-[#5B636E]">
                مراحل تأیید فایل تبلیغاتی، قرارداد، فاکتور و بارگذاری عکس یا گزارش اجرای کمپین در یک پرونده منظم برای هر سفارش ثبت می‌شود.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6DDD3] bg-[#FDF9F4] p-7 lg:col-span-4">
              <TrendingUp className="h-5 w-5 text-[#E2622B]" />
              <h3 className="mt-4 text-base font-black text-[#16202C]">گزارش درآمد و عملکرد فروش</h3>
              <p className="mt-2 text-justify text-xs leading-[1.85] text-[#5B636E]">
                نرخ پاسخ‌گویی، سفارش‌های فعال، سهم درآمدی هر رسانه و مبالغ قابل تسویه را به‌صورت شفاف و با ارقام دقیق در داشبورد ببینید.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS (DARK BAND) */}
      <section className="bg-[#0B131E] py-16 text-white lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold text-[#F5944F]">مسیر همکاری</p>
              <h2 className="mt-2.5 text-2xl font-black text-white sm:text-3xl">
                از ثبت دارایی تا شروع اکران در ۴ مرحله
              </h2>
            </div>
            <Link
              to="/register?role=provider"
              className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-bold text-[#F5944F] hover:text-white"
            >
              <span>شروع ثبت‌نام همین حالا</span>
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

      {/* 5. WHO IS THIS FOR */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-bold text-[#E2622B]">مناسب چه مجموعه‌هایی است؟</p>
            <h2 className="mt-2.5 text-2xl font-black text-[#16202C] sm:text-3xl">
              طراحی‌شده برای کل اکوسیستم رسانه‌ای صنعت هوانوردی
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PROVIDER_TYPES.map(({ Icon, title, desc }) => (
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

      {/* 6. FAQ */}
      <section className="border-t border-[#ECE3D8] bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-bold text-[#E2622B]">پرسش‌های متداول</p>
            <h2 className="mt-2 text-2xl font-black text-[#16202C] sm:text-3xl">
              پاسخ شفاف به سوالات ارائه‌دهندگان رسانه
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

      {/* 7. CLOSING CTA */}
      <ClosingCtaBanner
        eyebrow="ویژه مالکان و مجریان رسانه"
        title="آماده‌اید ظرفیت‌های رسانه‌ای خود را ثبت کنید؟"
        description="حساب ارائه‌دهنده رسانه را در کمتر از دو دقیقه بسازید یا برای معرفی بسته‌های اختصاصی فرودگاهی و پروازی با تیم ما گفت‌وگو کنید."
        primaryLabel="ثبت‌نام ارائه‌دهنده"
        primaryTo="/register?role=provider"
        secondaryLabel="گفت‌وگو با تیم تجاری"
        secondaryTo="/contact"
        topSurfaceClassName="from-white"
        imageSrc="/src/assets/images/service_creative_media_installation_1797255240671.jpg"
        imageAlt="اجرای حرفه‌ای رسانه‌های تبلیغاتی در ترمینال"
      />
    </div>
  );
};
