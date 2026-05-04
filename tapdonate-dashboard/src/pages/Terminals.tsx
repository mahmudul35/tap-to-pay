import { useState, useEffect } from 'react';
import { terminalApi } from '../services/api';
import { getSocket } from '../services/socket';
import { Monitor, Wifi, WifiOff, Battery } from 'lucide-react';
import toast from 'react-hot-toast';

const Terminals = () => {
  const [terminals, setTerminals] = useState<any[]>([]);

  useEffect(() => {
    loadTerminals();
    setupSocket();
  }, []);

  const loadTerminals = async () => {
    try {
      const { data } = await terminalApi.getAll();
      setTerminals(data);
    } catch {
      toast.error('Failed to load terminals');
    }
  };

  const setupSocket = () => {
    const socket = getSocket();
    if (!socket) return;

    socket.on('terminal:status', (data: any) => {
      setTerminals((prev) =>
        prev.map((t) =>
          t._id === data.terminalId
            ? { ...t, status: data.status, batteryLevel: data.batteryLevel }
            : t
        )
      );
    });
  };

  return (
    <div>
      <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#1a1a2e', marginBottom: '24px' }}>Terminals</h2>

      {terminals.length === 0 ? (
        <div style={{ background: 'white', borderRadius: '12px', padding: '48px', textAlign: 'center', color: '#999' }}>
          <Monitor size={48} style={{ marginBottom: '12px', opacity: 0.3 }} />
          <p>No terminals registered yet.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
          {terminals.map((t: any) => (
            <div key={t._id} style={{
              background: 'white', borderRadius: '12px', padding: '20px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
              borderTop: `3px solid ${t.status === 'online' ? '#48bb78' : '#e53e3e'}`,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>{t.name}</h3>
                {t.status === 'online' ? (
                  <Wifi size={18} color="#48bb78" />
                ) : (
                  <WifiOff size={18} color="#e53e3e" />
                )}
              </div>
              <div style={{ fontSize: '13px', color: '#666', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span>Location: {t.location}</span>
                <span>Serial: {t.readerSerial}</span>
                {t.batteryLevel != null && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Battery size={14} /> {t.batteryLevel}%
                  </span>
                )}
                {t.lastPaymentAt && (
                  <span>Last payment: {new Date(t.lastPaymentAt).toLocaleString()}</span>
                )}
                <span>Campaign: {t.campaignId?.name || 'None assigned'}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Terminals;
