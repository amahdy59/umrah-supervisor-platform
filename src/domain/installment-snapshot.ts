import { GameyaType } from '../financial/gameya.js';

export interface PilgrimInstallmentSummary {
  memberName: string;
  tripTitle: string;
  planType: GameyaType;
  totalTarget: number;
  downPayment: number;
  totalPaid: number;
  installmentCount: number;
  startDateIso: string;
  departureDateIso?: string;
  turnMonth?: number;
  supervisorName?: string;
  supervisorPhone?: string;
}

export function isCalendarDate(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}

/** Validate complete snapshots before using either local storage or a shared link. */
export function parseInstallmentSnapshot(value: unknown): PilgrimInstallmentSummary | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const p = value as PilgrimInstallmentSummary;
  const money = [p.totalTarget, p.totalPaid, p.downPayment];
  if (!Object.values(GameyaType).includes(p.planType)
    || money.some(n => typeof n !== 'number' || !Number.isFinite(n) || n < 0 || n > 1e9
      || Math.abs(n * 100 - Math.round(n * 100)) > 0.00001)
    || p.totalTarget <= 0 || p.totalPaid > p.totalTarget || p.downPayment > p.totalTarget
    || !Number.isInteger(p.installmentCount) || p.installmentCount < 1 || p.installmentCount > 48
    || !isCalendarDate(p.startDateIso)
    || (p.departureDateIso !== undefined && !isCalendarDate(p.departureDateIso))
    || (p.turnMonth !== undefined && (!Number.isInteger(p.turnMonth) || p.turnMonth < 1 || p.turnMonth > 48))
    || typeof p.memberName !== 'string' || !p.memberName.trim()
    || typeof p.tripTitle !== 'string' || !p.tripTitle.trim()) return null;
  return {
    memberName: p.memberName.trim().slice(0, 160), tripTitle: p.tripTitle.trim().slice(0, 200),
    planType: p.planType, totalTarget: p.totalTarget, totalPaid: p.totalPaid, downPayment: p.downPayment,
    installmentCount: p.installmentCount, startDateIso: p.startDateIso,
    ...(p.departureDateIso ? { departureDateIso: p.departureDateIso } : {}),
    ...(p.turnMonth ? { turnMonth: p.turnMonth } : {}),
    ...(typeof p.supervisorName === 'string' ? { supervisorName: p.supervisorName.slice(0, 160) } : {}),
    ...(typeof p.supervisorPhone === 'string' ? { supervisorPhone: p.supervisorPhone.slice(0, 40) } : {}),
  };
}

export function validPaymentAmount(amount: number, remaining: number): boolean {
  return Number.isFinite(amount) && amount > 0 && Math.round(amount * 100) <= Math.round(remaining * 100)
    && Math.abs(amount * 100 - Math.round(amount * 100)) < 0.00001;
}

export function remainingInstallmentBalance(target: number, paid: number): number {
  return Math.max(0, Math.round(target * 100) - Math.round(paid * 100)) / 100;
}
