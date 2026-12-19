import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  exportToCsv,
  formatCompactTomanNumber,
  formatCurrency,
  formatNumberFa,
  irrToToman,
} from '../../utils/formatters';

const LIGHT_TOOLTIP_STYLE: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  border: '1px solid #E8E2DA',
  borderRadius: '12px',
  color: '#242B36',
  fontSize: '12px',
  boxShadow: '0 8px 24px rgba(36, 43, 54, 0.08)',
};

export const ReportsPage: React.FC = () => {
  const { media, providers, campaigns, orders, clients, transactions, marketConfig } = useApp();
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '12m' | 'custom'>('90d');
  const [activeTab, setActiveTab] = useState<
    'marketplace' | 'campaigns' | 'financial' | 'providers' | 'advertisers'
  >('financial');

  const multiplier = timeRange === '7d' ? 0.25 : timeRange === '30d' ? 0.55 : timeRange === '90d' ? 1 : 1.8;

  const activeOrders = useMemo(() => orders.filter((o) => o.status !== 'Cancelled'), [orders]);

  const gmv = useMemo(() => activeOrders.reduce((s, o) => s + o.price, 0), [activeOrders]);

  const commissionRev = useMemo(
    () => activeOrders.reduce((s, o) => s + o.commission, 0),
    [activeOrders]
  );

  const serviceRev = useMemo(
    () =>
      transactions
        .filter((t) => t.type === 'هزینه مدیریت کمپین' || t.type === 'تولید محتوا')
        .reduce((s, t) => s + t.amount, 0),
    [transactions]
  );

  const totalPlatformRev = commissionRev + serviceRev;

  const financialSeries = useMemo(() => {
    const baseGmv = Math.max(gmv, 1_500_000_000);
    const baseRev = Math.max(totalPlatformRev, 220_000_000);
    return [
      { period: 'تیر ۱۴۰۵', gmv: Math.round(baseGmv * 0.45 * multiplier), revenue: Math.round(baseRev * 0.45 * multiplier) },
      { period: 'مرداد ۱۴۰۵', gmv: Math.round(baseGmv * 0.62 * multiplier), revenue: Math.round(baseRev * 0.62 * multiplier) },
      { period: 'شهریور ۱۴۰۵', gmv: Math.round(baseGmv * 0.78 * multiplier), revenue: Math.round(baseRev * 0.78 * multiplier) },
      { period: 'مهر ۱۴۰۵', gmv: Math.round(baseGmv * 0.88 * multiplier), revenue: Math.round(baseRev * 0.88 * multiplier) },
      { period: 'آبان ۱۴۰۵', gmv: Math.round(baseGmv * 0.94 * multiplier), revenue: Math.round(baseRev * 0.94 * multiplier) },
      { period: 'آذر ۱۴۰۵', gmv: Math.round(baseGmv * multiplier), revenue: Math.round(baseRev * multiplier) },
    ];
  }, [gmv, totalPlatformRev, multiplier]);

  const avgMediaPrice = Math.round(
    media.reduce((s, m) => s + m.basePrice, 0) / (media.length || 1)
  );

  const completionRate = useMemo(() => {
    if (campaigns.length === 0) return 0;
    const completedOrActive = campaigns.filter(
      (c) => c.status === 'تکمیل‌شده' || c.status === 'در حال اجرا'
    ).length;
    return Math.round((completedOrActive / campaigns.length) * 100);
  }, [campaigns]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#242B36]">گزارش‌ها و تحلیل‌های بازار ایران</h2>
          <p className="mt-1 text-xs text-[#727780]">
            تحلیل عملکرد بازارگاه رسانه‌های هوانوردی ایران، کمپین‌ها، شاخص‌های ریالی/تومانی و عملکرد اعضا (بر پایه داده‌های نمایشی و ثبت‌شده)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as typeof timeRange)}
            className="rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-3 py-2 text-xs font-semibold text-[#242B36]"
          >
            <option value="7d">۷ روز گذشته</option>
            <option value="30d">۳۰ روز گذشته</option>
            <option value="90d">۹۰ روز گذشته</option>
            <option value="12m">۱۲ ماه گذشته</option>
            <option value="custom">بازه سفارشی</option>
          </select>
          <button
            type="button"
            onClick={() =>
              exportToCsv(
                'alovation-iran-analytics.csv',
                ['ماه (شمسی)', 'GMV (تومان)', 'GMV (ریال)', 'درآمد پلتفرم (تومان)'],
                financialSeries.map((r) => [r.period, irrToToman(r.gmv), r.gmv, irrToToman(r.revenue)])
              )
            }
            className="brand-gradient inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm"
          >
            <Download className="h-3.5 w-3.5" />
            <span>خروجی گزارش CSV</span>
          </button>
        </div>
      </div>

      {/* 5 Analytical Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {[
          { key: 'financial', label: 'تحلیل مالی' },
          { key: 'marketplace', label: 'تحلیل بازارگاه ایران' },
          { key: 'campaigns', label: 'تحلیل کمپین‌ها' },
          { key: 'providers', label: 'عملکرد ارائه‌دهندگان' },
          { key: 'advertisers', label: 'عملکرد تبلیغ‌دهندگان' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setActiveTab(t.key as typeof activeTab)}
            className={`shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              activeTab === t.key
                ? 'bg-[#242B36] text-white'
                : 'border border-[#E8E2DA] bg-[#FFFFFF] text-[#727780] hover:text-[#242B36]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'financial' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5 shadow-xs">
              <p className="text-xs font-medium text-[#727780]">ارزش کل معاملات (GMV)</p>
              <p className="font-mono-tabular mt-2 text-2xl font-extrabold text-[#242B36]">
                {formatCurrency(gmv, marketConfig.currency.baseCode, marketConfig)}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5 shadow-xs">
              <p className="text-xs font-medium text-[#727780]">درآمد کمیسیون سفارش‌ها</p>
              <p className="font-mono-tabular mt-2 text-2xl font-extrabold text-[#1F6B48]">
                {formatCurrency(commissionRev, marketConfig.currency.baseCode, marketConfig)}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5 shadow-xs">
              <p className="text-xs font-medium text-[#727780]">میانگین ارزش سفارش (AOV)</p>
              <p className="font-mono-tabular mt-2 text-2xl font-extrabold text-[#F26B4F]">
                {formatCurrency(
                  Math.round(gmv / Math.max(1, activeOrders.length)),
                  marketConfig.currency.baseCode,
                  marketConfig
                )}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5 shadow-xs">
              <p className="text-xs font-medium text-[#727780]">درآمد کل ثبت‌شده پلتفرم</p>
              <p className="font-mono-tabular mt-2 text-2xl font-extrabold text-[#8D540B]">
                {formatCurrency(totalPlatformRev, marketConfig.currency.baseCode, marketConfig)}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5 shadow-xs">
            <h3 className="mb-4 text-sm font-extrabold text-[#242B36]">
              مقایسه GMV و درآمد پلتفرم در ماه‌های شمسی (بر حسب تومان)
            </h3>
            <div className="h-72 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={financialSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8E2DA" />
                  <XAxis dataKey="period" stroke="#727780" fontSize={11} />
                  <YAxis
                    stroke="#727780"
                    fontSize={11}
                    tickFormatter={(v) => formatCompactTomanNumber(Number(v))}
                  />
                  <Tooltip
                    contentStyle={LIGHT_TOOLTIP_STYLE}
                    formatter={(v) => [
                      formatCurrency(Number(v ?? 0), marketConfig.currency.baseCode, marketConfig),
                      'مبلغ',
                    ]}
                  />
                  <Line type="monotone" dataKey="gmv" name="GMV" stroke="#F26B4F" strokeWidth={3} dot={{ r: 4 }} />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    name="درآمد پلتفرم"
                    stroke="#242B36"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'marketplace' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5 shadow-xs">
            <p className="text-xs font-medium text-[#727780]">رسانه‌های فعال ایران</p>
            <p className="font-mono-tabular mt-2 text-2xl font-extrabold text-[#242B36]">
              {formatNumberFa(media.filter((m) => m.active).length)}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5 shadow-xs">
            <p className="text-xs font-medium text-[#727780]">تعداد ارائه‌دهندگان نمونه</p>
            <p className="font-mono-tabular mt-2 text-2xl font-extrabold text-[#F26B4F]">
              {formatNumberFa(providers.length)}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5 shadow-xs">
            <p className="text-xs font-medium text-[#727780]">میانگین تعرفه پایه</p>
            <p className="font-mono-tabular mt-2 text-2xl font-extrabold text-[#1F6B48]">
              {formatCurrency(avgMediaPrice, marketConfig.currency.baseCode, marketConfig)}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5 shadow-xs">
            <p className="text-xs font-medium text-[#727780]">سفارش‌های فعال و تکمیل‌شده</p>
            <p className="font-mono-tabular mt-2 text-2xl font-extrabold text-[#8D540B]">
              {formatNumberFa(activeOrders.length)}
            </p>
          </div>
        </div>
      )}

      {activeTab === 'campaigns' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5 shadow-xs">
            <p className="text-xs font-medium text-[#727780]">کل کمپین‌ها</p>
            <p className="font-mono-tabular mt-2 text-2xl font-extrabold text-[#242B36]">
              {formatNumberFa(campaigns.length)}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5 shadow-xs">
            <p className="text-xs font-medium text-[#727780]">مجموع بودجه کمپین‌ها</p>
            <p className="font-mono-tabular mt-2 text-2xl font-extrabold text-[#1F6B48]">
              {formatCurrency(
                campaigns.reduce((s, c) => s + c.finalTotal, 0),
                marketConfig.currency.baseCode,
                marketConfig
              )}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5 shadow-xs">
            <p className="text-xs font-medium text-[#727780]">میانگین هزینه کمپین</p>
            <p className="font-mono-tabular mt-2 text-2xl font-extrabold text-[#F26B4F]">
              {formatCurrency(
                Math.round(campaigns.reduce((s, c) => s + c.finalTotal, 0) / Math.max(1, campaigns.length)),
                marketConfig.currency.baseCode,
                marketConfig
              )}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5 shadow-xs">
            <p className="text-xs font-medium text-[#727780]">نرخ کمپین‌های فعال و تکمیل‌شده</p>
            <p className="font-mono-tabular mt-2 text-2xl font-extrabold text-[#1F6B48]">
              {formatNumberFa(completionRate)}٪
            </p>
          </div>
        </div>
      )}

      {activeTab === 'providers' && (
        <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5 shadow-xs">
          <h3 className="mb-4 text-sm font-extrabold text-[#242B36]">
            عملکرد درآمدی ارائه‌دهندگان رسانه در ایران (داده نمایشی)
          </h3>
          <div className="h-72 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={providers}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E2DA" />
                <XAxis dataKey="city" stroke="#727780" fontSize={11} />
                <YAxis
                  stroke="#727780"
                  fontSize={11}
                  tickFormatter={(v) => formatCompactTomanNumber(Number(v))}
                />
                <Tooltip
                  contentStyle={LIGHT_TOOLTIP_STYLE}
                  formatter={(v) => [
                    formatCurrency(Number(v ?? 0), marketConfig.currency.baseCode, marketConfig),
                    'درآمد',
                  ]}
                />
                <Bar dataKey="totalRevenue" name="درآمد (تومان)" fill="#F26B4F" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeTab === 'advertisers' && (
        <div className="overflow-x-auto rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] shadow-xs">
          <table className="w-full min-w-[640px] text-right text-xs">
            <thead>
              <tr className="border-b border-[#E8E2DA] bg-[#F0EAE2]/70 text-[#727780]">
                <th className="p-4">تبلیغ‌دهنده</th>
                <th className="p-4">استان / شهر</th>
                <th className="p-4">تعداد کمپین</th>
                <th className="p-4">ارزش قراردادها (تومان)</th>
                <th className="p-4">وضعیت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E2DA]">
              {clients.map((c) => (
                <tr key={c.id} className="hover:bg-[#F7F4EE]/60">
                  <td className="p-4 font-bold text-[#242B36]">{c.companyName}</td>
                  <td className="p-4 text-[#727780]">
                    {c.province}، {c.city}
                  </td>
                  <td className="font-mono-tabular p-4 font-bold text-[#F26B4F]">
                    {formatNumberFa(c.campaignsCount)}
                  </td>
                  <td className="font-mono-tabular p-4 font-extrabold text-[#1F6B48]">
                    {formatCurrency(c.contractValue, c.currency, marketConfig)}
                  </td>
                  <td className="p-4 font-semibold text-[#242B36]">{c.relationshipStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
