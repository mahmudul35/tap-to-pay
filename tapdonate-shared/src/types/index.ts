// ==================== ENUMS ====================

export enum UserRole {
  PLATFORM_ADMIN = 'platform_admin',
  ORG_ADMIN = 'org_admin',
  OPERATOR = 'operator',
}

export enum OrgStatus {
  ACTIVE = 'active',
  DISABLED = 'disabled',
}

export enum CampaignStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  PAUSED = 'paused',
  COMPLETED = 'completed',
}

export enum TerminalStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
}

export enum TransactionStatus {
  PENDING = 'pending',
  SUCCEEDED = 'succeeded',
  FAILED = 'failed',
}

// ==================== INTERFACES ====================

export interface IUser {
  _id: string;
  email: string;
  name: string;
  role: UserRole;
  organizationId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IOrganization {
  _id: string;
  name: string;
  legalEntity: string;
  stripeAccountId?: string;
  country: string;
  contactEmail: string;
  status: OrgStatus;
  logo?: string;
  theme?: {
    backgroundColor?: string;
    buttonColor?: string;
    thankYouImage?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ICampaign {
  _id: string;
  name: string;
  description?: string;
  goalAmount: number;
  currency: SupportedCurrency;
  startDate: string;
  endDate?: string;
  status: CampaignStatus;
  organizationId: string;
  amountOptions: number[];
  customAmountEnabled: boolean;
  customAmountMin: number;
  customAmountMax: number;
  createdAt: string;
  updatedAt: string;
}

export interface ITerminal {
  _id: string;
  name: string;
  readerSerial: string;
  stripeReaderId?: string;
  location: string;
  organizationId: string;
  campaignId?: string;
  status: TerminalStatus;
  batteryLevel?: number;
  lastPaymentAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ITransaction {
  _id: string;
  amount: number;
  currency: SupportedCurrency;
  organizationId: string;
  terminalId: string;
  campaignId: string;
  stripePaymentIntentId: string;
  status: TransactionStatus;
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
}

// ==================== API TYPES ====================

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: IUser;
  token: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface DashboardMetrics {
  todayTotal: number;
  transactionCount: number;
  successRate: number;
}

// ==================== CONSTANTS ====================

export const SUPPORTED_CURRENCIES = ['eur', 'gbp', 'chf'] as const;
export type SupportedCurrency = typeof SUPPORTED_CURRENCIES[number];

export const DEFAULT_AMOUNT_OPTIONS = [5, 10, 20, 50];
export const MIN_AMOUNT = 1;
export const MAX_AMOUNT = 500;

// ==================== SOCKET EVENTS ====================

export enum SocketEvent {
  TERMINAL_STATUS = 'terminal:status',
  PAYMENT_PROCESSING = 'payment:processing',
  PAYMENT_SUCCESS = 'payment:success',
  PAYMENT_FAILED = 'payment:failed',
  DASHBOARD_METRICS = 'dashboard:metrics',
  CAMPAIGN_UPDATED = 'campaign:updated',
}
