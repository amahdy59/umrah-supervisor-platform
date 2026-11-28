import { matchesAtlasSearch } from './atlas-search.js';

export type EssentialsTopic = 'connect' | 'hotel' | 'shopping' | 'phrases' | 'help';
export type LocalizedCopy = { ar: string; en: string };
export const ESSENTIALS_REVIEWED = '2026-11-28';
export const copy = (ar: string, en: string): LocalizedCopy => ({ ar, en });

export interface EssentialsSource {
  label: LocalizedCopy;
  url: string;
  kind: 'official' | 'retailer' | 'visitor';
}
export const ESSENTIALS_SOURCES = {
  stc: { label: copy('stc: باقات الزوار', 'stc visitor plans'), url: 'https://www.stc.com.sa/en/personal/mobile/packages/sawa-ziyara.html', kind: 'official' },
  mobily: { label: copy('موبايلي: باقات الزوار', 'Mobily visitor plans'), url: 'https://www.mobily.com.sa/wps/portal/web/personal/mobily-plans/visitor/select-your-package', kind: 'official' },
  zain: { label: copy('زين: بطاقة باقة زائر (PDF)', 'Zain: visitor product card (PDF)'), url: 'https://digital-new-app.sa.zain.com/web/v1/media/file?name=app-1-prod-visitor-40-packages-product-card.pdf', kind: 'official' },
  cst: { label: copy('هيئة الاتصالات: حقوق المستخدم', 'CST: telecom user awareness'), url: 'https://www.cst.gov.sa/en/knowledge-center/user-awareness/Telecommunication-user-awareness', kind: 'official' },
  complaint: { label: copy('هيئة الاتصالات: تصعيد الشكوى', 'CST: escalate a complaint'), url: 'https://www.cst.gov.sa/en/services/telecom-complaints-escalation', kind: 'official' },
  plugs: { label: copy('المواصفات السعودية: المقابس 13A / 250V', 'SASO: 13A / 250V plug specification'), url: 'https://www.saso.gov.sa/ar/eservices/TBTNoteDoc/SAU975-E.pdf', kind: 'official' },
  electrical: { label: copy('المواصفات: سلامة التوصيلات', 'SASO: extension lead safety'), url: 'https://saso.gov.sa/ar/mediacenter/news/pages/campaign_news_02.aspx', kind: 'official' },
  hotelReport: { label: copy('تجربة زائر: كهرباء الغرفة وبطاقة المفتاح', 'Visitor account: room power and key card'), url: 'https://www.halaltrek.co.uk/umrah/half-term-holiday-umrah/', kind: 'visitor' },
  groceries: { label: copy('بن داود: محدد الفروع الرسمي', 'BinDawood: official store finder'), url: 'https://www.bindawood.sa/en/store_locations', kind: 'retailer' },
  nahdi: { label: copy('النهدي: الموقع الرسمي', 'Nahdi: official website'), url: 'https://www.nahdionline.com/', kind: 'retailer' },
  dawaa: { label: copy('الدواء: الموقع الرسمي', 'Al-Dawaa: official website'), url: 'https://www.al-dawaa.com/', kind: 'retailer' },
  milk: { label: copy('مثال تجزئة: حليب المراعي 1 لتر', 'Retail example: Almarai milk, 1 L'), url: 'https://www.carrefourksa.com/mafsau/en/full-fat-milk/almarai-fresh-milk-ff-1l/p/106476', kind: 'retailer' },
  water: { label: copy('مثال تجزئة: عبوات المياه', 'Retail examples: bottled water'), url: 'https://www.carrefourksa.com/mafsau/en/c/01000', kind: 'retailer' },
  foodReport: { label: copy('تجارب زوار: الطعام والمشتريات', 'Visitor discussion: food and shopping'), url: 'https://www.reddit.com/r/Umrah/comments/1he6sax/', kind: 'visitor' },
  teaReport: { label: copy('تجارب زوار: أساسيات الإقامة والطعام', 'Visitor discussion: food and hotel basics'), url: 'https://www.reddit.com/r/Umrah/comments/1n2zdu7/', kind: 'visitor' },
  simReport: { label: copy('تجارب زوار: شراء الشريحة عند الوصول', 'Visitor discussion: buying a SIM on arrival'), url: 'https://www.reddit.com/r/Umrah/comments/1h1peir/', kind: 'visitor' },
  liftsReport: { label: copy('تجربة زائر: انتظار المصاعد', 'Visitor account: lift queues'), url: 'https://www.reddit.com/r/Umrah/comments/1vm2s4b/', kind: 'visitor' },
  health: { label: copy('وزارة الصحة: خدمات 937 للزوار', 'Ministry of Health: 937 pilgrim services'), url: 'https://www.moh.gov.sa/en/HealthAwareness/Pilgrims-Health/Pages/937.aspx', kind: 'official' },
  emergency: { label: copy('المنصة الوطنية: أرقام الطوارئ', 'Saudi National Portal: emergency numbers'), url: 'https://my.gov.sa/en/emergency-contact', kind: 'official' },
  tourism: { label: copy('وزارة السياحة: حقوق السائح و930', 'Ministry of Tourism: visitor rights and 930'), url: 'https://cdn.mt.gov.sa/files/A360/TouristsRights-EN.pdf', kind: 'official' },
} as const satisfies Record<string, EssentialsSource>;
export type EssentialsSourceId = keyof typeof ESSENTIALS_SOURCES;

export interface EssentialsCard {
  id: string;
  topic: EssentialsTopic;
  title: LocalizedCopy;
  takeaway: LocalizedCopy;
  steps: LocalizedCopy[];
  caution?: LocalizedCopy;
  sources: EssentialsSourceId[];
  visual?: 'socket';
}

export const ESSENTIALS_CARDS: EssentialsCard[] = [
  {
    id: 'buy-sim', topic: 'connect', title: copy('أحتاج شريحة وإنترنت', 'Buy a SIM and get connected'),
    takeaway: copy('اطلب باقة زائر مسبقة الدفع من منفذ رسمي، وجرّبها قبل المغادرة.', 'Ask an official outlet for a prepaid visitor plan, then test it before leaving.'),
    steps: [
      copy('ابحث عن منفذ المشغّل الرسمي في صالة الوصول أو مول قريب. أحضر جوازك وتأشيرتك لتوثيق الشريحة باسمك؛ اتبع التحقق داخل قناة المشغّل الرسمية.', 'Look for an operator-branded arrivals counter or an official shop in a nearby mall. Bring your passport and visa for registration in your own name; use the operator’s official verification process.'),
      copy('اطلب السعر النهائي شاملاً الضريبة، ومدة الصلاحية، والبيانات العادية لا بيانات تطبيقات محددة فقط، والدول المشمولة بالدقائق.', 'Ask for the total including VAT, expiry date, general data rather than only app-specific data, and the countries covered by call minutes.'),
      copy('قبل الدفع لشريحة eSIM، تأكد أن هاتفك يدعمها وغير مقفل على شبكة. بعض شرائح السفر بيانات فقط ولا توفر رقماً سعودياً أو رسائل SMS.', 'Before paying for an eSIM, check device compatibility and network unlocking. Some travel eSIMs are data-only, without a Saudi number or SMS.'),
      copy('افتح خريطة وأجرِ اتصالاً تجريبياً. احفظ اسم الباقة ورقمك والإيصال، وأوقف تجوال البيانات للشريحة الأصلية إذا لم تكن تحتاجه.', 'Open a map and make a test call. Save your plan name, number and receipt; disable data roaming on your home SIM if you do not need it.'),
    ], sources: ['stc', 'mobily', 'zain', 'simReport'],
  },
  {
    id: 'sim-contract', topic: 'connect', title: copy('كيف أتجنب اشتراكاً لم أطلبه؟', 'Avoid an unwanted phone subscription'),
    takeaway: copy('مسبقة الدفع أم مفوترة؟ اسأل قبل التوقيع أو تأكيد أي رمز.', 'Prepaid or postpaid? Check before signing or approving a code.'),
    steps: [
      copy('قل: «أريد شريحة زائر مسبقة الدفع، بدون التزام أو اشتراك مفوتر». اطلب ملخص الباقة والشروط بلغة تفهمها، ولا توافق على بنود فارغة.', 'Say: “I want a prepaid visitor SIM, with no postpaid contract or minimum term.” Request the plan summary and terms in a language you understand; do not approve blank terms.'),
      copy('اسأل عن التجديد التلقائي ورسوم الإلغاء وأي إضافات. احتفظ بنسخة من الاتفاق والإيصال؛ اسم الباقة وحده لا يثبت أنها الأنسب لرحلتك.', 'Ask about auto-renewal, cancellation charges and extras. Keep the agreement and receipt; a plan name alone does not establish that it suits your stay.'),
      copy('اقرأ رسالة OTP أو طلب نفاذ كاملاً. تحقق من اسم الجهة والغرض؛ لا توافق على طلب غير مفهوم أو تشارك رموز البنك مع البائع.', 'Read each OTP message or Nafath approval in full. Confirm the requesting organisation and purpose; do not approve an unexplained request or share banking codes with a seller.'),
      copy('عند النزاع: ابدأ بشكوى لدى المشغّل واحفظ رقمها. تصعيدها لهيئة الاتصالات متاح وفق شروطها إذا أُغلقت دون حل أو مرت 5 أيام دون معالجة. إذا تعذر دخول البوابة، اتصل بـ19966 للمساعدة.', 'For a dispute, complain to the operator and save the case number. CST escalation is available under its conditions if the case closes unresolved or remains unaddressed after five days. If portal access is difficult, call 19966 for help.'),
    ], sources: ['cst', 'complaint'],
  },
  {
    id: 'room-power', topic: 'hotel', title: copy('دخلت الغرفة ولا تعمل الكهرباء', 'The hotel room has no power'),
    takeaway: copy('جرّب بطاقة الغرفة في حامل الطاقة بجوار الباب، ثم اسأل الاستقبال.', 'Try the supplied room key card in the power holder by the door, then ask reception.'),
    steps: [
      copy('بعض الفنادق تشغّل الإضاءة والمقابس بعد إدخال بطاقة الغرفة في حامل قرب الباب. استخدم البطاقة المخصصة وانتظر لحظات؛ وقد يكون للمقبس مفتاح منفصل.', 'Some hotels enable lights and sockets after the room card is inserted in a holder near the door. Use the supplied card and wait briefly; the socket may also have its own switch.'),
      copy('لا تعمل كل الحوامل بأي بطاقة. إذا احتاج مرافقك البقاء في الغرفة، اطلب بطاقة إضافية مصرحاً بها من الاستقبال بدلاً من التحايل على الحامل.', 'Not every holder accepts any card. If a companion needs to remain in the room, ask reception for an authorised extra card instead of bypassing the holder.'),
      copy('لا تفترض أن الثلاجة أو مقبساً معيناً يظل يعمل بعد الخروج. إذا احتجت طاقة مستمرة لجهاز طبي أو تبريداً لدواء، نسّق مع الفندق والصيدلي مسبقاً.', 'Do not assume the fridge or any socket stays powered when you leave. Arrange continuous power for medical equipment, or medicine storage, with the hotel and pharmacist in advance.'),
    ], caution: copy('إذا ظهرت رائحة احتراق أو شرر أو سخونة غير معتادة، توقف عن استخدام المقبس واتصل بالاستقبال؛ لا تفتح لوحة الكهرباء.', 'If there is a burning smell, sparking or unusual heat, stop using the socket and contact reception; do not open the electrical panel.'), sources: ['hotelReport', 'electrical'],
  },
  {
    id: 'charging', topic: 'hotel', visual: 'socket', title: copy('ما المحوّل والمشترك المناسبان؟', 'Which plug adapter and extension lead?'),
    takeaway: copy('جهّز محوّلاً من نوع G، وتحقق من ملصق الشاحن قبل الاستخدام.', 'Pack a Type G adapter and check the charger’s input label.'),
    steps: [
      copy('القابس من نوع G له ثلاثة أطراف مستطيلة، مثل القابس البريطاني. اختر محوّلاً ومشتركاً مؤرّضين ومطابقين للمواصفات من متجر موثوق.', 'Type G has three rectangular pins, like a UK plug. Choose a compliant earthed adapter and extension lead from a reputable shop.'),
      copy('للهواتف، شاحن USB متعدد المنافذ قد يغني عن مشترك كبير. اختر كابلاً يصل للمقبس دون عبور ممر المشي؛ لا توجد حاجة لطول ثابت في كل فندق.', 'For phones, a multi-port USB charger may replace a large power strip. Choose a lead that reaches without crossing a walkway; no single length suits every hotel.'),
      copy('ابحث على الشاحن عن INPUT 100–240V و50/60Hz. محوّل شكل القابس لا يحوّل الجهد؛ اسأل الفندق إذا كان ملصق الجهاز غير مناسب أو غير واضح.', 'Look for INPUT 100–240V and 50/60Hz on the charger. A plug adapter does not convert voltage; ask the hotel if the device label is unsuitable or unclear.'),
      copy('لا توصل مشتركاً بآخر ولا تضعه تحت الفراش. استخدم مقبس الحائط المخصص للغلاية أو المكواة وفق تعليمات الفندق، وليس مشترك شحن الهواتف.', 'Do not connect one power strip to another or cover it with bedding. Use the designated wall outlet for a kettle or iron, following hotel instructions, rather than the phone-charging strip.'),
    ], sources: ['plugs', 'electrical'],
  },
  {
    id: 'hotel-routine', topic: 'hotel', title: copy('قبل أول خروج من الفندق', 'Before your first trip out of the hotel'),
    takeaway: copy('احفظ بطاقة الفندق واسأل عن المدخل والشاتل قبل الانطلاق.', 'Save the hotel card and check the entrance and shuttle arrangements.'),
    steps: [
      copy('خذ كارت الفندق الورقي وصوّر اسم الفندق والمدخل ونقطة التجمع. لا تعتمد على الإنترنت وحده للعودة.', 'Carry the paper hotel card and save the hotel name, entrance and meeting point. Do not rely only on mobile data for your return.'),
      copy('اسأل: أين يقف الشاتل؟ متى آخر رحلة؟ هل المسار مناسب للكرسي المتحرك؟ قد تتغير نقاط الوقوف مع إدارة الحشود.', 'Ask: where does the shuttle stop, when is the last service, and is the route wheelchair-accessible? Crowd management can change pickup points.'),
      copy('قد يطول انتظار المصاعد قرب الصلاة. جرّب المسار مرة وأضف وقتاً يناسب قدرتك على المشي؛ لا تعتمد على وصف «دقائق من الحرم» وحده.', 'Lift queues can add time around prayers. Try the route and allow time for your walking pace; a “minutes from the Haram” description is not a complete journey estimate.'),
    ], sources: ['liftsReport', 'tourism'],
  },
  {
    id: 'tea-basics', topic: 'shopping', title: copy('أين أجد الشاي والفطور البسيط؟', 'Find tea and simple breakfast supplies'),
    takeaway: copy('ابحث عن «بقالة» أو «بوفيه» للشاي، وسوبرماركت للأساسيات.', 'Look for a baqalah for groceries or a cafeteria for tea.'),
    steps: [
      copy('البقالة تبيع الماء والحليب والخبز والمناديل. البوفيه أو الكافتيريا قد يبيع شاي الحليب أو الكرك ووجبات بسيطة؛ اسأل عن السعر أولاً.', 'A baqalah sells water, milk, bread and tissues. A cafeteria may serve milk tea or karak and simple meals; ask the price before ordering.'),
      copy('في مكة: فروع بن داود المدرجة رسمياً تشمل أبراج البيت وجبل عمر. في المدينة: ابحث عن فرع طيبة أو الروتانا في المحدد الرسمي، ثم تحقق من مدخل الفرع ومسارك.', 'In Makkah, officially listed BinDawood branches include Abraj Al Bait and Jabal Omar. In Madinah, look up Taiba or Rotana in the official finder, then confirm the entrance and route.'),
      copy('اسأل الفندق عما يشمله الحجز من ماء وغلاية وفطور. استخدم الغلاية للماء فقط وفق تعليماتها؛ لا تستخدمها لطهي الطعام.', 'Ask what water, kettle and breakfast provisions your booking includes. Use a kettle only for water and according to its instructions; do not cook food in it.'),
    ], sources: ['groceries', 'teaReport'],
  },
  {
    id: 'pharmacy', topic: 'shopping', title: copy('أحتاج صيدلية أو مستلزمات بسيطة', 'Find a pharmacy or everyday supplies'),
    takeaway: copy('النهدي والدواء سلاسل معروفة؛ تحقق من الفرع المفتوح قبل المشي.', 'Nahdi and Al-Dawaa are established chains; check the open branch before walking.'),
    steps: [
      copy('استخدم الموقع الرسمي أو ابحث في الخريطة باسم السلسلة ومنطقتك. اسأل الاستقبال عن أقرب مدخل متاح؛ لا نفترض أن كل فرع يعمل 24 ساعة.', 'Use the official website or search maps for the chain and your area. Ask reception for the accessible entrance; not every branch is open 24 hours.'),
      copy('للمستلزمات: اسأل عن لاصقات القدم والمناديل ومنتجات العناية غير المعطرة. اطلب من الصيدلي التحقق من المكونات إذا احتجت منتجاً معيناً.', 'For supplies, ask about blister dressings, tissues and unscented toiletries. Have the pharmacist check ingredients when you need a particular product.'),
      copy('للدواء، اعرض العبوة أو الاسم العلمي والوصفة على الصيدلي. لا تبدّل جرعة أو دواء اعتماداً على تجارب الزوار. للاستشارة الصحية اتصل بـ937.', 'For medicines, show the pack or generic name and prescription to the pharmacist. Do not change medicines or doses based on visitor anecdotes. Call 937 for health advice.'),
    ], sources: ['nahdi', 'dawaa', 'health'],
  },
  {
    id: 'pay-clearly', topic: 'shopping', title: copy('قبل الدفع: اتفق على الإجمالي', 'Before paying, confirm the total'),
    takeaway: copy('اطلب سعراً واضحاً وإيصالاً، خاصة للخدمة التي لا تحمل بطاقة سعر.', 'Ask for a clear total and receipt, especially for an unpriced service.'),
    steps: [
      copy('اسأل عن الحجم والكمية والضريبة وما يشمله السعر. في المغسلة مثلاً: هل الحساب بالكيلو أم بالقطعة؟ ومتى التسليم؟', 'Confirm size, quantity, VAT and what is included. At a laundry, for example: is pricing per kilogram or per item, and when is delivery?'),
      copy('في سيارة الأجرة أو خدمة حمل الحقائب، وضّح الوجهة والإجمالي قبل بدء الخدمة، أو استخدم قناة الحجز الرسمية المناسبة.', 'For a taxi or luggage service, agree the destination and total before the service starts, or use the appropriate official booking channel.'),
      copy('احتفظ بالإيصال وصورة أي عرض. عند مشكلة فندقية، ابدأ بالاستقبال والمشرف، ثم قناة الشكوى الرسمية إذا لم تُحل.', 'Keep the receipt and a copy of the offer. For a hotel problem, contact reception and your supervisor first, then the official complaints channel if unresolved.'),
    ], sources: ['tourism', 'foodReport'],
  },
  {
    id: 'ask-help', topic: 'help', title: copy('مَن أسأل عند الحاجة للمساعدة؟', 'Who should I ask for help?'),
    takeaway: copy('ابدأ بالجهة المناسبة: موظف رسمي، استقبال الفندق، أو مشرف الفوج.', 'Start with the right person: official staff, reception or your group supervisor.'),
    steps: [
      copy('داخل الحرم: قف بمكان آمن خارج مسار الحشود واطلب موظف إرشاد أو رجل أمن رسمي. اعرض بطاقة الفندق ورقم البوابة أو علامة واضحة.', 'Inside the mosque, stop safely outside the crowd flow and ask official guidance staff or security. Show your hotel card and a gate number or clear landmark.'),
      copy('إذا لم تفهم اللغة، اطلب مترجماً وحدد لغتك، أو اعرض إحدى العبارات الكبيرة من قسم «عبارات».', 'If you do not understand, ask for an interpreter and name your language, or show a large phrase from the Phrases section.'),
      copy('لا تسلّم هاتفك مفتوحاً أو وثائقك لشخص يعرض المساعدة دون تحقق من صفته. اطلب من الموظف الرسمي إرشادك للجهة المناسبة.', 'Do not hand an unlocked phone or documents to an unverified helper. Ask identifiable official staff to direct you to the right service.'),
    ], sources: ['emergency', 'health', 'tourism'],
  },
];

export interface VisitorPlan {
  operator: string; plan: string; priceSar?: number; generalGb?: number; days?: number; minutes?: number;
  source: EssentialsSourceId; validUntil: string; note: LocalizedCopy;
}
export const VISITOR_PLANS: VisitorPlan[] = [
  { operator: 'stc', plan: 'Visitor 26', priceSar: 31, generalGb: 6, days: 14, minutes: 60, source: 'stc', validUntil: '2026-12-27', note: copy('الدقائق الدولية لدول محددة؛ تحقق من بلدك. العرض المنشور ينتهي 27 ديسمبر.', 'International destinations are restricted; check your home country. Published offer ends 27 December.') },
  { operator: 'Mobily', plan: 'Visitor 30', priceSar: 34.5, generalGb: 5, days: 14, minutes: 60, source: 'mobily', validUntil: '2026-12-28', note: copy('مثال الباقة الأساسية المنشورة؛ راجع شروط الدقائق قبل الشراء.', 'Published entry-plan example; confirm the included call destinations.') },
  { operator: 'Zain', plan: 'Visitor 40', source: 'zain', validUntil: '2026-12-28', note: copy('الرابط لبطاقة باقة منشورة لدى المشغّل؛ تحقق من توفرها وسعرها الحالي كتابةً قبل الدفع.', 'The link opens an operator product card. Confirm current availability and obtain a written price before paying.') },
];
export interface BudgetExample { item: LocalizedCopy; amount: LocalizedCopy; type: 'retail' | 'estimate'; source: EssentialsSourceId; validUntil: string }
export const BUDGET_EXAMPLES: BudgetExample[] = [
  { item: copy('حليب طازج، 1 لتر', 'Fresh milk, 1 L'), amount: copy('7 ر.س', 'SAR 7'), type: 'retail', source: 'milk', validUntil: '2026-12-28' },
  { item: copy('مياه، 6 عبوات × 1.5 لتر', 'Water, 6 × 1.5 L'), amount: copy('11 ر.س للعبوة المجمعة', 'SAR 11 per multipack'), type: 'retail', source: 'water', validUntil: '2026-12-28' },
  { item: copy('كوب شاي بسيط أو كرك', 'Simple tea or karak, one cup'), amount: copy('خصص نحو 2–6 ر.س', 'Allow roughly SAR 2–6'), type: 'estimate', source: 'teaReport', validUntil: '2026-12-28' },
  { item: copy('وجبة بسيطة لشخص', 'Simple meal for one'), amount: copy('خصص نحو 15–30 ر.س', 'Allow roughly SAR 15–30'), type: 'estimate', source: 'foodReport', validUntil: '2026-12-28' },
];
export function quoteIsCurrent(validUntil: string, now: Date = new Date()): boolean {
  // Offers are dated in Saudi Arabia (UTC+3), including at UTC day boundaries.
  return new Date(now.getTime() + 3 * 60 * 60 * 1000).toISOString().slice(0, 10) <= validUntil;
}

export const PHRASES = [
  { id: 'lost', meaning: copy('أنا تائه وأحتاج مساعدة', 'I am lost and need help'), ar: 'أنا تائه، أحتاج مساعدة من فضلك.', ur: 'میں راستہ بھول گیا ہوں، مجھے مدد چاہیے۔', idn: 'Saya tersesat. Tolong bantu saya.' },
  { id: 'hotel', meaning: copy('أرني الطريق إلى الفندق', 'Please show me the way to my hotel'), ar: 'أرني الطريق إلى هذا الفندق، من فضلك.', ur: 'براہِ کرم اس ہوٹل کا راستہ بتا دیں۔', idn: 'Tolong tunjukkan jalan ke hotel ini.' },
  { id: 'price', meaning: copy('ما السعر الإجمالي؟', 'What is the total price?'), ar: 'كم السعر الإجمالي شامل الضريبة؟', ur: 'ٹیکس سمیت کل قیمت کتنی ہے؟', idn: 'Berapa harga total termasuk pajak?' },
  { id: 'prepaid', meaning: copy('أريد شريحة مسبقة الدفع', 'I want a prepaid SIM'), ar: 'أريد شريحة زائر مسبقة الدفع، وليست مفوترة.', ur: 'مجھے وزیٹر پری پیڈ سم چاہیے، پوسٹ پیڈ نہیں۔', idn: 'Saya mau SIM prabayar untuk pengunjung, bukan pascabayar.' },
  { id: 'tea', meaning: copy('شاي بدون سكر', 'Tea without sugar, please'), ar: 'شاي بدون سكر، من فضلك.', ur: 'براہِ کرم بغیر چینی کی چائے دیں۔', idn: 'Teh tanpa gula, tolong.' },
  { id: 'translator', meaning: copy('أحتاج مترجماً', 'I need an interpreter'), ar: 'أحتاج مترجماً، من فضلك.', ur: 'مجھے مترجم چاہیے۔', idn: 'Saya perlu penerjemah.' },
];
export type PhraseLanguage = 'ar' | 'en' | 'ur' | 'idn';

export function findEssentialsCards(topic: EssentialsTopic, query: string): EssentialsCard[] {
  return ESSENTIALS_CARDS.filter((card) => (query.trim() || card.topic === topic) && matchesAtlasSearch(query, card.title, card.takeaway, card.steps, card.caution));
}

export function findEssentialsExtras(topic: EssentialsTopic, query: string) {
  const show = (section: EssentialsTopic, ...content: unknown[]) => query.trim() ? matchesAtlasSearch(query, ...content) : topic === section;
  const shopping = show('shopping', 'shops maps pharmacy tea prices budget cost BinDawood Nahdi Al Dawaa Makkah Madinah متجر خرائط صيدلية شاي أسعار تكلفة ميزانية بن داود النهدي الدواء مكة المدينة', BUDGET_EXAMPLES);
  return {
    plans: show('connect', 'SIM visitor comparison مقارنة باقات شريحة زائر', VISITOR_PLANS),
    shopping,
    phrases: show('phrases', 'useful phrases languages عبارات مفيدة لغات', PHRASES),
    help: show('help', 'emergency ambulance health hotel tourism telecom help 997 911 937 930 19966 طوارئ إسعاف صحة فندق سياحة اتصالات مساعدة'),
  };
}
