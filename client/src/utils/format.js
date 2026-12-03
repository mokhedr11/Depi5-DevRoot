export const fmtDate = (d, lang) => {
  if (!d) return '—';
  const x = new Date(String(d).includes('T') || String(d).length <= 10 ? d : String(d).replace(' ', 'T') + 'Z');
  return x.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};
export const fmtDateTime = (d, lang) => {
  if (!d) return '—';
  const x = new Date(String(d).includes('T') ? d : String(d).replace(' ', 'T') + 'Z');
  return x.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
};
export const monthLabel = (ym, lang) => {
  const [y, m] = ym.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { month: 'short', timeZone: 'UTC' });
};
export const trxNo = (id) => `TRX-${String(id).padStart(3, '0')}`;
export const initial = (name) => (name || '?').trim()[0] || '?';

/** Display status of a purchase request for the client/agent: pending | accepted | rejected, plus the follow-up stage. */
export function requestDisplay(r) {
  if (r.state === 'pending') return { status: 'pending', stage: 'stageAwaitingAgent' };
  if (r.state === 'declined') return { status: 'rejected', stage: 'stageDeclinedByAgent' };
  if (r.transaction_status === 'approved') return { status: 'accepted', stage: 'stageApproved' };
  if (r.transaction_status === 'rejected') return { status: 'rejected', stage: 'stageRejectedByAdmin' };
  return { status: 'accepted', stage: 'stageAwaitingAdmin' };
}

export function downloadCsv(filename, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = '\ufeff' + rows.map((r) => r.map(esc).join(',')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}
