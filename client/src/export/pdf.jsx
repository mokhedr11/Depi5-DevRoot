import React from 'react';
import { Document, Page, View, Text, Svg, Path, Rect, Font, StyleSheet, pdf } from '@react-pdf/renderer';
import plex400 from '../assets/fonts/plex-400.ttf?url';
import plex700 from '../assets/fonts/plex-700.ttf?url';
import reem700 from '../assets/fonts/reem-700.ttf?url';
import { cellOf } from './reportData';
import { fmtDate } from '../utils/format';

Font.register({ family: 'Plex', fonts: [{ src: plex400, fontWeight: 400 }, { src: plex700, fontWeight: 700 }] });
Font.register({ family: 'Reem', src: reem700, fontWeight: 700 });
Font.registerHyphenationCallback((w) => [w]); // never split Arabic words

const C = { teal: '#0B4F4C', teal2: '#137C78', gold: '#D4A33A', goldSoft: '#F8EBC8', cream: '#F6F0E3', line: '#E5DAC4', ink: '#1D1B18', muted: '#5C574D', agate: '#B5412B' };

const S = StyleSheet.create({
  page: { fontFamily: 'Plex', fontSize: 9.5, color: C.ink, paddingTop: 24, paddingBottom: 46, paddingHorizontal: 28 },
  band: { backgroundColor: C.teal, borderBottomWidth: 3, borderBottomColor: C.gold, paddingVertical: 14, paddingHorizontal: 18, alignItems: 'center', marginBottom: 16, borderRadius: 4 },
  brand: { fontFamily: 'Reem', fontWeight: 700, fontSize: 22, color: C.cream },
  title: { fontFamily: 'Plex', fontWeight: 700, fontSize: 14, color: '#fff' },
  date: { fontSize: 8.5, color: '#CFE5E2', marginTop: 2 },
  h2: { fontFamily: 'Plex', fontWeight: 700, fontSize: 12.5, color: C.teal2, marginTop: 14, marginBottom: 6 },
  kpiWrap: { flexWrap: 'wrap', gap: 8 },
  kpi: { width: '23.6%', backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, borderTopWidth: 3, borderTopColor: C.gold, borderRadius: 6, paddingVertical: 8, paddingHorizontal: 9 },
  kpiL: { fontSize: 8, color: C.muted, marginBottom: 3 },
  kpiV: { fontFamily: 'Plex', fontWeight: 700, fontSize: 13, color: C.teal },
  th: { backgroundColor: C.teal, borderBottomWidth: 2, borderBottomColor: C.gold },
  thT: { color: '#fff', fontWeight: 700, fontSize: 8.8, paddingVertical: 6, paddingHorizontal: 6 },
  td: { fontSize: 9, paddingVertical: 5.5, paddingHorizontal: 6 },
  row: { borderBottomWidth: 1, borderBottomColor: C.line },
  foot: { position: 'absolute', bottom: 18, left: 28, right: 28, justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: C.line, paddingTop: 6, fontSize: 8, color: C.muted },
});

const Mark = () => (
  <Svg width="22" height="25" viewBox="0 0 101 116">
    <Path d="M29.5 58V33A21 21 0 0 1 71.5 33V58" fill="none" stroke="#E2B85C" strokeWidth={9} />
    <Path d="M39 58V36a11.5 11.5 0 0 1 23 0V58Z" fill="#B5412B" />
    <Rect x="14" y="55.5" width="73" height="9" rx="2" fill="#E2B85C" />
    <Rect x="46" y="55.5" width="9" height="52" rx="2" fill="#E2B85C" />
    <Rect x="55" y="82" width="13" height="9" rx="1.5" fill="#E2B85C" />
    <Rect x="55" y="96" width="9" height="9" rx="1.5" fill="#E2B85C" />
  </Svg>
);

function fmt(cell, col, ctx) {
  const { v, type } = cellOf(cell, col);
  const loc = ctx.lang === 'ar' ? 'ar-EG' : 'en-US';
  if (v === '' || v == null) return '';
  if (type === 'money') { const n = Number(v).toLocaleString(loc); return ctx.rtl ? `${n} ${ctx.t.egp}` : `${ctx.t.egp} ${n}`; } // react-pdf lays text out LTR, so Arabic puts the number first
  if (type === 'int') return Number(v).toLocaleString(loc);
  if (type === 'status') return ctx.t[v] || String(v);
  if (type === 'date') return fmtDate(v, ctx.lang);
  return String(v);
}

function Table({ tb, ctx }) {
  const rtl = ctx.rtl;
  const dir = rtl ? 'row-reverse' : 'row';
  const txt = (type) => ({ textAlign: type === 'text' || type === 'ltr' ? (rtl && type !== 'ltr' ? 'right' : 'left') : 'center' });
  return (
    <View>
      <Text style={[S.h2, { textAlign: rtl ? 'right' : 'left' }]}>{tb.title}</Text>
      <View style={[S.th, { flexDirection: dir }]} fixed>
        {tb.columns.map((c, i) => <Text key={i} style={[S.thT, { flex: c.w, textAlign: 'center' }]}>{c.header}</Text>)}
      </View>
      {tb.rows.map((row, ri) => (
        <View key={ri} wrap={false} style={[S.row, { flexDirection: dir, backgroundColor: ri % 2 ? C.cream : '#fff' }]}>
          {row.map((cell, i) => {
            const col = tb.columns[i]; const type = cellOf(cell, col).type;
            return <Text key={i} style={[S.td, { flex: col.w }, txt(type)]}>{fmt(cell, col, ctx)}</Text>;
          })}
        </View>
      ))}
      {tb.totals && (
        <View wrap={false} style={{ flexDirection: dir, backgroundColor: C.goldSoft, borderTopWidth: 2, borderTopColor: C.gold }}>
          {tb.totals.map((cell, i) => {
            const col = tb.columns[i];
            return <Text key={i} style={[S.td, { flex: col.w, fontWeight: 700 }, txt(typeof cell === 'number' ? 'int' : 'text')]}>{typeof cell === 'number' ? fmt(cell, col, ctx) : cell}</Text>;
          })}
        </View>
      )}
    </View>
  );
}

export function ReportDocument({ model, t }) {
  const ctx = { t, lang: model.lang, rtl: model.dir === 'rtl' };
  const loc = ctx.rtl ? 'ar-EG' : 'en-GB';
  const date = model.generatedAt.toLocaleDateString(loc, { day: 'numeric', month: 'long', year: 'numeric' });
  const num = (n) => Number(n).toLocaleString(ctx.rtl ? 'ar-EG' : 'en-US');
  return (
    <Document title={model.title} author="DARAK" creator="DARAK">
      {model.sheets.map((sheet, si) => (
        <Page key={sheet.id} size="A4" orientation={sheet.landscape ? 'landscape' : 'portrait'} style={S.page}>
          <View style={S.band} fixed={false}>
            <View style={{ flexDirection: ctx.rtl ? 'row-reverse' : 'row', alignItems: 'center', gap: 10 }}>
              <Mark /><Text style={S.brand}>{model.labels.brand}</Text>
            </View>
            <Text style={S.title}>{model.title}</Text>
            <Text style={S.date}>{model.labels.generatedAt}: {date}</Text>
          </View>
          {si === 0 && (
            <View style={[S.kpiWrap, { flexDirection: ctx.rtl ? 'row-reverse' : 'row' }]}>
              {model.kpis.map(([label, cell], i) => (
                <View key={i} style={S.kpi}>
                  <Text style={[S.kpiL, { textAlign: ctx.rtl ? 'right' : 'left' }]}>{label}</Text>
                  <Text style={[S.kpiV, { textAlign: ctx.rtl ? 'right' : 'left' }]}>{fmt(cell, { type: 'int' }, ctx)}</Text>
                </View>
              ))}
            </View>
          )}
          {sheet.tables.filter((tb, i) => !(si === 0 && i === 0)).map((tb, i) => <Table key={i} tb={tb} ctx={ctx} />)}
          <View style={[S.foot, { flexDirection: ctx.rtl ? 'row-reverse' : 'row' }]} fixed>
            <Text>{model.labels.brand} · {model.labels.tagline}</Text>
            <Text render={({ pageNumber, totalPages }) => `${model.labels.page} ${num(pageNumber)} ${model.labels.of} ${num(totalPages)}`} />
          </View>
        </Page>
      ))}
    </Document>
  );
}

export async function buildPdf(model, { t }) {
  return pdf(<ReportDocument model={model} t={t} />).toBlob();
}
