import React from 'react';
import { Link } from 'react-router-dom';
import { dashboardApi, transactionApi } from '../../services';
import { useAsync } from '../../hooks/useAsync';
import { useUI } from '../../context/UIContext';
import { AsyncBoundary, DataTable, PageHeader, StatCard, StatusBadge, Loading } from '../../components/ui/Display';
import { BarChart, COLORS, DonutChart } from '../../components/ui/Charts';
import { monthLabel, trxNo } from '../../utils/format';
import { ExportButtons } from '../../components/ExportButtons';
import { Icon } from '../../components/ui/Icon';

export default function AdminDashboard() {
  const { t, fmtEGP, fmtNum, lang } = useUI();
  const stats = useAsync(() => dashboardApi.admin(), []);
  const pend = useAsync(() => transactionApi.list({ status: 'pending' }), []);
  return (
    <>
      <PageHeader title={t.adminDashboard} sub={t.adminDashboardSub} actions={<Link className="btn btn-ghost" to="/admin/transactions">{t.transactions}</Link>} />
      <div className="export-panel panel panel-pad">
        <div><h3 className="title">{t.exportTitle}</h3><p className="muted">{t.exportHint}</p></div>
        <ExportButtons />
      </div>
      <AsyncBoundary state={stats} skeleton={<Loading height={200} />}>
        {(s) => (
          <>
            <div className="stats">
              <StatCard icon="users" tone="navy" label={t.totalUsers} value={fmtNum(s.users.total)} />
              <StatCard icon="building" tone="info" label={t.totalProperties} value={fmtNum(s.properties.total)} />
              <StatCard icon="clock" tone="warn" label={t.pendingTrx} value={fmtNum(s.transactions.pending || 0)} />
              <StatCard icon="check" tone="ok" label={t.approvedTrx} value={fmtNum(s.transactions.approved || 0)} />
              <StatCard icon="alert" tone="bad" label={t.rejectedTrx} value={fmtNum(s.transactions.rejected || 0)} />
              <StatCard icon="wallet" tone="ok" label={t.approvedValue} value={fmtEGP(s.approvedValue)} />
            </div>
            <div className="two-col">
              <div className="panel panel-pad">
                <h3 className="title">{t.trxByStatus}</h3>
                <DonutChart ariaLabel={t.trxByStatus} data={['pending', 'approved', 'rejected'].map((k) => ({ label: t[k], value: s.transactions[k] || 0, color: COLORS[k] }))} />
              </div>
              <div className="panel panel-pad">
                <h3 className="title">{t.monthlyActivity}</h3>
                <BarChart ariaLabel={t.monthlyActivity} series={[{ key: 'requests', label: t.requests, color: COLORS.gold }, { key: 'approved', label: t.approved, color: COLORS.navy }]}
                  data={s.monthly.map((m) => ({ label: monthLabel(m.month, lang), values: m }))} />
              </div>
            </div>
          </>
        )}
      </AsyncBoundary>
      <div className="quick">
        {[['/admin/reports', 'chart', 'reportsAnalytics'], ['/admin/payments', 'wallet', 'payments'], ['/admin/users', 'users', 'users'], ['/admin/activity', 'log', 'activityLogs']].map(([to, ic, k]) => (
          <Link key={to} to={to} className="quick-link"><Icon name={ic} size={20} /><b>{t[k]}</b></Link>
        ))}
      </div>
      <div className="panel">
        <div className="panel-head"><h3>{t.needsDecision}</h3><Link to="/admin/transactions">{t.viewAll}</Link></div>
        <AsyncBoundary state={pend} skeleton={<Loading rows={3} />} empty={(d) => d.length === 0} emptyProps={{ icon: 'check', title: t.allCaughtUp, text: t.noPendingTrx }}>
          {(d) => <DataTable rows={d.slice(0, 5)} columns={[
            { key: 'i', label: 'ID', render: (x) => <b>{trxNo(x.id)}</b> },
            { key: 'c', label: t.client, render: (x) => x.client_name },
            { key: 'p', label: t.property, render: (x) => x.property_title },
            { key: 'a', label: t.agreedPrice, render: (x) => <b>{fmtEGP(x.amount)}</b> },
            { key: 'r', label: '', className: 'actions', render: (x) => <Link className="btn btn-navy btn-sm" to={`/admin/transactions/${x.id}`}>{t.review}</Link> },
          ]} />}
        </AsyncBoundary>
      </div>
    </>
  );
}
