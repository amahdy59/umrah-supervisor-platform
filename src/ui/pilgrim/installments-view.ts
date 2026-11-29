import { GameyaType, InstallmentStatus } from '../../financial/gameya.js';
import { buildSharedScheduleSummary, PLAN_LABELS_AR, PLAN_LABELS_EN } from '../../domain/shared-domain.js';
import { buildWhatsAppUrl, copyToClipboard, escapeHtml, openDialogById } from '../shared.js';
import { getCurrentLanguage } from '../i18n.js';

import { parseInstallmentSnapshot, type PilgrimInstallmentSummary } from '../../domain/installment-snapshot.js';
export type { PilgrimInstallmentSummary } from '../../domain/installment-snapshot.js';

const STORAGE_PAY_KEY = 'umrah_pilgrim_installment_v1';

const DEFAULT_SUMMARY: PilgrimInstallmentSummary = {
  memberName: 'أحمد محمود الشريف',
  tripTitle: 'فوج عمرة شعبان المبارك',
  planType: GameyaType.DEPOSIT_PLUS_MONTHLY,
  totalTarget: 42000,
  downPayment: 12000,
  totalPaid: 27000,
  installmentCount: 6,
  startDateIso: '2026-01-15',
  supervisorName: 'الشيخ مصطفى فليفل (أبو رضوى)',
  supervisorPhone: '+201040414659',
};

let hasSavedPlan = false;
let savedOnDevice = false;
let personalPlan: PilgrimInstallmentSummary = { ...DEFAULT_SUMMARY };

export interface InstallmentLinkInspection {
  /** Candidate parsed from URL params if payPlan + payTarget are valid, else null. */
  candidate: PilgrimInstallmentSummary | null;
  /** True when localStorage already has a custom saved plan differing from candidate. */
  wouldOverwriteSavedPlan: boolean;
}

export function inspectPersonalInstallmentsFromStorageAndParams(params: URLSearchParams): InstallmentLinkInspection {
  let existingSaved: PilgrimInstallmentSummary | null = null;
  personalPlan = { ...DEFAULT_SUMMARY };
  hasSavedPlan = false;
  savedOnDevice = false;
  try {
    const raw = localStorage.getItem(STORAGE_PAY_KEY);
    existingSaved = raw ? parseInstallmentSnapshot(JSON.parse(raw)) : null;
    if (existingSaved) {
      personalPlan = { ...existingSaved };
      hasSavedPlan = true;
      savedOnDevice = true;
    }
  } catch { /* Unavailable storage leaves a clearly labelled example. */ }

  const plan = params.get('payPlan') as GameyaType | null;
  const target = Number(params.get('payTarget'));
  const paid = Number(params.get('payPaid'));
  const down = Number(params.get('payDown'));
  const count = Number(params.get('payCount'));
  const startParam = params.get('payStart');
  const name = params.get('name');
  const trip = params.get('trip');
  const supName = params.get('supName');
  const supPhone = params.get('supPhone');

  if (!plan || !Object.values(GameyaType).includes(plan) || !Number.isFinite(target) || target <= 0) {
    return { candidate: null, wouldOverwriteSavedPlan: false };
  }

  const candidate = parseInstallmentSnapshot({
    memberName: name?.trim() || personalPlan.memberName,
    tripTitle: trip?.trim() || personalPlan.tripTitle,
    planType: plan,
    totalTarget: target,
    downPayment: down,
    totalPaid: paid,
    installmentCount: params.has('payCount') ? count : 6,
    startDateIso: startParam || existingSaved?.startDateIso || new Date().toISOString().slice(0, 10),
    ...(params.has('payDeparture') ? { departureDateIso: params.get('payDeparture') } : {}),
    ...(params.has('payTurn') ? { turnMonth: Number(params.get('payTurn')) } : {}),
    supervisorName: supName?.trim() || personalPlan.supervisorName,
    supervisorPhone: supPhone?.trim() || personalPlan.supervisorPhone,
  });
  if (!candidate) return { candidate: null, wouldOverwriteSavedPlan: false };
  const hasSavedCustomPlan = existingSaved !== null;
  const differsFromSaved = existingSaved !== null && JSON.stringify(existingSaved) !== JSON.stringify(candidate);

  if (!hasSavedCustomPlan || !differsFromSaved) {
    setPersonalInstallmentData(candidate);
    return { candidate, wouldOverwriteSavedPlan: false };
  }

  return { candidate, wouldOverwriteSavedPlan: true };
}

/**
 * Legacy-compatible loader: applies silently only if no custom saved plan would be overwritten.
 */
export function loadPersonalInstallmentsFromStorageAndParams(params: URLSearchParams): void {
  inspectPersonalInstallmentsFromStorageAndParams(params);
}

export function setPersonalInstallmentData(data: Partial<PilgrimInstallmentSummary>): void {
  const validated = parseInstallmentSnapshot({ ...personalPlan, ...data, departureDateIso: data.departureDateIso, turnMonth: data.turnMonth });
  if (!validated) return;
  personalPlan = validated;
  hasSavedPlan = true;
  savedOnDevice = false;
  try {
    localStorage.setItem(STORAGE_PAY_KEY, JSON.stringify(personalPlan));
    savedOnDevice = true;
  } catch { /* The modal explains that this copy is temporary. */ }
}

export function openMyInstallmentsModal(): void {
  const isEn = getCurrentLanguage() === 'en';
  const body = document.getElementById('my-installments-body');
  if (!body) return;

  const { items, summary } = buildSharedScheduleSummary({
    id: 'self', name: personalPlan.memberName, phone: '', planType: personalPlan.planType,
    totalTarget: personalPlan.totalTarget, downPayment: personalPlan.downPayment,
    totalPaid: personalPlan.totalPaid, installmentCount: personalPlan.installmentCount,
    startDateIso: personalPlan.startDateIso, turnMonth: personalPlan.turnMonth || 1, payments: [],
  }, personalPlan.tripTitle, personalPlan.departureDateIso);
  const pct = Math.min(
    100,
    Math.round((summary.totalPaid.toDecimal() / Math.max(1, summary.totalTarget.toDecimal())) * 100)
  );
  const locale = isEn ? 'en-US' : 'ar-EG';
  const curSuffix = isEn ? ' EGP' : ' ج.م';
  const planLabel = (isEn ? PLAN_LABELS_EN : PLAN_LABELS_AR)[personalPlan.planType];
  const remainingDec = summary.totalRemaining.toDecimal();

  const nextDue = summary.nextDueItem;
  const nextDueBanner =
    !hasSavedPlan ? '' : remainingDec === 0
      ? `<div class="info-box-neutral" style="border-inline-start:4px solid var(--success);margin-bottom:0.85rem;">
           <strong style="color:var(--success);">🎉 ${isEn ? 'Paid in full' : 'مكتمل السداد'}</strong>
         </div>`
      : nextDue
        ? `<div class="${summary.overdueCount > 0 ? 'info-box-danger' : 'info-box-warn'}" style="margin-bottom:0.85rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;">
             <div>
               <strong>${summary.overdueCount > 0 ? (isEn ? '⚠️ Overdue payment' : '⚠️ دفعة متأخرة') : isEn ? '📅 Next payment' : '📅 الدفعة القادمة'}</strong>
               <div style="font-size:0.86rem;margin-top:0.15rem;">
                 ${escapeHtml(isEn ? `Installment #${nextDue.installmentNumber}` : nextDue.labelAr || `قسط ${nextDue.installmentNumber}`)} —
                 <strong>${nextDue.remainingBalance.toDecimal().toLocaleString(locale)}${curSuffix}</strong>
                 (${isEn ? 'Due' : 'يستحق في'} ${nextDue.dueDate.toLocaleDateString(locale)})
               </div>
             </div>
             <a href="${buildWhatsAppUrl(
               isEn
                 ? `Assalamu Alaykum, ${personalPlan.memberName} here regarding (${personalPlan.tripTitle}). Please confirm the payment method and outstanding amount of ${nextDue.remainingBalance.toDecimal()} EGP.`
                 : `السلام عليكم مشرفنا الفاضل، معكم ${personalPlan.memberName} بخصوص أقساط (${personalPlan.tripTitle}) — أرجو تأكيد طريقة السداد والمتبقي بمبلغ ${nextDue.remainingBalance.toDecimal().toLocaleString('ar-EG')} ج.م.`,
               personalPlan.supervisorPhone
             )}" target="_blank" rel="noopener" class="btn btn-gold" style="min-height:var(--target-size);font-size:0.82rem;text-decoration:none;">
               📲 ${isEn ? 'Ask supervisor' : 'اسأل المشرف'}
             </a>
           </div>`
        : '';

  const rowsHtml = items
    .map((it) => {
      const isOverdue = it.status !== InstallmentStatus.PAID && it.dueDate.getTime() < Date.now();
      const statusText =
        it.status === InstallmentStatus.PAID
          ? isEn
            ? 'Paid ✅'
            : 'مسدد ✅'
          : it.status === InstallmentStatus.PARTIALLY_PAID
            ? isEn
              ? 'Partial'
              : 'جزئي'
            : isOverdue
              ? isEn
                ? 'Overdue ⚠️'
                : 'متأخر ⚠️'
              : isEn
                ? 'Due'
                : 'مستحق';
      const badgeCls =
        it.status === InstallmentStatus.PAID
          ? 'badge-success'
          : isOverdue
            ? 'badge-danger'
            : it.status === InstallmentStatus.PARTIALLY_PAID
              ? 'badge-warning'
              : 'badge-primary';
      const label = isEn ? `Installment ${it.installmentNumber}` : it.labelAr || `قسط ${it.installmentNumber}`;
      return `
    <tr data-my-payment-status="${it.status === InstallmentStatus.PAID ? 'paid' : 'unpaid'}">
      <th scope="row">${escapeHtml(label)}</th>
      <td data-label="${isEn ? 'Due date' : 'الاستحقاق'}">${it.dueDate.toLocaleDateString(locale)}</td>
      <td class="table-numeric" data-label="${isEn ? 'Amount' : 'المطلوب'}">${it.amountDue.toDecimal().toLocaleString(locale)}${curSuffix}</td>
      <td class="table-numeric" data-label="${isEn ? 'Paid' : 'المسدد'}">${it.amountPaid.toDecimal().toLocaleString(locale)}${curSuffix}</td>
      <td class="table-numeric" data-label="${isEn ? 'Remaining' : 'المتبقي'}">${it.remainingBalance.toDecimal().toLocaleString(locale)}${curSuffix}</td>
      <td data-label="${isEn ? 'Status' : 'الحالة'}"><span class="badge ${badgeCls}">${statusText}</span></td>
    </tr>
  `;
    })
    .join('');

  body.innerHTML = `
    ${!hasSavedPlan ? `<p class="info-box-warn">${isEn ? 'Example plan — open your supervisor’s link for your own balance.' : 'خطة توضيحية — افتح رابط المشرف لعرض رصيدك.'}</p>` : ''}
    <div class="info-box-neutral" style="margin-bottom:0.85rem;">
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:0.4rem;margin-bottom:0.55rem;">
        <strong>${escapeHtml(personalPlan.memberName)}</strong>
        <span class="badge badge-primary">${escapeHtml(planLabel)}</span>
      </div>
      <progress class="umrah-progress" max="100" value="${pct}" aria-label="${isEn ? `Payment progress ${pct}%` : `نسبة السداد ${pct}%`}" style="margin-bottom:0.55rem;"></progress>
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0.5rem;text-align:center;">
        <div style="background:var(--card-bg);padding:0.5rem;border-radius:8px;border:1px solid var(--border);"><div style="font-size:0.75rem;color:var(--text-muted);">${isEn ? 'Total' : 'الإجمالي'}</div><strong>${summary.totalTarget.toDecimal().toLocaleString(locale)}</strong></div>
        <div style="background:var(--card-bg);padding:0.5rem;border-radius:8px;border:1px solid var(--border);"><div style="font-size:0.75rem;color:var(--text-muted);">${isEn ? `Paid (${pct}%)` : `المسدد (${pct}%)`}</div><strong style="color:var(--success);">${summary.totalPaid.toDecimal().toLocaleString(locale)}</strong></div>
        <div style="background:var(--card-bg);padding:0.5rem;border-radius:8px;border:1px solid var(--border);"><div style="font-size:0.75rem;color:var(--text-muted);">${isEn ? 'Remaining' : 'المتبقي'}</div><strong style="color:var(--gold-dark);">${remainingDec.toLocaleString(locale)}</strong></div>
      </div>
    </div>
    ${nextDueBanner}
    ${hasSavedPlan ? `<p class="installment-note">${savedOnDevice
        ? (isEn ? 'Saved on this device. Ask your supervisor for an updated link after payments; this is not a live balance.' : 'محفوظ على جهازك. اطلب رابطاً محدثاً بعد السداد؛ الرصيد لا يتحدث تلقائياً.')
        : (isEn ? 'Temporary copy: device storage is unavailable. Keep your supervisor’s link.' : 'نسخة مؤقتة: الحفظ غير متاح. احتفظ برابط المشرف.')}</p>` : ''}

    <p class="installment-note">${isEn ? 'Confirm the recipient and payment method with your supervisor before transferring.' : 'أكد جهة التحويل وطريقة السداد مع المشرف قبل الدفع.'}</p>
    <div class="installment-toolbar">
      <div role="group" aria-label="${isEn ? 'Filter installments' : 'تصفية الأقساط'}">
        <button type="button" class="btn btn-secondary btn-compact" data-my-filter="all" aria-pressed="true">${isEn ? 'All' : 'الكل'}</button>
        <button type="button" class="btn btn-secondary btn-compact" data-my-filter="unpaid" aria-pressed="false">${isEn ? 'Outstanding' : 'غير المسدد'}</button>
      </div>
      <button type="button" id="btn-copy-my-payments" class="btn btn-secondary btn-compact">${isEn ? 'Copy summary' : 'نسخ الملخص'}</button>
    </div>
    <p id="my-payment-filter-status" class="installment-note" role="status" aria-live="polite"></p>
    <div class="table-wrapper" tabindex="0" role="region" aria-label="${isEn ? 'My payment schedule' : 'جدول أقساطي'}">
      <table class="schedule-table" role="table">
        <caption class="sr-only">${isEn ? 'Personal Umrah installment schedule' : 'جدول أقساط المعتمر التفصيلي'}</caption>
        <thead><tr><th scope="col">${isEn ? 'Item' : 'البند'}</th><th scope="col">${isEn ? 'Due Date' : 'الاستحقاق'}</th><th scope="col" class="table-numeric">${isEn ? 'Amount' : 'المطلوب'}</th><th scope="col" class="table-numeric">${isEn ? 'Paid' : 'المسدد'}</th><th scope="col" class="table-numeric">${isEn ? 'Remaining' : 'المتبقي'}</th><th scope="col">${isEn ? 'Status' : 'الحالة'}</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
  `;

  body.querySelectorAll<HTMLButtonElement>('[data-my-filter]').forEach(button => {
    button.addEventListener('click', () => {
      const unpaidOnly = button.dataset.myFilter === 'unpaid';
      let count = 0;
      body.querySelectorAll<HTMLTableRowElement>('[data-my-payment-status]').forEach(row => {
        row.hidden = unpaidOnly && row.dataset.myPaymentStatus === 'paid';
        if (!row.hidden) count++;
      });
      body.querySelectorAll('[data-my-filter]').forEach(el => el.setAttribute('aria-pressed', String(el === button)));
      const status = body.querySelector('#my-payment-filter-status');
      if (status) status.textContent = count === 0
        ? (isEn ? 'No outstanding installments.' : 'لا توجد أقساط متبقية.')
        : (isEn ? `${count} installments` : `${count} أقساط`);
    });
  });
  body.querySelector('#btn-copy-my-payments')?.addEventListener('click', () => {
    const lines = [!hasSavedPlan ? (isEn ? 'EXAMPLE' : 'مثال توضيحي') : '', personalPlan.memberName, personalPlan.tripTitle,
      `${isEn ? 'Paid' : 'المسدد'}: ${summary.totalPaid.toDecimal()}${curSuffix}`,
      `${isEn ? 'Remaining' : 'المتبقي'}: ${remainingDec}${curSuffix}`,
      ...items.map(it => `${it.dueDate.toLocaleDateString(locale)} — ${isEn ? 'Remaining' : 'المتبقي'}: ${it.remainingBalance.toDecimal()}${curSuffix}`),
      isEn ? 'Snapshot only. Confirm updates with your supervisor.' : 'نسخة محفوظة. أكد آخر تحديث مع المشرف.'];
    void copyToClipboard(lines.filter(Boolean).join('\n'), isEn ? 'Summary copied' : 'تم نسخ الملخص');
  });
  openDialogById('my-installments-modal');
}
