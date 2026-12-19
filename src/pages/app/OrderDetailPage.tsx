import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  CreditCard,
  XCircle,
  UploadCloud,
  ShieldCheck,
  Landmark,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusLabel, getOrderStatusTone } from '../../components/common/StatusLabel';
import { PAYMENT_METHOD_DEFINITIONS } from '../../config/marketConfig';
import {
  ORDER_STATUS_LABELS,
  ORDER_WORKFLOW_SEQUENCE,
  PAYMENT_METHOD_LABELS,
  VALID_ORDER_TRANSITIONS,
  formatCurrency,
  formatJalaliDate,
  formatJalaliDateTime,
  formatNumberFa,
} from '../../utils/formatters';
import { OrderWorkflowStatus, PaymentMethodType } from '../../types';

export const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const {
    orders,
    currentUser,
    marketConfig,
    updateOrderStatus,
    submitOrderPaymentClaim,
    recordOrderPayment,
    submitOrderProof,
    verifyOrderCompletion,
    requestConfirm,
    showToast,
  } = useApp();
  const [noteInput, setNoteInput] = useState('');
  const [proofFile, setProofFile] = useState('گزارش_اکران_۱۴۰۵.pdf');
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('bank_transfer_sheba');
  const [trackingRef, setTrackingRef] = useState('');
  const [paymentNote, setPaymentNote] = useState('');

  const order = orders.find((o) => o.id === id);

  if (!order) {
    return (
      <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-8 text-center">
        <p className="text-sm font-extrabold text-[#242B36]">سفارش یافت نشد</p>
        <Link to="/app/orders" className="mt-3 inline-block text-xs font-bold text-[#F26B4F] hover:underline">
          بازگشت به لیست سفارش‌ها
        </Link>
      </div>
    );
  }

  const currentIdx = ORDER_WORKFLOW_SEQUENCE.indexOf(order.status);
  const validNextOptions = VALID_ORDER_TRANSITIONS[order.status] || [];
  const primaryNext = validNextOptions.find((s) => s !== 'Cancelled') || null;
  const canVerifyFinance = currentUser.role === 'super_admin' || currentUser.role === 'manager';
  const tone = getOrderStatusTone(order.status);

  const handlePaymentClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingRef.trim()) {
      showToast('error', 'شماره پیگیری یا شناسه پرداخت الزامی است');
      return;
    }
    submitOrderPaymentClaim(order.id, {
      paymentMethod,
      trackingRef: trackingRef.trim(),
      note: paymentNote.trim() || undefined,
    });
    setPaymentModalOpen(false);
    setTrackingRef('');
    setPaymentNote('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/app/orders"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#727780] hover:text-[#242B36]"
        >
          <ArrowRight className="h-4 w-4" />
          <span>بازگشت به فهرست سفارش‌ها</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          {order.paymentStatus !== 'پرداخت‌شده' && order.status !== 'Cancelled' && (
            <button
              type="button"
              onClick={() => setPaymentModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#1F6B48]/30 bg-[#DFEAE2] px-4 py-2 text-xs font-bold text-[#1F6B48]"
            >
              <Landmark className="h-3.5 w-3.5" />
              <span>ثبت اطلاعات حواله / چک پرداختی</span>
            </button>
          )}
          {order.paymentStatus !== 'پرداخت‌شده' && order.status !== 'Cancelled' && canVerifyFinance && (
            <button
              type="button"
              onClick={() => recordOrderPayment(order.id)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F6B48] px-4 py-2 text-xs font-bold text-white"
            >
              <CreditCard className="h-3.5 w-3.5" />
              <span>تأیید پرداخت مالی و قطعی‌سازی رزرو</span>
            </button>
          )}
          {primaryNext && order.status !== 'Cancelled' && (
            <button
              type="button"
              onClick={() => {
                updateOrderStatus(order.id, primaryNext, noteInput || undefined);
                setNoteInput('');
              }}
              className="brand-gradient inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>انتقال به: {ORDER_STATUS_LABELS[primaryNext]}</span>
            </button>
          )}
          {validNextOptions.includes('Cancelled') && (
            <button
              type="button"
              onClick={() =>
                requestConfirm({
                  title: 'لغو سفارش و آزادسازی ظرفیت',
                  description: `آیا از لغو سفارش ${order.orderCode} مطمئن هستید؟ در صورت لغو، ظرفیت رزروشده به تقویم رسانه بازمی‌گردد.`,
                  confirmLabel: 'تأیید لغو',
                  danger: true,
                  onConfirm: () => updateOrderStatus(order.id, 'Cancelled', 'لغو دستی از پرونده سفارش'),
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#C23B32]/30 bg-[#F8DED5]/50 px-3.5 py-2 text-xs font-bold text-[#C23B32]"
            >
              <XCircle className="h-3.5 w-3.5" />
              <span>لغو سفارش</span>
            </button>
          )}
        </div>
      </div>

      {/* Header Summary */}
      <div className="rounded-3xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-mono-tabular text-xs font-extrabold text-[#F26B4F]">{order.orderCode}</p>
              {order.isSampleData && (
                <span className="rounded-md bg-[#F7F4EE] px-2 py-0.5 text-[10px] font-bold text-[#727780]">
                  داده نمایشی
                </span>
              )}
              <span className="text-xs text-[#727780]">·</span>
              <span className="text-xs font-bold text-[#B45309]">
                {order.reservationType === 'temporary_hold'
                  ? 'رزرو موقت ظرفیت'
                  : order.reservationType === 'confirmed'
                  ? 'رزرو قطعی‌شده'
                  : 'بدون رزرو فعال'}
              </span>
            </div>
            <h1 className="mt-1.5 text-xl font-extrabold text-[#242B36]">{order.campaignName}</h1>
            <p className="mt-1 text-xs text-[#727780]">
              رسانه: {order.mediaName} · ارائه‌دهنده: {order.providerName} · سفارش‌دهنده: {order.advertiserName}
            </p>
          </div>
          <div className="text-left">
            <StatusLabel label={ORDER_STATUS_LABELS[order.status]} tone={tone.tone} icon={tone.icon} />
            <p className="font-mono-tabular mt-2 text-2xl font-extrabold text-[#1F6B48]">
              {formatCurrency(order.price, order.currency, marketConfig)}
            </p>
            <p className="font-mono-tabular text-[11px] text-[#727780]">
              معادل {formatNumberFa(order.price)} ریال · کمیسیون ({formatNumberFa(order.commissionRate)}٪):{' '}
              {formatCurrency(order.commission, order.currency, marketConfig)}
            </p>
          </div>
        </div>
      </div>

      {/* 12-Step Visual Workflow Bar */}
      <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-extrabold text-[#242B36]">چرخه عملیاتی سفارش در بازار ایران</h2>
            <p className="text-[11px] text-[#727780]">فقط انتقال‌های مجاز از وضعیت فعلی فعال هستند</p>
          </div>
          {validNextOptions.length > 0 && (
            <select
              value={order.status}
              onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderWorkflowStatus)}
              className="rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-1.5 text-xs font-bold text-[#242B36]"
            >
              <option value={order.status}>{ORDER_STATUS_LABELS[order.status]} (فعلی)</option>
              {validNextOptions.map((st) => (
                <option key={st} value={st}>
                  انتقال به: {ORDER_STATUS_LABELS[st]}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {ORDER_WORKFLOW_SEQUENCE.map((st, idx) => {
            const reached = order.status !== 'Cancelled' && currentIdx >= idx;
            const current = order.status === st;
            return (
              <div
                key={st}
                className={`rounded-xl border p-2.5 text-xs ${
                  current
                    ? 'border-[#F26B4F] bg-[#F8DED5] text-[#242B36]'
                    : reached
                    ? 'border-[#1F6B48]/25 bg-[#DFEAE2]/65 text-[#1F6B48]'
                    : 'border-[#E8E2DA] bg-[#F7F4EE] text-[#727780]'
                }`}
              >
                <p className="font-mono-tabular text-[10px] font-bold">
                  {formatNumberFa(idx + 1)}.
                </p>
                <p className="mt-0.5 font-bold">{ORDER_STATUS_LABELS[st]}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Proof of Delivery Section */}
      {(order.status === 'In Progress' ||
        order.status === 'Awaiting Proof' ||
        order.status === 'Completed' ||
        order.proofFileName) && (
        <div className="rounded-2xl border border-[#E8E2DA] bg-[#FBE8D5]/45 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-extrabold text-[#242B36]">مستندات اکران و گزارش اجرای کمپین</h2>
              <p className="mt-1 text-xs text-[#727780]">
                {order.proofFileName
                  ? `فایل ثبت‌شده: ${order.proofFileName} · وضعیت: ${order.proofVerified ? 'تأیید نهایی' : 'در انتظار بررسی تیم عملیات'}`
                  : 'ارائه‌دهنده رسانه پس از اجرا، گزارش یا تصویر اکران را در این بخش ثبت می‌کند.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {!order.proofVerified && order.status === 'In Progress' && (
                <>
                  <input
                    type="text"
                    value={proofFile}
                    onChange={(e) => setProofFile(e.target.value)}
                    className="font-mono-tabular rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-3 py-2 text-xs text-[#242B36]"
                  />
                  <button
                    type="button"
                    onClick={() => submitOrderProof(order.id, proofFile || 'گزارش_اکران.pdf')}
                    className="brand-gradient inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white"
                  >
                    <UploadCloud className="h-3.5 w-3.5" />
                    <span>ارسال گزارش اجرا</span>
                  </button>
                </>
              )}
              {order.status === 'Awaiting Proof' && canVerifyFinance && (
                <button
                  type="button"
                  onClick={() => verifyOrderCompletion(order.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F6B48] px-4 py-2 text-xs font-bold text-white"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>تأیید نهایی اکران و تکمیل سفارش</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Timeline + Financial Summary */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 lg:col-span-7">
          <h2 className="text-sm font-extrabold text-[#242B36]">تاریخچه تغییرات و تایم‌لاین</h2>
          <div className="mt-5 space-y-4 border-r-2 border-[#E8E2DA] pr-4">
            {order.timeline.map((ev) => (
              <div key={ev.id} className="relative">
                <span className="absolute top-1.5 -right-[22px] h-2.5 w-2.5 rounded-full bg-[#F26B4F]" />
                <div className="flex items-center justify-between gap-2 text-xs">
                  <p className="font-bold text-[#242B36]">{ev.title}</p>
                  <span className="font-mono-tabular text-[11px] text-[#727780]">
                    {formatJalaliDateTime(ev.timestamp, marketConfig)}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#727780]">توسط: {ev.actor}</p>
                {ev.note && <p className="mt-1 text-xs font-medium text-[#1F6B48]">{ev.note}</p>}
              </div>
            ))}
          </div>

          <div className="mt-6 border-t border-[#E8E2DA] pt-4">
            <label className="mb-1.5 block text-xs font-semibold text-[#727780]">
              افزودن یادداشت برای مرحله بعد
            </label>
            <input
              type="text"
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="یادداشت مکاتبه، شماره پیش‌فاکتور یا تأییدیه..."
              className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-xs text-[#242B36]"
            />
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6">
            <h2 className="text-sm font-extrabold text-[#242B36]">خلاصه مالی و زمان‌بندی اجرا</h2>
            <dl className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <dt className="text-[#727780]">تاریخ شروع اکران</dt>
                <dd className="font-mono-tabular font-semibold text-[#242B36]">
                  {formatJalaliDate(order.executionDate, 'long', marketConfig)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#727780]">تاریخ پایان</dt>
                <dd className="font-mono-tabular font-semibold text-[#242B36]">
                  {formatJalaliDate(order.endDate, 'long', marketConfig)}
                </dd>
              </div>
              {order.slotMonth && (
                <div className="flex justify-between">
                  <dt className="text-[#727780]">دوره اسلات رزروشده</dt>
                  <dd className="font-mono-tabular font-semibold text-[#242B36]">
                    {order.slotMonth} ({formatNumberFa(order.unitsBooked || 1)} واحد)
                  </dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-[#727780]">وضعیت پرداخت</dt>
                <dd className="font-bold text-[#1F6B48]">{order.paymentStatus}</dd>
              </div>
              {order.paymentMethod && (
                <div className="flex justify-between">
                  <dt className="text-[#727780]">روش پرداخت</dt>
                  <dd className="font-semibold text-[#242B36]">
                    {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                  </dd>
                </div>
              )}
              {order.paymentTrackingRef && (
                <div className="flex justify-between">
                  <dt className="text-[#727780]">شماره پیگیری / شبا</dt>
                  <dd className="font-mono-tabular font-semibold text-[#242B36]" dir="ltr">
                    {order.paymentTrackingRef}
                  </dd>
                </div>
              )}
              <div className="flex justify-between border-t border-[#E8E2DA] pt-2.5">
                <dt className="text-[#727780]">خالص سهم ارائه‌دهنده</dt>
                <dd className="font-mono-tabular font-extrabold text-[#242B36]">
                  {formatCurrency(order.providerNet ?? order.price - order.commission, order.currency, marketConfig)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6">
            <h2 className="text-sm font-extrabold text-[#242B36]">اسناد سفارش</h2>
            {order.documents.length === 0 ? (
              <p className="mt-3 text-xs text-[#727780]">سندی برای این سفارش بارگذاری نشده است.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {order.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between rounded-xl bg-[#F7F4EE] px-3 py-2 text-xs"
                  >
                    <span className="inline-flex items-center gap-2 font-semibold text-[#242B36]">
                      <FileText className="h-3.5 w-3.5 text-[#F26B4F]" />
                      {doc.name}
                    </span>
                    <span className="text-[11px] text-[#727780]">{doc.category}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Payment Claim Modal (Iranian bank transfer / Sheba / check / manual finance verify) */}
      {paymentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#242B36]/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8E2DA] pb-3">
              <div className="flex items-center gap-2">
                <Landmark className="h-5 w-5 text-[#1F6B48]" />
                <h3 className="text-base font-extrabold text-[#242B36]">
                  ثبت اطلاعات پرداخت سفارش {order.orderCode}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPaymentModalOpen(false)}
                className="text-xs font-bold text-[#727780]"
              >
                بستن
              </button>
            </div>

            <div className="mt-4 rounded-2xl border border-[#E8E2DA] bg-[#F7F4EE] p-4 text-xs">
              <p className="font-bold text-[#242B36]">مشخصات حساب بانکی جهت واریز وجه (نمونه):</p>
              <p className="mt-1 text-[#727780]">بانک: {marketConfig.paymentConfig.companyBankName}</p>
              <p className="font-mono-tabular mt-0.5 font-bold text-[#1F6B48]" dir="ltr">
                {marketConfig.paymentConfig.companySheba}
              </p>
              <p className="mt-2 font-bold text-[#242B36]">
                مبلغ قابل پرداخت: {formatCurrency(order.price, order.currency, marketConfig)}
              </p>
            </div>

            <form onSubmit={handlePaymentClaimSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">روش پرداخت</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethodType)}
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-xs font-semibold text-[#242B36]"
                >
                  {PAYMENT_METHOD_DEFINITIONS.filter((m) =>
                    marketConfig.paymentConfig.enabledMethods.includes(m.id)
                  ).map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">
                  شماره پیگیری بانکی / شناسه صیادی / شماره فیش *
                </label>
                <input
                  type="text"
                  value={trackingRef}
                  onChange={(e) => setTrackingRef(e.target.value)}
                  placeholder="مثال: SHB-1405-984512"
                  className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-xs text-[#242B36]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">توضیحات تکمیلی</label>
                <input
                  type="text"
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  placeholder="نام واریزکننده یا تاریخ سررسید چک..."
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-xs text-[#242B36]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPaymentModalOpen(false)}
                  className="rounded-xl border border-[#E8E2DA] px-4 py-2 text-xs font-semibold text-[#727780]"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="brand-gradient rounded-xl px-5 py-2 text-xs font-bold text-white"
                >
                  ثبت اطلاعات و ارسال به امور مالی
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
