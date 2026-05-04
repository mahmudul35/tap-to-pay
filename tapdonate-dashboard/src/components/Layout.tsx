import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  LayoutDashboard, Building2, Megaphone, Monitor,
  CreditCard, FileText, Settings, LogOut,
} from 'lucide-react';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Overview' },
  { path: '/organizations', icon: Building2, label: 'Organizations' },
  { path: '/campaigns', icon: Megaphone, label: 'Campaigns' },
  { path: '/terminals', icon: Monitor, label: 'Terminals' },
  { path: '/transactions', icon: CreditCard, label: 'Transactions' },
  { path: '/reports', icon: FileText, label: 'Reports' },
  { path: '/settings', icon: Settings, label: 'Settings' },
];

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const linkStyle = (isActive: boolean) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '10px 16px',
    borderRadius: '8px',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: isActive ? 600 : 400,
    color: isActive ? '#667eea' : '#64748b',
    background: isActive ? '#eef2ff' : 'transparent',
    transition: 'all 0.15s',
  });

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc' }}>
      {/* Sidebar */}
      <aside style={{
        width: '260px',
        background: 'white',
        borderRight: '1px solid #e2e8f0',
        padding: '24px 16px',
        display: 'flex',
        flexDirection: 'column',
      }}>
        {/* Logo */}
        <div style={{ padding: '0 16px', marginBottom: '32px' }}>
          <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#1a1a2e', margin: 0 }}>
            TapDonate
          </h1>
          <p style={{ fontSize: '11px', color: '#667eea', margin: '4px 0 0', fontWeight: 600, letterSpacing: '1px' }}>
            TAP TO PAY
          </p>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              style={({ isActive }) => linkStyle(isActive)}
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* User & Logout */}
        <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '16px', marginTop: '16px' }}>
          <div style={{ padding: '8px 16px', marginBottom: '8px' }}>
            <p style={{ fontSize: '14px', fontWeight: 600, color: '#1a1a2e', margin: 0 }}>
              {user?.name}
            </p>
            <p style={{ fontSize: '12px', color: '#94a3b8', margin: '2px 0 0' }}>
              {user?.role?.replace('_', ' ')}
            </p>
          </div>
          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '10px 16px',
              border: 'none',
              background: 'transparent',
              color: '#ef4444',
              cursor: 'pointer',
              fontSize: '14px',
              borderRadius: '8px',
              width: '100%',
            }}
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '32px', overflowY: 'auto' }}>
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
