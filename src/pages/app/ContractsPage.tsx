import React, { useMemo, useState } from 'react';
import { Plus, FileSignature, FileText, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  CONTRACT_STATUS_LABELS,
  formatCurrency,
  formatJalaliDate,
  tomanToIrr,
} from '../../utils/formatters';
import { Contract, ContractStatus } from '../../types';

const STATUSES: ContractStatus[] = [
  'Draft',
  'Pending Review',
  'Awaiting Signature',
  'Active',
  'Expired',
  'Cancelled',
];

export const ContractsPage: React.FC = () => {
  const { currentUser, contracts, orders, marketConfig, addContract, updateContractStatus, showToast } =
    useApp();
  const isOps = currentUser.role === 'super_admin' || currentUser.role === 'manager';

  const scopedContracts = useMemo(() => {
    if (currentUser.role === 'provider' && currentUser.providerId) {
      return contracts.filter((c) => c.providerId === currentUser.providerId);
    }
    if (currentUser.role === 'advertiser' && currentUser.advertiserId) {
      return contracts.filter((c) => c.advertiserId === currentUser.advertiserId);
    }
    return contracts;
  }, [contracts, currentUser]);

  const [filter, setFilter] = useState<'all' | ContractStatus>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [form, setForm] = useState({
    title: '',
    counterpartyName: '',
    counterpartyRole: 'Advertiser' as Contract['counterpartyRole'],
    orderCode: orders[0]?.orderCode || '',
    startDate: '2026-07-23',
    endDate: '2026-10-22',
    valueToman: 90_000_000,
    status: 'Draft' as ContractStatus,
    attachmentName: 'قرارداد_رسانه_ایران_۱۴۰۵.pdf',
    notes: '',
  });

  const filtered = scopedContracts.filter((c) => (filter === 'all' ? true : c.status === filter));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.counterpartyName.trim()) {
      showToast('error', 'عنوان قرارداد و نام طرف قرارداد الزامی است');
      return;
    }
    const linkedOrder = orders.find((o) => o.orderCode === form.orderCode);
    addContract({
      title: form.title,
      counterpartyName: form.counterpartyName,
      counterpartyRole: form.counterpartyRole,
      orderCode: form.orderCode,
      startDate: form.startDate,
      endDate: form.endDate,
      currency: marketConfig.currency.baseCode,
      value: tomanToIrr(Number(form.valueToman)),
      status: form.status,
      attachmentName: form.attachmentName,
      notes: form.notes,
      providerId: linkedOrder?.providerId || currentUser.providerId,
      advertiserId: linkedOrder?.advertiserId || currentUser.advertiserId,
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#242B36]">قراردادها و اسناد حقوقی</h2>
          <p className="mt-1 text-xs text-[#727780]">
            مدیریت قراردادهای تبلیغاتی بازار ایران بر مبنای ریال/تومان و تاریخ شمسی (امضای الکترونیکی رسمی در فاز بعدی توسعه اضافه می‌شود)
          </p>
        </div>
        {isOps && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="brand-gradient inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-sm"
          >
            <Plus className="h-4 w-4" />
            <span>ثبت قرارداد جدید</span>
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
            filter === 'all'
              ? 'bg-[#242B36] text-white'
              : 'border border-[#E8E2DA] bg-[#FFFFFF] text-[#727780] hover:text-[#242B36]'
          }`}
        >
          همه قراردادها
        </button>
        {STATUSES.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-medium transition-colors ${
              filter === st
                ? 'bg-[#242B36] font-bold text-white'
                : 'border border-[#E8E2DA] bg-[#FFFFFF] text-[#727780] hover:text-[#242B36]'
            }`}
          >
            {CONTRACT_STATUS_LABELS[st]}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] shadow-xs">
        <table className="w-full min-w-[840px] text-right text-xs">
          <thead>
            <tr className="border-b border-[#E8E2DA] bg-[#F0EAE2]/70 text-[#727780]">
              <th className="p-4">کد قرارداد</th>
              <th className="p-4">عنوان و طرف قرارداد</th>
              <th className="p-4">سفارش مرتبط</th>
              <th className="p-4">مبلغ قرارداد (تومان)</th>
              <th className="p-4">بازه زمانی (شمسی)</th>
              <th className="p-4">وضعیت</th>
              <th className="p-4">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8E2DA]">
            {filtered.map((c) => (
              <tr key={c.id} className="hover:bg-[#F7F4EE]/60">
                <td className="p-4">
                  <p className="font-mono-tabular font-bold text-[#F26B4F]">{c.contractCode}</p>
                  {c.isSampleData && (
                    <span className="mt-0.5 inline-block rounded bg-[#F7F4EE] px-1.5 py-0.5 text-[10px] text-[#727780]">
                      داده نمایشی
                    </span>
                  )}
                </td>
                <td className="p-4">
                  <p className="font-bold text-[#242B36]">{c.title}</p>
                  <p className="mt-0.5 text-[11px] text-[#727780]">
                    {c.counterpartyName} ·{' '}
                    {c.counterpartyRole === 'Media Provider' ? 'ارائه‌دهنده رسانه' : 'تبلیغ‌دهنده'}
                  </p>
                </td>
                <td className="font-mono-tabular p-4 text-[#727780]">{c.orderCode || '—'}</td>
                <td className="font-mono-tabular p-4 font-extrabold text-[#1F6B48]">
                  {formatCurrency(c.value, c.currency, marketConfig)}
                </td>
                <td className="font-mono-tabular p-4 text-[#727780]">
                  {formatJalaliDate(c.startDate, 'short', marketConfig)} تا{' '}
                  {formatJalaliDate(c.endDate, 'short', marketConfig)}
                </td>
                <td className="p-4">
                  {isOps ? (
                    <select
                      value={c.status}
                      onChange={(e) => updateContractStatus(c.id, e.target.value as ContractStatus)}
                      className="rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-2.5 py-1.5 text-xs font-semibold text-[#242B36]"
                    >
                      {STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {CONTRACT_STATUS_LABELS[st]}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="font-semibold text-[#242B36]">
                      {CONTRACT_STATUS_LABELS[c.status]}
                    </span>
                  )}
                </td>
                <td className="p-4">
                  <button
                    type="button"
                    onClick={() => setSelectedContract(c)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-2.5 py-1.5 text-xs font-semibold text-[#242B36] hover:border-[#F26B4F]"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#F26B4F]" />
                    <span>سند</span>
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="p-8 text-center text-xs text-[#727780]">
                  قراردادی با فیلتر انتخاب‌شده یافت نشد.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* New Contract Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#242B36]/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E8E2DA] pb-3">
              <div className="flex items-center gap-2">
                <FileSignature className="h-5 w-5 text-[#F26B4F]" />
                <h3 className="text-base font-extrabold text-[#242B36]">ثبت قرارداد جدید</h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-[#727780] hover:bg-[#F0EAE2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#727780]">عنوان قرارداد *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="مثال: قرارداد اکران نمایشگرهای فرودگاه مهرآباد"
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">نام طرف قرارداد *</label>
                <input
                  type="text"
                  value={form.counterpartyName}
                  onChange={(e) => setForm({ ...form, counterpartyName: e.target.value })}
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">مبلغ قرارداد (تومان)</label>
                <input
                  type="number"
                  value={form.valueToman}
                  onChange={(e) => setForm({ ...form, valueToman: Number(e.target.value) })}
                  className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">تاریخ شروع</label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">تاریخ پایان</label>
                <input
                  type="date"
                  value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#727780]">شرایط حقوقی و پرداخت</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="تسویه ۵۰٪ پیش‌پرداخت و ۵۰٪ پس از تأیید گزارش اجرا..."
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#E8E2DA] px-4 py-2 text-xs font-semibold text-[#727780]"
                >
                  انصراف
                </button>
                <button type="submit" className="brand-gradient rounded-xl px-5 py-2 text-xs font-bold text-white">
                  ثبت قرارداد
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Document Detail Modal */}
      {selectedContract && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#242B36]/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E8E2DA] pb-3">
              <h3 className="font-mono-tabular text-base font-extrabold text-[#F26B4F]">
                {selectedContract.contractCode}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedContract(null)}
                className="rounded-lg p-1 text-[#727780] hover:bg-[#F0EAE2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-xs">
              <p className="text-sm font-bold text-[#242B36]">{selectedContract.title}</p>
              <p className="leading-relaxed text-[#727780]">{selectedContract.notes}</p>
              <div className="font-mono-tabular rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] p-3 font-semibold text-[#1F6B48]">
                فایل پیوست: {selectedContract.attachmentName}
              </div>
              <p className="text-[11px] text-[#727780]">
                امضای الکترونیکی رسمی در نقشه راه توسعه آینده پلتفرم پیش‌بینی شده است.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
