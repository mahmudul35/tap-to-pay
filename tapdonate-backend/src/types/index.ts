import { Request } from 'express';
import { Types } from 'mongoose';

// User Roles
export enum UserRole {
  PLATFORM_ADMIN = 'platform_admin',
  ORG_ADMIN = 'org_admin',
  OPERATOR = 'operator',
}

// Organization Status
export enum OrgStatus {
  ACTIVE = 'active',
  DISABLED = 'disabled',
}

// Campaign Status
export enum CampaignStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  PAUSED = 'paused',
  COMPLETED = 'completed',
}

// Terminal Status
export enum TerminalStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
}

// Transaction Status
export enum TransactionStatus {
  PENDING = 'pending',
  SUCCEEDED = 'succeeded',
  FAILED = 'failed',
}

// JWT Payload
export interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
  organizationId?: string;
}

// Authenticated Request
export interface AuthRequest extends Request {
  user?: JwtPayload;
}

// Socket.io Events
export enum SocketEvent {
  TERMINAL_STATUS = 'terminal:status',
  PAYMENT_PROCESSING = 'payment:processing',
  PAYMENT_SUCCESS = 'payment:success',
  PAYMENT_FAILED = 'payment:failed',
  DASHBOARD_METRICS = 'dashboard:metrics',
  CAMPAIGN_UPDATED = 'campaign:updated',
}

// Socket Rooms
export const getOrgRoom = (orgId: string) => `org:${orgId}`;
export const getTerminalRoom = (terminalId: string) => `terminal:${terminalId}`;

// Supported Currencies
export const SUPPORTED_CURRENCIES = ['eur', 'gbp', 'chf'] as const;
export type SupportedCurrency = typeof SUPPORTED_CURRENCIES[number];
