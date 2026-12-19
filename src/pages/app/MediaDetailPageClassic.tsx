import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Star,
  MapPin,
  Users,
  Calendar,
  FileText,
  MessageSquare,
  ArrowLeftRight,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MediaVisual } from '../../components/common/MediaVisual';
import { StatusLabel, getVerificationTone } from '../../components/common/StatusLabel';
import { ClosingCtaBanner } from '../../components/public/ClosingCtaBanner';
import {
  CATEGORY_LABELS,
  COOPERATION_LABELS,
  VERIFICATION_LABELS,
  formatCompactNumber,
  formatCurrency,
  formatNumberFa,
  irrToToman,
  tomanToIrr,
} from '../../utils/formatters';

export interface MediaDetailPageProps {
  isPublic?: boolean;
}

export const MediaDetailPageClassic: React.FC<MediaDetailPageProps> = ({ isPublic = false }) => {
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
  const [bookingModal, setBookingModal] = useState(false);
  const [rfqModal, setRfqModal] = useState(false);
  const [msgModal, setMsgModal] = useState(false);

  const [bookingCampaignName, setBookingCampaignName] = useState('');
  const [bookingNotes, setBookingNotes] = useState('');
  const [rfqBudgetToman, setRfqBudgetToman] = useState(item ? irrToToman(item.basePrice) : 50_000_000);
  const [rfqDesc, setRfqDesc] = useState('');
  const [msgBody, setMsgBody] = useState('');

  const backPath = isPublic ? '/marketplace' : '/app/marketplace';

  if (!item) {
    return (
      <div className={isPublic ? 'bg-[#FAF7F2] px-4 py-16 sm:px-6 lg:px-8' : ''}>
        <div className="mx-auto max-w-2xl rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-10 text-center">
          <p className="text-base font-extrabold text-[#242B36]">رسانه مورد نظر یافت نشد</p>
          <Link
            to={backPath}
            className="brand-gradient mt-4 inline-block rounded-xl px-5 py-2.5 text-xs font-bold text-white"
          >
            بازگشت به بازار رسانه‌ها
          </Link>
        </div>
      </div>
    );
  }

  const vTone = getVerificationTone(item.verificationStatus);
  const isCompared = compareIds.includes(item.id);
  const selectedSlotLabel = item.availabilityCalendar.find((s) => s.month === selectedSlot)?.label;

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

  const detailContent = (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={backPath}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#727780] transition-colors hover:text-[#242B36]"
        >
          <ArrowRight className="h-4 w-4" />
          <span>بازگشت به بازار رسانه‌ها</span>
        </Link>
        {!isPublic ? (
          <div className="flex items-center gap-2">
            {item.isSampleData && (
              <span className="rounded-lg bg-[#FBE8D5] px-2.5 py-1 text-[11px] font-bold text-[#B45309]">
                رکورد نمایشی بازار ایران
              </span>
            )}
            <button
              type="button"
              onClick={() => toggleCompare(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold ${
                isCompared
                  ? 'border-[#1F6B48] bg-[#DFEAE2] text-[#1F6B48]'
                  : 'border-[#E8E2DA] bg-[#FFFFFF] text-[#727780] hover:text-[#242B36]'
              }`}
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              <span>{isCompared ? 'در لیست مقایسه' : 'افزودن به مقایسه'}</span>
            </button>
            {compareIds.length > 0 && (
              <Link
                to="/app/compare"
                className="rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-3.5 py-2 text-xs font-bold text-[#F26B4F] hover:underline"
              >
                مشاهده مقایسه ({formatNumberFa(compareIds.length)})
              </Link>
            )}
          </div>
        ) : (
          <Link
            to="/contact"
            className="text-xs font-bold text-[#E2622B] transition-colors hover:text-[#B94D1E]"
          >
            نیاز به مشاوره اختصاصی دارید؟
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="overflow-hidden rounded-3xl border border-[#E8E2DA] bg-[#FFFFFF] shadow-xs lg:col-span-7">
          <MediaVisual media={item} className="h-72 w-full sm:h-80" />
          <div className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#727780]">
              <span className="font-semibold">
                {CATEGORY_LABELS[item.category]} · {COOPERATION_LABELS[item.cooperationType]}
              </span>
              <StatusLabel
                label={VERIFICATION_LABELS[item.verificationStatus]}
                tone={vTone.tone}
                icon={vTone.icon}
              />
            </div>
            <h1 className="mt-2 text-2xl font-extrabold text-[#242B36]">{item.name}</h1>
            <p className="mt-1 text-sm font-bold text-[#F26B4F]">{item.persianTitle}</p>
            <p className="mt-4 text-sm leading-relaxed text-[#727780]">{item.description}</p>

            <div className="mt-6 flex flex-wrap items-center gap-6 border-t border-[#E8E2DA] pt-4 text-xs text-[#727780]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#F26B4F]" />
                {item.airportName ? `${item.airportName} (${item.city})` : `${item.province}، ${item.city}`}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 text-[#1F6B48]" />
                <span className="font-extrabold text-[#242B36]">
                  {formatCompactNumber(item.monthlyAudience)}
                </span>{' '}
                مخاطب ماهانه
              </span>
              <span className="inline-flex items-center gap-1.5 font-bold text-[#9A6B0E]">
                <Star className="h-4 w-4 fill-[#F4CB69] text-[#F4CB69]" />
                {formatNumberFa(item.rating)} ({formatNumberFa(item.reviewCount)} ارزیابی)
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-3xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 shadow-xs lg:col-span-5">
          <div>
            <p className="text-xs font-bold text-[#F26B4F]">تعرفه و شرایط رزرو ظرفیت (تومان)</p>
            <div className="mt-3 flex items-baseline justify-between border-b border-[#E8E2DA] pb-4">
              <div>
                <p className="text-2xl font-extrabold text-[#242B36]">
                  {formatCurrency(item.basePrice, item.currency, marketConfig)}
                </p>
                <p className="mt-0.5 text-xs text-[#727780]">تعرفه پایه ({item.pricingUnit})</p>
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-[#B45309]">
                  {formatCurrency(item.seasonalPrice, item.currency, marketConfig)}
                </p>
                <p className="text-[11px] text-[#727780]">تعرفه فصل اوج</p>
              </div>
            </div>

            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-[#727780]">هزینه تولید / آماده‌سازی</dt>
                <dd className="font-bold text-[#242B36]">
                  {formatCurrency(item.productionFee, item.currency, marketConfig)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#727780]">شرایط تخفیف</dt>
                <dd className="font-semibold text-[#1F6B48]">{item.discountTerms}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#727780]">بازه زمانی در دسترس</dt>
                <dd className="font-semibold text-[#242B36]">{item.availableWindow}</dd>
              </div>
            </dl>

            <div className="mt-6 border-t border-[#E8E2DA] pt-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#242B36]">
                  <Calendar className="h-4 w-4 text-[#F26B4F]" />
                  تقویم ظرفیت شمسی
                </span>
                <span className="text-[11px] text-[#727780]">یک ماه را انتخاب کنید</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {item.availabilityCalendar.map((slot) => {
                  const disabled = slot.availableUnits <= 0;
                  const active = selectedSlot === slot.month;
                  return (
                    <button
                      key={slot.month}
                      type="button"
                      disabled={disabled}
                      onClick={() => setSelectedSlot(slot.month)}
                      className={`rounded-xl border p-2.5 text-right text-xs transition-all ${
                        disabled
                          ? 'cursor-not-allowed border-[#E8E2DA] bg-[#F0EAE2]/60 opacity-60'
                          : active
                          ? 'border-[#F26B4F] bg-[#F8DED5]/65 shadow-xs'
                          : 'border-[#E8E2DA] bg-[#F7F4EE] hover:border-[#F26B4F]/40'
                      }`}
                    >
                      <p className="font-bold text-[#242B36]">{slot.label}</p>
                      <p
                        className={`mt-0.5 text-[11px] font-bold ${
                          disabled
                            ? 'text-[#C23B32]'
                            : slot.status === 'limited'
                            ? 'text-[#B45309]'
                            : 'text-[#1F6B48]'
                        }`}
                      >
                        {disabled
                          ? 'تکمیل ظرفیت'
                          : `${formatNumberFa(slot.availableUnits)} از ${formatNumberFa(slot.totalCapacity)} آزاد`}
                      </p>
                      {(slot.heldUnits > 0 || slot.bookedUnits > 0) && (
                        <p className="mt-0.5 text-[10px] text-[#727780]">
                          {slot.heldUnits > 0 ? `${formatNumberFa(slot.heldUnits)} رزرو موقت` : ''}
                          {slot.heldUnits > 0 && slot.bookedUnits > 0 ? ' · ' : ''}
                          {slot.bookedUnits > 0 ? `${formatNumberFa(slot.bookedUnits)} قطعی` : ''}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {isPublic ? (
            <div className="mt-6 space-y-3 border-t border-[#E8E2DA] pt-5">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <Link
                  to="/register?role=advertiser"
                  className="brand-gradient rounded-xl px-4 py-3 text-center text-xs font-bold text-white shadow-xs transition-opacity hover:opacity-95"
                >
                  ثبت‌نام و رزرو این رسانه
                </Link>
                <Link
                  to="/login?role=advertiser"
                  className="rounded-xl border border-[#FF963F]/50 bg-[#FBE8D5]/70 px-4 py-3 text-center text-xs font-bold text-[#B45309] transition-colors hover:bg-[#FBE8D5]"
                >
                  ورود برای درخواست پیش‌فاکتور
                </Link>
              </div>
              <p className="text-center text-[11px] leading-relaxed text-[#727780]">
                برای ثبت سفارش، مذاکره مستقیم با ارائه‌دهنده و مشاهده تقویم لحظه‌ای وارد حساب تبلیغ‌دهنده شوید.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-2.5 border-t border-[#E8E2DA] pt-5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setBookingModal(true)}
                className="brand-gradient rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-xs"
              >
                تأیید ظرفیت و ثبت سفارش
              </button>
              <button
                type="button"
                onClick={() => setRfqModal(true)}
                className="rounded-xl border border-[#FF963F]/50 bg-[#FBE8D5]/70 px-4 py-2.5 text-xs font-bold text-[#B45309] hover:bg-[#FBE8D5]"
              >
                درخواست پیش‌فاکتور (RFQ)
              </button>
              <button
                type="button"
                onClick={() => setMsgModal(true)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-4 py-2 text-xs font-semibold text-[#242B36] hover:bg-[#F0EAE2]"
              >
                <MessageSquare className="h-3.5 w-3.5 text-[#F26B4F]" />
                <span>مذاکره مستقیم</span>
              </button>
              <button
                type="button"
                onClick={() => toggleCompare(item.id)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-4 py-2 text-xs font-semibold text-[#242B36] hover:bg-[#F0EAE2]"
              >
                <ArrowLeftRight className="h-3.5 w-3.5 text-[#1F6B48]" />
                <span>{isCompared ? 'حذف از مقایسه' : 'مقایسه رسانه'}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6">
          <h2 className="text-base font-extrabold text-[#242B36]">پروفایل مخاطبان رسانه</h2>
          <dl className="mt-4 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
            <div className="border-b border-[#E8E2DA] pb-3">
              <dt className="text-[#727780]">تعداد مخاطب ماهانه</dt>
              <dd className="mt-1 text-sm font-extrabold text-[#242B36]">
                {formatNumberFa(item.monthlyAudience)} نفر
              </dd>
            </div>
            <div className="border-b border-[#E8E2DA] pb-3">
              <dt className="text-[#727780]">نوع مخاطب</dt>
              <dd className="mt-1 font-bold text-[#242B36]">{item.audienceType}</dd>
            </div>
            <div className="border-b border-[#E8E2DA] pb-3">
              <dt className="text-[#727780]">گروه سنی</dt>
              <dd className="mt-1 text-[#242B36]">{item.ageRange}</dd>
            </div>
            <div className="border-b border-[#E8E2DA] pb-3">
              <dt className="text-[#727780]">توزیع جنسیتی</dt>
              <dd className="mt-1 text-[#242B36]">{item.genderSplit || 'ثبت‌نشده'}</dd>
            </div>
            <div className="border-b border-[#E8E2DA] pb-3">
              <dt className="text-[#727780]">محدوده جغرافیایی</dt>
              <dd className="mt-1 text-[#242B36]">{item.geography}</dd>
            </div>
            <div className="border-b border-[#E8E2DA] pb-3">
              <dt className="text-[#727780]">سطح مخاطب</dt>
              <dd className="mt-1 font-bold text-[#1F6B48]">{item.incomeLevel || 'عمومی و تجاری'}</dd>
            </div>
          </dl>
          <div className="mt-4">
            <p className="text-xs font-semibold text-[#727780]">صنایع و اصناف مناسب:</p>
            <p className="mt-1.5 text-xs font-semibold text-[#242B36]">
              {item.targetIndustries.join(' · ')}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6">
          <h2 className="text-base font-extrabold text-[#242B36]">مشخصات فنی جایگاه</h2>
          <dl className="mt-4 space-y-3 text-xs">
            <div className="flex justify-between gap-4 border-b border-[#E8E2DA] pb-2.5">
              <dt className="text-[#727780]">نوع جایگاه</dt>
              <dd className="font-bold text-[#242B36]">{item.placementType}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#E8E2DA] pb-2.5">
              <dt className="text-[#727780]">ابعاد استاندارد</dt>
              <dd className="font-semibold text-[#242B36]">{item.dimensions}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#E8E2DA] pb-2.5">
              <dt className="text-[#727780]">فرمت فایل مورد قبول</dt>
              <dd className="font-latin font-bold text-[#F26B4F]">{item.fileFormat}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#E8E2DA] pb-2.5">
              <dt className="text-[#727780]">مدت و تناوب نمایش</dt>
              <dd className="text-[#242B36]">{item.displayDuration}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#E8E2DA] pb-2.5">
              <dt className="text-[#727780]">بازدید ماهانه برآوردی</dt>
              <dd className="font-extrabold text-[#1F6B48]">
                {formatNumberFa(item.impressionsPerMonth)}
              </dd>
            </div>
            <div>
              <dt className="text-[#727780]">محدودیت‌ها و ضوابط</dt>
              <dd className="mt-1 leading-relaxed text-[#242B36]">{item.contentRestrictions}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6">
          <h2 className="text-base font-extrabold text-[#242B36]">اطلاعات ارائه‌دهنده رسانه</h2>
          <div className="mt-4 flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-extrabold text-[#242B36]">{provider?.persianName || item.providerName}</p>
              <p className="mt-0.5 text-xs font-bold text-[#F26B4F]">
                {provider ? `${provider.province} · ${provider.city}` : `${item.province} · ${item.city}`}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#727780]">
                {provider?.description || 'ارائه‌دهنده رسانه ثبت‌شده در شبکه ALOVATION ایران.'}
              </p>
            </div>
            {provider && (
              <div className="shrink-0 text-left">
                <p className="text-sm font-extrabold text-[#1F6B48]">
                  {formatNumberFa(provider.responseRate)}٪
                </p>
                <p className="text-[11px] text-[#727780]">نرخ پاسخ‌گویی</p>
              </div>
            )}
          </div>
          {provider?.documents?.length ? (
            <div className="mt-4 border-t border-[#E8E2DA] pt-3">
              <p className="text-xs font-semibold text-[#727780]">مدارک و مستندات ثبت‌شده:</p>
              <div className="mt-2 flex flex-wrap gap-3">
                {provider.documents.map((doc) => (
                  <span
                    key={doc.id}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#242B36]"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#F26B4F]" />
                    {doc.title}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6">
          <h2 className="text-base font-extrabold text-[#242B36]">شاخص‌های گزارش‌شده عملکرد</h2>
          {item.verifiedPerformance ? (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {item.verifiedPerformance.dwellTime && (
                <div className="rounded-xl bg-[#F7F4EE] p-4">
                  <p className="text-xs text-[#727780]">زمان توقف / مطالعه</p>
                  <p className="mt-1 text-sm font-extrabold text-[#242B36]">
                    {item.verifiedPerformance.dwellTime}
                  </p>
                </div>
              )}
              {item.verifiedPerformance.avgCtr && (
                <div className="rounded-xl bg-[#F7F4EE] p-4">
                  <p className="text-xs text-[#727780]">نرخ تعامل / کلیک</p>
                  <p className="mt-1 text-sm font-extrabold text-[#1F6B48]">
                    {item.verifiedPerformance.avgCtr}
                  </p>
                </div>
              )}
              {item.verifiedPerformance.completionRate && (
                <div className="rounded-xl bg-[#F7F4EE] p-4">
                  <p className="text-xs text-[#727780]">تحویل و آپتایم نمایش</p>
                  <p className="mt-1 text-sm font-extrabold text-[#F26B4F]">
                    {item.verifiedPerformance.completionRate}
                  </p>
                </div>
              )}
              {item.verifiedPerformance.reachGrowth && (
                <div className="rounded-xl bg-[#F7F4EE] p-4">
                  <p className="text-xs text-[#727780]">روند رشد مخاطب</p>
                  <p className="mt-1 text-sm font-extrabold text-[#B45309]">
                    {item.verifiedPerformance.reachGrowth}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-4 flex items-center gap-3 rounded-xl bg-[#FBE8D5]/60 p-4 text-xs text-[#242B36]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#B45309]" />
              <span>گزارش عملکرد اجرایی پس از تکمیل اولین کمپین در پنل قرار می‌گیرد.</span>
            </div>
          )}
        </div>
      </div>

      {/* Booking Modal */}
      {bookingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#242B36]/45 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8E2DA] pb-3">
              <h3 className="text-base font-extrabold text-[#242B36]">تأیید موقت ظرفیت و صدور پیش‌فاکتور</h3>
              <button type="button" onClick={() => setBookingModal(false)}>
                <X className="h-4 w-4 text-[#727780]" />
              </button>
            </div>
            <form onSubmit={handleBook} className="mt-4 space-y-4">
              <div className="rounded-xl bg-[#F7F4EE] p-3 text-xs text-[#727780]">
                مبلغ پایه سفارش:{' '}
                <strong className="text-[#1F6B48]">
                  {formatCurrency(item.basePrice, item.currency, marketConfig)}
                </strong>
                {selectedSlotLabel && (
                  <span>
                    {' '}
                    · دوره انتخابی: <strong className="text-[#242B36]">{selectedSlotLabel}</strong>
                  </span>
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">نام کمپین یا پروژه *</label>
                <input
                  type="text"
                  value={bookingCampaignName}
                  onChange={(e) => setBookingCampaignName(e.target.value)}
                  placeholder="مثال: کمپین نوروزی ۱۴۰۶ کیش"
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">یادداشت اجرایی</label>
                <textarea
                  rows={3}
                  value={bookingNotes}
                  onChange={(e) => setBookingNotes(e.target.value)}
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setBookingModal(false)}
                  className="rounded-xl border border-[#E8E2DA] px-4 py-2 text-xs font-semibold text-[#727780]"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="brand-gradient rounded-xl px-5 py-2 text-xs font-bold text-white"
                >
                  ثبت سفارش و پیش‌فاکتور
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RFQ Modal */}
      {rfqModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#242B36]/45 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8E2DA] pb-3">
              <h3 className="text-base font-extrabold text-[#242B36]">درخواست پیش‌فاکتور (RFQ)</h3>
              <button type="button" onClick={() => setRfqModal(false)}>
                <X className="h-4 w-4 text-[#727780]" />
              </button>
            </div>
            <form onSubmit={handleRfq} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">بودجه پیشنهادی (تومان)</label>
                <input
                  type="number"
                  step={500_000}
                  value={rfqBudgetToman}
                  onChange={(e) => setRfqBudgetToman(Number(e.target.value))}
                  className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">توضیحات درخواست *</label>
                <textarea
                  rows={3}
                  value={rfqDesc}
                  onChange={(e) => setRfqDesc(e.target.value)}
                  placeholder="مدت اکران، تخفیف مورد انتظار یا شرایط ویژه..."
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRfqModal(false)}
                  className="rounded-xl border border-[#E8E2DA] px-4 py-2 text-xs font-semibold text-[#727780]"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="brand-gradient rounded-xl px-5 py-2 text-xs font-bold text-white"
                >
                  ارسال درخواست پیش‌فاکتور
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Direct Message Modal */}
      {!isPublic && msgModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#242B36]/45 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8E2DA] pb-3">
              <h3 className="text-base font-extrabold text-[#242B36]">مذاکره با {item.providerName}</h3>
              <button type="button" onClick={() => setMsgModal(false)}>
                <X className="h-4 w-4 text-[#727780]" />
              </button>
            </div>
            <form onSubmit={handleSendMessage} className="mt-4 space-y-4">
              <textarea
                rows={4}
                value={msgBody}
                onChange={(e) => setMsgBody(e.target.value)}
                placeholder="متن پیام، شرایط تخفیف یا پرسش فنی خود را بنویسید..."
                className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setMsgModal(false)}
                  className="rounded-xl border border-[#E8E2DA] px-4 py-2 text-xs font-semibold text-[#727780]"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="brand-gradient rounded-xl px-5 py-2 text-xs font-bold text-white"
                >
                  ارسال پیام
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );

  if (isPublic) {
    return (
      <div className="bg-[#FAF7F2]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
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
