import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { propertyApi } from '../../services';
import { useAsync } from '../../hooks/useAsync';
import { useAuth } from '../../context/AuthContext';
import { useUI } from '../../context/UIContext';
import { SearchBar } from '../../components/SearchBar';
import { PropertyCard, CardSkeletons } from '../../components/PropertyCard';
import { Journey } from '../../components/Journey';
import { Faq } from '../../components/Faq';
import { ErrorState, EmptyState } from '../../components/ui/Display';
import { Icon } from '../../components/ui/Icon';

const CATS = [['apartment', 'catApartment', 'catApartmentD', 'building'], ['duplex', 'catDuplex', 'catDuplexD', 'home'], ['studio', 'catStudio', 'catStudioD', 'key'], ['villa', 'catVilla', 'catVillaD', 'star']];
const WHY = [['eye', 'w1t', 'w1d'], ['clock', 'w2t', 'w2d'], ['wallet', 'w3t', 'w3d'], ['inbox', 'w4t', 'w4d'], ['receipt', 'w5t', 'w5d'], ['globe', 'w6t', 'w6d']];

export default function Home() {
  const { t, toast, fmtNum } = useUI();
  const { user } = useAuth();
  const loc = useLocation();
  const state = useAsync(() => propertyApi.list({ status: 'available', pageSize: 6 }), []);
  useEffect(() => {
    if (user && sessionStorage.getItem('rems_greeted') !== String(user.id)) {
      sessionStorage.setItem('rems_greeted', String(user.id));
      toast.success(t.welcomeToast(user.full_name.split(' ')[0]));
    }
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { // footer links like /#journey
    if (!loc.hash) return;
    const el = document.getElementById(loc.hash.slice(1));
    if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  }, [loc.hash]);
  return (
    <>
      <header className="hero">
        <svg className="hero-pattern" aria-hidden="true"><defs><pattern id="arch" width="44" height="50" patternUnits="userSpaceOnUse"><path d="M10 42V24A12 12 0 0 1 34 24V42" fill="none" stroke="#E2B85C" strokeWidth="2" opacity=".18" /><rect x="20" y="40" width="4" height="4" fill="#E2B85C" opacity=".18" transform="rotate(45 22 42)" /></pattern></defs><rect width="100%" height="100%" fill="url(#arch)" /></svg>
        <div className="inner">
          <span className="eyebrow">{t.heroBadge}</span>
          <h1>{t.heroTitle}</h1>
          <p>{t.heroSub}</p>
          <div className="hero-stats">
            <div><b>{state.data ? fmtNum(state.data.total) : '…'}</b><span>{t.statAvailable}</span></div>
            <div><b>{fmtNum(4)}</b><span>{t.heroTypes}</span></div>
            <div><b>AR / EN</b><span>{t.heroLangs}</span></div>
          </div>
        </div>
      </header>
      <div className="home-wrap"><SearchBar /></div>

      <section className="section">
        <div className="section-head"><h2>{t.catTitle}</h2><span className="hint">{t.catSub}</span></div>
        <div className="cats">
          {CATS.map(([type, a, b, ic]) => (
            <Link key={type} to={`/search?type=${type}`} className="cat">
              <span className="cat-ic"><Icon name={ic} size={26} /></span>
              <b>{t[a]}</b><small>{t[b]}</small>
              <Icon name="chevL" size={18} className="icon-flip cat-go" />
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>{t.featured}</h2>
          <Link className="btn btn-ghost btn-sm" to="/search">{t.browseAll} <Icon name="chevR" size={16} className="icon-flip" /></Link>
        </div>
        {state.loading && !state.data ? <CardSkeletons /> : state.error ? <ErrorState error={state.error} onRetry={state.reload} />
          : state.data.items.length === 0 ? <EmptyState icon="building" title={t.noResults} text={t.noResultsHint} />
            : <div className="grid">{state.data.items.map((p) => <PropertyCard key={p.id} p={p} />)}</div>}
      </section>

      <section className="section">
        <div className="section-head"><h2>{t.whyTitle}</h2></div>
        <div className="features why">
          {WHY.map(([ic, a, b]) => (
            <div className="feature" key={a}><span className="f-icon"><Icon name={ic} size={24} /></span><h3>{t[a]}</h3><p>{t[b]}</p></div>
          ))}
        </div>
      </section>

      <Journey />
      <Faq />

         <section className="section">
        <div className="cta-band cta-light">
          <div><h2>{t.contactCtaTitle}</h2><p>{t.contactCtaSub}</p></div>
          <Link className="btn btn-gold" to="/contact">{t.contactCtaBtn}</Link>
        </div>
      </section>

      <section className="section">
        <div className="cta-band">
          <div><h2>{t.ctaTitle}</h2><p>{t.ctaSub}</p></div>
          <Link className="btn btn-gold" to={user?.role === 'agent' ? '/agent/new' : user?.role === 'admin' ? '/admin' : '/login'}>{t.ctaBtn}</Link>
        </div>
      </section>
    </>
  );
}
