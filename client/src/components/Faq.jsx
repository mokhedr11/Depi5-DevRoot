import React from 'react';
import { useUI } from '../context/UIContext';

export function Faq() {
  const { t } = useUI();
  return (
    <section className="section" id="faq" aria-labelledby="faq-h">
      <div className="section-head"><h2 id="faq-h">{t.faqTitle}</h2></div>
      <div className="faq">
        {[1, 2, 3, 4, 5].map((n) => (
          <details key={n}><summary>{t['q' + n]}</summary><p>{t['a' + n]}</p></details>
        ))}
      </div>
    </section>
  );
}
