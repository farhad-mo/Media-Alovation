import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowUpLeft, Tv, Megaphone, ClipboardList, Users, Building2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CATEGORY_LABELS, formatCurrency } from '../../utils/formatters';

export const GlobalSearchModal: React.FC = () => {
  const {
    globalSearchOpen,
    setGlobalSearchOpen,
    media,
    campaigns,
    orders,
    clients,
    providers,
    marketConfig,
  } = useApp();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        media: media.slice(0, 3),
        campaigns: campaigns.slice(0, 2),
        orders: orders.slice(0, 2),
        clients: clients.slice(0, 2),
        providers: providers.slice(0, 2),
      };
    }
    return {
      media: media
        .filter(
          (m) =>
            m.name.toLowerCase().includes(q) ||
            m.persianTitle.toLowerCase().includes(q) ||
            m.city.toLowerCase().includes(q) ||
            m.province.toLowerCase().includes(q) ||
            CATEGORY_LABELS[m.category].toLowerCase().includes(q)
        )
        .slice(0, 4),
      campaigns: campaigns
        .filter((c) => c.name.toLowerCase().includes(q) || c.brandName.toLowerCase().includes(q))
        .slice(0, 4),
      orders: orders
        .filter(
          (o) =>
            o.orderCode.toLowerCase().includes(q) ||
            o.mediaName.toLowerCase().includes(q) ||
            o.advertiserName.toLowerCase().includes(q)
        )
        .slice(0, 4),
      clients: clients
        .filter(
          (c) =>
            c.companyName.toLowerCase().includes(q) ||
            c.representative.toLowerCase().includes(q) ||
            c.city.toLowerCase().includes(q) ||
            c.province.toLowerCase().includes(q)
        )
        .slice(0, 4),
      providers: providers
        .filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.persianName.toLowerCase().includes(q) ||
            p.city.toLowerCase().includes(q)
        )
        .slice(0, 4),
    };
  }, [query, media, campaigns, orders, clients, providers]);

  if (!globalSearchOpen) return null;

  const go = (path: string) => {
    setGlobalSearchOpen(false);
    setQuery('');
    navigate(path);
  };

  const totalMatches =
    results.media.length +
    results.campaigns.length +
    results.orders.length +
    results.clients.length +
    results.providers.length;

  return (
    <div
      className="fixed inset-0 z-[95] flex items-start justify-center bg-[#242B36]/45 p-4 pt-16 backdrop-blur-sm"
      onClick={() => setGlobalSearchOpen(false)}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#E8E2DA] bg-[#F7F4EE] px-4 py-3.5">
          <Search className="h-5 w-5 shrink-0 text-[#F26B4F]" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جست‌وجو در رسانه‌ها، شهرها، کمپین‌ها، سفارش‌ها، مشتریان و ارائه‌دهندگان..."
            className="w-full bg-transparent text-sm text-[#242B36] placeholder:text-[#727780] focus:outline-none"
          />
          <button
            onClick={() => setGlobalSearchOpen(false)}
            className="rounded-lg p-1.5 text-[#727780] hover:bg-[#E8E2DA]/60 hover:text-[#242B36]"
            aria-label="بستن جست‌وجو"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[65vh] divide-y divide-[#E8E2DA] overflow-y-auto p-3">
          {totalMatches === 0 ? (
            <div className="py-10 text-center text-sm text-[#727780]">
              نتیجه‌ای برای «{query}» یافت نشد.
            </div>
          ) : (
            <>
              {results.media.length > 0 && (
                <div className="py-2">
                  <p className="px-2 pb-1.5 text-xs font-bold text-[#727780]">فرصت‌های تبلیغاتی</p>
                  {results.media.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => go(`/app/marketplace/${m.id}`)}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-right transition-colors hover:bg-[#F7F4EE]"
                    >
                      <div className="flex items-center gap-3">
                        <Tv className="h-4 w-4 text-[#F26B4F]" />
                        <div>
                          <p className="text-sm font-semibold text-[#242B36]">{m.name}</p>
                          <p className="text-xs text-[#727780]">
                            {m.providerName} · {m.province} / {m.city}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#1F6B48]">
                        {formatCurrency(m.basePrice, m.currency, marketConfig)}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {results.campaigns.length > 0 && (
                <div className="py-2">
                  <p className="px-2 pb-1.5 text-xs font-bold text-[#727780]">کمپین‌ها</p>
                  {results.campaigns.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => go('/app/campaigns')}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-right transition-colors hover:bg-[#F7F4EE]"
                    >
                      <div className="flex items-center gap-3">
                        <Megaphone className="h-4 w-4 text-[#FF963F]" />
                        <div>
                          <p className="text-sm font-semibold text-[#242B36]">{c.name}</p>
                          <p className="text-xs text-[#727780]">
                            {c.brandName} · {c.status}
                          </p>
                        </div>
                      </div>
                      <ArrowUpLeft className="h-4 w-4 text-[#727780]" />
                    </button>
                  ))}
                </div>
              )}

              {results.orders.length > 0 && (
                <div className="py-2">
                  <p className="px-2 pb-1.5 text-xs font-bold text-[#727780]">سفارش‌ها</p>
                  {results.orders.map((o) => (
                    <button
                      key={o.id}
                      onClick={() => go(`/app/orders/${o.id}`)}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-right transition-colors hover:bg-[#F7F4EE]"
                    >
                      <div className="flex items-center gap-3">
                        <ClipboardList className="h-4 w-4 text-[#1F6B48]" />
                        <div>
                          <p className="font-mono-tabular text-sm font-semibold text-[#242B36]">
                            {o.orderCode}
                          </p>
                          <p className="text-xs text-[#727780]">
                            {o.mediaName} · {o.advertiserName}
                          </p>
                        </div>
                      </div>
                      <ArrowUpLeft className="h-4 w-4 text-[#727780]" />
                    </button>
                  ))}
                </div>
              )}

              {results.clients.length > 0 && (
                <div className="py-2">
                  <p className="px-2 pb-1.5 text-xs font-bold text-[#727780]">مشتریان (CRM)</p>
                  {results.clients.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => go('/app/crm')}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-right transition-colors hover:bg-[#F7F4EE]"
                    >
                      <div className="flex items-center gap-3">
                        <Users className="h-4 w-4 text-[#F26B4F]" />
                        <div>
                          <p className="text-sm font-semibold text-[#242B36]">{c.companyName}</p>
                          <p className="text-xs text-[#727780]">
                            {c.representative} · {c.province} / {c.city}
                          </p>
                        </div>
                      </div>
                      <ArrowUpLeft className="h-4 w-4 text-[#727780]" />
                    </button>
                  ))}
                </div>
              )}

              {results.providers.length > 0 && (
                <div className="py-2">
                  <p className="px-2 pb-1.5 text-xs font-bold text-[#727780]">ارائه‌دهندگان رسانه</p>
                  {results.providers.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => go('/app/admin')}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-right transition-colors hover:bg-[#F7F4EE]"
                    >
                      <div className="flex items-center gap-3">
                        <Building2 className="h-4 w-4 text-[#9A6B0E]" />
                        <div>
                          <p className="text-sm font-semibold text-[#242B36]">{p.persianName}</p>
                          <p className="text-xs text-[#727780]">
                            {p.province} · {p.city}
                          </p>
                        </div>
                      </div>
                      <ArrowUpLeft className="h-4 w-4 text-[#727780]" />
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
