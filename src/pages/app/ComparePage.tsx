import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeftRight, Trash2, Star, Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EmptyState } from '../../components/common/EmptyState';
import { MediaVisual } from '../../components/common/MediaVisual';
import {
  CATEGORY_LABELS,
  formatCompactNumber,
  formatCurrency,
  formatNumberFa,
} from '../../utils/formatters';

export const ComparePage: React.FC = () => {
  const { media, compareIds, toggleCompare, clearCompare, marketConfig } = useApp();
  const navigate = useNavigate();
  const selected = media.filter((m) => compareIds.includes(m.id));

  if (selected.length === 0) {
    return (
      <EmptyState
        icon={ArrowLeftRight}
        title="لیست مقایسه خالی است"
        description="از بازار رسانه‌ها حداکثر ۴ رسانه را برای مقایسه مشخصات فنی، مخاطبان و تعرفه تومانی انتخاب کنید."
        actionLabel="بازگشت به بازار رسانه‌ها"
        onAction={() => navigate('/app/marketplace')}
      />
    );
  }

  const rows: { label: string; render: (m: (typeof selected)[0]) => React.ReactNode }[] = [
    { label: 'نوع رسانه', render: (m) => CATEGORY_LABELS[m.category] },
    {
      label: 'استان، شهر و فرودگاه',
      render: (m) => m.airportName ? `${m.airportName} (${m.city})` : `${m.province} · ${m.city}`,
    },
    {
      label: 'مخاطبان ماهانه',
      render: (m) => (
        <span className="font-bold text-[#242B36]">
          {formatCompactNumber(m.monthlyAudience)} ({m.audienceType})
        </span>
      ),
    },
    {
      label: 'تعرفه پایه (تومان)',
      render: (m) => (
        <span className="font-extrabold text-[#1F6B48]">
          {formatCurrency(m.basePrice, m.currency, marketConfig)} / {m.pricingUnit}
        </span>
      ),
    },
    { label: 'نوع جایگاه', render: (m) => m.placementType },
    { label: 'مدت نمایش', render: (m) => m.displayDuration },
    { label: 'زمان دسترسی', render: (m) => m.availableWindow },
    {
      label: 'مشخصات فنی و فرمت',
      render: (m) => (
        <span className="text-xs text-[#242B36]">
          {m.dimensions} · <span className="font-latin">{m.fileFormat}</span>
        </span>
      ),
    },
    {
      label: 'امتیاز ارزیابی',
      render: (m) => (
        <span className="inline-flex items-center gap-1 font-bold text-[#9A6B0E]">
          <Star className="h-3.5 w-3.5 fill-[#F4CB69] text-[#F4CB69]" />
          {formatNumberFa(m.rating)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#242B36]">مقایسه رسانه‌های منتخب ایران</h2>
          <p className="mt-1 text-xs text-[#727780]">
            بررسی هم‌زمان مشخصات فنی، مخاطبان و تعرفه تومانی تا ۴ رسانه
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            to="/app/marketplace"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-3.5 py-2 text-xs font-bold text-[#242B36] hover:bg-[#F0EAE2]"
          >
            <Plus className="h-3.5 w-3.5 text-[#F26B4F]" />
            <span>افزودن رسانه</span>
          </Link>
          <button
            type="button"
            onClick={clearCompare}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C23B32]/30 bg-[#F8DED5]/50 px-3.5 py-2 text-xs font-bold text-[#C23B32]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>پاک‌کردن لیست</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] shadow-xs">
        <table className="w-full min-w-[760px] text-right text-xs">
          <thead>
            <tr className="border-b border-[#E8E2DA] bg-[#F7F4EE]">
              <th className="w-44 p-4 font-bold text-[#727780]">شاخص مقایسه</th>
              {selected.map((item) => (
                <th key={item.id} className="p-4 align-top">
                  <div className="space-y-3">
                    <MediaVisual media={item} className="h-28 w-full rounded-xl" />
                    <div>
                      <Link
                        to={`/app/marketplace/${item.id}`}
                        className="text-sm font-extrabold text-[#242B36] hover:text-[#F26B4F]"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 text-[11px] font-medium text-[#727780]">
                        {item.providerName}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleCompare(item.id)}
                      className="text-[11px] font-bold text-[#C23B32] hover:underline"
                    >
                      حذف از مقایسه
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8E2DA]">
            {rows.map((row) => (
              <tr key={row.label} className="hover:bg-[#F7F4EE]/65">
                <td className="p-4 font-bold text-[#727780]">{row.label}</td>
                {selected.map((item) => (
                  <td key={item.id} className="p-4 text-[#242B36]">
                    {row.render(item)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
