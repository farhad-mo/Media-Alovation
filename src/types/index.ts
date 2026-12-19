export type UserRole = 'super_admin' | 'manager' | 'provider' | 'advertiser';

export type CurrencyCode = 'IRR' | 'USD' | 'EUR' | 'AED';

export type PaymentMethodType =
  | 'bank_transfer_sheba'
  | 'corporate_check'
  | 'manual_finance_verify'
  | 'future_gateway';

export interface AddressInfo {
  country: string;
  province: string;
  city: string;
  addressLine: string;
  postalCode: string;
}

export interface MarketConfig {
  id: string;
  countryCode: string;
  countryNameFa: string;
  countryNameEn: string;
  phaseLabel: string;
  provinceLabel: string;
  cityLabel: string;
  postalCodeLabel: string;
  timezone: string;
  language: 'fa' | 'en';
  direction: 'rtl' | 'ltr';
  calendar: 'jalali' | 'gregorian';
  currency: {
    baseCode: CurrencyCode;
    displayUnitCode: string;
    displayUnitLabel: string;
    conversionFactorToDisplay: number;
    supportedFutureCurrencies: CurrencyCode[];
  };
  phoneFormat: {
    countryDialCode: string;
    mobileExample: string;
    landlineExample: string;
    regexPattern: string;
  };
  addressFormat: {
    requireProvince: boolean;
    requireCity: boolean;
    requirePostalCode: boolean;
    postalCodeDigits: number;
  };
  taxConfig: {
    enabled: boolean;
    ratePercent: number;
    label: string;
  };
  pricingRules: {
    defaultPlatformCommissionPercent: number;
    defaultManagementFeePercent: number;
    minOrderBaseIrr: number;
  };
  paymentConfig: {
    enabledMethods: PaymentMethodType[];
    futureOnlineGatewaysReady: boolean;
    companyBankName: string;
    companySheba: string;
  };
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  organization: string;
  title: string;
  country: string;
  province: string;
  city: string;
  address?: AddressInfo;
  avatarInitials: string;
  providerId?: string;
  advertiserId?: string;
  status: 'active' | 'suspended';
  isSampleData?: boolean;
}

export type MediaCategory =
  | 'In-flight Magazine'
  | 'Airport Digital Screens'
  | 'Airport Billboards'
  | 'Terminal Ambient Advertising'
  | 'CIP & VIP Lounges'
  | 'Aviation Websites'
  | 'Aviation News Media'
  | 'Sponsored Aviation Content'
  | 'Aviation Social Media'
  | 'Aviation Events'
  | 'Aviation Training Centers'
  | 'Aviation Services & Equipment';

export type VerificationStatus =
  | 'unverified'
  | 'under_review'
  | 'verified'
  | 'rejected'
  | 'suspended';

export type CooperationType = 'Direct Booking' | 'RFQ Only' | 'Programmatic' | 'Sponsorship';

export interface AvailabilitySlot {
  month: string;
  label: string;
  totalCapacity: number;
  availableUnits: number;
  heldUnits: number;
  bookedUnits: number;
  status: 'available' | 'limited' | 'booked';
}

export interface MediaItem {
  id: string;
  name: string;
  persianTitle: string;
  providerId: string;
  providerName: string;
  category: MediaCategory;
  country: string;
  province: string;
  city: string;
  airportName?: string;
  description: string;
  imageUrl?: string;
  visualTheme: 'sky' | 'terminal' | 'cabin' | 'billboard' | 'expo' | 'lounge' | 'digital' | 'editorial';
  featured: boolean;
  active: boolean;
  verificationStatus: VerificationStatus;
  verificationNote?: string;
  rating: number;
  reviewCount: number;
  monthlyAudience: number;
  audienceType: string;
  ageRange: string;
  genderSplit?: string;
  geography: string;
  incomeLevel?: string;
  targetIndustries: string[];
  placementType: string;
  dimensions: string;
  fileFormat: string;
  displayDuration: string;
  impressionsPerMonth: number;
  contentRestrictions: string;
  currency: CurrencyCode;
  basePrice: number;
  pricingUnit: 'ماهانه' | 'هفتگی' | 'شماره چاپ' | 'رویداد' | 'کمپین';
  seasonalPrice: number;
  productionFee: number;
  discountTerms: string;
  availableWindow: string;
  cooperationType: CooperationType;
  availabilityCalendar: AvailabilitySlot[];
  verifiedPerformance?: {
    avgCtr?: string;
    dwellTime?: string;
    reachGrowth?: string;
    completionRate?: string;
  };
  isSampleData: boolean;
  createdAt: string;
}

export interface ProviderDocument {
  id: string;
  title: string;
  type: 'مجوز رسمی' | 'کاتالوگ رسانه' | 'گواهی مالکیت' | 'تأییدیه حسابرسی';
  uploadedAt: string;
  fileSize: string;
}

export interface MediaProvider {
  id: string;
  name: string;
  persianName: string;
  type: string;
  country: string;
  province: string;
  city: string;
  address?: AddressInfo;
  website: string;
  contactName: string;
  email: string;
  phone: string;
  verificationStatus: VerificationStatus;
  onboardingStep?: number;
  rejectionReason?: string;
  rating: number;
  responseRate: number;
  mediaCount: number;
  currency: CurrencyCode;
  totalRevenue: number;
  documents: ProviderDocument[];
  description: string;
  isSampleData: boolean;
}

export interface ClientActivity {
  id: string;
  type: 'note' | 'call' | 'meeting' | 'email';
  title: string;
  summary: string;
  createdAt: string;
  author: string;
}

export interface AdvertiserClient {
  id: string;
  companyName: string;
  clientType: string;
  country: string;
  province: string;
  city: string;
  address?: AddressInfo;
  representative: string;
  email: string;
  phone: string;
  relationshipStatus: 'فعال' | 'در حال مذاکره' | 'جدید' | 'غیرفعال';
  currency: CurrencyCode;
  contractValue: number;
  campaignsCount: number;
  lastActivityDate: string;
  activities: ClientActivity[];
  isSampleData: boolean;
}

export type CampaignStatus =
  | 'پیش‌نویس'
  | 'در انتظار تأیید'
  | 'در انتظار قیمت'
  | 'در انتظار پرداخت'
  | 'برنامه‌ریزی‌شده'
  | 'در حال اجرا'
  | 'تکمیل‌شده'
  | 'لغوشده';

export type CreativeApprovalStatus =
  | 'در انتظار ارسال'
  | 'در حال بررسی'
  | 'تأییدشده'
  | 'نیازمند اصلاح';

export type AdvertisingObjective =
  | 'Brand Awareness'
  | 'Lead Generation'
  | 'Product Launch'
  | 'Sales'
  | 'Event Promotion'
  | 'Corporate Branding';

export interface CampaignMediaAllocation {
  mediaId: string;
  mediaName: string;
  allocatedBudget: number;
}

export interface Campaign {
  id: string;
  name: string;
  brandName: string;
  advertiserId: string;
  advertiserName: string;
  description: string;
  industry: string;
  productOrService: string;
  objective: AdvertisingObjective;
  targetAudience: {
    country: string;
    province: string;
    city: string;
    ageGroup: string;
    audienceType: string;
    targetIndustry: string;
    segment: 'B2B' | 'B2C' | 'B2B & B2C';
  };
  mediaAllocations: CampaignMediaAllocation[];
  currency: CurrencyCode;
  totalBudget: number;
  managementFee: number;
  productionFee: number;
  platformCommission: number;
  finalTotal: number;
  startDate: string;
  endDate: string;
  scheduleNote: string;
  creativeAssets: {
    headline: string;
    destinationUrl: string;
    mediaType: 'تصویر' | 'ویدئو' | 'بنر تعاملی' | 'رپورتاژ چاپی';
    assetFileName: string;
    designNotes: string;
    approvalStatus: CreativeApprovalStatus;
    reviewNote?: string;
  };
  deliveryProof?: {
    fileName: string;
    submittedAt: string;
    verified: boolean;
  };
  status: CampaignStatus;
  progress: number;
  isSampleData: boolean;
  createdAt: string;
}

export type OrderWorkflowStatus =
  | 'Draft'
  | 'Submitted'
  | 'Provider Review'
  | 'Quotation Sent'
  | 'Negotiation'
  | 'Approved'
  | 'Payment Pending'
  | 'Confirmed'
  | 'Scheduled'
  | 'In Progress'
  | 'Awaiting Proof'
  | 'Completed'
  | 'Cancelled';

export interface OrderTimelineEvent {
  id: string;
  status: OrderWorkflowStatus;
  title: string;
  actor: string;
  timestamp: string;
  note?: string;
}

export interface OrderDocument {
  id: string;
  name: string;
  category: 'فایل تبلیغاتی' | 'پیش‌فاکتور' | 'تاییدیه اکران' | 'قرارداد' | 'فیش واریزی';
  uploadedAt: string;
}

export interface Order {
  id: string;
  orderCode: string;
  campaignId: string;
  campaignName: string;
  mediaId: string;
  mediaName: string;
  providerId: string;
  providerName: string;
  advertiserId: string;
  advertiserName: string;
  slotMonth?: string;
  unitsBooked?: number;
  reservationType?: 'none' | 'temporary_hold' | 'confirmed';
  currency: CurrencyCode;
  price: number;
  commission: number;
  providerNet: number;
  commissionRate: number;
  status: OrderWorkflowStatus;
  paymentStatus: 'پرداخت‌نشده' | 'در انتظار تایید' | 'پرداخت‌شده';
  paymentMethod?: PaymentMethodType;
  paymentTrackingRef?: string;
  paymentNote?: string;
  creativeStatus?: CreativeApprovalStatus;
  proofFileName?: string;
  proofVerified?: boolean;
  createdAt: string;
  executionDate: string;
  endDate: string;
  timeline: OrderTimelineEvent[];
  documents: OrderDocument[];
  notes: string;
  isSampleData: boolean;
}

export type RFQStatus = 'جدید' | 'در حال بررسی' | 'پیشنهاد ارسال‌شده' | 'اصلاح قیمت' | 'تأییدشده' | 'ردشده';

export interface RFQRequest {
  id: string;
  rfqCode: string;
  title: string;
  companyName: string;
  advertiserId: string;
  campaignType: string;
  mediaIds: string[];
  mediaNames: string[];
  providerId: string;
  providerName: string;
  currency: CurrencyCode;
  suggestedBudget: number;
  quotedPrice?: number;
  executionDate: string;
  proposedSchedule?: string;
  description: string;
  providerNote?: string;
  attachmentName?: string;
  status: RFQStatus;
  createdAt: string;
  isSampleData: boolean;
}

export interface Transaction {
  id: string;
  txCode: string;
  orderId: string;
  orderCode: string;
  providerId?: string;
  advertiserId?: string;
  clientName: string;
  currency: CurrencyCode;
  amount: number;
  type: 'پرداخت سفارش' | 'کمیسیون پلتفرم' | 'هزینه مدیریت کمپین' | 'تولید محتوا' | 'تسویه با رسانه';
  paymentMethod?: PaymentMethodType;
  trackingRef?: string;
  date: string;
  status: 'تکمیل‌شده' | 'در انتظار پرداخت' | 'تسویه‌نشده';
  isSampleData: boolean;
}

export interface CommissionRule {
  id: string;
  scope: 'عمومی پلتفرم' | 'دسته رسانه' | 'اختصاصی ارائه‌دهنده' | 'اختصاصی مشتری';
  targetName: string;
  ratePercent: number;
  effectiveFrom: string;
  active: boolean;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  orderCode: string;
  advertiserId?: string;
  providerId?: string;
  clientName: string;
  currency: CurrencyCode;
  subtotal: number;
  managementFee: number;
  tax: number;
  total: number;
  issueDate: string;
  dueDate: string;
  paymentMethod?: PaymentMethodType;
  trackingRef?: string;
  status: 'پیش‌فاکتور' | 'در انتظار پرداخت' | 'پرداخت‌شده' | 'سررسید گذشته';
  isSampleData: boolean;
}

export type ContractStatus =
  | 'Draft'
  | 'Pending Review'
  | 'Awaiting Signature'
  | 'Active'
  | 'Expired'
  | 'Cancelled';

export interface Contract {
  id: string;
  contractCode: string;
  title: string;
  counterpartyName: string;
  counterpartyRole: 'Media Provider' | 'Advertiser';
  providerId?: string;
  advertiserId?: string;
  orderCode?: string;
  startDate: string;
  endDate: string;
  currency: CurrencyCode;
  value: number;
  status: ContractStatus;
  attachmentName: string;
  notes: string;
  isSampleData: boolean;
}

export interface ActivityLog {
  id: string;
  type: 'media_created' | 'rfq_submitted' | 'campaign_approved' | 'order_paid' | 'campaign_completed' | 'contract_signed';
  title: string;
  description: string;
  actor: string;
  timestamp: string;
  isSampleData: boolean;
}

export type NotificationCategory = 'orders' | 'media' | 'rfq' | 'finance' | 'campaigns' | 'contracts' | 'messages';

export interface AppNotification {
  id: string;
  category: NotificationCategory;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  linkTo: string;
}

export interface ChatMessage {
  id: string;
  senderName: string;
  senderRole: UserRole;
  body: string;
  timestamp: string;
  isOwn?: boolean;
}

export interface MessageThread {
  id: string;
  subject: string;
  participantName: string;
  participantOrg: string;
  participantType: 'ارائه‌دهنده رسانه' | 'تبلیغ‌دهنده' | 'مدیریت Alovation';
  orderCode?: string;
  folder: 'inbox' | 'sent' | 'orders';
  unreadCount: number;
  lastUpdated: string;
  messages: ChatMessage[];
}

export interface ContentItem {
  id: string;
  title: string;
  section: 'صفحه اصلی' | 'دسته‌بندی‌ها' | 'مقاله تخصصی' | 'بنر معرفی';
  status: 'منتشرشده' | 'پیش‌نویس';
  updatedAt: string;
  author: string;
  summary: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  description?: string;
}
