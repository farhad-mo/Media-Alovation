import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Megaphone,
  Phone,
  User,
} from 'lucide-react';
import { AlovationLogo } from '../../components/common/AlovationLogo';
import { useApp } from '../../context/AppContext';
import { IRAN_PROVINCES_CITIES } from '../../config/marketConfig';
import {
  validateIranianPhone,
  validateIranianPostalCode,
} from '../../utils/formatters';

type AuthMode = 'login' | 'register' | 'forgot';
type LoginContextRole = 'advertiser' | 'provider' | 'admin';
type RegisterRole = 'advertiser' | 'provider';

const DEMO_CREDENTIAL_PRESETS: Array<{
  role: LoginContextRole;
  label: string;
  email: string;
}> = [
  { role: 'advertiser', label: 'تبلیغ‌دهنده', email: 'brand@kish-hospitality-demo.ir' },
  { role: 'provider', label: 'ارائه‌دهنده', email: 'media@airport-screens-demo.ir' },
  { role: 'admin', label: 'مدیریت', email: 'admin@alovation.ir' },
];

const ORANGE_CTA =
  'inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#F5944F] to-[#E2622B] px-6 py-3 text-sm font-bold text-white shadow-[0_12px_26px_-10px_rgba(226,98,43,0.5)] transition-all duration-200 hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap';

const INPUT_BASE =
  'w-full rounded-xl border bg-[#FAF8F5] py-2.5 text-sm text-[#16202C] placeholder:text-[#98A0AB] transition-all duration-150 focus:bg-white focus:outline-none focus:ring-2';

function getInputClass(hasError?: boolean) {
  return `${INPUT_BASE} ${
    hasError
      ? 'border-[#DC2626]/70 focus:border-[#DC2626] focus:ring-[#DC2626]/15'
      : 'border-[#E6DDD3] hover:border-[#D4C9BC] focus:border-[#E2622B] focus:ring-[#E2622B]/15'
  }`;
}

function getPasswordStrength(password: string): { score: number; label: string; color: string } {
  if (!password) return { score: 0, label: '', color: '' };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Za-z]/.test(password) && /\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score: 1, label: 'ضعیف', color: 'bg-[#DC2626]' };
  if (score === 2) return { score: 2, label: 'متوسط', color: 'bg-[#F59E0B]' };
  if (score === 3) return { score: 3, label: 'خوب', color: 'bg-[#10B981]' };
  return { score: 4, label: 'قوی', color: 'bg-[#059669]' };
}

const formTransition = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.24, ease: [0.16, 1, 0.3, 1] as const },
};

export const AuthPage: React.FC = () => {
  const { loginAsDemoUser, registerDemoAccount, showToast, marketConfig } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const roleParam = searchParams.get('role');
  const initialRole: RegisterRole = roleParam === 'provider' ? 'provider' : 'advertiser';

  const [mode, setMode] = useState<AuthMode>(() =>
    location.pathname.startsWith('/register') ? 'register' : 'login'
  );

  // Sync mode when user navigates via header/footer links
  useEffect(() => {
    if (location.pathname.startsWith('/register')) {
      setMode('register');
    } else if (location.pathname.startsWith('/login')) {
      setMode((prev) => (prev === 'forgot' ? 'forgot' : 'login'));
    }
  }, [location.pathname]);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginErrors, setLoginErrors] = useState<{ email?: string; password?: string }>({});

  // Forgot state
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  // Register state
  const [regStep, setRegStep] = useState<1 | 2>(1);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [regErrors, setRegErrors] = useState<Record<string, string>>({});
  const [regForm, setRegForm] = useState({
    role: initialRole,
    name: '',
    organization: '',
    email: '',
    password: '',
    phone: '',
    province: 'تهران',
    city: 'تهران',
    postalCode: '',
    addressLine: '',
  });

  useEffect(() => {
    if (roleParam === 'provider' || roleParam === 'advertiser') {
      setRegForm((prev) => ({ ...prev, role: roleParam }));
    }
  }, [roleParam]);

  const switchMode = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setResetSent(false);
    setLoginErrors({});
    setRegErrors({});
    if (nextMode === 'register') {
      setRegStep(1);
    }
    const query =
      nextMode === 'register' && regForm.role === 'provider' ? '?role=provider' : '';
    window.history.replaceState(null, '', `/${nextMode}${query}`);
  };

  const applyDemoPreset = (preset: (typeof DEMO_CREDENTIAL_PRESETS)[number]) => {
    setLoginEmail(preset.email);
    setLoginPassword('12345678');
    setLoginErrors({});
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { email?: string; password?: string } = {};
    if (!loginEmail.trim() || !loginEmail.includes('@')) {
      nextErrors.email = 'ایمیل معتبر وارد کنید.';
    }
    if (loginPassword.length < 4) {
      nextErrors.password = 'رمز عبور حداقل ۴ کاراکتر است.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setLoginErrors(nextErrors);
      return;
    }
    setLoginErrors({});
    const user = loginAsDemoUser(loginEmail);
    if (user) {
      navigate('/app');
    } else {
      setLoginErrors({ email: 'حساب کاربری با این ایمیل یافت نشد.' });
    }
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim() || !resetEmail.includes('@')) {
      showToast('error', 'لطفاً ایمیل معتبر وارد کنید');
      return;
    }
    setResetSent(true);
    showToast('success', 'درخواست بازیابی ثبت شد');
  };

  const selectedProvinceCities =
    IRAN_PROVINCES_CITIES.find((p) => p.province === regForm.province)?.cities || ['تهران'];

  const strength = getPasswordStrength(regForm.password);

  const updateRegField = <K extends keyof typeof regForm>(key: K, value: (typeof regForm)[K]) => {
    setRegForm((prev) => ({ ...prev, [key]: value }));
    if (regErrors[key]) {
      setRegErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const validateRegStepOne = () => {
    const nextErrors: Record<string, string> = {};
    if (!regForm.name.trim()) nextErrors.name = 'نام را وارد کنید.';
    if (!regForm.organization.trim()) {
      nextErrors.organization =
        regForm.role === 'provider' ? 'نام مجموعه را وارد کنید.' : 'نام برند را وارد کنید.';
    }
    if (!regForm.email.trim() || !regForm.email.includes('@')) {
      nextErrors.email = 'ایمیل معتبر وارد کنید.';
    }
    if (regForm.password.length < 6) {
      nextErrors.password = 'حداقل ۶ کاراکتر.';
    }
    setRegErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (regStep === 1) {
      if (validateRegStepOne()) setRegStep(2);
      return;
    }

    const nextErrors: Record<string, string> = {};
    if (!validateIranianPhone(regForm.phone)) {
      nextErrors.phone = 'شماره تماس معتبر نیست (مثال: 09120000000).';
    }
    if (regForm.postalCode.trim() && !validateIranianPostalCode(regForm.postalCode)) {
      nextErrors.postalCode = 'کد پستی ۱۰ رقمی است.';
    }
    if (!acceptedTerms) {
      nextErrors.terms = 'پذیرش قوانین الزامی است.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setRegErrors(nextErrors);
      return;
    }

    registerDemoAccount({
      name: regForm.name.trim(),
      email: regForm.email.trim(),
      phone: regForm.phone.trim(),
      organization: regForm.organization.trim(),
      role: regForm.role,
      country: marketConfig.countryNameFa,
      province: regForm.province,
      city: regForm.city,
      addressLine: regForm.addressLine.trim(),
      postalCode: regForm.postalCode.trim(),
    });
    navigate('/app');
  };

  const activeTab: 'login' | 'register' = mode === 'register' ? 'register' : 'login';

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#FAF6F0] text-[#16202C]">
        {/* Subtle ambient atmospheric backdrop */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -top-32 right-1/4 h-[420px] w-[420px] rounded-full bg-[#F5944F]/14 blur-[110px]" />
          <div className="absolute -bottom-32 left-1/4 h-[380px] w-[380px] rounded-full bg-[#E2622B]/10 blur-[120px]" />
        </div>

        {/* Minimal Top Header */}
        <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-5 py-6 sm:px-8">
          <Link to="/" className="transition-opacity hover:opacity-80">
            <AlovationLogo palette="sunset" />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-[#5B636E] transition-colors hover:text-[#16202C]"
          >
            <span>بازگشت به خانه</span>
            <ArrowLeft className="h-3.5 w-3.5" />
          </Link>
        </header>

        {/* Centered Minimal Auth Card */}
        <main className="relative z-10 flex flex-1 items-center justify-center px-4 pb-12 pt-2">
          <motion.div
            layout
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[430px] overflow-hidden rounded-[26px] border border-[#E7DDD2] bg-white/95 p-6 shadow-[0_24px_60px_-28px_rgba(22,32,44,0.18)] backdrop-blur-md sm:p-8"
          >
            {/* Sliding Segmented Switch */}
            {mode !== 'forgot' && (
              <div
                role="tablist"
                aria-label="تغییر بین ورود و ثبت‌نام"
                className="relative mb-7 grid grid-cols-2 rounded-xl bg-[#F3ECE3] p-1"
              >
                {(['login', 'register'] as const).map((tab) => {
                  const isActive = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => switchMode(tab)}
                      className={`relative z-10 rounded-lg py-2 text-xs font-bold whitespace-nowrap transition-colors duration-200 ${
                        isActive ? 'text-[#16202C]' : 'text-[#6E7580] hover:text-[#16202C]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="auth-mode-indicator"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className="absolute inset-0 -z-10 rounded-lg bg-white shadow-[0_2px_8px_rgba(22,32,44,0.08)]"
                        />
                      )}
                      {tab === 'login' ? 'ورود' : 'ثبت‌نام'}
                    </button>
                  );
                })}
              </div>
            )}

            <AnimatePresence mode="wait" initial={false}>
              {mode === 'forgot' ? (
                <motion.div key="forgot" {...formTransition}>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setResetSent(false);
                    }}
                    className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B636E] transition-colors hover:text-[#16202C]"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                    <span>بازگشت به ورود</span>
                  </button>

                  <h1 className="text-xl font-black text-[#16202C]">بازیابی رمز عبور</h1>

                  {resetSent ? (
                    <div className="mt-5 rounded-xl border border-[#10B981]/25 bg-[#ECFDF5] p-4">
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                        <p className="text-xs leading-relaxed text-[#065F46]">
                          لینک بازیابی برای <span dir="ltr" className="font-bold">{resetEmail}</span> ارسال شد.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleResetSubmit} className="mt-5 space-y-4">
                      <div>
                        <label htmlFor="reset-email" className="mb-1.5 block text-xs font-bold text-[#2C3540]">
                          ایمیل
                        </label>
                        <div className="relative">
                          <Mail className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A0AB]" />
                          <input
                            id="reset-email"
                            type="email"
                            dir="ltr"
                            value={resetEmail}
                            onChange={(e) => setResetEmail(e.target.value)}
                            placeholder="name@company.ir"
                            className={`${getInputClass(false)} pl-4 pr-10 text-left`}
                          />
                        </div>
                      </div>
                      <motion.button
                        whileTap={{ scale: 0.985 }}
                        type="submit"
                        className={ORANGE_CTA}
                      >
                        <span>ارسال لینک بازیابی</span>
                        <ArrowLeft className="h-4 w-4" />
                      </motion.button>
                    </form>
                  )}
                </motion.div>
              ) : mode === 'login' ? (
                <motion.div key="login" {...formTransition}>
                  <h1 className="text-center text-[22px] font-black text-[#16202C]">
                    ورود به حساب
                  </h1>

                  <form onSubmit={handleLogin} noValidate className="mt-6 space-y-4">
                    <div>
                      <label htmlFor="login-email" className="mb-1.5 block text-xs font-bold text-[#2C3540]">
                        ایمیل
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A0AB]" />
                        <input
                          id="login-email"
                          type="email"
                          dir="ltr"
                          autoComplete="email"
                          value={loginEmail}
                          onChange={(e) => {
                            setLoginEmail(e.target.value);
                            if (loginErrors.email) {
                              setLoginErrors((prev) => ({ ...prev, email: undefined }));
                            }
                          }}
                          placeholder="name@company.ir"
                          aria-invalid={Boolean(loginErrors.email)}
                          className={`${getInputClass(Boolean(loginErrors.email))} pl-4 pr-10 text-left`}
                        />
                      </div>
                      {loginErrors.email && (
                        <p role="alert" className="mt-1 text-[11px] font-medium text-[#DC2626]">
                          {loginErrors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-center justify-between">
                        <label htmlFor="login-password" className="text-xs font-bold text-[#2C3540]">
                          رمز عبور
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setResetEmail(loginEmail);
                            setMode('forgot');
                          }}
                          className="text-[11px] font-semibold text-[#E2622B] transition-colors hover:text-[#B94D1E]"
                        >
                          فراموشی رمز؟
                        </button>
                      </div>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A0AB]" />
                        <input
                          id="login-password"
                          type={showLoginPassword ? 'text' : 'password'}
                          dir="ltr"
                          autoComplete="current-password"
                          value={loginPassword}
                          onChange={(e) => {
                            setLoginPassword(e.target.value);
                            if (loginErrors.password) {
                              setLoginErrors((prev) => ({ ...prev, password: undefined }));
                            }
                          }}
                          placeholder="••••••••"
                          aria-invalid={Boolean(loginErrors.password)}
                          className={`${getInputClass(Boolean(loginErrors.password))} pl-10 pr-10 text-left`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowLoginPassword((prev) => !prev)}
                          aria-label={showLoginPassword ? 'مخفی کردن رمز' : 'نمایش رمز'}
                          className="absolute left-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#7A818C] transition-colors hover:bg-[#F3ECE3] hover:text-[#16202C]"
                        >
                          {showLoginPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      {loginErrors.password && (
                        <p role="alert" className="mt-1 text-[11px] font-medium text-[#DC2626]">
                          {loginErrors.password}
                        </p>
                      )}
                    </div>

                    <motion.button
                      whileTap={{ scale: 0.985 }}
                      type="submit"
                      className={`${ORANGE_CTA} mt-2`}
                    >
                      <span>ورود</span>
                      <ArrowLeft className="h-4 w-4" />
                    </motion.button>
                  </form>

                  {/* Minimal Quick Access */}
                  <div className="mt-6 border-t border-[#EFE7DD] pt-4">
                    <span className="block text-center text-[11px] font-medium text-[#7A818C]">
                      ورود سریع با حساب نمایشی
                    </span>
                    <div className="mt-2.5 grid grid-cols-3 gap-2">
                      {DEMO_CREDENTIAL_PRESETS.map((preset) => (
                        <button
                          key={preset.role}
                          type="button"
                          onClick={() => applyDemoPreset(preset)}
                          className={`rounded-lg border py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                            loginEmail === preset.email
                              ? 'border-[#E2622B] bg-[#FFF4EE] text-[#C84E1B]'
                              : 'border-[#E6DDD3] bg-[#FAF8F5] text-[#4B525C] hover:border-[#D4C9BC] hover:text-[#16202C]'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="register" {...formTransition}>
                  <h1 className="text-center text-[22px] font-black text-[#16202C]">
                    ساخت حساب
                  </h1>

                  {/* Compact 2-Step Bar */}
                  <div className="mt-4 flex items-center justify-center gap-2">
                    {[1, 2].map((s) => (
                      <button
                        key={s}
                        type="button"
                        aria-label={`مرحله ${s}`}
                        onClick={() => {
                          if (s === 1) setRegStep(1);
                          else if (validateRegStepOne()) setRegStep(2);
                        }}
                        className="flex items-center gap-1.5"
                      >
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold transition-colors ${
                            regStep > s
                              ? 'bg-[#E2622B] text-white'
                              : regStep === s
                                ? 'bg-[#16202C] text-white'
                                : 'bg-[#EAE1D7] text-[#7A818C]'
                          }`}
                        >
                          {regStep > s ? <Check className="h-3 w-3" /> : s === 1 ? '۱' : '۲'}
                        </span>
                        {s === 1 && (
                          <span
                            className={`h-0.5 w-8 rounded-full transition-colors ${
                              regStep === 2 ? 'bg-[#E2622B]' : 'bg-[#EAE1D7]'
                            }`}
                          />
                        )}
                      </button>
                    ))}
                  </div>

                  <form onSubmit={handleRegisterSubmit} noValidate className="mt-5">
                    <AnimatePresence mode="wait" initial={false}>
                      {regStep === 1 ? (
                        <motion.div
                          key="reg-step-1"
                          initial={{ opacity: 0, x: 12 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -12 }}
                          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                          className="space-y-3.5"
                        >
                          {/* Compact Role Switcher */}
                          <div className="grid grid-cols-2 gap-2">
                            {(
                              [
                                { value: 'advertiser', label: 'تبلیغ‌دهنده', Icon: Megaphone },
                                { value: 'provider', label: 'ارائه‌دهنده رسانه', Icon: Building2 },
                              ] as const
                            ).map(({ value, label, Icon }) => {
                              const active = regForm.role === value;
                              return (
                                <button
                                  key={value}
                                  type="button"
                                  onClick={() => updateRegField('role', value)}
                                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-[11.5px] font-bold whitespace-nowrap transition-all duration-150 ${
                                    active
                                      ? 'border-[#E2622B] bg-[#FFF4EE] text-[#C84E1B]'
                                      : 'border-[#E6DDD3] bg-[#FAF8F5] text-[#5B636E] hover:border-[#D4C9BC]'
                                  }`}
                                >
                                  <Icon className="h-3.5 w-3.5 shrink-0" />
                                  <span>{label}</span>
                                </button>
                              );
                            })}
                          </div>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <label htmlFor="reg-name" className="mb-1 block text-xs font-bold text-[#2C3540]">
                                نام و نام خانوادگی
                              </label>
                              <div className="relative">
                                <User className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A0AB]" />
                                <input
                                  id="reg-name"
                                  type="text"
                                  value={regForm.name}
                                  onChange={(e) => updateRegField('name', e.target.value)}
                                  placeholder="نام کامل"
                                  className={`${getInputClass(Boolean(regErrors.name))} pl-3 pr-9`}
                                />
                              </div>
                              {regErrors.name && (
                                <p role="alert" className="mt-1 text-[11px] font-medium text-[#DC2626]">
                                  {regErrors.name}
                                </p>
                              )}
                            </div>

                            <div>
                              <label htmlFor="reg-org" className="mb-1 block text-xs font-bold text-[#2C3540]">
                                {regForm.role === 'provider' ? 'نام رسانه' : 'نام برند'}
                              </label>
                              <div className="relative">
                                <Building2 className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A0AB]" />
                                <input
                                  id="reg-org"
                                  type="text"
                                  value={regForm.organization}
                                  onChange={(e) => updateRegField('organization', e.target.value)}
                                  placeholder="سازمان یا شرکت"
                                  className={`${getInputClass(Boolean(regErrors.organization))} pl-3 pr-9`}
                                />
                              </div>
                              {regErrors.organization && (
                                <p role="alert" className="mt-1 text-[11px] font-medium text-[#DC2626]">
                                  {regErrors.organization}
                                </p>
                              )}
                            </div>
                          </div>

                          <div>
                            <label htmlFor="reg-email" className="mb-1 block text-xs font-bold text-[#2C3540]">
                              ایمیل
                            </label>
                            <div className="relative">
                              <Mail className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A0AB]" />
                              <input
                                id="reg-email"
                                type="email"
                                dir="ltr"
                                autoComplete="email"
                                value={regForm.email}
                                onChange={(e) => updateRegField('email', e.target.value)}
                                placeholder="info@company.ir"
                                className={`${getInputClass(Boolean(regErrors.email))} pl-4 pr-10 text-left`}
                              />
                            </div>
                            {regErrors.email && (
                              <p role="alert" className="mt-1 text-[11px] font-medium text-[#DC2626]">
                                {regErrors.email}
                              </p>
                            )}
                          </div>

                          <div>
                            <div className="mb-1 flex items-center justify-between">
                              <label htmlFor="reg-password" className="text-xs font-bold text-[#2C3540]">
                                رمز عبور
                              </label>
                              {strength.label && (
                                <span className="text-[11px] font-medium text-[#7A818C]">
                                  {strength.label}
                                </span>
                              )}
                            </div>
                            <div className="relative">
                              <Lock className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A0AB]" />
                              <input
                                id="reg-password"
                                type={showRegPassword ? 'text' : 'password'}
                                dir="ltr"
                                autoComplete="new-password"
                                value={regForm.password}
                                onChange={(e) => updateRegField('password', e.target.value)}
                                placeholder="حداقل ۶ کاراکتر"
                                className={`${getInputClass(Boolean(regErrors.password))} pl-10 pr-10 text-left`}
                              />
                              <button
                                type="button"
                                onClick={() => setShowRegPassword((prev) => !prev)}
                                aria-label={showRegPassword ? 'مخفی کردن رمز' : 'نمایش رمز'}
                                className="absolute left-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#7A818C] transition-colors hover:bg-[#F3ECE3] hover:text-[#16202C]"
                              >
                                {showRegPassword ? (
                                  <EyeOff className="h-4 w-4" />
                                ) : (
                                  <Eye className="h-4 w-4" />
                                )}
                              </button>
                            </div>
                            {regForm.password && (
                              <div className="mt-1.5 grid grid-cols-4 gap-1" aria-hidden="true">
                                {[1, 2, 3, 4].map((lvl) => (
                                  <div
                                    key={lvl}
                                    className={`h-1 rounded-full transition-colors duration-200 ${
                                      lvl <= strength.score ? strength.color : 'bg-[#EAE1D7]'
                                    }`}
                                  />
                                ))}
                              </div>
                            )}
                            {regErrors.password && (
                              <p role="alert" className="mt-1 text-[11px] font-medium text-[#DC2626]">
                                {regErrors.password}
                              </p>
                            )}
                          </div>

                          <motion.button
                            whileTap={{ scale: 0.985 }}
                            type="submit"
                            className={`${ORANGE_CTA} mt-1`}
                          >
                            <span>ادامه</span>
                            <ArrowLeft className="h-4 w-4" />
                          </motion.button>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="reg-step-2"
                          initial={{ opacity: 0, x: -12 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 12 }}
                          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                          className="space-y-3.5"
                        >
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <label htmlFor="reg-phone" className="mb-1 block text-xs font-bold text-[#2C3540]">
                                شماره تماس
                              </label>
                              <div className="relative">
                                <Phone className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A0AB]" />
                                <input
                                  id="reg-phone"
                                  type="tel"
                                  dir="ltr"
                                  value={regForm.phone}
                                  onChange={(e) => updateRegField('phone', e.target.value)}
                                  placeholder="09120000000"
                                  className={`${getInputClass(Boolean(regErrors.phone))} pl-3 pr-9 text-left tabular-nums`}
                                />
                              </div>
                              {regErrors.phone && (
                                <p role="alert" className="mt-1 text-[11px] font-medium text-[#DC2626]">
                                  {regErrors.phone}
                                </p>
                              )}
                            </div>

                            <div>
                              <label htmlFor="reg-postal" className="mb-1 block text-xs font-bold text-[#2C3540]">
                                کد پستی (اختیاری)
                              </label>
                              <input
                                id="reg-postal"
                                type="text"
                                dir="ltr"
                                maxLength={10}
                                value={regForm.postalCode}
                                onChange={(e) => updateRegField('postalCode', e.target.value)}
                                placeholder="1915713111"
                                className={`${getInputClass(Boolean(regErrors.postalCode))} px-3.5 text-left tabular-nums`}
                              />
                              {regErrors.postalCode && (
                                <p role="alert" className="mt-1 text-[11px] font-medium text-[#DC2626]">
                                  {regErrors.postalCode}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label htmlFor="reg-province" className="mb-1 block text-xs font-bold text-[#2C3540]">
                                استان
                              </label>
                              <select
                                id="reg-province"
                                value={regForm.province}
                                onChange={(e) => {
                                  const nextProv = e.target.value;
                                  const firstCity =
                                    IRAN_PROVINCES_CITIES.find((p) => p.province === nextProv)
                                      ?.cities[0] || nextProv;
                                  setRegForm((prev) => ({
                                    ...prev,
                                    province: nextProv,
                                    city: firstCity,
                                  }));
                                }}
                                className={`${getInputClass(false)} px-3`}
                              >
                                {IRAN_PROVINCES_CITIES.map((p) => (
                                  <option key={p.province} value={p.province}>
                                    {p.province}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label htmlFor="reg-city" className="mb-1 block text-xs font-bold text-[#2C3540]">
                                شهر
                              </label>
                              <select
                                id="reg-city"
                                value={regForm.city}
                                onChange={(e) => updateRegField('city', e.target.value)}
                                className={`${getInputClass(false)} px-3`}
                              >
                                {selectedProvinceCities.map((c) => (
                                  <option key={c} value={c}>
                                    {c}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div>
                            <label htmlFor="reg-address" className="mb-1 block text-xs font-bold text-[#2C3540]">
                              نشانی (اختیاری)
                            </label>
                            <div className="relative">
                              <MapPin className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A0AB]" />
                              <input
                                id="reg-address"
                                type="text"
                                value={regForm.addressLine}
                                onChange={(e) => updateRegField('addressLine', e.target.value)}
                                placeholder="خیابان، پلاک، واحد"
                                className={`${getInputClass(false)} pl-3.5 pr-10`}
                              />
                            </div>
                          </div>

                          <label className="flex cursor-pointer items-center gap-2 pt-0.5 text-xs text-[#4B525C] select-none">
                            <input
                              type="checkbox"
                              checked={acceptedTerms}
                              onChange={(e) => {
                                setAcceptedTerms(e.target.checked);
                                if (regErrors.terms) {
                                  setRegErrors((prev) => {
                                    const next = { ...prev };
                                    delete next.terms;
                                    return next;
                                  });
                                }
                              }}
                              className="h-4 w-4 shrink-0 rounded border-[#CFC3B5] text-[#E2622B] accent-[#E2622B]"
                            />
                            <span>قوانین همکاری در ALOVATION را می‌پذیرم.</span>
                          </label>
                          {regErrors.terms && (
                            <p role="alert" className="text-[11px] font-medium text-[#DC2626]">
                              {regErrors.terms}
                            </p>
                          )}

                          <div className="flex items-center gap-2.5 pt-1">
                            <button
                              type="button"
                              onClick={() => setRegStep(1)}
                              className="inline-flex shrink-0 items-center justify-center rounded-xl border border-[#E6DDD3] bg-[#FAF8F5] px-4 py-3 text-xs font-bold text-[#2C3540] transition-colors hover:border-[#D4C9BC]"
                            >
                              <ArrowRight className="h-4 w-4" />
                            </button>
                            <motion.button
                              whileTap={{ scale: 0.985 }}
                              type="submit"
                              className={ORANGE_CTA}
                            >
                              <span>ثبت‌نام</span>
                              <ArrowLeft className="h-4 w-4" />
                            </motion.button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </main>
      </div>
    </MotionConfig>
  );
};

export const LoginPage: React.FC = () => <AuthPage />;
export const RegisterPage: React.FC = () => <AuthPage />;
