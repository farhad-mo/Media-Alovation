import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ClipboardList, ArrowLeft, Download } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusLabel, getOrderStatusTone } from '../../components/common/StatusLabel';
import { EmptyState } from '../../components/common/EmptyState';
import {
  ORDER_STATUS_LABELS,
  ORDER_WORKFLOW_SEQUENCE,
  PAYMENT_METHOD_LABELS,
  exportToCsv,
  formatCurrency,
  formatJalaliDate,
  irrToToman,
} from '../../utils/formatters';
import { OrderWorkflowStatus } from '../../types';

export const OrdersPage: React.FC = () => {
  const { orders, currentUser, marketConfig, showToast } = useApp();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderWorkflowStatus>('all');

  const scopedOrders = useMemo(() => {
    let base = orders;
    if (currentUser.role === 'provider') {
      base = currentUser.providerId ? orders.filter((o) => o.providerId === currentUser.providerId) : [];
    } else if (currentUser.role === 'advertiser') {
      base = currentUser.advertiserId ? orders.filter((o) => o.advertiserId === currentUser.advertiserId) : [];
    }
    return base.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          o.orderCode.toLowerCase().includes(q) ||
          o.mediaName.toLowerCase().includes(q) ||
          o.advertiserName.toLowerCase().includes(q) ||
          o.campaignName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, currentUser, statusFilter, query]);

  const handleExport = () => {
    exportToCsv(
      'alovation-iran-orders.csv',
      [
        'کد سفارش',
        'کمپین',
        'رسانه',
        'سفارش‌دهنده',
        'ارائه‌دهنده',
        'مبلغ کل (تومان)',
        'مبلغ کل (ریال)',
        'کمیسیون (تومان)',
        'سهم خالص رسانه (تومان)',
        'تاریخ اجرا (شمسی)',
        'وضعیت سفارش',
        'وضعیت پرداخت',
        'نوع داده',
      ],
      scopedOrders.map((o) => [
        o.orderCode,
        o.campaignName,
        o.mediaName,
        o.advertiserName,
        o.providerName,
        irrToToman(o.price),
        o.price,
        irrToToman(o.commission),
        irrToToman(o.providerNet),
        formatJalaliDate(o.executionDate, 'short', marketConfig),
        ORDER_STATUS_LABELS[o.status],
        o.paymentStatus,
        o.isSampleData ? 'داده نمایشی' : 'ثبت کاربر',
      ])
    );
    showToast('success', 'فایل اکسل سفارش‌ها دانلود شد');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#242B36]">مدیریت سفارش‌ها و رزروها</h2>
          <p className="mt-1 text-xs text-[#727780]">
            پیگیری چرخه ۱۳ مرحله‌ای سفارش در بازار ایران از ثبت درخواست و پیش‌فاکتور تا تأیید اکران و تسویه ریالی
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute top-2.5 right-3 h-4 w-4 text-[#727780]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جست‌وجوی کد سفارش، رسانه یا مشتری..."
              className="w-64 rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] py-2 pr-9 pl-3 text-xs text-[#242B36]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-3 py-2 text-xs font-semibold text-[#242B36]"
          >
            <option value="all">همه وضعیت‌ها</option>
            {[...ORDER_WORKFLOW_SEQUENCE, 'Cancelled' as OrderWorkflowStatus].map((st) => (
              <option key={st} value={st}>
                {ORDER_STATUS_LABELS[st]}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-3.5 py-2 text-xs font-bold text-[#242B36] hover:border-[#F26B4F]"
          >
            <Download className="h-3.5 w-3.5 text-[#F26B4F]" />
            <span>خروجی CSV</span>
          </button>
        </div>
      </div>

      {scopedOrders.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="سفارشی یافت نشد"
          description="با تغییر فیلتر وضعیت یا عبارت جست‌وجو، سفارش‌های موجود را مشاهده کنید."
          actionLabel="نمایش همه سفارش‌ها"
          onAction={() => {
            setQuery('');
            setStatusFilter('all');
          }}
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] shadow-xs">
          <table className="w-full min-w-[960px] text-right text-xs">
            <thead>
              <tr className="border-b border-[#E8E2DA] bg-[#F7F4EE] text-[#727780]">
                <th className="p-4 font-bold">شناسه سفارش</th>
                <th className="p-4 font-bold">کمپین / رسانه</th>
                <th className="p-4 font-bold">طرفین قرارداد</th>
                <th className="p-4 font-bold">مبلغ کل / سهم خالص (تومان)</th>
                <th className="p-4 font-bold">تاریخ اجرا و وضعیت رزرو</th>
                <th className="p-4 font-bold">وضعیت سفارش و پرداخت</th>
                <th className="p-4 font-bold">جزئیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E2DA]">
              {scopedOrders.map((ord) => {
                const tone = getOrderStatusTone(ord.status);
                return (
                  <tr key={ord.id} className="hover:bg-[#F7F4EE]/60">
                    <td className="p-4">
                      <p className="font-mono-tabular font-extrabold text-[#F26B4F]">{ord.orderCode}</p>
                      {ord.isSampleData && (
                        <span className="mt-1 inline-block rounded bg-[#F7F4EE] px-1.5 py-0.5 text-[10px] font-semibold text-[#727780]">
                          داده نمایشی
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      <p className="font-bold text-[#242B36]">{ord.mediaName}</p>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-[#727780]">{ord.campaignName}</p>
                    </td>
                    <td className="p-4 text-[#242B36]">
                      <p className="font-medium">{ord.advertiserName}</p>
                      <p className="text-[11px] text-[#727780]">{ord.providerName}</p>
                    </td>
                    <td className="p-4">
                      <p className="font-mono-tabular font-extrabold text-[#1F6B48]">
                        {formatCurrency(ord.price, ord.currency, marketConfig)}
                      </p>
                      <p className="font-mono-tabular text-[11px] text-[#727780]">
                        خالص رسانه:{' '}
                        {formatCurrency(ord.providerNet ?? ord.price - ord.commission, ord.currency, marketConfig)}
                      </p>
                    </td>
                    <td className="p-4 text-[#242B36]">
                      <p className="font-mono-tabular">
                        اجرا: {formatJalaliDate(ord.executionDate, 'short', marketConfig)}
                      </p>
                      <p className="mt-0.5 text-[11px] font-semibold text-[#B45309]">
                        {ord.reservationType === 'temporary_hold'
                          ? 'رزرو موقت ظرفیت'
                          : ord.reservationType === 'confirmed'
                          ? 'رزرو قطعی‌شده'
                          : 'آزاد'}
                      </p>
                    </td>
                    <td className="p-4">
                      <StatusLabel
                        label={ORDER_STATUS_LABELS[ord.status]}
                        tone={tone.tone}
                        icon={tone.icon}
                      />
                      <p className="mt-1 text-[11px] font-medium text-[#727780]">
                        {ord.paymentStatus}
                        {ord.paymentMethod ? ` (${PAYMENT_METHOD_LABELS[ord.paymentMethod]})` : ''}
                      </p>
                    </td>
                    <td className="p-4">
                      <Link
                        to={`/app/orders/${ord.id}`}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-1.5 text-xs font-bold text-[#242B36] hover:border-[#F26B4F]"
                      >
                        <span>پرونده</span>
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
