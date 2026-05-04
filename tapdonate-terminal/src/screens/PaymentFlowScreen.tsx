/**
 * PaymentFlowScreen - Handles the real Stripe Terminal payment flow:
 * 1. Create PaymentIntent on backend
 * 2. Retrieve PaymentIntent via SDK
 * 3. collectPaymentMethod (waits for card tap on M2 reader)
 * 4. confirmPaymentIntent (charges the card)
 * 5. Show success or failure
 */
import React, { useEffect, useState, useRef, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, Alert } from 'react-native';
import { useStripeTerminal } from '../services/stripeTerminalWrapper';
import { createPaymentIntent } from '../services/api';
import { TerminalConfig } from '../types';

type FlowStep = 'creating' | 'tap' | 'processing' | 'success' | 'failure';

interface Props {
  config: TerminalConfig;
  amount: number;
  onDone: () => void;
  onCancel: () => void;
}

export default function PaymentFlowScreen({ config, amount, onDone, onCancel }: Props) {
  const [step, setStep] = useState<FlowStep>('creating');
  const [failureReason, setFailureReason] = useState('');
  const amountCents = Math.round(amount * 100);

  const {
    retrievePaymentIntent,
    collectPaymentMethod,
    confirmPaymentIntent,
    cancelCollectPaymentMethod,
  } = useStripeTerminal();

  // Animation refs
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const spinAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0)).current;

  // Auto-reset timer for success
  const successTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Start payment flow on mount
  useEffect(() => {
    startPaymentFlow();
    return () => {
      if (successTimer.current) clearTimeout(successTimer.current);
    };
  }, []);

  // Animations per step
  useEffect(() => {
    if (step === 'tap') {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.15, duration: 1000, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
    if (step === 'processing') {
      const spin = Animated.loop(
        Animated.timing(spinAnim, { toValue: 1, duration: 1200, useNativeDriver: true })
      );
      spin.start();
      return () => spin.stop();
    }
    if (step === 'success') {
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 40,
        useNativeDriver: true,
      }).start();
      successTimer.current = setTimeout(onDone, 5000);
    }
  }, [step]);

  const startPaymentFlow = async () => {
    try {
      // Step 1: Create PaymentIntent on our backend
      setStep('creating');
      const backendResult = await createPaymentIntent({
        amount: amountCents,
        currency: config.currency,
        terminalId: config.terminalId,
        campaignId: config.campaignId,
      });

      const clientSecret = backendResult.clientSecret;
      if (!clientSecret) {
        throw new Error('No client secret returned from backend');
      }

      // Step 2: Retrieve PaymentIntent in Terminal SDK
      const { paymentIntent, error: retrieveError } =
        await retrievePaymentIntent(clientSecret);

      if (retrieveError || !paymentIntent) {
        throw new Error(retrieveError?.message || 'Failed to retrieve payment intent');
      }

      // Step 3: Collect payment method (WAITS for real card tap on M2)
      setStep('tap');

      const { paymentIntent: collectedPI, error: collectError } =
        await collectPaymentMethod({ paymentIntent });

      if (collectError) {
        // User cancelled or card read failed
        if (String(collectError.code) === 'Canceled') {
          onCancel();
          return;
        }
        throw new Error(collectError.message || 'Card read failed');
      }

      if (!collectedPI) {
        throw new Error('No payment intent after collection');
      }

      // Step 4: Confirm (charge the card)
      setStep('processing');

      const { paymentIntent: confirmedPI, error: confirmError } =
        await confirmPaymentIntent({ paymentIntent: collectedPI });

      if (confirmError) {
        throw new Error(confirmError.message || 'Payment confirmation failed');
      }

      if (!confirmedPI) {
        throw new Error('No payment intent after confirmation');
      }

      // Step 5: Success!
      setStep('success');
    } catch (error: any) {
      console.error('Payment flow error:', error);
      setFailureReason(error.message || 'Payment failed. Please try again.');
      setStep('failure');
    }
  };

  const handleCancel = async () => {
    try {
      await cancelCollectPaymentMethod();
    } catch (_) {
      // Ignore cancel errors
    }
    onCancel();
  };

  const handleRetry = () => {
    setFailureReason('');
    startPaymentFlow();
  };

  const spinRotate = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const now = new Date();
  const timestamp = `${now.toLocaleDateString('en-GB')} ${now.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  })}`;

  // ── Creating PaymentIntent ──
  if (step === 'creating') {
    return (
      <View style={styles.center}>
        <Animated.View
          style={[styles.spinner, { borderTopColor: config.primaryColor, transform: [{ rotate: spinRotate }] }]}
        />
        <Text style={styles.statusText}>Setting up payment...</Text>
      </View>
    );
  }

  // ── Waiting for Card Tap ──
  if (step === 'tap') {
    return (
      <View style={styles.center}>
        <Text style={styles.amount}>€{amount.toFixed(2)}</Text>

        <Animated.View
          style={[
            styles.tapCircle,
            { backgroundColor: config.primaryColor, transform: [{ scale: pulseAnim }] },
          ]}
        >
          <Text style={styles.tapIcon}>💳</Text>
        </Animated.View>

        <Text style={styles.instruction}>Tap card or mobile wallet</Text>
        <Text style={styles.subtext}>Hold your card near the reader</Text>

        <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Processing ──
  if (step === 'processing') {
    return (
      <View style={styles.center}>
        <Text style={styles.amountSmall}>€{amount.toFixed(2)}</Text>
        <Animated.View
          style={[styles.spinner, { borderTopColor: config.primaryColor, transform: [{ rotate: spinRotate }] }]}
        />
        <Text style={styles.statusText}>Processing payment...</Text>
        <Text style={styles.subtext}>Please do not remove your card</Text>
      </View>
    );
  }

  // ── Success ──
  if (step === 'success') {
    return (
      <View style={styles.center}>
        <Animated.View
          style={[
            styles.checkCircle,
            { backgroundColor: config.primaryColor, transform: [{ scale: scaleAnim }] },
          ]}
        >
          <Text style={styles.checkIcon}>✓</Text>
        </Animated.View>
        <Text style={styles.thankYou}>Thank You!</Text>
        <Text style={styles.amountSmall}>€{amount.toFixed(2)}</Text>
        <Text style={styles.timestamp}>{timestamp}</Text>
        <Text style={styles.footerText}>Returning in 5 seconds...</Text>
      </View>
    );
  }

  // ── Failure ──
  return (
    <View style={styles.center}>
      <View style={styles.errorCircle}>
        <Text style={styles.errorIcon}>✕</Text>
      </View>
      <Text style={styles.failTitle}>Payment Failed</Text>
      <Text style={styles.amountSmall}>€{amount.toFixed(2)}</Text>
      <Text style={styles.failReason}>{failureReason}</Text>

      <TouchableOpacity
        style={[styles.retryButton, { backgroundColor: config.primaryColor }]}
        onPress={handleRetry}
      >
        <Text style={styles.retryText}>Try Again</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
        <Text style={styles.cancelText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  amount: {
    fontSize: 48,
    fontWeight: '800',
    color: '#1a1a2e',
    marginBottom: 60,
  },
  amountSmall: {
    fontSize: 28,
    fontWeight: '600',
    color: '#444',
    marginBottom: 8,
  },
  tapCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  tapIcon: { fontSize: 64 },
  instruction: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a1a2e',
    marginBottom: 8,
  },
  subtext: { fontSize: 16, color: '#888' },
  statusText: {
    fontSize: 22,
    fontWeight: '600',
    color: '#1a1a2e',
    marginBottom: 8,
  },
  spinner: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 6,
    borderColor: '#E0E0E0',
    borderTopWidth: 6,
    marginBottom: 32,
  },
  checkCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
    elevation: 6,
  },
  checkIcon: { fontSize: 64, color: '#FFFFFF', fontWeight: '800' },
  thankYou: {
    fontSize: 36,
    fontWeight: '800',
    color: '#1a1a2e',
    marginBottom: 12,
  },
  timestamp: { fontSize: 16, color: '#999' },
  footerText: {
    position: 'absolute',
    bottom: 40,
    fontSize: 14,
    color: '#aaa',
  },
  errorCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#E74C3C',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
    elevation: 6,
  },
  errorIcon: { fontSize: 64, color: '#FFFFFF', fontWeight: '800' },
  failTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#E74C3C',
    marginBottom: 8,
  },
  failReason: {
    fontSize: 16,
    color: '#888',
    marginBottom: 40,
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 16,
    elevation: 3,
  },
  retryText: { fontSize: 20, fontWeight: '700', color: '#FFFFFF' },
  cancelButton: {
    position: 'absolute',
    bottom: 40,
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  cancelText: { fontSize: 16, color: '#666' },
});
