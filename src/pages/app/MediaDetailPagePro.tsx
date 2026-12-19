import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  HelpCircle,
  Layers,
  MapPin,
  Maximize2,
  MessageSquare,
  MousePointerClick,
  ShieldCheck,
  Star,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MediaVisual } from '../../components/common/MediaVisual';
import { ClosingCtaBanner } from '../../components/public/ClosingCtaBanner';
import {
  CATEGORY_LABELS,
  COOPERATION_LABELS,
  VERIFICATION_LABELS,
  formatCompactCurrency,
  formatCompactNumber,
  formatCurrency,
  formatNumberFa,
  irrToToman,
  tomanToIrr,
} from '../../utils/formatters';

export interface MediaDetailPageProps {
  isPublic?: boolean;
}

const SECTION_LINKS = [
  { id: 'overview', label: 'معرفی رسانه' },
  { id: 'audience', label: 'مخاطبان' },
  { id: 'performance', label: 'عملکرد' },
  { id: 'specs', label: 'مشخصات فنی' },
  { id: 'provider', label: 'ارائه‌دهنده' },
] as const;

function toLatinDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

function parseGenderSplit(raw?: string): Array<{ name: string; value: number; color: string }> {
  if (!raw) {
    return [
      { name: 'آقا', value: 52, color: '#16202C' },
      { name: 'خانم', value: 48, color: '#E2622B' },
    ];
  }
  const normalized = toLatinDigits(raw);
  const maleMatch = normalized.match(/(\d+)\s*[%٪]?\s*آقا/);
  const femaleMatch = normalized.match(/(\d+)\s*[%٪]?\s*خانم/);
  const numbers = normalized.match(/\d+/g)?.map(Number) || [];

  const male = maleMatch ? Number(maleMatch[1]) : numbers[0] || 52;
  const female = femaleMatch ? Number(femaleMatch[1]) : numbers[1] || Math.max(0, 100 - male);
  const total = male + female || 100;

  return [
    { name: 'آقا', value: Math.round((male / total) * 100), color: '#16202C' },
    { name: 'خانم', value: Math.round((female / total) * 100), color: '#E2622B' },
  ];
}

function buildAgeDistribution(ageRange: string): Array<{ group: string; share: number; active: boolean }> {
  const normalized = toLatinDigits(ageRange || '');
  const nums = normalized.match(/\d+/g)?.map(Number) || [25, 55];
  const minAge = nums[0] ?? 25;
  const maxAge = nums[1] ?? 55;

  const bands = [
    { group: '۱۸–۲۴', low: 18, high: 24 },
    { group: '۲۵–۳۴', low: 25, high: 34 },
    { group: '۳۵–۴۴', low: 35, high: 44 },
    { group: '۴۵–۵۴', low: 45, high: 54 },
    { group: '۵۵+', low: 55, high: 70 },
  ];

  const center = (minAge + maxAge) / 2;
  const weights = bands.map((b) => {
    const overlaps = b.high >= minAge && b.low <= maxAge;
    if (!overlaps) return 6;
    const bandMid = (b.low + b.high) / 2;
    const distance = Math.abs(bandMid - center);
    return Math.max(12, Math.round(38 - distance * 0.75));
  });
  const total = weights.reduce((a, b) => a + b, 0) || 1;

  return bands.map((b, i) => ({
    group: b.group,
    share: Math.round((weights[i] / total) * 100),
    active: b.high >= minAge && b.low <= maxAge,
  }));
}

function extractMetricNumber(raw?: string): string {
  if (!raw) return '—';
  const match = raw.match(/[۰-۹0-9]+([.,٫][۰-۹0-9]+)?\s*(٪|%|دقیقه)?/);
  return match ? match[0].trim() : raw;
}

function cleanMetricLabel(raw?: string): string {
  if (!raw) return '';
  return raw
    .replace(/\s*\(نمونه\)/g, '')
    .replace(/\s*\(داده\s*نمایشی\)/g, '')
    .trim();
}

function parsePercentNumber(raw?: string, fallback = 65): number {
  if (!raw) return fallback;
  const m = toLatinDigits(raw).match(/(\d+(?:\.\d+)?)/);
  if (!m) return fallback;
  const n = Number(m[1]);
  if (raw.includes('دقیقه')) return Math.min(100, Math.round((n / 60) * 100));
  if (n <= 10) return Math.min(100, Math.round(n * 22));
  return Math.min(100, Math.round(n));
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

export const MediaDetailPagePro: React.FC<MediaDetailPageProps> = ({ isPublic = false }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    media,
    providers,
    compareIds,
    toggleCompare,
    createOrderFromBooking,
    createRFQ,
    createThread,
    currentUser,
    showToast,
    marketConfig,
  } = useApp();

  const item = media.find((m) => m.id === id);
  const provider = providers.find((p) => p.id === item?.providerId);

  const [selectedSlot, setSelectedSlot] = useState<string | null>(
    item?.availabilityCalendar.find((s) => s.availableUnits > 0)?.month || null
  );
  const [activeAnchor, setActiveAnchor] = useState<string>('overview');
  const [guideModal, setGuideModal] = useState(false);
  const [calendarModal, setCalendarModal] = useState(false);
  const [bookingModal, setBookingModal] = useState(false);
  const [rfqModal, setRfqModal] = useState(false);
  const [msgModal, setMsgModal] = useState(false);

  const [bookingCampaignName, setBookingCampaignName] = useState('');
  const [bookingNotes, setBookingNotes] = useState('');
  const [rfqBudgetToman, setRfqBudgetToman] = useState(item ? irrToToman(item.basePrice) : 50_000_000);
  const [rfqDesc, setRfqDesc] = useState('');
  const [msgBody, setMsgBody] = useState('');

  useEffect(() => {
    if (!item) return;
    setSelectedSlot(item.availabilityCalendar.find((s) => s.availableUnits > 0)?.month || null);
    setRfqBudgetToman(irrToToman(item.basePrice));
    setActiveAnchor('overview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [item?.id]);

  // Scroll-spy to keep sticky anchor bar highlighted accurately
  useEffect(() => {
    const ids = SECTION_LINKS.map((l) => l.id);
    const elements = ids
      .map((secId) => document.getElementById(secId))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target?.id) {
          setActiveAnchor(visible[0].target.id);
        }
      },
      { rootMargin: '-140px 0px -55% 0px', threshold: 0.1 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [item?.id]);

  const backPath = isPublic ? '/marketplace' : '/app/marketplace';
  const providerProfilePath = provider
    ? `${isPublic ? '/providers' : '/app/providers'}/${provider.id}`
    : null;

  const relatedMedia = useMemo(() => {
    if (!item) return [];
    const sameCat = media.filter((m) => m.id !== item.id && m.active && m.category === item.category);
    const others = media.filter((m) => m.id !== item.id && m.active && m.category !== item.category);
    return [...sameCat, ...others].slice(0, 3);
  }, [item, media]);

  const genderData = useMemo(() => parseGenderSplit(item?.genderSplit), [item?.genderSplit]);
  const ageData = useMemo(() => buildAgeDistribution(item?.ageRange || ''), [item?.ageRange]);

  if (!item) {
    return (
      <div className={isPublic ? 'bg-[#FAF7F2] px-4 py-16 sm:px-6 lg:px-8' : ''}>
        <div className="mx-auto max-w-2xl rounded-2xl border border-[#E8E2DA] bg-white p-10 text-center">
          <p className="text-base font-extrabold text-[#16202C]">رسانه مورد نظر یافت نشد</p>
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

  const isCompared = compareIds.includes(item.id);
  const selectedSlotObj = item.availabilityCalendar.find((s) => s.month === selectedSlot);
  const availableSlotsCount = item.availabilityCalendar.filter((s) => s.availableUnits > 0).length;
  const limitedSlotsCount = item.availabilityCalendar.filter(
    (s) => s.availableUnits > 0 && s.status === 'limited'
  ).length;
  const bookedSlotsCount = item.availabilityCalendar.filter((s) => s.availableUnits <= 0).length;
  const totalEstimatedPrice = item.basePrice + item.productionFee;

  const previewSlots = item.availabilityCalendar.slice(0, 4);
  const hiddenSlotsCount = Math.max(0, item.availabilityCalendar.length - previewSlots.length);

  const providerCleanName = (provider?.persianName || item.providerName)
    .replace(/\s*نمونه/g, '')
    .trim();
  const providerInitials = getProviderInitials(provider?.persianName || item.providerName);
  const providerMediaCount = media.filter((m) => m.providerId === item.providerId && m.active).length;

  const scrollToSection = (sectionId: string) => {
    setActiveAnchor(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingCampaignName.trim()) {
      showToast('error', 'نام کمپین یا برند را وارد کنید');
      return;
    }
    const order = createOrderFromBooking({
      media: item,
      campaignName: bookingCampaignName,
      executionDate: '2027-01-21',
      endDate: '2027-02-19',
      slotMonth: selectedSlot || undefined,
      units: 1,
      notes: bookingNotes || `رزرو ظرفیت از صفحه جزئیات ${item.name}`,
    });
    if (order) {
      setBookingModal(false);
      navigate(`/app/orders/${order.id}`);
    }
  };

  const handleRfq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rfqDesc.trim()) {
      showToast('error', 'لطفاً جزئیات درخواست قیمت را بنویسید');
      return;
    }
    createRFQ({
      title: `درخواست پیش‌فاکتور ${item.name}`,
      companyName: currentUser.organization,
      advertiserId: currentUser.advertiserId || 'adv-1',
      campaignType: CATEGORY_LABELS[item.category],
      mediaIds: [item.id],
      mediaNames: [item.name],
      providerId: item.providerId,
      providerName: item.providerName,
      currency: marketConfig.currency.baseCode,
      suggestedBudget: tomanToIrr(rfqBudgetToman) || item.basePrice,
      executionDate: '2027-01-21',
      description: rfqDesc,
    });
    setRfqModal(false);
    navigate('/app/rfq');
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgBody.trim()) return;
    createThread({
      subject: `پرسش درباره رسانه ${item.name}`,
      participantName: provider?.contactName || item.providerName,
      participantOrg: item.providerName,
      participantType: 'ارائه‌دهنده رسانه',
      initialBody: msgBody,
    });
    setMsgModal(false);
    navigate('/app/messages');
  };

  const performanceCards = item.verifiedPerformance
    ? [
        item.verifiedPerformance.dwellTime
          ? {
              key: 'dwell',
              label: 'زمان توجه / مطالعه',
              value: extractMetricNumber(item.verifiedPerformance.dwellTime),
              detail: cleanMetricLabel(item.verifiedPerformance.dwellTime),
              percent: parsePercentNumber(item.verifiedPerformance.dwellTime, 70),
              color: '#E2622B',
              bg: 'bg-[#FFF3EC]',
              Icon: Clock,
            }
          : null,
        item.verifiedPerformance.completionRate
          ? {
              key: 'uptime',
              label: 'تحویل و آپتایم نمایش',
              value: extractMetricNumber(item.verifiedPerformance.completionRate),
              detail: cleanMetricLabel(item.verifiedPerformance.completionRate),
              percent: parsePercentNumber(item.verifiedPerformance.completionRate, 96),
              color: '#1F6B48',
              bg: 'bg-[#EDF5F0]',
              Icon: CheckCircle2,
            }
          : null,
        item.verifiedPerformance.avgCtr
          ? {
              key: 'ctr',
              label: 'نرخ تعامل / کلیک',
              value: extractMetricNumber(item.verifiedPerformance.avgCtr),
              detail: cleanMetricLabel(item.verifiedPerformance.avgCtr),
              percent: parsePercentNumber(item.verifiedPerformance.avgCtr, 58),
              color: '#0B4A8B',
              bg: 'bg-[#EEF4FA]',
              Icon: MousePointerClick,
            }
          : null,
        item.verifiedPerformance.reachGrowth
          ? {
              key: 'growth',
              label: 'رشد مخاطب فصلی',
              value: extractMetricNumber(item.verifiedPerformance.reachGrowth),
              detail: cleanMetricLabel(item.verifiedPerformance.reachGrowth),
              percent: parsePercentNumber(item.verifiedPerformance.reachGrowth, 48),
              color: '#B45309',
              bg: 'bg-[#FEF6E8]',
              Icon: TrendingUp,
            }
          : null,
      ].filter((c): c is NonNullable<typeof c> => Boolean(c))
    : [];

  const detailContent = (
    <div className="space-y-6">
      {/* 1. Cinematic Showcase Hero */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="relative overflow-hidden rounded-[28px] bg-[#0B131E] text-white shadow-[0_24px_56px_-26px_rgba(11,19,30,0.45)]"
      >
        <div className="relative h-[290px] w-full sm:h-[340px] lg:h-[380px]">
          <MediaVisual media={item} className="h-full w-full" />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#08101B]/95 via-[#0B131E]/50 to-[#0B131E]/25"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-l from-[#08101B]/75 via-transparent to-transparent"
          />

          {/* Top Bar Inside Hero */}
          <div className="absolute inset-x-0 top-0 flex flex-wrap items-center justify-between gap-3 p-5 sm:p-7">
            <Link
              to={backPath}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#08101B]/55 px-3.5 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-md transition-colors hover:bg-[#08101B]/80 hover:text-white"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              <span>بازار رسانه‌ها</span>
            </Link>

            <div className="flex items-center gap-2">
              {!isPublic && (
                <>
                  <button
                    type="button"
                    onClick={() => toggleCompare(item.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold backdrop-blur-md transition-colors ${
                      isCompared
                        ? 'bg-[#1F6B48] text-white'
                        : 'bg-[#08101B]/55 text-white/90 hover:bg-white/20'
                    }`}
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    <span>{isCompared ? 'در مقایسه' : 'مقایسه'}</span>
                  </button>
                  {compareIds.length > 0 && (
                    <Link
                      to="/app/compare"
                      className="rounded-full bg-[#E2622B] px-3.5 py-1.5 text-xs font-bold text-white transition-opacity hover:opacity-95"
                    >
                      مشاهده مقایسه ({formatNumberFa(compareIds.length)})
                    </Link>
                  )}
                </>
              )}

              {/* Pulsing Guide Trigger on Photo Corner */}
              <button
                type="button"
                onClick={() => setGuideModal(true)}
                aria-label="راهنمای نحوه رزرو و استفاده"
                className="group relative inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-[#08101B]/65 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-md transition-colors hover:border-[#F5944F] hover:bg-[#E2622B]"
              >
                <span className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#F5944F] opacity-80" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#F5944F] group-hover:bg-white" />
                </span>
                <span className="whitespace-nowrap">نحوه استفاده</span>
              </button>
            </div>
          </div>

          {/* Bottom Title Lockup */}
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 lg:p-10">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-white/80">
              <span className="text-[#F5944F]">{CATEGORY_LABELS[item.category]}</span>
              <span aria-hidden="true">·</span>
              <span>{COOPERATION_LABELS[item.cooperationType]}</span>
              <span aria-hidden="true">·</span>
              <span>{VERIFICATION_LABELS[item.verificationStatus]}</span>
            </div>

            <h1 className="mt-2.5 max-w-3xl text-2xl font-black leading-[1.3] text-white sm:text-3xl lg:text-[36px]">
              {item.persianTitle || item.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#D9E0E9]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#F5944F]" />
                {item.airportName ? `${item.airportName}، ${item.city}` : `${item.province}، ${item.city}`}
              </span>
              {providerProfilePath ? (
                <Link
                  to={providerProfilePath}
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-[#F5944F]"
                >
                  <Building2 className="h-3.5 w-3.5 text-[#F5944F]" />
                  <span>{providerCleanName}</span>
                </Link>
              ) : (
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-[#F5944F]" />
                  <span>{providerCleanName}</span>
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 text-white tabular-nums">
                <Star className="h-3.5 w-3.5 fill-[#F5C563] text-[#F5C563]" />
                {formatNumberFa(item.rating)} ({formatNumberFa(item.reviewCount)} نظر)
              </span>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 2. Sticky Quick-Jump Anchor Bar + Pulsing Guide Icon */}
      <div
        className={`sticky z-30 -mx-4 border-b border-[#E6DDD3] px-4 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 ${
          isPublic ? 'top-[72px] bg-[#FAF7F2]/92' : 'top-16 bg-[#F7F4EE]/92'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <nav aria-label="بخش‌های صفحه" className="flex items-center gap-1 overflow-x-auto">
            {SECTION_LINKS.map((link) => {
              const active = activeAnchor === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => scrollToSection(link.id)}
                  className={`relative shrink-0 whitespace-nowrap px-3.5 py-3.5 text-xs font-bold transition-colors sm:px-4 ${
                    active ? 'text-[#E2622B]' : 'text-[#5B636E] hover:text-[#16202C]'
                  }`}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="media-detail-anchor"
                      transition={{ type: 'spring', stiffness: 450, damping: 36 }}
                      className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-[#E2622B]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Compact Blinking Help/Guide Trigger */}
          <button
            type="button"
            onClick={() => setGuideModal(true)}
            className="hidden shrink-0 items-center gap-1.5 rounded-full border border-[#E2622B]/30 bg-[#FFF4EE] px-3 py-1.5 text-[11px] font-bold text-[#C84E1B] transition-colors hover:bg-[#E2622B] hover:text-white sm:inline-flex"
          >
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E2622B] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#E2622B]" />
            </span>
            <HelpCircle className="h-3.5 w-3.5 shrink-0" />
            <span className="whitespace-nowrap">راهنمای رزرو</span>
          </button>
        </div>
      </div>

      {/* 3. Main Content + Sticky Decision Sidebar */}
      <div className="grid grid-cols-1 items-start gap-8 pt-2 lg:grid-cols-12">
        {/* Right Column */}
        <div className="space-y-8 lg:col-span-7 xl:col-span-8">
          {/* Overview */}
          <section
            id="overview"
            className={`${isPublic ? 'scroll-mt-[140px]' : 'scroll-mt-[132px]'} space-y-6`}
          >
            {/* At-a-glance KPI strip */}
            <div className="grid grid-cols-2 gap-4 rounded-2xl border border-[#E6DDD3] bg-white p-5 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-x-reverse sm:divide-[#EFE6DC]">
              <div className="sm:px-4">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E7580]">
                  <Users className="h-3.5 w-3.5 text-[#E2622B]" />
                  <span>مخاطب ماهانه</span>
                </div>
                <p className="mt-1.5 text-lg font-black text-[#16202C] tabular-nums">
                  {formatCompactNumber(item.monthlyAudience)}
                </p>
              </div>
              <div className="sm:px-4">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E7580]">
                  <Eye className="h-3.5 w-3.5 text-[#E2622B]" />
                  <span>بازدید برآوردی</span>
                </div>
                <p className="mt-1.5 text-lg font-black text-[#16202C] tabular-nums">
                  {formatCompactNumber(item.impressionsPerMonth)}
                </p>
              </div>
              <div className="sm:px-4">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E7580]">
                  <Clock className="h-3.5 w-3.5 text-[#E2622B]" />
                  <span>مدت نمایش</span>
                </div>
                <p className="mt-1.5 truncate text-sm font-extrabold text-[#16202C]">
                  {item.displayDuration}
                </p>
              </div>
              <div className="sm:px-4">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E7580]">
                  <Calendar className="h-3.5 w-3.5 text-[#1F6B48]" />
                  <span>ماه‌های آزاد</span>
                </div>
                <p className="mt-1.5 text-lg font-black text-[#1F6B48] tabular-nums">
                  {formatNumberFa(availableSlotsCount)} از {formatNumberFa(item.availabilityCalendar.length)}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-black text-[#16202C]">این رسانه چیست و چه ارزشی دارد؟</h2>
              <p className="text-justify text-[14.5px] leading-[1.95] text-[#3F4650]">{item.description}</p>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-[#EAE1D7] pt-4 text-xs text-[#5B636E]">
                <span className="font-bold text-[#16202C]">مناسب برای صنایع:</span>
                <span>{item.targetIndustries.join(' · ')}</span>
              </div>
            </div>
          </section>

          {/* Visual Audience Profile with Charts */}
          <section
            id="audience"
            className={`${isPublic ? 'scroll-mt-[140px]' : 'scroll-mt-[132px]'} rounded-2xl border border-[#E6DDD3] bg-white p-6 sm:p-7`}
          >
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-black text-[#16202C]">مخاطبان شما چه کسانی هستند؟</h2>
                <p className="mt-1 text-xs text-[#6E7580]">
                  تحلیل ترکیب جمعیتی و پراکندگی سنی مخاطبان این رسانه
                </p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-xl bg-[#FAF8F5] px-3.5 py-2 text-xs font-bold text-[#16202C]">
                <Users className="h-4 w-4 text-[#E2622B]" />
                <span className="tabular-nums">{formatCompactNumber(item.monthlyAudience)}</span>
                <span className="font-medium text-[#6E7580]">مخاطب ماهانه</span>
              </div>
            </div>

            {/* Charts Grid: Gender Donut + Age Bar */}
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Gender Donut Chart */}
              <div className="flex flex-col rounded-2xl border border-[#EFE6DC] bg-[#FAF8F5]/70 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#16202C]">ترکیب جنسیتی</span>
                  {!item.genderSplit && (
                    <span className="text-[10.5px] text-[#7A818C]">برآورد متوازن</span>
                  )}
                </div>

                <div className="mt-3 flex items-center gap-4">
                  <div className="h-[150px] w-[150px] shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={genderData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={44}
                          outerRadius={66}
                          paddingAngle={3}
                          stroke="none"
                        >
                          {genderData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(val) => [`${formatNumberFa(Number(val))}٪`, 'سهم']}
                          contentStyle={{
                            borderRadius: '10px',
                            border: '1px solid #E6DDD3',
                            fontSize: '11px',
                            direction: 'rtl',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="flex-1 space-y-3">
                    {genderData.map((g) => (
                      <div key={g.name} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="inline-flex items-center gap-1.5 font-bold text-[#16202C]">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: g.color }}
                            />
                            {g.name}
                          </span>
                          <span className="font-black text-[#16202C] tabular-nums">
                            {formatNumberFa(g.value)}٪
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EAE1D7]">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${g.value}%`, backgroundColor: g.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Age Range Distribution Bar Chart */}
              <div className="flex flex-col rounded-2xl border border-[#EFE6DC] bg-[#FAF8F5]/70 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#16202C]">توزیع رده سنی</span>
                  <span className="text-[11px] font-bold text-[#E2622B]">{item.ageRange}</span>
                </div>

                <div className="mt-3 h-[150px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={ageData} margin={{ top: 8, right: 4, left: -24, bottom: 0 }}>
                      <XAxis
                        dataKey="group"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fill: '#5B636E' }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 10, fill: '#8A919B' }}
                        tickFormatter={(v) => `${formatNumberFa(Number(v))}`}
                      />
                      <Tooltip
                        formatter={(val) => [`${formatNumberFa(Number(val))}٪`, 'سهم تقریبی']}
                        cursor={{ fill: 'rgba(226, 98, 43, 0.08)' }}
                        contentStyle={{
                          borderRadius: '10px',
                          border: '1px solid #E6DDD3',
                          fontSize: '11px',
                          direction: 'rtl',
                        }}
                      />
                      <Bar dataKey="share" radius={[6, 6, 0, 0]} maxBarSize={32}>
                        {ageData.map((entry) => (
                          <Cell
                            key={entry.group}
                            fill={entry.active ? '#E2622B' : '#D9CFC3'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Key Text Attributes */}
            <dl className="mt-5 grid grid-cols-1 gap-x-8 gap-y-3 border-t border-[#EFE6DC] pt-4 text-xs sm:grid-cols-3">
              <div>
                <dt className="text-[#6E7580]">نوع مخاطب</dt>
                <dd className="mt-1 font-bold text-[#16202C]">{item.audienceType}</dd>
              </div>
              <div>
                <dt className="text-[#6E7580]">محدوده پوشش</dt>
                <dd className="mt-1 font-bold text-[#16202C]">{item.geography}</dd>
              </div>
              <div>
                <dt className="text-[#6E7580]">سطح اقتصادی مخاطب</dt>
                <dd className="mt-1 font-bold text-[#1F6B48]">
                  {item.incomeLevel || 'تجاری و میان‌به‌بالا'}
                </dd>
              </div>
            </dl>
          </section>

          {/* Visual Reported Performance Section */}
          <section
            id="performance"
            className={`${isPublic ? 'scroll-mt-[140px]' : 'scroll-mt-[132px]'} rounded-2xl border border-[#E6DDD3] bg-white p-6 sm:p-7`}
          >
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-lg font-black text-[#16202C]">شاخص‌های گزارش‌شده عملکرد</h2>
                <p className="mt-1 text-xs text-[#6E7580]">
                  نمایش بصری بازخورد و کیفیت اکران بر اساس سوابق ثبت‌شده
                </p>
              </div>
            </div>

            {performanceCards.length > 0 ? (
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {performanceCards.map(({ key, label, value, detail, percent, color, bg, Icon }) => {
                  const r = 20;
                  const c = 2 * Math.PI * r;
                  const offset = c * (1 - percent / 100);
                  return (
                    <div
                      key={key}
                      className="flex items-center gap-4 rounded-2xl border border-[#EFE6DC] bg-[#FAF8F5]/75 p-4"
                    >
                      <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
                        <svg className="h-14 w-14 -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
                          <circle cx="24" cy="24" r={r} fill="none" stroke="#EAE1D7" strokeWidth="4.5" />
                          <circle
                            cx="24"
                            cy="24"
                            r={r}
                            fill="none"
                            stroke={color}
                            strokeWidth="4.5"
                            strokeLinecap="round"
                            strokeDasharray={c}
                            strokeDashoffset={offset}
                          />
                        </svg>
                        <div className={`absolute flex h-9 w-9 items-center justify-center rounded-full ${bg}`}>
                          <Icon className="h-4 w-4" style={{ color }} />
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-medium text-[#6E7580]">{label}</p>
                        <p className="mt-0.5 text-lg font-black text-[#16202C] tabular-nums">
                          {value}
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-[11px] text-[#5B636E]">{detail}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="mt-5 flex items-center gap-3 rounded-xl border border-[#EFE6DC] bg-[#FAF8F5] p-4 text-xs text-[#4B525C]">
                <TrendingUp className="h-4 w-4 shrink-0 text-[#E2622B]" />
                <span>گزارش عملکرد اجرایی پس از تکمیل اولین کمپین در پنل نمایش داده می‌شود.</span>
              </div>
            )}
          </section>

          {/* Technical Specs */}
          <section
            id="specs"
            className={`${isPublic ? 'scroll-mt-[140px]' : 'scroll-mt-[132px]'} rounded-2xl border border-[#E6DDD3] bg-white p-6 sm:p-7`}
          >
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#E2622B]" />
              <h2 className="text-lg font-black text-[#16202C]">مشخصات فنی و ضوابط فایل</h2>
            </div>

            <dl className="mt-5 space-y-3 text-xs">
              {[
                { label: 'نوع جایگاه تبلیغاتی', value: item.placementType },
                { label: 'ابعاد استاندارد', value: item.dimensions },
                { label: 'فرمت فایل مورد قبول', value: item.fileFormat, ltr: true },
                { label: 'تناوب و مدت پخش', value: item.displayDuration },
                { label: 'بازه در دسترس', value: item.availableWindow },
              ].map((spec) => (
                <div
                  key={spec.label}
                  className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE6DC] pb-3"
                >
                  <dt className="text-[#6E7580]">{spec.label}</dt>
                  <dd
                    dir={spec.ltr ? 'ltr' : 'rtl'}
                    className={`font-bold ${spec.ltr ? 'text-[#E2622B]' : 'text-[#16202C]'}`}
                  >
                    {spec.value}
                  </dd>
                </div>
              ))}
              <div className="pt-1">
                <dt className="font-semibold text-[#6E7580]">ضوابط و محدودیت‌های محتوا</dt>
                <dd className="mt-1.5 leading-[1.85] text-[#2C3540]">{item.contentRestrictions}</dd>
              </div>
            </dl>
          </section>

          {/* Rich Clickable Provider Profile Card */}
          <section
            id="provider"
            className={`${isPublic ? 'scroll-mt-[140px]' : 'scroll-mt-[132px]'}`}
          >
            {providerProfilePath ? (
              <Link
                to={providerProfilePath}
                className="group block rounded-2xl border border-[#E6DDD3] bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E2622B]/50 hover:shadow-[0_18px_40px_-22px_rgba(22,32,44,0.22)] sm:p-7"
              >
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    {/* Stylized Avatar / Monogram */}
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F5944F] to-[#E2622B] text-lg font-black text-white shadow-[0_12px_26px_-10px_rgba(226,98,43,0.45)] transition-transform duration-200 group-hover:scale-105">
                      {providerInitials}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                        <span className="inline-flex items-center gap-1 text-[#1F6B48]">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          <span>ارائه‌دهنده تأییدشده</span>
                        </span>
                        <span className="text-[#C7BEB2]" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-[#6E7580]">
                          {provider ? `${provider.province}، ${provider.city}` : `${item.province}، ${item.city}`}
                        </span>
                      </div>

                      <h2 className="mt-1 text-lg font-black text-[#16202C] transition-colors group-hover:text-[#E2622B]">
                        {providerCleanName}
                      </h2>

                      <p className="mt-1.5 line-clamp-2 max-w-xl text-xs leading-[1.85] text-[#5B636E]">
                        {provider?.description || 'ارائه‌دهنده رسمی و ثبت‌شده در شبکه تبلیغات هوانوردی ALOVATION.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-4 border-t border-[#EFE6DC] pt-4 sm:border-t-0 sm:border-r sm:pr-5 sm:pt-0">
                    {provider && (
                      <div className="text-right sm:text-center">
                        <p className="text-xl font-black text-[#1F6B48] tabular-nums">
                          {formatNumberFa(provider.responseRate)}٪
                        </p>
                        <p className="text-[10.5px] font-medium text-[#6E7580]">نرخ پاسخ‌گویی</p>
                      </div>
                    )}
                    <div className="text-right sm:text-center">
                      <p className="text-xl font-black text-[#16202C] tabular-nums">
                        {formatNumberFa(providerMediaCount || provider?.mediaCount || 1)}
                      </p>
                      <p className="text-[10.5px] font-medium text-[#6E7580]">رسانه فعال</p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFE6DC] pt-4">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-medium text-[#5B636E]">
                    {provider?.documents?.slice(0, 2).map((doc) => (
                      <span key={doc.id} className="inline-flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5 text-[#E2622B]" />
                        <span>{doc.title}</span>
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E2622B] transition-transform duration-200 group-hover:-translate-x-1">
                    <span>مشاهده پروفایل ارائه‌دهنده</span>
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ) : null}
          </section>
        </div>

        {/* Left Column: Sticky Booking & Pricing Card */}
        <aside className={`lg:sticky ${isPublic ? 'lg:top-[142px]' : 'lg:top-[132px]'} lg:col-span-5 xl:col-span-4`}>
          <div className="overflow-hidden rounded-[24px] border border-[#E6DDD3] bg-white p-6 shadow-[0_20px_50px_-28px_rgba(22,32,44,0.2)]">
            <div className="flex items-baseline justify-between gap-2 border-b border-[#EFE6DC] pb-4">
              <div>
                <p className="text-[11px] font-semibold text-[#6E7580]">شروع تعرفه پایه</p>
                <p className="mt-1 text-2xl font-black text-[#16202C] tabular-nums">
                  {formatCurrency(item.basePrice, item.currency, marketConfig)}
                </p>
              </div>
              <span className="text-[11px] font-semibold text-[#E2622B]">{item.pricingUnit}</span>
            </div>

            {/* Interactive Month Picker with Full Calendar Modal Trigger */}
            <div className="mt-5">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#16202C]">انتخاب ماه اکران</span>
                <button
                  type="button"
                  onClick={() => setCalendarModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2622B]/30 bg-[#FFF4EE] px-2.5 py-1 text-[11px] font-bold text-[#C84E1B] transition-colors hover:bg-[#E2622B] hover:text-white"
                >
                  <Calendar className="h-3.5 w-3.5" />
                  <span>تقویم شمسی</span>
                  <Maximize2 className="h-3 w-3 opacity-80" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {previewSlots.map((slot) => {
                  const disabled = slot.availableUnits <= 0;
                  const active = selectedSlot === slot.month;
                  const ratio =
                    slot.totalCapacity > 0
                      ? Math.round((slot.availableUnits / slot.totalCapacity) * 100)
                      : 0;
                  return (
                    <button
                      key={slot.month}
                      type="button"
                      disabled={disabled}
                      onClick={() => setSelectedSlot(slot.month)}
                      className={`rounded-xl border p-2.5 text-right transition-all ${
                        disabled
                          ? 'cursor-not-allowed border-[#EFE6DC] bg-[#F7F4EE]/60 opacity-55'
                          : active
                            ? 'border-[#E2622B] bg-[#FFF4EE] shadow-[0_4px_12px_-6px_rgba(226,98,43,0.4)]'
                            : 'border-[#E6DDD3] bg-[#FAF8F5] hover:border-[#D4C9BC]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-[#16202C]">{slot.label}</span>
                        {active && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#E2622B]" />}
                      </div>
                      <p
                        className={`mt-1 text-[10.5px] font-bold tabular-nums ${
                          disabled
                            ? 'text-[#C23B32]'
                            : slot.status === 'limited'
                              ? 'text-[#B45309]'
                              : 'text-[#1F6B48]'
                        }`}
                      >
                        {disabled
                          ? 'تکمیل ظرفیت'
                          : `${formatNumberFa(slot.availableUnits)} واحد آزاد`}
                      </p>
                      <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-[#EAE1D7]">
                        <div
                          className={`h-full rounded-full ${
                            disabled
                              ? 'bg-[#C23B32]/40'
                              : slot.status === 'limited'
                                ? 'bg-[#D97706]'
                                : 'bg-[#1F6B48]'
                          }`}
                          style={{ width: `${ratio}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setCalendarModal(true)}
                className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#D8CEC2] bg-[#FAF8F5] py-2 text-[11px] font-bold text-[#5B636E] transition-colors hover:border-[#E2622B] hover:text-[#E2622B]"
              >
                <span>
                  {hiddenSlotsCount > 0
                    ? `مشاهده تقویم کامل (+${formatNumberFa(hiddenSlotsCount)} ماه دیگر)`
                    : 'باز کردن نمای بزرگ تقویم ظرفیت'}
                </span>
              </button>
            </div>

            {/* Transparent Cost Summary */}
            <dl className="mt-5 space-y-2.5 border-t border-[#EFE6DC] pt-4 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-[#6E7580]">تعرفه پایه رسانه</dt>
                <dd className="font-bold text-[#16202C] tabular-nums">
                  {formatCurrency(item.basePrice, item.currency, marketConfig)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#6E7580]">آماده‌سازی / اجرا</dt>
                <dd className="font-bold text-[#16202C] tabular-nums">
                  {formatCurrency(item.productionFee, item.currency, marketConfig)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#6E7580]">تخفیف دوره طولانی</dt>
                <dd className="font-semibold text-[#1F6B48]">{item.discountTerms}</dd>
              </div>
              <div className="flex items-center justify-between border-t border-[#EFE6DC] pt-3">
                <dt className="font-extrabold text-[#16202C]">برآورد کل شروع کمپین</dt>
                <dd className="text-sm font-black text-[#E2622B] tabular-nums">
                  {formatCurrency(totalEstimatedPrice, item.currency, marketConfig)}
                </dd>
              </div>
            </dl>

            {/* Primary Actions */}
            {isPublic ? (
              <div className="mt-5 space-y-2.5">
                <Link
                  to="/register?role=advertiser"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#F5944F] to-[#E2622B] px-5 py-3 text-xs font-bold text-white shadow-[0_12px_26px_-10px_rgba(226,98,43,0.5)] transition-all hover:brightness-105"
                >
                  <span>شروع رزرو این رسانه</span>
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <Link
                  to="/login?role=advertiser"
                  className="inline-flex w-full items-center justify-center rounded-xl border border-[#E6DDD3] bg-[#FAF8F5] px-5 py-2.5 text-xs font-bold text-[#16202C] transition-colors hover:bg-[#F3ECE3]"
                >
                  ورود برای استعلام پیش‌فاکتور
                </Link>
              </div>
            ) : (
              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setBookingModal(true)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#F5944F] to-[#E2622B] px-5 py-3 text-xs font-bold text-white shadow-[0_12px_26px_-10px_rgba(226,98,43,0.5)] transition-all hover:brightness-105"
                >
                  <span>رزرو و صدور پیش‌فاکتور</span>
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setRfqModal(true)}
                  className="inline-flex w-full items-center justify-center rounded-xl border border-[#E2622B]/35 bg-[#FFF4EE] px-5 py-2.5 text-xs font-bold text-[#C84E1B] transition-colors hover:bg-[#FCE8DC]"
                >
                  درخواست قیمت اختصاصی (RFQ)
                </button>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setMsgModal(true)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E6DDD3] bg-[#FAF8F5] py-2 text-[11.5px] font-semibold text-[#16202C] hover:bg-[#F3ECE3]"
                  >
                    <MessageSquare className="h-3.5 w-3.5 text-[#E2622B]" />
                    <span>مذاکره مستقیم</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleCompare(item.id)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E6DDD3] bg-[#FAF8F5] py-2 text-[11.5px] font-semibold text-[#16202C] hover:bg-[#F3ECE3]"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5 text-[#1F6B48]" />
                    <span>{isCompared ? 'حذف از مقایسه' : 'افزودن به مقایسه'}</span>
                  </button>
                </div>
              </div>
            )}

            <div className="mt-4 flex items-center justify-center gap-2 border-t border-[#EFE6DC] pt-3.5 text-[11px] font-medium text-[#6E7580]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#1F6B48]" />
              <span>پرداخت و عقد قرارداد پس از تأیید نهایی ظرفیت</span>
            </div>
          </div>
        </aside>
      </div>

      {/* 4. Related Media */}
      {relatedMedia.length > 0 && (
        <section className="border-t border-[#E6DDD3] pt-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-black text-[#16202C]">رسانه‌های مشابه و پیشنهادی</h2>
            <Link
              to={backPath}
              className="text-xs font-bold text-[#E2622B] transition-colors hover:text-[#B94D1E]"
            >
              مشاهده همه
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {relatedMedia.map((rel) => (
              <Link
                key={rel.id}
                to={`${isPublic ? '/marketplace' : '/app/marketplace'}/${rel.id}`}
                className="group overflow-hidden rounded-2xl border border-[#E6DDD3] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E2622B]/40"
              >
                <div className="relative h-36 w-full overflow-hidden bg-[#0B131E]">
                  <MediaVisual
                    media={rel}
                    className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <p className="text-[11px] font-semibold text-[#E2622B]">
                    {CATEGORY_LABELS[rel.category]}
                  </p>
                  <h3 className="mt-1 line-clamp-1 text-sm font-extrabold text-[#16202C] group-hover:text-[#E2622B]">
                    {rel.persianTitle || rel.name}
                  </h3>
                  <div className="mt-3 flex items-center justify-between border-t border-[#F1E9DF] pt-2.5 text-xs">
                    <span className="text-[#6E7580] tabular-nums">
                      {formatCompactNumber(rel.monthlyAudience)} مخاطب
                    </span>
                    <span className="font-extrabold text-[#16202C] tabular-nums">
                      {formatCompactCurrency(rel.basePrice, rel.currency)}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* HOW-TO-USE GUIDE MODAL */}
      <AnimatePresence>
        {guideModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setGuideModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B131E]/55 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl overflow-hidden rounded-[26px] border border-[#E6DDD3] bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#EFE6DC] px-6 py-4">
                <div>
                  <h3 className="text-base font-black text-[#16202C]">نحوه رزرو و استفاده از این رسانه</h3>
                  <p className="mt-0.5 text-[11.5px] text-[#6E7580]">
                    در سه مرحله کوتاه از انتخاب تاریخ تا شروع اکران
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setGuideModal(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6E7580] transition-colors hover:bg-[#F3ECE3] hover:text-[#16202C]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {[
                    {
                      num: '۰۱',
                      title: 'انتخاب ماه اکران',
                      desc: 'روی دکمه «تقویم شمسی» بزنید و ماه دارای ظرفیت آزاد را انتخاب کنید تا هزینه برآوردی نمایش داده شود.',
                    },
                    {
                      num: '۰۲',
                      title: 'ثبت رزرو یا استعلام',
                      desc: 'درخواست رزرو یا پیش‌فاکتور اختصاصی ثبت کنید و فایل تبلیغاتی خود را با فرمت اعلام‌شده آماده نمایید.',
                    },
                    {
                      num: '۰۳',
                      title: 'اکران و دریافت گزارش',
                      desc: 'پس از تأیید نهایی و عقد قرارداد، کمپین اجرا شده و مستندات پخش یا چاپ در پنل شما بارگذاری می‌شود.',
                    },
                  ].map((step) => (
                    <div
                      key={step.num}
                      className="rounded-2xl border border-[#EFE6DC] bg-[#FAF8F5] p-4"
                    >
                      <span className="text-2xl font-black text-[#E2622B] tabular-nums">
                        {step.num}
                      </span>
                      <h4 className="mt-2 text-sm font-extrabold text-[#16202C]">{step.title}</h4>
                      <p className="mt-1.5 text-xs leading-[1.8] text-[#5B636E]">{step.desc}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFE6DC] pt-4">
                  <span className="text-[11px] font-medium text-[#6E7580]">
                    فرمت فایل مورد نیاز: <strong dir="ltr" className="text-[#16202C]">{item.fileFormat}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setGuideModal(false);
                      setCalendarModal(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-l from-[#F5944F] to-[#E2622B] px-5 py-2 text-xs font-bold text-white"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    <span>مشاهده تقویم ظرفیت</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FULL JALALI CALENDAR MODAL */}
      <AnimatePresence>
        {calendarModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCalendarModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B131E]/55 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-[28px] border border-[#E6DDD3] bg-white shadow-2xl"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-4 border-b border-[#EFE6DC] px-6 py-5">
                <div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-[#E2622B]" />
                    <h3 className="text-lg font-black text-[#16202C]">تقویم کامل ظرفیت اکران (شمسی)</h3>
                  </div>
                  <p className="mt-1 text-xs text-[#6E7580]">
                    {item.persianTitle || item.name} — برای انتخاب، روی یکی از ماه‌های آزاد کلیک کنید
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCalendarModal(false)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#6E7580] transition-colors hover:bg-[#F3ECE3] hover:text-[#16202C]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Status Summary Strip */}
              <div className="flex flex-wrap items-center gap-5 border-b border-[#EFE6DC] bg-[#FAF8F5] px-6 py-3 text-xs">
                <span className="inline-flex items-center gap-2 font-bold text-[#1F6B48]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#1F6B48]" />
                  <span>{formatNumberFa(availableSlotsCount)} ماه دارای ظرفیت</span>
                </span>
                <span className="inline-flex items-center gap-2 font-bold text-[#B45309]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#D97706]" />
                  <span>{formatNumberFa(limitedSlotsCount)} ماه محدود</span>
                </span>
                <span className="inline-flex items-center gap-2 font-bold text-[#C23B32]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#C23B32]" />
                  <span>{formatNumberFa(bookedSlotsCount)} ماه تکمیل</span>
                </span>
              </div>

              {/* Scrollable Months Grid */}
              <div className="overflow-y-auto p-6">
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {item.availabilityCalendar.map((slot) => {
                    const disabled = slot.availableUnits <= 0;
                    const active = selectedSlot === slot.month;
                    const freeRatio =
                      slot.totalCapacity > 0
                        ? Math.round((slot.availableUnits / slot.totalCapacity) * 100)
                        : 0;
                    return (
                      <button
                        key={slot.month}
                        type="button"
                        disabled={disabled}
                        onClick={() => {
                          setSelectedSlot(slot.month);
                          setCalendarModal(false);
                          showToast('success', `ماه ${slot.label} انتخاب شد`);
                        }}
                        className={`flex flex-col rounded-2xl border p-4 text-right transition-all ${
                          disabled
                            ? 'cursor-not-allowed border-[#EFE6DC] bg-[#F4F0EA]/65 opacity-60'
                            : active
                              ? 'border-[#E2622B] bg-[#FFF4EE] shadow-[0_8px_20px_-10px_rgba(226,98,43,0.45)]'
                              : 'border-[#E6DDD3] bg-white hover:-translate-y-0.5 hover:border-[#E2622B]/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-black text-[#16202C]">{slot.label}</span>
                          {active && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#E2622B]" />}
                        </div>

                        <p
                          className={`mt-2 text-xs font-extrabold tabular-nums ${
                            disabled
                              ? 'text-[#C23B32]'
                              : slot.status === 'limited'
                                ? 'text-[#B45309]'
                                : 'text-[#1F6B48]'
                          }`}
                        >
                          {disabled
                            ? 'تکمیل ظرفیت'
                            : `${formatNumberFa(slot.availableUnits)} از ${formatNumberFa(slot.totalCapacity)} واحد آزاد`}
                        </p>

                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EAE1D7]">
                          <div
                            className={`h-full rounded-full ${
                              disabled
                                ? 'bg-[#C23B32]/40'
                                : slot.status === 'limited'
                                  ? 'bg-[#D97706]'
                                  : 'bg-[#1F6B48]'
                            }`}
                            style={{ width: `${freeRatio}%` }}
                          />
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-[#F1E9DF] pt-2 text-[10.5px] text-[#6E7580] tabular-nums">
                          <span>رزرو موقت: {formatNumberFa(slot.heldUnits)}</span>
                          <span>قطعی: {formatNumberFa(slot.bookedUnits)}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EFE6DC] bg-[#FAF8F5] px-6 py-4">
                <p className="text-xs text-[#5B636E]">
                  ماه انتخاب‌شده فعلی:{' '}
                  <strong className="text-[#16202C]">
                    {selectedSlotObj ? selectedSlotObj.label : 'انتخاب نشده'}
                  </strong>
                </p>
                <button
                  type="button"
                  onClick={() => setCalendarModal(false)}
                  className="rounded-xl bg-[#16202C] px-5 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90"
                >
                  بستن
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Booking Modal */}
      <AnimatePresence>
        {bookingModal && (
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
                <h3 className="text-base font-extrabold text-[#16202C]">تأیید ظرفیت و ثبت سفارش</h3>
                <button type="button" onClick={() => setBookingModal(false)}>
                  <X className="h-4 w-4 text-[#6E7580]" />
                </button>
              </div>
              <form onSubmit={handleBook} className="mt-4 space-y-4">
                <div className="rounded-xl bg-[#FAF8F5] p-3 text-xs text-[#5B636E]">
                  برآورد شروع کمپین:{' '}
                  <strong className="text-[#1F6B48] tabular-nums">
                    {formatCurrency(totalEstimatedPrice, item.currency, marketConfig)}
                  </strong>
                  {selectedSlotObj && (
                    <span>
                      {' '}
                      · دوره: <strong className="text-[#16202C]">{selectedSlotObj.label}</strong>
                    </span>
                  )}
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#2C3540]">نام کمپین *</label>
                  <input
                    type="text"
                    value={bookingCampaignName}
                    onChange={(e) => setBookingCampaignName(e.target.value)}
                    placeholder="مثال: کمپین نوروزی ۱۴۰۶"
                    className="w-full rounded-xl border border-[#E6DDD3] bg-[#FAF8F5] px-3 py-2.5 text-sm text-[#16202C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#2C3540]">یادداشت اجرایی</label>
                  <textarea
                    rows={3}
                    value={bookingNotes}
                    onChange={(e) => setBookingNotes(e.target.value)}
                    className="w-full rounded-xl border border-[#E6DDD3] bg-[#FAF8F5] px-3 py-2.5 text-sm text-[#16202C]"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setBookingModal(false)}
                    className="rounded-xl border border-[#E6DDD3] px-4 py-2 text-xs font-semibold text-[#5B636E]"
                  >
                    انصراف
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-gradient-to-l from-[#F5944F] to-[#E2622B] px-5 py-2 text-xs font-bold text-white"
                  >
                    ثبت سفارش
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* RFQ Modal */}
      <AnimatePresence>
        {rfqModal && (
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
                <h3 className="text-base font-extrabold text-[#16202C]">درخواست قیمت اختصاصی (RFQ)</h3>
                <button type="button" onClick={() => setRfqModal(false)}>
                  <X className="h-4 w-4 text-[#6E7580]" />
                </button>
              </div>
              <form onSubmit={handleRfq} className="mt-4 space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#2C3540]">بودجه پیشنهادی (تومان)</label>
                  <input
                    type="number"
                    step={500_000}
                    value={rfqBudgetToman}
                    onChange={(e) => setRfqBudgetToman(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#E6DDD3] bg-[#FAF8F5] px-3 py-2.5 text-sm text-[#16202C] tabular-nums"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#2C3540]">توضیحات درخواست *</label>
                  <textarea
                    rows={3}
                    value={rfqDesc}
                    onChange={(e) => setRfqDesc(e.target.value)}
                    placeholder="مدت اکران، تخفیف مورد انتظار یا شرایط ویژه..."
                    className="w-full rounded-xl border border-[#E6DDD3] bg-[#FAF8F5] px-3 py-2.5 text-sm text-[#16202C]"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setRfqModal(false)}
                    className="rounded-xl border border-[#E6DDD3] px-4 py-2 text-xs font-semibold text-[#5B636E]"
                  >
                    انصراف
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-gradient-to-l from-[#F5944F] to-[#E2622B] px-5 py-2 text-xs font-bold text-white"
                  >
                    ارسال درخواست
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
                <h3 className="text-base font-extrabold text-[#16202C]">مذاکره با {providerCleanName}</h3>
                <button type="button" onClick={() => setMsgModal(false)}>
                  <X className="h-4 w-4 text-[#6E7580]" />
                </button>
              </div>
              <form onSubmit={handleSendMessage} className="mt-4 space-y-4">
                <textarea
                  rows={4}
                  value={msgBody}
                  onChange={(e) => setMsgBody(e.target.value)}
                  placeholder="متن پیام، شرایط تخفیف یا پرسش فنی خود را بنویسید..."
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
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
          {detailContent}
        </div>
        <ClosingCtaBanner
          eyebrow="برنامه‌ریزی کمپین در ALOVATION"
          title="آماده رزرو این جایگاه یا مقایسه گزینه‌های مشابه هستید؟"
          description="با ایجاد حساب رایگان تبلیغ‌دهنده، می‌توانید قیمت‌ها را مقایسه کنید، درخواست پیش‌فاکتور ثبت کنید و به‌صورت مستقیم با ارائه‌دهنده مذاکره نمایید."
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

  return detailContent;
};
