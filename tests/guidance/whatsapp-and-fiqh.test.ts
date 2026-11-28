import { describe, it, expect } from 'vitest';
import {
  WhatsAppBroadcastManager,
  BroadcastPhase,
  FiqhAssistant,
  FiqhRulingCategory,
} from '../../src/guidance/whatsapp-and-fiqh.js';
import { OFFICIAL_SAUDI_RESOURCES, MIQAT_ROUTE_GUIDES } from '../../src/guidance/official-resources.js';

describe('WhatsApp Broadcast Manager', () => {
  const manager = new WhatsAppBroadcastManager();

  it('provides pre-formatted broadcast posts across all critical Umrah phases', () => {
    const phases = manager.getAllPhases();
    expect(phases).toContain(BroadcastPhase.PRE_DEPARTURE);
    expect(phases).toContain(BroadcastPhase.MIQAT_APPROACH);
    expect(phases).toContain(BroadcastPhase.ROOMMATE_ETIQUETTE);
    expect(phases).toContain(BroadcastPhase.TAWAF_PREPARATION);
    expect(phases).toContain(BroadcastPhase.HARAMAIN_MORALS);
    expect(phases).toContain(BroadcastPhase.RAWDAH_PERMIT);
    expect(phases).toContain(BroadcastPhase.DEPARTURE_WADA);
  });

  it('formats pre-departure and Rawdah broadcasts with accurate gate & airport Zamzam rules', () => {
    const pre = manager.getFormattedPost(BroadcastPhase.PRE_DEPARTURE, { tripTitle: 'عمرة 1447' });
    expect(pre.messageBody).toContain('قبل موعد إقلاع الرحلة بـ 4 ساعات');

    const rawdah = manager.getFormattedPost(BroadcastPhase.RAWDAH_PERMIT);
    expect(rawdah.messageBody).toContain('بوابة 25');

    const wada = manager.getFormattedPost(BroadcastPhase.DEPARTURE_WADA);
    expect(wada.messageBody).toContain('5 لتر');
    expect(wada.messageBody).toContain('مطار جدة أو المدينة');
  });

  it('formats roommate etiquette broadcast with practical courtesy rules', () => {
    const post = manager.getFormattedPost(BroadcastPhase.ROOMMATE_ETIQUETTE, {
      hotelName: 'أبراج الكسوة',
      supervisorName: 'الشيخ أحمد',
    });

    expect(post.title).toContain('ميثاق رفقاء الغرفة');
    expect(post.messageBody).toContain('مراعاة مواعيد النوم والراحة');
    expect(post.messageBody).toContain('إتيكيت استخدام الحمام المشترك');
    expect(post.messageBody).toContain('أبراج الكسوة');
    expect(post.messageBody).toContain('الشيخ أحمد');
  });

  it('formats Miqat approach announcement with Talbiyah and Ihram reminders', () => {
    const post = manager.getFormattedPost(BroadcastPhase.MIQAT_APPROACH, {
      tripTitle: 'عمرة شعبان 1447',
    });

    expect(post.messageBody).toContain('لَبَّيْكَ اللَّهُمَّ عُمْرَةً');
    expect(post.messageBody).toContain('محظورات الإحرام');
  });
});

describe('Fiqh Assistant & Official Saudi Resources', () => {
  const fiqh = new FiqhAssistant();

  it('resolves lap count doubt by applying the certainty principle (the lesser count)', () => {
    const resolution = fiqh.resolveLapDoubt(3, 4);
    expect(resolution.recommendedLap).toBe(3);
    expect(resolution.rulingArabic).toContain('البناء على اليقين وهو الأقل');
  });

  it('provides ruling for accidental perfume or scent during Ihram', () => {
    const ruling = fiqh.getRuling(FiqhRulingCategory.ACCIDENTAL_SCENT);
    expect(ruling).toBeDefined();
    expect(ruling?.titleAr).toContain('استخدام العطر أو الصابون المعطر ناسياً');
    expect(ruling?.actionRequired).toContain('غسله بالماء فور تذكره ولا فدية عليه');
  });

  it('provides ruling for cutting hair or nails out of forgetfulness', () => {
    const ruling = fiqh.getRuling(FiqhRulingCategory.FORGETFUL_HAIR_NAIL_CLIP);
    expect(ruling).toBeDefined();
    expect(ruling?.actionRequired).toContain('في فتوى ابن باز المرفقة');
    expect(ruling?.references.some((ref) => ref.url?.includes('/12392/'))).toBe(true);
  });

  it('provides ruling for Istihadah (non-menstrual spotting) allowing Tawaf', () => {
    const ruling = fiqh.getRuling(FiqhRulingCategory.ISTIHADAH_NON_MENSTRUAL_BLEEDING);
    expect(ruling).toBeDefined();
    expect(ruling?.rulingArabic).toContain('لا تمنع من الصلاة ولا من دخول المسجد الحرام ولا من الطواف');
  });

  it('includes verified official Saudi resources and Miqat route guides', () => {
    expect(OFFICIAL_SAUDI_RESOURCES.some((r) => r.id === 'moh-937')).toBe(true);
    expect(OFFICIAL_SAUDI_RESOURCES.some((r) => r.id === 'nusuk-app')).toBe(true);
    expect(MIQAT_ROUTE_GUIDES.some((m) => m.id === 'haramain-train-makkah')).toBe(true);
  });
});
