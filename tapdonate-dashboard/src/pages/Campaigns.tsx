import { useState, useEffect } from 'react';
import { campaignApi } from '../services/api';
import { Megaphone } from 'lucide-react';
import toast from 'react-hot-toast';

const statusColors: Record<string, { bg: string; color: string }> = {
  draft: { bg: '#e2e8f0', color: '#475569' },
  active: { bg: '#c6f6d5', color: '#22543d' },
  paused: { bg: '#fefcbf', color: '#744210' },
  completed: { bg: '#bee3f8', color: '#2a4365' },
};

const Campaigns = () => {
  const [campaigns, setCampaigns] = useState<any[]>([]);

  useEffect(() => {
    loadCampaigns();
  }, []);

  const loadCampaigns = async () => {
    try {
      const { data } = await campaignApi.getAll();
      setCampaigns(data);
    } catch {
      toast.error('Failed to load campaigns');
    }
  };

  return (
    <div>
      <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#1a1a2e', marginBottom: '24px' }}>Campaigns</h2>

      {campaigns.length === 0 ? (
        <div style={{ background: 'white', borderRadius: '12px', padding: '48px', textAlign: 'center', color: '#999' }}>
          <Megaphone size={48} style={{ marginBottom: '12px', opacity: 0.3 }} />
          <p>No campaigns yet. Create one from an organization.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '16px' }}>
          {campaigns.map((c: any) => (
            <div key={c._id} style={{ background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>{c.name}</h3>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#666' }}>
                    Goal: {c.currency?.toUpperCase()} {c.goalAmount} &middot; {c.organizationId?.name || ''}
                  </p>
                </div>
                <span style={{
                  padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: 600,
                  ...statusColors[c.status] || statusColors.draft,
                }}>
                  {c.status}
                </span>
              </div>
              <div style={{ marginTop: '12px', fontSize: '13px', color: '#888' }}>
                Amounts: {c.amountOptions?.map((a: number) => `${c.currency === 'eur' ? '€' : c.currency === 'gbp' ? '£' : 'CHF'}${a}`).join(', ')}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Campaigns;
