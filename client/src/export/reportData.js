import { dashboardApi, reportApi, transactionApi } from '../services';
import { trxNo } from '../utils/format';

/** Fetch everything the admin report needs (same endpoints the dashboard pages use). */
export async function fetchReportData() {
  const [stats, props, clients, pays, trx] = await Promise.all([
    dashboardApi.admin(), reportApi.properties(), reportApi.clients(), reportApi.payments(), transactionApi.list(),
  ]);
  return { stats, props, clients, pays, trx };
}

const money = (v) => ({ v: Number(v || 0), type: 'money' });
const int = (v) => ({ v: Number(v || 0), type: 'int' });

/**
 * One neutral model that both the Excel and the PDF writers render, so the two files always match.
 * Cell types: text | int | money | status | date | ltr.  A cell can also be { v, type }.
 */
export function buildReport(raw, { t, lang }) {
  const { stats: s, props: p, clients: c, pays, trx } = raw;
  const sumRows = [
    [t.totalUsers, int(s.users.total)],
    [t.totalProps, int(s.properties.total)],
    [t.propValue, money((p.byType || []).reduce((a, x) => a + (x.total_value || 0), 0))],
    [t.pendingTrx, int(s.transactions.pending)],
    [t.approvedTrx, int(s.transactions.approved)],
    [t.rejectedTrx, int(s.transactions.rejected)],
    [t.approvedValue, money(s.approvedValue)],
  ];
  const sum = (rows, i) => rows.reduce((a, r) => a + Number(r[i] || 0), 0);
  const byStatusRows = p.byStatus.map((x) => [x.status, x.count]);
  const byTypeRows = p.byType.map((x) => [t['t_' + x.type] || x.type, x.count, x.total_value]);
  const payRows = pays.byMonth.map((m) => [m.month, m.count, m.total]);
  const trxRows = trx.map((x) => [trxNo(x.id), x.client_name, x.property_title, x.agent_name, x.amount, x.status, x.created_at]);
  const cliRows = c.map((x) => [x.full_name, x.email, x.phone, x.request_count, x.approved_count]);

  return {
    lang, dir: lang === 'ar' ? 'rtl' : 'ltr', title: t.reportDoc, generatedAt: new Date(),
    labels: { generatedAt: t.generatedAt, page: t.pageWord, of: t.ofWord, brand: t.brand, tagline: t.tagline, total: t.total },
    kpis: sumRows,
    sheets: [
      { id: 'summary', name: t.sheetSummary, tables: [
        { title: t.summary, columns: [{ header: t.metric, type: 'text', w: 3 }, { header: t.value, type: 'mixed', w: 2 }], rows: sumRows },
        { title: t.byStatus, columns: [{ header: t.status, type: 'status', w: 3 }, { header: t.count, type: 'int', w: 2 }], rows: byStatusRows, totals: [t.total, sum(byStatusRows, 1)] },
        { title: t.byType, columns: [{ header: t.type, type: 'text', w: 3 }, { header: t.count, type: 'int', w: 2 }, { header: t.propValue, type: 'money', w: 3 }], rows: byTypeRows, totals: [t.total, sum(byTypeRows, 1), sum(byTypeRows, 2)] },
      ] },
      { id: 'trx', name: t.sheetTrx, landscape: true, tables: [
        { title: t.trxList, columns: [
          { header: t.trxNum, type: 'text', w: 1.2 }, { header: t.client, type: 'text', w: 2 }, { header: t.property, type: 'text', w: 3 }, { header: t.agent, type: 'text', w: 2 },
          { header: t.agreedPrice, type: 'money', w: 2 }, { header: t.status, type: 'status', w: 1.4 }, { header: t.received, type: 'date', w: 1.6 }],
        rows: trxRows, totals: trxRows.length ? [t.total, '', '', '', sum(trxRows, 4), '', ''] : null },
      ] },
      { id: 'pays', name: t.sheetPays, tables: [
        { title: t.paymentsReport, columns: [{ header: t.month, type: 'text', w: 3 }, { header: t.count, type: 'int', w: 2 }, { header: t.total, type: 'money', w: 3 }],
          rows: payRows, totals: payRows.length ? [t.total, sum(payRows, 1), sum(payRows, 2)] : null },
      ] },
      { id: 'clients', name: t.sheetClients, tables: [
        { title: t.clientsReport, columns: [{ header: t.client, type: 'text', w: 3 }, { header: t.email, type: 'ltr', w: 3.4 }, { header: t.phone, type: 'ltr', w: 2 }, { header: t.requestCount, type: 'int', w: 1.4 }, { header: t.approvedCount, type: 'int', w: 1.4 }],
          rows: cliRows, totals: cliRows.length ? [t.total, '', '', sum(cliRows, 3), sum(cliRows, 4)] : null },
      ] },
    ],
  };
}

export const cellOf = (cell, col) => (cell && typeof cell === 'object' && 'type' in cell ? cell : { v: cell, type: col.type });
