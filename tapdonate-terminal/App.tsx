import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  StripeTerminalProvider,
  useStripeTerminal,
} from "./src/services/stripeTerminalWrapper";

import AmountScreen from "./src/screens/AmountScreen";
import DiscoverReaderScreen from "./src/screens/DiscoverReaderScreen";
import LoginScreen from "./src/screens/LoginScreen";
import PaymentFlowScreen from "./src/screens/PaymentFlowScreen";
import SelectTerminalScreen from "./src/screens/SelectTerminalScreen";
import { fetchConnectionToken, logout } from "./src/services/api";
import { AppScreen, TerminalConfig } from "./src/types";

/**
 * Inner app wrapped by StripeTerminalProvider.
 * useStripeTerminal can only be called inside the provider.
 */
function TerminalApp() {
  const [screen, setScreen] = useState<AppScreen>("login");
  const [config, setConfig] = useState<TerminalConfig | null>(null);
  const [selectedAmount, setSelectedAmount] = useState(0);

  const { initialize, disconnectReader, connectedReader } = useStripeTerminal();

  // Initialize Stripe Terminal SDK on mount
  useEffect(() => {
    initialize().catch((err: any) => {
      console.error("Stripe Terminal init error:", err);
    });
  }, [initialize]);

  // ── Login ──
  const handleLoginSuccess = useCallback((_user: any) => {
    setScreen("select_terminal");
  }, []);

  // ── Terminal Selection --──
  const handleSelectTerminal = useCallback(
    (terminalConfig: TerminalConfig) => {
      setConfig(terminalConfig);
      if (connectedReader) {
        // Already connected to a reader, go straight to amount
        setScreen("amount");
      } else {
        setScreen("discover_reader");
      }
    },
    [connectedReader],
  );

  // ── Reader Connected ──
  const handleReaderConnected = useCallback(() => {
    setScreen("amount");
  }, []);

  // ── Amount Selected → Start Payment ──
  const handleSelectAmount = useCallback((amount: number) => {
    setSelectedAmount(amount);
    setScreen("tap"); // PaymentFlowScreen handles tap→processing→success/failure
  }, []);

  // ── Payment Done (success auto-reset or cancel) ──
  const handlePaymentDone = useCallback(() => {
    setSelectedAmount(0);
    setScreen("amount");
  }, []);

  // ── Logout ──
  const handleLogout = useCallback(async () => {
    try {
      if (connectedReader) {
        await disconnectReader();
      }
    } catch (_) {}
    await logout();
    setConfig(null);
    setScreen("login");
  }, [connectedReader, disconnectReader]);

  // ── Back to terminal selection ──
  const handleBackToTerminals = useCallback(async () => {
    try {
      if (connectedReader) {
        await disconnectReader();
      }
    } catch (_) {}
    setConfig(null);
    setScreen("select_terminal");
  }, [connectedReader, disconnectReader]);

  const renderScreen = () => {
    switch (screen) {
      case "login":
        return <LoginScreen onLoginSuccess={handleLoginSuccess} />;

      case "select_terminal":
        return (
          <SelectTerminalScreen
            onSelectTerminal={handleSelectTerminal}
            onLogout={handleLogout}
          />
        );

      case "discover_reader":
        return config ? (
          <DiscoverReaderScreen
            config={config}
            onReaderConnected={handleReaderConnected}
            onBack={handleBackToTerminals}
          />
        ) : null;

      case "amount":
        return config ? (
          <AmountScreen config={config} onSelectAmount={handleSelectAmount} />
        ) : null;

      case "tap":
      case "processing":
      case "success":
      case "failure":
        return config ? (
          <PaymentFlowScreen
            config={config}
            amount={selectedAmount}
            onDone={handlePaymentDone}
            onCancel={handlePaymentDone}
          />
        ) : null;

      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      {renderScreen()}
    </View>
  );
}

/**
 * Root App - wraps TerminalApp with StripeTerminalProvider.
 * tokenProvider fetches connection tokens from our backend.
 */
export default function App() {
  // Store the current terminal ID for the token provider
  const tokenProviderRef = React.useRef<string>("");

  const fetchToken = useCallback(async () => {
    const terminalId = tokenProviderRef.current;
    if (!terminalId) {
      // Fallback: try to get from AsyncStorage
      const stored = await AsyncStorage.getItem("current_terminal_id");
      if (stored) {
        return fetchConnectionToken(stored);
      }
      throw new Error("No terminal selected for connection token");
    }
    return fetchConnectionToken(terminalId);
  }, []);

  return (
    <StripeTerminalProvider logLevel="verbose" tokenProvider={fetchToken}>
      <TerminalApp />
    </StripeTerminalProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
});
