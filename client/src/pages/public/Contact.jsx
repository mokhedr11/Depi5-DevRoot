import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { contactApi } from '../../services';
import { useAuth } from '../../context/AuthContext';
import { useUI } from '../../context/UIContext';
import { useBusy } from '../../hooks/useAsync';
import { Button, Input, Select, Textarea } from '../../components/ui/Field';
import { Icon } from '../../components/ui/Icon';
import { validate, v } from '../../utils/validators';

const TOPICS = ['general', 'property', 'account', 'agent', 'suggest'];
const rules = {
  full_name: [v.required],
  email: [v.email],
  phone: [(x) => (!x || /^\d{7,15}$/.test(String(x)) ? '' : 'vPhone')],
  message: [(x) => (String(x || '').trim().length >= 10 ? '' : 'vMsgShort')],
};

/** Contact page: same DARAK look, sends the message through POST /api/contact (Resend). */
export default function Contact() {
  const { t, errMsg } = useUI();
  const { user } = useAuth();
  const blank = { full_name: user?.full_name || '', email: user?.email || '', phone: '', topic: 'general', message: '', website: '' };
  const [f, setF] = useState(blank);
  const [errs, setErrs] = useState({});
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const [submit, busy] = useBusy(async (e) => {
    e.preventDefault(); setError('');
    const ve = validate(f, rules);
    setErrs(Object.fromEntries(Object.entries(ve).map(([k, key]) => [k, t[key]])));
    if (Object.keys(ve).length) return;
    try {
      await contactApi.send({ ...f, full_name: f.full_name.trim(), message: f.message.trim() });
      setSent(true);
    } catch (err) {
      setError(errMsg(err));
      setErrs(Object.fromEntries((err.details || []).map((x) => [x.field, x.message])));
    }
  });

  return (
    <>
      <header className="page-hero">
        <svg className="hero-pattern" aria-hidden="true"><defs><pattern id="arch-c" width="44" height="50" patternUnits="userSpaceOnUse"><path d="M10 42V24A12 12 0 0 1 34 24V42" fill="none" stroke="#E2B85C" strokeWidth="2" opacity=".18" /><rect x="20" y="40" width="4" height="4" fill="#E2B85C" opacity=".18" transform="rotate(45 22 42)" /></pattern></defs><rect width="100%" height="100%" fill="url(#arch-c)" /></svg>
        <div className="inner"><h1>{t.contactTitle}</h1><p>{t.contactSub}</p></div>
      </header>

      <section className="section contact-wrap">
        <div className="contact-grid">
          <div className="panel panel-pad">
            {sent ? (
              <div className="contact-done" role="status">
                <span className="st-icon"><Icon name="check" size={30} /></span>
                <h2>{t.contactSent}</h2>
                <p className="muted">{t.contactSentSub}</p>
                <div className="row-btns">
                  <Link className="btn btn-gold" to="/">{t.home}</Link>
                  <button type="button" className="btn btn-ghost" onClick={() => { setF({ ...blank, message: '' }); setSent(false); }}>{t.contactAgain}</button>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="contact-form">
                {error && <div className="alert err" role="alert">{error}</div>}
                <div className="form-2">
                  <Input id="c-name" label={t.cName} required autoComplete="name" value={f.full_name} onChange={set('full_name')} error={errs.full_name} />
                  <Input id="c-email" type="email" label={t.cEmail} required autoComplete="email" dir="ltr" value={f.email} onChange={set('email')} error={errs.email} />
                </div>
                <div className="form-2">
                  <Input id="c-phone" label={t.cPhone} inputMode="numeric" autoComplete="tel" dir="ltr" value={f.phone} onChange={set('phone')} error={errs.phone} help={t.phoneHelp} />
                  <Select id="c-topic" label={t.cTopic} value={f.topic} onChange={set('topic')} options={TOPICS.map((k) => [k, t['topic_' + k]])} />
                </div>
                <Textarea id="c-msg" label={t.cMessage} rows="6" maxLength={2000} placeholder={t.cMessagePh} value={f.message} onChange={set('message')} error={errs.message} help={`${f.message.length}/2000`} />
                {/* honeypot: real people never see or fill this; bots do */}
                <div className="hp" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} /></label></div>
                <Button variant="gold" type="submit" busy={busy} className="btn-block"><Icon name="mail" size={18} /> {t.cSend}</Button>
              </form>
            )}
          </div>

          <aside className="contact-side" aria-label={t.contactInfoTitle}>
            <svg className="hero-pattern" aria-hidden="true"><defs><pattern id="arch-s" width="44" height="50" patternUnits="userSpaceOnUse"><path d="M10 42V24A12 12 0 0 1 34 24V42" fill="none" stroke="#E2B85C" strokeWidth="2" opacity=".12" /></pattern></defs><rect width="100%" height="100%" fill="url(#arch-s)" /></svg>
            <div className="side-inner">
              <h2>{t.contactInfoTitle}</h2>
              <ul>
                <li><Icon name="mail" size={20} /><span>{t.contactReplyNote}</span></li>
                <li><Icon name="pin" size={20} /><span>{t.city}</span></li>
                <li><Icon name="inbox" size={20} /><span>{t.contactTrack} <Link to="/requests">{t.myRequests}</Link></span></li>
                <li><Icon name="info" size={20} /><Link to="/#faq">{t.contactFaqLink}</Link></li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}