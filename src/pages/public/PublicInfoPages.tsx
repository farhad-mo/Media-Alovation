import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  Compass,
  Globe2,
  Mail,
  MapPin,
  Megaphone,
  Phone,
  Send,
  ShieldCheck,
  Target,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { validateIranianPhone } from '../../utils/formatters';
import { ClosingCtaBanner } from '../../components/public/ClosingCtaBanner';

const COVERED_CITIES = [
  'تهران (مهرآباد و امام خمینی)',
  'مشهد',
  'اصفهان',
  'شیراز',
  'تبریز',
  'کیش',
  'بندرعباس',
  'قشم و اهواز',
];

export const AboutPage: React.FC = () => (
  <div className="bg-[#FDF9F4] text-[#16202C]">
    {/* 1. HERO */}
    <section className="relative isolate overflow-hidden bg-[#0B131E] text-white">
      <img
        src="/src/assets/images/airport_vip_lounge_1797201470579.jpg"
        alt="سالن تشریفات فرودگاهی مدرن با چشم‌انداز باند پرواز"
        referrerPolicy="no-referrer"
        className="absolute inset-0 -z-20 h-full w-full object-cover object-center opacity-55"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-l from-[#08101B]/95 via-[#0B131E]/78 to-[#0B131E]/40"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-28 bg-gradient-to-t from-[#08101B] to-transparent"
      />

      <div className="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 lg:px-8 lg:pb-24 lg:pt-24">
        <div className="max-w-2xl">
          <p className="text-xs font-bold text-[#F5944F]">درباره ALOVATION</p>
          <h1 className="mt-4 text-3xl font-black leading-[1.3] text-white sm:text-4xl lg:text-[44px]">
            زیرساخت یکپارچه تبلیغات و رسانه‌های صنعت هوانوردی ایران
          </h1>
          <p className="mt-5 max-w-xl text-justify text-[15px] leading-[1.95] text-[#DCE3EC]">
            ما برندها، آژانس‌های تبلیغاتی، بهره‌برداران فرودگاهی، خطوط هوایی و رسانه‌های تخصصی هوانوردی را در یک شبکه شفاف، دقیق و بومی‌سازی‌شده به هم متصل می‌کنیم.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              to="/how-it-works"
              className="inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-gradient-to-l from-[#F5944F] to-[#E2622B] px-7 py-3.5 text-sm font-bold text-white shadow-[0_14px_30px_-10px_rgba(226,98,43,0.55)] transition-all hover:brightness-110"
            >
              <span>آشنایی با نحوه همکاری</span>
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/35 bg-[#0B131E]/55 px-7 py-3.5 text-sm font-bold text-white backdrop-blur-md transition-colors hover:border-white/70 hover:bg-white/15"
            >
              <span>ارتباط با ما</span>
            </Link>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-2 gap-6 border-t border-white/15 pt-8 sm:grid-cols-4">
          {[
            { value: '۱۲ دسته‌بندی', label: 'رسانه فرودگاهی، پروازی و دیجیتال' },
            { value: '+۸۰ همکار', label: 'بهره‌برداران و رسانه‌های شبکه' },
            { value: '+۵۰۰K', label: 'مخاطب بالقوه ماهانه' },
            { value: 'بومی‌سازی کامل', label: 'تقویم جلالی و تعرفه به تومان' },
          ].map((stat, idx) => (
            <div
              key={stat.value}
              className={idx > 0 ? 'sm:border-r sm:border-white/15 sm:pr-6' : ''}
            >
              <p
                dir={stat.value.startsWith('+') ? 'ltr' : undefined}
                className={`text-lg font-black text-white sm:text-xl tabular-nums ${
                  stat.value.startsWith('+') ? 'text-right' : ''
                }`}
              >
                {stat.value}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#B8C2CF]">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* 2. STORY & MISSION */}
    <section className="py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs font-bold text-[#E2622B]">داستان و مأموریت ما</p>
            <h2 className="mt-3 text-2xl font-black leading-[1.4] text-[#16202C] sm:text-3xl">
              چرا شبکه یکپارچه رسانه‌های هوانوردی شکل گرفت؟
            </h2>
            <p className="mt-5 text-justify text-sm leading-[1.95] text-[#4B525C]">
              صنعت هوانوردی یکی از ارزشمندترین نقاط تماس برندها با مسافران، مدیران تجاری، گردشگران و فعالان تخصصی است. با این حال، کشف ظرفیت‌های واقعی فرودگاه‌ها، ایرلاین‌ها و رسانه‌های تخصصی همواره با پراکندگی اطلاعات، عدم شفافیت تعرفه‌ها و هماهنگی‌های زمان‌بر همراه بوده است.
            </p>
            <p className="mt-4 text-justify text-sm leading-[1.95] text-[#4B525C]">
              ALOVATION ساخته شده تا این فاصله را از میان بردارد: یک بازارگاه و سامانه مدیریت کمپین حرفه‌ای که با استانداردهای بومی ایران طراحی شده و زیرساخت آن برای توسعه منطقه‌ای در مراحل بعدی نیز آماده است.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-5 border-t border-[#E6DDD3] pt-7 sm:grid-cols-2">
              <div>
                <Target className="h-5 w-5 text-[#E2622B]" />
                <h3 className="mt-2.5 text-sm font-black text-[#16202C]">مأموریت ما</h3>
                <p className="mt-1.5 text-justify text-xs leading-[1.85] text-[#5B636E]">
                  ساده‌سازی کشف، مقایسه، استعلام و اجرای کمپین‌های تبلیغاتی در تمام نقاط سفر هوایی با اطلاعات دقیق و قابل اعتماد.
                </p>
              </div>
              <div className="sm:border-r sm:border-[#E6DDD3] sm:pr-5">
                <Globe2 className="h-5 w-5 text-[#E2622B]" />
                <h3 className="mt-2.5 text-sm font-black text-[#16202C]">چشم‌انداز ما</h3>
                <p className="mt-1.5 text-justify text-xs leading-[1.85] text-[#5B636E]">
                  تبدیل‌شدن به مرجع استاندارد و هوشمند معاملات رسانه‌ای صنعت هوانوردی در ایران و بازارهای منطقه‌ای.
                </p>
              </div>
            </div>
          </div>

          <div className="relative min-h-[320px] overflow-hidden rounded-3xl bg-[#0B131E] lg:col-span-6">
            <img
              src="/src/assets/images/hero_modern_aviation_atelier_1797255241040.jpg"
              alt="معماری مدرن ترمینال فرودگاه در نور گرگ‌ومیش"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#08101B]/80 via-transparent to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-7 text-white">
              <p className="text-xs font-bold text-[#F5944F]">رویکرد ما</p>
              <p className="mt-1.5 max-w-md text-sm font-semibold leading-relaxed text-[#EEF2F6]">
                شفافیت در اطلاعات، احترام به زمان تصمیم‌گیران و دقت در اجرای هر کمپین تبلیغاتی.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* 3. CORE PILLARS */}
    <section className="border-y border-[#ECE3D8] bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <p className="text-xs font-bold text-[#E2622B]">ارزش‌های محوری</p>
          <h2 className="mt-2.5 text-2xl font-black text-[#16202C] sm:text-3xl">
            چهار اصلی که پلتفرم بر پایه آن بنا شده است
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              Icon: ShieldCheck,
              title: 'اعتماد و احراز هویت',
              desc: 'بررسی دقیق بهره‌برداران و مستندات رسانه‌ها برای ایجاد فضایی حرفه‌ای و قابل اتکا.',
            },
            {
              Icon: Compass,
              title: 'شفافیت کامل تعرفه',
              desc: 'ارائه روشن نرخ پایه، هزینه تولید و شرایط تخفیف تا تصمیم‌گیری بر پایه داده انجام شود.',
            },
            {
              Icon: CalendarDays,
              title: 'تناسب کامل با بازار ایران',
              desc: 'پشتیبانی کامل از تقویم هجری شمسی، قیمت‌گذاری به تومان و زبان و ساختار بومی.',
            },
            {
              Icon: CheckCircle2,
              title: 'اجرای مستند و پیگیری‌پذیر',
              desc: 'ثبت تمام مراحل از استعلام و قرارداد تا تأیید فایل تبلیغاتی و گزارش نهایی اکران.',
            },
          ].map(({ Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border border-[#E6DDD3] bg-[#FDF9F4] p-6"
            >
              <Icon className="h-5 w-5 text-[#E2622B]" />
              <h3 className="mt-4 text-sm font-black text-[#16202C]">{title}</h3>
              <p className="mt-2 text-justify text-xs leading-[1.85] text-[#5B636E]">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* 4. COVERAGE */}
    <section className="bg-[#0B131E] py-16 text-white lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-bold text-[#F5944F]">گستره پوشش جغرافیایی</p>
            <h2 className="mt-2.5 text-2xl font-black leading-snug text-white sm:text-3xl">
              اتصال شهرها و قطب‌های اصلی هوانوردی کشور
            </h2>
            <p className="mt-4 text-justify text-sm leading-[1.9] text-[#B8C2CF]">
              از پرترددترین فرودگاه‌های داخلی و بین‌المللی تا مسیرهای پروازی و رسانه‌های تخصصی سراسر کشور در یک شبکه منسجم گرد هم آمده‌اند.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:col-span-7">
            {COVERED_CITIES.map((city) => (
              <div
                key={city}
                className="flex items-center gap-2 border-t border-white/15 pt-4 text-xs font-semibold text-[#E8EEF5]"
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#F5944F]" />
                <span>{city}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>

    {/* 5. CTA */}
    <ClosingCtaBanner
      eyebrow="شبکه تخصصی رسانه‌های هوانوردی"
      title="همراه آینده تبلیغات صنعت هوانوردی شوید"
      description="فرقی نمی‌کند برند باشید یا صاحب رسانه — ALOVATION نقطه شروع یک همکاری شفاف، قابل سنجش و حرفه‌ای در آسمان و فرودگاه‌های کشور است."
      primaryLabel="عضویت در شبکه"
      primaryTo="/register"
      secondaryLabel="مشاهده رسانه‌ها"
      secondaryTo="/marketplace"
      topSurfaceClassName="from-[#0B131E]"
      imageSrc="/src/assets/images/hero_modern_aviation_atelier_1797255241040.jpg"
      imageAlt="طراحی مدرن فضای رسانه‌ای و تبلیغاتی هوانوردی"
    />
  </div>
);

const INPUT_CLASS =
  'w-full rounded-xl border border-[#E3D9CE] bg-[#FAF7F2] py-3 text-sm text-[#16202C] placeholder:text-[#8E95A0] transition-colors duration-150 hover:border-[#CFC3B5] focus:border-[#E2622B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E2622B]/15';

export const ContactPage: React.FC = () => {
  const { showToast } = useApp();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    topic: 'مشاوره برنامه‌ریزی کمپین تبلیغاتی',
    message: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const updateField = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.name.trim()) nextErrors.name = 'نام و نام خانوادگی را وارد کنید.';
    if (!form.email.trim() || !form.email.includes('@')) nextErrors.email = 'ایمیل سازمانی معتبر وارد کنید.';
    if (form.phone.trim() && !validateIranianPhone(form.phone)) {
      nextErrors.phone = 'شماره تماس معتبر وارد کنید (مثال: 09120000000).';
    }
    if (!form.message.trim()) nextErrors.message = 'متن پیام یا شرح نیاز خود را بنویسید.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      showToast('error', 'لطفاً فیلدهای مشخص‌شده را بررسی کنید');
      return;
    }

    setSubmitted(true);
    showToast('success', 'درخواست شما ثبت شد', 'پیام شما برای بررسی توسط تیم تجاری ALOVATION ثبت گردید.');
  };

  return (
    <div className="bg-[#FDF9F4] text-[#16202C]">
      {/* 1. HERO */}
      <section className="relative isolate overflow-hidden bg-[#0B131E] text-white">
        <img
          src="/src/assets/images/airport_billboard_exterior_1797201469769.jpg"
          alt="فضای بیرونی فرودگاه و بیلبوردهای تبلیغاتی در نور غروب"
          referrerPolicy="no-referrer"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center opacity-50"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-l from-[#08101B]/95 via-[#0B131E]/80 to-[#0B131E]/45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-t from-[#08101B] to-transparent"
        />

        <div className="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 lg:px-8 lg:pb-20 lg:pt-20">
          <div className="max-w-2xl">
            <p className="text-xs font-bold text-[#F5944F]">تماس با ما</p>
            <h1 className="mt-3.5 text-3xl font-black leading-[1.3] text-white sm:text-4xl lg:text-[42px]">
              ارتباط مستقیم با تیم تجاری و پشتیبانی ALOVATION
            </h1>
            <p className="mt-4 max-w-xl text-justify text-[15px] leading-[1.9] text-[#DCE3EC]">
              برای مشاوره طراحی کمپین، استعلام‌های گروهی، یا پیوستن به‌عنوان ارائه‌دهنده رسانه، پیام خود را ارسال کنید تا کارشناسان ما در کوتاه‌ترین زمان با شما تماس بگیرند.
            </p>
          </div>
        </div>
      </section>

      {/* 2. CONTACT FORM & INFO */}
      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            {/* Right Form Column */}
            <div className="rounded-3xl border border-[#E6DDD3] bg-white p-7 shadow-[0_18px_40px_-24px_rgba(22,32,44,0.16)] sm:p-10 lg:col-span-7">
              {submitted ? (
                <div className="py-10 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#ECFDF5] text-[#059669]">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h2 className="mt-5 text-2xl font-black text-[#16202C]">
                    پیام شما با موفقیت ثبت شد
                  </h2>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-[1.85] text-[#5B636E]">
                    درخواست ثبت‌شده برای «{form.company || form.name}» در صف بررسی تیم تجاری ALOVATION قرار گرفت و از طریق ایمیل <span dir="ltr" className="font-bold text-[#16202C]">{form.email}</span> پیگیری می‌شود.
                  </p>
                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setForm({
                          name: '',
                          email: '',
                          phone: '',
                          company: '',
                          topic: 'مشاوره برنامه‌ریزی کمپین تبلیغاتی',
                          message: '',
                        });
                      }}
                      className="rounded-full bg-gradient-to-l from-[#F5944F] to-[#E2622B] px-6 py-3 text-xs font-bold text-white transition-all hover:brightness-110"
                    >
                      ارسال پیام جدید
                    </button>
                    <Link
                      to="/marketplace"
                      className="rounded-full border border-[#E3D9CE] bg-white px-6 py-3 text-xs font-bold text-[#16202C] transition-colors hover:border-[#16202C]"
                    >
                      مشاهده بازارگاه رسانه‌ها
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="text-xl font-black text-[#16202C] sm:text-2xl">
                    ارسال پیام یا درخواست مشاوره
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#5B636E]">
                    فیلدهای ستاره‌دار را تکمیل کنید تا کارشناس مرتبط دقیق‌تر پاسخگو باشد.
                  </p>

                  <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="contact-name" className="mb-1.5 block text-xs font-bold text-[#2C3540]">
                          نام و نام خانوادگی *
                        </label>
                        <div className="relative">
                          <User className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E95A0]" />
                          <input
                            id="contact-name"
                            type="text"
                            value={form.name}
                            onChange={(e) => updateField('name', e.target.value)}
                            placeholder="نام و نام خانوادگی"
                            className={`${INPUT_CLASS} pl-3.5 pr-10 ${errors.name ? 'border-[#DC2626]/70' : ''}`}
                          />
                        </div>
                        {errors.name && (
                          <p role="alert" className="mt-1 text-[11px] font-medium text-[#DC2626]">
                            {errors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="contact-email" className="mb-1.5 block text-xs font-bold text-[#2C3540]">
                          ایمیل سازمانی *
                        </label>
                        <div className="relative">
                          <Mail className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E95A0]" />
                          <input
                            id="contact-email"
                            type="email"
                            dir="ltr"
                            value={form.email}
                            onChange={(e) => updateField('email', e.target.value)}
                            placeholder="name@company.ir"
                            className={`${INPUT_CLASS} pl-3.5 pr-10 text-left ${errors.email ? 'border-[#DC2626]/70' : ''}`}
                          />
                        </div>
                        {errors.email && (
                          <p role="alert" className="mt-1 text-[11px] font-medium text-[#DC2626]">
                            {errors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="contact-phone" className="mb-1.5 block text-xs font-bold text-[#2C3540]">
                          شماره تماس
                        </label>
                        <div className="relative">
                          <Phone className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E95A0]" />
                          <input
                            id="contact-phone"
                            type="tel"
                            dir="ltr"
                            value={form.phone}
                            onChange={(e) => updateField('phone', e.target.value)}
                            placeholder="09120000000"
                            className={`${INPUT_CLASS} pl-3.5 pr-10 text-left tabular-nums ${errors.phone ? 'border-[#DC2626]/70' : ''}`}
                          />
                        </div>
                        {errors.phone && (
                          <p role="alert" className="mt-1 text-[11px] font-medium text-[#DC2626]">
                            {errors.phone}
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="contact-company" className="mb-1.5 block text-xs font-bold text-[#2C3540]">
                          نام شرکت یا رسانه
                        </label>
                        <div className="relative">
                          <Building2 className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E95A0]" />
                          <input
                            id="contact-company"
                            type="text"
                            value={form.company}
                            onChange={(e) => updateField('company', e.target.value)}
                            placeholder="نام سازمان شما"
                            className={`${INPUT_CLASS} pl-3.5 pr-10`}
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="contact-topic" className="mb-1.5 block text-xs font-bold text-[#2C3540]">
                        موضوع درخواست
                      </label>
                      <select
                        id="contact-topic"
                        value={form.topic}
                        onChange={(e) => updateField('topic', e.target.value)}
                        className={`${INPUT_CLASS} px-3.5`}
                      >
                        <option>مشاوره برنامه‌ریزی کمپین تبلیغاتی</option>
                        <option>ثبت‌نام و عضویت ارائه‌دهنده رسانه</option>
                        <option>همکاری‌های سازمانی و استعلام گروهی</option>
                        <option>پشتیبانی فنی و حساب کاربری</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="contact-message" className="mb-1.5 block text-xs font-bold text-[#2C3540]">
                        توضیحات *
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        value={form.message}
                        onChange={(e) => updateField('message', e.target.value)}
                        placeholder="شهر، فرودگاه، نوع رسانه یا بازه زمانی مورد نظر خود را شرح دهید..."
                        className={`${INPUT_CLASS} resize-none px-4 ${errors.message ? 'border-[#DC2626]/70' : ''}`}
                      />
                      {errors.message && (
                        <p role="alert" className="mt-1 text-[11px] font-medium text-[#DC2626]">
                          {errors.message}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#F5944F] to-[#E2622B] px-8 py-3.5 text-sm font-bold text-white shadow-[0_14px_30px_-10px_rgba(226,98,43,0.5)] transition-all hover:brightness-105 sm:w-auto"
                    >
                      <Send className="h-4 w-4" />
                      <span>ارسال پیام</span>
                    </button>
                  </form>
                </>
              )}
            </div>

            {/* Left Info Column */}
            <aside className="space-y-6 lg:col-span-5">
              <div className="rounded-3xl bg-[#0B131E] p-7 text-white sm:p-9">
                <p className="text-xs font-bold text-[#F5944F]">اطلاعات ارتباطی</p>
                <h2 className="mt-2.5 text-xl font-black text-white">
                  همیشه در دسترس تیم‌های بازاریابی و رسانه‌ها
                </h2>

                <div className="mt-7 space-y-5 border-t border-white/15 pt-6 text-xs">
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#F5944F]" />
                    <div>
                      <p className="font-bold text-white">ایمیل سازمانی</p>
                      <p dir="ltr" className="mt-1 text-right text-[#C7D0DC]">
                        info@alovation.ir
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#F5944F]" />
                    <div>
                      <p className="font-bold text-white">پشتیبانی تجاری</p>
                      <p dir="ltr" className="mt-1 text-right text-[#C7D0DC] tabular-nums">
                        +98 21 0000 0000
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#F5944F]" />
                    <div>
                      <p className="font-bold text-white">ساعات پاسخ‌گویی</p>
                      <p className="mt-1 text-[#C7D0DC]">
                        شنبه تا چهارشنبه، ۹:۰۰ تا ۱۸:۰۰ (پنج‌شنبه‌ها تا ۱۳:۰۰)
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F5944F]" />
                    <div>
                      <p className="font-bold text-white">محدوده پوشش خدمات</p>
                      <p className="mt-1 leading-relaxed text-[#C7D0DC]">
                        تهران، مشهد، اصفهان، شیراز، تبریز، کیش، بندرعباس و سایر شهرهای دارای زیرساخت هوانوردی کشور
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-[#E6DDD3] bg-white p-7">
                <p className="text-xs font-bold text-[#E2622B]">مسیرهای سریع</p>
                <div className="mt-4 divide-y divide-[#F0E8DF]">
                  {[
                    {
                      to: '/for-advertisers',
                      Icon: Megaphone,
                      title: 'برای تبلیغ‌دهندگان',
                      desc: 'آشنایی با انتخاب رسانه، استعلام و اجرای کمپین',
                    },
                    {
                      to: '/for-providers',
                      Icon: Building2,
                      title: 'برای ارائه‌دهندگان رسانه',
                      desc: 'ثبت ظرفیت‌های فرودگاهی، پروازی و دیجیتال',
                    },
                    {
                      to: '/how-it-works',
                      Icon: Compass,
                      title: 'راهنمای نحوه همکاری',
                      desc: 'مرور گام‌به‌گام فرایند کار در پلتفرم',
                    },
                  ].map(({ to, Icon, title, desc }) => (
                    <Link
                      key={to}
                      to={to}
                      className="group flex items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-start gap-3">
                        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#E2622B]" />
                        <div>
                          <p className="text-xs font-extrabold text-[#16202C] transition-colors group-hover:text-[#E2622B]">
                            {title}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#6E7580]">{desc}</p>
                        </div>
                      </div>
                      <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-[#8E95A0] transition-transform duration-200 group-hover:-translate-x-1 group-hover:text-[#E2622B]" />
                    </Link>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
};
