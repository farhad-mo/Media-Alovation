import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  FileText,
  CheckCircle2,
  XCircle,
  Plus,
  Ban,
  ArrowLeft,
  Globe,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusLabel, getVerificationTone } from '../../components/common/StatusLabel';
import { FUTURE_MARKET_PRESETS, PAYMENT_METHOD_DEFINITIONS } from '../../config/marketConfig';
import {
  ROLE_LABELS,
  VERIFICATION_LABELS,
  formatCurrency,
  formatJalaliDate,
  formatJalaliDateTime,
  formatNumberFa,
} from '../../utils/formatters';
import { ContentItem, UserRole, VerificationStatus } from '../../types';

export const AdminPage: React.FC = () => {
  const {
    providers,
    media,
    users,
    activities,
    contentItems,
    campaigns,
    orders,
    marketConfig,
    verifyMedia,
    verifyProvider,
    updateUserRoleOrStatus,
    addContentItem,
    toggleContentStatus,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<'verification' | 'users' | 'content' | 'logs' | 'market'>('verification');
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});
  const [contentForm, setContentForm] = useState({
    title: '',
    section: 'مقاله تخصصی' as ContentItem['section'],
    summary: '',
  });

  const pendingCreativeCount = campaigns.filter(
    (c) => c.creativeAssets.approvalStatus !== 'تأییدشده'
  ).length;
  const awaitingProofOrders = orders.filter((o) => o.status === 'Awaiting Proof').length;

  const handleVerifyMedia = (id: string, status: VerificationStatus) => {
    const reason = rejectReasons[id] || '';
    if ((status === 'rejected' || status === 'suspended') && !reason.trim()) {
      showToast('warning', 'لطفاً دلیل رد یا تعلیق را در کادر مربوطه ثبت کنید');
      return;
    }
    verifyMedia(id, status, reason || undefined);
  };

  const handleVerifyProvider = (id: string, status: VerificationStatus) => {
    const reason = rejectReasons[id] || '';
    if ((status === 'rejected' || status === 'suspended') && !reason.trim()) {
      showToast('warning', 'دلیل تصمیم را وارد کنید');
      return;
    }
    verifyProvider(id, status, reason || undefined);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#242B36]">
            پنل مدیریت مرکزی و احراز هویت ایران
          </h2>
          <p className="mt-1 text-xs text-[#727780]">
            تأیید اعتبار ارائه‌دهندگان و رسانه‌ها (تفکیک واضح داده‌های نمایشی از رکوردهای ثبت‌شده)، مدیریت کاربران و پیکربندی بازار
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/app/campaigns"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-3 py-2 text-xs font-semibold text-[#242B36] hover:border-[#F26B4F]"
          >
            <span>بررسی فایل تبلیغاتی ({formatNumberFa(pendingCreativeCount)})</span>
            <ArrowLeft className="h-3.5 w-3.5 text-[#F26B4F]" />
          </Link>
          <Link
            to="/app/orders"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E2DA] bg-[#FFFFFF] px-3 py-2 text-xs font-semibold text-[#242B36] hover:border-[#F26B4F]"
          >
            <span>تأیید گزارش اجرا ({formatNumberFa(awaitingProofOrders)})</span>
            <ArrowLeft className="h-3.5 w-3.5 text-[#F26B4F]" />
          </Link>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {[
          { key: 'verification', label: 'مرکز تأیید و اعتبارسنجی' },
          { key: 'users', label: 'کاربران و نقش‌ها' },
          { key: 'content', label: 'مدیریت محتوا (CMS)' },
          { key: 'logs', label: 'فعالیت‌های سیستم' },
          { key: 'market', label: 'پیکربندی بازار و توسعه آتی' },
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

      {tab === 'verification' && (
        <div className="space-y-8">
          {/* Media Providers Verification */}
          <section className="space-y-4">
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#242B36]">
              <ShieldCheck className="h-4 w-4 text-[#F26B4F]" />
              <span>اعتبارسنجی ارائه‌دهندگان رسانه در ایران ({formatNumberFa(providers.length)})</span>
            </h3>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {providers.map((p) => {
                const tone = getVerificationTone(p.verificationStatus);
                const step = p.onboardingStep ?? (p.verificationStatus === 'verified' ? 9 : 4);
                return (
                  <div
                    key={p.id}
                    className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5 text-xs shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-extrabold text-[#242B36]">{p.persianName}</p>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                              p.isSampleData
                                ? 'bg-[#FBE8D5] text-[#8D540B]'
                                : 'bg-[#DFEAE2] text-[#1F6B48]'
                            }`}
                          >
                            {p.isSampleData ? 'داده نمایشی' : 'ثبت کاربر'}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[#727780]">
                          استان {p.province}، {p.city} · {p.type}
                        </p>
                      </div>
                      <StatusLabel
                        label={VERIFICATION_LABELS[p.verificationStatus]}
                        tone={tone.tone}
                        icon={tone.icon}
                      />
                    </div>

                    {/* Onboarding step progress */}
                    <div className="mt-3 flex items-center justify-between gap-3 text-[11px] text-[#727780]">
                      <span>تکمیل پذیرش سازمان</span>
                      <span className="font-mono-tabular font-bold text-[#242B36]">
                        مرحله {formatNumberFa(step)} از ۹
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#F0EAE2]">
                      <div
                        className="brand-gradient h-full rounded-full"
                        style={{ width: `${Math.round((step / 9) * 100)}%` }}
                      />
                    </div>

                    <div className="mt-3 space-y-1.5 rounded-xl border border-[#E8E2DA] bg-[#F7F4EE]/70 p-3">
                      <p className="text-[11px] font-semibold text-[#727780]">مدارک ارائه‌شده:</p>
                      {p.documents.length === 0 ? (
                        <p className="text-[11px] text-[#727780]">مدرکی هنوز بارگذاری نشده است.</p>
                      ) : (
                        p.documents.map((d) => (
                          <div key={d.id} className="flex items-center justify-between text-[11px]">
                            <span className="inline-flex items-center gap-1.5 text-[#242B36]">
                              <FileText className="h-3.5 w-3.5 text-[#F26B4F]" />
                              {d.title} ({d.type})
                            </span>
                            <span className="font-mono-tabular text-[#727780]">{d.fileSize}</span>
                          </div>
                        ))
                      )}
                    </div>

                    {p.rejectionReason && (
                      <p className="mt-2 font-semibold text-[#C23F2A]">دلیل ثبت‌شده: {p.rejectionReason}</p>
                    )}

                    <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        value={rejectReasons[p.id] || ''}
                        onChange={(e) => setRejectReasons({ ...rejectReasons, [p.id]: e.target.value })}
                        placeholder="یادداشت یا دلیل تصمیم (برای رد/تعلیق الزامی)..."
                        className="flex-1 rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-1.5 text-xs text-[#242B36]"
                      />
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleVerifyProvider(p.id, 'verified')}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#DFEAE2] px-3 py-1.5 font-bold text-[#1F6B48] hover:bg-[#cde0d3]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>تأیید</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleVerifyProvider(p.id, 'rejected')}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#C23F2A]/35 bg-[#F8DED5]/60 px-3 py-1.5 font-semibold text-[#C23F2A]"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          <span>رد</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleVerifyProvider(p.id, 'suspended')}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#8D540B]/30 bg-[#FBE8D5] px-2.5 py-1.5 text-[#8D540B]"
                          title="تعلیق"
                        >
                          <Ban className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Media Items Verification */}
          <section className="space-y-4">
            <h3 className="text-sm font-extrabold text-[#242B36]">بررسی و تأیید رسانه‌ها</h3>
            <div className="overflow-x-auto rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] shadow-xs">
              <table className="w-full min-w-[820px] text-right text-xs">
                <thead>
                  <tr className="border-b border-[#E8E2DA] bg-[#F0EAE2]/70 text-[#727780]">
                    <th className="p-4">رسانه / موقعیت</th>
                    <th className="p-4">ارائه‌دهنده</th>
                    <th className="p-4">تعرفه پایه</th>
                    <th className="p-4">وضعیت تأیید</th>
                    <th className="p-4">ثبت نظر و تصمیم</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E2DA]">
                  {media.map((m) => {
                    const tone = getVerificationTone(m.verificationStatus);
                    return (
                      <tr key={m.id} className="hover:bg-[#F7F4EE]/60">
                        <td className="p-4">
                          <p className="font-bold text-[#242B36]">{m.name}</p>
                          <p className="mt-0.5 text-[11px] text-[#727780]">
                            {m.province}، {m.city} {m.isSampleData ? '· داده نمایشی' : ''}
                          </p>
                        </td>
                        <td className="p-4 text-[#727780]">{m.providerName}</td>
                        <td className="font-mono-tabular p-4 font-bold text-[#1F6B48]">
                          {formatCurrency(m.basePrice, m.currency, marketConfig)}
                        </td>
                        <td className="p-4">
                          <StatusLabel
                            label={VERIFICATION_LABELS[m.verificationStatus]}
                            tone={tone.tone}
                            icon={tone.icon}
                          />
                          {m.verificationNote && (
                            <p className="mt-1 text-[11px] text-[#727780]">{m.verificationNote}</p>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={rejectReasons[m.id] || ''}
                              onChange={(e) =>
                                setRejectReasons({ ...rejectReasons, [m.id]: e.target.value })
                              }
                              placeholder="توضیح یا دلیل..."
                              className="w-44 rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-2.5 py-1.5 text-xs text-[#242B36]"
                            />
                            <button
                              type="button"
                              onClick={() => handleVerifyMedia(m.id, 'verified')}
                              className="rounded-xl bg-[#DFEAE2] px-3 py-1.5 font-bold text-[#1F6B48]"
                            >
                              تأیید
                            </button>
                            <button
                              type="button"
                              onClick={() => handleVerifyMedia(m.id, 'rejected')}
                              className="rounded-xl border border-[#C23F2A]/35 bg-[#F8DED5]/60 px-3 py-1.5 font-semibold text-[#C23F2A]"
                            >
                              رد
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {tab === 'users' && (
        <div className="overflow-x-auto rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] shadow-xs">
          <table className="w-full min-w-[740px] text-right text-xs">
            <thead>
              <tr className="border-b border-[#E8E2DA] bg-[#F0EAE2]/70 text-[#727780]">
                <th className="p-4">نام کاربر</th>
                <th className="p-4">سازمان / موقعیت</th>
                <th className="p-4">ایمیل</th>
                <th className="p-4">نقش</th>
                <th className="p-4">وضعیت حساب</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E2DA]">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-[#F7F4EE]/60">
                  <td className="p-4 font-bold text-[#242B36]">{u.name}</td>
                  <td className="p-4 text-[#727780]">
                    <p>{u.organization}</p>
                    <p className="text-[11px]">
                      {u.province}، {u.city}
                    </p>
                  </td>
                  <td className="font-mono-tabular p-4 text-[#727780]" dir="ltr">
                    {u.email}
                  </td>
                  <td className="p-4">
                    <select
                      value={u.role}
                      onChange={(e) => updateUserRoleOrStatus(u.id, { role: e.target.value as UserRole })}
                      className="rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-2.5 py-1.5 text-xs font-semibold text-[#242B36]"
                    >
                      {(['super_admin', 'manager', 'provider', 'advertiser'] as UserRole[]).map((r) => (
                        <option key={r} value={r}>
                          {ROLE_LABELS[r]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() =>
                        updateUserRoleOrStatus(u.id, {
                          status: u.status === 'active' ? 'suspended' : 'active',
                        })
                      }
                      className={`rounded-xl px-3 py-1 text-xs font-bold ${
                        u.status === 'active'
                          ? 'bg-[#DFEAE2] text-[#1F6B48]'
                          : 'bg-[#F8DED5] text-[#C23F2A]'
                      }`}
                    >
                      {u.status === 'active' ? 'فعال' : 'تعلیق‌شده'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'content' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-8">
            {contentItems.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-4 text-xs shadow-xs"
              >
                <div>
                  <p className="font-semibold text-[#F26B4F]">
                    {c.section} ·{' '}
                    <span className="font-mono-tabular text-[#727780]">
                      {formatJalaliDate(c.updatedAt, 'short', marketConfig)}
                    </span>
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#242B36]">{c.title}</p>
                  <p className="mt-1 text-[#727780]">{c.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleContentStatus(c.id)}
                  className={`shrink-0 rounded-xl px-3 py-1.5 font-bold ${
                    c.status === 'منتشرشده' ? 'bg-[#DFEAE2] text-[#1F6B48]' : 'bg-[#FBE8D5] text-[#8D540B]'
                  }`}
                >
                  {c.status}
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!contentForm.title.trim()) {
                showToast('error', 'عنوان محتوا الزامی است');
                return;
              }
              addContentItem({
                ...contentForm,
                status: 'منتشرشده',
                author: 'تحریریه ALOVATION ایران',
              });
              setContentForm({ title: '', section: 'مقاله تخصصی', summary: '' });
            }}
            className="space-y-3 rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5 shadow-xs lg:col-span-4"
          >
            <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-[#242B36]">
              <Plus className="h-4 w-4 text-[#F26B4F]" />
              <span>افزودن محتوای جدید</span>
            </h3>
            <input
              type="text"
              value={contentForm.title}
              onChange={(e) => setContentForm({ ...contentForm, title: e.target.value })}
              placeholder="عنوان مقاله یا بنر..."
              className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-xs text-[#242B36]"
            />
            <select
              value={contentForm.section}
              onChange={(e) =>
                setContentForm({ ...contentForm, section: e.target.value as ContentItem['section'] })
              }
              className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-xs text-[#242B36]"
            >
              <option value="مقاله تخصصی">مقاله تخصصی</option>
              <option value="بنر معرفی">بنر معرفی</option>
              <option value="دسته‌بندی‌ها">دسته‌بندی‌ها</option>
              <option value="صفحه اصلی">صفحه اصلی</option>
            </select>
            <textarea
              rows={3}
              value={contentForm.summary}
              onChange={(e) => setContentForm({ ...contentForm, summary: e.target.value })}
              placeholder="خلاصه محتوا..."
              className="w-full rounded-xl border border-[#E8E2DA] bg-[#F7F4EE] px-3 py-2 text-xs text-[#242B36]"
            />
            <button type="submit" className="brand-gradient w-full rounded-xl py-2.5 text-xs font-bold text-white">
              انتشار در CMS
            </button>
          </form>
        </div>
      )}

      {tab === 'logs' && (
        <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-5 shadow-xs">
          <div className="divide-y divide-[#E8E2DA]">
            {activities.map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-4 py-3.5 text-xs">
                <div>
                  <p className="font-bold text-[#242B36]">{a.title}</p>
                  <p className="mt-0.5 text-[#727780]">{a.description}</p>
                </div>
                <div className="shrink-0 text-left">
                  <p className="font-semibold text-[#1F6B48]">{a.actor}</p>
                  <p className="font-mono-tabular text-[11px] text-[#727780]">
                    {formatJalaliDateTime(a.timestamp, marketConfig)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'market' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 shadow-xs lg:col-span-7">
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-[#F26B4F]" />
              <h3 className="text-base font-extrabold text-[#242B36]">
                پیکربندی فعال بازار (MarketConfig): {marketConfig.countryNameFa}
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-[#727780]">
              معماری پلتفرم به‌گونه‌ای طراحی شده است که تمام قوانین کشور، تقویم، واحد پولی، مالیات و روش‌های پرداخت از یک فایل تنظیمات مرکزی خوانده می‌شود تا توسعه به بازارهای منطقه‌ای و بین‌المللی در فازهای بعدی بدون بازنویسی کد انجام شود.
            </p>
            <div className="grid grid-cols-2 gap-3 rounded-2xl bg-[#F7F4EE] p-4 text-xs">
              <div>
                <p className="text-[#727780]">فاز فعلی:</p>
                <p className="mt-0.5 font-bold text-[#242B36]">{marketConfig.phaseLabel}</p>
              </div>
              <div>
                <p className="text-[#727780]">واحد پول و نمایش:</p>
                <p className="mt-0.5 font-bold text-[#1F6B48]">
                  {marketConfig.currency.baseCode} (نمایش به {marketConfig.currency.displayUnitLabel})
                </p>
              </div>
              <div>
                <p className="text-[#727780]">تقویم و منطقه زمانی:</p>
                <p className="font-mono-tabular mt-0.5 font-bold text-[#242B36]">
                  هجری شمسی ({marketConfig.timezone})
                </p>
              </div>
              <div>
                <p className="text-[#727780]">قانون مالیات:</p>
                <p className="mt-0.5 font-bold text-[#242B36]">
                  {marketConfig.taxConfig.label} ({formatNumberFa(marketConfig.taxConfig.ratePercent)}٪)
                </p>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-bold text-[#242B36]">روش‌های پرداخت پیکربندی‌شده:</p>
              <div className="space-y-2">
                {PAYMENT_METHOD_DEFINITIONS.map((pm) => {
                  const enabled = marketConfig.paymentConfig.enabledMethods.includes(pm.id);
                  return (
                    <div
                      key={pm.id}
                      className="flex items-center justify-between rounded-xl border border-[#E8E2DA] bg-[#F7F4EE]/60 px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#242B36]">{pm.label}</p>
                        <p className="text-[11px] text-[#727780]">{pm.description}</p>
                      </div>
                      <span
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                          enabled ? 'bg-[#DFEAE2] text-[#1F6B48]' : 'bg-[#F0EAE2] text-[#727780]'
                        }`}
                      >
                        {enabled ? 'فعال در MVP ایران' : 'فاز آتی'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-[#E8E2DA] bg-[#FFFFFF] p-6 shadow-xs lg:col-span-5">
            <h3 className="text-sm font-extrabold text-[#242B36]">نقشه راه توسعه بازارها (Multi-Market Ready)</h3>
            <p className="text-xs text-[#727780]">
              ارزهای آتی پشتیبانی‌شده در مدل داده: {marketConfig.currency.supportedFutureCurrencies.join(' · ')}
            </p>
            <div className="space-y-2.5">
              {FUTURE_MARKET_PRESETS.map((preset) => (
                <div
                  key={preset.id}
                  className={`rounded-xl border p-3.5 text-xs ${
                    preset.status === 'active'
                      ? 'border-[#1F6B48]/40 bg-[#DFEAE2]/45'
                      : 'border-[#E8E2DA] bg-[#F7F4EE]/70'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#242B36]">{preset.countryNameFa}</span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                        preset.status === 'active'
                          ? 'bg-[#1F6B48] text-white'
                          : 'bg-[#F0EAE2] text-[#727780]'
                      }`}
                    >
                      {preset.status === 'active' ? 'فعال' : 'فاز آتی'}
                    </span>
                  </div>
                  <p className="font-mono-tabular mt-1 text-[11px] text-[#727780]">
                    ارز: {preset.currency} · تقویم: {preset.calendar === 'jalali' ? 'شمسی' : 'میلادی'} ·{' '}
                    {preset.timezone}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
