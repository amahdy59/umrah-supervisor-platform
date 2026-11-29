import { describe, expect, it } from 'vitest';
import { GameyaType, PaymentMethod } from '../../src/financial/gameya.js';
import { parseInstallmentSnapshot, remainingInstallmentBalance, validPaymentAmount } from '../../src/domain/installment-snapshot.js';
import { buildSharedScheduleSummary } from '../../src/domain/shared-domain.js';
import { cleanProfileLink, readProfileLink } from '../../src/ui/profile-link.js';

const snapshot = {
  memberName: 'Test pilgrim', tripTitle: 'Test Umrah', planType: GameyaType.DEPOSIT_PLUS_FINAL,
  totalTarget: 1000, totalPaid: 200, downPayment: 200, installmentCount: 2,
  startDateIso: '2026-11-01', departureDateIso: '2027-01-20', turnMonth: 2,
};
const member = {
  ...snapshot, id: 'test-snapshot', name: snapshot.memberName, phone: '+201234567890',
  payments: [] as { id: string; amount: number; method: PaymentMethod; dateIso: string }[],
};

describe('Installment snapshots and balances', () => {
  it('rejects malformed dates, nonfinite money, overpaid totals and unbounded schedules', () => {
    expect(parseInstallmentSnapshot(snapshot)).toEqual(snapshot);
    for (const patch of [
      { startDateIso: '2026-02-30' }, { departureDateIso: 'not a date' },
      { totalTarget: Infinity }, { totalPaid: 1001 }, { downPayment: -1 },
      { installmentCount: 49 }, { installmentCount: 1.5 }, { turnMonth: 0 },
      { totalPaid: 1.001 }, { totalTarget: 0.000000001 }, { planType: 'invalid' }, { memberName: null },
    ]) expect(parseInstallmentSnapshot({ ...snapshot, ...patch })).toBeNull();
  });
  it('uses the trip departure date for the final payment', () => {
    const { items } = buildSharedScheduleSummary(member, snapshot.tripTitle, snapshot.departureDateIso);
    expect(items[1].dueDate.toISOString().slice(0, 10)).toBe('2027-01-06');
    expect(items[1].remainingBalance.toDecimal()).toBe(800);
  });
  it('preserves imported paid balances when new ledger entries are added', () => {
    const updated = { ...member, totalPaid: 250.15, payments: [{ id: 'new', amount: 50.15, method: PaymentMethod.CASH, dateIso: '2026-11-29' }] };
    const { summary } = buildSharedScheduleSummary(updated, snapshot.tripTitle, snapshot.departureDateIso);
    expect(summary.totalPaid.toDecimal()).toBe(250.15);
    expect(summary.totalRemaining.toDecimal()).toBe(749.85);
  });
  it('invalidates cached ROSCA turns and member names', () => {
    const rosca = { ...member, planType: GameyaType.ROTATING_ROSCA };
    const first = buildSharedScheduleSummary(rosca, 'Trip');
    const second = buildSharedScheduleSummary({ ...rosca, turnMonth: 4, name: 'Renamed' }, 'Trip');
    expect(second).not.toBe(first);
    expect(second.group.getTurnPayoutPlan()[0].turnNumber).toBe(4);
  });
  it('accepts cents but rejects excess precision and overpayments', () => {
    expect(validPaymentAmount(0.15, 0.15)).toBe(true);
    expect(remainingInstallmentBalance(1000, 999.85)).toBe(0.15);
    expect(validPaymentAmount(0.15, remainingInstallmentBalance(1000, 999.85))).toBe(true);
    for (const value of [0, -1, NaN, Infinity, 100.01, 0.001, 0.000000001]) expect(validPaymentAmount(value, 100)).toBe(false);
  });
  it('reads schedule metadata from fragments then removes it from the address bar', () => {
    const url = new URL('https://example.test/?tab=rituals#payDeparture=2027-01-20&payTurn=4&name=Test');
    expect(readProfileLink(url).get('payTurn')).toBe('4');
    expect(cleanProfileLink(url).href).toBe('https://example.test/?tab=rituals');
  });
});
