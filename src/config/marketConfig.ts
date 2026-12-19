import { CurrencyCode, MarketConfig, PaymentMethodType } from '../types';

export interface ProvinceCityEntry {
  province: string;
  cities: string[];
}

export interface AirportEntry {
  code: string;
  nameFa: string;
  city: string;
  province: string;
}

export const IRAN_PROVINCES_CITIES: ProvinceCityEntry[] = [
  { province: 'تهران', cities: ['تهران', 'شهریار', 'ری'] },
  { province: 'خراسان رضوی', cities: ['مشهد', 'نیشابور', 'سبزوار'] },
  { province: 'اصفهان', cities: ['اصفهان', 'کاشان'] },
  { province: 'فارس', cities: ['شیراز', 'لار'] },
  { province: 'آذربایجان شرقی', cities: ['تبریز', 'مراغه'] },
  { province: 'هرمزگان', cities: ['کیش', 'بندرعباس', 'قشم'] },
  { province: 'خوزستان', cities: ['اهواز', 'آبادان'] },
  { province: 'یزد', cities: ['یزد'] },
  { province: 'کرمان', cities: ['کرمان', 'سیرجان'] },
  { province: 'مازندران', cities: ['ساری', 'رامسر'] },
];

export const IRAN_AIRPORTS: AirportEntry[] = [
  { code: 'THR', nameFa: 'فرودگاه بین‌المللی مهرآباد', city: 'تهران', province: 'تهران' },
  { code: 'IKA', nameFa: 'فرودگاه بین‌المللی امام خمینی (ره)', city: 'تهران', province: 'تهران' },
  { code: 'MHD', nameFa: 'فرودگاه بین‌المللی شهید هاشمی‌نژاد مشهد', city: 'مشهد', province: 'خراسان رضوی' },
  { code: 'IFN', nameFa: 'فرودگاه بین‌المللی شهید بهشتی اصفهان', city: 'اصفهان', province: 'اصفهان' },
  { code: 'SYZ', nameFa: 'فرودگاه بین‌المللی شهید دستغیب شیراز', city: 'شیراز', province: 'فارس' },
  { code: 'KIH', nameFa: 'فرودگاه بین‌المللی کیش', city: 'کیش', province: 'هرمزگان' },
  { code: 'TBZ', nameFa: 'فرودگاه بین‌المللی شهید مدنی تبریز', city: 'تبریز', province: 'آذربایجان شرقی' },
  { code: 'BND', nameFa: 'فرودگاه بین‌المللی بندرعباس', city: 'بندرعباس', province: 'هرمزگان' },
  { code: 'AWZ', nameFa: 'فرودگاه بین‌المللی شهید قاسم سلیمانی اهواز', city: 'اهواز', province: 'خوزستان' },
  { code: 'AZD', nameFa: 'فرودگاه بین‌المللی شهید صدوقی یزد', city: 'یزد', province: 'یزد' },
  { code: 'KER', nameFa: 'فرودگاه بین‌المللی آیت‌الله هاشمی رفسنجانی کرمان', city: 'کرمان', province: 'کرمان' },
  { code: 'SRY', nameFa: 'فرودگاه بین‌المللی دشت ناز ساری', city: 'ساری', province: 'مازندران' },
];

export const CURRENCY_DEFINITIONS: Record<
  CurrencyCode,
  {
    code: CurrencyCode;
    nameFa: string;
    displayUnitCode: string;
    displayUnitLabel: string;
    conversionFactorToDisplay: number;
    locale: string;
    decimals: number;
  }
> = {
  IRR: {
    code: 'IRR',
    nameFa: 'ریال ایران (نمایش بر مبنای تومان)',
    displayUnitCode: 'TMN',
    displayUnitLabel: 'تومان',
    conversionFactorToDisplay: 10,
    locale: 'fa-IR',
    decimals: 0,
  },
  USD: {
    code: 'USD',
    nameFa: 'دلار آمریکا (توسعه بین‌المللی آتی)',
    displayUnitCode: 'USD',
    displayUnitLabel: 'دلار',
    conversionFactorToDisplay: 1,
    locale: 'en-US',
    decimals: 0,
  },
  EUR: {
    code: 'EUR',
    nameFa: 'یورو (توسعه بین‌المللی آتی)',
    displayUnitCode: 'EUR',
    displayUnitLabel: 'یورو',
    conversionFactorToDisplay: 1,
    locale: 'de-DE',
    decimals: 0,
  },
  AED: {
    code: 'AED',
    nameFa: 'درهم امارات (توسعه بین‌المللی آتی)',
    displayUnitCode: 'AED',
    displayUnitLabel: 'درهم',
    conversionFactorToDisplay: 1,
    locale: 'ar-AE',
    decimals: 0,
  },
};

export const PAYMENT_METHOD_DEFINITIONS: {
  id: PaymentMethodType;
  label: string;
  description: string;
  requiresReference: boolean;
}[] = [
  {
    id: 'bank_transfer_sheba',
    label: 'حواله بانکی / پایا و ساتنا (شبا)',
    description: 'واریز مستقیم به حساب بانکی شرکتی و ثبت شماره پیگیری شبا',
    requiresReference: true,
  },
  {
    id: 'corporate_check',
    label: 'چک صیادی سازمانی',
    description: 'ثبت شناسه صیادی و تأیید دریافت توسط واحد مالی',
    requiresReference: true,
  },
  {
    id: 'manual_finance_verify',
    label: 'تأیید دستی واحد مالی (پیش‌فاکتور رسمی)',
    description: 'ثبت وضعیت پرداخت پس از بررسی فیش واریزی در امور مالی',
    requiresReference: true,
  },
  {
    id: 'future_gateway',
    label: 'درگاه پرداخت آنلاین (آماده اتصال در فاز بعدی)',
    description: 'ساختار توسعه‌پذیر برای اتصال درگاه‌های پرداخت بانکی در آینده',
    requiresReference: false,
  },
];

export const IRAN_MARKET_CONFIG: MarketConfig = {
  id: 'IR',
  countryCode: 'IR',
  countryNameFa: 'ایران',
  countryNameEn: 'Iran',
  phaseLabel: 'فاز اول راه‌اندازی (بازار اختصاصی ایران)',
  provinceLabel: 'استان',
  cityLabel: 'شهر',
  postalCodeLabel: 'کد پستی ۱۰ رقمی',
  timezone: 'Asia/Tehran',
  language: 'fa',
  direction: 'rtl',
  calendar: 'jalali',
  currency: {
    baseCode: 'IRR',
    displayUnitCode: 'TMN',
    displayUnitLabel: 'تومان',
    conversionFactorToDisplay: 10,
    supportedFutureCurrencies: ['USD', 'EUR', 'AED'],
  },
  phoneFormat: {
    countryDialCode: '+98',
    mobileExample: '09120000000',
    landlineExample: '021-44000000',
    regexPattern: '^(\\+98|0)?(9\\d{9}|[1-8]\\d{9})$',
  },
  addressFormat: {
    requireProvince: true,
    requireCity: true,
    requirePostalCode: true,
    postalCodeDigits: 10,
  },
  taxConfig: {
    enabled: true,
    ratePercent: 10,
    label: 'مالیات بر ارزش افزوده',
  },
  pricingRules: {
    defaultPlatformCommissionPercent: 15,
    defaultManagementFeePercent: 8,
    minOrderBaseIrr: 10_000_000,
  },
  paymentConfig: {
    enabledMethods: ['bank_transfer_sheba', 'corporate_check', 'manual_finance_verify'],
    futureOnlineGatewaysReady: true,
    companyBankName: 'بانک نمونه تجارت الکترونیک ایران',
    companySheba: 'IR000000000000000000000000 (نمونه)',
  },
};

export const FUTURE_MARKET_PRESETS: Array<{
  id: string;
  countryNameFa: string;
  currency: CurrencyCode;
  calendar: 'jalali' | 'gregorian';
  timezone: string;
  status: 'active' | 'planned';
}> = [
  {
    id: 'IR',
    countryNameFa: 'ایران (بازار فعال MVP)',
    currency: 'IRR',
    calendar: 'jalali',
    timezone: 'Asia/Tehran',
    status: 'active',
  },
  {
    id: 'UAE',
    countryNameFa: 'امارات و حوزه خلیج فارس (فاز توسعه آتی)',
    currency: 'AED',
    calendar: 'gregorian',
    timezone: 'Asia/Dubai',
    status: 'planned',
  },
  {
    id: 'EU',
    countryNameFa: 'بازار اروپا (فاز توسعه آتی)',
    currency: 'EUR',
    calendar: 'gregorian',
    timezone: 'Europe/Berlin',
    status: 'planned',
  },
  {
    id: 'GLOBAL',
    countryNameFa: 'شبکه بین‌المللی (فاز توسعه آتی)',
    currency: 'USD',
    calendar: 'gregorian',
    timezone: 'UTC',
    status: 'planned',
  },
];
