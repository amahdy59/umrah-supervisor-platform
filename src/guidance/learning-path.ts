import { copy, type LocalizedCopy } from './everyday-essentials.js';

export const LEARNING_DESTINATIONS = {
  packing: { tab: 'wallet', selector: '#packing-status-summary' },
  miqat: { tab: 'fiqh', selector: '#miqat-guide-heading' },
  quiz: { tab: 'fiqh', selector: '#umrah-readiness-quiz-container' },
  sim: { tab: 'wallet', topic: 'connect' },
  hotel: { tab: 'wallet', topic: 'hotel' },
  rituals: { tab: 'rituals', selector: '#journey-stepper-heading' },
  fiqh: { tab: 'fiqh', selector: '#fiqh-search-input' },
  shops: { tab: 'wallet', topic: 'shopping' },
  phrases: { tab: 'wallet', topic: 'phrases' },
  help: { tab: 'wallet', topic: 'help' },
} as const;
export type LearningDestination = keyof typeof LEARNING_DESTINATIONS;
export interface LearningStage {
  id: string; title: LocalizedCopy; outcome: LocalizedCopy; steps: LocalizedCopy[];
  check: LocalizedCopy; actions: { destination: LearningDestination; label: LocalizedCopy }[];
}
export const LEARNING_STAGES: LearningStage[] = [
  {
    id: 'prepare', title: copy('قبل السفر', 'Before departure'),
    outcome: copy('جهّز وثائقك وافهم متى تبدأ الإحرام.', 'Prepare your documents and know when to enter Ihram.'),
    steps: [copy('راجع قائمة الحقيبة حسب احتياجك، وتحقق من شروط سفرك وتصاريحك في القنوات الرسمية.', 'Review your packing checklist and confirm travel and permit requirements through official channels.'), copy('احفظ بيانات الفندق والمشرف، وجرّب فتح الموقع دون إنترنت بعد اكتمال تحميله.', 'Save hotel and supervisor details, then try the site offline after its download completes.'), copy('اقرأ أحكام الميقات وجرّب أسئلة الجاهزية مع قراءة سبب الإجابة ومصدرها.', 'Read the Miqat guidance and try the readiness questions, including each explanation and source.')],
    check: copy('قبل المتابعة: هل تعرف ميقات رحلتك وأين تجد وثائقك دون اتصال؟', 'Before moving on: do you know your route’s Miqat and where to find your documents offline?'),
    actions: [{ destination: 'packing', label: copy('افتح قائمة الحقيبة', 'Open packing checklist') }, { destination: 'miqat', label: copy('اعرف ميقات رحلتك', 'Find your route’s Miqat') }, { destination: 'quiz', label: copy('جرّب أسئلة الجاهزية', 'Try readiness questions') }],
  },
  {
    id: 'arrive', title: copy('عند الوصول', 'On arrival'),
    outcome: copy('اتصل بأهلك وتعرّف على الفندق وطريق العودة.', 'Get connected and find your hotel and return route.'),
    steps: [copy('اختر شريحة زائر بعد مراجعة السعر والشروط، واختبر الاتصال قبل مغادرة المنفذ.', 'Choose a visitor SIM after checking its price and terms, and test it before leaving the shop.'), copy('اسأل الاستقبال عن بطاقة الكهرباء والمقبس المناسب وبطاقة الفندق الورقية.', 'Ask reception about the room’s power card, suitable socket and a paper hotel card.'), copy('حدد نقطة تجمع واضحة مع رفقائك، وتحقق من مكان الشاتل أو مدخل العودة.', 'Agree a clear meeting point with companions and check the shuttle stop or return entrance.')],
    check: copy('قبل الخروج: هل تستطيع العودة للفندق إذا توقف الإنترنت؟', 'Before going out: could you return to your hotel if mobile data stopped working?'),
    actions: [{ destination: 'sim', label: copy('الشريحة والدفع', 'SIM & payment') }, { destination: 'hotel', label: copy('الفندق والشحن', 'Hotel & charging') }],
  },
  {
    id: 'perform', title: copy('أداء العمرة', 'Performing Umrah'),
    outcome: copy('اتبع ترتيب المناسك واعرف أين تسأل عند الشك.', 'Follow the ritual sequence and know where to ask when unsure.'),
    steps: [copy('راجع تسلسل الإحرام والطواف والسعي والتحلل. افتح مصدر المسألة إذا احتجت تفصيلها.', 'Review the sequence of Ihram, Tawaf, Sa’i and release from Ihram. Open a ruling’s source when you need its details.'), copy('استخدم عدّاد الأشواط إن ناسبك. علامات الإتمام للتذكير الشخصي؛ لا تحكم بصحة العبادة.', 'Use the lap counter if it helps. Completion marks are personal reminders and do not establish ritual validity.'), copy('عند مسألة خاصة أو خلاف فقهي، اسأل عالماً موثوقاً واذكر له ظروفك.', 'For a personal case or differing scholarly views, ask a trusted scholar and explain your circumstances.')],
    check: copy('قبل البدء: هل تعرف الخطوة التالية ومن تسأل عند الحاجة؟', 'Before starting: do you know the next step and whom to ask for guidance?'),
    actions: [{ destination: 'rituals', label: copy('افتح خطوات المناسك', 'Open ritual steps') }, { destination: 'fiqh', label: copy('ابحث في الفقه والمصادر', 'Find guidance & sources') }],
  },
  {
    id: 'daily', title: copy('احتياجاتك اليومية', 'Daily needs'),
    outcome: copy('اعثر على الأساسيات واطلب المساعدة بوضوح.', 'Find everyday supplies and ask clearly for help.'),
    steps: [copy('اختر مدينتك عند البحث عن بقالة أو صيدلية، وتحقق من ساعات العمل والمسار الفعلي.', 'Choose your city when finding groceries or a pharmacy, then confirm opening hours and the actual route.'), copy('اسأل عن الإجمالي قبل الدفع؛ أمثلة الميزانية ليست سعراً مضموناً من كل محل.', 'Ask for the total before paying; budget examples are not guaranteed shop prices.'), copy('افتح عبارة لتُريها لمن يساعدك، أو اختر جهة المساعدة المناسبة من دليل الأرقام.', 'Open a phrase to show a helper, or choose the right service from the help directory.')],
    check: copy('جرّب الآن: افتح عبارة مفيدة وحدد أين تجد رقم المساعدة.', 'Try it now: open a useful phrase and locate the help number you would need.'),
    actions: [{ destination: 'shops', label: copy('الطعام والمتاجر', 'Food & shops') }, { destination: 'phrases', label: copy('عبارات مفيدة', 'Useful phrases') }, { destination: 'help', label: copy('جهات المساعدة', 'Get help') }],
  },
];
