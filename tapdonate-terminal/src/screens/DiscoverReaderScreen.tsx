import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import {
  useStripeTerminal,
  requestNeededAndroidPermissions,
} from '../services/stripeTerminalWrapper';
import { TerminalConfig } from '../types';

interface Props {
  config: TerminalConfig;
  onReaderConnected: () => void;
  onBack: () => void;
}

export default function DiscoverReaderScreen({
  config,
  onReaderConnected,
  onBack,
}: Props) {
  const [discovering, setDiscovering] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [readers, setReaders] = useState<any[]>([]);
  const [useSimulated, setUseSimulated] = useState(false);

  const { discoverReaders, connectReader, cancelDiscovering } =
    useStripeTerminal({
      onUpdateDiscoveredReaders: (updatedReaders: any[]) => {
        setReaders(updatedReaders);
      },
    });

  // Request Android permissions on mount
  useEffect(() => {
    if (Platform.OS === 'android') {
      requestAndroidPermissions();
    }
  }, []);

  const requestAndroidPermissions = async () => {
    try {
      const granted = await requestNeededAndroidPermissions({
        accessFineLocation: {
          title: 'Location Permission',
          message: 'TapDonate needs location access to find nearby card readers.',
          buttonPositive: 'Allow',
        },
      });
      if (!granted) {
        Alert.alert('Permission Denied', 'Location permission is required to discover readers.');
      }
    } catch (e) {
      console.error('Permission error:', e);
    }
  };

  const handleDiscoverReaders = useCallback(
    async (simulated: boolean) => {
      setDiscovering(true);
      setReaders([]);
      setUseSimulated(simulated);

      const { error } = await discoverReaders({
        discoveryMethod: 'bluetoothScan',
        simulated,
      });

      if (error) {
        Alert.alert('Discovery Error', `${error.code}: ${error.message}`);
      }
      setDiscovering(false);
    },
    [discoverReaders]
  );

  const handleConnectReader = useCallback(
    async (reader: any) => {
      setConnecting(true);
      try {
        const { reader: connectedReader, error } = await connectReader({
          reader,
          discoveryMethod: 'bluetoothScan',
          locationId: config.stripeLocationId || reader.locationId || '',
          autoReconnectOnUnexpectedDisconnect: true,
        });

        if (error) {
          Alert.alert('Connection Error', `${error.code}: ${error.message}`);
          setConnecting(false);
          return;
        }

        if (connectedReader) {
          console.log('Reader connected:', connectedReader.serialNumber);
          onReaderConnected();
        }
      } catch (e: any) {
        Alert.alert('Connection Failed', e.message || 'Unable to connect to reader');
      }
      setConnecting(false);
    },
    [connectReader, config.stripeLocationId, onReaderConnected]
  );

  const handleStopDiscovery = async () => {
    await cancelDiscovering();
    setDiscovering(false);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backBtn} onPress={onBack}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Connect Reader</Text>
      <Text style={styles.subtitle}>
        Pair your Stripe M2 reader via Bluetooth
      </Text>

      {/* Discovery Buttons */}
      {!discovering ? (
        <View style={styles.btnRow}>
          <TouchableOpacity
            style={[styles.discoverBtn, { backgroundColor: config.primaryColor }]}
            onPress={() => handleDiscoverReaders(false)}
          >
            <Text style={styles.discoverBtnText}>Scan for Readers</Text>
          </TouchableOpacity>

          {__DEV__ && (
            <TouchableOpacity
              style={[styles.discoverBtn, { backgroundColor: '#6B7280' }]}
              onPress={() => handleDiscoverReaders(true)}
            >
              <Text style={styles.discoverBtnText}>Use Simulated</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <View style={styles.discoveringRow}>
          <ActivityIndicator size="small" color={config.primaryColor} />
          <Text style={styles.discoveringText}>Searching for readers...</Text>
          <TouchableOpacity onPress={handleStopDiscovery}>
            <Text style={styles.stopText}>Stop</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Discovered Readers List */}
      <FlatList
        data={readers}
        keyExtractor={(item) => item.serialNumber}
        style={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.readerCard}
            onPress={() => handleConnectReader(item)}
            disabled={connecting}
            activeOpacity={0.7}
          >
            <View style={styles.readerInfo}>
              <Text style={styles.readerName}>
                {item.label || item.deviceType || 'Stripe Reader'}
              </Text>
              <Text style={styles.readerSerial}>{item.serialNumber}</Text>
              <Text style={styles.readerType}>
                {item.deviceType} • Battery: {item.batteryLevel != null
                  ? `${Math.round(item.batteryLevel * 100)}%`
                  : 'N/A'}
              </Text>
            </View>
            {connecting ? (
              <ActivityIndicator size="small" color={config.primaryColor} />
            ) : (
              <Text style={[styles.connectText, { color: config.primaryColor }]}>
                Connect →
              </Text>
            )}
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          !discovering ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>📱</Text>
              <Text style={styles.emptyText}>
                No readers found.{'\n'}Make sure your Stripe M2 is powered on and nearby.
              </Text>
            </View>
          ) : null
        }
      />

      {/* Instructions */}
      <View style={styles.instructions}>
        <Text style={styles.instructionTitle}>How to connect:</Text>
        <Text style={styles.instructionText}>
          1. Turn on Stripe Reader M2{'\n'}
          2. Make sure Bluetooth is enabled on this device{'\n'}
          3. Tap "Scan for Readers"{'\n'}
          4. Select your reader from the list
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 20, paddingTop: 60 },
  backBtn: { marginBottom: 16 },
  backText: { fontSize: 16, color: '#666' },
  title: { fontSize: 28, fontWeight: '800', color: '#1a1a2e', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#888', marginBottom: 24 },
  btnRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  discoverBtn: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  discoverBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  discoveringRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  discoveringText: { flex: 1, fontSize: 15, color: '#444' },
  stopText: { fontSize: 15, color: '#EF4444', fontWeight: '600' },
  list: { flex: 1 },
  readerCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  readerInfo: { flex: 1 },
  readerName: { fontSize: 17, fontWeight: '700', color: '#1a1a2e' },
  readerSerial: { fontSize: 13, color: '#999', marginTop: 2 },
  readerType: { fontSize: 13, color: '#666', marginTop: 2 },
  connectText: { fontSize: 15, fontWeight: '700' },
  emptyContainer: { alignItems: 'center', marginTop: 40 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 15, color: '#999', textAlign: 'center', lineHeight: 22 },
  instructions: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  instructionTitle: { fontSize: 14, fontWeight: '700', color: '#444', marginBottom: 8 },
  instructionText: { fontSize: 13, color: '#666', lineHeight: 20 },
});
