import React from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './ui/Icon';
import { useUI } from '../context/UIContext';
import { useAuth } from '../context/AuthContext';

const STEPS = [
  ['j1', 'client', 'search', '/search'],
  ['j2', 'client', 'eye', '/search'],
  ['j3', 'client', 'key', '/login'],
  ['j4', 'client', 'inbox', null],
  ['j5', 'agent', 'check', null],
  ['j6', 'admin', 'shield', null],
  ['j7', 'system', 'receipt', null],
  ['j8', 'client', 'wallet', '/requests'],
];

/** "Site map" of the buying journey: from landing on the site to following the request. */
export function Journey() {
  const { t, fmtNum } = useUI();
  const { user } = useAuth();
  return (
    <section className="section journey" id="journey" aria-labelledby="journey-h">
      <div className="journey-box">
        <div className="journey-head">
          <h2 id="journey-h">{t.journeyTitle}</h2>
          <p>{t.journeySub}</p>
        </div>
        <ol className="j-grid">
          {STEPS.map(([k, who, icon, to], i) => (
            <li key={k} className={`j-step who-${who}`}>
              <span className="j-num" aria-hidden="true">{fmtNum(i + 1)}</span>
              <span className="j-ic"><Icon name={icon} size={20} /></span>
              <span className="j-who">{t[{ client: 'whoClient', agent: 'whoAgent', admin: 'whoAdmin', system: 'whoSystem' }[who]]}</span>
              <h3>{t[k + 't']}</h3>
              <p>{t[k + 'd']}</p>
              {to && (i === 2 && user ? null : <Link className="j-link" to={to}>{t[['startSearch', 'startSearch', 'authBtn', '', '', '', '', 'openMyRequests'][i]]} <Icon name="chevL" size={14} className="icon-flip" /></Link>)}
            </li>
          ))}
        </ol>
        <div className="track">
          <div>
            <h3>{t.trackTitle}</h3>
            <p>{t.trackSub}</p>
          </div>
          <div className="track-flow" role="list">
            <span role="listitem" className="pill pending"><span className="dot" />{t.trackPending}</span>
            <Icon name="chevL" size={18} className="icon-flip" />
            <span role="listitem" className="pill accepted"><span className="dot" />{t.trackAccepted}</span>
            <Icon name="chevL" size={18} className="icon-flip" />
            <span role="listitem" className="pill approved"><span className="dot" />{t.trackApproved}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
