import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, FileQuestion, CheckCircle2, XCircle, X, ArrowLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EmptyState } from '../../components/common/EmptyState';
import {
  ADVERTISER_SEGMENTS,
  formatCurrency,
  formatJalaliDate,
  irrToToman,
  tomanToIrr,
} from '../../utils/formatters';
import { RFQRequest } from '../../types';

export const RFQPage: React.FC = () => {
  const { rfqs, media, currentUser, marketConfig, createRFQ, respondToRFQ, convertRFQToOrder, showToast } =
    useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [statusFilter, setStatusFilter] = useState<'all' | RFQRequest['status']>('all');
  const [newModal, setNewModal] = useState(searchParams.get('new') === '1');
  const [quoteModal, setQuoteModal] = useState<RFQRequest | null>(null);

  const [newForm, setNewForm] = useState({
    title: '',
    companyName: currentUser.organization,
    campaignType: ADVERTISER_SEGMENTS[0],
    selectedMediaIds: media[0] ? [media[0].id] : [],
    suggestedBudgetToman: 50_000_000,
    executionDate: '2026-07-23',
    description: '',
    attachmentName: 'campaign-brief-ir.pdf',
  });

  const [quoteForm, setQuoteForm] = useState({
    quotedPriceToman: 0,
    proposedSchedule: '',
    providerNote: '',
  });

  const scopedRfqs = useMemo(() => {
    let base = rfqs;
    if (currentUser.role === 'provider') {
      base = currentUser.providerId ? rfqs.filter((r) => r.providerId === currentUser.providerId) : [];
    } else if (currentUser.role === 'advertiser') {
      base = currentUser.advertiserId ? rfqs.filter((r) => r.advertiserId === currentUser.advertiserId) : [];
    }
    return base;
  }, [rfqs, currentUser]);

  const filtered = scopedRfqs.filter((r) => (statusFilter === 'all' ? true : r.status === statusFilter));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newForm.title.trim() || newForm.selectedMediaIds.length === 0) {
      showToast('error', 'عنوان درخواست و انتخاب حداقل یک رسانه الزامی است');
      return;
    }
    const chosen = media.filter((m) => newForm.selectedMediaIds.includes(m.id));
    createRFQ({
      title: newForm.title,
      companyName: newForm.companyName,
      advertiserId: currentUser.advertiserId || 'adv-1',
      campaignType: newForm.campaignType,
      mediaIds: chosen.map((m) => m.id),
      mediaNames: chosen.map((m) => m.name),
      providerId: chosen[0]?.providerId || 'prov-1',
      providerName: chosen[0]?.providerName || 'نمونه رسانه فرودگاه مهرآباد',
      currency: marketConfig.currency.baseCode,
      suggestedBudget: tomanToIrr(Number(newForm.suggestedBudgetToman)),
      executionDate: newForm.executionDate,
      description: newForm.description,
      attachmentName: newForm.attachmentName,
    });
    setNewModal(false);
    if (searchParams.get('new')) setSearchParams({});
  };

  const openQuoteModal = (rfq: RFQRequest) => {
    setQuoteModal(rfq);
    setQuoteForm({
      quotedPriceToman: irrToToman(rfq.quotedPrice || rfq.suggestedBudget),
      proposedSchedule: rfq.proposedSchedule || `شروع از ${formatJalaliDate(rfq.executionDate, 'long', marketConfig)} (۳۰ روزه)`,
      providerNote: rfq.providerNote || '',
    });
  };

  const handleSendQuote = (status: 'پیشنهاد ارسال‌شده' | 'اصلاح قیمت') => {
    if (!quoteModal) return;
    respondToRFQ(quoteModal.id, {
      status,
      quotedPrice: tomanToIrr(Number(quoteForm.quotedPriceToman)),
      proposedSchedule: quoteForm.proposedSchedule,
      providerNote: quoteForm.providerNote,
    });
    setQuoteModal(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#242B36]">استعلام قیمت و پیش‌فاکتور (RFQ)</h2>
          <p className="mt-1 text-xs text-[#727780]">
            ثبت درخواست پیشنهاد قیمت به تومان، مذاکره مستقیم با ارائه‌دهنده و تبدیل به سفارش با رزرو موقت ظرفیت
          </p>
        </div>
        {currentUser.role !== 'provider' && (
          <button
            type="button"
            onClick={() => setNewModal(true)}
            className="brand-gradient inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white"
          >
            <Plus className="h-4 w-4" />
            <span>ثبت درخواست قیمت جدید</span>
          </button>
        )}
      </div>

      {/* Status tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {(['all', 'جدید', 'در حال بررسی', 'پیشنهاد ارسال‌شده', 'اصلاح قیمت', 'تأییدشده', 'ردشده'] as const).map(
          (st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold ${
                statusFilter === st
                  ? 'bg-[#242B36] font-bold text-white'
                  : 'border border-[#E8E2DA] bg-[#FFFFFF] text-[#727780]'
              }`}
            >
              {st === 'all' ? 'همه درخواست‌ها' : st}
            </button>
          )
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={FileQuestion}
          title="درخواست قیمتی در این بخش وجود ندارد"
          description="فیلتر وضعیت را تغییر دهید یا درخواست جدیدی ثبت کنید."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filtered.map((rfq) => (
            <div
              key={rfq.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5 shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono-tabular font-extrabold text-[#F26B4F]">{rfq.rfqCode}</span>
                      <span className="text-[#727780]">·</span>
                      <span className="font-medium text-[#727780]">{rfq.companyName}</span>
                      {rfq.isSampleData && (
                        <span className="rounded bg-[#F7F4EE] px-1.5 py-0.5 text-[10px] font-semibold text-[#727780]">
                          داده نمایشی
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 text-base font-extrabold text-[#242B36]">{rfq.title}</h3>
                  </div>
                  <span className="whitespace-nowrap rounded-lg bg-[#FBE8D5] px-2.5 py-1 text-xs font-bold text-[#B45309]">
                    {rfq.status}
                  </span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[#727780]">{rfq.description}</p>

                <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#F7F4EE] p-3.5 text-xs">
                  <div>
                    <p className="text-[11px] text-[#727780]">رسانه‌های مورد نظر</p>
                    <p className="mt-0.5 font-bold text-[#242B36]">{rfq.mediaNames.join('، ')}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#727780]">بودجه پیشنهادی</p>
                    <p className="font-mono-tabular mt-0.5 font-extrabold text-[#242B36]">
                      {formatCurrency(rfq.suggestedBudget, rfq.currency, marketConfig)}
                    </p>
                  </div>
                  {rfq.quotedPrice && (
                    <div>
                      <p className="text-[11px] text-[#727780]">قیمت پیشنهادی رسانه</p>
                      <p className="font-mono-tabular mt-0.5 font-extrabold text-[#1F6B48]">
                        {formatCurrency(rfq.quotedPrice, rfq.currency, marketConfig)}
                      </p>
                    </div>
                  )}
                  <div>
                    <p className="text-[11px] text-[#727780]">تاریخ پیشنهادی اجرا</p>
                    <p className="font-mono-tabular mt-0.5 text-[#242B36]">
                      {formatJalaliDate(rfq.executionDate, 'short', marketConfig)}
                    </p>
                  </div>
                </div>

                {rfq.providerNote && (
                  <p className="mt-3 text-xs font-semibold text-[#1F6B48]">پاسخ ارائه‌دهنده: {rfq.providerNote}</p>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-[#E8E2DA] pt-4">
                {rfq.status !== 'تأییدشده' && rfq.status !== 'ردشده' && (
                  <>
                    <button
                      type="button"
                      onClick={() => openQuoteModal(rfq)}
                      className="rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-1.5 text-xs font-bold text-[#242B36] hover:border-[#F26B4F]"
                    >
                      ارائه / اصلاح قیمت
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        respondToRFQ(rfq.id, {
                          status: 'ردشده',
                          providerNote: 'ظرفیت در تاریخ درخواستی آزاد نیست.',
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-xl border border-[#C23B32]/30 px-3 py-1.5 text-xs font-bold text-[#C23B32]"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>رد درخواست</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const order = convertRFQToOrder(rfq.id);
                        if (order) navigate(`/app/orders/${order.id}`);
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#1F6B48] px-3.5 py-1.5 text-xs font-bold text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>تأیید و تبدیل به سفارش</span>
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New RFQ Modal */}
      {newModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#242B36]/45 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8E2DA] pb-3">
              <div className="flex items-center gap-2">
                <FileQuestion className="h-5 w-5 text-[#F26B4F]" />
                <h3 className="text-base font-extrabold text-[#242B36]">ثبت استعلام قیمت و پیش‌فاکتور</h3>
              </div>
              <button type="button" onClick={() => setNewModal(false)}>
                <X className="h-4 w-4 text-[#727780]" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">عنوان درخواست *</label>
                <input
                  type="text"
                  value={newForm.title}
                  onChange={(e) => setNewForm({ ...newForm, title: e.target.value })}
                  placeholder="مثال: استعلام کمپین نوروزی نمایشگرهای فرودگاه مهرآباد"
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">حوزه فعالیت سفارش‌دهنده</label>
                <select
                  value={newForm.campaignType}
                  onChange={(e) => setNewForm({ ...newForm, campaignType: e.target.value })}
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-xs text-[#242B36]"
                >
                  {ADVERTISER_SEGMENTS.map((seg) => (
                    <option key={seg} value={seg}>
                      {seg}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">انتخاب رسانه‌ها</label>
                <div className="max-h-36 space-y-1.5 overflow-y-auto rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] p-2.5">
                  {media.map((m) => (
                    <label key={m.id} className="flex items-center gap-2 text-xs text-[#242B36]">
                      <input
                        type="checkbox"
                        checked={newForm.selectedMediaIds.includes(m.id)}
                        onChange={() =>
                          setNewForm((prev) => ({
                            ...prev,
                            selectedMediaIds: prev.selectedMediaIds.includes(m.id)
                              ? prev.selectedMediaIds.filter((i) => i !== m.id)
                              : [...prev.selectedMediaIds, m.id],
                          }))
                        }
                        className="accent-[#F26B4F]"
                      />
                      <span>
                        {m.name} ({m.city})
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#727780]">بودجه پیشنهادی (تومان)</label>
                  <input
                    type="number"
                    value={newForm.suggestedBudgetToman}
                    onChange={(e) => setNewForm({ ...newForm, suggestedBudgetToman: Number(e.target.value) })}
                    className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#727780]">تاریخ هدف اجرا</label>
                  <input
                    type="date"
                    value={newForm.executionDate}
                    onChange={(e) => setNewForm({ ...newForm, executionDate: e.target.value })}
                    className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">توضیحات</label>
                <textarea
                  rows={3}
                  value={newForm.description}
                  onChange={(e) => setNewForm({ ...newForm, description: e.target.value })}
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewModal(false)}
                  className="rounded-xl border border-[#E8E2DA] px-4 py-2 text-xs font-semibold text-[#727780]"
                >
                  انصراف
                </button>
                <button type="submit" className="brand-gradient rounded-xl px-5 py-2 text-xs font-bold text-white">
                  ارسال درخواست
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Provider Quote Modal */}
      {quoteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#242B36]/45 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8E2DA] pb-3">
              <h3 className="text-base font-extrabold text-[#242B36]">
                پاسخ و پیشنهاد قیمت ({quoteModal.rfqCode})
              </h3>
              <button type="button" onClick={() => setQuoteModal(null)}>
                <X className="h-4 w-4 text-[#727780]" />
              </button>
            </div>
            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">قیمت پیشنهادی (تومان)</label>
                <input
                  type="number"
                  value={quoteForm.quotedPriceToman}
                  onChange={(e) => setQuoteForm({ ...quoteForm, quotedPriceToman: Number(e.target.value) })}
                  className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">زمان‌بندی پیشنهادی</label>
                <input
                  type="text"
                  value={quoteForm.proposedSchedule}
                  onChange={(e) => setQuoteForm({ ...quoteForm, proposedSchedule: e.target.value })}
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">توضیحات ارائه‌دهنده</label>
                <textarea
                  rows={3}
                  value={quoteForm.providerNote}
                  onChange={(e) => setQuoteForm({ ...quoteForm, providerNote: e.target.value })}
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => handleSendQuote('اصلاح قیمت')}
                  className="rounded-xl border border-[#FF963F]/50 bg-[#FBE8D5] px-4 py-2 text-xs font-bold text-[#B45309]"
                >
                  ارسال پیشنهاد اصلاح‌شده
                </button>
                <button
                  type="button"
                  onClick={() => handleSendQuote('پیشنهاد ارسال‌شده')}
                  className="brand-gradient rounded-xl px-4 py-2 text-xs font-bold text-white"
                >
                  ارسال پیشنهاد قیمت
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
