import writeExcelFile, { type CellObject, type Feature, type Sheet } from 'write-excel-file/universal';
import { GameyaType, PaymentMethod } from '../../financial/gameya.js';
import { TripStatus } from '../../operations/trip-logistics.js';
import { buildSharedScheduleSummary } from '../../domain/shared-domain.js';
import type { UiLanguage } from '../i18n.js';
import type { GameyaRecord, GroupWorkspace } from '../supervisor/types.js';

const PLAN_LABELS: Record<GameyaType, { ar: string; en: string }> = {
  [GameyaType.DEPOSIT_PLUS_MONTHLY]: { ar: 'مقدم + أقساط شهرية', en: 'Deposit + Monthly' },
  [GameyaType.DIRECT_INSTALLMENT]: { ar: 'تقسيط شهري مباشر', en: 'Monthly Installments' },
  [GameyaType.ROTATING_ROSCA]: { ar: 'جمعية دورية بالأدوار', en: 'Rotating ROSCA' },
  [GameyaType.DEPOSIT_PLUS_FINAL]: { ar: 'مقدم + الباقي قبل السفر', en: 'Deposit + Pre-Trip Balance' },
  [GameyaType.BIWEEKLY_INSTALLMENT]: { ar: 'تقسيط كل أسبوعين', en: 'Biweekly Installments' },
  [GameyaType.FULL_CASH]: { ar: 'سداد نقدي كامل', en: 'Full Cash' },
};

const METHOD_LABELS: Record<PaymentMethod, { ar: string; en: string }> = {
  [PaymentMethod.INSTAPAY]: { ar: 'إنستاباي', en: 'InstaPay' },
  [PaymentMethod.CASH]: { ar: 'نقدي', en: 'Cash' },
  [PaymentMethod.VODAFONE_CASH]: { ar: 'محفظة إلكترونية', en: 'Mobile Wallet' },
  [PaymentMethod.BANK_TRANSFER]: { ar: 'تحويل بنكي', en: 'Bank Transfer' },
  [PaymentMethod.CARD]: { ar: 'بطاقة بنكية', en: 'Card' },
};

const STAGE_LABELS: Record<TripStatus, { ar: string; en: string }> = {
  [TripStatus.DRAFT]: { ar: 'مسودة الإعداد', en: 'Draft' },
  [TripStatus.REGISTRATION_OPEN]: { ar: 'باب التسجيل مفتوح', en: 'Registration Open' },
  [TripStatus.PRE_DEPARTURE]: { ar: 'تجهيز ما قبل السفر', en: 'Pre-Departure' },
  [TripStatus.IN_TRANSIT]: { ar: 'في الطريق / الميقات', en: 'In Transit / Miqat' },
  [TripStatus.IN_MAKKAH]: { ar: 'في مكة المكرمة', en: 'In Makkah' },
  [TripStatus.IN_MADINAH]: { ar: 'في المدينة المنورة', en: 'In Madinah' },
  [TripStatus.RETURN_TRANSIT]: { ar: 'الاستعداد للعودة', en: 'Return Transit' },
  [TripStatus.COMPLETED]: { ar: 'رحلة مكتملة', en: 'Completed' },
};

const COLOR_EMERALD_DARK = '#064E3B';
const COLOR_EMERALD_HEAD = '#065F46';
const COLOR_EMERALD_SOFT = '#ECFDF5';
const COLOR_GOLD_TEXT = '#FDE68A';
const COLOR_GOLD_ACCENT = '#B45309';
const COLOR_BORDER = '#D1D5DB';
const COLOR_ZEBRA = '#F8FAFC';

function colLetter(colNumber: number): string {
  let letter = '';
  let n = colNumber;
  while (n > 0) {
    const rem = (n - 1) % 26;
    letter = String.fromCharCode(65 + rem) + letter;
    n = Math.floor((n - 1) / 26);
  }
  return letter;
}

function currencyFormat(isEn: boolean): string {
  return isEn ? '#,##0 "EGP"' : '#,##0 "ج.م"';
}

function parseIsoDate(iso?: string): Date | string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return iso || '';
  const dt = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(dt.getTime()) ? iso : dt;
}

type ExportValue = string | number | Date | { formula: string };
type ExportSheet = Omit<Sheet<Blob>, 'data'> & { data: (CellObject | null)[][] };

function addRow(sheet: ExportSheet, values: ExportValue[]): CellObject[] {
  const row: CellObject[] = values.map((value) =>
    value && typeof value === 'object' && 'formula' in value
      ? { type: 'Formula', value: value.formula }
      : { type: value instanceof Date ? Date : typeof value === 'number' ? Number : String, value }
  );
  sheet.data.push(row);
  return row;
}

function setupBrandedSheet(
  sheets: ExportSheet[], sheetName: string, title: string, subtitle: string,
  headers: string[], isEn: boolean
): ExportSheet {
  const sheet: ExportSheet = {
    sheet: sheetName.replace(/[*?:\\/[\]]/g, '').slice(0, 31) || 'Sheet',
    rightToLeft: !isEn, stickyRowsCount: 4, orientation: 'landscape',
    columns: headers.map(() => ({ width: 12 })),
    data: [],
  };
  sheets.push(sheet);
  const heading = (value: string, fontSize: number, textColor: string, height: number): (CellObject | null)[] => [
    { type: String, value, columnSpan: headers.length, fontSize, fontWeight: 'bold',
      textColor, backgroundColor: COLOR_EMERALD_DARK, align: isEn ? 'left' : 'right',
      alignVertical: 'center', height },
    ...headers.slice(1).map(() => null),
  ];
  sheet.data.push(heading(title, 13, '#FFFFFF', 28), heading(subtitle, 10, COLOR_GOLD_TEXT, 20), [{ height: 8 }]);
  sheet.data.push(headers.map((value) => ({
    type: String, value, height: 24, fontSize: 10.5, fontWeight: 'bold', textColor: '#FFFFFF',
    backgroundColor: COLOR_EMERALD_HEAD, align: 'center', alignVertical: 'center', wrap: true,
    borderStyle: 'thin', borderColor: '#047857', topBorderColor: COLOR_EMERALD_HEAD,
    bottomBorderStyle: 'medium', bottomBorderColor: COLOR_GOLD_ACCENT,
  })));
  return sheet;
}

function styleDataRow(row: CellObject[], indexZeroBased: number): void {
  for (const cell of row) Object.assign(cell, {
    fontSize: 10, height: 21, backgroundColor: indexZeroBased % 2 === 1 ? COLOR_ZEBRA : '#FFFFFF',
    alignVertical: 'center', wrap: true, borderStyle: 'thin', borderColor: COLOR_BORDER,
  });
}

function styleStatusCell(cell: CellObject, tone: 'success' | 'warning' | 'danger'): void {
  const palette = {
    success: { bg: '#DCFCE7', fg: '#166534' },
    warning: { bg: '#FEF3C7', fg: '#92400E' },
    danger: { bg: '#FEE2E2', fg: '#991B1B' },
  }[tone];
  Object.assign(cell, { backgroundColor: palette.bg, textColor: palette.fg, fontWeight: 'bold', align: 'center' });
}

function styleTotalRow(row: CellObject[]): void {
  for (const cell of row) Object.assign(cell, {
    height: 24, fontSize: 10.5, fontWeight: 'bold', textColor: COLOR_EMERALD_DARK,
    backgroundColor: COLOR_EMERALD_SOFT, topBorderStyle: 'thin', topBorderColor: COLOR_EMERALD_HEAD,
    bottomBorderStyle: 'double', bottomBorderColor: COLOR_EMERALD_DARK,
  });
}

function applyAutoColumnWidths(sheet: ExportSheet, minWidth = 12, maxWidth = 38): void {
  sheet.columns = sheet.columns!.map((_, column) => {
    let widest = minWidth;
    for (const row of sheet.data.slice(3)) {
      const cell = row[column];
      const text = cell?.type === 'Formula' ? '123,456 ج.م' : cell?.value instanceof Date ? '2026-12-31' : String(cell?.value ?? '');
      widest = Math.max(widest, text.length + 5);
    }
    return { width: Math.min(maxWidth, widest) };
  });
}

/** Keep filters, A4 fit-to-width printing and formula recalculation in the smaller writer. */
const workbookFeatures: Feature<Blob> = {
  files: { transform: {
    '[Content_Types].xml': { insert: () => '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' },
    '_rels/.rels': { insert: () => '<Relationship Id="rId-abshirou-core" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' },
    'xl/worksheets/sheet{id}.xml': {
      transform: (xml, options) => xml.replace('</sheetData>', `</sheetData><autoFilter ref="A4:${colLetter(options.columns!.length)}4"/>`),
      transformElementAttributes: (tag, attributes) => tag === 'pageSetup'
        ? { ...attributes, paperSize: 9, fitToWidth: 1, fitToHeight: 0 } : attributes,
      insert: () => '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>',
    },
    'xl/workbook.xml': { transformElementAttributes: (tag, attributes) => tag === 'calcPr'
      ? { ...attributes, fullCalcOnLoad: 1, calcMode: 'auto' } : attributes },
  }, write: { files: () => ({
    'docProps/core.xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">'
      + '<dc:creator>Abshirou Umrah Platform — Sheikh Mostafa Flefel</dc:creator>'
      + `<dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString()}</dcterms:created></cp:coreProperties>`,
  }) } },
};

async function serializeWorkbook(sheets: ExportSheet[]): Promise<Uint8Array> {
  const blob = await writeExcelFile(sheets, { fontFamily: 'Cairo', fontSize: 10, features: [workbookFeatures] }).toBlob();
  return new Uint8Array(await blob.arrayBuffer());
}

function computeMemberOverdueCount(m: GameyaRecord, departureDateStr: string): number {
  return buildSharedScheduleSummary(m, 'Umrah Plan', departureDateStr).summary.overdueCount;
}

function appendInstallmentWorksheets(wb: ExportSheet[], group: GroupWorkspace, isEn: boolean): void {
  const s = group.settings;
  const brandLine = isEn
    ? `Abshirou • Granada Tourism (License #1094) • ${s.supervisorName} • Exported ${new Date().toISOString().slice(0, 10)}`
    : `أبشروا • شركة غرناطة للسياحة (ترخيص ١٠٩٤) • ${s.supervisorName} • تاريخ التصدير: ${new Date().toISOString().slice(0, 10)}`;

  // Installments Summary Sheet
  const instSheetName = isEn ? 'Installments' : 'خطط الأقساط';
  const instHeaders = isEn
    ? ['#', 'Subscriber', 'Phone', 'Payment Plan', 'Start Date', 'Total Target', 'Total Paid', 'Remaining', 'Progress %', 'Payments', 'Status']
    : ['#', 'المشترك', 'رقم الواتساب', 'نظام السداد', 'تاريخ البدء', 'الإجمالي', 'المسدد', 'المتبقي', 'نسبة السداد', 'الدفعات', 'الحالة'];

  const wsInst = setupBrandedSheet(
    wb,
    instSheetName,
    isEn ? `${s.tripTitle} (${s.tripCode}) — Installments Report` : `${s.tripTitle} (${s.tripCode}) — كشف الأقساط والجمعية`,
    brandLine,
    instHeaders,
    isEn
  );

  const curFmt = currencyFormat(isEn);
  group.gameya.forEach((m, idx) => {
    const rIdx = idx + 5;
    const overdue = computeMemberOverdueCount(m, s.startDate);
    const rem = Math.max(0, m.totalTarget - m.totalPaid);
    const statusLabel =
      rem === 0
        ? isEn
          ? 'Paid in Full'
          : 'مكتمل السداد'
        : overdue > 0
          ? isEn
            ? `Overdue (${overdue})`
            : `متأخر (${overdue})`
          : isEn
            ? 'Active'
            : 'قيد السداد';

    const row = addRow(wsInst, [
      idx + 1,
      m.name,
      m.phone || '-',
      PLAN_LABELS[m.planType][isEn ? 'en' : 'ar'],
      parseIsoDate(m.startDateIso),
      m.totalTarget,
      m.totalPaid,
      { formula: `MAX(0,F${rIdx}-G${rIdx})` },
      { formula: `IF(F${rIdx}>0,G${rIdx}/F${rIdx},0)` },
      m.payments.length,
      statusLabel,
    ]);
    styleDataRow(row, idx);
    row[2].format = '@';
    row[4].format = 'yyyy-mm-dd';
    row[5].format = curFmt;
    row[6].format = curFmt;
    row[7].format = curFmt;
    row[8].format = '0.0%';
    row[9].align = 'center';
    styleStatusCell(row[10], rem === 0 ? 'success' : overdue > 0 ? 'danger' : 'warning');
  });

  if (group.gameya.length > 0) {
    const lastRow = 4 + group.gameya.length;
    const totRow = addRow(wsInst, [
      '',
      isEn ? 'Totals' : 'الإجمالي الكلي',
      '',
      '',
      '',
      { formula: `SUM(F5:F${lastRow})` },
      { formula: `SUM(G5:G${lastRow})` },
      { formula: `SUM(H5:H${lastRow})` },
      { formula: `IF(F${lastRow + 1}>0,G${lastRow + 1}/F${lastRow + 1},0)` },
      { formula: `SUM(J5:J${lastRow})` },
      '',
    ]);
    styleTotalRow(totRow);
    totRow[5].format = curFmt;
    totRow[6].format = curFmt;
    totRow[7].format = curFmt;
    totRow[8].format = '0.0%';
  }
  applyAutoColumnWidths(wsInst);

  // Payment Transactions Ledger Sheet
  const paySheetName = isEn ? 'Payment Ledger' : 'سجل المدفوعات';
  const payHeaders = isEn
    ? ['#', 'Payment ID', 'Subscriber', 'Phone', 'Payment Date', 'Method', 'Reference', 'Amount Paid']
    : ['#', 'رقم العملية', 'المشترك', 'الهاتف', 'تاريخ السداد', 'الوسيلة', 'المرجع', 'المبلغ المدفوع'];
  const wsPay = setupBrandedSheet(
    wb,
    paySheetName,
    isEn ? `${s.tripTitle} — Verified Payment Ledger` : `${s.tripTitle} — سجل الإيصالات والمدفوعات`,
    brandLine,
    payHeaders,
    isEn
  );

  let paySeq = 0;
  group.gameya.forEach((m) => {
    m.payments.forEach((p) => {
      paySeq++;
      const row = addRow(wsPay, [
        paySeq,
        p.id,
        m.name,
        m.phone || '-',
        parseIsoDate(p.dateIso),
        METHOD_LABELS[p.method][isEn ? 'en' : 'ar'],
        p.ref || '-',
        p.amount,
      ]);
      styleDataRow(row, paySeq - 1);
      row[1].format = '@';
      row[3].format = '@';
      row[4].format = 'yyyy-mm-dd';
      row[6].format = '@';
      row[7].format = curFmt;
    });
  });

  if (paySeq > 0) {
    const lastPayRow = 4 + paySeq;
    const totPay = addRow(wsPay, [
      '',
      isEn ? 'Total Recorded Payments' : 'إجمالي المدفوعات المسجلة',
      '',
      '',
      '',
      '',
      '',
      { formula: `SUM(H5:H${lastPayRow})` },
    ]);
    styleTotalRow(totPay);
    totPay[7].format = curFmt;
  }
  applyAutoColumnWidths(wsPay);
}

/**
 * Builds a complete multi-sheet, styled RTL/LTR `.xlsx` workbook for the active Umrah group:
 * Summary, Pilgrims & Rooming, Installments, Payment Ledger, and Luggage/Medical.
 */
export async function buildGroupExcelBuffer(
  group: GroupWorkspace,
  lang: UiLanguage = 'ar'
): Promise<Uint8Array> {
  const isEn = lang === 'en';
  const wb: ExportSheet[] = [];

  const s = group.settings;
  const brandLine = isEn
    ? `Abshirou • Granada Tourism (License #1094) • ${s.supervisorName} (${s.supervisorPhone})`
    : `أبشروا • شركة غرناطة للسياحة (ترخيص ١٠٩٤) • ${s.supervisorName} (${s.supervisorPhone})`;

  // Sheet 1: Executive Summary
  const wsSummary = setupBrandedSheet(
    wb,
    isEn ? 'Summary' : 'الملخص التنفيذي',
    isEn ? `${s.tripTitle} (${s.tripCode}) — Executive Summary` : `${s.tripTitle} (${s.tripCode}) — الملخص التنفيذي للفوج`,
    brandLine,
    isEn ? ['Metric', 'Value', 'Details'] : ['المؤشر', 'القيمة', 'التفاصيل'],
    isEn
  );
  const instSheet = isEn ? 'Installments' : 'خطط الأقساط';
  const instLastRow = Math.max(5, 4 + group.gameya.length);
  const summaryRows: Array<[string, string | number | { formula: string }, string, string?]> = [
    [isEn ? 'Group Title' : 'اسم الفوج', s.tripTitle, s.tripCode],
    [isEn ? 'Current Stage' : 'مرحلة الرحلة', STAGE_LABELS[s.status][isEn ? 'en' : 'ar'], `${s.startDate} → ${s.endDate}`],
    [isEn ? 'Makkah Hotel' : 'فندق مكة', isEn ? s.hotelNameEn : s.hotelNameAr, s.hotelAddressAr],
    [isEn ? 'Supervisor' : 'المشرف المسؤول', s.supervisorName, s.supervisorPhone],
    [isEn ? 'Registered Pilgrims' : 'إجمالي المعتمرين', group.pilgrims.length, isEn ? 'Active manifest count' : 'إجمالي المسجلين بالكشف'],
    [isEn ? 'Boarded Bus' : 'صعدوا الحافلة', group.pilgrims.filter((p) => p.boarded).length, s.busNumber],
    [isEn ? 'Installment Subscribers' : 'مشتركو الأقساط', group.gameya.length, isEn ? 'Across 6 plan types' : 'في خطط السداد والجمعية'],
    [
      isEn ? 'Total Packages Value' : 'إجمالي قيمة الباقات',
      group.gameya.length > 0 ? { formula: `SUM('${instSheet}'!F5:'${instSheet}'!F${instLastRow})` } : 0,
      isEn ? 'EGP' : 'جنيه مصري',
      currencyFormat(isEn),
    ],
    [
      isEn ? 'Total Collected' : 'إجمالي المحصّل',
      group.gameya.length > 0 ? { formula: `SUM('${instSheet}'!G5:'${instSheet}'!G${instLastRow})` } : 0,
      isEn ? 'Recorded receipts' : 'إجمالي الدفعات المحصلة',
      currencyFormat(isEn),
    ],
    [
      isEn ? 'Remaining Balance' : 'المتبقي للتحصيل',
      group.gameya.length > 0 ? { formula: `SUM('${instSheet}'!H5:'${instSheet}'!H${instLastRow})` } : 0,
      isEn ? 'Pending installments' : 'الرصيد المتبقي',
      currencyFormat(isEn),
    ],
  ];
  summaryRows.forEach((item, idx) => {
    const r = addRow(wsSummary, [item[0], item[1], item[2]]);
    styleDataRow(r, idx);
    Object.assign(r[0], { fontSize: 10.5, fontWeight: 'bold', textColor: COLOR_EMERALD_DARK });
    if (item[3]) r[1].format = item[3];
    if (idx === 3) r[2].format = '@';
  });
  applyAutoColumnWidths(wsSummary, 18, 44);

  // Sheet 2: Pilgrims & Rooming Manifest
  const wsPilgrims = setupBrandedSheet(
    wb,
    isEn ? 'Pilgrims Manifest' : 'كشف المعتمرين والتسكين',
    isEn ? `${s.tripTitle} — Pilgrims & Rooming Manifest` : `${s.tripTitle} — كشف المعتمرين والتسكين والحافلة`,
    brandLine,
    isEn
      ? ['#', 'Full Name', 'Gender', 'Passport No.', 'WhatsApp / Phone', 'Room', 'Bus Status', 'Nusuk Permit']
      : ['#', 'الاسم الكامل', 'النوع', 'رقم الجواز', 'رقم الواتساب', 'الغرفة', 'حالة الباص', 'تصريح نُسك'],
    isEn
  );
  group.pilgrims.forEach((p, idx) => {
    const row = addRow(wsPilgrims, [
      idx + 1,
      p.fullName,
      p.gender === 'MALE' ? (isEn ? 'Male' : 'رجل') : isEn ? 'Female' : 'امرأة',
      p.passportNumber,
      p.phone || '-',
      p.roomNumber || (isEn ? 'Unassigned' : 'غير مسكن'),
      p.boarded ? (isEn ? 'Boarded' : 'صعد الباص') : isEn ? 'Pending' : 'لم يصعد',
      p.nusukReady ? (isEn ? 'Ready' : 'جاهز') : isEn ? 'Pending' : 'معلق',
    ]);
    styleDataRow(row, idx);
    row[3].format = '@';
    row[4].format = '@';
    styleStatusCell(row[6], p.boarded ? 'success' : 'warning');
    styleStatusCell(row[7], p.nusukReady ? 'success' : 'warning');
  });
  applyAutoColumnWidths(wsPilgrims);

  // Sheets 3 & 4: Installments + Payment Ledger
  appendInstallmentWorksheets(wb, group, isEn);

  // Sheet 5: Luggage & Medical Care
  const wsOps = setupBrandedSheet(
    wb,
    isEn ? 'Luggage & Medical' : 'الأمتعة والرعاية الطبية',
    isEn ? `${s.tripTitle} — Luggage Tags & Medical Cases` : `${s.tripTitle} — متابعة الأمتعة والحالات الصحية`,
    brandLine,
    isEn
      ? ['Category', 'Pilgrim Name', 'Room', 'Code / Companion', 'Detail / Bag Type', 'Status / Needs']
      : ['القسم', 'اسم المعتمر', 'الغرفة', 'الكود / المرافق', 'التفاصيل / النوع', 'الحالة / الاحتياج'],
    isEn
  );
  let opIdx = 0;
  group.luggage.forEach((b) => {
    const row = addRow(wsOps, [
      isEn ? 'Luggage' : 'أمتعة',
      b.pilgrimName,
      b.roomNumber,
      b.tagCode,
      b.bagType,
      b.status,
    ]);
    styleDataRow(row, opIdx++);
    row[3].format = '@';
  });
  group.medical.forEach((med) => {
    const needs = [
      med.requiresWheelchair ? (isEn ? 'Wheelchair' : 'كرسي متحرك') : '',
      med.requiresElectricCart ? (isEn ? 'Electric Cart' : 'عربة غولف') : '',
      med.requiresInsulinRefrigeration ? (isEn ? 'Insulin Fridge' : 'ثلاجة إنسولين') : '',
    ]
      .filter(Boolean)
      .join(' • ');
    const row = addRow(wsOps, [
      isEn ? 'Medical Care' : 'رعاية صحية',
      med.pilgrimName,
      med.roomNumber,
      `${med.emergencyContactName} (${med.emergencyContactPhone})`,
      med.notes,
      needs || (isEn ? 'Standard monitoring' : 'متابعة عامة'),
    ]);
    styleDataRow(row, opIdx++);
  });
  applyAutoColumnWidths(wsOps);

  return serializeWorkbook(wb);
}

/**
 * Builds a dedicated formatted multi-sheet Excel `.xlsx` workbook focused on
 * Installment Plans & Payment Receipts.
 */
export async function buildInstallmentsExcelBuffer(
  group: GroupWorkspace,
  lang: UiLanguage = 'ar'
): Promise<Uint8Array> {
  const isEn = lang === 'en';
  const wb: ExportSheet[] = [];
  appendInstallmentWorksheets(wb, group, isEn);
  return serializeWorkbook(wb);
}

function triggerExcelBrowserDownload(bytes: Uint8Array, filename: string): void {
  const blob = new Blob([bytes.buffer as ArrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function downloadGroupExcel(group: GroupWorkspace, lang: UiLanguage = 'ar'): Promise<string> {
  const code = group.settings.tripCode.replace(/[^\w\-]/g, '') || 'group';
  const filename = `abshirou_group_${code}_${new Date().toISOString().slice(0, 10)}.xlsx`;
  const bytes = await buildGroupExcelBuffer(group, lang);
  triggerExcelBrowserDownload(bytes, filename);
  return filename;
}

export async function downloadInstallmentsExcel(group: GroupWorkspace, lang: UiLanguage = 'ar'): Promise<string> {
  const code = group.settings.tripCode.replace(/[^\w\-]/g, '') || 'group';
  const filename = `abshirou_installments_${code}_${new Date().toISOString().slice(0, 10)}.xlsx`;
  const bytes = await buildInstallmentsExcelBuffer(group, lang);
  triggerExcelBrowserDownload(bytes, filename);
  return filename;
}
