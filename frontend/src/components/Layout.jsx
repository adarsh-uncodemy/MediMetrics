import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  TrendingUp,
  Stethoscope,
  BedDouble,
  Building2,
  Users,
  LogOut,
  Menu,
  X,
} from 'lucide-react';

const links = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admissions', icon: TrendingUp, label: 'Admissions' },
  { to: '/doctors', icon: Stethoscope, label: 'Doctors' },
  { to: '/beds', icon: BedDouble, label: 'Bed Occupancy' },
  { to: '/departments', icon: Building2, label: 'Departments' },
  { to: '/patients', icon: Users, label: 'Patients' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-layout">
      <button className="menu-btn" onClick={() => setOpen(!open)}>
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>

      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="logo">M</div>
          <div>
            <h1>MediMetrics</h1>
            <span>Hospital Analytics</span>
          </div>
        </div>

        <nav className="nav-links">
          {links.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setOpen(false)}
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid var(--border)' }}>
          <div style={{ fontSize: '0.85rem', marginBottom: '0.5rem' }}>
            <strong>{user?.name}</strong>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
              {user?.role}
            </div>
          </div>
          <button className="btn btn-outline btn-sm" onClick={handleLogout} style={{ width: '100%' }}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
