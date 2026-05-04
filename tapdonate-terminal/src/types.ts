export interface TerminalConfig {
  terminalId: string;
  terminalName: string;
  organizationId: string;
  orgName: string;
  campaignId: string;
  campaignName: string;
  currency: string;
  amountOptions: number[];
  customAmountEnabled: boolean;
  customAmountMin: number;
  customAmountMax: number;
  primaryColor: string;
  logoUrl?: string;
  stripeLocationId: string;
}

export type AppScreen =
  | 'login'
  | 'select_terminal'
  | 'discover_reader'
  | 'amount'
  | 'tap'
  | 'processing'
  | 'success'
  | 'failure';
