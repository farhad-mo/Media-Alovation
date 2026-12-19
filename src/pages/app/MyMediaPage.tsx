import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Plus,
  Edit3,
  Trash2,
  Power,
  Eye,
  X,
  CheckCircle2,
  Save,
  Layers,
  Building2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusLabel, getVerificationTone } from '../../components/common/StatusLabel';
import { EmptyState } from '../../components/common/EmptyState';
import { IRAN_AIRPORTS, IRAN_PROVINCES_CITIES } from '../../config/marketConfig';
import {
  ALL_MEDIA_CATEGORIES,
  CATEGORY_LABELS,
  VERIFICATION_LABELS,
  formatCompactNumber,
  formatCurrency,
  formatJalaliDate,
  formatNumberFa,
  irrToToman,
  tomanToIrr,
  validateIranianPhone,
  validateIranianPostalCode,
} from '../../utils/formatters';
import { CooperationType, MediaCategory, MediaItem } from '../../types';
import { GENERATED_IMAGES } from '../../data/seedData';

const DRAFT_KEY = 'alovation_iran_media_wizard_draft_v2';

const DEFAULT_WIZARD_STATE = {
  name: '',
  persianTitle: '',
  category: 'Airport Digital Screens' as MediaCategory,
  province: 'تهران',
  city: 'تهران',
  airportName: 'فرودگاه بین‌المللی مهرآباد',
  providerName: '',
  description: '',
  monthlyAudience: 250000,
  ageRange: '۲۰ تا ۶۰ سال',
  geography: 'تهران و مسیرهای داخلی',
  audienceType: 'مسافران پروازهای داخلی و مدیران',
  targetIndustriesText: 'شرکت‌های هواپیمایی، بانک‌ها و مؤسسات مالی، هتل‌ها و مجموعه‌های اقامتی',
  placementType: 'نمایشگر دیجیتال سالن انتظار',
  dimensions: '۱۹۲۰ × ۱۰۸۰ پیکسل',
  fileFormat: 'MP4 / PNG',
  displayDuration: 'پخش روزانه در لوپ ۲ دقیقه‌ای',
  impressionsPerMonth: 900000,
  contentRestrictions: 'رعایت ضوابط تبلیغات محیطی و فرودگاهی کشور',
  basePriceToman: 120_000_000,
  pricingUnit: 'ماهانه' as MediaItem['pricingUnit'],
  seasonalPriceToman: 145_000_000,
  productionFeeToman: 8_000_000,
  discountTerms: '۱۰٪ تخفیف برای قرارداد سه‌ماهه',
  cooperationType: 'Direct Booking' as CooperationType,
  startDate: '2026-12-22',
  endDate: '2027-06-20',
  availableSlotsCount: 6,
  bookedSlotsCount: 2,
  bookableDays: 'تمام روزهای هفته',
  visualTheme: 'terminal' as MediaItem['visualTheme'],
  imageUrl: GENERATED_IMAGES.screens,
  catalogName: 'Media_Kit_1405.pdf',
  licenseName: 'Operating_License_IR.pdf',
  extraDocName: 'Audience_Summary_IR.pdf',
};

export const MyMediaPage: React.FC = () => {
  const {
    media,
    providers,
    currentUser,
    rfqs,
    addMedia,
    updateMedia,
    deleteMedia,
    updateProviderProfile,
    requestConfirm,
    showToast,
    marketConfig,
  } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [wizardOpen, setWizardOpen] = useState(searchParams.get('wizard') === '1');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const [orgModalOpen, setOrgModalOpen] = useState(false);

  const providerOrg = useMemo(
    () => (currentUser.providerId ? providers.find((p) => p.id === currentUser.providerId) : undefined),
    [providers, currentUser.providerId]
  );

  const [orgForm, setOrgForm] = useState({
    persianName: providerOrg?.persianName || currentUser.organization,
    province: providerOrg?.province || 'تهران',
    city: providerOrg?.city || 'تهران',
    addressLine: providerOrg?.address?.addressLine || '',
    postalCode: providerOrg?.address?.postalCode || '',
    website: providerOrg?.website || 'https://example.ir',
    phone: providerOrg?.phone || '021-44000000',
    description: providerOrg?.description || '',
  });

  const [form, setForm] = useState<typeof DEFAULT_WIZARD_STATE>(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) return { ...DEFAULT_WIZARD_STATE, ...JSON.parse(saved) };
    } catch {
      // ignore
    }
    return { ...DEFAULT_WIZARD_STATE, providerName: currentUser.organization };
  });

  const provinceCities =
    IRAN_PROVINCES_CITIES.find((p) => p.province === form.province)?.cities || [form.city];
  const orgProvinceCities =
    IRAN_PROVINCES_CITIES.find((p) => p.province === orgForm.province)?.cities || [orgForm.city];

  const scopedMedia = useMemo(() => {
    if (currentUser.role === 'provider') {
      return currentUser.providerId ? media.filter((m) => m.providerId === currentUser.providerId) : [];
    }
    return media;
  }, [media, currentUser]);

  const scopedRfqsCount = useMemo(() => {
    if (currentUser.role === 'provider' && currentUser.providerId) {
      return rfqs.filter((r) => r.providerId === currentUser.providerId).length;
    }
    return rfqs.length;
  }, [rfqs, currentUser]);

  const openNewWizard = () => {
    setEditingId(null);
    setStep(1);
    setForm((prev: typeof DEFAULT_WIZARD_STATE) => ({
      ...prev,
      providerName: prev.providerName || currentUser.organization,
    }));
    setWizardOpen(true);
  };

  const openEditWizard = (item: MediaItem) => {
    setEditingId(item.id);
    setStep(1);
    const firstSlot = item.availabilityCalendar[0];
    setForm({
      ...DEFAULT_WIZARD_STATE,
      name: item.name,
      persianTitle: item.persianTitle,
      category: item.category,
      province: item.province,
      city: item.city,
      airportName: item.airportName || '',
      providerName: item.providerName,
      description: item.description,
      monthlyAudience: item.monthlyAudience,
      ageRange: item.ageRange,
      geography: item.geography,
      audienceType: item.audienceType,
      targetIndustriesText: item.targetIndustries.join('، '),
      placementType: item.placementType,
      dimensions: item.dimensions,
      fileFormat: item.fileFormat,
      displayDuration: item.displayDuration,
      impressionsPerMonth: item.impressionsPerMonth,
      contentRestrictions: item.contentRestrictions,
      basePriceToman: irrToToman(item.basePrice),
      pricingUnit: item.pricingUnit,
      seasonalPriceToman: irrToToman(item.seasonalPrice),
      productionFeeToman: irrToToman(item.productionFee),
      discountTerms: item.discountTerms,
      cooperationType: item.cooperationType,
      availableSlotsCount: firstSlot?.availableUnits ?? 6,
      bookedSlotsCount: firstSlot?.bookedUnits ?? 0,
      visualTheme: item.visualTheme,
      imageUrl: item.imageUrl || '',
    });
    setWizardOpen(true);
  };

  const closeWizard = () => {
    setWizardOpen(false);
    if (searchParams.get('wizard')) setSearchParams({});
  };

  const saveDraft = () => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    showToast('info', 'پیش‌نویس فرم رسانه در مرورگر ذخیره شد');
  };

  const validateStep = (s: number): boolean => {
    if (s === 1 && (!form.name.trim() || !form.province.trim() || !form.city.trim())) {
      showToast('error', 'نام رسانه، استان و شهر الزامی هستند');
      return false;
    }
    if (s === 4 && form.basePriceToman <= 0) {
      showToast('error', 'تعرفه پایه به تومان باید بزرگ‌تر از صفر باشد');
      return false;
    }
    return true;
  };

  const handleSubmitWizard = () => {
    const avail = Math.max(0, Number(form.availableSlotsCount));
    const booked = Math.max(0, Number(form.bookedSlotsCount));
    const payload = {
      name: form.name,
      persianTitle: form.persianTitle || form.name,
      providerId: currentUser.providerId || 'prov-1',
      providerName: form.providerName || currentUser.organization,
      category: form.category,
      country: marketConfig.countryNameFa,
      province: form.province,
      city: form.city,
      airportName: form.airportName || undefined,
      description: form.description || 'ظرفیت تبلیغاتی ثبت‌شده در شبکه ALOVATION ایران',
      imageUrl: form.imageUrl || undefined,
      visualTheme: form.visualTheme,
      featured: false,
      active: true,
      verificationStatus: (editingId ? 'verified' : 'under_review') as MediaItem['verificationStatus'],
      rating: 4.7,
      reviewCount: 1,
      monthlyAudience: Number(form.monthlyAudience),
      audienceType: form.audienceType,
      ageRange: form.ageRange,
      geography: form.geography,
      targetIndustries: form.targetIndustriesText
        .split(/[،,]/)
        .map((s: string) => s.trim())
        .filter(Boolean),
      placementType: form.placementType,
      dimensions: form.dimensions,
      fileFormat: form.fileFormat,
      displayDuration: form.displayDuration,
      impressionsPerMonth: Number(form.impressionsPerMonth),
      contentRestrictions: form.contentRestrictions,
      currency: marketConfig.currency.baseCode,
      basePrice: tomanToIrr(form.basePriceToman),
      pricingUnit: form.pricingUnit,
      seasonalPrice: tomanToIrr(form.seasonalPriceToman),
      productionFee: tomanToIrr(form.productionFeeToman),
      discountTerms: form.discountTerms,
      availableWindow: `${formatJalaliDate(form.startDate, 'monthYear', marketConfig)} تا ${formatJalaliDate(form.endDate, 'monthYear', marketConfig)}`,
      cooperationType: form.cooperationType,
      availabilityCalendar: [
        {
          month: '1405-10',
          label: formatJalaliDate(form.startDate, 'monthYear', marketConfig),
          totalCapacity: avail + booked,
          availableUnits: avail,
          heldUnits: 0,
          bookedUnits: booked,
          status: (avail === 0 ? 'booked' : avail <= 2 ? 'limited' : 'available') as 'available' | 'limited' | 'booked',
        },
      ],
    };

    if (editingId) {
      updateMedia(editingId, payload);
    } else {
      addMedia(payload);
      localStorage.removeItem(DRAFT_KEY);
    }
    closeWizard();
  };

  const handleSaveOrgProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!providerOrg) return;
    if (!validateIranianPhone(orgForm.phone)) {
      showToast('error', 'شماره تماس معتبر ایران وارد کنید');
      return;
    }
    if (orgForm.postalCode.trim() && !validateIranianPostalCode(orgForm.postalCode)) {
      showToast('error', 'کد پستی باید ۱۰ رقم باشد');
      return;
    }
    updateProviderProfile(providerOrg.id, {
      persianName: orgForm.persianName,
      province: orgForm.province,
      city: orgForm.city,
      address: {
        country: marketConfig.countryNameFa,
        province: orgForm.province,
        city: orgForm.city,
        addressLine: orgForm.addressLine,
        postalCode: orgForm.postalCode,
      },
      website: orgForm.website,
      phone: orgForm.phone,
      description: orgForm.description,
      onboardingStep: Math.max(providerOrg.onboardingStep || 3, 7),
    });
    setOrgModalOpen(false);
  };

  const stepLabels = [
    '۱. اطلاعات پایه',
    '۲. مخاطبان',
    '۳. مشخصات جایگاه',
    '۴. تعرفه تومانی',
    '۵. زمان‌بندی و ظرفیت',
    '۶. تصاویر و مدارک',
    '۷. بررسی و ارسال',
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#242B36]">مدیریت رسانه‌ها و ظرفیت‌ها</h2>
          <p className="mt-1 text-xs text-[#727780]">
            ثبت ظرفیت تبلیغاتی جدید، مدیریت تعرفه‌های تومانی، تقویم شمسی و پروفایل سازمان ارائه‌دهنده
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {providerOrg && (
            <button
              type="button"
              onClick={() => {
                setOrgForm({
                  persianName: providerOrg.persianName,
                  province: providerOrg.province,
                  city: providerOrg.city,
                  addressLine: providerOrg.address?.addressLine || '',
                  postalCode: providerOrg.address?.postalCode || '',
                  website: providerOrg.website,
                  phone: providerOrg.phone,
                  description: providerOrg.description,
                });
                setOrgModalOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-4 py-2.5 text-xs font-bold text-[#242B36] hover:bg-[#F0EAE2]"
            >
              <Building2 className="h-4 w-4 text-[#FF963F]" />
              <span>پروفایل سازمانی</span>
            </button>
          )}
          <button
            type="button"
            onClick={openNewWizard}
            className="brand-gradient inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-xs"
          >
            <Plus className="h-4 w-4" />
            <span>ثبت رسانه جدید (۷ مرحله)</span>
          </button>
        </div>
      </div>

      {providerOrg && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FBE8D5] text-[#B45309]">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-[#242B36]">
                {providerOrg.persianName} ({providerOrg.province} · {providerOrg.city})
              </p>
              <p className="text-[11px] text-[#727780]">
                مرحله پذیرش: <strong className="text-[#242B36]">{formatNumberFa(providerOrg.onboardingStep || 5)} از ۵</strong> · وضعیت:{' '}
                <strong className="text-[#1F6B48]">{VERIFICATION_LABELS[providerOrg.verificationStatus]}</strong>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-2 w-32 overflow-hidden rounded-full bg-[#F0EAE2]">
              <div
                className="brand-gradient h-full rounded-full"
                style={{ width: `${Math.round(((providerOrg.onboardingStep || 5) / 5) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-4">
          <p className="text-xs font-semibold text-[#727780]">کل رسانه‌های سازمان</p>
          <p className="mt-1.5 text-2xl font-extrabold text-[#242B36]">
            {formatNumberFa(scopedMedia.length)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-4">
          <p className="text-xs font-semibold text-[#727780]">رسانه‌های فعال</p>
          <p className="mt-1.5 text-2xl font-extrabold text-[#1F6B48]">
            {formatNumberFa(scopedMedia.filter((m) => m.active).length)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-4">
          <p className="text-xs font-semibold text-[#727780]">در صف تأیید</p>
          <p className="mt-1.5 text-2xl font-extrabold text-[#B45309]">
            {formatNumberFa(scopedMedia.filter((m) => m.verificationStatus === 'under_review').length)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-4">
          <p className="text-xs font-semibold text-[#727780]">استعلام‌های مرتبط</p>
          <p className="mt-1.5 text-2xl font-extrabold text-[#F26B4F]">
            {formatNumberFa(scopedRfqsCount)}
          </p>
        </div>
      </div>

      {scopedMedia.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="هنوز رسانه‌ای ثبت نکرده‌اید"
          description="با ویزارد ۷ مرحله‌ای، اولین ظرفیت تبلیغاتی ایرلاین، فرودگاه یا رسانه خود را به تومان ثبت کنید."
          actionLabel="شروع ثبت رسانه"
          onAction={openNewWizard}
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] shadow-xs">
          <table className="w-full min-w-[860px] text-right text-xs">
            <thead>
              <tr className="border-b border-[#E8E2DA] bg-[#F7F4EE] text-[#727780]">
                <th className="p-4 font-bold">نام رسانه</th>
                <th className="p-4 font-bold">دسته‌بندی</th>
                <th className="p-4 font-bold">موقعیت (استان / شهر)</th>
                <th className="p-4 font-bold">ظرفیت آزاد / رزرو</th>
                <th className="p-4 font-bold">تعرفه پایه (تومان)</th>
                <th className="p-4 font-bold">تأییدیه</th>
                <th className="p-4 font-bold">وضعیت</th>
                <th className="p-4 font-bold">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E2DA]">
              {scopedMedia.map((item) => {
                const vTone = getVerificationTone(item.verificationStatus);
                const freeSlots = item.availabilityCalendar.reduce((s, a) => s + a.availableUnits, 0);
                const heldSlots = item.availabilityCalendar.reduce((s, a) => s + (a.heldUnits || 0), 0);
                return (
                  <tr key={item.id} className="hover:bg-[#F7F4EE]/60">
                    <td className="p-4">
                      <p className="font-extrabold text-[#242B36]">{item.name}</p>
                      <p className="mt-0.5 text-[11px] text-[#727780]">{item.persianTitle}</p>
                    </td>
                    <td className="p-4 text-[#727780]">{CATEGORY_LABELS[item.category]}</td>
                    <td className="p-4 text-[#727780]">
                      {item.province} · {item.city}
                    </td>
                    <td className="p-4 text-[#242B36]">
                      <span className="font-bold text-[#1F6B48]">{formatNumberFa(freeSlots)} آزاد</span>
                      {heldSlots > 0 && (
                        <span className="mr-1.5 text-[11px] text-[#B45309]">({formatNumberFa(heldSlots)} موقت)</span>
                      )}
                      <p className="text-[11px] text-[#727780]">
                        مخاطب: {formatCompactNumber(item.monthlyAudience)}
                      </p>
                    </td>
                    <td className="p-4 font-extrabold text-[#1F6B48]">
                      {formatCurrency(item.basePrice, item.currency, marketConfig)}
                    </td>
                    <td className="p-4">
                      <StatusLabel
                        label={VERIFICATION_LABELS[item.verificationStatus]}
                        tone={vTone.tone}
                        icon={vTone.icon}
                      />
                    </td>
                    <td className="p-4">
                      <StatusLabel
                        label={item.active ? 'فعال' : 'غیرفعال'}
                        tone={item.active ? 'success' : 'muted'}
                        icon={item.active ? 'check' : 'clock'}
                      />
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1.5">
                        <Link
                          to={`/app/marketplace/${item.id}`}
                          className="rounded-lg border border-[#E8E2DA] p-1.5 text-[#727780] hover:text-[#F26B4F]"
                          title="مشاهده جزئیات"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEditWizard(item)}
                          className="rounded-lg border border-[#E8E2DA] p-1.5 text-[#727780] hover:text-[#242B36]"
                          title="ویرایش"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateMedia(item.id, { active: !item.active })}
                          className="rounded-lg border border-[#E8E2DA] p-1.5 text-[#727780] hover:text-[#B45309]"
                          title={item.active ? 'غیرفعال‌کردن' : 'فعال‌کردن'}
                        >
                          <Power className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            requestConfirm({
                              title: 'حذف رسانه',
                              description: `آیا از حذف «${item.name}» از فهرست رسانه‌ها مطمئن هستید؟`,
                              confirmLabel: 'حذف رسانه',
                              danger: true,
                              onConfirm: () => deleteMedia(item.id),
                            })
                          }
                          className="rounded-lg border border-[#E8E2DA] p-1.5 text-[#727780] hover:text-[#C23B32]"
                          title="حذف"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Provider Organization Profile Modal */}
      {orgModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#242B36]/45 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8E2DA] pb-3">
              <h3 className="text-base font-extrabold text-[#242B36]">ویرایش پروفایل سازمانی ارائه‌دهنده</h3>
              <button type="button" onClick={() => setOrgModalOpen(false)}>
                <X className="h-4 w-4 text-[#727780]" />
              </button>
            </div>
            <form onSubmit={handleSaveOrgProfile} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">نام فارسی سازمان</label>
                <input
                  type="text"
                  value={orgForm.persianName}
                  onChange={(e) => setOrgForm({ ...orgForm, persianName: e.target.value })}
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#727780]">استان</label>
                  <select
                    value={orgForm.province}
                    onChange={(e) => {
                      const nextP = e.target.value;
                      const firstC = IRAN_PROVINCES_CITIES.find((p) => p.province === nextP)?.cities[0] || nextP;
                      setOrgForm({ ...orgForm, province: nextP, city: firstC });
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
                  <label className="mb-1 block text-xs font-semibold text-[#727780]">شهر</label>
                  <select
                    value={orgForm.city}
                    onChange={(e) => setOrgForm({ ...orgForm, city: e.target.value })}
                    className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                  >
                    {orgProvinceCities.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#727780]">تلفن تماس ایران</label>
                  <input
                    type="tel"
                    dir="ltr"
                    value={orgForm.phone}
                    onChange={(e) => setOrgForm({ ...orgForm, phone: e.target.value })}
                    className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#727780]">کد پستی ۱۰ رقمی</label>
                  <input
                    type="text"
                    dir="ltr"
                    maxLength={10}
                    value={orgForm.postalCode}
                    onChange={(e) => setOrgForm({ ...orgForm, postalCode: e.target.value })}
                    className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">نشانی کامل</label>
                <input
                  type="text"
                  value={orgForm.addressLine}
                  onChange={(e) => setOrgForm({ ...orgForm, addressLine: e.target.value })}
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">معرفی مجموعه</label>
                <textarea
                  rows={2}
                  value={orgForm.description}
                  onChange={(e) => setOrgForm({ ...orgForm, description: e.target.value })}
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOrgModalOpen(false)}
                  className="rounded-xl border border-[#E8E2DA] px-4 py-2 text-xs font-semibold text-[#727780]"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="brand-gradient rounded-xl px-5 py-2 text-xs font-bold text-white"
                >
                  ذخیره پروفایل
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7-Step Media Registration Wizard Modal */}
      {wizardOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#242B36]/45 p-4 backdrop-blur-sm">
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#E8E2DA] bg-[#FFFFFF] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8E2DA] px-6 py-4">
              <div>
                <h3 className="text-base font-extrabold text-[#242B36]">
                  {editingId ? 'ویرایش مشخصات رسانه' : 'ثبت رسانه جدید در بازارگاه ایران'}
                </h3>
                <p className="mt-0.5 text-xs text-[#727780]">{stepLabels[step - 1]}</p>
              </div>
              <button type="button" onClick={closeWizard} className="p-1.5 text-[#727780] hover:text-[#242B36]">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[#E8E2DA] bg-[#F7F4EE] px-6 py-3">
              {stepLabels.map((lbl, idx) => {
                const sNum = idx + 1;
                const active = step === sNum;
                const done = step > sNum;
                return (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => sNum < step && setStep(sNum)}
                    className={`whitespace-nowrap rounded-xl px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                      active
                        ? 'bg-[#242B36] font-bold text-white'
                        : done
                        ? 'bg-[#DFEAE2] text-[#1F6B48]'
                        : 'text-[#727780]'
                    }`}
                  >
                    {lbl}
                  </button>
                );
              })}
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {step === 1 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">نام رسانه *</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="مثال: نمونه رسانه نمایشگرهای فرودگاه شیراز"
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">عنوان تکمیلی</label>
                    <input
                      type="text"
                      value={form.persianTitle}
                      onChange={(e) => setForm({ ...form, persianTitle: e.target.value })}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">دسته‌بندی رسانه</label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value as MediaCategory })}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    >
                      {ALL_MEDIA_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {CATEGORY_LABELS[c]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">فرودگاه مرتبط (اختیاری)</label>
                    <select
                      value={form.airportName}
                      onChange={(e) => setForm({ ...form, airportName: e.target.value })}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    >
                      <option value="">غیرفرودگاهی / سراسری</option>
                      {IRAN_AIRPORTS.map((ap) => (
                        <option key={ap.code} value={ap.nameFa}>
                          {ap.nameFa} ({ap.city})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">استان *</label>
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
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">شهر *</label>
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
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">توضیحات رسانه</label>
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
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">تعداد مخاطبان ماهانه</label>
                    <input
                      type="number"
                      value={form.monthlyAudience}
                      onChange={(e) => setForm({ ...form, monthlyAudience: Number(e.target.value) })}
                      className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">رده سنی مخاطبان</label>
                    <input
                      type="text"
                      value={form.ageRange}
                      onChange={(e) => setForm({ ...form, ageRange: e.target.value })}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">پوشش جغرافیایی در ایران</label>
                    <input
                      type="text"
                      value={form.geography}
                      onChange={(e) => setForm({ ...form, geography: e.target.value })}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">نوع مخاطب</label>
                    <input
                      type="text"
                      value={form.audienceType}
                      onChange={(e) => setForm({ ...form, audienceType: e.target.value })}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">صنایع مرتبط (با کاما یا ویرگول جدا کنید)</label>
                    <input
                      type="text"
                      value={form.targetIndustriesText}
                      onChange={(e) => setForm({ ...form, targetIndustriesText: e.target.value })}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">نوع جایگاه تبلیغاتی</label>
                    <input
                      type="text"
                      value={form.placementType}
                      onChange={(e) => setForm({ ...form, placementType: e.target.value })}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">ابعاد</label>
                    <input
                      type="text"
                      value={form.dimensions}
                      onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">فرمت فایل</label>
                    <input
                      type="text"
                      value={form.fileFormat}
                      onChange={(e) => setForm({ ...form, fileFormat: e.target.value })}
                      className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">مدت نمایش</label>
                    <input
                      type="text"
                      value={form.displayDuration}
                      onChange={(e) => setForm({ ...form, displayDuration: e.target.value })}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">تعداد نمایش ماهانه</label>
                    <input
                      type="number"
                      value={form.impressionsPerMonth}
                      onChange={(e) => setForm({ ...form, impressionsPerMonth: Number(e.target.value) })}
                      className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">محدودیت‌های محتوا و ضوابط</label>
                    <textarea
                      rows={2}
                      value={form.contentRestrictions}
                      onChange={(e) => setForm({ ...form, contentRestrictions: e.target.value })}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">تعرفه پایه (تومان) *</label>
                    <input
                      type="number"
                      step={500_000}
                      value={form.basePriceToman}
                      onChange={(e) => setForm({ ...form, basePriceToman: Number(e.target.value) })}
                      className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                    <p className="mt-1 text-[11px] text-[#1F6B48]">
                      معادل {formatCurrency(tomanToIrr(form.basePriceToman), 'IRR', marketConfig)}
                    </p>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">واحد قیمت‌گذاری</label>
                    <select
                      value={form.pricingUnit}
                      onChange={(e) => setForm({ ...form, pricingUnit: e.target.value as MediaItem['pricingUnit'] })}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    >
                      <option value="ماهانه">ماهانه</option>
                      <option value="هفتگی">هفتگی</option>
                      <option value="شماره چاپ">شماره چاپ</option>
                      <option value="رویداد">رویداد</option>
                      <option value="کمپین">کمپین</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">تعرفه فصل اوج (تومان)</label>
                    <input
                      type="number"
                      step={500_000}
                      value={form.seasonalPriceToman}
                      onChange={(e) => setForm({ ...form, seasonalPriceToman: Number(e.target.value) })}
                      className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">هزینه خدمات تولید / نصب (تومان)</label>
                    <input
                      type="number"
                      step={500_000}
                      value={form.productionFeeToman}
                      onChange={(e) => setForm({ ...form, productionFeeToman: Number(e.target.value) })}
                      className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">تخفیف و شرایط ویژه</label>
                    <input
                      type="text"
                      value={form.discountTerms}
                      onChange={(e) => setForm({ ...form, discountTerms: e.target.value })}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">نوع همکاری</label>
                    <select
                      value={form.cooperationType}
                      onChange={(e) => setForm({ ...form, cooperationType: e.target.value as CooperationType })}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    >
                      <option value="Direct Booking">رزرو مستقیم</option>
                      <option value="RFQ Only">فقط استعلام پیش‌فاکتور</option>
                      <option value="Programmatic">برنامه‌ریزی دیجیتال</option>
                      <option value="Sponsorship">اسپانسرشیپ</option>
                    </select>
                  </div>
                </div>
              )}

              {step === 5 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">تاریخ شروع دسترسی</label>
                    <input
                      type="date"
                      value={form.startDate}
                      onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                      className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">تاریخ پایان دسترسی</label>
                    <input
                      type="date"
                      value={form.endDate}
                      onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                      className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">ظرفیت‌های موجود (اسلات آزاد)</label>
                    <input
                      type="number"
                      value={form.availableSlotsCount}
                      onChange={(e) => setForm({ ...form, availableSlotsCount: Number(e.target.value) })}
                      className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">ظرفیت‌های رزروشده</label>
                    <input
                      type="number"
                      value={form.bookedSlotsCount}
                      onChange={(e) => setForm({ ...form, bookedSlotsCount: Number(e.target.value) })}
                      className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-[#727780]">روزهای قابل رزرو</label>
                    <input
                      type="text"
                      value={form.bookableDays}
                      onChange={(e) => setForm({ ...form, bookableDays: e.target.value })}
                      className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                    />
                  </div>
                </div>
              )}

              {step === 6 && (
                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-[#727780]">انتخاب تصویر پیش‌فرض متناسب با رسانه</label>
                    <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                      {[
                        { label: 'ترمینال', url: GENERATED_IMAGES.screens, theme: 'terminal' as const },
                        { label: 'کابین', url: GENERATED_IMAGES.magazine, theme: 'cabin' as const },
                        { label: 'بیلبورد', url: GENERATED_IMAGES.billboard, theme: 'billboard' as const },
                        { label: 'نمایشگاه', url: GENERATED_IMAGES.expo, theme: 'expo' as const },
                        { label: 'سالن CIP', url: GENERATED_IMAGES.lounge, theme: 'lounge' as const },
                        { label: 'وکتور اختصاصی', url: '', theme: 'digital' as const },
                      ].map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => setForm({ ...form, imageUrl: opt.url, visualTheme: opt.theme })}
                          className={`rounded-xl border p-2.5 text-center text-[11px] font-bold ${
                            form.imageUrl === opt.url && form.visualTheme === opt.theme
                              ? 'border-[#F26B4F] bg-[#F8DED5] text-[#242B36]'
                              : 'border-[#E8E2DA] bg-[#F7F4EE] text-[#727780]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#727780]">کاتالوگ رسانه</label>
                      <input
                        type="text"
                        value={form.catalogName}
                        onChange={(e) => setForm({ ...form, catalogName: e.target.value })}
                        className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-xs text-[#242B36]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#727780]">مدارک مالکیت یا مجوز</label>
                      <input
                        type="text"
                        value={form.licenseName}
                        onChange={(e) => setForm({ ...form, licenseName: e.target.value })}
                        className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-xs text-[#242B36]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#727780]">اسناد تکمیلی</label>
                      <input
                        type="text"
                        value={form.extraDocName}
                        onChange={(e) => setForm({ ...form, extraDocName: e.target.value })}
                        className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-xs text-[#242B36]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 7 && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[#1F6B48]/25 bg-[#DFEAE2]/55 p-5">
                    <div className="flex items-center gap-2 text-sm font-extrabold text-[#1F6B48]">
                      <CheckCircle2 className="h-5 w-5" />
                      <span>خلاصه اطلاعات برای ارسال و تأیید</span>
                    </div>
                    <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <dt className="text-[#727780]">نام رسانه</dt>
                        <dd className="font-bold text-[#242B36]">{form.name}</dd>
                      </div>
                      <div>
                        <dt className="text-[#727780]">دسته‌بندی</dt>
                        <dd className="text-[#242B36]">{CATEGORY_LABELS[form.category]}</dd>
                      </div>
                      <div>
                        <dt className="text-[#727780]">موقعیت</dt>
                        <dd className="text-[#242B36]">{form.province} · {form.city}</dd>
                      </div>
                      <div>
                        <dt className="text-[#727780]">تعرفه پایه</dt>
                        <dd className="font-extrabold text-[#1F6B48]">
                          {formatCurrency(tomanToIrr(form.basePriceToman), 'IRR', marketConfig)} / {form.pricingUnit}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#727780]">ظرفیت قابل فروش</dt>
                        <dd className="text-[#242B36]">
                          {formatNumberFa(form.availableSlotsCount)} اسلات ({formatJalaliDate(form.startDate, 'short', marketConfig)} تا {formatJalaliDate(form.endDate, 'short', marketConfig)})
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#727780]">مدارک پیوست</dt>
                        <dd className="font-mono-tabular text-[#727780]">{form.catalogName} · {form.licenseName}</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E8E2DA] bg-[#F7F4EE] px-6 py-4">
              <button
                type="button"
                onClick={saveDraft}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-3 py-2 text-xs font-semibold text-[#727780] hover:text-[#242B36]"
              >
                <Save className="h-3.5 w-3.5" />
                <span>ذخیره پیش‌نویس</span>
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
                {step < 7 ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (validateStep(step)) setStep((s) => s + 1);
                    }}
                    className="brand-gradient rounded-xl px-5 py-2 text-xs font-bold text-white"
                  >
                    مرحله بعد
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmitWizard}
                    className="rounded-xl bg-[#1F6B48] px-5 py-2 text-xs font-bold text-white"
                  >
                    {editingId ? 'ذخیره تغییرات' : 'ثبت و ارسال برای تأیید'}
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
