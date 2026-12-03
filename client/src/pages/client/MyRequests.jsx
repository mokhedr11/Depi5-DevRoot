import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { requestApi } from '../../services';
import { useAsync } from '../../hooks/useAsync';
import { useUI } from '../../context/UIContext';
import { AsyncBoundary, DataTable, EmptyState, PageHeader, Pagination, StatusBadge, Tabs, usePaged } from '../../components/ui/Display';
import { Button } from '../../components/ui/Field';
import { fmtDate, requestDisplay } from '../../utils/format';

export default function MyRequests() {
  const { t, fmtEGP, lang } = useUI();
  const state = useAsync(() => requestApi.list(), []);
  const [tab, setTab] = useState('all');
  const rows = (state.data || []).map((r) => ({ ...r, disp: requestDisplay(r) })).filter((r) => tab === 'all' || r.disp.status === tab);
  const { page, pages, setPage, slice } = usePaged(rows, 8);
  const cols = [
    { key: 'property', label: t.property, render: (r) => <><Link to={`/properties/${r.property_id}`} style={{ fontWeight: 700 }}>{r.property_title}</Link><span className="sub">{r.property_location}</span></> },
    { key: 'price', label: t.price, render: (r) => <b>{fmtEGP(r.property_price)}</b> },
    { key: 'status', label: t.status, render: (r) => <StatusBadge status={r.disp.status} /> },
    { key: 'stage', label: t.progress, render: (r) => <span className="muted">{t[r.disp.stage]}{r.transaction_note && r.disp.status === 'rejected' ? ` — ${r.transaction_note}` : ''}</span> },
    { key: 'date', label: t.received, render: (r) => fmtDate(r.created_at, lang) },
  ];
  return (
    <section className="section" style={{ marginTop: 24 }}>
      <PageHeader title={t.myRequests} sub={t.myRequestsSub} />
      <div className="panel">
        <Tabs value={tab} onChange={(v) => { setTab(v); setPage(1); }} options={[['all', t.all], ['pending', t.pending], ['accepted', t.accepted], ['rejected', t.rejected]]} />
        <AsyncBoundary state={state} skeleton={<div style={{ padding: 16 }}><div className="skeleton" style={{ height: 200 }} /></div>}
          empty={(d) => d.length === 0} emptyProps={{ icon: 'inbox', title: t.noRequests, text: t.noRequestsHint, action: <Link className="btn btn-gold btn-sm" to="/search">{t.browseAll}</Link> }}>
          {() => rows.length === 0 ? <EmptyState icon="filter" title={t.noMatches} text={t.tryOtherFilter} /> : (
            <><DataTable columns={cols} rows={slice} /><Pagination page={page} pages={pages} onChange={setPage} /></>
          )}
        </AsyncBoundary>
      </div>
    </section>
  );
}
