import React, { useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Store,
  Layers,
  Megaphone,
  ClipboardList,
  FileQuestion,
  Users,
  MessageSquare,
  BarChart3,
  Wallet,
  FileSignature,
  ShieldCheck,
  Bell,
  Settings,
  HelpCircle,
  Search,
  Plus,
  ChevronRight,
  ChevronLeft,
  Menu,
  X,
  ArrowLeftRight,
  LogOut,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AlovationLogo } from '../common/AlovationLogo';
import { formatJalaliDateTime, formatNumberFa, ROLE_LABELS } from '../../utils/formatters';
import { UserRole } from '../../types';

interface NavEntry {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
  badge?: number;
}

const ROUTE_TITLES: Record<string, string> = {
  '/app': 'نمای کلی اجرایی',
  '/app/marketplace': 'بازار رسانه‌های هوانوردی ایران',
  '/app/compare': 'مقایسه رسانه‌ها',
  '/app/my-media': 'مدیریت رسانه‌های من',
  '/app/campaigns': 'مدیریت کمپین‌ها',
  '/app/orders': 'مدیریت سفارش‌ها',
  '/app/rfq': 'درخواست‌های پیش‌فاکتور (RFQ)',
  '/app/crm': 'مدیریت مشتریان (CRM)',
  '/app/messages': 'مرکز پیام‌ها و مذاکره',
  '/app/reports': 'گزارش‌ها و تحلیل‌ها',
  '/app/finance': 'امور مالی، تسویه و کمیسیون',
  '/app/contracts': 'قراردادهای تبلیغاتی',
  '/app/admin': 'پنل مدیریت مرکزی و تنظیمات بازار',
  '/app/notifications': 'مرکز اعلان‌ها',
  '/app/settings': 'تنظیمات حساب و بومی‌سازی',
  '/app/help': 'مرکز راهنما',
};

export const DashboardLayout: React.FC = () => {
  const {
    currentUser,
    switchRole,
    notifications,
    threads,
    rfqs,
    setGlobalSearchOpen,
    markNotificationRead,
    resetDemoData,
    requestConfirm,
    marketConfig,
  } = useApp();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const unreadNotifs = notifications.filter((n) => !n.read).length;
  const unreadMessages = threads.reduce((acc, t) => acc + t.unreadCount, 0);
  const pendingRfqs = rfqs.filter((r) => {
    const isPending = r.status === 'جدید' || r.status === 'در حال بررسی';
    if (!isPending) return false;
    if (currentUser.role === 'provider' && currentUser.providerId) {
      return r.providerId === currentUser.providerId;
    }
    if (currentUser.role === 'advertiser' && currentUser.advertiserId) {
      return r.advertiserId === currentUser.advertiserId;
    }
    return true;
  }).length;

  const mainNav: NavEntry[] = [
    { to: '/app', label: 'نمای کلی', icon: LayoutDashboard, roles: ['super_admin', 'manager', 'provider', 'advertiser'] },
    { to: '/app/marketplace', label: 'بازار رسانه‌ها', icon: Store, roles: ['super_admin', 'manager', 'provider', 'advertiser'] },
    { to: '/app/my-media', label: 'رسانه‌های من', icon: Layers, roles: ['super_admin', 'manager', 'provider'] },
    { to: '/app/campaigns', label: 'کمپین‌ها', icon: Megaphone, roles: ['super_admin', 'manager', 'advertiser'] },
    { to: '/app/orders', label: 'سفارش‌ها', icon: ClipboardList, roles: ['super_admin', 'manager', 'provider', 'advertiser'] },
    { to: '/app/rfq', label: 'درخواست پیش‌فاکتور', icon: FileQuestion, roles: ['super_admin', 'manager', 'provider', 'advertiser'], badge: pendingRfqs },
    { to: '/app/crm', label: 'مدیریت مشتریان', icon: Users, roles: ['super_admin', 'manager'] },
    { to: '/app/messages', label: 'پیام‌ها', icon: MessageSquare, roles: ['super_admin', 'manager', 'provider', 'advertiser'], badge: unreadMessages },
  ];

  const managementNav: NavEntry[] = [
    { to: '/app/reports', label: 'گزارش‌ها و تحلیل‌ها', icon: BarChart3, roles: ['super_admin', 'manager', 'provider', 'advertiser'] },
    { to: '/app/finance', label: 'امور مالی و تسویه', icon: Wallet, roles: ['super_admin', 'manager', 'provider', 'advertiser'] },
    { to: '/app/contracts', label: 'قراردادها و اسناد', icon: FileSignature, roles: ['super_admin', 'manager', 'provider', 'advertiser'] },
    { to: '/app/admin', label: 'مدیریت مرکزی و محتوا', icon: ShieldCheck, roles: ['super_admin', 'manager'] },
  ];

  const settingsNav: NavEntry[] = [
    { to: '/app/notifications', label: 'اعلان‌ها', icon: Bell, roles: ['super_admin', 'manager', 'provider', 'advertiser'], badge: unreadNotifs },
    { to: '/app/settings', label: 'تنظیمات حساب', icon: Settings, roles: ['super_admin', 'manager', 'provider', 'advertiser'] },
    { to: '/app/help', label: 'مرکز راهنما', icon: HelpCircle, roles: ['super_admin', 'manager', 'provider', 'advertiser'] },
  ];

  const pageTitle = useMemo(() => {
    if (location.pathname.startsWith('/app/marketplace/')) return 'جزئیات رسانه تبلیغاتی';
    if (location.pathname.startsWith('/app/orders/')) return 'پرونده و زمان‌بندی سفارش';
    return ROUTE_TITLES[location.pathname] || 'پنل عملیاتی ALOVATION';
  }, [location.pathname]);

  const filterByRole = (items: NavEntry[]) =>
    items.filter((i) => i.roles.includes(currentUser.role));

  const renderSidebarLinks = (items: NavEntry[], sectionTitle: string) => {
    const visible = filterByRole(items);
    if (!visible.length) return null;
    return (
      <div className="mb-5">
        {!collapsed && (
          <p className="mb-2 px-3 text-[11px] font-bold text-[#727780]">{sectionTitle}</p>
        )}
        <div className="space-y-1">
          {visible.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/app'}
                onClick={() => setMobileDrawerOpen(false)}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#F8DED5] text-[#D94F35] font-bold'
                      : 'text-[#242B36] hover:bg-[#F7F4EE] hover:text-[#F26B4F]'
                  }`
                }
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!collapsed && item.badge && item.badge > 0 ? (
                  <span className="rounded-md bg-[#FBE8D5] px-1.5 py-0.5 text-[11px] font-bold text-[#B45309]">
                    {formatNumberFa(item.badge)}
                  </span>
                ) : null}
              </NavLink>
            );
          })}
        </div>
      </div>
    );
  };

  const SidebarContent = (
    <div className="flex h-full flex-col border-l border-[#E8E2DA] bg-[#FFFFFF]">
      <div className="flex h-16 items-center justify-between border-b border-[#E8E2DA] px-4">
        <Link to="/" className="overflow-hidden">
          <AlovationLogo compact={collapsed} />
        </Link>
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="hidden rounded-lg p-1.5 text-[#727780] transition-colors hover:bg-[#F7F4EE] hover:text-[#242B36] lg:inline-flex"
          aria-label={collapsed ? 'باز کردن منو' : 'جمع کردن منو'}
        >
          {collapsed ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(false)}
          className="rounded-lg p-1.5 text-[#727780] hover:text-[#242B36] lg:hidden"
          aria-label="بستن منو"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        {renderSidebarLinks(mainNav, 'بخش اصلی')}
        {renderSidebarLinks(managementNav, 'بخش مدیریت')}
        {renderSidebarLinks(settingsNav, 'تنظیمات')}
      </div>

      <div className="border-t border-[#E8E2DA] p-3">
        {!collapsed ? (
          <div className="rounded-2xl border border-[#E8E2DA] bg-[#F7F4EE] p-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F8DED5] text-xs font-bold text-[#D94F35]">
                {currentUser.avatarInitials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-[#242B36]">{currentUser.name}</p>
                <p className="truncate text-xs text-[#727780]">{ROLE_LABELS[currentUser.role]}</p>
              </div>
            </div>
            <div className="mt-3 border-t border-[#E8E2DA] pt-2.5">
              <label className="mb-1 block text-[11px] font-semibold text-[#727780]">تغییر نقش آزمایشی</label>
              <select
                value={currentUser.role}
                onChange={(e) => switchRole(e.target.value as UserRole)}
                className="w-full rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#242B36] focus:border-[#F26B4F] focus:outline-none"
              >
                <option value="super_admin">مدیر ارشد سیستم</option>
                <option value="manager">مدیر عملیات Alovation</option>
                <option value="provider">ارائه‌دهنده رسانه</option>
                <option value="advertiser">تبلیغ‌دهنده / برند</option>
              </select>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8DED5] text-xs font-bold text-[#D94F35]"
            title={`${currentUser.name} - ${ROLE_LABELS[currentUser.role]}`}
          >
            {currentUser.avatarInitials}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F7F4EE] text-[#242B36]">
      <aside
        className={`hidden shrink-0 transition-[width] duration-200 lg:block ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 shrink-0">{SidebarContent}</div>
          <div
            className="flex-1 bg-[#242B36]/40 backdrop-blur-sm"
            onClick={() => setMobileDrawerOpen(false)}
          />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E8E2DA] bg-[#F7F4EE]/92 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] p-2 text-[#242B36] hover:bg-[#F0EAE2] lg:hidden"
              aria-label="باز کردن منو"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-[#727780]">
                <Link to="/app" className="font-latin font-semibold hover:text-[#F26B4F]">
                  ALOVATION ایران
                </Link>
                <span>/</span>
                <span className="truncate">{pageTitle}</span>
              </div>
              <h1 className="truncate text-sm font-extrabold text-[#242B36] sm:text-base">{pageTitle}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setGlobalSearchOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#727780] transition-colors hover:border-[#F26B4F]/50 hover:text-[#242B36]"
            >
              <Search className="h-4 w-4 text-[#F26B4F]" />
              <span className="hidden sm:inline whitespace-nowrap">جست‌وجوی سراسری</span>
            </button>

            {currentUser.role === 'provider' ? (
              <button
                type="button"
                onClick={() => navigate('/app/my-media?wizard=1')}
                className="brand-gradient flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm transition-opacity hover:opacity-95"
              >
                <Plus className="h-4 w-4" />
                <span>ثبت رسانه جدید</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/app/campaigns?new=1')}
                className="brand-gradient flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm transition-opacity hover:opacity-95"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">ایجاد کمپین جدید</span>
                <span className="sm:hidden">کمپین</span>
              </button>
            )}

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] text-[#242B36] hover:bg-[#F0EAE2]"
                aria-label="اعلان‌ها"
              >
                <Bell className="h-4 w-4" />
                {unreadNotifs > 0 && (
                  <span className="absolute -top-1 -left-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F26B4F] px-1 text-[10px] font-bold text-white">
                    {formatNumberFa(unreadNotifs)}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute left-0 mt-2 w-80 rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-3 shadow-2xl">
                  <div className="mb-2 flex items-center justify-between border-b border-[#E8E2DA] pb-2">
                    <span className="text-xs font-bold text-[#242B36]">اعلان‌های اخیر</span>
                    <Link
                      to="/app/notifications"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs font-semibold text-[#F26B4F] hover:underline"
                    >
                      مشاهده همه
                    </Link>
                  </div>
                  <div className="max-h-72 space-y-2 overflow-y-auto">
                    {notifications.slice(0, 5).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          setNotifOpen(false);
                          navigate(n.linkTo);
                        }}
                        className={`w-full rounded-xl p-2.5 text-right transition-colors hover:bg-[#F7F4EE] ${
                          n.read ? 'opacity-70' : 'bg-[#FBE8D5]/55'
                        }`}
                      >
                        <p className="text-xs font-bold text-[#242B36]">{n.title}</p>
                        <p className="mt-0.5 line-clamp-2 text-[11px] text-[#727780]">{n.message}</p>
                        <p className="mt-1 text-[10px] text-[#727780]">
                          {formatJalaliDateTime(n.timestamp, marketConfig)}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-2.5 py-1.5 text-xs hover:bg-[#F0EAE2]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#F8DED5] text-[11px] font-bold text-[#D94F35]">
                  {currentUser.avatarInitials}
                </span>
                <span className="hidden md:inline font-semibold text-[#242B36]">
                  {currentUser.name}
                </span>
              </button>

              {profileOpen && (
                <div className="absolute left-0 mt-2 w-60 rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-2 shadow-2xl">
                  <div className="border-b border-[#E8E2DA] px-3 py-2">
                    <p className="text-xs font-bold text-[#242B36]">{currentUser.name}</p>
                    <p className="text-[11px] text-[#727780]">{currentUser.organization}</p>
                  </div>
                  <div className="py-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('/app/settings');
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#242B36] hover:bg-[#F7F4EE]"
                    >
                      <Settings className="h-3.5 w-3.5 text-[#727780]" />
                      <span>تنظیمات حساب</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('/');
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#242B36] hover:bg-[#F7F4EE]"
                    >
                      <ArrowLeftRight className="h-3.5 w-3.5 text-[#727780]" />
                      <span>مشاهده وب‌سایت عمومی</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        requestConfirm({
                          title: 'بازنشانی داده‌های نمونه ایران',
                          description:
                            'تمامی تغییرات ذخیره‌شده در مرورگر پاک شده و داده‌های نمایشی بازار ایران بازیابی می‌شوند.',
                          confirmLabel: 'بازنشانی داده‌ها',
                          danger: true,
                          onConfirm: resetDemoData,
                        });
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#B45309] hover:bg-[#FBE8D5]/60"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>بازنشانی داده‌های نمونه</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('/login');
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#C23B32] hover:bg-[#F8DED5]/70"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>خروج / تغییر حساب</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
