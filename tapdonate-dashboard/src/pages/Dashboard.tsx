import { useState, useEffect } from 'react';
import { paymentApi, terminalApi } from '../services/api';
import { getSocket } from '../services/socket';
import { Activity, CreditCard, CheckCircle, Monitor } from 'lucide-react';

interface Metrics {
  todayTotal: number;
  transactionCount: number;
  successRate: number;
}

const Dashboard = () => {
  const [metrics, setMetrics] = useState<Metrics>({ todayTotal: 0, transactionCount: 0, successRate: 0 });
  const [activeTerminals, setActiveTerminals] = useState(0);
  const [recentPayments, setRecentPayments] = useState<any[]>([]);

  useEffect(() => {
    loadData();
    setupSocketListeners();
  }, []);

  const loadData = async () => {
    try {
      const [metricsRes, terminalsRes, txRes] = await Promise.all([
        paymentApi.getMetrics(),
        terminalApi.getAll({ status: 'online' }),
        paymentApi.getTransactions({ limit: '10' }),
      ]);

      setMetrics(metricsRes.data);
      setActiveTerminals(terminalsRes.data.length);
      setRecentPayments(txRes.data.transactions || []);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    }
  };

  const setupSocketListeners = () => {
    const socket = getSocket();
    if (!socket) return;

    socket.on('payment:success', (data: any) => {
      setMetrics((prev) => ({
        ...prev,
        todayTotal: prev.todayTotal + data.amount,
        transactionCount: prev.transactionCount + 1,
      }));
      setRecentPayments((prev) => [data, ...prev.slice(0, 9)]);
    });

    socket.on('terminal:status', (data: any) => {
      if (data.status === 'online') {
        setActiveTerminals((prev) => prev + 1);
      } else {
        setActiveTerminals((prev) => Math.max(0, prev - 1));
      }
    });

    socket.on('dashboard:metrics', (data: Metrics) => {
      setMetrics(data);
    });
  };

  const cardStyle = (color: string) => ({
    background: 'white',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
    borderLeft: `4px solid ${color}`,
  });

  return (
    <div>
      <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#1a1a2e', marginBottom: '24px' }}>
        Dashboard Overview
      </h2>

      {/* Metrics Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={cardStyle('#667eea')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <CreditCard size={20} color="#667eea" />
            <span style={{ fontSize: '13px', color: '#666', fontWeight: 500 }}>Today's Total</span>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#1a1a2e' }}>
            &euro;{metrics.todayTotal.toFixed(2)}
          </div>
        </div>

        <div style={cardStyle('#48bb78')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <Activity size={20} color="#48bb78" />
            <span style={{ fontSize: '13px', color: '#666', fontWeight: 500 }}>Transactions</span>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#1a1a2e' }}>
            {metrics.transactionCount}
          </div>
        </div>

        <div style={cardStyle('#ed8936')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <CheckCircle size={20} color="#ed8936" />
            <span style={{ fontSize: '13px', color: '#666', fontWeight: 500 }}>Success Rate</span>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#1a1a2e' }}>
            {metrics.successRate}%
          </div>
        </div>

        <div style={cardStyle('#e53e3e')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <Monitor size={20} color="#e53e3e" />
            <span style={{ fontSize: '13px', color: '#666', fontWeight: 500 }}>Active Terminals</span>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#1a1a2e' }}>
            {activeTerminals}
          </div>
        </div>
      </div>

      {/* Recent Payments Table */}
      <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px', color: '#1a1a2e' }}>
          Recent Payments
        </h3>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
              <th style={{ textAlign: 'left', padding: '12px 8px', fontSize: '13px', color: '#666', fontWeight: 600 }}>Amount</th>
              <th style={{ textAlign: 'left', padding: '12px 8px', fontSize: '13px', color: '#666', fontWeight: 600 }}>Status</th>
              <th style={{ textAlign: 'left', padding: '12px 8px', fontSize: '13px', color: '#666', fontWeight: 600 }}>Terminal</th>
              <th style={{ textAlign: 'left', padding: '12px 8px', fontSize: '13px', color: '#666', fontWeight: 600 }}>Date</th>
            </tr>
          </thead>
          <tbody>
            {recentPayments.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', padding: '32px', color: '#999' }}>
                  No payments yet. Waiting for transactions...
                </td>
              </tr>
            ) : (
              recentPayments.map((tx: any, i: number) => (
                <tr key={tx._id || i} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ padding: '12px 8px', fontWeight: 600 }}>
                    &euro;{tx.amount?.toFixed(2)}
                  </td>
                  <td style={{ padding: '12px 8px' }}>
                    <span style={{
                      padding: '4px 10px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: 600,
                      background: tx.status === 'succeeded' ? '#c6f6d5' : tx.status === 'pending' ? '#fefcbf' : '#fed7d7',
                      color: tx.status === 'succeeded' ? '#22543d' : tx.status === 'pending' ? '#744210' : '#822727',
                    }}>
                      {tx.status}
                    </span>
                  </td>
                  <td style={{ padding: '12px 8px', color: '#666' }}>
                    {tx.terminalId?.name || tx.terminalName || '-'}
                  </td>
                  <td style={{ padding: '12px 8px', color: '#666', fontSize: '13px' }}>
                    {tx.createdAt ? new Date(tx.createdAt).toLocaleString() : '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Dashboard;
