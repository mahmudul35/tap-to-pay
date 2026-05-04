import { useState, useEffect } from 'react';
import { paymentApi } from '../services/api';
import toast from 'react-hot-toast';

const Transactions = () => {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [filters, setFilters] = useState({ status: '', startDate: '', endDate: '' });

  useEffect(() => {
    loadTransactions();
  }, [pagination.page, filters]);

  const loadTransactions = async () => {
    try {
      const params: Record<string, string> = {
        page: String(pagination.page),
        limit: '25',
      };
      if (filters.status) params.status = filters.status;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;

      const { data } = await paymentApi.getTransactions(params);
      setTransactions(data.transactions || []);
      setPagination((prev) => ({ ...prev, ...data.pagination }));
    } catch {
      toast.error('Failed to load transactions');
    }
  };

  const exportCSV = () => {
    const headers = 'Transaction ID,Amount,Currency,Status,Terminal,Campaign,Date\n';
    const rows = transactions.map((tx: any) =>
      `${tx._id},${tx.amount},${tx.currency},${tx.status},${tx.terminalId?.name || ''},${tx.campaignId?.name || ''},${tx.createdAt}`
    ).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectStyle = {
    padding: '8px 12px',
    border: '2px solid #e2e8f0',
    borderRadius: '8px',
    fontSize: '13px',
    outline: 'none',
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#1a1a2e', margin: 0 }}>Transactions</h2>
        <button onClick={exportCSV}
          style={{ padding: '10px 20px', background: '#48bb78', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <select style={selectStyle} value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          <option value="">All Statuses</option>
          <option value="succeeded">Succeeded</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
        </select>
        <input type="date" style={selectStyle} value={filters.startDate} onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} />
        <input type="date" style={selectStyle} value={filters.endDate} onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} />
      </div>

      {/* Table */}
      <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '700px' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
              {['ID', 'Amount', 'Status', 'Organization', 'Terminal', 'Campaign', 'Date'].map((h) => (
                <th key={h} style={{ textAlign: 'left', padding: '12px 8px', fontSize: '13px', color: '#666', fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx: any) => (
              <tr key={tx._id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                <td style={{ padding: '12px 8px', fontSize: '12px', color: '#888', fontFamily: 'monospace' }}>
                  {tx._id?.slice(-8)}
                </td>
                <td style={{ padding: '12px 8px', fontWeight: 600 }}>
                  {tx.currency === 'eur' ? '€' : tx.currency === 'gbp' ? '£' : 'CHF'}{tx.amount?.toFixed(2)}
                </td>
                <td style={{ padding: '12px 8px' }}>
                  <span style={{
                    padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 600,
                    background: tx.status === 'succeeded' ? '#c6f6d5' : tx.status === 'pending' ? '#fefcbf' : '#fed7d7',
                    color: tx.status === 'succeeded' ? '#22543d' : tx.status === 'pending' ? '#744210' : '#822727',
                  }}>
                    {tx.status}
                  </span>
                </td>
                <td style={{ padding: '12px 8px', fontSize: '13px' }}>{tx.organizationId?.name || '-'}</td>
                <td style={{ padding: '12px 8px', fontSize: '13px' }}>{tx.terminalId?.name || '-'}</td>
                <td style={{ padding: '12px 8px', fontSize: '13px' }}>{tx.campaignId?.name || '-'}</td>
                <td style={{ padding: '12px 8px', fontSize: '13px', color: '#666' }}>
                  {new Date(tx.createdAt).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', padding: '8px 0' }}>
          <span style={{ fontSize: '13px', color: '#666' }}>
            Total: {pagination.total} transactions
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              disabled={pagination.page <= 1}
              onClick={() => setPagination((p) => ({ ...p, page: p.page - 1 }))}
              style={{ padding: '6px 14px', border: '1px solid #e2e8f0', borderRadius: '6px', cursor: 'pointer', background: 'white' }}
            >
              Previous
            </button>
            <span style={{ padding: '6px 14px', fontSize: '13px', color: '#666' }}>
              {pagination.page} / {pagination.pages}
            </span>
            <button
              disabled={pagination.page >= pagination.pages}
              onClick={() => setPagination((p) => ({ ...p, page: p.page + 1 }))}
              style={{ padding: '6px 14px', border: '1px solid #e2e8f0', borderRadius: '6px', cursor: 'pointer', background: 'white' }}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Transactions;
