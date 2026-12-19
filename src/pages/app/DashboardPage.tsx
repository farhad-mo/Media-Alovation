import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CheckCircle2,
  Megaphone,
  Clock,
  DollarSign,
  TrendingUp,
  Plus,
  Search,
  FileQuestion,
  ArrowLeft,
  Layers,
  ShieldCheck,
  FileCheck2,
  CalendarClock,
  Users,
  Building2,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Sparkline } from '../../components/common/Sparkline';
import { MediaVisual } from '../../components/common/MediaVisual';
import { StatusLabel, getOrderStatusTone, getVerificationTone } from '../../components/common/StatusLabel';
import {
  CATEGORY_LABELS,
  ORDER_STATUS_LABELS,
  ROLE_LABELS,
  VERIFICATION_LABELS,
  formatCompactNumber,
  formatCompactTomanNumber,
  formatCurrency,
  formatJalaliDate,
  formatJalaliDateTime,
  formatNumberFa,
  irrToToman,
} from '../../utils/formatters';

const AnimatedCounter: React.FC<{ value: number; isCurrency?: boolean; suffix?: string }> = ({
  value,
  isCurrency = false,
  suffix = '',
}) => {
  const target = isCurrency ? irrToToman(value) : value;
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let raf = 0;
    const duration = 450;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - ratio, 3);
      setDisplay(Math.round(target * eased));
      if (ratio < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return (
    <span className="tabular-nums">
      {formatNumberFa(display)}
      {isCurrency ? ' تومان' : suffix}
    </span>
  );
};

const WARM_CHART_COLORS = ['#F26B4F', '#FF963F', '#F4CB69', '#242B36', '#1F6B48', '#727780'];

const CHART_TOOLTIP_STYLE = {
  backgroundColor: '#FFFFFF',
  border: '1px solid #E8E2DA',
  borderRadius: '12px',
  color: '#242B36',
  fontSize: '12px',
  boxShadow: '0 10px 25px rgba(36,43,54,0.08)',
};

export const DashboardPage: React.FC = () => {
  const {
    currentUser,
    media,
    providers,
    clients,
    campaigns,
    orders,
    rfqs,
    contracts,
    activities,
    setGlobalSearchOpen,
    marketConfig,
  } = useApp();
  const navigate = useNavigate();

  const providerOrg = useMemo(
    () => (currentUser.providerId ? providers.find((p) => p.id === currentUser.providerId) : undefined),
    [providers, currentUser.providerId]
  );

  const ownedMedia = useMemo(() => {
    if (currentUser.role === 'provider') {
      return currentUser.providerId ? media.filter((m) => m.providerId === currentUser.providerId) : [];
    }
    return media;
  }, [media, currentUser]);

  const scopedOrders = useMemo(() => {
    if (currentUser.role === 'provider') {
      return currentUser.providerId ? orders.filter((o) => o.providerId === currentUser.providerId) : [];
    }
    if (currentUser.role === 'advertiser') {
      return currentUser.advertiserId ? orders.filter((o) => o.advertiserId === currentUser.advertiserId) : [];
    }
    return orders;
  }, [orders, currentUser]);

  const scopedCampaigns = useMemo(() => {
    if (currentUser.role === 'advertiser') {
      return currentUser.advertiserId
        ? campaigns.filter((c) => c.advertiserId === currentUser.advertiserId)
        : [];
    }
    return campaigns;
  }, [campaigns, currentUser]);

  const scopedRfqs = useMemo(() => {
    if (currentUser.role === 'provider') {
      return currentUser.providerId ? rfqs.filter((r) => r.providerId === currentUser.providerId) : [];
    }
    if (currentUser.role === 'advertiser') {
      return currentUser.advertiserId ? rfqs.filter((r) => r.advertiserId === currentUser.advertiserId) : [];
    }
    return rfqs;
  }, [rfqs, currentUser]);

  const featuredMedia = useMemo(() => media.filter((m) => m.featured && m.active).slice(0, 4), [media]);

  const nonCancelledOrders = useMemo(() => scopedOrders.filter((o) => o.status !== 'Cancelled'), [scopedOrders]);
  const totalOrdersGmv = useMemo(
    () => nonCancelledOrders.reduce((s, o) => s + o.price, 0),
    [nonCancelledOrders]
  );
  const totalCommission = useMemo(
    () => nonCancelledOrders.reduce((s, o) => s + o.commission, 0),
    [nonCancelledOrders]
  );
  const totalProviderNet = useMemo(
    () => nonCancelledOrders.reduce((s, o) => s + (o.providerNet ?? o.price - o.commission), 0),
    [nonCancelledOrders]
  );

  const orderStatusBreakdown = useMemo(() => {
    const groups: Record<string, number> = {};
    scopedOrders.forEach((o) => {
      const label = ORDER_STATUS_LABELS[o.status];
      groups[label] = (groups[label] || 0) + 1;
    });
    return Object.entries(groups).map(([status, count]) => ({ status, count }));
  }, [scopedOrders]);

  const mediaByType = useMemo(() => {
    const map: Record<string, number> = {};
    ownedMedia.forEach((m) => {
      const label = CATEGORY_LABELS[m.category] || m.category;
      map[label] = (map[label] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [ownedMedia]);

  // ------------------------------------------------------------------
  // 1. ADVERTISER DASHBOARD
  // ------------------------------------------------------------------
  if (currentUser.role === 'advertiser') {
    const activeCampaigns = scopedCampaigns.filter(
      (c) => c.status === 'در حال اجرا' || c.status === 'برنامه‌ریزی‌شده'
    );
    const totalAllocatedBudget = scopedCampaigns
      .filter((c) => c.status !== 'لغوشده')
      .reduce((s, c) => s + c.finalTotal, 0);
    const paidOrdersTotal = scopedOrders
      .filter((o) => o.paymentStatus === 'پرداخت‌شده')
      .reduce((s, o) => s + o.price, 0);
    const openRfqsCount = scopedRfqs.filter(
      (r) => r.status === 'جدید' || r.status === 'در حال بررسی' || r.status === 'پیشنهاد ارسال‌شده'
    ).length;

    const campaignBudgetChart = scopedCampaigns.slice(0, 6).map((c) => ({
      name: c.brandName || c.name.slice(0, 14),
      budget: c.finalTotal,
      progress: c.progress,
    }));

    return (
      <div className="space-y-8">
        <section className="rounded-3xl border border-[#E8E2DA] bg-gradient-to-l from-[#F8DED5] via-[#FBE8D5] to-[#FFFFFF] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <p className="text-xs font-bold text-[#D94F35]">
                پنل تبلیغ‌دهنده ایران · {currentUser.organization} ({currentUser.city})
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-[#242B36] sm:text-3xl">
                مدیریت کمپین‌ها و خرید رسانه‌های هوانوردی ایران
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#727780]">
                وضعیت بودجه تومانی، پیش‌فاکتورها، تأیید طرح‌های تبلیغاتی، سفارش‌های رزروشده و گزارش اجرای برند خود را دنبال کنید.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => navigate('/app/campaigns?new=1')}
                className="brand-gradient inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-bold text-white shadow-sm"
              >
                <Megaphone className="h-4 w-4" />
                <span>ساخت کمپین جدید</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/app/marketplace')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-4 py-3 text-xs font-bold text-[#242B36] hover:bg-[#F0EAE2]"
              >
                <Search className="h-4 w-4 text-[#F26B4F]" />
                <span>مشاهده فرصت‌های تبلیغاتی</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/app/rfq?new=1')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-4 py-3 text-xs font-bold text-[#242B36] hover:bg-[#F0EAE2]"
              >
                <FileQuestion className="h-4 w-4 text-[#FF963F]" />
                <span>درخواست پیش‌فاکتور</span>
              </button>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: 'کمپین‌های فعال و برنامه‌ریزی‌شده',
              value: activeCampaigns.length,
              isCurrency: false,
              sub: `از مجموع ${formatNumberFa(scopedCampaigns.length)} کمپین ثبت‌شده`,
              icon: Megaphone,
              color: '#F26B4F',
              spark: [1, 2, 2, 3, Math.max(1, activeCampaigns.length)],
            },
            {
              label: 'کل بودجه کمپین‌ها',
              value: totalAllocatedBudget,
              isCurrency: true,
              sub: 'شامل هزینه رسانه و مدیریت',
              icon: DollarSign,
              color: '#FF963F',
              spark: [40, 65, 85, 110, Math.round(irrToToman(totalAllocatedBudget) / 1_000_000) || 10],
            },
            {
              label: 'مبالغ پرداخت‌شده سفارش‌ها',
              value: paidOrdersTotal,
              isCurrency: true,
              sub: `${formatNumberFa(scopedOrders.filter((o) => o.paymentStatus === 'پرداخت‌شده').length)} سفارش تأییدشده`,
              icon: CheckCircle2,
              color: '#1F6B48',
              spark: [15, 30, 45, 55, Math.round(irrToToman(paidOrdersTotal) / 1_000_000) || 5],
            },
            {
              label: 'استعلام‌های پیش‌فاکتور باز',
              value: openRfqsCount,
              isCurrency: false,
              sub: `مجموع ${formatNumberFa(scopedRfqs.length)} استعلام ثبت‌شده`,
              icon: FileQuestion,
              color: '#242B36',
              spark: [1, 3, 2, 2, openRfqsCount],
            },
          ].map((k) => {
            const Icon = k.icon;
            return (
              <div
                key={k.label}
                className="flex items-center justify-between gap-4 rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#727780]">
                    <Icon className="h-4 w-4 shrink-0" style={{ color: k.color }} />
                    <span className="truncate">{k.label}</span>
                  </div>
                  <p className="mt-2.5 text-lg font-extrabold text-[#242B36] sm:text-xl">
                    <AnimatedCounter value={k.value} isCurrency={k.isCurrency} />
                  </p>
                  <p className="mt-1.5 text-xs text-[#727780]">{k.sub}</p>
                </div>
                <Sparkline data={k.spark} color={k.color} />
              </div>
            );
          })}
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-[#242B36]">کمپین‌های من و وضعیت گزارش اجرا</h3>
                <p className="text-xs text-[#727780]">تأیید فایل تبلیغاتی و مستندات اجرا</p>
              </div>
              <Link to="/app/campaigns" className="text-xs font-bold text-[#F26B4F] hover:underline">
                مدیریت کامل
              </Link>
            </div>
            {scopedCampaigns.length === 0 ? (
              <p className="py-10 text-center text-sm text-[#727780]">
                هنوز کمپینی برای سازمان شما ثبت نشده است.
              </p>
            ) : (
              <div className="divide-y divide-[#E8E2DA]">
                {scopedCampaigns.slice(0, 5).map((cmp) => (
                  <div key={cmp.id} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#242B36]">{cmp.name}</p>
                        <p className="mt-0.5 text-xs text-[#727780]">
                          طرح: <strong className="text-[#242B36]">{cmp.creativeAssets.approvalStatus}</strong> · اکران:{' '}
                          <strong className={cmp.deliveryProof?.verified ? 'text-[#1F6B48]' : 'text-[#B45309]'}>
                            {cmp.deliveryProof?.verified ? 'تأییدشده' : cmp.deliveryProof ? 'در انتظار بررسی' : 'ثبت‌نشده'}
                          </strong>
                        </p>
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-extrabold text-[#1F6B48]">
                          {formatCurrency(cmp.finalTotal, cmp.currency, marketConfig)}
                        </p>
                        <p className="text-xs font-semibold text-[#727780]">{cmp.status}</p>
                      </div>
                    </div>
                    <div className="mt-2.5 flex items-center gap-3">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F0EAE2]">
                        <div
                          className="brand-gradient h-full rounded-full"
                          style={{ width: `${cmp.progress}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold text-[#242B36]">{formatNumberFa(cmp.progress)}٪</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 lg:col-span-5">
            <h3 className="text-sm font-extrabold text-[#242B36]">توزیع بودجه کمپین‌ها (تومان)</h3>
            <p className="mt-0.5 text-xs text-[#727780]">مقایسه ارزش هر کمپین ثبت‌شده</p>
            <div className="mt-4 h-64 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={campaignBudgetChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8E2DA" />
                  <XAxis dataKey="name" stroke="#727780" fontSize={11} />
                  <YAxis stroke="#727780" fontSize={10} tickFormatter={(v) => formatCompactTomanNumber(Number(v))} />
                  <Tooltip
                    contentStyle={CHART_TOOLTIP_STYLE}
                    formatter={(v) => [formatCurrency(Number(v ?? 0), 'IRR', marketConfig), 'بودجه کل']}
                  />
                  <Bar dataKey="budget" fill="#F26B4F" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-[#242B36]">نمونه فرصت‌های تبلیغاتی پیشنهادی</h3>
              <p className="text-xs text-[#727780]">رکوردهای نمایشی بازار ایران با تقویم شمسی فعال</p>
            </div>
            <Link
              to="/app/marketplace"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#F26B4F] hover:underline"
            >
              <span>مشاهده بازارگاه</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {featuredMedia.map((item) => (
              <Link
                key={item.id}
                to={`/app/marketplace/${item.id}`}
                className="group overflow-hidden rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] transition-all hover:border-[#F26B4F]/50 hover:shadow-md"
              >
                <MediaVisual media={item} className="h-36 w-full" />
                <div className="p-4">
                  <div className="flex items-center justify-between text-[11px] font-medium text-[#727780]">
                    <span>{item.province} · {item.city}</span>
                    {item.isSampleData && (
                      <span className="rounded bg-[#FBE8D5] px-1.5 py-0.5 text-[10px] font-bold text-[#B45309]">
                        داده نمایشی
                      </span>
                    )}
                  </div>
                  <h4 className="mt-1 line-clamp-1 text-sm font-extrabold text-[#242B36]">{item.name}</h4>
                  <div className="mt-3 flex items-center justify-between border-t border-[#E8E2DA] pt-3 text-xs">
                    <span className="text-[#727780]">
                      {formatCompactNumber(item.monthlyAudience)} مخاطب
                    </span>
                    <span className="font-extrabold text-[#1F6B48]">
                      {formatCurrency(item.basePrice, item.currency, marketConfig)}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // 2. MEDIA PROVIDER DASHBOARD
  // ------------------------------------------------------------------
  if (currentUser.role === 'provider') {
    const slotTotals = ownedMedia.reduce(
      (acc, m) => {
        m.availabilityCalendar.forEach((s) => {
          acc.available += s.availableUnits ?? 0;
          acc.held += s.heldUnits ?? 0;
          acc.booked += s.bookedUnits ?? 0;
          acc.total += s.totalCapacity ?? 0;
        });
        return acc;
      },
      { available: 0, held: 0, booked: 0, total: 0 }
    );

    const pendingReviews =
      scopedOrders.filter((o) => o.status === 'Submitted' || o.status === 'Provider Review').length +
      scopedRfqs.filter((r) => r.status === 'جدید' || r.status === 'در حال بررسی').length;

    const capacityData = [
      { name: 'اسلات آزاد', value: slotTotals.available },
      { name: 'رزرو موقت', value: slotTotals.held },
      { name: 'قطعی‌شده', value: slotTotals.booked },
    ].filter((d) => d.value > 0);

    const verTone = getVerificationTone(providerOrg?.verificationStatus || 'under_review');

    return (
      <div className="space-y-8">
        <section className="rounded-3xl border border-[#E8E2DA] bg-gradient-to-l from-[#FBE8D5] via-[#F7F4EE] to-[#FFFFFF] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-xs font-bold text-[#F26B4F]">
                  پنل ارائه‌دهنده رسانه · {providerOrg?.persianName || currentUser.organization}
                </p>
                {providerOrg && (
                  <StatusLabel
                    label={`وضعیت سازمان: ${VERIFICATION_LABELS[providerOrg.verificationStatus]}`}
                    tone={verTone.tone}
                    icon={verTone.icon}
                  />
                )}
              </div>
              <h2 className="mt-2 text-2xl font-extrabold text-[#242B36] sm:text-3xl">
                مدیریت ظرفیت تبلیغاتی، پیش‌فاکتورها و تسویه خالص رسانه
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#727780]">
                ظرفیت‌های تقویم شمسی رسانه‌های خود را پایش کنید و به استعلام‌های قیمت برندهای ایرانی پاسخ دهید.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => navigate('/app/my-media?wizard=1')}
                className="brand-gradient inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-bold text-white shadow-sm"
              >
                <Plus className="h-4 w-4" />
                <span>ثبت ظرفیت رسانه‌ای جدید</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/app/rfq')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-4 py-3 text-xs font-bold text-[#242B36] hover:bg-[#F0EAE2]"
              >
                <FileQuestion className="h-4 w-4 text-[#FF963F]" />
                <span>پاسخ به درخواست‌های قیمت</span>
              </button>
            </div>
          </div>

          {providerOrg && providerOrg.verificationStatus !== 'verified' && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#FF963F]/30 bg-[#FFFFFF] p-4">
              <div className="flex items-center gap-3">
                <AlertCircle className="h-5 w-5 text-[#B45309]" />
                <div>
                  <p className="text-xs font-bold text-[#242B36]">
                    پروفایل سازمانی شما در گام {formatNumberFa(providerOrg.onboardingStep || 3)} از ۹ فرآیند پذیرش قرار دارد
                  </p>
                  <p className="text-[11px] text-[#727780]">
                    برای فعال‌سازی کامل نمایش رسانه‌ها در بازارگاه، اطلاعات سازمانی و شماره تماس ایران را در بخش «رسانه‌های من» تکمیل کنید.
                  </p>
                </div>
              </div>
              <Link
                to="/app/my-media"
                className="rounded-xl bg-[#FBE8D5] px-4 py-2 text-xs font-bold text-[#B45309] hover:bg-[#F8DED5]"
              >
                ویرایش پروفایل سازمانی
              </Link>
            </div>
          )}
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: 'رسانه‌های ثبت‌شده سازمان',
              value: ownedMedia.length,
              isCurrency: false,
              sub: `${formatNumberFa(ownedMedia.filter((m) => m.verificationStatus === 'verified').length)} رسانه تأییدشده`,
              icon: Layers,
              color: '#F26B4F',
              spark: [1, 2, 2, 3, Math.max(1, ownedMedia.length)],
            },
            {
              label: 'اسلات‌های آزاد تقویم',
              value: slotTotals.available,
              isCurrency: false,
              sub: `${formatNumberFa(slotTotals.held)} رزرو موقت · ${formatNumberFa(slotTotals.booked)} قطعی`,
              icon: CalendarClock,
              color: '#FF963F',
              spark: [6, 8, 7, 9, Math.max(1, slotTotals.available)],
            },
            {
              label: 'موارد نیازمند اقدام',
              value: pendingReviews,
              isCurrency: false,
              sub: 'در انتظار بررسی یا صدور پیش‌فاکتور',
              icon: Clock,
              color: '#B45309',
              spark: [2, 3, 2, 1, pendingReviews],
            },
            {
              label: 'سهم خالص ارائه‌دهنده رسانه',
              value: totalProviderNet,
              isCurrency: true,
              sub: `پس از کسر کمیسیون (${formatCurrency(totalCommission, 'IRR', marketConfig)})`,
              icon: DollarSign,
              color: '#1F6B48',
              spark: [20, 40, 55, 70, Math.round(irrToToman(totalProviderNet) / 1_000_000) || 10],
            },
          ].map((k) => {
            const Icon = k.icon;
            return (
              <div
                key={k.label}
                className="flex items-center justify-between gap-4 rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#727780]">
                    <Icon className="h-4 w-4 shrink-0" style={{ color: k.color }} />
                    <span className="truncate">{k.label}</span>
                  </div>
                  <p className="mt-2.5 text-lg font-extrabold text-[#242B36] sm:text-xl">
                    <AnimatedCounter value={k.value} isCurrency={k.isCurrency} />
                  </p>
                  <p className="mt-1.5 text-xs text-[#727780]">{k.sub}</p>
                </div>
                <Sparkline data={k.spark} color={k.color} />
              </div>
            );
          })}
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-[#242B36]">سفارش‌ها و زمان‌بندی‌های اکران</h3>
                <p className="text-xs text-[#727780]">مدیریت ظرفیت، تأیید اجرا و ارسال گزارش اجرای کمپین</p>
              </div>
              <Link to="/app/orders" className="text-xs font-bold text-[#F26B4F] hover:underline">
                همه سفارش‌ها
              </Link>
            </div>
            {scopedOrders.length === 0 ? (
              <p className="py-10 text-center text-sm text-[#727780]">
                هنوز سفارشی برای رسانه‌های شما ثبت نشده است.
              </p>
            ) : (
              <div className="divide-y divide-[#E8E2DA]">
                {scopedOrders.slice(0, 5).map((ord) => {
                  const tone = getOrderStatusTone(ord.status);
                  return (
                    <Link
                      key={ord.id}
                      to={`/app/orders/${ord.id}`}
                      className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0 hover:opacity-85"
                    >
                      <div>
                        <p className="font-mono-tabular text-xs font-bold text-[#F26B4F]">{ord.orderCode}</p>
                        <p className="mt-0.5 text-sm font-bold text-[#242B36]">{ord.mediaName}</p>
                        <p className="text-xs text-[#727780]">
                          تبلیغ‌دهنده: {ord.advertiserName} · اجرا: {formatJalaliDate(ord.executionDate, 'short', marketConfig)}
                        </p>
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-extrabold text-[#1F6B48]">
                          {formatCurrency(ord.providerNet ?? ord.price - ord.commission, ord.currency, marketConfig)}
                        </p>
                        <StatusLabel label={ORDER_STATUS_LABELS[ord.status]} tone={tone.tone} icon={tone.icon} />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 lg:col-span-5">
            <h3 className="text-sm font-extrabold text-[#242B36]">وضعیت ظرفیت تقویم رسانه‌ها</h3>
            <p className="mt-0.5 text-xs text-[#727780]">تفکیک اسلات‌های آزاد، رزرو موقت و قطعی‌شده</p>
            {capacityData.length === 0 ? (
              <p className="py-16 text-center text-xs text-[#727780]">
                برای مشاهده نمودار، اولین رسانه و تقویم ظرفیت خود را ثبت کنید.
              </p>
            ) : (
              <>
                <div className="mt-3 h-52 w-full" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={capacityData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={45}
                        outerRadius={76}
                        paddingAngle={4}
                      >
                        {capacityData.map((_, idx) => (
                          <Cell key={idx} fill={WARM_CHART_COLORS[idx % WARM_CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-2 space-y-1.5 text-xs">
                  {capacityData.map((d, idx) => (
                    <div key={d.name} className="flex items-center justify-between">
                      <span className="text-[#727780]">{d.name}</span>
                      <span
                        className="font-bold"
                        style={{ color: WARM_CHART_COLORS[idx % WARM_CHART_COLORS.length] }}
                      >
                        {formatNumberFa(d.value)} اسلات
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // 3. ALOVATION MANAGER DASHBOARD
  // ------------------------------------------------------------------
  if (currentUser.role === 'manager') {
    const activeNegotiations =
      orders.filter((o) => o.status === 'Negotiation' || o.status === 'Quotation Sent' || o.status === 'Provider Review').length +
      rfqs.filter((r) => r.status === 'در حال بررسی' || r.status === 'اصلاح قیمت').length;

    const creativeReviewQueue = campaigns.filter(
      (c) => c.creativeAssets.approvalStatus === 'در حال بررسی' || c.creativeAssets.approvalStatus === 'در انتظار ارسال'
    );
    const proofQueueOrders = orders.filter((o) => o.status === 'Awaiting Proof');

    return (
      <div className="space-y-8">
        <section className="rounded-3xl border border-[#E8E2DA] bg-gradient-to-l from-[#EAE5F2] via-[#F7F4EE] to-[#FFFFFF] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <p className="text-xs font-bold text-[#F26B4F]">
                مرکز هماهنگی عملیات ایران · {ROLE_LABELS[currentUser.role]}
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-[#242B36] sm:text-3xl">
                هماهنگی برندها، پیگیری مذاکرات و تأیید گزارش اجرای کمپین
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#727780]">
                رصد صف بازبینی طرح‌های تبلیغاتی، تأیید مستندات اجرا، پیگیری پرداخت‌های حواله شبا و استعلام‌های قیمت در ایران.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => navigate('/app/crm')}
                className="brand-gradient inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-bold text-white"
              >
                <Users className="h-4 w-4" />
                <span>مدیریت مشتریان (CRM)</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/app/orders')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-4 py-3 text-xs font-bold text-[#242B36] hover:bg-[#F0EAE2]"
              >
                <FileCheck2 className="h-4 w-4 text-[#1F6B48]" />
                <span>سفارش‌های منتظر تأیید</span>
              </button>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: 'مذاکرات و پیش‌فاکتورهای فعال',
              value: activeNegotiations,
              sub: 'نیازمند پیگیری دوطرفه',
              icon: Clock,
              color: '#FF963F',
              spark: [3, 4, 3, 5, activeNegotiations],
            },
            {
              label: 'طرح‌های تبلیغاتی در صف بررسی',
              value: creativeReviewQueue.length,
              sub: 'کنترل مشخصات فنی پیش از اکران',
              icon: Sparkles,
              color: '#F26B4F',
              spark: [2, 1, 3, 2, creativeReviewQueue.length],
            },
            {
              label: 'گزارش‌های اکران در انتظار تأیید',
              value: proofQueueOrders.length,
              sub: 'سفارش‌های مرحله گزارش اجرا',
              icon: FileCheck2,
              color: '#1F6B48',
              spark: [1, 2, 1, 2, proofQueueOrders.length],
            },
            {
              label: 'مشتریان فعال در CRM',
              value: clients.filter((c) => c.relationshipStatus === 'فعال' || c.relationshipStatus === 'در حال مذاکره').length,
              sub: `از کل ${formatNumberFa(clients.length)} حساب سازمانی`,
              icon: Users,
              color: '#242B36',
              spark: [4, 5, 6, 7, clients.length],
            },
          ].map((k) => {
            const Icon = k.icon;
            return (
              <div
                key={k.label}
                className="flex items-center justify-between gap-4 rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#727780]">
                    <Icon className="h-4 w-4 shrink-0" style={{ color: k.color }} />
                    <span>{k.label}</span>
                  </div>
                  <p className="mt-2.5 text-2xl font-extrabold text-[#242B36]">
                    <AnimatedCounter value={k.value} />
                  </p>
                  <p className="mt-1.5 text-xs text-[#727780]">{k.sub}</p>
                </div>
                <Sparkline data={k.spark} color={k.color} />
              </div>
            );
          })}
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#242B36]">صف کنترل طرح‌ها و تأیید گزارش اجرا</h3>
              <Link to="/app/campaigns" className="text-xs font-bold text-[#F26B4F] hover:underline">
                رفتن به کمپین‌ها
              </Link>
            </div>
            <div className="space-y-3">
              {proofQueueOrders.map((ord) => (
                <Link
                  key={ord.id}
                  to={`/app/orders/${ord.id}`}
                  className="flex items-center justify-between rounded-xl border border-[#FF963F]/30 bg-[#FBE8D5]/45 p-4 hover:bg-[#FBE8D5]/75"
                >
                  <div>
                    <p className="font-mono-tabular text-xs font-bold text-[#B45309]">
                      {ord.orderCode} · در انتظار تأیید گزارش اجرا
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#242B36]">{ord.mediaName}</p>
                    <p className="text-xs text-[#727780]">
                      فایل ارسالی: {ord.proofFileName || 'مستند اکران آماده بررسی'}
                    </p>
                  </div>
                  <ArrowLeft className="h-4 w-4 text-[#B45309]" />
                </Link>
              ))}
              {creativeReviewQueue.map((cmp) => (
                <Link
                  key={cmp.id}
                  to="/app/campaigns"
                  className="flex items-center justify-between rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] p-4 hover:border-[#F26B4F]/40"
                >
                  <div>
                    <p className="text-xs font-bold text-[#F26B4F]">
                      طرح تبلیغاتی · {cmp.creativeAssets.approvalStatus}
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#242B36]">{cmp.name}</p>
                    <p className="text-xs text-[#727780]">
                      برند: {cmp.brandName} · فایل: {cmp.creativeAssets.assetFileName}
                    </p>
                  </div>
                  <ArrowLeft className="h-4 w-4 text-[#727780]" />
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 lg:col-span-5">
            <h3 className="text-sm font-extrabold text-[#242B36]">وضعیت چرخه سفارش‌ها</h3>
            <div className="mt-4 h-64 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={orderStatusBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8E2DA" />
                  <XAxis dataKey="status" stroke="#727780" fontSize={10} />
                  <YAxis stroke="#727780" fontSize={11} allowDecimals={false} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Bar dataKey="count" fill="#F26B4F" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // 4. SUPER ADMIN DASHBOARD (Iran Platform Control Center)
  // ------------------------------------------------------------------
  const pendingVerifications =
    providers.filter((p) => p.verificationStatus === 'under_review' || p.verificationStatus === 'unverified').length +
    media.filter((m) => m.verificationStatus === 'under_review' || m.verificationStatus === 'unverified').length;

  const monthlyOrderTrend = [
    { month: 'تیر ۱۴۰۵', gmv: 1_950_000_000, commission: 292_500_000 },
    { month: 'مرداد ۱۴۰۵', gmv: 2_480_000_000, commission: 372_000_000 },
    { month: 'شهریور ۱۴۰۵', gmv: 3_120_000_000, commission: 468_000_000 },
    { month: 'مهر ۱۴۰۵', gmv: 3_850_000_000, commission: 577_500_000 },
    { month: 'آبان ۱۴۰۵', gmv: 4_650_000_000, commission: 697_500_000 },
    { month: 'آذر ۱۴۰۵', gmv: totalOrdersGmv, commission: totalCommission },
  ];

  const categoryPerformance = (() => {
    const map: Record<string, number> = {};
    media.forEach((m) => {
      const label = CATEGORY_LABELS[m.category] || m.category;
      const short = label.replace('تبلیغات ', '').slice(0, 22);
      map[short] = (map[short] || 0) + m.basePrice;
    });
    return Object.entries(map)
      .slice(0, 6)
      .map(([category, revenue]) => ({ category, revenue }));
  })();

  const kpiCards = [
    {
      label: 'مجموع فرصت‌های تبلیغاتی ایران',
      value: media.length,
      isCurrency: false,
      delta: `${formatNumberFa(media.filter((m) => m.verificationStatus === 'verified').length)} تأییدشده`,
      icon: Layers,
      color: '#F26B4F',
      spark: [7, 8, 9, 10, 11, media.length],
    },
    {
      label: 'در انتظار احراز و تأیید',
      value: pendingVerifications,
      isCurrency: false,
      delta: 'ارائه‌دهنده و رسانه',
      icon: ShieldCheck,
      color: '#FF963F',
      spark: [4, 3, 5, 3, pendingVerifications],
    },
    {
      label: 'کمپین‌های فعال شبکه',
      value: campaigns.filter((c) => c.status === 'در حال اجرا' || c.status === 'برنامه‌ریزی‌شده').length,
      isCurrency: false,
      delta: `از کل ${formatNumberFa(campaigns.length)} کمپین`,
      icon: Megaphone,
      color: '#242B36',
      spark: [2, 3, 2, 4, campaigns.length],
    },
    {
      label: 'حجم کل معاملات (GMV)',
      value: totalOrdersGmv,
      isCurrency: true,
      delta: `${formatNumberFa(nonCancelledOrders.length)} سفارش فعال`,
      icon: DollarSign,
      color: '#1F6B48',
      spark: [210, 260, 295, 340, Math.round(irrToToman(totalOrdersGmv) / 1_000_000)],
    },
    {
      label: 'درآمد کمیسیون ALOVATION',
      value: totalCommission,
      isCurrency: true,
      delta: 'محاسبه روی واحد پایه ریال',
      icon: TrendingUp,
      color: '#F26B4F',
      spark: [21, 26, 29, 34, Math.round(irrToToman(totalCommission) / 1_000_000)],
    },
    {
      label: 'قراردادهای فعال',
      value: contracts.filter((c) => c.status === 'Active').length,
      isCurrency: false,
      delta: `از کل ${formatNumberFa(contracts.length)} قرارداد`,
      icon: Building2,
      color: '#9A6B0E',
      spark: [1, 2, 2, 3, contracts.filter((c) => c.status === 'Active').length],
    },
  ];

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-[#E8E2DA] bg-[#242B36] p-6 text-white sm:p-8">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold text-[#F4CB69]">
              مرکز کنترل ارشد پلتفرم · {currentUser.organization} ({marketConfig.phaseLabel})
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
              نظارت جامع بر بازار هوانوردی ایران، تسویه‌ها و اعتبارسنجی‌ها
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#C9CDD4]">
              تأیید رسانه‌ها و ارائه‌دهندگان، مدیریت قوانین کمیسیون و مالیات ارزش افزوده، پایش حواله‌های بانکی و کنترل کیفیت اجرا در شبکه داخلی کشور.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/app/admin')}
                className="brand-gradient inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-bold text-white"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>صف تأییدات و تنظیمات بازار</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/app/finance')}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/15"
              >
                <DollarSign className="h-4 w-4 text-[#F4CB69]" />
                <span>کمیسیون، تسویه و فاکتورها</span>
              </button>
              <button
                type="button"
                onClick={() => setGlobalSearchOpen(true)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/20 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
              >
                <Search className="h-3.5 w-3.5 text-[#FF963F]" />
                <span>جست‌وجوی سراسری</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/15 bg-white/5 p-4">
              <svg viewBox="0 0 420 165" className="h-36 w-full" fill="none" aria-hidden="true">
                <path d="M 155 58 Q 255 25 350 48" stroke="#F26B4F" strokeWidth="2" strokeDasharray="5 4" />
                <path d="M 155 58 Q 185 110 235 122" stroke="#FF963F" strokeWidth="1.6" strokeDasharray="3 4" />
                <path d="M 75 42 Q 160 85 265 135" stroke="#F4CB69" strokeWidth="1.3" opacity="0.85" />
                <circle cx="75" cy="42" r="4" fill="#F4CB69" />
                <circle cx="155" cy="58" r="5.5" fill="#F26B4F" />
                <circle cx="350" cy="48" r="4.5" fill="#FF963F" />
                <circle cx="205" cy="88" r="4" fill="#F4CB69" />
                <circle cx="235" cy="122" r="4" fill="#FF963F" />
                <circle cx="265" cy="138" r="4" fill="#F26B4F" />
                <text x="64" y="30" fill="#C9CDD4" fontSize="10" fontFamily="Vazirmatn">TBZ</text>
                <text x="135" y="46" fill="#FFFFFF" fontSize="11" fontWeight="bold" fontFamily="Vazirmatn">THR · IKA</text>
                <text x="338" y="36" fill="#C9CDD4" fontSize="10" fontFamily="Vazirmatn">MHD</text>
                <text x="195" y="78" fill="#C9CDD4" fontSize="10" fontFamily="Vazirmatn">IFN</text>
                <text x="225" y="112" fill="#C9CDD4" fontSize="10" fontFamily="Vazirmatn">SYZ</text>
                <text x="255" y="155" fill="#F4CB69" fontSize="10" fontFamily="Vazirmatn">KIH</text>
              </svg>
              <div className="flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px] text-[#C9CDD4]">
                <span>هاب‌های پروازی و فرودگاهی ایران</span>
                <span className="font-bold text-[#F4CB69]">تهران · مشهد · اصفهان · شیراز · کیش · تبریز</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="flex items-center justify-between gap-4 rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#727780]">
                  <Icon className="h-4 w-4 shrink-0" style={{ color: kpi.color }} />
                  <span className="truncate">{kpi.label}</span>
                </div>
                <p className="mt-2.5 text-lg font-extrabold text-[#242B36] sm:text-xl">
                  <AnimatedCounter value={kpi.value} isCurrency={kpi.isCurrency} />
                </p>
                <p className="mt-1.5 text-xs font-medium text-[#727780]">{kpi.delta}</p>
              </div>
              <Sparkline data={kpi.spark} color={kpi.color} />
            </div>
          );
        })}
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-[#242B36]">روند GMV و درآمد کمیسیون (۶ ماه جلالی)</h3>
              <p className="mt-0.5 text-xs text-[#727780]">ارزش ناخالص معاملات نمایشی به تومان</p>
            </div>
            <Link to="/app/reports" className="text-xs font-bold text-[#F26B4F] hover:underline">
              گزارش کامل
            </Link>
          </div>
          <div className="h-64 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyOrderTrend}>
                <defs>
                  <linearGradient id="warmGmvGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F26B4F" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#F26B4F" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E2DA" />
                <XAxis dataKey="month" stroke="#727780" fontSize={11} />
                <YAxis stroke="#727780" fontSize={10} tickFormatter={(v) => formatCompactTomanNumber(Number(v))} />
                <Tooltip
                  contentStyle={CHART_TOOLTIP_STYLE}
                  formatter={(v) => [formatCurrency(Number(v ?? 0), 'IRR', marketConfig), 'ارزش ناخالص']}
                />
                <Area type="monotone" dataKey="gmv" stroke="#F26B4F" strokeWidth={2.4} fill="url(#warmGmvGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 lg:col-span-5">
          <h3 className="text-sm font-extrabold text-[#242B36]">توزیع ظرفیت رسانه‌ها بر اساس نوع</h3>
          <div className="mt-3 h-48 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={mediaByType} dataKey="value" nameKey="name" innerRadius={42} outerRadius={74} paddingAngle={3}>
                  {mediaByType.map((_, idx) => (
                    <Cell key={idx} fill={WARM_CHART_COLORS[idx % WARM_CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
            {mediaByType.slice(0, 6).map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between gap-2 truncate">
                <span className="truncate text-[#727780]">{item.name}</span>
                <span
                  className="font-bold"
                  style={{ color: WARM_CHART_COLORS[idx % WARM_CHART_COLORS.length] }}
                >
                  {formatNumberFa(item.value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 lg:col-span-7">
          <h3 className="text-sm font-extrabold text-[#242B36]">ظرفیت تعرفه پایه بر اساس دسته‌بندی (تومان)</h3>
          <div className="mt-3 h-64 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryPerformance} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E2DA" />
                <XAxis type="number" stroke="#727780" fontSize={10} tickFormatter={(v) => formatCompactTomanNumber(Number(v))} />
                <YAxis type="category" dataKey="category" stroke="#242B36" fontSize={10} width={115} />
                <Tooltip
                  contentStyle={CHART_TOOLTIP_STYLE}
                  formatter={(v) => [formatCurrency(Number(v ?? 0), 'IRR', marketConfig), 'تعرفه پایه']}
                />
                <Bar dataKey="revenue" fill="#FF963F" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#242B36]">فعالیت‌های اخیر شبکه ایران</h3>
            <span className="text-xs font-semibold text-[#727780]">{formatNumberFa(activities.length)} رویداد</span>
          </div>
          <div className="max-h-64 space-y-3 overflow-y-auto pl-1">
            {activities.slice(0, 8).map((act) => (
              <div key={act.id} className="border-b border-[#E8E2DA] pb-3 last:border-b-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#242B36]">{act.title}</p>
                  <span className="shrink-0 text-[11px] text-[#727780]">
                    {formatJalaliDateTime(act.timestamp, marketConfig)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#727780]">{act.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
