import { useState, useEffect } from 'react';
import { orgApi } from '../services/api';
import { Building2, Plus, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';

const Organizations = () => {
  const [orgs, setOrgs] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', legalEntity: '', country: '', contactEmail: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadOrgs();
  }, []);

  const loadOrgs = async () => {
    try {
      const { data } = await orgApi.getAll();
      setOrgs(data);
    } catch {
      toast.error('Failed to load organizations');
    }
  };

  const handleCreate = async () => {
    setLoading(true);
    try {
      await orgApi.create(form);
      toast.success('Organization created');
      setShowForm(false);
      setForm({ name: '', legalEntity: '', country: '', contactEmail: '' });
      loadOrgs();
    } catch {
      toast.error('Failed to create organization');
    } finally {
      setLoading(false);
    }
  };

  const handleOnboarding = async (id: string) => {
    try {
      const { data } = await orgApi.getOnboardingLink(id);
      window.open(data.url, '_blank');
    } catch {
      toast.error('Failed to get onboarding link');
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '10px 14px',
    border: '2px solid #e2e8f0',
    borderRadius: '8px',
    fontSize: '14px',
    boxSizing: 'border-box' as const,
    outline: 'none',
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#1a1a2e', margin: 0 }}>Organizations</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600,
          }}
        >
          <Plus size={18} /> Add Organization
        </button>
      </div>

      {/* Create Form */}
      {showForm && (
        <div style={{ background: 'white', borderRadius: '12px', padding: '24px', marginBottom: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: '16px', fontWeight: 600 }}>New Organization</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <input style={inputStyle} placeholder="Organization Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input style={inputStyle} placeholder="Legal Entity" value={form.legalEntity} onChange={(e) => setForm({ ...form, legalEntity: e.target.value })} />
            <input style={inputStyle} placeholder="Country Code (e.g. IT)" maxLength={2} value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value.toUpperCase() })} />
            <input style={inputStyle} placeholder="Contact Email" type="email" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} />
          </div>
          <button onClick={handleCreate} disabled={loading}
            style={{ marginTop: '16px', padding: '10px 24px', background: '#667eea', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>
            {loading ? 'Creating...' : 'Create'}
          </button>
        </div>
      )}

      {/* Organizations List */}
      <div style={{ display: 'grid', gap: '16px' }}>
        {orgs.length === 0 ? (
          <div style={{ background: 'white', borderRadius: '12px', padding: '48px', textAlign: 'center', color: '#999' }}>
            <Building2 size={48} style={{ marginBottom: '12px', opacity: 0.3 }} />
            <p>No organizations yet</p>
          </div>
        ) : (
          orgs.map((org: any) => (
            <div key={org._id} style={{ background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>{org.name}</h3>
                <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#666' }}>
                  {org.legalEntity} &middot; {org.country} &middot; {org.contactEmail}
                </p>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <span style={{
                  padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: 600,
                  background: org.status === 'active' ? '#c6f6d5' : '#fed7d7',
                  color: org.status === 'active' ? '#22543d' : '#822727',
                }}>
                  {org.status}
                </span>
                {!org.stripeAccountId && (
                  <button onClick={() => handleOnboarding(org._id)}
                    style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px', background: '#667eea', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}>
                    <ExternalLink size={14} /> Stripe Setup
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Organizations;
