/**
 * Platform-aware Stripe Terminal wrapper.
 * - On native (iOS/Android): uses real @stripe/stripe-terminal-react-native
 * - On web: provides mock components so the app doesn't crash
 */
import { Platform } from 'react-native';

const IS_WEB = Platform.OS === 'web';

// Mock types for web
type MockReader = {
  serialNumber: string;
  deviceType: string;
  label: string;
  batteryLevel: number;
  locationId?: string;
};

const noopAsync = async () => ({ error: undefined });

// Mock hook for web - simulates the payment flow
const mockUseStripeTerminal = () => ({
  initialize: async () => ({ error: undefined }),
  discoverReaders: async (_params: any) => ({ error: undefined }),
  cancelDiscovering: noopAsync,
  connectReader: async (_params: any) => ({
    reader: { serialNumber: 'WEB_SIMULATED', deviceType: 'simulated', label: 'Web Simulated Reader' } as any,
    error: undefined,
  }),
  disconnectReader: noopAsync,
  connectedReader: null as any,
  discoveredReaders: [] as any[],
  retrievePaymentIntent: async (clientSecret: string) => ({
    paymentIntent: { id: 'pi_web_mock', clientSecret, status: 'requires_payment_method' } as any,
    error: undefined,
  }),
  collectPaymentMethod: async (params: any) => {
    // Simulate 2 second card tap wait
    await new Promise((r) => setTimeout(r, 2000));
    return {
      paymentIntent: { ...params.paymentIntent, status: 'requires_confirmation' } as any,
      error: undefined,
    };
  },
  confirmPaymentIntent: async (params: any) => {
    // Simulate 1 second processing
    await new Promise((r) => setTimeout(r, 1000));
    return {
      paymentIntent: { ...params.paymentIntent, status: 'succeeded' } as any,
      error: undefined,
    };
  },
  cancelCollectPaymentMethod: noopAsync,
  cancelConfirmPaymentIntent: noopAsync,
  loading: false,
  isInitialized: true,
  getIsInitialized: () => true,
});

// Mock provider for web
const MockStripeTerminalProvider = ({ children }: { children: React.ReactNode }) => children;

// Export the right implementation based on platform
let StripeTerminalProvider: any;
let useStripeTerminal: any;
let requestNeededAndroidPermissions: any;

if (IS_WEB) {
  StripeTerminalProvider = MockStripeTerminalProvider;
  useStripeTerminal = mockUseStripeTerminal;
  requestNeededAndroidPermissions = async () => true;
} else {
  // Dynamic require to avoid web bundler crash
  const StripeModule = require('@stripe/stripe-terminal-react-native');
  StripeTerminalProvider = StripeModule.StripeTerminalProvider;
  useStripeTerminal = StripeModule.useStripeTerminal;
  requestNeededAndroidPermissions = StripeModule.requestNeededAndroidPermissions;
}

export { StripeTerminalProvider, useStripeTerminal, requestNeededAndroidPermissions };
