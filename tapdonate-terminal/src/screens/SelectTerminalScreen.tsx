import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { getTerminals } from '../services/api';
import { TerminalConfig } from '../types';

interface Props {
  onSelectTerminal: (config: TerminalConfig) => void;
  onLogout: () => void;
}

export default function SelectTerminalScreen({ onSelectTerminal, onLogout }: Props) {
  const [terminals, setTerminals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTerminals();
  }, []);

  const loadTerminals = async () => {
    try {
      const data = await getTerminals();
      setTerminals(data);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load terminals');
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (terminal: any) => {
    const org = terminal.organizationId;
    const campaign = terminal.campaignId;

    if (!campaign) {
      Alert.alert('No Campaign', 'This terminal has no campaign assigned. Please assign a campaign from the dashboard first.');
      return;
    }

    const config: TerminalConfig = {
      terminalId: terminal._id,
      terminalName: terminal.name,
      organizationId: org?._id || org,
      orgName: org?.name || 'Organization',
      campaignId: campaign?._id || campaign,
      campaignName: campaign?.name || 'Campaign',
      currency: campaign?.currency || 'eur',
      amountOptions: campaign?.amountOptions || [5, 10, 20, 50],
      customAmountEnabled: campaign?.customAmountEnabled ?? true,
      customAmountMin: campaign?.customAmountMin || 1,
      customAmountMax: campaign?.customAmountMax || 500,
      primaryColor: org?.theme?.buttonColor || '#2D5BFF',
      logoUrl: org?.logo,
      stripeLocationId: terminal.stripeLocationId,
    };

    onSelectTerminal(config);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2D5BFF" />
        <Text style={styles.loadingText}>Loading terminals...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Select Terminal</Text>
      <Text style={styles.subtitle}>Choose a terminal to start accepting payments</Text>

      <FlatList
        data={terminals}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => handleSelect(item)}
            activeOpacity={0.7}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.cardName}>{item.name}</Text>
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: item.status === 'online' ? '#10B981' : '#EF4444' },
                ]}
              />
            </View>
            <Text style={styles.cardLocation}>{item.location}</Text>
            <Text style={styles.cardOrg}>
              {item.organizationId?.name || 'Unknown org'}
            </Text>
            {item.campaignId?.name && (
              <Text style={styles.cardCampaign}>
                Campaign: {item.campaignId.name}
              </Text>
            )}
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>No terminals found. Register one from the dashboard.</Text>
        }
      />

      <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 20, paddingTop: 60 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: '#888', fontSize: 16 },
  title: { fontSize: 28, fontWeight: '800', color: '#1a1a2e', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#888', marginBottom: 24 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardName: { fontSize: 18, fontWeight: '700', color: '#1a1a2e' },
  statusDot: { width: 12, height: 12, borderRadius: 6 },
  cardLocation: { fontSize: 14, color: '#666', marginTop: 4 },
  cardOrg: { fontSize: 13, color: '#999', marginTop: 2 },
  cardCampaign: { fontSize: 13, color: '#2D5BFF', marginTop: 4, fontWeight: '600' },
  empty: { textAlign: 'center', color: '#999', marginTop: 40, fontSize: 16 },
  logoutBtn: { alignItems: 'center', paddingVertical: 16 },
  logoutText: { fontSize: 16, color: '#EF4444', fontWeight: '600' },
});
