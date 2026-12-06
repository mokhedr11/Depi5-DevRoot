import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Icon } from '../components/ui/Icon';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';
import { homeFor } from '../routes/ProtectedRoute';

function TopNav() {
  const { user, logout } = useAuth();
  const { t, lang, setLang } = useUI();
  const nav = useNavigate();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [loc.pathname]);
  const out = () => { logout(); nav('/'); };
  const items = [
    ['/', t.home, true],
        ['/search', t.search],
    ['/contact', t.navContact],
    ...(user?.role === 'client' ? [['/favorites', t.favorites], ['/requests', t.myRequests], ['/payments', t.payments]] : []),
    ...(user?.role === 'agent' ? [['/agent', t.dashboard]] : []),
    ...(user?.role === 'admin' ? [['/admin', t.dashboard]] : []),
  ];
  return (
    <header className="topnav">
      <div className="bar">
        <Link to="/" className="brand" aria-label={t.brand}><Logo size={36} /></Link>
        <nav className="links" aria-label={t.mainNav}>
          {items.map(([to, label, end]) => <NavLink key={to} to={to} end={end}>{label}</NavLink>)}
        </nav>
        <div className="actions">
          <button className="btn btn-outline-light btn-sm desk" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} aria-label={t.switchLang}>{t.langBtn}</button>
          {user ? (
            <>
              <Link className="btn btn-outline-light btn-sm desk" to={user.role === 'client' ? '/profile' : homeFor(user.role)}><Icon name="user" size={16} /> {user.full_name.split(' ')[0]}</Link>
              <button className="btn btn-gold btn-sm desk" onClick={out}>{t.logout}</button>
            </>
          ) : (
            <Link className="btn btn-gold btn-sm desk" to="/login">{t.authBtn}</Link>
          )}
          <button className="btn btn-outline-light btn-sm btn-icon menu-btn" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={t.menu}><Icon name={open ? 'close' : 'menu'} size={22} /></button>
        </div>
      </div>
      {open && (
        <nav className="drawer" aria-label={t.mainNav}>
          {items.map(([to, label, end]) => <NavLink key={to} to={to} end={end}>{label}</NavLink>)}
          {user && <NavLink to="/profile"><Icon name="user" /> {t.profile}</NavLink>}
          <button className="link" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}><Icon name="globe" /> {t.langBtn}</button>
          {user ? <button className="link" onClick={out}><Icon name="logout" /> {t.logout}</button>
            : <NavLink className="drawer-cta" to="/login">{t.authBtn}</NavLink>}
        </nav>
      )}
    </header>
  );
}

function Footer() {
  const { t } = useUI();
  const { user } = useAuth();
  return (
    <footer className="site-footer">
      <div className="foot-grid">
        <div className="foot-brand">
          <Logo size={38} />
          <p>{t.tagline}</p>
        </div>
        <nav aria-label={t.fExplore}>
          <h4>{t.fExplore}</h4>
          <Link to="/">{t.home}</Link>
          <Link to="/search">{t.search}</Link>
          <Link to="/search?type=apartment">{t.catApartment}</Link>
          <Link to="/search?type=villa">{t.catVilla}</Link>
        </nav>
        <nav aria-label={t.fAccount}>
          <h4>{t.fAccount}</h4>
          {user ? <Link to="/profile">{t.profile}</Link> : <><Link to="/login">{t.login}</Link><Link to="/register">{t.signup}</Link></>}
          <Link to="/requests">{t.myRequests}</Link>
          <Link to="/payments">{t.payments}</Link>
          <Link to="/favorites">{t.favorites}</Link>
        </nav>
        <nav aria-label={t.fHelp}>
          <h4>{t.fHelp}</h4>
          <Link to="/#journey">{t.fJourney}</Link>
                    <Link to="/#faq">{t.fFaq}</Link>
          <Link to="/contact">{t.navContact}</Link>
          <Link to={user?.role === 'agent' ? '/agent' : '/login'}>{t.fAgentLogin}</Link>
        </nav>
      </div>
      <div className="foot-bar"><b dir="ltr">DARAK</b><span>{t.tagline}</span><span>{t.city}</span></div>
    </footer>
  );
}

export function PublicLayout() {
  const { t } = useUI();
  return (
    <>
      <a href="#content" className="skip-link">{t.skipToContent}</a>
      <TopNav />
      <main id="content"><Outlet /></main>
      <Footer />
    </>
  );
}
