import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Image,
} from 'react-native';

import { TerminalConfig } from '../types';

interface Props {
  config: TerminalConfig;
  onSelectAmount: (amount: number) => void;
}

export default function AmountScreen({ config, onSelectAmount }: Props) {
  const {
    orgName,
    campaignName,
    logoUrl,
    primaryColor,
    amountOptions: PRESET_AMOUNTS,
    customAmountEnabled,
    customAmountMin,
    customAmountMax,
  } = config;
  const [customAmount, setCustomAmount] = useState('');
  const [showCustom, setShowCustom] = useState(false);

  const handlePreset = (amount: number) => {
    onSelectAmount(amount);
  };

  const handleCustomSubmit = () => {
    const amount = parseFloat(customAmount);
    if (amount >= customAmountMin && amount <= customAmountMax) {
      onSelectAmount(amount);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header with org branding */}
      <View style={styles.header}>
        {logoUrl && (
          <Image source={{ uri: logoUrl }} style={styles.logo} />
        )}
        <Text style={styles.orgName}>{orgName}</Text>
        <Text style={styles.campaignName}>{campaignName}</Text>
      </View>

      {/* Amount selection */}
      <Text style={styles.title}>Select Amount</Text>

      <View style={styles.amountGrid}>
        {PRESET_AMOUNTS.map((amount) => (
          <TouchableOpacity
            key={amount}
            style={[styles.amountButton, { backgroundColor: primaryColor }]}
            onPress={() => handlePreset(amount)}
            activeOpacity={0.7}
          >
            <Text style={styles.amountText}>€{amount}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Custom amount */}
      {!customAmountEnabled ? null : !showCustom ? (
        <TouchableOpacity
          style={styles.customToggle}
          onPress={() => setShowCustom(true)}
        >
          <Text style={[styles.customToggleText, { color: primaryColor }]}>
            Other Amount
          </Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.customContainer}>
          <View style={styles.customInputRow}>
            <Text style={styles.euroSign}>€</Text>
            <TextInput
              style={styles.customInput}
              keyboardType="numeric"
              placeholder={`${customAmountMin} - ${customAmountMax}`}
              value={customAmount}
              onChangeText={setCustomAmount}
              autoFocus
            />
          </View>
          <TouchableOpacity
            style={[styles.customSubmit, { backgroundColor: primaryColor }]}
            onPress={handleCustomSubmit}
          >
            <Text style={styles.customSubmitText}>Continue</Text>
          </TouchableOpacity>
        </View>
      )}

      <Text style={styles.footer}>Tap to Pay • Powered by TapDonate</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 16,
    marginBottom: 12,
  },
  orgName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  campaignName: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '600',
    color: '#1a1a2e',
    marginBottom: 24,
  },
  amountGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 24,
  },
  amountButton: {
    width: 140,
    height: 80,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  amountText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  customToggle: {
    paddingVertical: 12,
  },
  customToggleText: {
    fontSize: 18,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  customContainer: {
    alignItems: 'center',
    width: '100%',
  },
  customInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  euroSign: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1a1a2e',
    marginRight: 8,
  },
  customInput: {
    fontSize: 32,
    fontWeight: '600',
    borderBottomWidth: 2,
    borderBottomColor: '#ccc',
    paddingHorizontal: 12,
    paddingVertical: 8,
    minWidth: 150,
    textAlign: 'center',
  },
  customSubmit: {
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 12,
  },
  customSubmitText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  footer: {
    position: 'absolute',
    bottom: 24,
    fontSize: 14,
    color: '#999',
  },
});
