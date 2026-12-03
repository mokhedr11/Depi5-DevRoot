import { cellOf } from './reportData';

const TEAL = 'FF0B4F4C', GOLD = 'FFD4A33A', CREAM = 'FFF6F0E3', GOLD_SOFT = 'FFF8EBC8', LINE = 'FFE5DAC4', INK = 'FF1D1B18';
const thin = { style: 'thin', color: { argb: LINE } };
const box = { top: thin, left: thin, bottom: thin, right: thin };

function statusLabel(v, t) { return t[v] || v; }

/** Builds a formatted multi-sheet .xlsx from the report model and returns a Blob. */
export async function buildExcel(model, { t, lang }) {
  const ExcelJS = (await import('exceljs')).default;
  const wb = new ExcelJS.Workbook();
  wb.creator = 'DARAK'; wb.created = model.generatedAt;
  const rtl = model.dir === 'rtl';
  const money = rtl ? '#,##0 "ج.م"' : '"EGP" #,##0';
  const align = (h) => ({ horizontal: h, vertical: 'middle', wrapText: true, readingOrder: rtl ? 'rtl' : 'ltr' });
  const font = (o = {}) => ({ name: 'Arial', size: 11, color: { argb: INK }, ...o });

  for (const sheet of model.sheets) {
    const ws = wb.addWorksheet(sheet.name.slice(0, 31), {
      views: [{ rightToLeft: rtl, showGridLines: false }],
      pageSetup: { orientation: sheet.landscape ? 'landscape' : 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0, paperSize: 9 },
    });
    const ncol = Math.max(...sheet.tables.map((x) => x.columns.length));
    const widths = Array(ncol).fill(14);
    sheet.tables.forEach((tb) => tb.columns.forEach((c, i) => { widths[i] = Math.max(widths[i], Math.round(c.w * 9) + 6); }));
    ws.columns = widths.map((w) => ({ width: w }));

    // banner
    ws.mergeCells(1, 1, 1, ncol);
    const b = ws.getCell(1, 1);
    b.value = `${model.labels.brand}  |  ${model.title}`;
    b.font = font({ name: 'Arial', size: 16, bold: true, color: { argb: 'FFF6F0E3' } });
    b.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: TEAL } };
    b.alignment = align(rtl ? 'right' : 'left'); ws.getRow(1).height = 34;
    ws.mergeCells(2, 1, 2, ncol);
    const d = ws.getCell(2, 1);
    d.value = `${model.labels.generatedAt}: ${model.generatedAt.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`;
    d.font = font({ size: 10, color: { argb: 'FF5C574D' } });
    d.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GOLD_SOFT } };
    d.border = { bottom: { style: 'medium', color: { argb: GOLD } } };
    d.alignment = align(rtl ? 'right' : 'left'); ws.getRow(2).height = 20;

    let r = 4;
    sheet.tables.forEach((tb, ti) => {
      // table title
      ws.mergeCells(r, 1, r, ncol);
      const tc = ws.getCell(r, 1);
      tc.value = tb.title; tc.font = font({ size: 13, bold: true, color: { argb: 'FF137C78' } }); tc.alignment = align(rtl ? 'right' : 'left');
      ws.getRow(r).height = 24; r += 1;
      const headerRow = r;
      // header
      tb.columns.forEach((c, i) => {
        const cell = ws.getCell(r, i + 1);
        cell.value = c.header; cell.font = font({ bold: true, color: { argb: 'FFFFFFFF' } });
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: TEAL } };
        cell.border = { ...box, bottom: { style: 'medium', color: { argb: GOLD } } };
        cell.alignment = align('center');
      });
      ws.getRow(r).height = 26; r += 1;
      const first = r;
      // body
      tb.rows.forEach((row, ri) => {
        row.forEach((raw, i) => {
          const col = tb.columns[i];
          const { v, type } = cellOf(raw, col);
          const cell = ws.getCell(r, i + 1);
          if (type === 'money') { cell.value = Number(v); cell.numFmt = money; cell.alignment = align('center'); }
          else if (type === 'int') { cell.value = Number(v); cell.numFmt = '#,##0'; cell.alignment = align('center'); }
          else if (type === 'status') { cell.value = statusLabel(v, t); cell.alignment = align('center'); }
          else if (type === 'date') {
            const x = new Date(String(v).includes('T') ? v : String(v).replace(' ', 'T') + 'Z');
            cell.value = isNaN(x) ? '' : x; cell.numFmt = 'dd/mm/yyyy'; cell.alignment = align('center');
          } else if (type === 'ltr') { cell.value = String(v ?? ''); cell.alignment = align('left'); }
          else { cell.value = v ?? ''; cell.alignment = align(rtl ? 'right' : 'left'); }
          cell.font = font(); cell.border = box;
          if (ri % 2 === 1) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: CREAM } };
        });
        ws.getRow(r).height = 22; r += 1;
      });
      // totals
      if (tb.totals) {
        tb.totals.forEach((raw, i) => {
          const col = tb.columns[i]; const cell = ws.getCell(r, i + 1);
          cell.value = raw === '' ? '' : raw;
          if (typeof raw === 'number') { cell.numFmt = col.type === 'money' ? money : '#,##0'; cell.alignment = align('center'); }
          else cell.alignment = align(rtl ? 'right' : 'left');
          cell.font = font({ bold: true }); cell.border = { ...box, top: { style: 'medium', color: { argb: GOLD } } };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GOLD_SOFT } };
        });
        ws.getRow(r).height = 24; r += 1;
      }
      if (sheet.tables.length === 1 && tb.rows.length) {
        ws.views = [{ rightToLeft: rtl, showGridLines: false, state: 'frozen', ySplit: headerRow }];
        ws.autoFilter = { from: { row: headerRow, column: 1 }, to: { row: first + tb.rows.length - 1, column: tb.columns.length } };
      }
      r += 2;
    });
  }
  const buf = await wb.xlsx.writeBuffer();
  return new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
