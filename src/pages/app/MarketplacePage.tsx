import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  LayoutGrid,
  List,
  Star,
  ArrowLeftRight,
  SlidersHorizontal,
  X,
  FileQuestion,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Check,
  Layers,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MediaVisual } from '../../components/common/MediaVisual';
import { StatusLabel, getVerificationTone } from '../../components/common/StatusLabel';
import { EmptyState } from '../../components/common/EmptyState';
import { IRAN_PROVINCES_CITIES } from '../../config/marketConfig';
import {
  ADVERTISER_SEGMENTS,
  ALL_MEDIA_CATEGORIES,
  CATEGORY_LABELS,
  COOPERATION_LABELS,
  VERIFICATION_LABELS,
  formatCompactNumber,
  formatCurrency,
  formatNumberFa,
  tomanToIrr,
} from '../../utils/formatters';
import { MediaItem } from '../../types';

interface MarketplacePageProps {
  isPublic?: boolean;
}

const MAX_BUDGET_TOMAN = 500_000_000;

export const MarketplacePage: React.FC<MarketplacePageProps> = ({ isPublic = false }) => {
  const { media, compareIds, toggleCompare, createRFQ, currentUser, showToast, marketConfig } = useApp();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialCat = searchParams.get('category') || 'all';
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>(initialCat);
  const [province, setProvince] = useState('all');
  const [city, setCity] = useState('all');
  const [audienceFilter, setAudienceFilter] = useState('all');
  const [industryFilter, setIndustryFilter] = useState('all');
  const [budgetMaxToman, setBudgetMaxToman] = useState<number>(MAX_BUDGET_TOMAN);
  const [verification, setVerification] = useState('all');
  const [cooperation, setCooperation] = useState('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'audience'>('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(true);
  const [page, setPage] = useState(1);
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const catMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const paramCat = searchParams.get('category') || 'all';
    setCategory(paramCat);
    setPage(1);
  }, [searchParams]);

  useEffect(() => {
    if (!catMenuOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (catMenuRef.current && !catMenuRef.current.contains(e.target as Node)) {
        setCatMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCatMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [catMenuOpen]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    media.forEach((m) => {
      counts[m.category] = (counts[m.category] || 0) + 1;
    });
    return counts;
  }, [media]);

  const [rfqTarget, setRfqTarget] = useState<MediaItem | null>(null);
  const [rfqForm, setRfqForm] = useState({
    title: '',
    companyName: currentUser.organization,
    suggestedBudgetToman: 50_000_000,
    executionDate: '2027-01-21',
    description: '',
  });

  const provinces = useMemo(() => IRAN_PROVINCES_CITIES.map((p) => p.province), []);
  const cities = useMemo(() => {
    if (province !== 'all') {
      return IRAN_PROVINCES_CITIES.find((p) => p.province === province)?.cities || [];
    }
    return Array.from(new Set(media.map((m) => m.city)));
  }, [media, province]);

  const budgetMaxIrr = tomanToIrr(budgetMaxToman);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = media.filter((m) => {
      if (!m.active) return false;
      if (q) {
        const hit =
          m.name.toLowerCase().includes(q) ||
          m.persianTitle.toLowerCase().includes(q) ||
          m.providerName.toLowerCase().includes(q) ||
          m.city.toLowerCase().includes(q) ||
          m.province.toLowerCase().includes(q) ||
          (m.airportName || '').toLowerCase().includes(q) ||
          m.description.toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (category !== 'all' && m.category !== category) return false;
      if (province !== 'all' && m.province !== province) return false;
      if (city !== 'all' && m.city !== city) return false;
      if (audienceFilter !== 'all' && !m.audienceType.includes(audienceFilter)) return false;
      if (industryFilter !== 'all' && !m.targetIndustries.includes(industryFilter)) return false;
      if (m.basePrice > budgetMaxIrr) return false;
      if (verification !== 'all' && m.verificationStatus !== verification) return false;
      if (cooperation !== 'all' && m.cooperationType !== cooperation) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return a.basePrice - b.basePrice;
      if (sortBy === 'price_desc') return b.basePrice - a.basePrice;
      if (sortBy === 'audience') return b.monthlyAudience - a.monthlyAudience;
      return Number(b.featured) - Number(a.featured) || b.rating - a.rating;
    });
  }, [
    media,
    query,
    category,
    province,
    city,
    audienceFilter,
    industryFilter,
    budgetMaxIrr,
    verification,
    cooperation,
    sortBy,
  ]);

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const resetFilters = () => {
    setQuery('');
    setCategory('all');
    setProvince('all');
    setCity('all');
    setAudienceFilter('all');
    setIndustryFilter('all');
    setBudgetMaxToman(MAX_BUDGET_TOMAN);
    setVerification('all');
    setCooperation('all');
    setPage(1);
  };

  const openRfqModal = (item: MediaItem) => {
    setRfqTarget(item);
    setRfqForm({
      title: `درخواست پیش‌فاکتور ${item.name}`,
      companyName: currentUser.organization,
      suggestedBudgetToman: Math.round(item.basePrice / 10),
      executionDate: '2027-01-21',
      description: '',
    });
  };

  const submitQuickRfq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rfqTarget) return;
    if (!rfqForm.title.trim() || !rfqForm.description.trim()) {
      showToast('error', 'عنوان درخواست و توضیحات الزامی است');
      return;
    }
    createRFQ({
      title: rfqForm.title,
      companyName: rfqForm.companyName,
      advertiserId: currentUser.advertiserId || 'adv-1',
      campaignType: CATEGORY_LABELS[rfqTarget.category],
      mediaIds: [rfqTarget.id],
      mediaNames: [rfqTarget.name],
      providerId: rfqTarget.providerId,
      providerName: rfqTarget.providerName,
      currency: marketConfig.currency.baseCode,
      suggestedBudget: tomanToIrr(rfqForm.suggestedBudgetToman) || rfqTarget.basePrice,
      executionDate: rfqForm.executionDate,
      description: rfqForm.description,
    });
    setRfqTarget(null);
  };

  return (
    <div className={isPublic ? 'mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8' : 'space-y-6'}>
      <div className="flex flex-col justify-between gap-4 border-b border-[#E8E2DA] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-extrabold text-[#F26B4F]">
            بازارگاه تبلیغات هوانوردی ایران · تعرفه‌ها به تومان
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#242B36] sm:text-3xl">
            فرصت‌های تبلیغاتی صنعت هوانوردی ایران
          </h1>
          <p className="mt-2 text-sm text-[#727780]">
            {isPublic
              ? 'ظرفیت‌های تبلیغاتی فرودگاه‌ها، مجلات داخل پرواز، سالن‌های CIP و رسانه‌های تخصصی کشور را بررسی و مقایسه کنید.'
              : 'ظرفیت‌های نمایشی فرودگاه‌ها، مجلات داخل پرواز، سالن‌های CIP و رسانه‌های تخصصی کشور را مقایسه و استعلام کنید.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Custom Rounded Category Dropdown */}
          <div ref={catMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setCatMenuOpen((v) => !v)}
              aria-haspopup="listbox"
              aria-expanded={catMenuOpen}
              className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-150 ${
                catMenuOpen || category !== 'all'
                  ? 'border-[#F26B4F]/60 bg-[#FFF8F3] text-[#242B36] shadow-[0_6px_16px_-8px_rgba(242,107,79,0.45)]'
                  : 'border-[#E8E2DA] bg-[#FFFFFF] text-[#242B36] hover:bg-[#F0EAE2]'
              }`}
            >
              <Layers className="h-3.5 w-3.5 shrink-0 text-[#F26B4F]" />
              <span className="max-w-[160px] truncate">
                {category === 'all'
                  ? 'همه دسته‌بندی‌ها'
                  : CATEGORY_LABELS[category as keyof typeof CATEGORY_LABELS] || category}
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 text-[#727780] transition-transform duration-150 ${
                  catMenuOpen ? 'rotate-180 text-[#F26B4F]' : ''
                }`}
              />
            </button>

            {catMenuOpen && (
              <div
                role="listbox"
                aria-label="انتخاب دسته‌بندی رسانه"
                className="absolute right-0 top-[calc(100%+8px)] z-30 w-72 overflow-hidden rounded-2xl border border-[#E6DDD3] bg-[#FFFFFF] shadow-[0_22px_50px_-14px_rgba(22,32,44,0.22)] sm:left-0 sm:right-auto"
              >
                <div className="flex items-center justify-between border-b border-[#EFE8DF] bg-[#FAF6F0] px-4 py-2.5 text-[11px]">
                  <span className="font-bold text-[#242B36]">انتخاب دسته‌بندی</span>
                  <span className="text-[#727780] tabular-nums">
                    {formatNumberFa(ALL_MEDIA_CATEGORIES.length)} گروه
                  </span>
                </div>
                <div className="max-h-[340px] space-y-0.5 overflow-y-auto p-1.5">
                  <button
                    type="button"
                    role="option"
                    aria-selected={category === 'all'}
                    onClick={() => {
                      setCategory('all');
                      setPage(1);
                      setCatMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-right text-xs transition-colors duration-150 ${
                      category === 'all'
                        ? 'bg-[#FDF0E6] font-bold text-[#D95922]'
                        : 'font-medium text-[#242B36] hover:bg-[#FAF5EE]'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {category === 'all' ? (
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#E2622B]" />
                      ) : (
                        <span className="h-3.5 w-3.5 shrink-0" />
                      )}
                      <span>همه دسته‌بندی‌ها</span>
                    </span>
                    <span className="text-[11px] text-[#727780] tabular-nums">
                      {formatNumberFa(media.length)}
                    </span>
                  </button>

                  <div className="mx-2 my-1 border-t border-[#F0EAE2]" />

                  {ALL_MEDIA_CATEGORIES.map((cat) => {
                    const active = category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => {
                          setCategory(cat);
                          setPage(1);
                          setCatMenuOpen(false);
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-right text-xs transition-colors duration-150 ${
                          active
                            ? 'bg-[#FDF0E6] font-bold text-[#D95922]'
                            : 'font-medium text-[#242B36] hover:bg-[#FAF5EE]'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          {active ? (
                            <Check className="h-3.5 w-3.5 shrink-0 text-[#E2622B]" />
                          ) : (
                            <span className="h-3.5 w-3.5 shrink-0" />
                          )}
                          <span className="truncate">{CATEGORY_LABELS[cat]}</span>
                        </span>
                        <span className="shrink-0 text-[11px] text-[#727780] tabular-nums">
                          {formatNumberFa(categoryCounts[cat] || 0)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {compareIds.length > 0 && (
            <button
              type="button"
              onClick={() => navigate('/app/compare')}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-[#1F6B48]/30 bg-[#DFEAE2] px-3.5 py-2 text-xs font-bold text-[#1F6B48]"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              <span>مقایسه ({formatNumberFa(compareIds.length)})</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#242B36] hover:bg-[#F0EAE2]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#F26B4F]" />
            <span>{showFilters ? 'بستن فیلترها' : 'نمایش فیلترها'}</span>
          </button>
          <div className="flex items-center rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] p-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`rounded-lg p-1.5 ${
                viewMode === 'grid' ? 'bg-[#F26B4F] text-white' : 'text-[#727780]'
              }`}
              aria-label="نمای شبکه‌ای"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`rounded-lg p-1.5 ${
                viewMode === 'list' ? 'bg-[#F26B4F] text-white' : 'text-[#727780]'
              }`}
              aria-label="نمای فهرستی"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Search & Multi-Facet Filter Bar */}
      {showFilters && (
        <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5 shadow-xs">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-[#727780]">جست‌وجوی متنی</label>
              <div className="relative">
                <Search className="absolute top-3 right-3 h-4 w-4 text-[#727780]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="نام رسانه، فرودگاه (مهرآباد، امام، کیش...) یا شهر..."
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] py-2.5 pr-9 pl-3 text-xs text-[#242B36] placeholder:text-[#727780] focus:border-[#F26B4F] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#727780]">استان</label>
              <select
                value={province}
                onChange={(e) => {
                  setProvince(e.target.value);
                  setCity('all');
                  setPage(1);
                }}
                className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#242B36]"
              >
                <option value="all">همه استان‌های ایران</option>
                {provinces.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#727780]">شهر</label>
              <select
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#242B36]"
              >
                <option value="all">همه شهرها</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#727780]">نوع مخاطب</label>
              <select
                value={audienceFilter}
                onChange={(e) => setAudienceFilter(e.target.value)}
                className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#242B36]"
              >
                <option value="all">همه مخاطبان</option>
                <option value="مسافران">مسافران پروازی</option>
                <option value="مدیران">مدیران و تصمیم‌گیران B2B</option>
                <option value="دانشجویان">دانشجویان و مراکز آموزشی</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#727780]">صنعت تبلیغ‌دهنده</label>
              <select
                value={industryFilter}
                onChange={(e) => setIndustryFilter(e.target.value)}
                className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#242B36]"
              >
                <option value="all">همه صنایع و اصناف</option>
                {ADVERTISER_SEGMENTS.map((ind) => (
                  <option key={ind} value={ind}>
                    {ind}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#727780]">وضعیت تأیید</label>
              <select
                value={verification}
                onChange={(e) => setVerification(e.target.value)}
                className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#242B36]"
              >
                <option value="all">همه وضعیت‌ها</option>
                <option value="verified">تأییدشده</option>
                <option value="under_review">در حال بررسی</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#727780]">نحوه همکاری</label>
              <select
                value={cooperation}
                onChange={(e) => setCooperation(e.target.value)}
                className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#242B36]"
              >
                <option value="all">همه روش‌ها</option>
                {Object.entries(COOPERATION_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#E8E2DA] pt-4">
            <div className="flex items-center gap-4">
              <label className="text-xs font-medium text-[#727780]">
                سقف بودجه:{' '}
                <span className="font-extrabold text-[#1F6B48]">
                  {formatCurrency(budgetMaxIrr, 'IRR', marketConfig)}
                </span>
              </label>
              <input
                type="range"
                min={10_000_000}
                max={MAX_BUDGET_TOMAN}
                step={10_000_000}
                value={budgetMaxToman}
                onChange={(e) => setBudgetMaxToman(Number(e.target.value))}
                className="w-44 accent-[#F26B4F]"
              />
            </div>

            <div className="flex items-center gap-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-1.5 text-xs font-medium text-[#242B36]"
              >
                <option value="featured">مرتب‌سازی: منتخب و امتیاز</option>
                <option value="price_asc">کمترین تعرفه</option>
                <option value="price_desc">بیشترین تعرفه</option>
                <option value="audience">بیشترین مخاطب ماهانه</option>
              </select>
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-bold text-[#F26B4F] hover:underline"
              >
                پاک‌کردن فیلترها
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#727780]">
        <span>
          نمایش <strong className="text-[#242B36]">{formatNumberFa(filtered.length)}</strong> فرصت تبلیغاتی در بازار ایران
        </span>
        {!isPublic && (
          <span className="text-[11px] text-[#B45309]">
            رکوردهای دارای برچسب «داده نمایشی» صرفاً نمونه آزمایشی هستند.
          </span>
        )}
      </div>

      {paginated.length === 0 ? (
        <EmptyState
          icon={Search}
          title="رسانه‌ای با این فیلترها یافت نشد"
          description="فیلتر استان، شهر یا سقف بودجه تومانی را تغییر دهید تا گزینه‌های بیشتری نمایش داده شوند."
          actionLabel="بازنشانی فیلترها"
          onAction={resetFilters}
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {paginated.map((item) => {
            const vTone = getVerificationTone(item.verificationStatus);
            const isCompared = compareIds.includes(item.id);
            const detailPath = isPublic ? `/marketplace/${item.id}` : `/app/marketplace/${item.id}`;
            return (
              <div
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#F26B4F]/50 hover:shadow-md"
              >
                <Link to={detailPath} className="relative block">
                  <MediaVisual media={item} className="h-52 w-full" />
                  {!isPublic && item.isSampleData && (
                    <span className="absolute top-3 right-3 rounded-md bg-[#242B36]/80 px-2 py-0.5 text-[10px] font-bold text-[#F4CB69]">
                      داده نمایشی
                    </span>
                  )}
                </Link>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#727780]">
                      <span className="truncate font-medium">
                        {CATEGORY_LABELS[item.category]} · {item.city}
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-[#9A6B0E] shrink-0">
                        <Star className="h-3.5 w-3.5 fill-[#F4CB69] text-[#F4CB69]" />
                        {formatNumberFa(item.rating)}
                      </span>
                    </div>

                    <Link to={detailPath} className="mt-2 block">
                      <h3 className="line-clamp-1 text-base font-extrabold text-[#242B36] group-hover:text-[#F26B4F]">
                        {item.name}
                      </h3>
                    </Link>
                    <p className="mt-0.5 text-xs font-medium text-[#727780]">{item.providerName}</p>
                    <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#727780]">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-5 space-y-4">
                    <div className="grid grid-cols-2 gap-3 border-t border-[#E8E2DA] pt-4 text-xs">
                      <div>
                        <p className="text-[11px] text-[#727780]">مخاطب ماهانه</p>
                        <p className="mt-0.5 font-bold text-[#242B36]">
                          {formatCompactNumber(item.monthlyAudience)}
                        </p>
                      </div>
                      <div className="text-left">
                        <p className="text-[11px] text-[#727780]">تعرفه پایه ({item.pricingUnit})</p>
                        <p className="mt-0.5 text-sm font-extrabold text-[#1F6B48]">
                          {formatCurrency(item.basePrice, item.currency, marketConfig)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <StatusLabel
                        label={VERIFICATION_LABELS[item.verificationStatus]}
                        tone={vTone.tone}
                        icon={vTone.icon}
                      />
                      <span className="text-[11px] text-[#727780]">{item.availableWindow}</span>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <Link
                        to={detailPath}
                        className="brand-gradient flex-1 whitespace-nowrap rounded-xl px-3 py-2.5 text-center text-xs font-bold text-white hover:opacity-95"
                      >
                        مشاهده جزئیات
                      </Link>
                      <button
                        type="button"
                        onClick={() => openRfqModal(item)}
                        className="whitespace-nowrap rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2.5 text-xs font-bold text-[#242B36] hover:bg-[#F0EAE2]"
                      >
                        پیش‌فاکتور
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleCompare(item.id)}
                        title="افزودن به مقایسه"
                        className={`rounded-xl border p-2.5 transition-colors ${
                          isCompared
                            ? 'border-[#1F6B48] bg-[#DFEAE2] text-[#1F6B48]'
                            : 'border-[#E8E2DA] bg-[#F7F4EE] text-[#727780] hover:text-[#242B36]'
                        }`}
                      >
                        <ArrowLeftRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3">
          {paginated.map((item) => {
            const vTone = getVerificationTone(item.verificationStatus);
            const isCompared = compareIds.includes(item.id);
            const detailPath = isPublic ? `/marketplace/${item.id}` : `/app/marketplace/${item.id}`;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <Link to={detailPath} className="hidden sm:block shrink-0">
                    <MediaVisual media={item} className="h-20 w-32 rounded-xl" />
                  </Link>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#727780]">
                      <span>{CATEGORY_LABELS[item.category]}</span>
                      <span>·</span>
                      <span>
                        {item.province}، {item.city}
                      </span>
                      <StatusLabel
                        label={VERIFICATION_LABELS[item.verificationStatus]}
                        tone={vTone.tone}
                        icon={vTone.icon}
                      />
                    </div>
                    <Link to={detailPath}>
                      <h3 className="mt-1 truncate text-base font-extrabold text-[#242B36] hover:text-[#F26B4F]">
                        {item.name}
                      </h3>
                    </Link>
                    <p className="mt-0.5 text-xs text-[#727780]">
                      {item.providerName} · مخاطب ماهانه:{' '}
                      <span className="font-bold text-[#242B36]">
                        {formatCompactNumber(item.monthlyAudience)}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 shrink-0 sm:justify-end">
                  <div className="text-left">
                    <p className="text-[11px] text-[#727780]">{item.pricingUnit}</p>
                    <p className="text-base font-extrabold text-[#1F6B48]">
                      {formatCurrency(item.basePrice, item.currency, marketConfig)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      to={detailPath}
                      className="brand-gradient whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold text-white"
                    >
                      جزئیات
                    </Link>
                    <button
                      type="button"
                      onClick={() => openRfqModal(item)}
                      className="whitespace-nowrap rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-xs font-bold text-[#242B36]"
                    >
                      پیش‌فاکتور
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleCompare(item.id)}
                      className={`rounded-xl border p-2 ${
                        isCompared
                          ? 'border-[#1F6B48] bg-[#DFEAE2] text-[#1F6B48]'
                          : 'border-[#E8E2DA] bg-[#F7F4EE] text-[#727780]'
                      }`}
                    >
                      <ArrowLeftRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-[#E8E2DA] pt-4">
          <p className="text-xs text-[#727780]">
            صفحه <span className="font-bold text-[#242B36]">{formatNumberFa(currentPage)}</span> از{' '}
            <span className="font-bold text-[#242B36]">{formatNumberFa(totalPages)}</span>
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#242B36] disabled:opacity-40"
            >
              <ChevronRight className="h-3.5 w-3.5" />
              <span>قبلی</span>
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#242B36] disabled:opacity-40"
            >
              <span>بعدی</span>
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Quick RFQ Modal */}
      {rfqTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#242B36]/45 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8E2DA] pb-3">
              <div className="flex items-center gap-2">
                <FileQuestion className="h-5 w-5 text-[#F26B4F]" />
                <h3 className="text-base font-extrabold text-[#242B36]">ثبت درخواست پیش‌فاکتور (RFQ)</h3>
              </div>
              <button
                type="button"
                onClick={() => setRfqTarget(null)}
                className="rounded-lg p-1 text-[#727780] hover:bg-[#F0EAE2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={submitQuickRfq} className="mt-4 space-y-4">
              <div className="rounded-xl bg-[#F7F4EE] p-3 text-xs text-[#727780]">
                رسانه انتخابی: <strong className="text-[#242B36]">{rfqTarget.name}</strong> ({rfqTarget.providerName})
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">عنوان درخواست *</label>
                <input
                  type="text"
                  value={rfqForm.title}
                  onChange={(e) => setRfqForm({ ...rfqForm, title: e.target.value })}
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#727780]">بودجه پیشنهادی (تومان)</label>
                  <input
                    type="number"
                    step={500_000}
                    value={rfqForm.suggestedBudgetToman}
                    onChange={(e) =>
                      setRfqForm({ ...rfqForm, suggestedBudgetToman: Number(e.target.value) })
                    }
                    className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#727780]">تاریخ پیشنهادی اجرا</label>
                  <input
                    type="date"
                    value={rfqForm.executionDate}
                    onChange={(e) => setRfqForm({ ...rfqForm, executionDate: e.target.value })}
                    className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#727780]">توضیحات و نیازمندی‌ها *</label>
                <textarea
                  rows={3}
                  value={rfqForm.description}
                  onChange={(e) => setRfqForm({ ...rfqForm, description: e.target.value })}
                  placeholder="مدت اکران، استان/فرودگاه مدنظر یا جزئیات کمپین..."
                  className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                />
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setRfqTarget(null)}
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
    </div>
  );
};
