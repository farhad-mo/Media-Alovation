import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  FileText,
  Globe,
  Layers,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
  Star,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MediaVisual } from '../../components/common/MediaVisual';
import { ClosingCtaBanner } from '../../components/public/ClosingCtaBanner';
import {
  CATEGORY_LABELS,
  VERIFICATION_LABELS,
  formatCompactCurrency,
  formatCompactNumber,
  formatNumberFa,
} from '../../utils/formatters';

export interface ProviderProfilePageProps {
  isPublic?: boolean;
}

function getProviderInitials(name: string): string {
  const cleaned = name
    .replace(/نمونه/g, '')
    .replace(/\([^)]*\)/g, '')
    .trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'AR';
  if (words.length === 1) return words[0].slice(0, 2);
  return `${words[0][0]}\u200c${words[1][0]}`;
}

export const ProviderProfilePage: React.FC<ProviderProfilePageProps> = ({ isPublic = false }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { providers, media, createThread, showToast } = useApp();

  const provider = providers.find((p) => p.id === id);
  const providerMedia = useMemo(
    () => media.filter((m) => m.providerId === id && m.active),
    [id, media]
  );

  const [msgModal, setMsgModal] = useState(false);
  const [msgBody, setMsgBody] = useState('');

  const backPath = isPublic ? '/marketplace' : '/app/marketplace';
  const totalAudience = useMemo(
    () => providerMedia.reduce((acc, m) => acc + m.monthlyAudience, 0),
    [providerMedia]
  );

  if (!provider) {
    return (
      <div className={isPublic ? 'bg-[#FAF7F2] px-4 py-16 sm:px-6 lg:px-8' : ''}>
        <div className="mx-auto max-w-2xl rounded-2xl border border-[#E6DDD3] bg-white p-10 text-center">
          <p className="text-base font-extrabold text-[#16202C]">پروفایل ارائه‌دهنده یافت نشد</p>
          <Link
            to={backPath}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-[#F5944F] to-[#E2622B] px-5 py-2.5 text-xs font-bold text-white"
          >
            <span>بازگشت به بازار رسانه‌ها</span>
            <ArrowLeft className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgBody.trim()) {
      showToast('error', 'لطفاً متن پیام را بنویسید');
      return;
    }
    createThread({
      subject: `گفت‌وگو با ${provider.persianName}`,
      participantName: provider.contactName,
      participantOrg: provider.persianName,
      participantType: 'ارائه‌دهنده رسانه',
      initialBody: msgBody,
    });
    setMsgModal(false);
    setMsgBody('');
    navigate('/app/messages');
  };

  const initials = getProviderInitials(provider.persianName);
  const cleanName = provider.persianName.replace(/\s*نمونه/g, '').trim();
  const cleanType = provider.type.replace(/\s*\(نمونه\)/g, '').trim();
  const responseCircumference = 2 * Math.PI * 22;
  const responseOffset = responseCircumference * (1 - Math.min(100, Math.max(0, provider.responseRate)) / 100);

  const content = (
    <div className="space-y-8">
      {/* Top Back Link */}
      <div className="flex items-center justify-between gap-4">
        <Link
          to={backPath}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5B636E] transition-colors hover:text-[#16202C]"
        >
          <ArrowRight className="h-4 w-4" />
          <span>بازگشت به بازار رسانه‌ها</span>
        </Link>
      </div>

      {/* Editorial Provider Hero Card */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="overflow-hidden rounded-[26px] border border-[#E6DDD3] bg-white shadow-[0_20px_50px_-30px_rgba(22,32,44,0.2)]"
      >
        <div className="relative h-28 bg-gradient-to-l from-[#0B131E] via-[#162436] to-[#26354A] sm:h-36">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_18%_45%,rgba(245,148,79,0.28),transparent_45%)]"
          />
        </div>

        <div className="px-6 pb-7 sm:px-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              {/* Stylish Provider Avatar / Monogram */}
              <div className="-mt-12 flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-gradient-to-br from-[#F5944F] to-[#E2622B] text-2xl font-black text-white shadow-[0_14px_30px_-10px_rgba(226,98,43,0.45)] sm:-mt-14 sm:h-28 sm:w-28 sm:text-3xl">
                {initials}
              </div>

              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#6E7580]">
                  <span className="inline-flex items-center gap-1 text-[#1F6B48]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>{VERIFICATION_LABELS[provider.verificationStatus]}</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{cleanType}</span>
                </div>
                <h1 className="mt-1.5 text-2xl font-black text-[#16202C] sm:text-[28px]">
                  {cleanName}
                </h1>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#5B636E]">
                  <MapPin className="h-3.5 w-3.5 text-[#E2622B]" />
                  <span>
                    {provider.province}، {provider.city}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              {isPublic ? (
                <Link
                  to="/login?role=advertiser"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-[#F5944F] to-[#E2622B] px-5 py-2.5 text-xs font-bold text-white shadow-[0_10px_22px_-10px_rgba(226,98,43,0.5)] transition-all hover:brightness-105 whitespace-nowrap"
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>ارسال پیام و استعلام</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setMsgModal(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-[#F5944F] to-[#E2622B] px-5 py-2.5 text-xs font-bold text-white shadow-[0_10px_22px_-10px_rgba(226,98,43,0.5)] transition-all hover:brightness-105 whitespace-nowrap"
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>گفت‌وگو با ارائه‌دهنده</span>
                </button>
              )}
            </div>
          </div>

          <p className="mt-5 max-w-3xl text-justify text-sm leading-[1.95] text-[#3F4650]">
            {provider.description}
          </p>

          {/* 4-Stat Visual Trust Bar */}
          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#EFE6DC] pt-6 sm:grid-cols-4">
            {/* Response Rate Ring */}
            <div className="flex items-center gap-3">
              <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
                <svg className="h-14 w-14 -rotate-90" viewBox="0 0 56 56" aria-hidden="true">
                  <circle cx="28" cy="28" r="22" fill="none" stroke="#EFE6DC" strokeWidth="5" />
                  <circle
                    cx="28"
                    cy="28"
                    r="22"
                    fill="none"
                    stroke="#1F6B48"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={responseCircumference}
                    strokeDashoffset={responseOffset}
                  />
                </svg>
                <span className="absolute text-xs font-black text-[#16202C] tabular-nums">
                  {formatNumberFa(provider.responseRate)}٪
                </span>
              </div>
              <div>
                <p className="text-xs font-bold text-[#16202C]">نرخ پاسخ‌گویی</p>
                <p className="text-[11px] text-[#6E7580]">پاسخ سریع تجاری</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FFF6DF] text-[#9A6B0E]">
                <Star className="h-5 w-5 fill-[#F5C563] text-[#F5C563]" />
              </div>
              <div>
                <p className="text-lg font-black text-[#16202C] tabular-nums">
                  {formatNumberFa(provider.rating)}
                </p>
                <p className="text-[11px] text-[#6E7580]">امتیاز عملکرد</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FFF1E8] text-[#E2622B]">
                <Layers className="h-5 w-5" />
              </div>
              <div>
                <p className="text-lg font-black text-[#16202C] tabular-nums">
                  {formatNumberFa(providerMedia.length || provider.mediaCount)}
                </p>
                <p className="text-[11px] text-[#6E7580]">رسانه فعال</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EAF3ED] text-[#1F6B48]">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="text-lg font-black text-[#16202C] tabular-nums">
                  {formatCompactNumber(totalAudience)}
                </p>
                <p className="text-[11px] text-[#6E7580]">مجموع مخاطب ماهانه</p>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Details & Documents Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E6DDD3] bg-white p-6 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[#E2622B]" />
            <h2 className="text-base font-black text-[#16202C]">اطلاعات تماس و همکاری</h2>
          </div>
          <dl className="mt-4 space-y-3 text-xs">
            <div className="flex items-center justify-between gap-3 border-b border-[#EFE6DC] pb-3">
              <dt className="text-[#6E7580]">مسئول فروش سازمانی</dt>
              <dd className="font-bold text-[#16202C]">{provider.contactName}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-b border-[#EFE6DC] pb-3">
              <dt className="inline-flex items-center gap-1.5 text-[#6E7580]">
                <Phone className="h-3.5 w-3.5" />
                <span>تلفن</span>
              </dt>
              <dd dir="ltr" className="font-bold text-[#16202C] tabular-nums">
                {provider.phone}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-b border-[#EFE6DC] pb-3">
              <dt className="inline-flex items-center gap-1.5 text-[#6E7580]">
                <Mail className="h-3.5 w-3.5" />
                <span>ایمیل</span>
              </dt>
              <dd dir="ltr" className="font-bold text-[#16202C]">
                {provider.email}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="inline-flex items-center gap-1.5 text-[#6E7580]">
                <Globe className="h-3.5 w-3.5" />
                <span>وب‌سایت</span>
              </dt>
              <dd dir="ltr" className="font-bold text-[#E2622B]">
                {provider.website}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-[#E6DDD3] bg-white p-6 lg:col-span-7">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#1F6B48]" />
            <h2 className="text-base font-black text-[#16202C]">مدارک و مستندات تأییدشده</h2>
          </div>
          {provider.documents.length > 0 ? (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {provider.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-start gap-3 rounded-xl border border-[#EFE6DC] bg-[#FAF8F5] p-3.5"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FFF1E8] text-[#E2622B]">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#16202C]">{doc.title}</p>
                    <p className="mt-0.5 text-[11px] text-[#6E7580]">
                      {doc.type} · {doc.fileSize}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-xs text-[#6E7580]">هنوز مدرکی ثبت نشده است.</p>
          )}
        </div>
      </div>

      {/* All Media Owned by Provider */}
      <section>
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-black text-[#16202C]">
            رسانه‌های فعال این ارائه‌دهنده ({formatNumberFa(providerMedia.length)})
          </h2>
        </div>
        {providerMedia.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {providerMedia.map((item) => (
              <Link
                key={item.id}
                to={`${isPublic ? '/marketplace' : '/app/marketplace'}/${item.id}`}
                className="group overflow-hidden rounded-2xl border border-[#E6DDD3] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E2622B]/45 hover:shadow-[0_14px_30px_-18px_rgba(22,32,44,0.2)]"
              >
                <div className="relative h-40 w-full overflow-hidden bg-[#0B131E]">
                  <MediaVisual
                    media={item}
                    className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <p className="text-[11px] font-semibold text-[#E2622B]">
                    {CATEGORY_LABELS[item.category]} · {item.city}
                  </p>
                  <h3 className="mt-1 line-clamp-1 text-sm font-extrabold text-[#16202C] group-hover:text-[#E2622B]">
                    {item.persianTitle || item.name}
                  </h3>
                  <div className="mt-3 flex items-center justify-between border-t border-[#EFE6DC] pt-2.5 text-xs">
                    <span className="text-[#6E7580] tabular-nums">
                      {formatCompactNumber(item.monthlyAudience)} مخاطب
                    </span>
                    <span className="font-black text-[#16202C] tabular-nums">
                      {formatCompactCurrency(item.basePrice, item.currency)}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-2xl border border-[#E6DDD3] bg-white p-8 text-center text-xs text-[#6E7580]">
            در حال حاضر رسانه فعالی برای این ارائه‌دهنده ثبت نشده است.
          </div>
        )}
      </section>

      {/* Direct Message Modal */}
      <AnimatePresence>
        {!isPublic && msgModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B131E]/50 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="w-full max-w-md rounded-3xl border border-[#E6DDD3] bg-white p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#EFE6DC] pb-3">
                <h3 className="text-base font-extrabold text-[#16202C]">ارسال پیام به {cleanName}</h3>
                <button type="button" onClick={() => setMsgModal(false)}>
                  <X className="h-4 w-4 text-[#6E7580]" />
                </button>
              </div>
              <form onSubmit={handleSendMessage} className="mt-4 space-y-4">
                <textarea
                  rows={4}
                  value={msgBody}
                  onChange={(e) => setMsgBody(e.target.value)}
                  placeholder="درخواست همکاری، پکیج پیشنهادی یا پرسش خود را بنویسید..."
                  className="w-full rounded-xl border border-[#E6DDD3] bg-[#FAF8F5] px-3 py-2.5 text-sm text-[#16202C]"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setMsgModal(false)}
                    className="rounded-xl border border-[#E6DDD3] px-4 py-2 text-xs font-semibold text-[#5B636E]"
                  >
                    انصراف
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-gradient-to-l from-[#F5944F] to-[#E2622B] px-5 py-2 text-xs font-bold text-white"
                  >
                    ارسال پیام
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  if (isPublic) {
    return (
      <div className="bg-[#FAF7F2]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">{content}</div>
        <ClosingCtaBanner
          eyebrow="شبکه تأییدشده ALOVATION"
          title="می‌خواهید با این ارائه‌دهنده کمپین اجرا کنید؟"
          description="با ثبت‌نام رایگان تبلیغ‌دهنده، می‌توانید همه ظرفیت‌های این مجموعه را مقایسه و به‌صورت مستقیم پیش‌فاکتور دریافت کنید."
          primaryLabel="ساخت حساب تبلیغ‌دهنده"
          primaryTo="/register?role=advertiser"
          secondaryLabel="مشاهده همه رسانه‌ها"
          secondaryTo="/marketplace"
          topSurfaceClassName="from-[#FAF7F2]"
          imageSrc="/src/assets/images/airport_vip_lounge_1797201470579.jpg"
          imageAlt="سالن تشریفات فرودگاهی و رسانه‌های تخصصی هوانوردی"
        />
      </div>
    );
  }

  return content;
};
