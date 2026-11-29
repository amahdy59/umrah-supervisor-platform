import { GameyaGroup, GameyaType, PaymentMethod } from '../financial/gameya.js';
import { Money } from '../financial/money.js';
import { TripStatus } from '../operations/trip-logistics.js';
import type { GameyaRecord } from '../ui/supervisor/types.js';

export interface HotelPreset {
  nameAr: string;
  nameEn: string;
  addressAr: string;
  addressEn: string;
  phone: string;
  lat: number;
  lng: number;
}

export const HOTEL_PRESETS: Record<string, HotelPreset> = {
  kiswah: {
    nameAr: 'فندق أبراج الكسوة',
    nameEn: 'Al Kiswah Towers Hotel',
    addressAr: 'التيسير، جرول، مكة المكرمة',
    addressEn: 'At-Taysir, Jarwal, Makkah',
    phone: '+966125300000',
    lat: 21.4312,
    lng: 39.8165,
  },
  clock: {
    nameAr: 'وقف الملك عبد العزيز (أبراج البيت)',
    nameEn: 'Abraj Al Bait / Clock Tower',
    addressAr: 'أجياد، أمام بوابة الملك عبد العزيز (بوابة 1)',
    addressEn: 'Ajyad, Facing King Abdulaziz Gate (Gate 1)',
    phone: '+966125718888',
    lat: 21.4189,
    lng: 39.8257,
  },
  'jabal-omar': {
    nameAr: 'فنادق جبل عمر / هيلتون مكة',
    nameEn: 'Jabal Omar / Hilton Makkah',
    addressAr: 'شارع إبراهيم الخليل، الشبيكة، مكة المكرمة',
    addressEn: 'Ibrahim Al-Khalil St, Ash-Shubaikah, Makkah',
    phone: '+966125340000',
    lat: 21.4212,
    lng: 39.8209,
  },
  ghazza: {
    nameAr: 'فنادق الغزة وريع بخش',
    nameEn: 'Al Ghazza / Rea Bakhash Hotels',
    addressAr: 'حي الغزة، الجهة الشمالية الشرقية للحرم',
    addressEn: 'Al-Ghazza District, North-East Haram Plaza',
    phone: '+966125730000',
    lat: 21.4285,
    lng: 39.8295,
  },
};

export const PLAN_LABELS_AR: Record<GameyaType, string> = {
  [GameyaType.DEPOSIT_PLUS_MONTHLY]: 'مقدم حجز + أقساط شهرية',
  [GameyaType.DIRECT_INSTALLMENT]: 'تقسيط شهري متساوٍ',
  [GameyaType.ROTATING_ROSCA]: 'جمعية دورية بالأدوار',
  [GameyaType.DEPOSIT_PLUS_FINAL]: 'مقدم + سداد الباقي قبل السفر',
  [GameyaType.BIWEEKLY_INSTALLMENT]: 'تقسيط كل أسبوعين',
  [GameyaType.FULL_CASH]: 'سداد نقدي كامل',
};

export const PLAN_LABELS_EN: Record<GameyaType, string> = {
  [GameyaType.DEPOSIT_PLUS_MONTHLY]: 'Booking Deposit + Monthly',
  [GameyaType.DIRECT_INSTALLMENT]: 'Equal Monthly Installments',
  [GameyaType.ROTATING_ROSCA]: 'Rotating ROSCA (Turns)',
  [GameyaType.DEPOSIT_PLUS_FINAL]: 'Deposit + Pre-Trip Balance',
  [GameyaType.BIWEEKLY_INSTALLMENT]: 'Biweekly Installments',
  [GameyaType.FULL_CASH]: 'Full Cash Settlement',
};

export const PAYMENT_METHOD_LABELS_AR: Record<PaymentMethod, string> = {
  [PaymentMethod.CASH]: 'نقدي (كاش)',
  [PaymentMethod.INSTAPAY]: 'إنستاباي (InstaPay)',
  [PaymentMethod.VODAFONE_CASH]: 'محفظة إلكترونية',
  [PaymentMethod.BANK_TRANSFER]: 'تحويل بنكي',
  [PaymentMethod.CARD]: 'بطاقة بنكية',
};

export const PAYMENT_METHOD_LABELS_EN: Record<PaymentMethod, string> = {
  [PaymentMethod.CASH]: 'Cash',
  [PaymentMethod.INSTAPAY]: 'InstaPay',
  [PaymentMethod.VODAFONE_CASH]: 'Mobile Wallet',
  [PaymentMethod.BANK_TRANSFER]: 'Bank Transfer',
  [PaymentMethod.CARD]: 'Bank Card',
};

export const TRIP_STAGE_LABELS_AR: Record<TripStatus, string> = {
  [TripStatus.DRAFT]: 'مسودة الإعداد',
  [TripStatus.REGISTRATION_OPEN]: 'باب التسجيل مفتوح',
  [TripStatus.PRE_DEPARTURE]: 'تجهيز ما قبل السفر',
  [TripStatus.IN_TRANSIT]: 'في الطريق / الميقات',
  [TripStatus.IN_MAKKAH]: 'في مكة المكرمة',
  [TripStatus.IN_MADINAH]: 'في المدينة المنورة',
  [TripStatus.RETURN_TRANSIT]: 'الاستعداد للعودة',
  [TripStatus.COMPLETED]: 'رحلة مكتملة (أرشيف)',
};

let idCounter = 0;

/**
 * Generates collision-resistant IDs using crypto.randomUUID() when available.
 */
export function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  idCounter = (idCounter + 1) % 1000000;
  return `${prefix}-${Date.now()}-${idCounter}`;
}

/**
 * Generates an unguessable 128-bit base64url badge token to prevent IDOR enumeration
 * on `/api/badge/:token`.
 */
export function generateOpaqueBadgeToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    let bin = '';
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  throw new Error('Secure random generation is required for badge sharing');
}

const scheduleMemoCache = new Map<string, ReturnType<typeof computeMemberScheduleSummaryUncached>>();

function computeMemberScheduleSummaryUncached(
  m: GameyaRecord,
  tripTitle: string,
  departureDateStr?: string
) {
  const group = new GameyaGroup({
    id: m.id,
    name: tripTitle || 'Umrah Plan',
    type: m.planType,
    targetAmountPerMember: Money.fromDecimal(Math.max(1, m.totalTarget), 'EGP'),
    downPayment: m.downPayment > 0 ? Money.fromDecimal(m.downPayment, 'EGP') : undefined,
    durationMonths: Math.max(1, m.installmentCount),
    startDate: new Date(m.startDateIso || Date.now()),
    departureDate: departureDateStr ? new Date(departureDateStr) : undefined,
    currency: 'EGP',
  });
  group.registerMember({
    id: m.id,
    pilgrimId: m.id,
    fullName: m.name,
    phone: m.phone,
    turnNumber: m.turnMonth,
    customPlanType: m.planType,
    downPayment: m.downPayment > 0 ? Money.fromDecimal(m.downPayment, 'EGP') : undefined,
  });
  const items = group.generateMemberSchedule(m.id, {
    planType: m.planType,
    installmentCount: Math.max(1, m.installmentCount),
  });
  // Preserve an imported aggregate balance when later payments have individual logs.
  const loggedMinor = m.payments.reduce((sum, payment) => sum + Money.fromDecimal(Math.max(0, payment.amount), 'EGP').minorAmount, 0);
  const openingMinor = Math.max(0, Money.fromDecimal(m.totalPaid, 'EGP').minorAmount - loggedMinor);
  if (openingMinor > 0) {
    group.recordFlexiblePayment({ memberId: m.id, amount: Money.fromDecimal(Math.min(openingMinor / 100, m.totalTarget), 'EGP'), method: PaymentMethod.CASH, supervisorId: 'sup' });
  }
  for (const p of m.payments) {
    if (p.amount > 0) {
      group.recordFlexiblePayment({ memberId: m.id, amount: Money.fromDecimal(p.amount, 'EGP'), method: p.method, supervisorId: 'sup', transactionRef: p.ref });
    }
  }
  const summary = group.getMemberSummary(m.id);
  return { group, items, summary };
}

/**
 * Memoized schedule builder shared across Supervisor Gameya table, Payment modal,
 * Schedule modal, and Excel exporter.
 */
export function buildSharedScheduleSummary(
  m: GameyaRecord,
  tripTitle: string,
  departureDateStr?: string,
  bypassCache: boolean = false
) {
  if (bypassCache) {
    return computeMemberScheduleSummaryUncached(m, tripTitle, departureDateStr);
  }
  const paymentsSig = m.payments.map((p) => `${p.id}:${p.amount}:${p.method}`).join('|');
  const todayBucket = new Date().toISOString().slice(0, 10);
  const cacheKey = `${m.id}::${m.turnMonth}::${m.name}::${m.phone}::${tripTitle}::${m.planType}::${m.totalTarget}::${m.downPayment}::${m.installmentCount}::${m.totalPaid}::${m.startDateIso}::${departureDateStr || ''}::${paymentsSig}::${todayBucket}`;
  const hit = scheduleMemoCache.get(cacheKey);
  if (hit) return hit;
  if (scheduleMemoCache.size > 250) {
    scheduleMemoCache.clear();
  }
  const computed = computeMemberScheduleSummaryUncached(m, tripTitle, departureDateStr);
  scheduleMemoCache.set(cacheKey, computed);
  return computed;
}
