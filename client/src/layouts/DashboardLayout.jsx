import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Icon } from '../components/ui/Icon';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';
import { initial } from '../utils/format';

const NAV = {
  agent: [['', 'dashboard', 'home', true], ['properties', 'manageProperties', 'building'], ['new', 'registerProperty', 'plus'], ['requests', 'receivedRequests', 'inbox'], ['inquiries', 'inquiries', 'mail']],
  admin: [['', 'dashboard', 'home', true], ['transactions', 'transactions', 'receipt'], ['reports', 'reportsAnalytics', 'chart'], ['users', 'users', 'users'], ['activity', 'activityLogs', 'log'], ['payments', 'payments', 'wallet']],
};

/** Shell for agent / admin: navy sidebar on desktop, slide-in drawer on small screens. */
export function DashboardLayout({ kind }) {
  const { user, logout } = useAuth();
  const { t, lang, setLang } = useUI();
  const nav = useNavigate();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [loc.pathname]);
  useEffect(() => { // Escape closes the drawer
    const k = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k);
  }, []);
  const label = kind === 'agent' ? t.agentWorkspace : t.adminConsole;
  return (
    <div className="work">
      <a href="#content" className="skip-link">{t.skipToContent}</a>
      <div className={`sidebar-backdrop${open ? ' open' : ''}`} onClick={() => setOpen(false)} />
      <aside className={`sidenav${open ? ' open' : ''}`} aria-label={label}>
        <Link to="/" className="brand"><Logo size={34} sub={label} /></Link>
        <nav>
          {NAV[kind].map(([to, key, icon, end]) => (
            <NavLink key={to} to={`/${kind}${to ? '/' + to : ''}`} end={end}><Icon name={icon} size={20} />{t[key]}</NavLink>
          ))}
          <NavLink to={`/${kind}/profile`}><Icon name="user" size={20} />{t.profile}</NavLink>
        </nav>
        <div className="who">
          <span className="avatar">{initial(user?.full_name)}</span>
          <span>
            <b>{user?.full_name}</b>
            <small>{user?.role === 'agent' ? t.roleAgent : t.roleAdmin}</small>
            <span className="links">
              <button onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{t.langBtn}</button>
              <button onClick={() => { logout(); nav('/'); }}>{t.logout}</button>
            </span>
          </span>
        </div>
      </aside>
      <div className="work-main">
        <div className="work-top">
          <Link to="/" className="brand"><Logo size={30} /></Link>
          <button className="btn btn-ghost btn-icon menu-btn" onClick={() => setOpen(true)} aria-label={t.menu} aria-expanded={open}><Icon name="menu" size={22} /></button>
        </div>
        <main id="content"><Outlet /></main>
      </div>
    </div>
  );
}
