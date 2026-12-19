import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Settings, HelpCircle, RotateCcw, ArrowLeft, Building2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { IRAN_PROVINCES_CITIES } from '../../config/marketConfig';
import {
  ROLE_LABELS,
  formatJalaliDateTime,
  formatNumberFa,
  validateIranianPhone,
  validateIranianPostalCode,
} from '../../utils/formatters';
import { NotificationCategory, UserRole } from '../../types';

export const NotificationsPage: React.FC = () => {
  const { notifications, marketConfig, markNotificationRead, markAllNotificationsRead } = useApp();
  const navigate = useNavigate();
  const [catFilter, setCatFilter] = useState<'all' | NotificationCategory>('all');

  const filtered = notifications.filter((n) => (catFilter === 'all' ? true : n.category === catFilter));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#242B36]">مرکز اعلان‌ها</h2>
          <p className="mt-1 text-xs text-[#727780]">
            اطلاع‌رسانی وضعیت سفارش‌ها، تایید رسانه‌ها، پیش‌فاکتورها و تسویه‌های مالی به وقت تهران
          </p>
        </div>
        <button
          type="button"
          onClick={markAllNotificationsRead}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#242B36] hover:border-[#F26B4F]"
        >
          <CheckCheck className="h-4 w-4 text-[#1F6B48]" />
          <span>علامت‌گذاری همه به‌عنوان خوانده‌شده</span>
        </button>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {[
          { key: 'all', label: 'همه' },
          { key: 'orders', label: 'سفارش‌ها' },
          { key: 'rfq', label: 'استعلام قیمت' },
          { key: 'media', label: 'رسانه‌ها' },
          { key: 'campaigns', label: 'کمپین‌ها' },
          { key: 'finance', label: 'مالی و پیش‌فاکتور' },
          { key: 'contracts', label: 'قراردادها' },
          { key: 'messages', label: 'پیام‌ها' },
        ].map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setCatFilter(f.key as typeof catFilter)}
            className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
              catFilter === f.key
                ? 'bg-[#242B36] text-white'
                : 'border border-[#E8E2DA] bg-[#FFFFFF] text-[#727780] hover:text-[#242B36]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((n) => (
          <div
            key={n.id}
            className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4 transition-colors ${
              n.read
                ? 'border-[#E8E2DA] bg-[#F7F4EE] opacity-80'
                : 'border-[#F26B4F]/40 bg-[#FFFFFF] shadow-xs'
            }`}
          >
            <div className="flex items-start gap-3">
              <Bell className={`mt-0.5 h-4 w-4 shrink-0 ${n.read ? 'text-[#727780]' : 'text-[#F26B4F]'}`} />
              <div>
                <p className="text-sm font-bold text-[#242B36]">{n.title}</p>
                <p className="mt-1 text-xs text-[#727780]">{n.message}</p>
                <p className="font-mono-tabular mt-1 text-[11px] text-[#727780]">
                  {formatJalaliDateTime(n.timestamp, marketConfig)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {!n.read && (
                <button
                  type="button"
                  onClick={() => markNotificationRead(n.id)}
                  className="rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-1.5 text-xs font-semibold text-[#727780] hover:text-[#242B36]"
                >
                  خواندم
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  markNotificationRead(n.id);
                  navigate(n.linkTo);
                }}
                className="brand-gradient inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold text-white"
              >
                <span>مشاهده</span>
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SettingsPage: React.FC = () => {
  const {
    currentUser,
    providers,
    updateCurrentUser,
    updateProviderProfile,
    switchRole,
    resetDemoData,
    requestConfirm,
    showToast,
  } = useApp();

  const [form, setForm] = useState({
    name: currentUser.name,
    organization: currentUser.organization,
    title: currentUser.title,
    phone: currentUser.phone || '09120000000',
    province: currentUser.province || 'تهران',
    city: currentUser.city || 'تهران',
    addressLine: currentUser.address?.addressLine || '',
    postalCode: currentUser.address?.postalCode || '',
  });

  const activeProvider =
    currentUser.role === 'provider' && currentUser.providerId
      ? providers.find((p) => p.id === currentUser.providerId) || null
      : null;

  const [orgForm, setOrgForm] = useState({
    persianName: activeProvider?.persianName || '',
    name: activeProvider?.name || '',
    province: activeProvider?.province || 'تهران',
    city: activeProvider?.city || 'تهران',
    website: activeProvider?.website || '',
    phone: activeProvider?.phone || '',
    description: activeProvider?.description || '',
  });

  useEffect(() => {
    setForm({
      name: currentUser.name,
      organization: currentUser.organization,
      title: currentUser.title,
      phone: currentUser.phone || '09120000000',
      province: currentUser.province || 'تهران',
      city: currentUser.city || 'تهران',
      addressLine: currentUser.address?.addressLine || '',
      postalCode: currentUser.address?.postalCode || '',
    });
  }, [currentUser]);

  useEffect(() => {
    if (activeProvider) {
      setOrgForm({
        persianName: activeProvider.persianName,
        name: activeProvider.name,
        province: activeProvider.province,
        city: activeProvider.city,
        website: activeProvider.website,
        phone: activeProvider.phone,
        description: activeProvider.description,
      });
    }
  }, [activeProvider]);

  const userCities =
    IRAN_PROVINCES_CITIES.find((p) => p.province === form.province)?.cities || ['تهران'];
  const orgCities =
    IRAN_PROVINCES_CITIES.find((p) => p.province === orgForm.province)?.cities || ['تهران'];

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.phone.trim() && !validateIranianPhone(form.phone)) {
      showToast('error', 'شماره تماس ایرانی معتبر نیست', 'نمونه: 09120000000 یا 02144000000');
      return;
    }
    if (form.postalCode.trim() && !validateIranianPostalCode(form.postalCode)) {
      showToast('error', 'کد پستی باید ۱۰ رقم باشد');
      return;
    }
    updateCurrentUser({
      name: form.name,
      organization: form.organization,
      title: form.title,
      phone: form.phone,
      country: 'ایران',
      province: form.province,
      city: form.city,
      address: {
        country: 'ایران',
        province: form.province,
        city: form.city,
        addressLine: form.addressLine,
        postalCode: form.postalCode,
      },
    });
  };

  const handleSaveProvider = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProvider) return;
    if (orgForm.phone.trim() && !validateIranianPhone(orgForm.phone)) {
      showToast('error', 'تلفن تماس رسمی ایرانی معتبر نیست');
      return;
    }
    updateProviderProfile(activeProvider.id, {
      ...orgForm,
      country: 'ایران',
    });
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-[#242B36]">تنظیمات حساب و نقش آزمایشی</h2>
        <p className="mt-1 text-xs text-[#727780]">
          ویرایش اطلاعات پروفایل ایران، نشانی و کد پستی، تغییر نقش دسترسی و مدیریت داده‌های مرورگر
        </p>
      </div>

      <form
        onSubmit={handleSaveUser}
        className="space-y-4 rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 shadow-xs"
      >
        <div className="flex items-center gap-2 text-sm font-extrabold text-[#242B36]">
          <Settings className="h-4 w-4 text-[#F26B4F]" />
          <span>مشخصات حساب کاربری</span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#727780]">نام و نام خانوادگی</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#727780]">سازمان</label>
            <input
              type="text"
              value={form.organization}
              onChange={(e) => setForm({ ...form, organization: e.target.value })}
              className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#727780]">عنوان شغلی</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#727780]">شماره تماس (ایران)</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="09120000000"
              className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
              dir="ltr"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#727780]">استان</label>
            <select
              value={form.province}
              onChange={(e) => {
                const prov = e.target.value;
                const firstCity = IRAN_PROVINCES_CITIES.find((p) => p.province === prov)?.cities[0] || prov;
                setForm({ ...form, province: prov, city: firstCity });
              }}
              className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
            >
              {IRAN_PROVINCES_CITIES.map((p) => (
                <option key={p.province} value={p.province}>
                  {p.province}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#727780]">شهر</label>
            <select
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
            >
              {userCities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#727780]">نشانی پستی</label>
            <input
              type="text"
              value={form.addressLine}
              onChange={(e) => setForm({ ...form, addressLine: e.target.value })}
              placeholder="خیابان، پلاک، واحد..."
              className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#727780]">کد پستی ۱۰ رقمی</label>
            <input
              type="text"
              value={form.postalCode}
              onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
              placeholder="1387811111"
              className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
              dir="ltr"
            />
          </div>
        </div>
        <button type="submit" className="brand-gradient rounded-xl px-5 py-2.5 text-xs font-bold text-white">
          ذخیره تغییرات حساب
        </button>
      </form>

      {activeProvider && (
        <form
          onSubmit={handleSaveProvider}
          className="space-y-4 rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 shadow-xs"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#242B36]">
              <Building2 className="h-4 w-4 text-[#F26B4F]" />
              <span>پروفایل سازمانی عرضه‌کننده رسانه در ایران</span>
            </div>
            <span className="font-mono-tabular text-[11px] font-bold text-[#727780]">
              مرحله پذیرش {formatNumberFa(activeProvider.onboardingStep ?? 9)} از ۹
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#727780]">نام فارسی مجموعه</label>
              <input
                type="text"
                value={orgForm.persianName}
                onChange={(e) => setOrgForm({ ...orgForm, persianName: e.target.value })}
                className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#727780]">عنوان ثبتی / تجاری</label>
              <input
                type="text"
                value={orgForm.name}
                onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })}
                className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#727780]">استان</label>
              <select
                value={orgForm.province}
                onChange={(e) => {
                  const prov = e.target.value;
                  const firstCity = IRAN_PROVINCES_CITIES.find((p) => p.province === prov)?.cities[0] || prov;
                  setOrgForm({ ...orgForm, province: prov, city: firstCity });
                }}
                className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
              >
                {IRAN_PROVINCES_CITIES.map((p) => (
                  <option key={p.province} value={p.province}>
                    {p.province}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#727780]">شهر</label>
              <select
                value={orgForm.city}
                onChange={(e) => setOrgForm({ ...orgForm, city: e.target.value })}
                className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
              >
                {orgCities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#727780]">وب‌سایت</label>
              <input
                type="text"
                value={orgForm.website}
                onChange={(e) => setOrgForm({ ...orgForm, website: e.target.value })}
                className="font-latin w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                dir="ltr"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#727780]">تلفن تماس رسمی (ایران)</label>
              <input
                type="text"
                value={orgForm.phone}
                onChange={(e) => setOrgForm({ ...orgForm, phone: e.target.value })}
                className="font-mono-tabular w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
                dir="ltr"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[#727780]">معرفی مجموعه و شبکه رسانه‌ای</label>
              <textarea
                rows={2}
                value={orgForm.description}
                onChange={(e) => setOrgForm({ ...orgForm, description: e.target.value })}
                className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-sm text-[#242B36]"
              />
            </div>
          </div>
          <button type="submit" className="rounded-xl bg-[#242B36] px-5 py-2.5 text-xs font-bold text-white">
            به‌روزرسانی پروفایل سازمانی
          </button>
        </form>
      )}

      <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 shadow-xs">
        <h3 className="text-sm font-extrabold text-[#242B36]">تغییر نقش آزمایشی سیستم</h3>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {(['super_admin', 'manager', 'provider', 'advertiser'] as UserRole[]).map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => switchRole(role)}
              className={`rounded-xl border p-3.5 text-right text-xs transition-colors ${
                currentUser.role === role
                  ? 'border-[#F26B4F] bg-[#FBE8D5]/70 font-bold text-[#242B36]'
                  : 'border-[#E8E2DA] bg-[#F7F4EE] text-[#727780] hover:text-[#242B36]'
              }`}
            >
              {ROLE_LABELS[role]}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#C23F2A]/30 bg-[#F8DED5]/45 p-5">
        <div>
          <p className="text-sm font-extrabold text-[#242B36]">بازنشانی حافظه آزمایشی (LocalStorage)</p>
          <p className="mt-1 text-xs text-[#727780]">
            تمامی سفارش‌ها، رسانه‌ها و کمپین‌ها به داده‌های نمایشی بازار ایران برمی‌گردند.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            requestConfirm({
              title: 'بازنشانی داده‌ها',
              description: 'آیا مطمئن هستید که می‌خواهید داده‌های نمایشی بازار ایران بازیابی شوند؟',
              confirmLabel: 'بازنشانی',
              danger: true,
              onConfirm: resetDemoData,
            })
          }
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#C23F2A] px-4 py-2 text-xs font-bold text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>بازنشانی</span>
        </button>
      </div>
    </div>
  );
};

export const HelpPage: React.FC = () => (
  <div className="max-w-4xl space-y-6">
    <div>
      <h2 className="text-xl font-extrabold text-[#242B36]">مرکز راهنما و معماری توسعه ایران و بین‌الملل</h2>
      <p className="mt-1 text-xs text-[#727780]">
        آشنایی با جریان‌های بومی بازار تبلیغات هوانوردی ایران و ساختار آماده برای توسعه به بازارهای بین‌المللی در فازهای آتی
      </p>
    </div>

    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {[
        {
          title: 'جست‌وجو بر اساس استان، فرودگاه و ۱۲ دسته تخصصی',
          desc: 'در بازارگاه رسانه‌های ایران می‌توانید بر اساس ۱۲ دسته رسانه‌ای، استان، شهر یا فرودگاه‌های کلیدی کشور جست‌وجو کنید و تا ۴ رسانه را مقایسه نمایید.',
        },
        {
          title: 'قیمت‌گذاری یکپارچه ریال و تومان',
          desc: 'تمامی مبالغ در زیرساخت بر مبنای ریال ایران (IRR) محاسبه و در رابط کاربری به‌صورت یکپارچه به تومان با اعداد فارسی نمایش داده می‌شوند.',
        },
        {
          title: 'پیش‌فاکتور، حواله بانکی (شبا) و چک صیادی',
          desc: 'در فاز اول ایران، پس از صدور پیش‌فاکتور با مالیات ارزش افزوده، پرداخت از طریق ثبت شماره پیگیری شبا، چک صیادی یا تأیید دستی واحد مالی و تسویه با رسانه انجام می‌شود.',
        },
        {
          title: 'آمادگی توسعه بین‌المللی در فازهای بعدی',
          desc: 'مدل داده و تنظیمات بازار (MarketConfig) آماده پشتیبانی از تقویم میلادی و ارزهای USD، EUR و AED در فازهای بعدی بدون نیاز به بازسازی پلتفرم است.',
        },
      ].map((card) => (
        <div key={card.title} className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#242B36]">
            <HelpCircle className="h-4 w-4 text-[#F26B4F]" />
            <span>{card.title}</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#727780]">{card.desc}</p>
        </div>
      ))}
    </div>
  </div>
);
