import { CURRENCY_DEFINITIONS, IRAN_MARKET_CONFIG } from '../config/marketConfig';
import {
  AdvertisingObjective,
  CampaignStatus,
  ContractStatus,
  CooperationType,
  CurrencyCode,
  MarketConfig,
  MediaCategory,
  OrderWorkflowStatus,
  PaymentMethodType,
  UserRole,
  VerificationStatus,
} from '../types';

/**
 * Converts canonical IRR (Iranian Rial) amounts to display Toman when IRR is active,
 * or keeps 1:1 for future currencies (USD/EUR/AED).
 * All internal state & arithmetic strictly stays in the underlying currency unit (IRR for Iran MVP).
 */
export function toDisplayAmount(
  baseAmount: number,
  currencyCode: CurrencyCode = 'IRR',
  marketConfig: MarketConfig = IRAN_MARKET_CONFIG
): number {
  const factor =
    currencyCode === marketConfig.currency.baseCode
      ? marketConfig.currency.conversionFactorToDisplay
      : CURRENCY_DEFINITIONS[currencyCode]?.conversionFactorToDisplay ?? 1;
  return Math.round(baseAmount / factor);
}

export function tomanToIrr(tomanAmount: number): number {
  return Math.round((Number(tomanAmount) || 0) * 10);
}

export function irrToToman(irrAmount: number): number {
  return Math.round((Number(irrAmount) || 0) / 10);
}

export function formatNumberFa(num: number): string {
  return new Intl.NumberFormat('fa-IR').format(Math.round(num));
}

export function formatCurrency(
  baseAmount: number,
  currencyCode: CurrencyCode = 'IRR',
  marketConfig: MarketConfig = IRAN_MARKET_CONFIG
): string {
  const def = CURRENCY_DEFINITIONS[currencyCode] ?? CURRENCY_DEFINITIONS.IRR;
  const displayValue = toDisplayAmount(baseAmount, currencyCode, marketConfig);
  if (currencyCode === 'IRR') {
    return `${new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 0 }).format(displayValue)} ${def.displayUnitLabel}`;
  }
  return `${new Intl.NumberFormat(def.locale, { maximumFractionDigits: def.decimals }).format(displayValue)} ${def.displayUnitLabel}`;
}

export function formatCompactCurrency(
  baseAmount: number,
  currencyCode: CurrencyCode = 'IRR',
  marketConfig: MarketConfig = IRAN_MARKET_CONFIG
): string {
  const def = CURRENCY_DEFINITIONS[currencyCode] ?? CURRENCY_DEFINITIONS.IRR;
  const displayValue = toDisplayAmount(baseAmount, currencyCode, marketConfig);
  if (currencyCode === 'IRR') {
    if (displayValue >= 1_000_000_000) {
      return `${new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 1 }).format(displayValue / 1_000_000_000)} میلیارد تومان`;
    }
    if (displayValue >= 1_000_000) {
      return `${new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 1 }).format(displayValue / 1_000_000)} میلیون تومان`;
    }
    if (displayValue >= 1_000) {
      return `${new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 0 }).format(displayValue / 1_000)} هزار تومان`;
    }
    return `${formatNumberFa(displayValue)} تومان`;
  }
  return `${new Intl.NumberFormat(def.locale).format(displayValue)} ${def.displayUnitLabel}`;
}

export function formatCompactTomanNumber(baseAmountIrr: number): string {
  const toman = irrToToman(baseAmountIrr);
  if (toman >= 1_000_000_000) {
    return `${new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 1 }).format(toman / 1_000_000_000)} م.ت`;
  }
  if (toman >= 1_000_000) {
    return `${new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 0 }).format(toman / 1_000_000)} م.ت`;
  }
  return formatNumberFa(toman);
}

export function formatCompactNumber(num: number): string {
  if (num >= 1_000_000) {
    return `${new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 1 }).format(num / 1_000_000)} میلیون`;
  }
  if (num >= 1_000) {
    return `${new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 0 }).format(num / 1_000)} هزار`;
  }
  return formatNumberFa(num);
}

/**
 * Converts an ISO date or ISO datetime string (stored in standard UTC/Tehran ISO format)
 * into a Jalali (Solar Hijri) Persian display string in Asia/Tehran timezone.
 */
export function formatJalaliDate(
  isoInput?: string,
  style: 'short' | 'long' | 'monthYear' = 'short',
  marketConfig: MarketConfig = IRAN_MARKET_CONFIG
): string {
  if (!isoInput) return '—';
  // If already formatted in Persian text (e.g. '۲ ساعت پیش'), return directly
  if (/[\u0600-\u06FF]/.test(isoInput) && !/^\d{4}-\d{2}/.test(isoInput)) {
    return isoInput;
  }
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(isoInput)
    ? `${isoInput}T12:00:00+03:30`
    : isoInput;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return isoInput;

  const calendarLocale = marketConfig.calendar === 'jalali' ? 'fa-IR-u-ca-persian' : 'en-US';
  try {
    if (style === 'monthYear') {
      return new Intl.DateTimeFormat(calendarLocale, {
        timeZone: marketConfig.timezone,
        year: 'numeric',
        month: 'long',
      }).format(date);
    }
    if (style === 'long') {
      return new Intl.DateTimeFormat(calendarLocale, {
        timeZone: marketConfig.timezone,
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }).format(date);
    }
    return new Intl.DateTimeFormat(calendarLocale, {
      timeZone: marketConfig.timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  } catch {
    return isoInput;
  }
}

export function formatJalaliDateTime(
  isoInput?: string,
  marketConfig: MarketConfig = IRAN_MARKET_CONFIG
): string {
  if (!isoInput) return '—';
  if (/[\u0600-\u06FF]/.test(isoInput) && !/^\d{4}-\d{2}/.test(isoInput)) {
    return isoInput;
  }
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(isoInput)
    ? `${isoInput}T12:00:00+03:30`
    : isoInput;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return isoInput;
  const calendarLocale = marketConfig.calendar === 'jalali' ? 'fa-IR-u-ca-persian' : 'en-US';
  try {
    return new Intl.DateTimeFormat(calendarLocale, {
      timeZone: marketConfig.timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return isoInput;
  }
}

export function normalizeDigitsToEnglish(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

export function validateIranianPhone(phone: string): boolean {
  const cleaned = normalizeDigitsToEnglish(phone).replace(/[\s()-]/g, '');
  return /^(\+98|0098|0)?(9\d{9}|[1-8]\d{9})$/.test(cleaned);
}

export function validateIranianPostalCode(postalCode: string): boolean {
  const cleaned = normalizeDigitsToEnglish(postalCode).replace(/[\s-]/g, '');
  return /^\d{10}$/.test(cleaned);
}

export function formatIranianPhoneDisplay(phone: string): string {
  const digits = normalizeDigitsToEnglish(phone);
  return digits.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
}

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'مدیر ارشد سیستم',
  manager: 'مدیر عملیات Alovation',
  provider: 'ارائه‌دهنده رسانه',
  advertiser: 'تبلیغ‌دهنده / برند',
};

export const CATEGORY_LABELS: Record<MediaCategory, string> = {
  'In-flight Magazine': 'تبلیغات مجلات داخل پرواز',
  'Airport Digital Screens': 'تبلیغات نمایشگرهای فرودگاهی',
  'Airport Billboards': 'بیلبوردهای فرودگاهی',
  'Terminal Ambient Advertising': 'تبلیغات محیطی ترمینال‌ها',
  'CIP & VIP Lounges': 'تبلیغات سالن‌های CIP و VIP',
  'Aviation Websites': 'تبلیغات وب‌سایت‌های هوانوردی',
  'Aviation News Media': 'تبلیغات رسانه‌های خبری هوانوردی',
  'Sponsored Aviation Content': 'تبلیغات محتوایی تخصصی',
  'Aviation Social Media': 'تبلیغات شبکه‌های اجتماعی هوانوردی',
  'Aviation Events': 'تبلیغات رویدادها و نمایشگاه‌های هوانوردی',
  'Aviation Training Centers': 'تبلیغات مراکز آموزشی هوانوردی',
  'Aviation Services & Equipment': 'تبلیغات خدمات و تجهیزات صنعت هوانوردی',
};

export const ALL_MEDIA_CATEGORIES: MediaCategory[] = [
  'In-flight Magazine',
  'Airport Digital Screens',
  'Airport Billboards',
  'Terminal Ambient Advertising',
  'CIP & VIP Lounges',
  'Aviation Websites',
  'Aviation News Media',
  'Sponsored Aviation Content',
  'Aviation Social Media',
  'Aviation Events',
  'Aviation Training Centers',
  'Aviation Services & Equipment',
];

export const ADVERTISER_SEGMENTS: string[] = [
  'شرکت‌های هواپیمایی',
  'آژانس‌های مسافرتی',
  'شرکت‌های گردشگری',
  'هتل‌ها و مجموعه‌های اقامتی',
  'شرکت‌های تجهیزات فرودگاهی',
  'شرکت‌های خدمات زمینی',
  'مراکز آموزش هوانوردی',
  'شرکت‌های تعمیر و نگهداری هواپیما',
  'شرکت‌های فناوری',
  'بانک‌ها و مؤسسات مالی',
  'برندهای تجاری',
  'شرکت‌های خدمات سازمانی',
];

export const COOPERATION_LABELS: Record<CooperationType, string> = {
  'Direct Booking': 'رزرو مستقیم',
  'RFQ Only': 'استعلام قیمت (پیش‌فاکتور)',
  Programmatic: 'تحویل برنامه‌ریزی‌شده دیجیتال',
  Sponsorship: 'حمایت مالی و اسپانسرشیپ',
};

export const OBJECTIVE_LABELS: Record<AdvertisingObjective, string> = {
  'Brand Awareness': 'آگاهی از برند',
  'Lead Generation': 'جذب سرنخ تجاری (B2B)',
  'Product Launch': 'معرفی محصول یا خدمت جدید',
  Sales: 'افزایش فروش و رزرو',
  'Event Promotion': 'تبلیغ رویداد و نمایشگاه',
  'Corporate Branding': 'جایگاه‌یابی سازمانی',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethodType, string> = {
  bank_transfer_sheba: 'حواله بانکی / شبا',
  corporate_check: 'چک صیادی سازمانی',
  manual_finance_verify: 'تأیید دستی واحد مالی',
  future_gateway: 'درگاه آنلاین (آتی)',
};

export const VERIFICATION_LABELS: Record<VerificationStatus, string> = {
  unverified: 'تأییدنشده',
  under_review: 'در حال بررسی',
  verified: 'تأییدشده',
  rejected: 'ردشده',
  suspended: 'تعلیق‌شده',
};

export const ORDER_STATUS_LABELS: Record<OrderWorkflowStatus, string> = {
  Draft: 'پیش‌نویس',
  Submitted: 'ثبت‌شده',
  'Provider Review': 'بررسی ارائه‌دهنده',
  'Quotation Sent': 'ارسال پیش‌فاکتور',
  Negotiation: 'مذاکره مستقیم',
  Approved: 'تأیید ظرفیت',
  'Payment Pending': 'در انتظار پرداخت',
  Confirmed: 'قطعی‌شده',
  Scheduled: 'زمان‌بندی‌شده',
  'In Progress': 'در حال اجرا',
  'Awaiting Proof': 'در انتظار گزارش اجرا',
  Completed: 'تکمیل‌شده',
  Cancelled: 'لغوشده',
};

export const ORDER_WORKFLOW_SEQUENCE: OrderWorkflowStatus[] = [
  'Draft',
  'Submitted',
  'Provider Review',
  'Quotation Sent',
  'Negotiation',
  'Approved',
  'Payment Pending',
  'Confirmed',
  'Scheduled',
  'In Progress',
  'Awaiting Proof',
  'Completed',
];

export const VALID_ORDER_TRANSITIONS: Record<OrderWorkflowStatus, OrderWorkflowStatus[]> = {
  Draft: ['Submitted', 'Cancelled'],
  Submitted: ['Provider Review', 'Quotation Sent', 'Cancelled'],
  'Provider Review': ['Quotation Sent', 'Negotiation', 'Approved', 'Cancelled'],
  'Quotation Sent': ['Negotiation', 'Approved', 'Cancelled'],
  Negotiation: ['Quotation Sent', 'Approved', 'Cancelled'],
  Approved: ['Payment Pending', 'Confirmed', 'Cancelled'],
  'Payment Pending': ['Confirmed', 'Cancelled'],
  Confirmed: ['Scheduled', 'In Progress', 'Cancelled'],
  Scheduled: ['In Progress', 'Cancelled'],
  'In Progress': ['Awaiting Proof', 'Completed'],
  'Awaiting Proof': ['Completed', 'In Progress'],
  Completed: [],
  Cancelled: [],
};

export const CONTRACT_STATUS_LABELS: Record<ContractStatus, string> = {
  Draft: 'پیش‌نویس',
  'Pending Review': 'در انتظار بررسی',
  'Awaiting Signature': 'در انتظار امضا',
  Active: 'فعال',
  Expired: 'منقضی‌شده',
  Cancelled: 'لغوشده',
};

export const CAMPAIGN_STATUS_LIST: CampaignStatus[] = [
  'پیش‌نویس',
  'در انتظار تأیید',
  'در انتظار قیمت',
  'در انتظار پرداخت',
  'برنامه‌ریزی‌شده',
  'در حال اجرا',
  'تکمیل‌شده',
  'لغوشده',
];

export function exportToCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const csvContent =
    '\uFEFF' +
    [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
