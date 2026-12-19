import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Plus,
  Megaphone,
  Trash2,
  X,
  CheckCircle2,
  Calendar,
  Layers,
  Sparkles,
  FileCheck2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EmptyState } from '../../components/common/EmptyState';
import { IRAN_PROVINCES_CITIES } from '../../config/marketConfig';
import {
  ADVERTISER_SEGMENTS,
  CAMPAIGN_STATUS_LIST,
  OBJECTIVE_LABELS,
  formatCurrency,
  formatJalaliDate,
  formatNumberFa,
  tomanToIrr,
} from '../../utils/formatters';
import { AdvertisingObjective, CampaignStatus } from '../../types';

const OBJECTIVES: { key: AdvertisingObjective; label: string; desc: string }[] = [
  { key: 'Brand Awareness', label: 'آگاهی از برند', desc: 'گسترش دیده‌شدن در نقاط تماس پرتردد هوانوردی ایران' },
  { key: 'Lead Generation', label: 'جذب سرنخ تجاری (B2B)', desc: 'جذب مشتریان سازمانی، ایرلاین‌ها و مدیران صنعتی' },
  { key: 'Product Launch', label: 'معرفی محصول یا خدمت جدید', desc: 'معرفی خدمات نوین گردشگری، مالی یا تجهیزات فرودگاهی' },
  { key: 'Sales', label: 'افزایش فروش و رزرو', desc: 'افزایش رزرو بلیت، هتل، تور و خدمات مسافرتی' },
  { key: 'Event Promotion', label: 'تبلیغ رویداد و نمایشگاه', desc: 'جذب مخاطب برای نمایشگاه‌ها و همایش‌های تخصصی کشور' },
  { key: 'Corporate Branding', label: 'جایگاه‌یابی سازمانی', desc: 'تثبیت جایگاه معتبر برند در سالن‌های CIP و مجلات پرواز' },
];

export const CampaignsPage: React.FC = () => {
  const {
    campaigns,
    media,
    currentUser,
    addCampaign,
    updateCampaignStatus,
    updateCampaignCreativeStatus,
    submitCampaignProof,
    verifyCampaignDelivery,
    deleteCampaign,
    createOrderFromBooking,
    requestConfirm,
    showToast,
    marketConfig,
  } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [statusFilter, setStatusFilter] = useState<'all' | CampaignStatus>('all');
  const [wizardOpen, setWizardOpen] = useState(searchParams.get('new') === '1');
  const [step, setStep] = useState(1);

  const [form, setForm] = useState({
    name: '',
    brandName: currentUser.organization,
    description: '',
    industry: ADVERTISER_SEGMENTS[0],
    productOrService: '',
    province: 'تهران',
    city: 'تهران',
    ageGroup: '۲۵ تا ۵۵ سال',
    audienceType: 'مسافران پروازی و مدیران کسب‌وکار',
    targetIndustry: 'گردشگری و خدمات پروازی',
    segment: 'B2B & B2C' as 'B2B' | 'B2C' | 'B2B & B2C',
    objective: 'Brand Awareness' as AdvertisingObjective,
    selectedMediaIds: ['med-1'] as string[],
    managementFeeToman: 12_000_000,
    productionFeeToman: 8_000_000,
    startDate: '2026-12-22',
    endDate: '2027-02-19',
    scheduleNote: 'شروع در دی‌ماه ۱۴۰۵ هم‌زمان با پیک سفرهای زمستانی',
    headline: '',
    destinationUrl: 'https://example.ir',
    mediaType: 'تصویر' as 'تصویر' | 'ویدئو' | 'بنر تعاملی' | 'رپورتاژ چاپی',
    assetFileName: 'campaign-creative-ir-1405.pdf',
    designNotes: '',
  });

  const provinceCities =
    IRAN_PROVINCES_CITIES.find((p) => p.province === form.province)?.cities || [form.city];

  const baseCampaigns = useMemo(() => {
    if (currentUser.role === 'advertiser' && currentUser.advertiserId) {
      return campaigns.filter((c) => c.advertiserId === currentUser.advertiserId);
    }
    return campaigns;
  }, [campaigns, currentUser]);

  const scopedCampaigns = useMemo(() => {
    if (statusFilter === 'all') return baseCampaigns;
    return baseCampaigns.filter((c) => c.status === statusFilter);
  }, [baseCampaigns, statusFilter]);

  const selectedMedia = media.filter((m) => form.selectedMediaIds.includes(m.id));
  const mediaSubtotalIrr = selectedMedia.reduce((acc, m) => acc + m.basePrice, 0);
  const commissionRate = marketConfig.pricingRules.defaultPlatformCommissionPercent;
  const commissionIrr = Math.round((mediaSubtotalIrr * commissionRate) / 100);
  const managementFeeIrr = tomanToIrr(form.managementFeeToman);
  const productionFeeIrr = tomanToIrr(form.productionFeeToman);
  const finalTotalIrr = mediaSubtotalIrr + managementFeeIrr + productionFeeIrr + commissionIrr;

  const toggleMediaSelection = (id: string) => {
    setForm((prev) => ({
      ...prev,
      selectedMediaIds: prev.selectedMediaIds.includes(id)
        ? prev.selectedMediaIds.filter((i) => i !== id)
        : [...prev.selectedMediaIds, id],
    }));
  };

  const closeWizard = () => {
    setWizardOpen(false);
    if (searchParams.get('new')) setSearchParams({});
  };

  const handleCreateCampaign = (asDraft: boolean) => {
    if (!form.name.trim()) {
      showToast('error', 'نام کمپین الزامی است');
      setStep(1);
      return;
    }
    if (form.selectedMediaIds.length === 0) {
      showToast('error', 'حداقل یک رسانه از بازارگاه انتخاب کنید');
      setStep(4);
      return;
    }

    const created = addCampaign({
      name: form.name,
      brandName: form.brandName || currentUser.organization,
      advertiserId: currentUser.advertiserId || 'adv-1',
      advertiserName: currentUser.organization,
      description: form.description || 'کمپین تبلیغاتی ثبت‌شده در پلتفرم ALOVATION ایران',
      industry: form.industry,
      productOrService: form.productOrService || form.brandName,
      objective: form.objective,
      targetAudience: {
        country: marketConfig.countryNameFa,
        province: form.province,
        city: form.city,
        ageGroup: form.ageGroup,
        audienceType: form.audienceType,
        targetIndustry: form.targetIndustry,
        segment: form.segment,
      },
      mediaAllocations: selectedMedia.map((m) => ({
        mediaId: m.id,
        mediaName: m.name,
        allocatedBudget: m.basePrice,
      })),
      currency: marketConfig.currency.baseCode,
      totalBudget: mediaSubtotalIrr,
      managementFee: managementFeeIrr,
      productionFee: productionFeeIrr,
      platformCommission: commissionIrr,
      finalTotal: finalTotalIrr,
      startDate: form.startDate,
      endDate: form.endDate,
      scheduleNote: form.scheduleNote,
      creativeAssets: {
        headline: form.headline || form.name,
        destinationUrl: form.destinationUrl,
        mediaType: form.mediaType,
        assetFileName: form.assetFileName,
        designNotes: form.designNotes,
        approvalStatus: asDraft ? 'در انتظار ارسال' : 'در حال بررسی',
      },
      status: asDraft ? 'پیش‌نویس' : 'در انتظار تأیید',
      progress: asDraft ? 10 : 20,
    });

    if (!asDraft) {
      selectedMedia.forEach((m) => {
        createOrderFromBooking({
          media: m,
          campaignId: created.id,
          campaignName: created.name,
          executionDate: form.startDate,
          endDate: form.endDate,
          notes: `ایجاد خودکار از ویزارد کمپین ${created.name}`,
          price: m.basePrice,
        });
      });
    }
    closeWizard();
    setStep(1);
  };

  const canReviewCreativeOrProof = currentUser.role === 'super_admin' || currentUser.role === 'manager';

  const stepTitles = [
    '۱. اطلاعات کمپین',
    '۲. استان و مخاطب هدف',
    '۳. هدف تبلیغاتی',
    '۴. انتخاب رسانه‌ها',
    '۵. بودجه تومانی',
    '۶. زمان‌بندی جلالی',
    '۷. فایل‌های تبلیغاتی',
    '۸. بررسی و ارسال',
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#242B36]">مدیریت کمپین‌های تبلیغاتی</h2>
          <p className="mt-1 text-xs text-[#727780]">
            طراحی کمپین چندرسانه‌ای در بازار ایران، بررسی فایل تبلیغاتی و تأیید گزارش اجرای کمپین
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setStep(1);
            setWizardOpen(true);
          }}
          className="brand-gradient inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-xs"
        >
          <Plus className="h-4 w-4" />
          <span>ایجاد کمپین جدید (۸ مرحله)</span>
        </button>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => setStatusFilter('all')}
          className={`whitespace-nowrap shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold ${
            statusFilter === 'all'
              ? 'bg-[#242B36] text-white'
              : 'border border-[#E8E2DA] bg-[#FFFFFF] text-[#727780]'
          }`}
        >
          همه ({formatNumberFa(baseCampaigns.length)})
        </button>
        {CAMPAIGN_STATUS_LIST.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`whitespace-nowrap shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold ${
              statusFilter === st
                ? 'bg-[#242B36] font-bold text-white'
                : 'border border-[#E8E2DA] bg-[#FFFFFF] text-[#727780]'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {scopedCampaigns.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="کمپینی در این وضعیت وجود ندارد"
          description="فیلتر وضعیت را تغییر دهید یا یک کمپین جدید با ویزارد ۸ مرحله‌ای ایجاد کنید."
          actionLabel="ایجاد کمپین جدید"
          onAction={() => setWizardOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {scopedCampaigns.map((cmp) => (
            <div
              key={cmp.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5 shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#727780]">
                      <span className="font-bold text-[#F26B4F]">{cmp.brandName}</span>
                      <span>·</span>
                      <span>{OBJECTIVE_LABELS[cmp.objective]}</span>
                    </div>
                    <h3 className="mt-1.5 text-base font-extrabold text-[#242B36]">{cmp.name}</h3>
                  </div>
                  <select
                    value={cmp.status}
                    onChange={(e) => updateCampaignStatus(cmp.id, e.target.value as CampaignStatus)}
                    className="rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-2.5 py-1.5 text-xs font-semibold text-[#242B36]"
                  >
                    {CAMPAIGN_STATUS_LIST.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <p className="mt-2 line-clamp-2 text-xs text-[#727780]">{cmp.description}</p>

                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#242B36]">
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5 text-[#F26B4F]" />
                    {cmp.mediaAllocations.map((m) => m.mediaName).join(' · ')}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl bg-[#F7F4EE] p-3.5 text-xs sm:grid-cols-2">
                  <div>
                    <div className="flex items-center gap-1.5 font-bold text-[#242B36]">
                      <Sparkles className="h-3.5 w-3.5 text-[#FF963F]" />
                      <span>وضعیت طرح تبلیغاتی</span>
                    </div>
                    <p className="mt-1 text-[11px] font-semibold text-[#727780]">
                      {cmp.creativeAssets.approvalStatus} ·{' '}
                      <span className="font-mono-tabular">{cmp.creativeAssets.assetFileName}</span>
                    </p>
                    {canReviewCreativeOrProof && cmp.creativeAssets.approvalStatus !== 'تأییدشده' && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateCampaignCreativeStatus(cmp.id, 'تأییدشده')}
                          className="rounded-lg bg-[#DFEAE2] px-2.5 py-1 text-[11px] font-bold text-[#1F6B48]"
                        >
                          تأیید طرح
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateCampaignCreativeStatus(cmp.id, 'نیازمند اصلاح', 'حاشیه امن چاپ اصلاح شود')
                          }
                          className="rounded-lg bg-[#FBE8D5] px-2.5 py-1 text-[11px] font-bold text-[#B45309]"
                        >
                          نیاز به اصلاح
                        </button>
                      </div>
                    )}
                    {cmp.creativeAssets.approvalStatus === 'نیازمند اصلاح' && (
                      <button
                        type="button"
                        onClick={() => updateCampaignCreativeStatus(cmp.id, 'در حال بررسی')}
                        className="mt-2 rounded-lg border border-[#E8E2DA] bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-bold text-[#F26B4F]"
                      >
                        ارسال نسخه اصلاح‌شده
                      </button>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 font-bold text-[#242B36]">
                      <FileCheck2 className="h-3.5 w-3.5 text-[#1F6B48]" />
                      <span>گزارش اجرای کمپین</span>
                    </div>
                    {cmp.deliveryProof ? (
                      <>
                        <p className="mt-1 text-[11px] text-[#727780]">
                          <span className="font-mono-tabular">{cmp.deliveryProof.fileName}</span> ·{' '}
                          <strong className={cmp.deliveryProof.verified ? 'text-[#1F6B48]' : 'text-[#B45309]'}>
                            {cmp.deliveryProof.verified ? 'تأیید نهایی' : 'در انتظار تأیید'}
                          </strong>
                        </p>
                        {canReviewCreativeOrProof && !cmp.deliveryProof.verified && (
                          <button
                            type="button"
                            onClick={() => verifyCampaignDelivery(cmp.id)}
                            className="mt-2 rounded-lg bg-[#1F6B48] px-2.5 py-1 text-[11px] font-bold text-white"
                          >
                            تأیید اکران و تکمیل کمپین
                          </button>
                        )}
                      </>
                    ) : (
                      <div className="mt-1">
                        <p className="text-[11px] text-[#727780]">هنوز گزارشی ثبت نشده است</p>
                        {cmp.status !== 'لغوشده' && cmp.status !== 'پیش‌نویس' && (
                          <button
                            type="button"
                            onClick={() =>
                              submitCampaignProof(cmp.id, `Report_1405_${cmp.id}.pdf`)
                            }
                            className="mt-1.5 rounded-lg border border-[#E8E2DA] bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-bold text-[#242B36] hover:bg-[#F0EAE2]"
                          >
                            ثبت گزارش اجرا
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-5 border-t border-[#E8E2DA] pt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[#727780]">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>
                      {formatJalaliDate(cmp.startDate, 'short', marketConfig)} تا{' '}
                      {formatJalaliDate(cmp.endDate, 'short', marketConfig)}
                    </span>
                  </span>
                  <span className="text-sm font-extrabold text-[#1F6B48]">
                    {formatCurrency(cmp.finalTotal, cmp.currency, marketConfig)}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-3">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F0EAE2]">
                    <div
                      className="brand-gradient h-full rounded-full"
                      style={{ width: `${cmp.progress}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-[#242B36]">{formatNumberFa(cmp.progress)}٪</span>
                  <button
                    type="button"
                    onClick={() =>
                      requestConfirm({
                        title: 'حذف کمپین',
                        description: `آیا از حذف کمپین «${cmp.name}» اطمینان دارید؟`,
                        confirmLabel: 'حذف کمپین',
                        danger: true,
                        onConfirm: () => deleteCampaign(cmp.id),
                      })
                    }
                    className="rounded-lg p-1 text-[#727780] hover:text-[#C23B32]"
                    aria-label="حذف کمپین"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {wizardOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#242B36]/45 p-4 backdrop-blur-sm">
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#E8E2DA] bg-[#FFFFFF] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8E2DA] px-6 py-4">
              <div>
                <h3 className="text-base font-extrabold text-[#242B36]">ویزارد طراحی کمپین تبلیغاتی ایران</h3>
                <p className="mt-0.5 text-xs text-[#727780]">{stepTitles[step - 1]}</p>
              </div>
              <button type="button" onClick={closeWizard}>
                <X className="h-5 w-5 text-[#727780]" />
              </button>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[#E8E2DA] bg-[#F7F4EE] px-6 py-3">
              {stepTitles.map((t, idx) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => idx + 1 <= step && setStep(idx + 1)}
                  className={`whitespace-nowrap rounded-xl px-3 py-1.5 text-[11px] font-semibold ${
                    step === idx + 1
                      ? 'bg-[#242B36] font-bold text-white'
                      : step > idx + 1
                      ? 'bg-[#DFEAE2] text-[#1F6B48]'
                      : 'text-[#727780]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {step === 1 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">نام کمپین *</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="مثال: کمپین نوروزی معرفی خدمات پروازی در فرودگاه مهرآباد"
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">نام برند</label>
                    <input
                      type="text"
                      value={form.brandName}
                      onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">حوزه فعالیت (صنف)</label>
                    <select
                      value={form.industry}
                      onChange={(e) => setForm({ ...form, industry: e.target.value })}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    >
                      {ADVERTISER_SEGMENTS.map((seg) => (
                        <option key={seg} value={seg}>
                          {seg}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">محصول یا خدمت محوری</label>
                    <input
                      type="text"
                      value={form.productOrService}
                      onChange={(e) => setForm({ ...form, productOrService: e.target.value })}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">توضیحات کمپین</label>
                    <textarea
                      rows={3}
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">استان هدف</label>
                    <select
                      value={form.province}
                      onChange={(e) => {
                        const nextP = e.target.value;
                        const firstC = IRAN_PROVINCES_CITIES.find((p) => p.province === nextP)?.cities[0] || nextP;
                        setForm({ ...form, province: nextP, city: firstC });
                      }}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    >
                      {IRAN_PROVINCES_CITIES.map((p) => (
                        <option key={p.province} value={p.province}>
                          {p.province}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">شهر هدف</label>
                    <select
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    >
                      {provinceCities.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">رده سنی</label>
                    <input
                      type="text"
                      value={form.ageGroup}
                      onChange={(e) => setForm({ ...form, ageGroup: e.target.value })}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">سگمنت B2B / B2C</label>
                    <select
                      value={form.segment}
                      onChange={(e) => setForm({ ...form, segment: e.target.value as 'B2B' | 'B2C' | 'B2B & B2C' })}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    >
                      <option value="B2B">B2B (سازمانی و صنعتی)</option>
                      <option value="B2C">B2C (مسافران و مصرف‌کنندگان)</option>
                      <option value="B2B & B2C">B2B & B2C (ترکیبی)</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">نوع مخاطب</label>
                    <input
                      type="text"
                      value={form.audienceType}
                      onChange={(e) => setForm({ ...form, audienceType: e.target.value })}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {OBJECTIVES.map((obj) => (
                    <button
                      key={obj.key}
                      type="button"
                      onClick={() => setForm({ ...form, objective: obj.key })}
                      className={`rounded-2xl border p-4 text-right transition-colors ${
                        form.objective === obj.key
                          ? 'border-[#F26B4F] bg-[#F8DED5]/55'
                          : 'border-[#E8E2DA] bg-[#F7F4EE]'
                      }`}
                    >
                      <p className="text-sm font-extrabold text-[#242B36]">{obj.label}</p>
                      <p className="mt-1 text-xs text-[#727780]">{obj.desc}</p>
                    </button>
                  ))}
                </div>
              )}

              {step === 4 && (
                <div className="space-y-3">
                  <p className="text-xs text-[#727780]">
                    می‌توانید چندین رسانه در شهرهای مختلف ایران را هم‌زمان انتخاب کنید:
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {media
                      .filter((m) => m.active)
                      .map((m) => {
                        const checked = form.selectedMediaIds.includes(m.id);
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => toggleMediaSelection(m.id)}
                            className={`flex items-center justify-between gap-2 rounded-xl border p-3 text-right transition-colors ${
                              checked
                                ? 'border-[#F26B4F] bg-[#F8DED5]/55'
                                : 'border-[#E8E2DA] bg-[#F7F4EE]'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="truncate text-xs font-extrabold text-[#242B36]">{m.name}</p>
                              <p className="text-[11px] text-[#727780]">
                                {m.city} · {m.pricingUnit}
                              </p>
                            </div>
                            <span className="shrink-0 text-xs font-extrabold text-[#1F6B48]">
                              {formatCurrency(m.basePrice, m.currency, marketConfig)}
                            </span>
                          </button>
                        );
                      })}
                  </div>
                </div>
              )}

              {step === 5 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#727780]">هزینه مدیریت کمپین (تومان)</label>
                      <input
                        type="number"
                        step={500_000}
                        value={form.managementFeeToman}
                        onChange={(e) => setForm({ ...form, managementFeeToman: Number(e.target.value) })}
                        className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#727780]">هزینه تولید محتوا (تومان)</label>
                      <input
                        type="number"
                        step={500_000}
                        value={form.productionFeeToman}
                        onChange={(e) => setForm({ ...form, productionFeeToman: Number(e.target.value) })}
                        className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                      />
                    </div>
                  </div>
                  <div className="space-y-2 rounded-2xl border border-[#E8E2DA] bg-[#F7F4EE] p-4 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#727780]">جمع بودجه رسانه‌های انتخابی ({formatNumberFa(selectedMedia.length)})</span>
                      <span className="font-bold text-[#242B36]">
                        {formatCurrency(mediaSubtotalIrr, 'IRR', marketConfig)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#727780]">کمیسیون پلتفرم ({formatNumberFa(commissionRate)}٪)</span>
                      <span className="font-bold text-[#B45309]">
                        {formatCurrency(commissionIrr, 'IRR', marketConfig)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[#E8E2DA] pt-2 text-sm font-extrabold">
                      <span className="text-[#242B36]">مبلغ نهایی کل کمپین</span>
                      <span className="text-[#1F6B48]">
                        {formatCurrency(finalTotalIrr, 'IRR', marketConfig)}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {step === 6 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">تاریخ شروع</label>
                    <input
                      type="date"
                      value={form.startDate}
                      onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                      className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                    <p className="mt-1 text-[11px] text-[#727780]">
                      معادل شمسی: {formatJalaliDate(form.startDate, 'long', marketConfig)}
                    </p>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">تاریخ پایان</label>
                    <input
                      type="date"
                      value={form.endDate}
                      onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                      className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                    <p className="mt-1 text-[11px] text-[#727780]">
                      معادل شمسی: {formatJalaliDate(form.endDate, 'long', marketConfig)}
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">توضیحات زمان‌بندی انتشار</label>
                    <textarea
                      rows={3}
                      value={form.scheduleNote}
                      onChange={(e) => setForm({ ...form, scheduleNote: e.target.value })}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                </div>
              )}

              {step === 7 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">نوع محتوای تبلیغاتی</label>
                    <select
                      value={form.mediaType}
                      onChange={(e) => setForm({ ...form, mediaType: e.target.value as typeof form.mediaType })}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    >
                      <option value="تصویر">تصویر / بیلبورد / لایت‌باکس</option>
                      <option value="ویدئو">ویدئو نمایشگرهای فرودگاهی</option>
                      <option value="بنر تعاملی">بنر وب‌سایت هوانوردی</option>
                      <option value="رپورتاژ چاپی">رپورتاژ چاپی / مجله داخل پرواز</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">نام فایل طراحی</label>
                    <input
                      type="text"
                      value={form.assetFileName}
                      onChange={(e) => setForm({ ...form, assetFileName: e.target.value })}
                      className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">تیتر تبلیغ</label>
                    <input
                      type="text"
                      value={form.headline}
                      onChange={(e) => setForm({ ...form, headline: e.target.value })}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">نشانی صفحه مقصد (URL)</label>
                    <input
                      type="url"
                      dir="ltr"
                      value={form.destinationUrl}
                      onChange={(e) => setForm({ ...form, destinationUrl: e.target.value })}
                      className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                </div>
              )}

              {step === 8 && (
                <div className="rounded-2xl border border-[#1F6B48]/25 bg-[#DFEAE2]/55 p-5 text-xs">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-[#1F6B48]">
                    <CheckCircle2 className="h-5 w-5" />
                    <span>خلاصه نهایی کمپین</span>
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-3">
                    <div>
                      <dt className="text-[#727780]">نام کمپین</dt>
                      <dd className="font-bold text-[#242B36]">{form.name || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-[#727780]">هدف</dt>
                      <dd className="text-[#242B36]">{OBJECTIVE_LABELS[form.objective]}</dd>
                    </div>
                    <div>
                      <dt className="text-[#727780]">تعداد رسانه‌های انتخابی</dt>
                      <dd className="font-bold text-[#F26B4F]">{formatNumberFa(selectedMedia.length)} رسانه</dd>
                    </div>
                    <div>
                      <dt className="text-[#727780]">مبلغ نهایی کل</dt>
                      <dd className="font-extrabold text-[#1F6B48]">
                        {formatCurrency(finalTotalIrr, 'IRR', marketConfig)}
                      </dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-[#727780]">بازه اجرا (شمسی)</dt>
                      <dd className="text-[#242B36]">
                        {formatJalaliDate(form.startDate, 'long', marketConfig)} تا{' '}
                        {formatJalaliDate(form.endDate, 'long', marketConfig)}
                      </dd>
                    </div>
                  </dl>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[#E8E2DA] bg-[#F7F4EE] px-6 py-4">
              <button
                type="button"
                onClick={() => handleCreateCampaign(true)}
                className="rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#727780] hover:text-[#242B36]"
              >
                ذخیره پیش‌نویس
              </button>
              <div className="flex items-center gap-2">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => setStep((s) => s - 1)}
                    className="rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-4 py-2 text-xs font-bold text-[#242B36]"
                  >
                    مرحله قبل
                  </button>
                )}
                {step < 8 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => s + 1)}
                    className="brand-gradient rounded-xl px-5 py-2 text-xs font-bold text-white"
                  >
                    مرحله بعد
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleCreateCampaign(false)}
                    className="rounded-xl bg-[#1F6B48] px-5 py-2 text-xs font-bold text-white"
                  >
                    ارسال کمپین و صدور پیش‌فاکتور
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
