import React, { useState } from 'react';
import { Button } from './ui/Field';
import { Icon } from './ui/Icon';
import { useUI } from '../context/UIContext';

const save = (blob, name) => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
};

/** Two buttons for the admin dashboard / reports: formatted Excel (.xlsx) and PDF. Heavy libraries load only on click. */
export function ExportButtons({ compact = false }) {
  const { t, lang, toast } = useUI();
  const [busy, setBusy] = useState(null);
  const run = (kind) => async () => {
    setBusy(kind);
    try {
      const { fetchReportData, buildReport } = await import('../export/reportData');
      const model = buildReport(await fetchReportData(), { t, lang });
      const stamp = new Date().toISOString().slice(0, 10);
      if (kind === 'xlsx') save(await (await import('../export/excel')).buildExcel(model, { t, lang }), `darak-report-${stamp}.xlsx`);
      else save(await (await import('../export/pdf')).buildPdf(model, { t }), `darak-report-${stamp}.pdf`);
      toast.success(t.exportDone);
    } catch (e) { console.error(e); toast.error(t.exportFail); }
    finally { setBusy(null); }
  };
  return (
    <div className={`export-bar${compact ? ' compact' : ''}`} role="group" aria-label={t.exportTitle}>
      <Button variant="ghost" onClick={run('xlsx')} busy={busy === 'xlsx'} disabled={!!busy}><Icon name="download" size={18} /> {busy === 'xlsx' ? t.exporting : t.exportExcel}</Button>
      <Button variant="gold" onClick={run('pdf')} busy={busy === 'pdf'} disabled={!!busy}><Icon name="download" size={18} /> {busy === 'pdf' ? t.exporting : t.exportPdf}</Button>
    </div>
  );
}
