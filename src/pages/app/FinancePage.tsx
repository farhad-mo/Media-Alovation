import React, { useMemo, useState } from 'react';
import { Plus, FileText, Download, CheckCircle2, X, Landmark } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  PAYMENT_METHOD_LABELS,
  exportToCsv,
  formatCurrency,
  formatJalaliDate,
  formatNumberFa,
  irrToToman,
  tomanToIrr,
} from '../../utils/formatters';
import { CommissionRule, Invoice } from '../../types';

export const FinancePage: React.FC = () => {
  const {
    currentUser,
    marketConfig,
    transactions,
    commissionRules,
    invoices,
    orders,
    updateCommissionRule,
    addCommissionRule,
    createInvoice,
    markInvoicePaid,
    settleProviderTransaction,
    showToast,
  } = useApp();

  const isOps = currentUser.role === 'super_admin' || currentUser.role === 'manager';
  const isProvider = currentUser.role === 'provider';
  const isAdvertiser = currentUser.role === 'advertiser';

  const scopedOrders = useMemo(() => {
    if (isProvider && currentUser.providerId) {
      return orders.filter((o) => o.providerId === currentUser.providerId);
    }
    if (isAdvertiser && currentUser.advertiserId) {
      return orders.filter((o) => o.advertiserId === currentUser.advertiserId);
    }
    return orders;
  }, [orders, isProvider, isAdvertiser, currentUser]);

  const scopedTransactions = useMemo(() => {
    if (isProvider && currentUser.providerId) {
      return transactions.filter((t) => t.providerId === currentUser.providerId);
    }
    if (isAdvertiser && currentUser.advertiserId) {
      return transactions.filter((t) => t.advertiserId === currentUser.advertiserId);
    }
    return transactions;
  }, [transactions, isProvider, isAdvertiser, currentUser]);

  const scopedInvoices = useMemo(() => {
    if (isProvider && currentUser.providerId) {
      return invoices.filter((i) => i.providerId === currentUser.providerId);
    }
    if (isAdvertiser && currentUser.advertiserId) {
      return invoices.filter((i) => i.advertiserId === currentUser.advertiserId);
    }
    return invoices;
  }, [invoices, isProvider, isAdvertiser, currentUser]);

  const [tab, setTab] = useState<'overview' | 'commissions' | 'invoices'>('overview');
  const [invModal, setInvModal] = useState(false);
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);
  const [newRuleForm, setNewRuleForm] = useState({
    scope: 'دسته رسانه' as CommissionRule['scope'],
    targetName: '',
    ratePercent: 12,
  });
  const [invForm, setInvForm] = useState({
    orderCode: scopedOrders[0]?.orderCode || orders[0]?.orderCode || 'ALV-IR-1405-101',
    clientName: scopedOrders[0]?.advertiserName || orders[0]?.advertiserName || 'نمونه برند گردشگری ایران',
    subtotalToman: irrToToman(scopedOrders[0]?.price || 900_000_000),
    managementFeeToman: 7_200_000,
    dueDate: '2026-07-23',
  });

  const stats = useMemo(() => {
    const activeOrders = scopedOrders.filter((o) => o.status !== 'Cancelled');
    const grossSales = activeOrders.reduce((s, o) => s + o.price, 0);
    const commissionRev = activeOrders.reduce((s, o) => s + o.commission, 0);
    const providerNetTotal = activeOrders.reduce(
      (s, o) => s + (o.providerNet ?? o.price - o.commission),
      0
    );
    const managementRev = scopedTransactions
      .filter((t) => t.type === 'هزینه مدیریت کمپین')
      .reduce((s, t) => s + t.amount, 0);
    const productionRev = scopedTransactions
      .filter((t) => t.type === 'تولید محتوا')
      .reduce((s, t) => s + t.amount, 0);
    const pendingPayments = scopedTransactions
      .filter((t) => t.status === 'در انتظار پرداخت')
      .reduce((s, t) => s + t.amount, 0);
    const unsettled = scopedTransactions
      .filter((t) => t.status === 'تسویه‌نشده')
      .reduce((s, t) => s + t.amount, 0);
    const paidInvoicesTotal = scopedInvoices
      .filter((i) => i.status === 'پرداخت‌شده')
      .reduce((s, i) => s + i.total, 0);

    return {
      grossSales,
      commissionRev,
      providerNetTotal,
      managementRev,
      productionRev,
      pendingPayments,
      unsettled,
      paidInvoicesTotal,
    };
  }, [scopedOrders, scopedTransactions, scopedInvoices]);

  const kpiCards = useMemo(() => {
    if (isProvider) {
      return [
        { label: 'فروش ناخالص رسانه‌های شما', value: stats.grossSales, color: 'text-[#242B36]' },
        { label: 'سهم خالص ارائه‌دهنده (Net)', value: stats.providerNetTotal, color: 'text-[#1F6B48]' },
        { label: 'کمیسیون پلتفرم', value: stats.commissionRev, color: 'text-[#C2532B]' },
        { label: 'مبالغ در انتظار تسویه', value: stats.unsettled, color: 'text-[#8D540B]' },
        { label: 'در انتظار پرداخت سفارش‌دهنده', value: stats.pendingPayments, color: 'text-[#52427A]' },
        { label: 'فاکتورهای پرداخت‌شده', value: stats.paidInvoicesTotal, color: 'text-[#1F6B48]' },
      ];
    }
    if (isAdvertiser) {
      return [
        { label: 'مجموع ارزش سفارش‌های شما', value: stats.grossSales, color: 'text-[#242B36]' },
        { label: 'فاکتورهای پرداخت‌شده', value: stats.paidInvoicesTotal, color: 'text-[#1F6B48]' },
        { label: 'در انتظار پرداخت', value: stats.pendingPayments, color: 'text-[#8D540B]' },
        { label: 'هزینه مدیریت کمپین', value: stats.managementRev, color: 'text-[#F26B4F]' },
        { label: 'تولید محتوای تخصصی', value: stats.productionRev, color: 'text-[#52427A]' },
        { label: 'تعداد فاکتورهای ثبت‌شده', value: scopedInvoices.length, isCount: true, color: 'text-[#242B36]' },
      ];
    }
    return [
      { label: 'مجموع فروش ناخالص (GMV)', value: stats.grossSales, color: 'text-[#242B36]' },
      { label: 'درآمد کمیسیون پلتفرم', value: stats.commissionRev, color: 'text-[#1F6B48]' },
      { label: 'درآمد مدیریت کمپین', value: stats.managementRev, color: 'text-[#F26B4F]' },
      { label: 'درآمد تولید محتوا', value: stats.productionRev, color: 'text-[#8D540B]' },
      { label: 'مبالغ در انتظار پرداخت', value: stats.pendingPayments, color: 'text-[#C2532B]' },
      { label: 'مبالغ تسویه‌نشده با رسانه‌ها', value: stats.unsettled, color: 'text-[#C23F2A]' },
    ];
  }, [isProvider, isAdvertiser, stats, scopedInvoices.length]);

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleForm.targetName.trim()) {
      showToast('error', 'نام هدف کمیسیون را وارد کنید');
      return;
    }
    addCommissionRule({
      ...newRuleForm,
      effectiveFrom: new Date().toISOString().slice(0, 10),
      active: true,
    });
    setNewRuleForm({ scope: 'دسته رسانه', targetName: '', ratePercent: 12 });
  };

  const previewTaxIrr = marketConfig.taxConfig.enabled
    ? Math.round(
        ((tomanToIrr(invForm.subtotalToman) + tomanToIrr(invForm.managementFeeToman)) *
          marketConfig.taxConfig.ratePercent) /
          100
      )
    : 0;
  const previewTotalIrr =
    tomanToIrr(invForm.subtotalToman) + tomanToIrr(invForm.managementFeeToman) + previewTaxIrr;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#242B36]">
            {isProvider
              ? 'تسویه‌حساب ریالی، سهم خالص و مالی رسانه'
              : isAdvertiser
              ? 'امور مالی، پیش‌فاکتورها و پرداخت‌های کمپین'
              : 'مدیریت مالی، کمیسیون و تسویه بازار ایران'}
          </h2>
          <p className="mt-1 text-xs text-[#727780]">
            {isProvider
              ? 'پایش سهم خالص رسانه (به تومان)، وضعیت تسویه بانکی و صورت‌حساب‌های شما'
              : `تمامی محاسبات بر مبنای ریال (${marketConfig.currency.baseCode}) و نمایش به تومان با احتساب ${formatNumberFa(marketConfig.taxConfig.ratePercent)}٪ ${marketConfig.taxConfig.label} انجام می‌شود`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              exportToCsv(
                'alovation-iran-transactions.csv',
                [
                  'کد تراکنش',
                  'کد سفارش',
                  'طرف حساب',
                  'نوع تراکنش',
                  'مبلغ (تومان)',
                  'مبلغ (ریال)',
                  'تاریخ (شمسی)',
                  'وضعیت',
                ],
                scopedTransactions.map((t) => [
                  t.txCode,
                  t.orderCode,
                  t.clientName,
                  t.type,
                  irrToToman(t.amount),
                  t.amount,
                  formatJalaliDate(t.date, 'short', marketConfig),
                  t.status,
                ])
              )
            }
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#242B36] hover:border-[#F26B4F]"
          >
            <Download className="h-3.5 w-3.5 text-[#F26B4F]" />
            <span>خروجی CSV</span>
          </button>
          {isOps && (
            <button
              type="button"
              onClick={() => setInvModal(true)}
              className="brand-gradient inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>صدور پیش‌فاکتور</span>
            </button>
          )}
        </div>
      </div>

      {/* 6 Financial KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpiCards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5 shadow-xs">
            <p className="text-xs font-medium text-[#727780]">{card.label}</p>
            <p className={`font-mono-tabular mt-2 text-2xl font-extrabold ${card.color}`}>
              {'isCount' in card && card.isCount
                ? formatNumberFa(card.value)
                : formatCurrency(card.value, marketConfig.currency.baseCode, marketConfig)}
            </p>
          </div>
        ))}
      </div>

      {/* Provider Net Breakdown per Order */}
      {isProvider && scopedOrders.length > 0 && (
        <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5 shadow-xs">
          <h3 className="mb-3 text-sm font-extrabold text-[#242B36]">
            تفکیک مبلغ سفارش، کمیسیون و سهم خالص رسانه
          </h3>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {scopedOrders.slice(0, 6).map((o) => (
              <div key={o.id} className="rounded-xl border border-[#E8E2DA] bg-[#F7F4EE]/70 p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono-tabular font-bold text-[#F26B4F]">{o.orderCode}</span>
                  <span className="text-[11px] text-[#727780]">
                    کمیسیون {formatNumberFa(o.commissionRate)}٪
                  </span>
                </div>
                <p className="mt-1 line-clamp-1 font-bold text-[#242B36]">{o.mediaName}</p>
                <div className="mt-3 space-y-1 border-t border-[#E8E2DA] pt-2">
                  <div className="flex justify-between">
                    <span className="text-[#727780]">مبلغ کل سفارش</span>
                    <span className="font-mono-tabular font-semibold text-[#242B36]">
                      {formatCurrency(o.price, o.currency, marketConfig)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#727780]">کارمزد پلتفرم</span>
                    <span className="font-mono-tabular font-semibold text-[#C2532B]">
                      -{formatCurrency(o.commission, o.currency, marketConfig)}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold">
                    <span className="text-[#1F6B48]">سهم خالص شما</span>
                    <span className="font-mono-tabular text-[#1F6B48]">
                      {formatCurrency(o.providerNet ?? o.price - o.commission, o.currency, marketConfig)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-[#E8E2DA] pb-3">
        {[
          { key: 'overview', label: 'تراکنش‌ها و تسویه‌ها' },
          ...(isOps ? [{ key: 'commissions', label: 'مدیریت نرخ کمیسیون' }] : []),
          { key: 'invoices', label: 'فاکتورها و پیش‌فاکتورها' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key as typeof tab)}
            className={`shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              tab === t.key
                ? 'bg-[#242B36] text-white'
                : 'border border-[#E8E2DA] bg-[#FFFFFF] text-[#727780] hover:text-[#242B36]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="overflow-x-auto rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] shadow-xs">
          <table className="w-full min-w-[840px] text-right text-xs">
            <thead>
              <tr className="border-b border-[#E8E2DA] bg-[#F0EAE2]/70 text-[#727780]">
                <th className="p-4">شناسه</th>
                <th className="p-4">سفارش</th>
                <th className="p-4">مشتری / طرف حساب</th>
                <th className="p-4">نوع تراکنش / روش پرداخت</th>
                <th className="p-4">مبلغ (تومان)</th>
                <th className="p-4">تاریخ (شمسی)</th>
                <th className="p-4">وضعیت / اقدام</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E2DA]">
              {scopedTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-[#F7F4EE]/60">
                  <td className="p-4">
                    <p className="font-mono-tabular font-bold text-[#F26B4F]">{tx.txCode}</p>
                    {tx.isSampleData && (
                      <span className="mt-0.5 inline-block rounded bg-[#F7F4EE] px-1.5 py-0.5 text-[10px] text-[#727780]">
                        داده نمایشی
                      </span>
                    )}
                  </td>
                  <td className="font-mono-tabular p-4 text-[#242B36]">{tx.orderCode}</td>
                  <td className="p-4 text-[#727780]">{tx.clientName}</td>
                  <td className="p-4">
                    <p className="font-semibold text-[#242B36]">{tx.type}</p>
                    {tx.paymentMethod && (
                      <p className="mt-0.5 text-[11px] text-[#727780]">
                        {PAYMENT_METHOD_LABELS[tx.paymentMethod]}
                        {tx.trackingRef ? ` · ${tx.trackingRef}` : ''}
                      </p>
                    )}
                  </td>
                  <td className="font-mono-tabular p-4 font-extrabold text-[#1F6B48]">
                    {formatCurrency(tx.amount, tx.currency, marketConfig)}
                  </td>
                  <td className="font-mono-tabular p-4 text-[#727780]">
                    {formatJalaliDate(tx.date, 'short', marketConfig)}
                  </td>
                  <td className="p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[#242B36]">{tx.status}</span>
                      {isOps && tx.type === 'تسویه با رسانه' && tx.status === 'تسویه‌نشده' && (
                        <button
                          type="button"
                          onClick={() => settleProviderTransaction(tx.id)}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#DFEAE2] px-2.5 py-1 text-[11px] font-bold text-[#1F6B48] hover:bg-[#cde0d3]"
                        >
                          <Landmark className="h-3 w-3" />
                          <span>ثبت تسویه با رسانه</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {scopedTransactions.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-xs text-[#727780]">
                    تراکنشی برای این حساب ثبت نشده است.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'commissions' && isOps && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5 shadow-xs lg:col-span-8">
            <h3 className="mb-4 text-sm font-extrabold text-[#242B36]">قوانین نرخ کمیسیون پلتفرم در ایران</h3>
            <div className="space-y-3">
              {commissionRules.map((rule) => (
                <div
                  key={rule.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8E2DA] bg-[#F7F4EE]/70 p-3.5 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#242B36]">{rule.targetName}</p>
                    <p className="mt-0.5 text-[11px] text-[#727780]">
                      سطح: {rule.scope} · از تاریخ{' '}
                      <span className="font-mono-tabular">
                        {formatJalaliDate(rule.effectiveFrom, 'short', marketConfig)}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      max={35}
                      step={0.5}
                      value={rule.ratePercent}
                      onChange={(e) => updateCommissionRule(rule.id, Number(e.target.value))}
                      className="font-mono-tabular w-20 rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-2.5 py-1.5 text-center font-bold text-[#1F6B48]"
                    />
                    <span className="font-semibold text-[#727780]">٪</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleAddRule}
            className="space-y-4 rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5 shadow-xs lg:col-span-4"
          >
            <h3 className="text-sm font-extrabold text-[#242B36]">افزودن نرخ اختصاصی</h3>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#727780]">محدوده اعمال</label>
              <select
                value={newRuleForm.scope}
                onChange={(e) =>
                  setNewRuleForm({ ...newRuleForm, scope: e.target.value as CommissionRule['scope'] })
                }
                className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-xs text-[#242B36]"
              >
                <option value="دسته رسانه">کمیسیون دسته رسانه</option>
                <option value="اختصاصی ارائه‌دهنده">اختصاصی ارائه‌دهنده</option>
                <option value="اختصاصی مشتری">اختصاصی مشتری</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#727780]">
                نام دسته / ارائه‌دهنده / مشتری
              </label>
              <input
                type="text"
                value={newRuleForm.targetName}
                onChange={(e) => setNewRuleForm({ ...newRuleForm, targetName: e.target.value })}
                placeholder="مثال: نمونه رسانه فرودگاه مهرآباد"
                className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-xs text-[#242B36]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#727780]">درصد کمیسیون</label>
              <input
                type="number"
                value={newRuleForm.ratePercent}
                onChange={(e) => setNewRuleForm({ ...newRuleForm, ratePercent: Number(e.target.value) })}
                className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-xs text-[#242B36]"
              />
            </div>
            <button type="submit" className="brand-gradient w-full rounded-xl py-2.5 text-xs font-bold text-white">
              ثبت قانون کمیسیون
            </button>
          </form>
        </div>
      )}

      {tab === 'invoices' && (
        <div className="overflow-x-auto rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] shadow-xs">
          <table className="w-full min-w-[780px] text-right text-xs">
            <thead>
              <tr className="border-b border-[#E8E2DA] bg-[#F0EAE2]/70 text-[#727780]">
                <th className="p-4">شماره فاکتور / پیش‌فاکتور</th>
                <th className="p-4">سفارش</th>
                <th className="p-4">مشتری</th>
                <th className="p-4">مبلغ کل با ارزش افزوده</th>
                <th className="p-4">سررسید (شمسی)</th>
                <th className="p-4">وضعیت</th>
                <th className="p-4">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E2DA]">
              {scopedInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-[#F7F4EE]/60">
                  <td className="p-4">
                    <p className="font-mono-tabular font-bold text-[#F26B4F]">{inv.invoiceNumber}</p>
                    {inv.isSampleData && (
                      <span className="mt-0.5 inline-block rounded bg-[#F7F4EE] px-1.5 py-0.5 text-[10px] text-[#727780]">
                        داده نمایشی
                      </span>
                    )}
                  </td>
                  <td className="font-mono-tabular p-4 text-[#242B36]">{inv.orderCode}</td>
                  <td className="p-4 text-[#727780]">{inv.clientName}</td>
                  <td className="font-mono-tabular p-4 font-extrabold text-[#1F6B48]">
                    {formatCurrency(inv.total, inv.currency, marketConfig)}
                  </td>
                  <td className="font-mono-tabular p-4 text-[#727780]">
                    {formatJalaliDate(inv.dueDate, 'short', marketConfig)}
                  </td>
                  <td className="p-4 font-semibold text-[#242B36]">{inv.status}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewInvoice(inv)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-2.5 py-1.5 text-xs font-semibold text-[#242B36] hover:border-[#F26B4F]"
                      >
                        <FileText className="h-3.5 w-3.5 text-[#F26B4F]" />
                        <span>مشاهده و چاپ</span>
                      </button>
                      {inv.status !== 'پرداخت‌شده' && isOps && (
                        <button
                          type="button"
                          onClick={() => markInvoicePaid(inv.id)}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#DFEAE2] px-2.5 py-1.5 text-xs font-bold text-[#1F6B48] hover:bg-[#cde0d3]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>تأیید پرداخت</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {scopedInvoices.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-xs text-[#727780]">
                    فاکتوری برای این حساب صادر نشده است.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Invoice Modal */}
      {invModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#242B36]/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E8E2DA] pb-3">
              <h3 className="text-base font-extrabold text-[#242B36]">صدور پیش‌فاکتور جدید (تومان)</h3>
              <button
                type="button"
                onClick={() => setInvModal(false)}
                className="rounded-lg p-1 text-[#727780] hover:bg-[#F0EAE2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">سفارش مرتبط</label>
                <select
                  value={invForm.orderCode}
                  onChange={(e) => {
                    const ord = orders.find((o) => o.orderCode === e.target.value);
                    setInvForm({
                      ...invForm,
                      orderCode: e.target.value,
                      clientName: ord?.advertiserName || invForm.clientName,
                      subtotalToman: ord ? irrToToman(ord.price) : invForm.subtotalToman,
                    });
                  }}
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-xs text-[#242B36]"
                >
                  {orders.map((o) => (
                    <option key={o.id} value={o.orderCode}>
                      {o.orderCode} — {o.advertiserName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#727780]">مبلغ پایه (تومان)</label>
                  <input
                    type="number"
                    value={invForm.subtotalToman}
                    onChange={(e) => setInvForm({ ...invForm, subtotalToman: Number(e.target.value) })}
                    className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-xs text-[#242B36]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#727780]">هزینه خدمات (تومان)</label>
                  <input
                    type="number"
                    value={invForm.managementFeeToman}
                    onChange={(e) =>
                      setInvForm({ ...invForm, managementFeeToman: Number(e.target.value) })
                    }
                    className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-xs text-[#242B36]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">تاریخ سررسید</label>
                <input
                  type="date"
                  value={invForm.dueDate}
                  onChange={(e) => setInvForm({ ...invForm, dueDate: e.target.value })}
                  className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-xs text-[#242B36]"
                />
              </div>
              <div className="rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] p-3 text-xs">
                <div className="flex justify-between text-[#727780]">
                  <span>
                    {marketConfig.taxConfig.label} ({formatNumberFa(marketConfig.taxConfig.ratePercent)}٪):
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#242B36]">
                    {formatCurrency(previewTaxIrr, marketConfig.currency.baseCode, marketConfig)}
                  </span>
                </div>
                <div className="mt-1.5 flex justify-between font-extrabold text-[#1F6B48]">
                  <span>جمع کل پیش‌فاکتور:</span>
                  <span className="font-mono-tabular">
                    {formatCurrency(previewTotalIrr, marketConfig.currency.baseCode, marketConfig)}
                  </span>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setInvModal(false)}
                  className="rounded-xl border border-[#E8E2DA] px-4 py-2 text-xs font-semibold text-[#727780]"
                >
                  انصراف
                </button>
                <button
                  type="button"
                  onClick={() => {
                    createInvoice({
                      orderCode: invForm.orderCode,
                      clientName: invForm.clientName,
                      subtotal: tomanToIrr(invForm.subtotalToman),
                      managementFee: tomanToIrr(invForm.managementFeeToman),
                      dueDate: invForm.dueDate,
                    });
                    setInvModal(false);
                    setTab('invoices');
                  }}
                  className="brand-gradient rounded-xl px-4 py-2 text-xs font-bold text-white"
                >
                  صدور پیش‌فاکتور
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Invoice Preview Modal */}
      {previewInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#242B36]/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E8E2DA] pb-3">
              <div>
                <h3 className="font-mono-tabular text-base font-extrabold text-[#F26B4F]">
                  {previewInvoice.invoiceNumber}
                </h3>
                <p className="text-[11px] text-[#727780]">
                  تاریخ صدور: {formatJalaliDate(previewInvoice.issueDate, 'long', marketConfig)} · سررسید:{' '}
                  {formatJalaliDate(previewInvoice.dueDate, 'long', marketConfig)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewInvoice(null)}
                className="rounded-lg p-1 text-[#727780] hover:bg-[#F0EAE2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#727780]">صادرشده برای</span>
                <span className="font-bold text-[#242B36]">{previewInvoice.clientName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#727780]">کد سفارش</span>
                <span className="font-mono-tabular font-bold text-[#F26B4F]">
                  {previewInvoice.orderCode}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#727780]">مبلغ پایه رسانه</span>
                <span className="font-mono-tabular text-[#242B36]">
                  {formatCurrency(previewInvoice.subtotal, previewInvoice.currency, marketConfig)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#727780]">مدیریت کمپین و خدمات</span>
                <span className="font-mono-tabular text-[#242B36]">
                  {formatCurrency(previewInvoice.managementFee, previewInvoice.currency, marketConfig)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#727780]">{marketConfig.taxConfig.label}</span>
                <span className="font-mono-tabular text-[#242B36]">
                  {formatCurrency(previewInvoice.tax, previewInvoice.currency, marketConfig)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E8E2DA] pt-3 text-sm font-extrabold">
                <span className="text-[#242B36]">جمع کل قابل پرداخت</span>
                <div className="text-left">
                  <p className="font-mono-tabular text-[#1F6B48]">
                    {formatCurrency(previewInvoice.total, previewInvoice.currency, marketConfig)}
                  </p>
                  <p className="font-mono-tabular text-[11px] font-normal text-[#727780]">
                    معادل {formatNumberFa(previewInvoice.total)} ریال
                  </p>
                </div>
              </div>

              <div className="mt-3 rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] p-3 text-[11px]">
                <p className="font-bold text-[#242B36]">اطلاعات واریز شبا (نمونه):</p>
                <p className="mt-0.5 text-[#727780]">{marketConfig.paymentConfig.companyBankName}</p>
                <p className="font-mono-tabular mt-0.5 font-bold text-[#1F6B48]" dir="ltr">
                  {marketConfig.paymentConfig.companySheba}
                </p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="brand-gradient rounded-xl px-4 py-2 text-xs font-bold text-white"
              >
                چاپ / ذخیره PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
