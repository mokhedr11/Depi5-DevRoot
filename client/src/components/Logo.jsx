import React from 'react';
import { useUI } from '../context/UIContext';

/** DARAK v2 lockup: the arch-key mark + wordmark whose alif is a key. */
export function Mark({ size = 36 }) {
  return (
    <svg width={size * 0.87} height={size} viewBox="0 0 101 116" role="img" aria-label="DARAK">
      <path d="M29.5 58V33A21 21 0 0 1 71.5 33V58" fill="none" stroke="#E2B85C" strokeWidth="9" />
      <path d="M39 58V36a11.5 11.5 0 0 1 23 0V58Z" fill="#B5412B" />
      <rect x="14" y="55.5" width="73" height="9" rx="2" fill="#E2B85C" />
      <rect x="46" y="55.5" width="9" height="52" rx="2" fill="#E2B85C" />
      <rect x="55" y="82" width="13" height="9" rx="1.5" fill="#E2B85C" />
      <rect x="55" y="96" width="9" height="9" rx="1.5" fill="#E2B85C" />
    </svg>
  );
}

export function WordmarkAr({ size = 30, color = '#F6F0E3' }) {
  return (
    <span dir="rtl" role="img" aria-label="دارك" className="wm-ar" style={{ fontSize: size, color }}>
      <span>د</span>
      <svg width={size * 0.28} height={size * 0.94} viewBox="0 0 30 100" aria-hidden="true" style={{ alignSelf: 'flex-end', marginBottom: size * 0.06, marginInline: 2 }}>
        <path d="M11 22V12a4.5 4.5 0 0 1 9 0V22Z" fill="#B5412B" />
        <rect x="11" y="26" width="9" height="74" rx="1.5" fill={color} />
        <rect x="20" y="66" width="9" height="8" rx="1" fill={color} />
        <rect x="20" y="82" width="7" height="8" rx="1" fill={color} />
      </svg>
      <span>ر</span><span>ك</span>
    </span>
  );
}

export function Logo({ size = 34, sub }) {
  const { lang } = useUI();
  return (
    <span className="logo-lockup">
      <Mark size={size} />
      {lang === 'ar'
        ? <WordmarkAr size={size * 0.92} />
        : <span className="wm-en" style={{ fontSize: size * 0.7 }} dir="ltr">DARAK</span>}
      {sub && <small>{sub}</small>}
    </span>
  );
}
