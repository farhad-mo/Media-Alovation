import React, { createContext, useContext, useEffect, useState } from 'react';
import { IRAN_MARKET_CONFIG } from '../config/marketConfig';
import {
  ActivityLog,
  AdvertiserClient,
  AppNotification,
  AvailabilitySlot,
  Campaign,
  CampaignStatus,
  ClientActivity,
  CommissionRule,
  ContentItem,
  Contract,
  ContractStatus,
  CreativeApprovalStatus,
  Invoice,
  MarketConfig,
  MediaItem,
  MediaProvider,
  MessageThread,
  Order,
  OrderWorkflowStatus,
  PaymentMethodType,
  RFQRequest,
  ToastMessage,
  Transaction,
  UserAccount,
  UserRole,
  VerificationStatus,
} from '../types';
import {
  DEMO_USERS,
  SEED_ACTIVITIES,
  SEED_ADVERTISERS,
  SEED_CAMPAIGNS,
  SEED_COMMISSION_RULES,
  SEED_CONTENT_ITEMS,
  SEED_CONTRACTS,
  SEED_INVOICES,
  SEED_MEDIA,
  SEED_NOTIFICATIONS,
  SEED_ORDERS,
  SEED_PROVIDERS,
  SEED_RFQS,
  SEED_THREADS,
  SEED_TRANSACTIONS,
} from '../data/seedData';
import { ORDER_STATUS_LABELS, VALID_ORDER_TRANSITIONS } from '../utils/formatters';

const STORAGE_KEY = 'alovation_iran_mvp_state_v2';

interface PersistedState {
  marketConfig: MarketConfig;
  currentUser: UserAccount;
  users: UserAccount[];
  media: MediaItem[];
  providers: MediaProvider[];
  clients: AdvertiserClient[];
  campaigns: Campaign[];
  orders: Order[];
  rfqs: RFQRequest[];
  transactions: Transaction[];
  commissionRules: CommissionRule[];
  invoices: Invoice[];
  contracts: Contract[];
  activities: ActivityLog[];
  notifications: AppNotification[];
  threads: MessageThread[];
  contentItems: ContentItem[];
  compareIds: string[];
}

function migrateSlot(slot: AvailabilitySlot): AvailabilitySlot {
  const held = slot.heldUnits ?? 0;
  const booked = slot.bookedUnits ?? 0;
  const avail = slot.availableUnits ?? 0;
  const total = slot.totalCapacity ?? avail + held + booked;
  const status: AvailabilitySlot['status'] =
    avail <= 0 ? 'booked' : avail <= 2 ? 'limited' : 'available';
  return { ...slot, totalCapacity: total, heldUnits: held, bookedUnits: booked, availableUnits: avail, status };
}

function migrateState(parsed: PersistedState): PersistedState {
  return {
    ...parsed,
    marketConfig: parsed.marketConfig || IRAN_MARKET_CONFIG,
    media: parsed.media.map((m) => ({
      ...m,
      currency: m.currency || 'IRR',
      availabilityCalendar: (m.availabilityCalendar || []).map(migrateSlot),
    })),
    campaigns: parsed.campaigns.map((c) => ({
      ...c,
      currency: c.currency || 'IRR',
      creativeAssets: {
        ...c.creativeAssets,
        approvalStatus: c.creativeAssets?.approvalStatus || 'تأییدشده',
      },
    })),
    orders: parsed.orders.map((o) => ({
      ...o,
      currency: o.currency || 'IRR',
      providerNet: o.providerNet ?? o.price - o.commission,
      reservationType: o.reservationType ?? (o.status === 'Cancelled' ? 'none' : 'confirmed'),
    })),
  };
}

function getInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed && Array.isArray(parsed.media) && parsed.currentUser) {
        return migrateState(parsed);
      }
    }
  } catch {
    // Fallback to Iran-first seed data
  }
  return {
    marketConfig: IRAN_MARKET_CONFIG,
    currentUser: DEMO_USERS[0],
    users: DEMO_USERS,
    media: SEED_MEDIA,
    providers: SEED_PROVIDERS,
    clients: SEED_ADVERTISERS,
    campaigns: SEED_CAMPAIGNS,
    orders: SEED_ORDERS,
    rfqs: SEED_RFQS,
    transactions: SEED_TRANSACTIONS,
    commissionRules: SEED_COMMISSION_RULES,
    invoices: SEED_INVOICES,
    contracts: SEED_CONTRACTS,
    activities: SEED_ACTIVITIES,
    notifications: SEED_NOTIFICATIONS,
    threads: SEED_THREADS,
    contentItems: SEED_CONTENT_ITEMS,
    compareIds: ['med-1', 'med-2'],
  };
}

interface ConfirmDialogState {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
}

interface AppContextValue extends PersistedState {
  toasts: ToastMessage[];
  showToast: (type: ToastMessage['type'], title: string, description?: string) => void;
  dismissToast: (id: string) => void;
  confirmDialog: ConfirmDialogState | null;
  requestConfirm: (options: Omit<ConfirmDialogState, 'open'>) => void;
  closeConfirm: () => void;
  globalSearchOpen: boolean;
  setGlobalSearchOpen: (open: boolean) => void;
  switchRole: (role: UserRole) => void;
  loginAsDemoUser: (email: string) => UserAccount | null;
  registerDemoAccount: (data: {
    name: string;
    email: string;
    phone?: string;
    organization: string;
    role: 'provider' | 'advertiser';
    country?: string;
    province?: string;
    city?: string;
    addressLine?: string;
    postalCode?: string;
  }) => UserAccount;
  updateCurrentUser: (patch: Partial<UserAccount>) => void;
  updateUserRoleOrStatus: (userId: string, patch: Partial<UserAccount>) => void;
  updateProviderProfile: (providerId: string, patch: Partial<MediaProvider>) => void;
  resetDemoData: () => void;

  // Media CRUD & Compare
  addMedia: (item: Omit<MediaItem, 'id' | 'createdAt' | 'isSampleData'>) => MediaItem;
  updateMedia: (id: string, patch: Partial<MediaItem>) => void;
  deleteMedia: (id: string) => void;
  verifyMedia: (id: string, status: VerificationStatus, note?: string) => void;
  verifyProvider: (id: string, status: VerificationStatus, reason?: string) => void;
  toggleCompare: (mediaId: string) => void;
  clearCompare: () => void;

  // Campaigns
  addCampaign: (campaign: Omit<Campaign, 'id' | 'createdAt' | 'isSampleData'>) => Campaign;
  updateCampaignStatus: (id: string, status: CampaignStatus) => void;
  updateCampaignCreativeStatus: (
    campaignId: string,
    approvalStatus: CreativeApprovalStatus,
    reviewNote?: string
  ) => void;
  submitCampaignProof: (campaignId: string, fileName: string) => void;
  verifyCampaignDelivery: (campaignId: string) => void;
  deleteCampaign: (id: string) => void;

  // Orders & Inventory Holds & Payments
  createOrderFromBooking: (payload: {
    media: MediaItem;
    campaignId?: string;
    campaignName: string;
    executionDate: string;
    endDate: string;
    slotMonth?: string;
    units?: number;
    notes: string;
    price?: number;
  }) => Order | null;
  updateOrderStatus: (orderId: string, status: OrderWorkflowStatus, note?: string) => void;
  submitOrderPaymentClaim: (
    orderId: string,
    payload: { paymentMethod: PaymentMethodType; trackingRef: string; note?: string }
  ) => void;
  recordOrderPayment: (orderId: string) => void;
  submitOrderProof: (orderId: string, fileName: string) => void;
  verifyOrderCompletion: (orderId: string) => void;

  // RFQs
  createRFQ: (rfq: Omit<RFQRequest, 'id' | 'rfqCode' | 'createdAt' | 'status' | 'isSampleData'>) => RFQRequest;
  respondToRFQ: (
    rfqId: string,
    payload: {
      status: RFQRequest['status'];
      quotedPrice?: number;
      proposedSchedule?: string;
      providerNote?: string;
    }
  ) => void;
  convertRFQToOrder: (rfqId: string) => Order | null;

  // CRM & Messages
  addClient: (client: Omit<AdvertiserClient, 'id' | 'activities' | 'lastActivityDate' | 'isSampleData'>) => void;
  updateClient: (id: string, patch: Partial<AdvertiserClient>) => void;
  addClientActivity: (clientId: string, activity: Omit<ClientActivity, 'id' | 'createdAt' | 'author'>) => void;
  sendMessageToThread: (threadId: string, body: string) => void;
  createThread: (payload: {
    subject: string;
    participantName: string;
    participantOrg: string;
    participantType: MessageThread['participantType'];
    orderCode?: string;
    initialBody: string;
  }) => MessageThread;
  markThreadRead: (threadId: string) => void;

  // Finance & Contracts & CMS & Notifications
  updateCommissionRule: (id: string, ratePercent: number) => void;
  addCommissionRule: (rule: Omit<CommissionRule, 'id'>) => void;
  createInvoice: (payload: {
    orderCode: string;
    clientName: string;
    subtotal: number;
    managementFee: number;
    dueDate: string;
  }) => void;
  markInvoicePaid: (invoiceId: string) => void;
  settleProviderTransaction: (transactionId: string, trackingRef?: string) => void;
  addContract: (contract: Omit<Contract, 'id' | 'contractCode' | 'isSampleData'>) => void;
  updateContractStatus: (id: string, status: ContractStatus) => void;
  addContentItem: (item: Omit<ContentItem, 'id' | 'updatedAt'>) => void;
  toggleContentStatus: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(getInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null);
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const showToast = (type: ToastMessage['type'], title: string, description?: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, title, description }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const requestConfirm = (options: Omit<ConfirmDialogState, 'open'>) => {
    setConfirmDialog({ ...options, open: true });
  };

  const closeConfirm = () => {
    setConfirmDialog(null);
  };

  const getCommissionRateFor = (media?: MediaItem, providerId?: string): number => {
    const provRule = state.commissionRules.find(
      (r) =>
        r.active &&
        r.scope === 'اختصاصی ارائه‌دهنده' &&
        media &&
        r.targetName === media.providerName
    );
    if (provRule) return provRule.ratePercent;

    const catRule = state.commissionRules.find(
      (r) => r.active && r.scope === 'دسته رسانه' && media && r.targetName.includes(media.category)
    );
    if (catRule) return catRule.ratePercent;

    const providerMatch = state.providers.find((p) => p.id === providerId);
    if (providerMatch) {
      const pRule = state.commissionRules.find(
        (r) => r.active && r.scope === 'اختصاصی ارائه‌دهنده' && r.targetName === providerMatch.persianName
      );
      if (pRule) return pRule.ratePercent;
    }

    const globalRule = state.commissionRules.find((r) => r.active && r.scope === 'عمومی پلتفرم');
    return globalRule ? globalRule.ratePercent : state.marketConfig.pricingRules.defaultPlatformCommissionPercent;
  };

  const switchRole = (role: UserRole) => {
    const matched = state.users.find((u) => u.role === role) || DEMO_USERS.find((u) => u.role === role);
    if (matched) {
      setState((prev) => ({ ...prev, currentUser: matched }));
      showToast('info', 'تغییر نقش کاربری', `پنل با نقش «${matched.title}» نمایش داده می‌شود.`);
    }
  };

  const loginAsDemoUser = (email: string) => {
    const matched = state.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!matched) {
      showToast('error', 'حساب کاربری یافت نشد', 'لطفاً یکی از ایمیل‌های نمونه موجود را انتخاب کنید.');
      return null;
    }
    setState((prev) => ({ ...prev, currentUser: matched }));
    showToast('success', `خوش آمدید، ${matched.name}`, matched.organization);
    return matched;
  };

  const registerDemoAccount = (data: {
    name: string;
    email: string;
    phone?: string;
    organization: string;
    role: 'provider' | 'advertiser';
    country?: string;
    province?: string;
    city?: string;
    addressLine?: string;
    postalCode?: string;
  }) => {
    const id = `usr-${Date.now()}`;
    const provId = data.role === 'provider' ? `prov-${Date.now()}` : undefined;
    const advId = data.role === 'advertiser' ? `adv-${Date.now()}` : undefined;
    const country = data.country || state.marketConfig.countryNameFa;
    const province = data.province || 'تهران';
    const city = data.city || 'تهران';
    const phone = data.phone || '09120000000';
    const initials = data.name
      .split(' ')
      .slice(0, 2)
      .map((s) => s[0] || '')
      .join('‌');

    const newUser: UserAccount = {
      id,
      name: data.name,
      email: data.email,
      phone,
      role: data.role,
      organization: data.organization,
      title: data.role === 'provider' ? 'مدیر فروش رسانه' : 'مدیر کمپین و بازاریابی',
      country,
      province,
      city,
      address: {
        country,
        province,
        city,
        addressLine: data.addressLine || '',
        postalCode: data.postalCode || '',
      },
      avatarInitials: initials || 'ک‌ج',
      providerId: provId,
      advertiserId: advId,
      status: 'active',
      isSampleData: false,
    };

    setState((prev) => {
      const nextProviders = [...prev.providers];
      const nextClients = [...prev.clients];
      if (data.role === 'provider' && provId) {
        nextProviders.unshift({
          id: provId,
          name: data.organization,
          persianName: data.organization,
          type: 'ارائه‌دهنده رسانه جدید در ایران',
          country,
          province,
          city,
          address: {
            country,
            province,
            city,
            addressLine: data.addressLine || `${city}، دفتر مرکزی`,
            postalCode: data.postalCode || '1111111111',
          },
          website: 'https://example.ir',
          contactName: data.name,
          email: data.email,
          phone,
          verificationStatus: 'under_review',
          onboardingStep: 1,
          rating: 5.0,
          responseRate: 100,
          mediaCount: 0,
          currency: prev.marketConfig.currency.baseCode,
          totalRevenue: 0,
          documents: [],
          description: 'حساب جدید ثبت‌شده در بازار ایران (در انتظار تکمیل مدارک احراز).',
          isSampleData: false,
        });
      }
      if (data.role === 'advertiser' && advId) {
        nextClients.unshift({
          id: advId,
          companyName: data.organization,
          clientType: 'برندهای تجاری',
          country,
          province,
          city,
          address: {
            country,
            province,
            city,
            addressLine: data.addressLine || `${city}، دفتر مرکزی`,
            postalCode: data.postalCode || '1111111111',
          },
          representative: data.name,
          email: data.email,
          phone,
          relationshipStatus: 'جدید',
          currency: prev.marketConfig.currency.baseCode,
          contractValue: 0,
          campaignsCount: 0,
          lastActivityDate: new Date().toISOString().slice(0, 10),
          activities: [],
          isSampleData: false,
        });
      }
      return {
        ...prev,
        currentUser: newUser,
        users: [newUser, ...prev.users],
        providers: nextProviders,
        clients: nextClients,
      };
    });

    showToast('success', 'حساب کاربری با موفقیت ایجاد شد', `خوش آمدید، ${data.name}`);
    return newUser;
  };

  const updateCurrentUser = (patch: Partial<UserAccount>) => {
    setState((prev) => {
      const updated = { ...prev.currentUser, ...patch };
      return {
        ...prev,
        currentUser: updated,
        users: prev.users.map((u) => (u.id === updated.id ? updated : u)),
      };
    });
    showToast('success', 'اطلاعات پروفایل به‌روزرسانی شد');
  };

  const updateUserRoleOrStatus = (userId: string, patch: Partial<UserAccount>) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, ...patch } : u)),
      currentUser: prev.currentUser.id === userId ? { ...prev.currentUser, ...patch } : prev.currentUser,
    }));
    showToast('info', 'دسترسی کاربر به‌روزرسانی شد');
  };

  const updateProviderProfile = (providerId: string, patch: Partial<MediaProvider>) => {
    setState((prev) => ({
      ...prev,
      providers: prev.providers.map((p) => (p.id === providerId ? { ...p, ...patch } : p)),
    }));
    showToast('success', 'پروفایل سازمانی ارائه‌دهنده ذخیره شد');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      marketConfig: IRAN_MARKET_CONFIG,
      currentUser: DEMO_USERS[0],
      users: DEMO_USERS,
      media: SEED_MEDIA,
      providers: SEED_PROVIDERS,
      clients: SEED_ADVERTISERS,
      campaigns: SEED_CAMPAIGNS,
      orders: SEED_ORDERS,
      rfqs: SEED_RFQS,
      transactions: SEED_TRANSACTIONS,
      commissionRules: SEED_COMMISSION_RULES,
      invoices: SEED_INVOICES,
      contracts: SEED_CONTRACTS,
      activities: SEED_ACTIVITIES,
      notifications: SEED_NOTIFICATIONS,
      threads: SEED_THREADS,
      contentItems: SEED_CONTENT_ITEMS,
      compareIds: ['med-1', 'med-2'],
    });
    showToast('success', 'داده‌های نمایشی ایران بازیابی شد');
  };

  // Media CRUD
  const addMedia = (item: Omit<MediaItem, 'id' | 'createdAt' | 'isSampleData'>): MediaItem => {
    const newMedia: MediaItem = {
      ...item,
      id: `med-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
      isSampleData: false,
      availabilityCalendar: item.availabilityCalendar.map(migrateSlot),
    };
    setState((prev) => ({
      ...prev,
      media: [newMedia, ...prev.media],
      providers: prev.providers.map((p) =>
        p.id === item.providerId ? { ...p, mediaCount: p.mediaCount + 1 } : p
      ),
      activities: [
        {
          id: `act-${Date.now()}`,
          type: 'media_created',
          title: `ثبت رسانه جدید: ${item.name}`,
          description: `رسانه جدید در دسته ${item.category} (${item.city}) برای بررسی ثبت شد.`,
          actor: prev.currentUser.name,
          timestamp: new Date().toISOString(),
          isSampleData: false,
        },
        ...prev.activities,
      ],
    }));
    showToast('success', 'رسانه با موفقیت ثبت شد', 'پس از بررسی کارشناسان در بازارگاه منتشر می‌شود.');
    return newMedia;
  };

  const updateMedia = (id: string, patch: Partial<MediaItem>) => {
    setState((prev) => ({
      ...prev,
      media: prev.media.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
    showToast('success', 'تغییرات رسانه ذخیره شد');
  };

  const deleteMedia = (id: string) => {
    setState((prev) => ({
      ...prev,
      media: prev.media.filter((m) => m.id !== id),
      compareIds: prev.compareIds.filter((c) => c !== id),
    }));
    showToast('info', 'رسانه از فهرست حذف شد');
  };

  const verifyMedia = (id: string, status: VerificationStatus, note?: string) => {
    setState((prev) => ({
      ...prev,
      media: prev.media.map((m) =>
        m.id === id
          ? {
              ...m,
              verificationStatus: status,
              active: status === 'verified',
              verificationNote: note ?? m.verificationNote,
            }
          : m
      ),
      notifications: [
        {
          id: `ntf-${Date.now()}`,
          category: 'media',
          title: status === 'verified' ? 'تأیید و انتشار رسانه' : 'تغییر وضعیت احراز رسانه',
          message: `وضعیت رسانه با شناسه ${id} به «${status}» تغییر یافت.`,
          timestamp: new Date().toISOString(),
          read: false,
          linkTo: `/app/marketplace/${id}`,
        },
        ...prev.notifications,
      ],
    }));
    showToast('success', 'وضعیت احراز رسانه به‌روزرسانی شد');
  };

  const verifyProvider = (id: string, status: VerificationStatus, reason?: string) => {
    setState((prev) => ({
      ...prev,
      providers: prev.providers.map((p) =>
        p.id === id ? { ...p, verificationStatus: status, rejectionReason: reason } : p
      ),
    }));
    showToast('success', 'وضعیت تأیید ارائه‌دهنده رسانه به‌روزرسانی شد');
  };

  const toggleCompare = (mediaId: string) => {
    setState((prev) => {
      const exists = prev.compareIds.includes(mediaId);
      if (exists) {
        return { ...prev, compareIds: prev.compareIds.filter((id) => id !== mediaId) };
      }
      if (prev.compareIds.length >= 4) {
        showToast('warning', 'حداکثر ۴ رسانه قابل مقایسه است', 'ابتدا یکی از موارد انتخابی را حذف کنید.');
        return prev;
      }
      return { ...prev, compareIds: [...prev.compareIds, mediaId] };
    });
  };

  const clearCompare = () => {
    setState((prev) => ({ ...prev, compareIds: [] }));
  };

  // Campaigns
  const addCampaign = (campaign: Omit<Campaign, 'id' | 'createdAt' | 'isSampleData'>): Campaign => {
    const newCmp: Campaign = {
      ...campaign,
      id: `cmp-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
      isSampleData: false,
    };
    setState((prev) => ({
      ...prev,
      campaigns: [newCmp, ...prev.campaigns],
      activities: [
        {
          id: `act-${Date.now()}`,
          type: 'campaign_approved',
          title: `ایجاد کمپین جدید: ${campaign.name}`,
          description: `کمپین توسط ${campaign.advertiserName} با بودجه مشخص ثبت شد.`,
          actor: prev.currentUser.name,
          timestamp: new Date().toISOString(),
          isSampleData: false,
        },
        ...prev.activities,
      ],
    }));
    showToast('success', 'کمپین تبلیغاتی با موفقیت ثبت شد');
    return newCmp;
  };

  const updateCampaignStatus = (id: string, status: CampaignStatus) => {
    setState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) => (c.id === id ? { ...c, status } : c)),
    }));
    showToast('info', `وضعیت کمپین به «${status}» تغییر یافت`);
  };

  const updateCampaignCreativeStatus = (
    campaignId: string,
    approvalStatus: CreativeApprovalStatus,
    reviewNote?: string
  ) => {
    setState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) =>
        c.id === campaignId
          ? {
              ...c,
              creativeAssets: {
                ...c.creativeAssets,
                approvalStatus,
                reviewNote: reviewNote ?? c.creativeAssets.reviewNote,
              },
            }
          : c
      ),
    }));
    showToast('success', `وضعیت فایل تبلیغاتی به «${approvalStatus}» تغییر یافت`);
  };

  const submitCampaignProof = (campaignId: string, fileName: string) => {
    setState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) =>
        c.id === campaignId
          ? {
              ...c,
              deliveryProof: {
                fileName,
                submittedAt: new Date().toISOString().slice(0, 10),
                verified: false,
              },
            }
          : c
      ),
    }));
    showToast('success', 'مستندات اجرای کمپین ثبت شد');
  };

  const verifyCampaignDelivery = (campaignId: string) => {
    setState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) =>
        c.id === campaignId && c.deliveryProof
          ? {
              ...c,
              status: 'تکمیل‌شده',
              progress: 100,
              deliveryProof: { ...c.deliveryProof, verified: true },
            }
          : c
      ),
    }));
    showToast('success', 'اجرای کمپین تأیید و تکمیل شد');
  };

  const deleteCampaign = (id: string) => {
    setState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.filter((c) => c.id !== id),
    }));
    showToast('info', 'کمپین حذف شد');
  };

  // Orders & Inventory
  const createOrderFromBooking = (payload: {
    media: MediaItem;
    campaignId?: string;
    campaignName: string;
    executionDate: string;
    endDate: string;
    slotMonth?: string;
    units?: number;
    notes: string;
    price?: number;
  }): Order | null => {
    const units = payload.units ?? 1;
    const targetMonth = payload.slotMonth || payload.media.availabilityCalendar[0]?.month;

    if (targetMonth) {
      const slot = payload.media.availabilityCalendar.find((s) => s.month === targetMonth);
      if (slot && slot.availableUnits < units) {
        showToast('error', 'ظرفیت انتخاب‌شده تکمیل است', `در بازه ${slot.label} ظرفیت کافی وجود ندارد.`);
        return null;
      }
    }

    const baseAmount = payload.price ?? payload.media.basePrice * units;
    const rate = getCommissionRateFor(payload.media, payload.media.providerId);
    const commission = Math.round((baseAmount * rate) / 100);
    const providerNet = baseAmount - commission;
    const orderCode = `ALV-IR-1405-${Math.floor(200 + Math.random() * 799)}`;
    const id = `ord-${Date.now()}`;
    const nowIso = new Date().toISOString();

    const newOrder: Order = {
      id,
      orderCode,
      campaignId: payload.campaignId || 'cmp-direct',
      campaignName: payload.campaignName,
      mediaId: payload.media.id,
      mediaName: payload.media.name,
      providerId: payload.media.providerId,
      providerName: payload.media.providerName,
      advertiserId: state.currentUser.advertiserId || 'adv-1',
      advertiserName: state.currentUser.organization,
      slotMonth: targetMonth,
      unitsBooked: units,
      reservationType: 'temporary_hold',
      currency: payload.media.currency || state.marketConfig.currency.baseCode,
      price: baseAmount,
      commission,
      providerNet,
      commissionRate: rate,
      status: 'Submitted',
      paymentStatus: 'پرداخت‌نشده',
      creativeStatus: 'در انتظار ارسال',
      createdAt: nowIso.slice(0, 10),
      executionDate: payload.executionDate,
      endDate: payload.endDate,
      timeline: [
        {
          id: `tl-${Date.now()}`,
          status: 'Submitted',
          title: 'ثبت درخواست رزرو و مسدودسازی موقت ظرفیت',
          actor: state.currentUser.name,
          timestamp: nowIso,
          note: payload.notes,
        },
      ],
      documents: [],
      notes: payload.notes,
      isSampleData: false,
    };

    const mgmtFee = Math.round((baseAmount * state.marketConfig.pricingRules.defaultManagementFeePercent) / 100);
    const taxRate = state.marketConfig.taxConfig.enabled ? state.marketConfig.taxConfig.ratePercent : 0;
    const taxAmount = Math.round(((baseAmount + mgmtFee) * taxRate) / 100);
    const newInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-IR-1405-${Math.floor(100 + Math.random() * 899)}`,
      orderCode,
      advertiserId: newOrder.advertiserId,
      providerId: newOrder.providerId,
      clientName: newOrder.advertiserName,
      currency: newOrder.currency,
      subtotal: baseAmount,
      managementFee: mgmtFee,
      tax: taxAmount,
      total: baseAmount + mgmtFee + taxAmount,
      issueDate: nowIso.slice(0, 10),
      dueDate: payload.executionDate,
      status: 'پیش‌فاکتور',
      isSampleData: false,
    };

    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      invoices: [newInvoice, ...prev.invoices],
      media: prev.media.map((m) => {
        if (m.id !== payload.media.id || !targetMonth) return m;
        return {
          ...m,
          availabilityCalendar: m.availabilityCalendar.map((s) => {
            if (s.month !== targetMonth) return s;
            const avail = Math.max(0, s.availableUnits - units);
            const held = s.heldUnits + units;
            return migrateSlot({ ...s, availableUnits: avail, heldUnits: held });
          }),
        };
      }),
      notifications: [
        {
          id: `ntf-${Date.now()}`,
          category: 'orders',
          title: `سفارش جدید ${orderCode} ثبت شد`,
          message: `رزرو ${payload.media.name} با پیش‌فاکتور خودکار صادر شد.`,
          timestamp: nowIso,
          read: false,
          linkTo: `/app/orders/${id}`,
        },
        ...prev.notifications,
      ],
    }));

    showToast('success', `سفارش ${orderCode} ثبت شد`, 'ظرفیت انتخاب‌شده به‌صورت موقت رزرو و پیش‌فاکتور صادر گردید.');
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, nextStatus: OrderWorkflowStatus, note?: string) => {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;

    const allowed = VALID_ORDER_TRANSITIONS[order.status] || [];
    if (!allowed.includes(nextStatus) && order.status !== nextStatus) {
      showToast(
        'warning',
        'تغییر وضعیت مجاز نیست',
        `انتقال مستقیم از «${ORDER_STATUS_LABELS[order.status]}» به «${ORDER_STATUS_LABELS[nextStatus]}» مجاز نیست.`
      );
      return;
    }

    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => {
        if (o.id !== orderId) return o;
        return {
          ...o,
          status: nextStatus,
          reservationType: nextStatus === 'Cancelled' ? 'none' : o.reservationType,
          timeline: [
            ...o.timeline,
            {
              id: `tl-${Date.now()}`,
              status: nextStatus,
              title: `تغییر وضعیت به «${ORDER_STATUS_LABELS[nextStatus]}»`,
              actor: prev.currentUser.name,
              timestamp: nowIso,
              note,
            },
          ],
        };
      }),
      media:
        nextStatus === 'Cancelled' && order.slotMonth && order.reservationType !== 'none'
          ? prev.media.map((m) => {
              if (m.id !== order.mediaId) return m;
              const qty = order.unitsBooked ?? 1;
              return {
                ...m,
                availabilityCalendar: m.availabilityCalendar.map((s) => {
                  if (s.month !== order.slotMonth) return s;
                  const held = order.reservationType === 'temporary_hold' ? Math.max(0, s.heldUnits - qty) : s.heldUnits;
                  const booked = order.reservationType === 'confirmed' ? Math.max(0, s.bookedUnits - qty) : s.bookedUnits;
                  return migrateSlot({
                    ...s,
                    availableUnits: Math.min(s.totalCapacity, s.availableUnits + qty),
                    heldUnits: held,
                    bookedUnits: booked,
                  });
                }),
              };
            })
          : prev.media,
    }));

    showToast('info', `وضعیت سفارش ${order.orderCode} به‌روزرسانی شد`);
  };

  const submitOrderPaymentClaim = (
    orderId: string,
    payload: { paymentMethod: PaymentMethodType; trackingRef: string; note?: string }
  ) => {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;
    const nowIso = new Date().toISOString();

    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: o.status === 'Approved' ? 'Payment Pending' : o.status,
              paymentStatus: 'در انتظار تایید',
              paymentMethod: payload.paymentMethod,
              paymentTrackingRef: payload.trackingRef,
              paymentNote: payload.note,
              timeline: [
                ...o.timeline,
                {
                  id: `tl-${Date.now()}`,
                  status: 'Payment Pending',
                  title: 'ثبت اطلاعات پرداخت توسط سفارش‌دهنده (در انتظار تایید مالی)',
                  actor: prev.currentUser.name,
                  timestamp: nowIso,
                  note: `شماره پیگیری: ${payload.trackingRef}`,
                },
              ],
            }
          : o
      ),
      invoices: prev.invoices.map((inv) =>
        inv.orderCode === order.orderCode
          ? {
              ...inv,
              status: 'در انتظار پرداخت',
              paymentMethod: payload.paymentMethod,
              trackingRef: payload.trackingRef,
            }
          : inv
      ),
      notifications: [
        {
          id: `ntf-${Date.now()}`,
          category: 'finance',
          title: `اعلام پرداخت جدید برای سفارش ${order.orderCode}`,
          message: `شماره پیگیری ${payload.trackingRef} ثبت شد و منتظر تأیید واحد مالی است.`,
          timestamp: nowIso,
          read: false,
          linkTo: `/app/orders/${order.id}`,
        },
        ...prev.notifications,
      ],
    }));

    showToast('success', 'اطلاعات پرداخت ثبت شد', 'پس از بررسی و تأیید واحد مالی، ظرفیت شما قطعی می‌شود.');
  };

  const recordOrderPayment = (orderId: string) => {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;
    const nowIso = new Date().toISOString();

    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              paymentStatus: 'پرداخت‌شده',
              status:
                o.status === 'Submitted' ||
                o.status === 'Approved' ||
                o.status === 'Payment Pending' ||
                o.status === 'Quotation Sent'
                  ? 'Confirmed'
                  : o.status,
              reservationType: 'confirmed',
              timeline: [
                ...o.timeline,
                {
                  id: `tl-${Date.now()}`,
                  status: 'Confirmed',
                  title: 'تأیید پرداخت توسط امور مالی و قطعی‌سازی اسلات',
                  actor: prev.currentUser.name,
                  timestamp: nowIso,
                },
              ],
            }
          : o
      ),
      invoices: prev.invoices.map((inv) =>
        inv.orderCode === order.orderCode ? { ...inv, status: 'پرداخت‌شده' } : inv
      ),
      media:
        order.slotMonth && order.reservationType === 'temporary_hold'
          ? prev.media.map((m) => {
              if (m.id !== order.mediaId) return m;
              const qty = order.unitsBooked ?? 1;
              return {
                ...m,
                availabilityCalendar: m.availabilityCalendar.map((s) => {
                  if (s.month !== order.slotMonth) return s;
                  return migrateSlot({
                    ...s,
                    heldUnits: Math.max(0, s.heldUnits - qty),
                    bookedUnits: s.bookedUnits + qty,
                  });
                }),
              };
            })
          : prev.media,
      transactions: [
        {
          id: `tx-${Date.now()}`,
          txCode: `TRX-IR-${Math.floor(1000 + Math.random() * 8999)}`,
          orderId: order.id,
          orderCode: order.orderCode,
          providerId: order.providerId,
          advertiserId: order.advertiserId,
          clientName: order.advertiserName,
          currency: order.currency,
          amount: order.price,
          type: 'پرداخت سفارش',
          paymentMethod: order.paymentMethod || 'manual_finance_verify',
          trackingRef: order.paymentTrackingRef || `FIN-${Date.now().toString().slice(-6)}`,
          date: nowIso.slice(0, 10),
          status: 'تکمیل‌شده',
          isSampleData: false,
        },
        {
          id: `tx-com-${Date.now()}`,
          txCode: `TRX-COM-${Math.floor(1000 + Math.random() * 8999)}`,
          orderId: order.id,
          orderCode: order.orderCode,
          providerId: order.providerId,
          clientName: `ALOVATION ایران (کمیسیون ${order.commissionRate}٪)`,
          currency: order.currency,
          amount: order.commission,
          type: 'کمیسیون پلتفرم',
          date: nowIso.slice(0, 10),
          status: 'تکمیل‌شده',
          isSampleData: false,
        },
        {
          id: `tx-set-${Date.now()}`,
          txCode: `TRX-SET-${Math.floor(1000 + Math.random() * 8999)}`,
          orderId: order.id,
          orderCode: order.orderCode,
          providerId: order.providerId,
          clientName: order.providerName,
          currency: order.currency,
          amount: order.providerNet,
          type: 'تسویه با رسانه',
          date: nowIso.slice(0, 10),
          status: 'تسویه‌نشده',
          isSampleData: false,
        },
        ...prev.transactions,
      ],
      activities: [
        {
          id: `act-${Date.now()}`,
          type: 'order_paid',
          title: `تأیید پرداخت سفارش ${order.orderCode}`,
          description: `پرداخت سفارش ${order.mediaName} تأیید شد و سند تسویه ارائه‌دهنده ایجاد گردید.`,
          actor: prev.currentUser.name,
          timestamp: nowIso,
          isSampleData: false,
        },
        ...prev.activities,
      ],
    }));

    showToast('success', 'پرداخت تأیید و سفارش قطعی شد');
  };

  const submitOrderProof = (orderId: string, fileName: string) => {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              proofFileName: fileName,
              status: 'Awaiting Proof',
              timeline: [
                ...o.timeline,
                {
                  id: `tl-${Date.now()}`,
                  status: 'Awaiting Proof',
                  title: 'بارگذاری گزارش اجرا و مستندات اکران',
                  actor: prev.currentUser.name,
                  timestamp: nowIso,
                  note: fileName,
                },
              ],
            }
          : o
      ),
    }));
    showToast('success', 'گزارش اجرای کمپین ثبت شد');
  };

  const verifyOrderCompletion = (orderId: string) => {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              proofVerified: true,
              status: 'Completed',
              timeline: [
                ...o.timeline,
                {
                  id: `tl-${Date.now()}`,
                  status: 'Completed',
                  title: 'تأیید نهایی اجرا و تکمیل سفارش',
                  actor: prev.currentUser.name,
                  timestamp: nowIso,
                },
              ],
            }
          : o
      ),
    }));
    showToast('success', 'اجرای سفارش تأیید و پرونده تکمیل شد');
  };

  // RFQs
  const createRFQ = (
    rfq: Omit<RFQRequest, 'id' | 'rfqCode' | 'createdAt' | 'status' | 'isSampleData'>
  ): RFQRequest => {
    const newRfq: RFQRequest = {
      ...rfq,
      id: `rfq-${Date.now()}`,
      rfqCode: `RFQ-IR-405-${Math.floor(10 + Math.random() * 89)}`,
      status: 'جدید',
      createdAt: new Date().toISOString().slice(0, 10),
      isSampleData: false,
    };
    setState((prev) => ({
      ...prev,
      rfqs: [newRfq, ...prev.rfqs],
      activities: [
        {
          id: `act-${Date.now()}`,
          type: 'rfq_submitted',
          title: `ثبت درخواست پیش‌فاکتور ${newRfq.rfqCode}`,
          description: `${rfq.companyName} برای «${rfq.title}» استعلام قیمت ثبت کرد.`,
          actor: prev.currentUser.name,
          timestamp: new Date().toISOString(),
          isSampleData: false,
        },
        ...prev.activities,
      ],
    }));
    showToast('success', `استعلام قیمت ${newRfq.rfqCode} ثبت شد`);
    return newRfq;
  };

  const respondToRFQ = (
    rfqId: string,
    payload: {
      status: RFQRequest['status'];
      quotedPrice?: number;
      proposedSchedule?: string;
      providerNote?: string;
    }
  ) => {
    setState((prev) => ({
      ...prev,
      rfqs: prev.rfqs.map((r) =>
        r.id === rfqId
          ? {
              ...r,
              status: payload.status,
              quotedPrice: payload.quotedPrice ?? r.quotedPrice,
              proposedSchedule: payload.proposedSchedule ?? r.proposedSchedule,
              providerNote: payload.providerNote ?? r.providerNote,
            }
          : r
      ),
    }));
    showToast('success', 'پاسخ استعلام قیمت ثبت شد');
  };

  const convertRFQToOrder = (rfqId: string): Order | null => {
    const rfq = state.rfqs.find((r) => r.id === rfqId);
    if (!rfq) return null;
    const media = state.media.find((m) => m.id === rfq.mediaIds[0]) || state.media[0];
    if (!media) return null;
    const order = createOrderFromBooking({
      media,
      campaignName: rfq.title,
      executionDate: rfq.executionDate,
      endDate: rfq.executionDate,
      notes: `تبدیل‌شده از استعلام ${rfq.rfqCode}`,
      price: rfq.quotedPrice || rfq.suggestedBudget,
    });
    if (order) {
      respondToRFQ(rfqId, { status: 'تأییدشده' });
    }
    return order;
  };

  // CRM & Messages
  const addClient = (
    client: Omit<AdvertiserClient, 'id' | 'activities' | 'lastActivityDate' | 'isSampleData'>
  ) => {
    const newClient: AdvertiserClient = {
      ...client,
      id: `adv-${Date.now()}`,
      lastActivityDate: new Date().toISOString().slice(0, 10),
      activities: [],
      isSampleData: false,
    };
    setState((prev) => ({ ...prev, clients: [newClient, ...prev.clients] }));
    showToast('success', 'مشتری جدید در CRM ثبت شد');
  };

  const updateClient = (id: string, patch: Partial<AdvertiserClient>) => {
    setState((prev) => ({
      ...prev,
      clients: prev.clients.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
    showToast('success', 'اطلاعات مشتری به‌روزرسانی شد');
  };

  const addClientActivity = (
    clientId: string,
    activity: Omit<ClientActivity, 'id' | 'createdAt' | 'author'>
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      clients: prev.clients.map((c) =>
        c.id === clientId
          ? {
              ...c,
              lastActivityDate: today,
              activities: [
                {
                  ...activity,
                  id: `ca-${Date.now()}`,
                  createdAt: today,
                  author: prev.currentUser.name,
                },
                ...c.activities,
              ],
            }
          : c
      ),
    }));
    showToast('success', 'فعالیت جدید ثبت شد');
  };

  const sendMessageToThread = (threadId: string, body: string) => {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      threads: prev.threads.map((t) =>
        t.id === threadId
          ? {
              ...t,
              lastUpdated: nowIso,
              unreadCount: 0,
              messages: [
                ...t.messages,
                {
                  id: `msg-${Date.now()}`,
                  senderName: prev.currentUser.name,
                  senderRole: prev.currentUser.role,
                  body,
                  timestamp: nowIso,
                  isOwn: true,
                },
              ],
            }
          : t
      ),
    }));
  };

  const createThread = (payload: {
    subject: string;
    participantName: string;
    participantOrg: string;
    participantType: MessageThread['participantType'];
    orderCode?: string;
    initialBody: string;
  }): MessageThread => {
    const nowIso = new Date().toISOString();
    const newThread: MessageThread = {
      id: `thr-${Date.now()}`,
      subject: payload.subject,
      participantName: payload.participantName,
      participantOrg: payload.participantOrg,
      participantType: payload.participantType,
      orderCode: payload.orderCode,
      folder: payload.orderCode ? 'orders' : 'sent',
      unreadCount: 0,
      lastUpdated: nowIso,
      messages: [
        {
          id: `msg-${Date.now()}`,
          senderName: state.currentUser.name,
          senderRole: state.currentUser.role,
          body: payload.initialBody,
          timestamp: nowIso,
          isOwn: true,
        },
      ],
    };
    setState((prev) => ({ ...prev, threads: [newThread, ...prev.threads] }));
    showToast('success', 'گفت‌وگوی جدید ایجاد شد');
    return newThread;
  };

  const markThreadRead = (threadId: string) => {
    setState((prev) => ({
      ...prev,
      threads: prev.threads.map((t) => (t.id === threadId ? { ...t, unreadCount: 0 } : t)),
    }));
  };

  // Finance, Contracts, CMS, Notifications
  const updateCommissionRule = (id: string, ratePercent: number) => {
    setState((prev) => ({
      ...prev,
      commissionRules: prev.commissionRules.map((r) => (r.id === id ? { ...r, ratePercent } : r)),
    }));
    showToast('success', 'نرخ کمیسیون به‌روزرسانی شد');
  };

  const addCommissionRule = (rule: Omit<CommissionRule, 'id'>) => {
    setState((prev) => ({
      ...prev,
      commissionRules: [{ ...rule, id: `cr-${Date.now()}` }, ...prev.commissionRules],
    }));
    showToast('success', 'قانون کمیسیون جدید اضافه شد');
  };

  const createInvoice = (payload: {
    orderCode: string;
    clientName: string;
    subtotal: number;
    managementFee: number;
    dueDate: string;
  }) => {
    const taxRate = state.marketConfig.taxConfig.enabled ? state.marketConfig.taxConfig.ratePercent : 0;
    const tax = Math.round(((payload.subtotal + payload.managementFee) * taxRate) / 100);
    const inv: Invoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-IR-1405-${Math.floor(100 + Math.random() * 899)}`,
      orderCode: payload.orderCode,
      clientName: payload.clientName,
      currency: state.marketConfig.currency.baseCode,
      subtotal: payload.subtotal,
      managementFee: payload.managementFee,
      tax,
      total: payload.subtotal + payload.managementFee + tax,
      issueDate: new Date().toISOString().slice(0, 10),
      dueDate: payload.dueDate,
      status: 'پیش‌فاکتور',
      isSampleData: false,
    };
    setState((prev) => ({ ...prev, invoices: [inv, ...prev.invoices] }));
    showToast('success', `پیش‌فاکتور ${inv.invoiceNumber} صادر شد`);
  };

  const markInvoicePaid = (invoiceId: string) => {
    const targetInv = state.invoices.find((i) => i.id === invoiceId);
    setState((prev) => ({
      ...prev,
      invoices: prev.invoices.map((i) => (i.id === invoiceId ? { ...i, status: 'پرداخت‌شده' } : i)),
    }));
    if (targetInv) {
      const matchedOrder = state.orders.find((o) => o.orderCode === targetInv.orderCode);
      if (matchedOrder && matchedOrder.paymentStatus !== 'پرداخت‌شده') {
        recordOrderPayment(matchedOrder.id);
        return;
      }
    }
    showToast('success', 'وضعیت فاکتور به «پرداخت‌شده» تغییر یافت');
  };

  const settleProviderTransaction = (transactionId: string, trackingRef?: string) => {
    const ref = trackingRef || `SETL-${Date.now().toString().slice(-6)}`;
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((t) =>
        t.id === transactionId
          ? {
              ...t,
              status: 'تکمیل‌شده',
              paymentMethod: 'bank_transfer_sheba',
              trackingRef: ref,
            }
          : t
      ),
    }));
    showToast('success', 'تسویه با ارائه‌دهنده رسانه ثبت شد', `شماره پیگیری: ${ref}`);
  };

  const addContract = (contract: Omit<Contract, 'id' | 'contractCode' | 'isSampleData'>) => {
    const newCnt: Contract = {
      ...contract,
      id: `cnt-${Date.now()}`,
      contractCode: `CNT-IR-405-${Math.floor(10 + Math.random() * 89)}`,
      isSampleData: false,
    };
    setState((prev) => ({ ...prev, contracts: [newCnt, ...prev.contracts] }));
    showToast('success', `قرارداد ${newCnt.contractCode} ثبت شد`);
  };

  const updateContractStatus = (id: string, status: ContractStatus) => {
    setState((prev) => ({
      ...prev,
      contracts: prev.contracts.map((c) => (c.id === id ? { ...c, status } : c)),
    }));
    showToast('info', 'وضعیت قرارداد به‌روزرسانی شد');
  };

  const addContentItem = (item: Omit<ContentItem, 'id' | 'updatedAt'>) => {
    const newItem: ContentItem = {
      ...item,
      id: `cms-${Date.now()}`,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({ ...prev, contentItems: [newItem, ...prev.contentItems] }));
    showToast('success', 'محتوا در سیستم مدیریت محتوا ذخیره شد');
  };

  const toggleContentStatus = (id: string) => {
    setState((prev) => ({
      ...prev,
      contentItems: prev.contentItems.map((c) =>
        c.id === id ? { ...c, status: c.status === 'منتشرشده' ? 'پیش‌نویس' : 'منتشرشده' } : c
      ),
    }));
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('info', 'همه اعلان‌ها خوانده شد');
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        toasts,
        showToast,
        dismissToast,
        confirmDialog,
        requestConfirm,
        closeConfirm,
        globalSearchOpen,
        setGlobalSearchOpen,
        switchRole,
        loginAsDemoUser,
        registerDemoAccount,
        updateCurrentUser,
        updateUserRoleOrStatus,
        updateProviderProfile,
        resetDemoData,
        addMedia,
        updateMedia,
        deleteMedia,
        verifyMedia,
        verifyProvider,
        toggleCompare,
        clearCompare,
        addCampaign,
        updateCampaignStatus,
        updateCampaignCreativeStatus,
        submitCampaignProof,
        verifyCampaignDelivery,
        deleteCampaign,
        createOrderFromBooking,
        updateOrderStatus,
        submitOrderPaymentClaim,
        recordOrderPayment,
        submitOrderProof,
        verifyOrderCompletion,
        createRFQ,
        respondToRFQ,
        convertRFQToOrder,
        addClient,
        updateClient,
        addClientActivity,
        sendMessageToThread,
        createThread,
        markThreadRead,
        updateCommissionRule,
        addCommissionRule,
        createInvoice,
        markInvoicePaid,
        settleProviderTransaction,
        addContract,
        updateContractStatus,
        addContentItem,
        toggleContentStatus,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
