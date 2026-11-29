export type UiLanguage = 'ar' | 'en';

const LANG_STORAGE_KEY = 'umrah_ui_lang';

const DICTIONARY: Record<string, { ar: string; en: string }> = {
  'workspace.title': { ar: 'خطوة بخطوة، على مهل', en: 'One step at a time' },
  'workspace.intro': { ar: 'اختر نسكك وتابع أشواطك. تقدمك محفوظ على هذا الجهاز.', en: 'Choose your ritual and track your laps. Progress stays on this device.' },
  'workspace.tawaf': { ar: 'الطواف', en: 'Tawaf' },
  'workspace.sai': { ar: 'السعي', en: 'Sa’i' },
  'workspace.saved': { ar: 'حفظ تلقائي', en: 'Saved on this device' },
  'workspace.support': { ar: 'إرشاد وتعلّم', en: 'Guidance & learning' },
  'workspace.supportIntro': { ar: 'راجع ما تحتاجه، في الوقت المناسب لك.', en: 'Explore the guidance you need, at your own pace.' },
  'workspace.progress': { ar: 'خطوات عمرتي', en: 'My Umrah steps' },
  'workspace.talbiyah': { ar: 'استمع إلى التلبية', en: 'Listen to Talbiyah' },
  'workspace.details': { ar: 'إرشاد لهذه المرحلة', en: 'Guidance for this stage' },
  'workspace.tawafReading': { ar: 'الدعاء وإرشاد الطواف', en: 'Tawaf supplication & guidance' },
  'workspace.saiReading': { ar: 'إرشاد السعي والاستماع', en: 'Sa’i guidance & audio' },
  'workspace.practice': { ar: 'تدرّب على مواقف العمرة', en: 'Practise Umrah scenarios' },
  'workspace.fiqhTitle': { ar: 'إجابة واضحة، ومصدر تقرؤه', en: 'Clear answers. Sources to explore.' },
  'workspace.fiqhIntro': { ar: 'ابحث حسب الموقف، ثم افتح التفصيل عندما تحتاجه.', en: 'Find your situation, then open the details when you need them.' },
  'workspace.walletTitle': { ar: 'كل ما تحتاجه لرحلتك', en: 'Your everyday travel companion' },
  'workspace.walletIntro': { ar: 'جهّز حقيبتك، واحفظ تصاريحك، واعثر على الأساسيات.', en: 'Prepare your bag, keep your permits and find daily essentials.' },
  'app.tagline': { ar: 'رفيق المعتمر', en: 'Your Umrah companion' },
  'app.supervisor.tagline': { ar: 'بوابة المشرف', en: 'Supervisor portal' },
  'menu.label': { ar: 'قائمة الموقع', en: 'Site menu' },
  'menu.short': { ar: 'القائمة', en: 'Menu' },
  'menu.accessibility': { ar: 'سهولة القراءة والوصول', en: 'Reading & accessibility' },
  'menu.about': { ar: 'عن أبشروا', en: 'About Abshirou' },
  'home.eyebrow': { ar: 'رفيقك في رحلة العمرة', en: 'A companion for your Umrah journey' },
  'home.title': { ar: 'أهلاً بكم في أبشروا', en: 'Welcome to Abshirou' },
  'home.portraitAlt': { ar: 'مصطفى فليفل', en: 'Mostafa Flefel' },
  'home.intro': { ar: 'أنا مصطفى فليفل، أهلاً بكم في «أبشروا»: دليل مناسككم، وعدّاد أشواطكم، ورفيقكم في الحرمين.', en: 'I’m Mostafa Flefel. Welcome to Abshirou: your ritual guide, lap counter and companion in the Haramain.' },
  'home.discover': { ar: 'ماذا ستجد هنا؟', en: 'What will you find here?' },
  'home.features': { ar: 'إرشاد بمصادر تقرؤها، أدوات للطواف والسعي، ودليل للبوابات والخدمات، وحقيبة للتصاريح واحتياجات الرحلة. افتح الموقع قبل السفر لتجهيز استخدامه بدون إنترنت؛ الخرائط والروابط الخارجية تحتاج اتصالاً.', en: 'Guidance with sources to explore, Tawaf and Sa’i tools, gates and services, plus a wallet for permits and everyday needs. Open the site before travelling to prepare it for offline use; external maps and links need a connection.' },
  'home.signature': { ar: 'صحبة طيبة، وخطوات مطمئنة — مصطفى فليفل', en: 'Good company, calmer steps — Mostafa Flefel' },
  // App Shell & Skip Link
  'nav.skip': { ar: 'تخطي إلى المحتوى الرئيسي', en: 'Skip to main content' },
  'app.pilgrim.title': { ar: 'أبشروا مع مصطفى فليفل', en: 'Abshirou with Mostafa Flefel' },
  'app.supervisor.title': { ar: 'أبشروا مع مصطفى فليفل', en: 'Abshirou with Mostafa Flefel' },
  'app.supervisor.subtitle': {
    ar: 'غرناطة للسياحة • ترخيص ١٠٩٤',
    en: 'Granada Tourism • License #1094',
  },
  'app.pilgrim.footer': {
    ar: 'أبشروا — الشيخ مصطفى فليفل (غرناطة للسياحة ترخيص ١٠٩٤) • يعمل بدون إنترنت •',
    en: 'Abshirou — Sheikh Mostafa Flefel (Granada Tourism #1094) • Works Offline •',
  },
  'app.pilgrim.supervisorLink': { ar: 'دخول بوابة المشرفين', en: 'Supervisor Portal' },

  // Pilgrim Navigation (Consolidated 4 Pillars + Abshirou Brand Hub + Tools Popover)
  'nav.rituals': { ar: '🤲 مناسكي', en: '🤲 My Umrah' },
  'nav.fiqh': { ar: '📖 الفقه', en: '📖 Guidance' },
  'nav.packing': { ar: '🧳 حقيبتي', en: '🧳 Wallet' },
  'nav.gates': { ar: '⛩️ الحرمين', en: '⛩️ Haramain' },
  'nav.atlas': { ar: '⛩️ الحرمين', en: '⛩️ Haramain' },
  'nav.abshirou': { ar: '✨ أبشروا', en: '✨ Abshirou' },
  'nav.ziyarat': { ar: '🕌 المزارات والميقات', en: '🕌 Ziyarat & Miqat' },
  'nav.women': { ar: '🧕 فقه المرأة', en: '🧕 Women Fiqh' },
  'nav.more': { ar: '⚙️ الأدوات', en: '⚙️ Tools' },
  'nav.popoverTitle': { ar: 'إعدادات العرض واللغة والوصول', en: 'Display, Language & Accessibility' },
  'nav.mobile.rituals': { ar: 'مناسكي', en: 'My Umrah' },
  'nav.mobile.fiqh': { ar: 'الفقه', en: 'Fiqh' },
  'nav.mobile.packing': { ar: 'حقيبتي', en: 'Wallet' },
  'nav.mobile.gates': { ar: 'الحرمين', en: 'Haramain' },
  'nav.mobile.abshirou': { ar: 'أبشروا', en: 'Abshirou' },
  'nav.mobile.more': { ar: 'المزيد', en: 'More' },

  // Supervisor Navigation (Consolidated 6 Hubs)
  'sup.nav.manifest': { ar: '🚌 الأفواج والتسكين', en: '🚌 Groups & Rooming' },
  'sup.nav.people': { ar: '👥 الأشخاص', en: '👥 People' },
  'sup.nav.gameya': { ar: '💰 الأقساط والجمعية', en: '💰 Installments' },
  'sup.nav.whatsapp': { ar: '💬 الواتساب', en: '💬 WhatsApp' },
  'sup.nav.print': { ar: '🖨️ الطباعة و QR', en: '🖨️ Print & QR' },
  'sup.nav.sos': { ar: '🚨 الطوارئ', en: '🚨 SOS Center' },
  'sup.nav.women': { ar: '🧕 فقه النساء', en: '🧕 Women Guide' },
  'sup.nav.atlas': { ar: '⛩️ أطلس الحرمين', en: '⛩️ Haramain Atlas' },
  'sup.nav.logistics': { ar: '🧳 الخدمات', en: '🧳 Services' },
  'sup.nav.mobile.manifest': { ar: 'الأفواج', en: 'Groups' },
  'sup.nav.mobile.people': { ar: 'الأشخاص', en: 'People' },
  'sup.nav.mobile.gameya': { ar: 'الأقساط', en: 'Payments' },
  'sup.nav.mobile.whatsapp': { ar: 'الواتساب', en: 'WhatsApp' },
  'sup.popoverTitle': { ar: 'عمليات وإعدادات المشرف', en: 'Supervisor Operations & Tools' },

  'sup.sort.label': { ar: 'ترتيب', en: 'Sort by' },
  'sup.sort.due': { ar: 'الأقرب استحقاقاً', en: 'Next due date' },
  'sup.sort.balance': { ar: 'الأعلى متبقياً', en: 'Highest balance' },
  'sup.sort.name': { ar: 'الاسم', en: 'Name' },
  'table.manifest.caption': { ar: 'كشف حضور الباص والمعتمرين للفوج النشط', en: 'Active group passenger manifest' },
  'table.people.caption': { ar: 'سجل الأشخاص الدائم وتاريخ مشاركاتهم', en: 'Pilgrim directory and trip history' },
  'table.gameya.caption': { ar: 'جدول خطط الأقساط والجمعية للفوج النشط', en: 'Active group installment plans' },
  'table.luggage.caption': { ar: 'سجل الأمتعة وتسليم الحقائب', en: 'Luggage and bag delivery register' },
  'guide.atlas.title': { ar: 'الحرمين', en: 'Haramain guide' },
  'guide.atlas.intro': { ar: 'دليل الأماكن والخدمات وطريق العودة لفندقك.', en: 'Find places, services and your route back to the hotel.' },
  'guide.atlas.nav': { ar: 'أقسام دليل الحرمين', en: 'Haramain guide sections' },
  'guide.atlas.explore': { ar: 'دليل الأماكن', en: 'Explore places' },
  'guide.atlas.hotel': { ar: 'العودة للفندق', en: 'Return to hotel' },
  'guide.fiqh.title': { ar: 'الفقه والمصادر', en: 'Guidance & sources' },
  'guide.fiqh.intro': { ar: 'ابحث عن مسألتك أو اختر الأداة التي تحتاجها.', en: 'Find your question or choose a practical tool.' },
  'guide.fiqh.nav': { ar: 'أقسام الفقه والمصادر', en: 'Guidance sections' },
  'guide.fiqh.rulings': { ar: 'المسائل', en: 'Rulings' },
  'guide.fiqh.counter': { ar: 'حاسبة الأشواط', en: 'Lap calculator' },
  'guide.fiqh.etiquette': { ar: 'آداب الصحبة', en: 'Shared etiquette' },
  'guide.fiqh.practice': { ar: 'اختبر معرفتك', en: 'Practice' },
  'guide.fiqh.sources': { ar: 'المصادر والمراجعة', en: 'Sources & review' },
  'guide.fiqh.searchPh': { ar: 'مثال: وضوء، طواف، حيض، ميقات...', en: 'e.g. Wudu, Tawaf, menstruation, Miqat…' },
  'guide.atlas.topics': { ar: 'موضوعات دليل الحرمين', en: 'Haramain topics' },
  'guide.fiqh.topics': { ar: 'موضوعات الفقه', en: 'Guidance topics' },
  'guide.clear': { ar: 'مسح البحث', en: 'Clear search' },
  'guide.empty': { ar: 'لا توجد نتائج مطابقة', en: 'No matching results' },
  'guide.emptyHelp': { ar: 'جرّب كلمة أخرى أو ابحث في جميع الموضوعات.', en: 'Try another term or search all topics.' },
  'guide.searchAll': { ar: 'ابحث في جميع الموضوعات', en: 'Search all topics' },
  // Shared Header Tools
  'tools.sos': { ar: 'طوارئ', en: 'SOS' },
  'tools.senior': { ar: 'وضع كبار السن', en: 'Senior Mode' },
  'tools.seniorActive': { ar: 'خط كبير: مُفعّل', en: 'Large Text: ON' },
  'tools.theme': { ar: 'الوضع الليلي', en: 'Dark Mode' },
  'tools.themeLight': { ar: 'الوضع النهاري', en: 'Light Mode' },
  'tools.wake': { ar: 'منع إغلاق الشاشة', en: 'Keep Screen On' },
  'tools.wakeActive': { ar: 'الشاشة مضاءة ✓', en: 'Screen Awake ✓' },
  'tools.lang': { ar: '🌐 English', en: '🌐 العربية' },
  'tools.netOnline': { ar: 'متصل بالإنترنت ✅', en: 'Online ✅' },
  'tools.netOffline': { ar: 'وضع بدون إنترنت 📴', en: 'Offline Mode 📴' },
  'tools.newGroup': { ar: '➕ فوج جديد', en: '➕ New Group' },
  'tools.settings': { ar: '⚙️ إعدادات الفوج', en: '⚙️ Group Settings' },
  'tools.sync': { ar: '☁️ مزامنة', en: '☁️ Sync' },
  'tools.pinLock': { ar: '🔒 قفل', en: '🔒 Lock' },
  'tools.pilgrimApp': { ar: '🤲 تطبيق المعتمر', en: '🤲 Pilgrim App' },

  // Prayer Bar & Badge
  'prayer.makkahBtn': { ar: '🕋 مكة', en: '🕋 Makkah' },
  'prayer.madinahBtn': { ar: '🕌 المدينة', en: '🕌 Madinah' },
  'prayer.nextLabel': { ar: 'الصلاة القادمة', en: 'Next Prayer' },
  'prayer.nextSunrise': { ar: 'موعد الشروق القادم', en: 'Upcoming Sunrise' },
  'prayer.passed': { ar: '✓ انتهى', en: '✓ Passed' },
  'prayer.upcoming': { ar: 'قادم', en: 'Upcoming' },
  'prayer.tomorrow': { ar: '⏳ غداً', en: '⏳ Tomorrow' },
  'prayer.nextBadge': { ar: '⏳ القادم', en: '⏳ Next' },
  'prayer.gridLabel': { ar: 'مواقيت الصلوات والشروق', en: 'Daily Prayer & Sunrise Times' },
  'prayer.scheduleToggle': { ar: '📅 جدول المواقيت الـ 6 لليوم', en: '📅 Today’s 6 Prayer & Sunrise Times' },
  'quick.title': { ar: '⚡ مواقف فورية داخل الحرم', en: '⚡ Quick Help Inside Al-Haram' },
  'quick.lost': { ar: '🆘 ضعت / أقرب بوابة', en: '🆘 Lost / Nearest Gate' },
  'quick.wudu': { ar: '💧 انتقض وضوئي بالطواف', en: '💧 Wudu Broke Mid-Tawaf' },
  'quick.miqat': { ar: '✈️ تجاوزت الميقات', en: '✈️ Missed Miqat Alert' },
  'quick.cart': { ar: '♿ عربة / كرسي نُسك', en: '♿ Wheelchair / Cart' },
  'atlas.filter.ziyarat': { ar: '🕌 المزارات والميقات', en: '🕌 Ziyarat & Miqat' },
  'atlas.filter.services': { ar: '🎁 الخدمات', en: '🎁 Services' },
  'fiqh.unifiedTitle': { ar: '📖 موسوعة الفقه وأحكام المعتمرة (موثقة بالأدلة)', en: '📖 Referenced Fiqh & Women’s Umrah Rulings' },
  'fiqh.searchLabel': { ar: 'ابحث في المسائل الفقهية وأحكام المرأة:', en: 'Search Fiqh & Women’s rulings:' },
  'fiqh.filter.all': { ar: '📚 الكل', en: '📚 All' },
  'fiqh.filter.ihram': { ar: '✈️ الإحرام والميقات', en: '✈️ Ihram & Miqat' },
  'fiqh.filter.tawaf': { ar: '🕋 الطواف والسعي', en: '🕋 Tawaf & Sa’i' },
  'fiqh.filter.women': { ar: '🧕 فقه المرأة', en: '🧕 Women Fiqh' },
  'sup.whatsapp.subTabs.posts': { ar: '💬 منشورات الواتساب (موجهة بالمرحلة)', en: '💬 Stage Broadcasts' },
  'sup.whatsapp.subTabs.women': { ar: '🧕 إرشاد الأخوات والروضة', en: '🧕 Women & Rawdah' },
  'sup.whatsapp.subTabs.atlas': { ar: '⛩️ مرجع البوابات والمزارات', en: '⛩️ Gates & Ziyarat Reference' },
  'badge.cardTitle': { ar: 'بطاقة معتمر رقمية', en: 'Digital Pilgrim Badge' },
  'badge.editBtn': { ar: '✏️ تعديل بياناتي', en: '✏️ Edit Profile' },
  'badge.hotelLabel': { ar: 'الفندق بمكة:', en: 'Makkah Hotel:' },
  'badge.roomLabel': { ar: 'رقم الغرفة:', en: 'Room No.:' },
  'badge.busLabel': { ar: 'رقم الباص:', en: 'Bus No.:' },
  'badge.supPhoneLabel': { ar: 'هاتف المشرف:', en: 'Supervisor Phone:' },
  'badge.taxiBtn': { ar: '🚕 كارت التاكسي والأمن', en: '🚕 Taxi & Security Card' },
  'badge.nusukBtn': { ar: '📲 تصريح نُسك', en: '📲 Nusuk Permits' },
  'badge.accountBtn': { ar: '💳 حسابي وأقساطي', en: '💳 My Installments' },
  'badge.certBtn': { ar: '📜 الشهادة', en: '📜 Certificate' },
  'sos.cardTitle': { ar: '🚨 نداء الطوارئ ونقطة التجمع', en: '🚨 SOS Emergency & Meeting Point' },
  'sos.cardBadge': { ar: 'GPS + واتساب', en: 'GPS + WhatsApp' },
  'sos.cardDesc': {
    ar: 'إذا ضللت الطريق في الحرم، قف عند أقرب باب مرقم أو عمود مميز، واضغط الزر لإرسال موقعك الجغرافي للمشرف وإظهار بطاقة الفندق لرجل الأمن.',
    en: 'If you get lost inside the Haram, stand near the nearest numbered gate or pillar and tap below to send your GPS coordinates to your supervisor.',
  },
  'sos.meetingLabel': { ar: 'نقطة التجمع المعتمدة لفوجكم:', en: 'Group Meeting Point:' },
  'sos.triggerBtn': { ar: '🆘 أنا تائه — إرسال موقعي للمشرف', en: '🆘 Lost — Send My Location to Supervisor' },
  'sos.callBtn': { ar: '📞 اتصال مباشر', en: '📞 Call Supervisor' },

  // Rituals (Talbiyah, Tawaf, Sai, Focus)
  'talbiyah.title': {
    ar: '🔊 التلبية النبوية (من الميقات حتى بدء الطواف)',
    en: '🔊 Prophetic Talbiyah (Miqat until Tawaf)',
  },
  'talbiyah.badge': { ar: 'سُنّة الإحرام المؤكدة', en: 'Confirmed Ihram Sunnah' },
  'talbiyah.playBtn': { ar: 'تشغيل التلبية بالتكرار التلقائي', en: 'Play Talbiyah Loop' },
  'talbiyah.pauseBtn': { ar: 'إيقاف التلبية النبوية', en: 'Pause Talbiyah' },
  'talbiyah.stopBtn': { ar: '⏹️ إيقاف', en: '⏹️ Stop' },
  'tawaf.title': { ar: 'عداد الطواف', en: 'Tawaf counter' },
  'tawaf.reset': { ar: 'إعادة', en: 'Reset' },
  'tawaf.hint': {
    ar: 'الشوط الحالي (يبدأ وينتهي بمحاذاة الحجر الأسود — الكعبة عن يسارك)',
    en: 'Current Lap (Start/End aligned with Black Stone — Kaaba on your left)',
  },
  'tawaf.nextBtn': { ar: '✅ إتمام الشوط', en: '✅ Complete Lap' },
  'tawaf.ruknBtn': { ar: '📍 دعاء الركن اليماني', en: '📍 Yamani Corner Dua' },
  'tawaf.doubtBtn': {
    ar: '⚖️ نسيت عدد الأشواط؟',
    en: '⚖️ Forgot lap count?',
  },
  'tawaf.focusBtn': { ar: 'فتح وضع التركيز', en: 'Open focus mode' },
  'sai.title': { ar: 'عداد السعي', en: 'Sa’i counter' },
  'sai.nextBtn': { ar: '✅ إتمام الشوط', en: '✅ Complete Lap' },
  'sai.safaBtn': { ar: '⛰️ ذكر الوقوف على الصفا والمروة (صحيح مسلم)', en: '⛰️ Dhikr on Safa & Marwah (Sahih Muslim)' },
  'sai.focusBtn': { ar: 'فتح وضع التركيز', en: 'Open focus mode' },

  // Atlas, Ziyarat & Gates Headers & Filters
  'atlas.title': {
    ar: '⛩️ أطلس أبواب الكعبة والحرمين الشريفين ومنافعهما (بالصور الحقيقية)',
    en: '⛩️ Al-Haramain Gates, Kaaba Zones & Services Atlas (Real Photos)',
  },
  'atlas.badge': { ar: 'مكة المكرمة + المدينة المنورة', en: 'Makkah + Madinah' },
  'atlas.intro': {
    ar: 'تعرّف بالصور الواقعية على باب الكعبة المشرفة والملتزم وحِجر إسماعيل والمسعى، وأهم بوابات المسجد الحرام والمسجد النبوي، مع شرح كل الخدمات والمنافع المجانية المتاحة لخدمة المعتمر وكبار السن.',
    en: 'Explore real photography of the Kaaba zones, Masa, and numbered gates across Makkah & Madinah, along with free wheelchairs, Zamzam stations, clinics, and accessibility services.',
  },
  'atlas.filter.all': { ar: '🕌 الكل', en: '🕌 All' },
  'atlas.filter.kaaba': { ar: '🕋 الكعبة والمسعى', en: '🕋 Kaaba & Masa' },
  'atlas.filter.makkah': { ar: '🚪 بوابات مكة', en: '🚪 Makkah Gates' },
  'atlas.filter.madinah': { ar: '🌴 المدينة والروضة', en: '🌴 Madinah & Rawdah' },
  'atlas.benefitsTitle': {
    ar: '🎁 الخدمات والمنافع المجانية وفضائل العبادة داخل الحرمين',
    en: '🎁 Free Services, Senior Accessibility & Blessings Inside Al-Haramain',
  },
  'atlas.benefitsBadge': { ar: 'اغتنمها في رحلتك', en: 'Essential Pilgrim Benefits' },
  'ziyarat.miqatTitle': { ar: '🧭 دليل الميقات حسب مسار سفرك', en: '🧭 Miqat Guide by Travel Route' },
  'ziyarat.miqatBadge': { ar: 'طيران / باص / قطار الحرمين', en: 'Flight / Bus / Haramain Train' },
  'ziyarat.madinahHeading': { ar: '🌴 مزارات المدينة المنورة', en: '🌴 Madinah Historical Ziyarat Sites' },
  'ziyarat.makkahHeading': { ar: '🕋 معالم مكة المكرمة', en: '🕋 Makkah Landmarks & Shrines' },
  'ziyarat.fieldTitle': {
    ar: '🏛️ إرشادات ميدانية رسمية بالحرمين والمطار (العربات، زمزم، والضياع)',
    en: '🏛️ Official Field Guides (Wheelchairs, Zamzam Rules & Lost Item Protocol)',
  },
  'ziyarat.fieldBadge': { ar: 'مصادر رسمية موثقة', en: 'Verified Official Guidance' },

  // Gates & Compass
  'gates.title': { ar: 'العودة لفندقك في مكة', en: 'Return to your Makkah hotel' },
  'gates.atlasBtn': { ar: '⛩️ أطلس كل الأبواب والمنافع بالصور', en: '⛩️ Full Photo Atlas' },
  'gates.hotelLabel': { ar: 'اختر منطقة فندق إقامتك:', en: 'Select Your Hotel Area:' },
  'compass.btn': { ar: '🧭 أقرب بوابة لموقعي', en: '🧭 Find my nearest gate' },

  // Supervisor Atlas & Filters
  'sup.atlas.title': {
    ar: '⛩️ الدليل المصوّر لأبواب الحرمين ومنافعهما والمعالم (مرجع المشرف)',
    en: '⛩️ Al-Haramain Gates, Services & Ziyarat Photo Reference (Supervisor)',
  },
  'sup.atlas.badge': { ar: 'صور حقيقية لمكة والمدينة', en: 'Authentic Makkah & Madinah Photos' },
  'sup.atlas.filter.all': { ar: '🕌 الكل', en: '🕌 All' },
  'sup.atlas.filter.makkah': { ar: '🕋 مكة وأبوابها', en: '🕋 Makkah & Gates' },
  'sup.atlas.filter.madinah': { ar: '🌴 المدينة والروضة', en: '🌴 Madinah & Rawdah' },
  'sup.atlas.filter.ziyarat': { ar: '⛰️ المزارات والمشاعر', en: '⛰️ Ziyarat Sites' },
  'sup.atlas.benefitsTitle': {
    ar: '🎁 منافع وخدمات الحرمين الشريفين للمعتمرين',
    en: '🎁 Free Al-Haramain Services & Pilgrim Support',
  },

  // Fiqh, Women Fiqh, Packing, Currency & Taxi (Deep i18n)
  'fiqh.doubtTitle': {
    ar: '⚖️ حاسبة الشك في عدد أشواط الطواف والسعي',
    en: "⚖️ Tawaf / Sa'i Lap Uncertainty Calculator",
  },
  'fiqh.doubtBadge': { ar: 'قاعدة: البناء على اليقين', en: 'Rule: Build on Certainty' },
  'fiqh.doubtLabel1': { ar: 'شككت هل طفت:', en: 'Unsure if I completed:' },
  'fiqh.doubtLabel2': { ar: 'أم:', en: 'or:' },
  'fiqh.doubtBtn': { ar: 'احسب الحكم الشرعي', en: 'Calculate Fiqh Ruling' },
  'fiqh.rulingsTitle': {
    ar: '📖 مسائل فقهية شائعة وجبر النواقص (مع الأدلة)',
    en: '📖 Common Umrah Fiqh Issues & Remedies (With Evidence)',
  },
  'fiqh.roommateTitle': {
    ar: '🤝 ميثاق السكن المشترك وأخلاق رفقاء الغرفة',
    en: '🤝 Shared Room Charter & Pilgrim Etiquette',
  },
  'fiqh.roommateBadge': { ar: 'آداب الصحبة في العمرة', en: 'Travel Companionship Ethics' },
  'women.title': {
    ar: '🧕 دليل فقه وأحكام المرأة في العمرة والزيارة',
    en: "🧕 Women's Fiqh in Umrah & Madinah Visits",
  },
  'women.badge': { ar: 'مستخلص من «دليل المعتمر»', en: 'Verified Scholarly Rulings' },
  'women.intro': {
    ar: 'أحكام موثقة للمرأة المعتمرة (الحيض عند الميقات، الاستحاضة، النقاب والسدل، وتخصيص الألوان)، وفق فتاوى كبار العلماء مع الإشارة للمعتبر من الخلاف في مسائل الزيارة.',
    en: 'Verified rulings for female pilgrims (menstruation at Miqat, istihadah spotting, niqab/gloves alternatives, hair trimming, and visiting Al-Rawdah).',
  },
  'women.searchLabel': { ar: 'ابحثي في أحكام المرأة:', en: "Search women's fiqh topics:" },
  'packing.title': {
    ar: '🧳 مؤشر جاهزية حقيبة المعتمر (محفوظ تلقائياً)',
    en: '🧳 Pilgrim Packing Readiness Tracker (Auto-Saved)',
  },
  'packing.resetBtn': { ar: '🔄 إعادة تعيين', en: '🔄 Reset Checklist' },
  'packing.pctLabel': { ar: 'نسبة اكتمال تجهيز أغراض الرحلة:', en: 'Trip packing readiness progress:' },
  'packing.docsTitle': { ar: '📄 وثائق السفر والتصاريح', en: '📄 Travel Documents & Permits' },
  'packing.requiredBadge': { ar: 'إلزامي', en: 'Mandatory' },
  'packing.menTitle': { ar: '👔 حقيبة إحرام الرجال', en: "👔 Men's Ihram Essentials" },
  'packing.womenTitle': { ar: '🧕 حقيبة المعتمرة', en: "🧕 Women's Ihram Essentials" },
  'packing.healthTitle': { ar: '🧼 الصحة والعناية (بدون عطر)', en: '🧼 Health & Fragrance-Free Hygiene' },
  'packing.dailyTitle': { ar: '🕌 مستلزمات الحرم اليومية', en: '🕌 Daily Al-Haramain Essentials' },
  'packing.nusukTitle': {
    ar: '📲 محفظة لقطات تصاريح نُسك (تعمل أوفلاين)',
    en: '📲 Offline Nusuk Permit Screenshot Wallet',
  },
  'packing.nusukBadge': { ar: 'حفظ محلي', en: 'Saved Locally' },
  'packing.nusukIntro': {
    ar: 'ارفع لقطات شاشة واضحة لباركود تصريح العمرة أو الروضة من تطبيق «نُسك» لتصل إليها فوراً عند ضعف الشبكة داخل الحرم (مع إبقاء التطبيق الأصلي جاهزاً ورفع سطوع الشاشة).',
    en: 'Upload clear QR screenshots of your Umrah or Rawdah Nusuk permits for instant offline access inside Al-Haramain.',
  },
  'packing.umrahPermit': { ar: '🕋 تصريح العمرة', en: '🕋 Umrah Permit' },
  'packing.rawdahPermit': { ar: '🕌 تصريح الروضة الشريفة', en: '🕌 Rawdah Permit' },
  'packing.uploadUmrah': { ar: '📤 رفع لقطة تصريح العمرة', en: '📤 Upload Umrah Screenshot' },
  'packing.uploadRawdah': { ar: '📤 رفع لقطة تصريح الروضة', en: '📤 Upload Rawdah Screenshot' },
  'gates.currencyTitle': { ar: '💱 محول العملات (بسعر قابل للتعديل)', en: '💱 Currency Converter (Editable Rate)' },
  'gates.sarLabel': { ar: 'المبلغ بالريال السعودي (SAR):', en: 'Amount in Saudi Riyal (SAR):' },
  'gates.rateLabel': { ar: 'سعر الصرف (1 ريال = ج.م):', en: 'Exchange Rate (1 SAR = EGP):' },
  'gates.egpBox': { ar: 'بالجنيه المصري (EGP)', en: 'In Egyptian Pounds (EGP)' },
  'gates.usdBox': { ar: 'بالدولار الأمريكي (USD)', en: 'In US Dollars (USD)' },
  'gates.taxiTitle': { ar: '🚕 الأسعار الاسترشادية لسيارات الأجرة والنقل', en: '🚕 Official Reference Taxi & Transit Fares' },
  'gates.taxiBadge': { ar: 'حماية من الاستغلال', en: 'Fair-Fare Protection' },
  'gates.officialTitle': { ar: '🏛️ دليل الجهات الرسمية وأرقام الطوارئ بالمملكة', en: '🏛️ Official Saudi Authorities & 24/7 Hotlines' },
  'gates.officialBadge': { ar: 'مصادر موثوقة 24/7', en: 'Verified 24/7 Hotlines' },
  'focus.audioBtn': { ar: '🔊 استمع', en: '🔊 Listen' },
  'focus.undoBtn': { ar: '↩️ تراجع شوط', en: '↩️ Undo Lap' },
  'focus.sosBtn': { ar: '🆘 أنا تائه', en: '🆘 SOS' },

  // Supervisor Mission Control Dashboard
  'sup.metric.activeGroup': { ar: 'الفوج النشط حالياً', en: 'Active Group' },
  'sup.metric.pilgrims': { ar: 'المعتمرون وكشف الحافلة', en: 'Pilgrims & Bus Boarding' },
  'sup.metric.collected': { ar: 'المحصل من باقات السداد', en: 'Installments Collected' },
  'sup.metric.sos': { ar: 'بلاغات التائهين النشطة', en: 'Active SOS Alerts' },
  'sup.board.title': { ar: '🗂️ لوحة إدارة الأفواج المتزامنة والمتتابعة', en: '🗂️ Multi-Group Operations Board' },
  'sup.board.pullBtn': { ar: '☁️ سحب من السحابة (D1)', en: '☁️ Pull from Cloud (D1)' },
  'sup.manifest.title': { ar: '🚌 كشف حضور باص الفوج النشط + روابط QR', en: '🚌 Bus Manifest & Pilgrim QR Links' },
  'sup.manifest.boardAll': { ar: '✅ تأكيد ركوب الجميع', en: '✅ Board All' },
  'sup.manifest.exportCsv': { ar: '📊 تصدير سجل الفوج (Excel .xlsx)', en: '📊 Export Group Excel (.xlsx)' },
  'sup.rooming.title': { ar: '🏨 محرك تسكين الغرف (بضوابط الفصل والسعة)', en: '🏨 Rooming Engine (Gender & Capacity Guard)' },
  'sup.people.title': { ar: '👥 سجل المعتمرين', en: '👥 Pilgrim directory' },
  'sup.gameya.title': { ar: '💰 خطط الأقساط المرنة والجمعية', en: '💰 Flexible Installments & Gam’eya Plans' },
  'sup.whatsapp.title': { ar: '💬 منشورات الواتساب المحدثة (7 مراحل)', en: '💬 WhatsApp Broadcast Hub (7 Phases)' },
  'sup.print.title': { ar: '🖨️ مركز الطباعة النظيفة وأكواد QR الحقيقية', en: '🖨️ Clean Print Center & Scannable QR' },
  'sup.sos.title': { ar: '🚨 غرفة متابعة بلاغات التائهين (GPS + خرائط)', en: '🚨 SOS Tracking Room (GPS & Maps)' },
  'sup.sos.pullBtn': { ar: '☁️ تحديث من D1', en: '☁️ Pull D1 Alerts' },
  'sup.women.title': { ar: '🧕 لوحة تنسيق شؤون الأخوات وزيارة الروضة الشريفة', en: '🧕 Women Affairs & Al-Rawdah Coordination' },
  'sup.luggage.title': { ar: '🧳 نظام فرز وتوصيل أمتعة الفوج (بعدادات حية)', en: '🧳 Group Luggage Sorting & QR Tags' },
  'sup.medical.title': { ar: '♿ السجل الطبي ورعاية كبار السن', en: '♿ Medical Care & Senior Mobility Registry' },
  'sup.col.passport': { ar: 'الجواز', en: 'Passport' },
  'sup.col.room': { ar: 'الغرفة', en: 'Room' },
  'sup.col.nusuk': { ar: 'نُسك', en: 'Nusuk' },
  'sup.col.bus': { ar: 'الباص', en: 'Bus' },
  'sup.col.actions': { ar: 'إجراءات', en: 'Actions' },
  'sup.col.phone': { ar: 'الهاتف', en: 'Phone' },
  'sup.col.health': { ar: 'الصحة', en: 'Health' },
  'sup.col.trips': { ar: 'الرحلات', en: 'Trips' },
  'sup.col.plan': { ar: 'الخطة', en: 'Plan' },
  'sup.col.total': { ar: 'الإجمالي والتقدم', en: 'Total & Progress' },
  'sup.col.paidRemaining': { ar: 'المسدد / المتبقي', en: 'Paid / Left' },
  'sup.col.nextDue': { ar: 'القادم والاستحقاق', en: 'Next Due' },
  'sup.col.status': { ar: 'الحالة', en: 'Status' },
  'sup.col.pilgrim': { ar: 'المعتمر', en: 'Pilgrim' },
  'sup.col.dueDate': { ar: 'الاستحقاق', en: 'Due Date' },
  'sup.col.dueAmount': { ar: 'المطلوب', en: 'Due' },
  'sup.col.paidAmount': { ar: 'المسدد', en: 'Paid' },
  'sup.col.pilgrimName': { ar: 'اسم المعتمر', en: 'Pilgrim Name' },
  'sup.col.name': { ar: 'الاسم', en: 'Name' },
  'sup.col.subscriber': { ar: 'المشترك', en: 'Subscriber' },
  'sup.col.bagCode': { ar: 'كود الحقيبة', en: 'Bag Code' },
  'sup.col.update': { ar: 'تحديث', en: 'Update' },
  'sup.btn.addPilgrim': { ar: '➕ إضافة معتمر', en: '➕ Add Pilgrim' },
  'sup.btn.openRoom': { ar: '➕ فتح غرفة', en: '➕ Open Room' },
  'sup.btn.assignRoom': { ar: '🏨 تسكين معتمر', en: '🏨 Assign Room' },
  'sup.btn.addPerson': { ar: '➕ إضافة شخص للسجل', en: '➕ Add Person' },
  'sup.btn.addMember': { ar: '➕ إضافة مشترك', en: '➕ Add Subscriber' },
  'sup.btn.printAgreement': { ar: '🖨️ طباعة إقرار سداد', en: '🖨️ Print Agreement' },
  'sup.btn.exportGameyaCsv': { ar: '📊 تصدير كشف الأقساط Excel (.xlsx)', en: '📊 Export Installments Excel (.xlsx)' },
  'sup.btn.addSos': { ar: '🆘 تسجيل بلاغ نشط', en: '🆘 Log Active SOS' },
  'sup.btn.addBag': { ar: '➕ إضافة حقيبة', en: '➕ Add Bag' },
  'sup.btn.printLuggage': { ar: '🖨️ طباعة بطاقات الأمتعة + QR', en: '🖨️ Print Bag QR Tags' },
  'sup.btn.addMed': { ar: '➕ إضافة حالة طبية', en: '➕ Add Medical Case' },
  'sup.filter.all': { ar: 'الكل', en: 'All' },
  'sup.filter.overdue': { ar: '⚠️ متأخر', en: '⚠️ Overdue' },
  'sup.filter.active': { ar: '⏳ قيد السداد', en: '⏳ Active' },
  'sup.filter.paid': { ar: '✅ مكتمل', en: '✅ Paid' },
  'sup.filter.rosca': { ar: '🔄 جمعية بالأدوار', en: '🔄 Rotating ROSCA' },
  'sup.search.manifest': { ar: 'بحث سريع في الكشف:', en: 'Quick Manifest Search:' },
  'sup.search.manifestPh': { ar: 'ابحث بالاسم أو الجواز أو رقم الغرفة...', en: 'Search by name, passport, or room...' },
  'sup.search.people': { ar: 'بحث في سجل الأشخاص:', en: 'Search People Directory:' },
  'sup.search.peoplePh': { ar: 'ابحث بالاسم، رقم الجواز، أو الهاتف...', en: 'Search by name, passport, or phone...' },
  'sup.search.gameyaPh': { ar: '🔍 ابحث باسم المشترك أو رقم الهاتف...', en: '🔍 Search by subscriber name or phone...' },
  'sup.badge.multiGroup': { ar: 'إدارة عدة أفواج معاً وتجهيز الفوج التالي', en: 'Manage concurrent groups & prepare the next trip' },
  'sup.badge.roomGuard': { ar: 'يمنع الخلط غير العائلي وتجاوز السعة', en: 'Prevents mixed non-family & over-capacity rooms' },
  'sup.badge.gamSummary': { ar: '6 خطط سداد + دفعات جزئية + سجل إيصالات', en: '6 plans + partial payments + verified receipts' },
  'sup.badge.waAuto': { ar: 'تترتب تلقائياً حسب مرحلة الفوج الحالية', en: 'Auto-ordered by active group stage' },
  'sup.link.visitorAtlas': { ar: '⛩️ دليل الحرمين والزوار (تطبيق المعتمر) ↗', en: '⛩️ Haramain Visitor Atlas (Pilgrim App) ↗' },
  'sup.link.womenFiqh': { ar: '📖 مرجع فقه المعتمرة الكامل ↗', en: "📖 Full Women's Fiqh Reference ↗" },
  'sup.popover.displaySec': { ar: 'العرض والأمان', en: 'Display & Security' },
  'sup.popover.syncSec': { ar: 'المزامنة والنسخ الاحتياطي', en: 'Cloud Sync & Backup' },
  'sup.popover.pinSetup': { ar: '🔒 تفعيل قفل الخصوصية (PIN)', en: '🔒 Set Privacy PIN Lock' },
  'sup.popover.pinLockNow': { ar: '🔐 قفل الشاشة الآن', en: '🔐 Lock Screen Now' },
  'sup.popover.exportJson': { ar: '💾 تصدير JSON', en: '💾 Export JSON' },
  'sup.popover.restoreJson': { ar: '📤 استعادة JSON', en: '📤 Restore JSON' },
  'sup.popover.resetDemo': { ar: '🔄 استعادة البيانات الافتراضية', en: '🔄 Reset Demo Data' },
  'sup.lug.total': { ar: 'الإجمالي', en: 'Total' },
  'sup.lug.bus': { ar: 'بالحافلة', en: 'On Bus' },
  'sup.lug.lobby': { ar: 'ببهو الاستقبال', en: 'Hotel Lobby' },
  'sup.lug.rooms': { ar: 'سُلّمت للغرف', en: 'Delivered' },
  'sup.sos.officialTitle': { ar: '🏛️ أرقام الطوارئ ومنصات المملكة الرسمية', en: '🏛️ Official Saudi Emergency & Nusuk Hotlines' },
  'tools.whatsappSheikh': { ar: '💬 واتساب الشيخ', en: '💬 WhatsApp Sheikh' },
  'tools.a11yBtn': { ar: '♿ الوصول', en: '♿ Access' },
  'tools.settingsBtn': { ar: '⚙️ الإعدادات', en: '⚙️ Settings' },
  'prefs.a11yTitle': { ar: '♿ خيارات سهولة الوصول والقراءة', en: '♿ Accessibility & Reading Options' },
  'prefs.a11yIntro': {
    ar: 'خيارات مخصصة لتكبير الخط وثبات الشاشة وتقليل الحركة، مفصولة بالكامل عن شريط الأدوات والتنقل.',
    en: 'Dedicated controls for large text, screen wake lock, and reduced motion—separated cleanly from toolbars and navigation.',
  },
  'prefs.seniorDesc': {
    ar: 'تكبير حجم النصوص والأزرار وأدعية الطواف لتسهيل القراءة داخل الحرم.',
    en: 'Increase font scale, buttons, and supplication typography for easier reading.',
  },
  'prefs.wakeDesc': {
    ar: 'إبقاء شاشة الهاتف مضاءة تلقائياً أثناء الطواف والسعي دون قفل.',
    en: 'Keep screen awake automatically while tracking Tawaf and Sa’i.',
  },
  'prefs.motionLabel': { ar: 'تقليل الحركة والتأثيرات', en: 'Reduce Animations' },
  'prefs.motionActive': { ar: 'تقليل الحركة: مُفعّل ✓', en: 'Reduced Motion: ON ✓' },
  'prefs.motionDesc': {
    ar: 'تعطيل الانزلاق والحركات البصرية لراحة العين والحساسية البصرية.',
    en: 'Disable slide transitions and motion effects for calmer visual comfort.',
  },
  'prefs.contrastLabel': { ar: 'وضع التباين العالي للشمس', en: 'High-Contrast Glare Mode' },
  'prefs.contrastActive': { ar: 'تباين عالٍ: مُفعّل ✓', en: 'High Contrast: ON ✓' },
  'prefs.contrastDesc': {
    ar: 'زيادة وضوح الحدود والنصوص لقراءة أوضح تحت أشعة الشمس في صحن المطاف.',
    en: 'Sharpen borders and text contrast for outdoor sunlight readability.',
  },
  'prefs.supA11yIntro': {
    ar: 'خيارات مخصصة لتكبير الخط وزيادة التباين وتقليل الحركة في غرفة عمليات المشرف.',
    en: 'Dedicated controls for large text, outdoor contrast, and reduced motion in Supervisor Mission Control.',
  },
  'prefs.supSeniorDesc': {
    ar: 'تكبير حجم النصوص والجداول والأزرار لتسهيل إدارة الأفواج ميدانياً.',
    en: 'Increase font scale, tables, and buttons for easier field operations.',
  },
  'prefs.themeAuto': { ar: '🌓 تلقائي (النظام)', en: '🌓 Auto (System)' },
  'prefs.themeLightBtn': { ar: '☀️ نهاري', en: '☀️ Light' },
  'prefs.themeDarkBtn': { ar: '🌙 ليلي', en: '🌙 Dark' },
  'prefs.settingsTitle': { ar: '⚙️ إعدادات التطبيق والعرض', en: '⚙️ Display & App Settings' },
  'prefs.supSettingsTitle': { ar: '⚙️ إعدادات المشرف والعرض والأمان', en: '⚙️ Supervisor Display, Group & Security Settings' },
  'prefs.displaySec': { ar: 'المظهر واللغة', en: 'Appearance & Language' },
  'prefs.offlineTitle': { ar: 'العمل بدون إنترنت والتخزين', en: 'Offline Access & Device Storage' },
  'prefs.offlineChecking': { ar: 'جارٍ التحقق من ملفات التطبيق...', en: 'Checking offline app files…' },
  'prefs.offlinePhotos': { ar: 'تتوفر الصور بدون إنترنت بعد فتحها أثناء الاتصال، أو يمكنك تنزيلها مسبقاً بضغطة واحدة.', en: 'Photos work offline after viewing them online, or you can pre-save the full photo pack below.' },
  'prefs.offlineCheck': { ar: 'تحقّق مجدداً', en: 'Check Again' },
  'prefs.offlineCachePhotos': { ar: '📥 حفظ جميع الصور أوفلاين (23 صورة)', en: '📥 Save All Photos Offline (23)' },
  'prefs.themeTitle': { ar: 'مظهر الشاشة (نهاري / ليلي)', en: 'Color Theme (Light / Dark)' },
  'prefs.themeDesc': {
    ar: 'التبديل بين الوضع النهاري الواضح والوضع الليلي المريح للإضاءة المنخفضة.',
    en: 'Switch between high-contrast Light mode and low-glare Dark mode.',
  },
  'prefs.langTitle': { ar: 'لغة التطبيق والاتجاه', en: 'Interface Language & Direction' },
  'prefs.langDesc': {
    ar: 'تغيير لغة الواجهة واتجاه القراءة بالكامل (العربية RTL / English LTR).',
    en: 'Switch complete interface language and layout direction (Arabic RTL / English LTR).',
  },
  'prefs.profileSec': { ar: 'بيانات المعتمر والرحلة', en: 'Pilgrim Card & Group Info' },
  'prefs.profileBtn': { ar: '✏️ تعديل بياناتي وبطاقة الفوج', en: '✏️ Edit Pilgrim Profile & Group Card' },
  'sup.popoverNavTitle': { ar: 'أقسام لوحة المشرف الإضافية', en: 'Additional Supervisor Views' },
  'sup.nav.moreMobile': { ar: 'المزيد', en: 'More' },
  'sup.prefs.groupTabBtn': { ar: '🚌 تعديل إعدادات الفوج النشط', en: '🚌 Active Group Settings' },
  'sup.prefs.securitySyncSec': { ar: 'الأمان والمزامنة والنسخ الاحتياطي', en: 'Privacy Lock, Cloud Sync & Backups' },
  'sup.prefs.saveSyncToken': { ar: 'حفظ رمز المزامنة', en: 'Save Sync Token' },
  'sup.prefs.dangerZone': { ar: '⚠️ منطقة الخطر (إعادة الضبط)', en: '⚠️ Danger Zone (Factory Reset)' },
  'sos.whatsappBtn': { ar: '💬 واتساب مباشر للشيخ', en: '💬 Direct WhatsApp' },
  'brand.zoomAvatarAria': {
    ar: 'تكبير صورة الشيخ مصطفى فليفل في المسجد النبوي',
    en: 'Zoom photo of Sheikh Mostafa Flefel at Masjid an-Nabawi',
  },
  'brand.openHubBtn': {
    ar: '✨ صفحة أبشروا والتواصل المباشر',
    en: '✨ Abshirou Hub & Direct Contact',
  },

  // Comprehensive Modal, Form, Stepper & Quiz i18n Coverage
  'common.close': { ar: 'إغلاق', en: 'Close' },
  'common.cancel': { ar: 'إلغاء', en: 'Cancel' },
  'common.ok': { ar: 'حسناً', en: 'OK' },
  'common.listen': { ar: '🔊 استمع', en: '🔊 Listen' },
  'stepper.title': { ar: '🧭 تذكير ذاتي بخطوات العمرة (5 مراحل)', en: '🧭 5-Step Personal Umrah Checklist' },
  'stepper.s1': { ar: '1. الإحرام والميقات', en: '1. Ihram & Miqat' },
  'stepper.s2': { ar: '2. الطواف (7 أشواط)', en: '2. Tawaf (7 Laps)' },
  'stepper.s3': { ar: '3. ركعتا المقام وزمزم', en: '3. Maqam Prayer & Zamzam' },
  'stepper.s4': { ar: '4. السعي (7 أشواط)', en: "4. Sa'i (7 Laps)" },
  'stepper.s5': { ar: '5. الحلق/التقصير والشهادة', en: '5. Halq/Taqsir & Certificate' },
  'sai.herwalaTitle': { ar: '🟢 الهرولة بين العلمين الأخضرين:', en: '🟢 Brisk Walk Between Green Lights (Men Only):' },
  'sai.herwalaDesc': {
    ar: 'يُسن للرجال فقط الإسراع الخفيف بين العمودين المضيئين بالأخضر، أما النساء فيمشين بسكينة كالمعتاد.',
    en: 'Sunnah for men only to walk briskly between the green-lit pillars; women walk calmly at a normal pace.',
  },
  'atlas.searchLabel': { ar: 'ابحث برقم البوابة أو اسم المعلم أو الخدمة:', en: 'Search by gate number, landmark, or service:' },
  'atlas.searchPh': { ar: 'مثال: بوابة 79، بوابة 25، الروضة، قباء، كرسي، زمزم...', en: 'e.g., Gate 79, Gate 25, Rawdah, Quba, Wheelchair, Zamzam...' },
  'quiz.cardTitle': { ar: '🎓 تدريب عملي على مواقف العمرة وأحكامها', en: '🎓 Umrah Scenarios & Fiqh Practice' },
  'quiz.cardBadge': { ar: '6 مواقف عملية بالأدلة', en: '6 Verified Scenarios' },
  'quiz.restartBtn': { ar: '🔄 إعادة الاختبار', en: '🔄 Restart Quiz' },
  'fiqh.room1': {
    ar: '🛌 النوم والراحة: خفض الصوت واستخدام السماعات، وعدم إشعال الإضاءة الساطعة فجأة على النائمين.',
    en: '🛌 Sleep & Rest: Keep voices low, use headphones, and avoid turning on harsh overhead lights while roommates sleep.',
  },
  'fiqh.room2': {
    ar: '🚿 الحمام المشترك: عدم الإطالة قبل مواعيد الصلاة وتجفيف الأرضية وتركه نظيفاً لمن بعدك.',
    en: '🚿 Shared Bathroom: Be brief before prayer times, keep the floor dry, and leave it clean for the next pilgrim.',
  },
  'fiqh.room3': {
    ar: '🔌 الكهرباء والمقابس: مشاركة المشتركات الكهربائية بود وعدم احتكار المقابس قبل النزول للحرم.',
    en: '🔌 Power Outlets: Share power strips graciously and avoid monopolizing chargers before heading to Al-Haram.',
  },
  'fiqh.room4': {
    ar: '🤐 الستر والعفو: حفظ خصوصيات الرفيق وكظم الغيظ والابتسامة؛ فالعمرة مدرسة الأخلاق.',
    en: '🤐 Kindness & Privacy: Respect roommates’ privacy, overlook minor friction, and maintain Prophetic character.',
  },
  'packing.companionToggle': { ar: 'إظهار قائمة إحرام الجنس الآخر (للمرافقين)', en: 'Show opposite-gender Ihram checklist (for companions)' },
  'taxi.modalTitle': { ar: '🚕 كارت التاكسي وإظهار الهوية لرجل الأمن', en: '🚕 Taxi & Haram Security Assistance Card' },
  'taxi.cardHeader': { ar: '👮 بطاقة الإظهار لرجل الأمن أو سائق التاكسي:', en: '👮 Show This Card to Haram Security or Taxi Driver:' },
  'taxi.cardIntro': { ar: 'أنا معتمر ضللت طريقي، أرجو مساعدتي للوصول إلى فندقي:', en: 'I am an Umrah pilgrim trying to return to my hotel:' },
  'taxi.pilgrimLbl': { ar: 'المعتمر:', en: 'Pilgrim:' },
  'taxi.hotelLbl': { ar: '🏨 الفندق:', en: '🏨 Hotel:' },
  'taxi.addrLbl': { ar: '📍 العنوان:', en: '📍 Address:' },
  'taxi.phoneLbl': { ar: '📞 هاتف الاستقبال:', en: '📞 Front Desk:' },
  'taxi.supLbl': { ar: '📱 هاتف المشرف:', en: '📱 Supervisor:' },
  'taxi.medLbl': { ar: '🩺 ملاحظة صحية:', en: '🩺 Medical Note:' },
  'sos.modalTitle': { ar: '🆘 غرفة طوارئ المعتمر التائه', en: '🆘 Lost Pilgrim Emergency Room' },
  'sos.step1': { ar: '1. لا تواصل المشي العشوائي: قف في مكان آمن وظاهر بجوار أقرب باب مرقم أو عمود مميز.', en: '1. Stop wandering: Stand safely near the closest numbered gate or marked pillar.' },
  'sos.step2': { ar: '2. أظهر هذه البيانات لأقرب رجل أمن:', en: '2. Show these details to the nearest security officer:' },
  'sos.call911': { ar: '🚨 طوارئ الحرم (911)', en: '🚨 Emergency (911)' },
  'sos.call997': { ar: '🚑 الإسعاف (997)', en: '🚑 Ambulance (997)' },
  'cert.modalTitle': { ar: '📜 شهادة إتمام العمرة المباركة', en: '📜 Blessed Umrah Completion Certificate' },
  'cert.orgLine': { ar: 'أبشروا • شركة غرناطة للسياحة (ترخيص ١٠٩٤)', en: 'Abshirou • Granada Tourism Co. (License #1094)' },
  'cert.heading': { ar: 'شهادة إتمام مناسك العمرة', en: 'Certificate of Umrah Completion' },
  'cert.hadith': { ar: 'قال ﷺ: «العُمْرَةُ إلى العُمْرَةِ كَفَّارَةٌ لِما بيْنَهُما»', en: 'The Prophet ﷺ said: “An Umrah to the next Umrah is an expiation for what is between them.”' },
  'cert.body1': { ar: 'تشهد إدارة الفوج بأن المعتمر الكريم:', en: 'Group supervision hereby certifies that the honored pilgrim:' },
  'cert.body2': { ar: 'قد أتم بحمد الله مناسك العمرة (طوافاً وسعياً وتحللاً) ضمن', en: 'has completed the rituals of Umrah (Tawaf, Sa’i, and Tahallul) with' },
  'cert.body3': { ar: 'نسأل الله تعالى أن يتقبل منه ويجعلها عمرة مقبولة وذنباً مغفوراً.', en: 'May Allah accept this Umrah and grant forgiveness and blessings.' },
  'cert.printBtn': { ar: '🖨️ طباعة الشهادة', en: '🖨️ Print Certificate' },
  'profile.modalTitle': { ar: '✏️ تخصيص بيانات المعتمر والفوج', en: '✏️ Edit Pilgrim Profile & Group Card' },
  'profile.personalLegend': { ar: '🪪 بيانات المعتمر الشخصية', en: '🪪 Personal Pilgrim Identity' },
  'profile.nameLbl': { ar: 'الاسم الكامل:', en: 'Full Name:' },
  'profile.nameErr': { ar: 'يرجى إدخال اسم المعتمر الكامل.', en: 'Please enter the pilgrim full name.' },
  'profile.passLbl': { ar: 'رقم الجواز:', en: 'Passport Number:' },
  'profile.passHint': { ar: '5 إلى 15 حرفاً ورقماً (مثل A12345678)', en: '5 to 15 alphanumeric characters (e.g. A12345678)' },
  'profile.passErr': { ar: 'أدخل رقم جواز صحيحاً (5–15 حرفاً/رقماً).', en: 'Enter a valid passport number (5–15 chars).' },
  'profile.genderLbl': { ar: 'النوع (لتخصيص الإرشاد الفقهي والحقيبة):', en: 'Gender (tailors Fiqh, Quiz & Packing list):' },
  'profile.maleOpt': { ar: '👨 رجل', en: '👨 Male' },
  'profile.femaleOpt': { ar: '🧕 امرأة (فقه المعتمرة وبوابة 25)', en: '🧕 Female (Women Fiqh & Gate 25)' },
  'profile.hotelLegend': { ar: '🏨 الفندق والمرحلة والتنقل', en: '🏨 Hotel, Trip Stage & Transport' },
  'profile.hotelLbl': { ar: 'فندق مكة المكرمة:', en: 'Makkah Hotel:' },
  'profile.hotelKiswah': { ar: 'أبراج الكسوة (جرول)', en: 'Al Kiswah Towers (Jarwal)' },
  'profile.hotelClock': { ar: 'وقف الملك عبد العزيز', en: 'Clock Tower / Abraj Al Bait' },
  'profile.hotelJabal': { ar: 'جبل عمر / هيلتون', en: 'Jabal Omar / Hilton' },
  'profile.hotelGhazza': { ar: 'الغزة وريع بخش', en: 'Al Ghazza & Rea Bakhash' },
  'profile.hotelCustom': { ar: '🏨 فندق آخر (مخصص)', en: '🏨 Custom / Other Hotel' },
  'profile.customHotelNameLbl': { ar: 'اسم الفندق المخصص:', en: 'Custom Hotel Name:' },
  'profile.customHotelAddrLbl': { ar: 'عنوان الفندق المخصص:', en: 'Custom Hotel Address:' },
  'profile.stageLbl': { ar: 'المرحلة الحالية للرحلة:', en: 'Current Trip Stage:' },
  'profile.roomLbl': { ar: 'رقم الغرفة:', en: 'Room Number:' },
  'profile.busLbl': { ar: 'رقم الباص:', en: 'Bus Number:' },
  'profile.meetingLbl': { ar: 'نقطة التجمع المعتمدة:', en: 'Approved Meeting Point:' },
  'profile.supLegend': { ar: '🧭 بيانات المشرف والحالة الصحية', en: '🧭 Supervisor & Medical Note' },
  'profile.supNameLbl': { ar: 'اسم المشرف:', en: 'Supervisor Name:' },
  'profile.supPhoneLbl': { ar: 'واتساب المشرف:', en: 'Supervisor WhatsApp:' },
  'profile.supPhoneErr': { ar: 'أدخل رقم هاتف/واتساب دولي صحيح (مثل +201040414659).', en: 'Enter a valid international phone/WhatsApp number.' },
  'profile.medLbl': { ar: 'حالة صحية / حساسية:', en: 'Medical Condition / Allergy:' },
  'profile.saveBtn': { ar: '💾 حفظ البيانات', en: '💾 Save Profile' },

  // Supervisor Modals & Forms i18n
  'sup.print.wbCardTitle': { ar: '🪪 معصم وبطاقة المعتمر الذكية (QR حقيقي)', en: '🪪 Smart Pilgrim Wristband & ID Card (Scannable QR)' },
  'sup.print.choosePilgrim': { ar: 'اختر المعتمر:', en: 'Select Pilgrim:' },
  'sup.print.previewWb': { ar: 'معاينة وطباعة البطاقة', en: 'Preview & Print Wristband' },
  'sup.print.agCardTitle': { ar: '📄 إقرار سداد والتزام خطة الرحلة', en: '📄 Installment Payment Pledge Agreement' },
  'sup.print.chooseMember': { ar: 'اختر المشترك:', en: 'Select Subscriber:' },
  'sup.print.previewAg': { ar: 'معاينة وطباعة الإقرار', en: 'Preview & Print Agreement' },
  'sup.people.intro': {
    ar: 'احتفظ بملفات الأشخاص الدائمة (الجواز وتاريخ انتهائه، المرافق، الاحتياجات الطبية، وتاريخ عمراتهم السابقة)، وأدرجهم في أي فوج جديد بنقرة واحدة مع فحص تلقائي لصلاحية الجواز (6 أشهر).',
    en: 'Maintain persistent pilgrim profiles across trips (passport expiry, emergency companion, mobility/insulin care, and trip history) and enroll into any active group in one click with automatic 6-month passport checks.',
  },
  'sup.wa.intro': {
    ar: 'إرسال وتعديل رسائل الواتساب الجاهزة للفوج ومجموعة الأخوات بالبيانات الحية. (المعالم والأبواب والمناسك مخصصة في تطبيق المعتمر/الزائر).',
    en: 'Customize and send stage-ordered WhatsApp broadcasts and Sisters group briefings populated with live group settings.',
  },
  'sup.wa.womenPostsTitle': { ar: '💬 منشورات التجمع والإحرام للأخوات', en: '💬 Sisters Gathering & Ihram Broadcasts' },
  'sup.wa.womenQuickTitle': { ar: '📲 ردود واتساب فورية لاستفسارات الأخوات (نسخ أو إرسال)', en: '📲 Instant WhatsApp Replies for Sisters Fiqh Queries' },
  'sup.wa.copyPost': { ar: '📋 نسخ المنشور', en: '📋 Copy Broadcast' },
  'sup.sos.quickTaxiLbl': { ar: '🚕 بطاقة الفندق السريعة للتاكسي:', en: '🚕 Quick Hotel Taxi Reference Card:' },
  'sup.modal.newGroupTitle': { ar: '➕ إنشاء فوج جديد (متزامن أو تالي)', en: '➕ Create New Umrah Group (Concurrent or Next)' },
  'sup.modal.ngLegend1': { ar: '🚌 بيانات الفوج والفندق', en: '🚌 Group & Hotel Details' },
  'sup.modal.ngTitleLbl': { ar: 'اسم الفوج:', en: 'Group Title:' },
  'sup.modal.ngCodeLbl': { ar: 'كود الفوج:', en: 'Group Code:' },
  'sup.modal.ngStartLbl': { ar: 'تاريخ السفر:', en: 'Departure Date:' },
  'sup.modal.ngEndLbl': { ar: 'تاريخ العودة:', en: 'Return Date:' },
  'sup.modal.ngLegend2': { ar: '🧭 إشراف الفوج', en: '🧭 Group Supervision' },
  'sup.modal.ngSubmit': { ar: '✅ إنشاء وفتح الفوج', en: '✅ Create & Open Group' },
  'sup.modal.saveApply': { ar: '💾 حفظ وتطبيق', en: '💾 Save & Apply' },
  'sup.modal.syncTokenLbl': { ar: 'رمز مصادقة المزامنة السحابية D1 (SYNC_SECRET):', en: 'Cloudflare D1 Sync Auth Token (SYNC_SECRET):' },
  'sup.modal.payTitle': { ar: '💳 تسجيل دفعة مالية مرنة', en: '💳 Record Flexible Installment Payment' },
  'sup.modal.payLegend': { ar: '💰 قيمة وتفاصيل التحصيل', en: '💰 Payment Amount & Details' },
  'sup.modal.payAmountLbl': { ar: 'المبلغ المدفوع (ج.م):', en: 'Amount Paid (EGP):' },
  'sup.modal.payDateLbl': { ar: 'تاريخ السداد:', en: 'Payment Date:' },
  'sup.modal.payRefLbl': { ar: 'رقم المرجع / التحويل (اختياري):', en: 'Transaction Reference (optional):' },
  'sup.modal.payMethodLbl': { ar: 'وسيلة الدفع المعتمدة:', en: 'Payment Method:' },
  'sup.modal.methodInstapay': { ar: '⚡ إنستاباي', en: '⚡ InstaPay' },
  'sup.modal.methodCash': { ar: '💵 نقدي', en: '💵 Cash' },
  'sup.modal.methodWallet': { ar: '📱 محفظة', en: '📱 Wallet' },
  'sup.modal.methodBank': { ar: '🏦 تحويل بنكي', en: '🏦 Bank Transfer' },
  'sup.modal.methodCard': { ar: '💳 بطاقة', en: '💳 Card' },
  'sup.modal.addGamTitle': { ar: '💰 إضافة مشترك لخطة سداد / جمعية', en: '💰 Add Subscriber to Installment / ROSCA Plan' },
  'sup.modal.gamMemberLegend': { ar: '👤 بيانات المشترك', en: '👤 Subscriber Details' },
  'sup.modal.gamNameLbl': { ar: 'اسم المشترك:', en: 'Subscriber Name:' },
  'sup.modal.gamPlanLegend': { ar: '📅 نظام السداد والجدول', en: '📅 Payment Plan & Schedule' },
  'sup.modal.gamPlanLbl': { ar: 'نظام السداد:', en: 'Payment Plan:' },
  'sup.modal.gamTargetLbl': { ar: 'الإجمالي (ج.م):', en: 'Total Package (EGP):' },
  'sup.modal.gamDownLbl': { ar: 'المقدم (إن وجد):', en: 'Down Payment (if any):' },
  'sup.modal.gamCountLbl': { ar: 'عدد الدفعات:', en: 'Installment Count:' },
  'sup.modal.gamTurnLbl': { ar: 'الدور (للجمعية):', en: 'Payout Turn (ROSCA):' },
  'sup.modal.gamStartLbl': { ar: 'تاريخ بدء الخطة:', en: 'Plan Start Date:' },
  'sup.modal.gamMarkPaidLbl': { ar: 'تحصيل المقدم/النقدي الآن', en: 'Collect Down Payment / Cash Now' },
  'sup.modal.gamSubmit': { ar: '✅ حفظ وإضافة المشترك', en: '✅ Save & Add Subscriber' },
  'sup.modal.addRoomTitle': { ar: '➕ فتح غرفة فندقية جديدة', en: '➕ Open New Hotel Room' },
  'sup.modal.roomTypeLbl': { ar: 'نوع الغرفة والسعة:', en: 'Room Type & Capacity:' },
  'sup.modal.roomDouble': { ar: '🛏️ ثنائية (2)', en: '🛏️ Double (2)' },
  'sup.modal.roomTriple': { ar: '🛏️ ثلاثية (3)', en: '🛏️ Triple (3)' },
  'sup.modal.roomQuad': { ar: '🛏️ رباعية (4)', en: '🛏️ Quad (4)' },
  'sup.modal.roomSuite': { ar: '🏨 جناح (4)', en: '🏨 Suite (4)' },
  'sup.modal.roomFamilyLbl': { ar: 'غرفة عائلية (يُسمح بسكن المحارم معاً)', en: 'Family Room (allows mahram family members together)' },
  'sup.modal.roomSubmit': { ar: '✅ حفظ وفتح الغرفة', en: '✅ Save & Open Room' },
  'sup.modal.assignRoomTitle': { ar: '🏨 تسكين معتمر في غرفة (بالضوابط)', en: '🏨 Assign Pilgrim to Room (Gender & Capacity Guard)' },
  'sup.modal.assignSubmit': { ar: '🏨 تأكيد التسكين بالضوابط الشرعية', en: '🏨 Confirm Room Assignment' },
  'sup.modal.addSosTitle': { ar: '🆘 تسجيل بلاغ معتمر تائه', en: '🆘 Log Lost Pilgrim SOS Alert' },
  'sup.modal.sosNameLbl': { ar: 'اسم المعتمر التائه:', en: 'Lost Pilgrim Name:' },
  'sup.modal.sosCoordsLbl': { ar: 'الإحداثيات (lat, lng - اختياري):', en: 'GPS Coordinates (lat, lng - optional):' },
  'sup.modal.sosNotesLbl': { ar: 'رقم البوابة / وصف المكان:', en: 'Gate Number / Location Description:' },
  'sup.modal.sosSubmit': { ar: '🆘 تسجيل وحساب المسافة للفندق', en: '🆘 Log Alert & Calculate Hotel Distance' },
  'sup.modal.addBagTitle': { ar: '🧳 إضافة حقيبة لنظام الفرز', en: '🧳 Add Bag to Luggage Sorting' },
  'sup.modal.bagTypeLbl': { ar: 'نوع الحقيبة:', en: 'Bag Type:' },
  'sup.modal.bagSuitcase': { ar: '🧳 حقيبة سفر', en: '🧳 Suitcase' },
  'sup.modal.bagHandbag': { ar: '🎒 حقيبة يد', en: '🎒 Handbag' },
  'sup.modal.bagZamzam': { ar: '💧 عبوة زمزم', en: '💧 Zamzam 5L' },
  'sup.modal.bagSubmit': { ar: '✅ إضافة وتوليد كود الحقيبة', en: '✅ Add & Generate Bag Tag' },
  'sup.modal.addMedTitle': { ar: '♿ إضافة حالة للسجل الطبي', en: '♿ Add Medical & Mobility Care Case' },
  'sup.modal.medCompanionLbl': { ar: 'اسم المرافق:', en: 'Companion Name:' },
  'sup.modal.medCompanionPhoneLbl': { ar: 'هاتف المرافق:', en: 'Companion Phone:' },
  'sup.modal.medCareLegend': { ar: '🦽 متطلبات الرعاية والمرافق', en: '🦽 Mobility & Cooling Requirements' },
  'sup.modal.medWheelchair': { ar: 'كرسي متحرك', en: 'Wheelchair' },
  'sup.modal.medCart': { ar: 'عربة غولف (نُسك)', en: 'Nusuk Electric Cart' },
  'sup.modal.medInsulin': { ar: 'ثلاجة إنسولين', en: 'Insulin Refrigeration' },
  'sup.modal.medSubmit': { ar: '💾 حفظ الحالة الطبية', en: '💾 Save Medical Case' },
};

let currentLang: UiLanguage = 'ar';

export function getCurrentLanguage(): UiLanguage {
  return currentLang;
}

export function t(key: string): string {
  const entry = DICTIONARY[key];
  if (!entry) return key;
  return entry[currentLang];
}

export function getDictionaryKeys(): string[] {
  return Object.keys(DICTIONARY);
}

export function getDictionaryEntry(key: string): { ar: string; en: string } | undefined {
  return DICTIONARY[key];
}

export function applyLanguage(lang: UiLanguage): void {
  currentLang = lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (key && DICTIONARY[key]) {
      el.textContent = DICTIONARY[key][lang];
    }
  });

  document.querySelectorAll<HTMLElement>('[data-i18n-aria-label]').forEach(el => {
    const entry = DICTIONARY[el.dataset.i18nAriaLabel || ''];
    if (entry) el.setAttribute('aria-label', entry[lang]);
  });
  document.querySelectorAll<HTMLImageElement>('[data-i18n-alt]').forEach(el => {
    const entry = DICTIONARY[el.dataset.i18nAlt || ''];
    if (entry) el.alt = entry[lang];
  });

  document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[data-i18n-placeholder]').forEach((el) => {
    const key = el.dataset.i18nPlaceholder;
    if (key && DICTIONARY[key]) {
      el.placeholder = DICTIONARY[key][lang];
    }
  });

  document.querySelectorAll<HTMLElement>('[data-lang-toggle]').forEach((btn) => {
    btn.textContent = DICTIONARY['tools.lang'][lang];
    btn.setAttribute('aria-label', lang === 'ar' ? 'Switch interface to English' : 'التبديل إلى اللغة العربية');
  });

  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // ignore storage restriction
  }
}

export function initLanguage(): UiLanguage {
  let saved: UiLanguage = 'ar';
  try {
    const raw = localStorage.getItem(LANG_STORAGE_KEY);
    if (raw === 'en' || raw === 'ar') saved = raw;
  } catch {
    saved = 'ar';
  }
  applyLanguage(saved);
  return saved;
}

export function toggleLanguage(): UiLanguage {
  const next: UiLanguage = currentLang === 'ar' ? 'en' : 'ar';
  applyLanguage(next);
  return next;
}
