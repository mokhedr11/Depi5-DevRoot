import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { authApi } from '../services';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';
import { homeFor } from '../routes/ProtectedRoute';

const GIS = 'https://accounts.google.com/gsi/client';
let gisPromise;
const loadGis = () => gisPromise || (gisPromise = new Promise((res, rej) => {
  if (window.google?.accounts?.id) return res();
  const s = document.createElement('script');
  s.src = GIS; s.async = true; s.onload = () => res(); s.onerror = () => { gisPromise = null; rej(new Error('gis')); };
  document.head.appendChild(s);
}));

export const GoogleG = () => (
  <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.1 24.6c0-1.6-.1-3.1-.4-4.6H24v9.1h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z" />
    <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.9 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
  </svg>
);

/** Google sign-in / sign-up. Renders Google's own button when GOOGLE_CLIENT_ID is configured on the server. */
export function GoogleButton({ mode = 'login', onError }) {
  const { t, lang, toast, errMsg } = useUI();
  const { signIn } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const box = useRef(null);
  const [clientId, setClientId] = useState(undefined); // undefined = loading, null = not configured
  const label = mode === 'signup' ? t.googleSignup : t.googleBtn;

  useEffect(() => { authApi.config().then((c) => setClientId(c.googleClientId || null)).catch(() => setClientId(null)); }, []);

  useEffect(() => {
    if (!clientId || !box.current) return undefined;
    let dead = false;
    loadGis().then(() => {
      if (dead || !box.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async ({ credential }) => {
          try {
            const d = await authApi.google(credential);
            signIn(d.user, d.token);
            toast.success(t.welcomeToast(d.user.full_name.split(' ')[0]));
            const from = loc.state?.from;
                      const needsNid = d.user.role === 'client' && !d.user.national_id;
            if (needsNid) toast.error(t.nidNeeded);
            nav(needsNid ? '/profile' : d.user.role === 'client' && from ? from : homeFor(d.user.role), { replace: true });
          } catch (e) { onError?.(e.code === 'GOOGLE_NOT_CONFIGURED' ? t.googleSetup : errMsg(e) || t.googleFailed); }
        },
      });
      box.current.innerHTML = '';
      window.google.accounts.id.renderButton(box.current, {
        theme: 'outline', size: 'large', shape: 'rectangular', logo_alignment: 'left', locale: lang,
        text: mode === 'signup' ? 'signup_with' : 'signin_with', width: Math.min(400, box.current.offsetWidth || 360),
      });
    }).catch(() => onError?.(t.googleFailed));
    return () => { dead = true; };
  }, [clientId, lang, mode]); // eslint-disable-line react-hooks/exhaustive-deps

  if (clientId) return <div className="g-slot" ref={box} aria-label={label} />;
  return (
    <button type="button" className="btn btn-google btn-block" disabled={clientId === undefined} onClick={() => onError?.(t.googleSetup)}>
      <GoogleG /> {label}
    </button>
  );
}
