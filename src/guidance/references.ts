/**
 * Standardized Reference & Provenance Schema for Islamic Jurisprudence (Fiqh),
 * Haramain Gates, Field Operations, and Official Saudi Government Resources.
 */

export type ReferenceKind =
  | 'QURAN'
  | 'HADITH'
  | 'FATWA'
  | 'OFFICIAL_AUTHORITY'
  | 'FIELD_TARIFF';

export interface KnowledgeReference {
  id: string;
  kind: ReferenceKind;
  bookOrAuthorityAr: string;
  bookOrAuthorityEn: string;
  citationAr: string;
  citationEn: string;
  gradeOrScopeAr?: string;
  gradeOrScopeEn?: string;
  url?: string;
  furtherReading?: { labelAr: string; labelEn: string; url: string }[];
  lastVerified: string;
}

export const EDITORIAL_METHODOLOGY = {
  titleAr: 'منهجية التوثيق والمصادر المعتمدة',
  titleEn: 'Editorial & Citation Methodology',
  summaryAr:
    'افتح مصدر كل مسألة لقراءة النص وشروط الحكم. نُميّز بين الحديث والفتوى والمراجع التجميعية والقراءة المساندة، ونوضح الخلاف حيث ورد. الروابط لا تعني مراجعة شرعية مستقلة لكل محتوى الموقع؛ استشر عالماً موثوقاً في الحالات الخاصة. الخدمات والتصاريح تُراجع لدى الجهات السعودية الرسمية، ومنها نُسك، وقد تتغير ميدانياً.',
  summaryEn:
    'Open each source to read its wording and conditions. Hadith, fatwas, compilations and related reading are labelled separately, with differing views noted where cited. Links do not establish an independent scholarly review of every site entry; ask a trusted scholar about your circumstances. Check services and permits with Saudi official authorities, including Nusuk, as field arrangements can change.',
  lastAudit: '1448 هـ / 2026-11',
};

function publishedFatwa(id: string, authorityAr: string, authorityEn: string, citationAr: string, citationEn: string, url: string): KnowledgeReference {
  return { id, kind: 'FATWA', bookOrAuthorityAr: authorityAr, bookOrAuthorityEn: authorityEn, citationAr, citationEn, url,
    gradeOrScopeAr: 'فتوى منشورة؛ راجع شروطها وتفصيلها', gradeOrScopeEn: 'Published scholarly view; read its conditions', lastVerified: '2026-11-29' };
}
const ibnBazFatwa = (id: string, ar: string, en: string, url: string) => publishedFatwa(id, 'الشيخ عبد العزيز بن باز', 'Ibn Baz', ar, en, url);

export const REF_CATALOG = {
  IBNBAZ_WOMEN_ATTIRE: ibnBazFatwa('ibnbaz-attire', 'صفة لباس المرأة المحرمة — لا زي خاص ولا لون ملزم', 'Women’s Ihram attire — no special uniform or required colour', 'https://binbaz.org.sa/fatwas/5222/صفة-لباس-المراة-المحرمة'),
  IBNBAZ_WOMEN_SOCKS: ibnBazFatwa('ibnbaz-socks', 'جواز لبس الجورب للمحرمة', 'Permits socks for women in Ihram', 'https://binbaz.org.sa/fatwas/6454/ما-حكم-لبس-المحرمة-للشراب-الجورب'),
  IBNBAZ_WOMEN_SAI: ibnBazFatwa('ibnbaz-women-sai', 'كيفية سعي المرأة — تمشي ولا ترمل', 'Women’s Sa’i — normal walking rather than Ramal', 'https://binbaz.org.sa/fatwas/15751/كيفية-سعي-المراة'),
  IBNBAZ_MENSES_AFTER_TAWAF: ibnBazFatwa('ibnbaz-menses-sai', 'السعي بعد إتمام الطواف إذا نزل الحيض', 'Sa’i after completed Tawaf when menstruation starts', 'https://binbaz.org.sa/fatwas/6682/ما-حكم-السعي-للمراة-الحايض'),
  IBNBAZ_HIJAB: ibnBazFatwa('ibnbaz-hijab', 'شروط الحجاب — ملخص رأي ابن باز في الستر وسماكة اللباس', 'Hijab conditions — Ibn Baz’s view on coverage and opaque clothing', 'https://binbaz.org.sa/fatwas/11283/ما-هي-شروط-الحجاب-الشرعي'),
  IBNBAZ_FACE_COVER: ibnBazFatwa('ibnbaz-face-cover', 'تغطية المحرمة وجهها بالخمار دون النقاب', 'Covering the face with draped cloth rather than fitted niqab in Ihram', 'https://binbaz.org.sa/fatwas/13434/ما-حكم-تغطية-المحرمة-وجهها'),
  IBNBAZ_WOMEN_GRAVES: ibnBazFatwa('ibnbaz-women-graves', 'يرى ابن باز منع زيارة النساء للقبور', 'Ibn Baz’s view prohibits women’s cemetery visits', 'https://binbaz.org.sa/fatwas/2498/حكـم-زيارة-النسـاء-للقبـور'),
  DARIFTA_WOMEN_GRAVES: publishedFatwa('darifta-women-graves', 'دار الإفتاء المصرية', 'Egyptian Dar al-Ifta', 'فتوى زيارة النساء للقبور — تجيزها بضوابط وتفسر النهي في سياقه', 'Permits women’s cemetery visits with conditions and explains its reading of the prohibition', 'https://www.dar-alifta.org/ar/fatwa/details/13492/حكم-زيارة-النساء-للقبور'),
  IBNBAZ_FORGETFUL_IHRAM: ibnBazFatwa('ibnbaz-forgetful', 'محظورات الإحرام عند الجهل أو النسيان — لا شيء عليه في الفتوى المرفقة', 'Ihram restrictions through ignorance or forgetfulness — linked fatwa requires no penalty', 'https://binbaz.org.sa/fatwas/12392/ما-يلزم-المحرم-اذا-غطى-راسه-جاهلا-او-ناسيا'),
  IBNBAZ_SCENT_IHRAM: ibnBazFatwa('ibnbaz-scent', 'حكم التعطر أثناء الإحرام مع التفريق بين التعمد والنسيان', 'Perfume in Ihram — distinguishes deliberate use from forgetfulness', 'https://binbaz.org.sa/fatwas/17811/حكم-تعطير-الراس-حال-الاحرام'),
  IBNBAZ_WOMEN_TRIMMING: ibnBazFatwa('ibnbaz-women-trimming', 'تقصير أطراف الشعر بعد الطواف والسعي بقدر أنملة', 'Trimming the ends after Tawaf and Sa’i, described as a fingertip length', 'https://binbaz.org.sa/fatwas/12413/حكم-قص-المراة-شعرها-للنسك-وغيره'),
  BUKHARI_1838_WOMEN_IHRAM: {
    id: 'bukhari-1838',
    kind: 'HADITH' as const,
    bookOrAuthorityAr: 'صحيح البخاري',
    bookOrAuthorityEn: 'Sahih al-Bukhari',
    citationAr: 'حديث رقم 1838 — نهى النبي ﷺ المحرمة عن النقاب والقفازين',
    citationEn: 'Hadith #1838 — Prohibition of tailored niqab and gloves in Ihram',
    gradeOrScopeAr: 'صحيح',
    gradeOrScopeEn: 'Sahih (Agreed standard)',
    url: 'https://sunnah.com/bukhari:1838',
    lastVerified: '1448 هـ / 2026-11',
  },
  AGREED_AISHA_HAID_MIQAT: {
    url: 'https://sunnah.com/bukhari:1650',
    id: 'agreed-haid-miqat',
    kind: 'HADITH' as const,
    bookOrAuthorityAr: 'صحيح البخاري (1650) ومسلم (1211)',
    bookOrAuthorityEn: 'Sahih al-Bukhari #1650 & Muslim #1211',
    citationAr: 'حديث عائشة بسرف: افعلي ما يفعل الحاج غير ألا تطوفي بالبيت',
    citationEn: 'Hadith of Aishah at Sarif: Perform all rites except Tawaf until purified',
    gradeOrScopeAr: 'متفق عليه',
    gradeOrScopeEn: 'Agreed Upon (Muttafaqun Alayh)',
    lastVerified: '1448 هـ / 2026-11',
  },
  BUKHARI_1613_BLACK_STONE_SIGN: {
    url: 'https://sunnah.com/bukhari:1613',
    id: 'bukhari-1613',
    kind: 'HADITH' as const,
    bookOrAuthorityAr: 'صحيح البخاري',
    bookOrAuthorityEn: 'Sahih al-Bukhari',
    citationAr: 'حديث رقم 1613 — طاف النبي ﷺ على بعير وأشار إلى الركن وكبّر',
    citationEn: 'Hadith #1613 — Pointing to the Black Stone with Takbir without crowding',
    gradeOrScopeAr: 'صحيح',
    gradeOrScopeEn: 'Sahih',
    lastVerified: '1448 هـ / 2026-11',
  },
  AGREED_ISTIHADAH: {
    url: 'https://sunnah.com/bukhari:306',
    id: 'agreed-istihadah',
    kind: 'HADITH' as const,
    bookOrAuthorityAr: 'صحيح البخاري (306) ومسلم (333)',
    bookOrAuthorityEn: 'Sahih al-Bukhari #306 & Muslim #333',
    citationAr: 'حديث فاطمة بنت أبي حبيش: إنما ذلك عرق وليس بالحيضة فتوضئي لكل صلاة',
    citationEn: 'Istihadah ruling: non-menstrual spotting requires wudu without halting rituals',
    gradeOrScopeAr: 'متفق عليه',
    gradeOrScopeEn: 'Agreed Upon',
    lastVerified: '1448 هـ / 2026-11',
  },
  ABU_DAWUD_1833_SADL: {
    url: 'https://sunnah.com/abudawud:1833',
    id: 'abudawud-1833',
    kind: 'HADITH' as const,
    bookOrAuthorityAr: 'سنن أبي داود (1833) وأحمد',
    bookOrAuthorityEn: 'Sunan Abi Dawud #1833',
    citationAr: 'حديث عائشة: كنا نسدل جلابيبنا من رؤوسنا على وجوهنا إذا حاذانا الركبان',
    citationEn: 'Draping headscarf over face in front of non-mahram men without headbands',
    gradeOrScopeAr: 'يختلف تخريجه؛ الصفحة تعرض تضعيف الألباني',
    gradeOrScopeEn: 'Grading differs; linked edition records Al-Albani’s weak grading',
    lastVerified: '1448 هـ / 2026-11',
  },
  ABU_DAWUD_1984_WOMEN_TAQSEER: {
    url: 'https://sunnah.com/abudawud:1984',
    id: 'abudawud-1984',
    kind: 'HADITH' as const,
    bookOrAuthorityAr: 'سنن أبي داود (1984) والدارقطني',
    bookOrAuthorityEn: 'Sunan Abi Dawud #1984',
    citationAr: 'حديث ابن عباس: ليس على النساء حلق إنما على النساء التقصير',
    citationEn: 'Women trim their hair rather than shave; this report does not specify a length',
    gradeOrScopeAr: 'صححه الألباني',
    gradeOrScopeEn: 'Graded Sahih by Al-Albani',
    lastVerified: '1448 هـ / 2026-11',
  },
  MUSLIM_1218_SAFA_MARWA: {
    url: 'https://sunnah.com/muslim:1218a',
    id: 'muslim-1218',
    kind: 'HADITH' as const,
    bookOrAuthorityAr: 'صحيح مسلم',
    bookOrAuthorityEn: 'Sahih Muslim',
    citationAr: 'حديث جابر الطويل رقم 1218 — صفة الوقوف على الصفا والمروة والذكر والتكبير',
    citationEn: 'Hadith of Jabir #1218 — Supplications facing Qiblah at Safa and Marwah',
    gradeOrScopeAr: 'صحيح',
    gradeOrScopeEn: 'Sahih',
    lastVerified: '1448 هـ / 2026-11',
  },
  ABU_DAWUD_1892_RUKN_YAMANI: {
    url: 'https://sunnah.com/abudawud:1892',
    id: 'abudawud-1892',
    kind: 'HADITH' as const,
    bookOrAuthorityAr: 'سنن أبي داود',
    bookOrAuthorityEn: 'Sunan Abi Dawud',
    citationAr: 'حديث رقم 1892 — الدعاء الثابت بين الركن اليماني والحجر الأسود',
    citationEn: 'Hadith #1892 — Supplication between the Yamani Corner and Black Stone',
    gradeOrScopeAr: 'حسن صحيح',
    gradeOrScopeEn: 'Hasan Sahih',
    lastVerified: '1448 هـ / 2026-11',
  },
  IBN_MAJAH_2043_FORGETTING: {
    url: 'https://sunnah.com/ibnmajah:2043',
    id: 'ibnmajah-2043',
    kind: 'HADITH' as const,
    bookOrAuthorityAr: 'سنن ابن ماجه (2043) والقرآن (البقرة: 286)',
    bookOrAuthorityEn: 'Quran 2:286 & Sunan Ibn Majah #2043',
    citationAr: 'حديث في التجاوز عن الخطأ والنسيان؛ تُراجع آثار محظورات الإحرام في الفتوى المتخصصة',
    citationEn: 'Report on forgiveness for mistakes and forgetfulness; consult a specific fatwa for consequences of Ihram restrictions',
    gradeOrScopeAr: 'صححه الألباني',
    gradeOrScopeEn: 'Graded Sahih',
    lastVerified: '1448 هـ / 2026-11',
  },
  LAJNAH_MIQAT_CROSSING: {
    id: 'lajnah-miqat',
    kind: 'FATWA' as const,
    bookOrAuthorityAr: 'الشيخ عبد العزيز بن باز — حكم تجاوز الميقات',
    bookOrAuthorityEn: 'Ibn Baz — crossing the Miqat',
    citationAr: 'أثر ابن عباس (الموطأ): وجوب الرجوع للميقات لمن جاوزه، وإلا فدم شاة لفقراء الحرم',
    citationEn: 'Return to nearest Miqat (no dam) or slaughter a sacrificial sheep if unable',
    gradeOrScopeAr: 'فتوى جمهور الفقهاء',
    gradeOrScopeEn: 'Published scholarly fatwa',
    url: 'https://binbaz.org.sa/fatwas/14513/حكم-تجاوز-الميقات-في-الحج-والعمرة',
    lastVerified: '1448 هـ / 2026-11',
  },
  UTAYR_DALIL_MUTAMIR: {
    furtherReading: [{ labelAr: 'قراءة مساندة: صفة العمرة لابن باز (ليست نسخة الكتاب المذكور)', labelEn: 'Related reading: Ibn Baz’s Umrah guide (not the cited compilation)', url: 'https://binbaz.org.sa/fatwas/11982/صفة-العمرة' }],
    id: 'dalil-mutamir',
    kind: 'FATWA' as const,
    bookOrAuthorityAr: '«دليل المعتمر» (أبو محمد يوسف العطير) — فتاوى ابن باز وابن عثيمين',
    bookOrAuthorityEn: 'Dalil al-Mu’tamir — Reviewed against Ibn Baz & Ibn Uthaymeen Fatawa',
    citationAr: 'مراجعة أحكام المرأة في الطواف والسعي والملابس والزيارة (ص 17–128)',
    citationEn: 'Compiled authentic women-specific Umrah & Madinah rulings (pp. 17–128)',
    gradeOrScopeAr: 'مرجع تجميعي؛ لم تتوفر نسخة إلكترونية للتحقق من الصفحات',
    gradeOrScopeEn: 'Compilation; a digital copy was not available to verify page references',
    lastVerified: '1448 هـ / 2026-11',
  },
  AGREED_HARAM_MULTIPLIER: {
    url: 'https://sunnah.com/ibnmajah:1406',
    id: 'agreed-100k',
    kind: 'HADITH' as const,
    bookOrAuthorityAr: 'صحيح البخاري (1190) ومسلم (1394) وأحمد (14694)',
    bookOrAuthorityEn: 'Bukhari #1190, Muslim #1394 & Ahmad #14694',
    citationAr: 'صلاة في المسجد النبوي خير من ألف صلاة، وفي المسجد الحرام بمائة ألف صلاة',
    citationEn: '1,000× prayer reward in Masjid an-Nabawi and 100,000× in Masjid al-Haram',
    gradeOrScopeAr: 'صحيح',
    gradeOrScopeEn: 'Sahih',
    lastVerified: '1448 هـ / 2026-11',
  },
  AGREED_RAWDAH: {
    url: 'https://sunnah.com/bukhari:1196',
    id: 'agreed-rawdah',
    kind: 'HADITH' as const,
    bookOrAuthorityAr: 'صحيح البخاري (1196) ومسلم (1391)',
    bookOrAuthorityEn: 'Sahih al-Bukhari #1196 & Muslim #1391',
    citationAr: 'ما بين بيتي ومنبري روضة من رياض الجنة',
    citationEn: 'Between my house and my pulpit lies a garden from the gardens of Paradise',
    gradeOrScopeAr: 'متفق عليه',
    gradeOrScopeEn: 'Agreed Upon',
    lastVerified: '1448 هـ / 2026-11',
  },
  QUBA_IBN_MAJAH_1412: {
    url: 'https://sunnah.com/ibnmajah:1412',
    id: 'ibnmajah-1412',
    kind: 'HADITH' as const,
    bookOrAuthorityAr: 'سنن ابن ماجه (1412) والنسائي (699)',
    bookOrAuthorityEn: 'Sunan Ibn Majah #1412 & An-Nasa’i #699',
    citationAr: 'من تطهر في بيته ثم أتى مسجد قباء فصلى فيه كان له كأجر عمرة',
    citationEn: 'Purifying at residence and praying in Quba carries the reward of an Umrah',
    gradeOrScopeAr: 'صححه الألباني',
    gradeOrScopeEn: 'Graded Sahih',
    lastVerified: '1448 هـ / 2026-11',
  },
  DARIFTA_WUDU_TAWAF: {
    id: 'darifta-wudu-tawaf', kind: 'FATWA' as const,
    bookOrAuthorityAr: 'دار الإفتاء المصرية', bookOrAuthorityEn: 'Egyptian Dar al-Ifta',
    citationAr: 'فتوى 20567 — جواز إكمال الطواف من موضع التوقف بعد الوضوء والعودة مباشرة',
    citationEn: 'Fatwa 20567 — permits resuming from the stopping point after renewing wudu and returning promptly',
    gradeOrScopeAr: 'قول فقهي؛ يُراجع التفصيل في الفتوى', gradeOrScopeEn: 'Scholarly view; read the full conditions',
    url: 'https://www.dar-alifta.org/ar/fatwa/details/20567/مدى-انقطاع-تتابع-الطواف-بالذهاب-للوضوء', lastVerified: '2026-11-28',
  },
  IBNBAZ_WUDU_TAWAF: {
    id: 'ibnbaz-wudu-tawaf', kind: 'FATWA' as const,
    bookOrAuthorityAr: 'الشيخ عبد العزيز بن باز', bookOrAuthorityEn: 'Ibn Baz',
    citationAr: 'باب الحلق والتقصير — سؤال الطهارة في الطواف: يرى إعادته من أوله بعد انتقاض الوضوء',
    citationEn: 'Chapter on shaving and trimming — Tawaf question: requires restarting after wudu breaks',
    gradeOrScopeAr: 'قول فقهي مختلف عن الإكمال', gradeOrScopeEn: 'Scholarly view differing from resumption',
    url: 'https://binbaz.org.sa/audios/3337/باب-الحلق-والتقصير-عند-الاحلال', lastVerified: '2026-11-28',
  },
  IBNBAZ_LAP_DOUBT: {
    id: 'ibnbaz-lap-doubt', kind: 'FATWA' as const,
    bookOrAuthorityAr: 'الشيخ عبد العزيز بن باز', bookOrAuthorityEn: 'Ibn Baz',
    citationAr: 'حكم من شك هل أتم سبعة أشواط أم لا — الشك أثناء العبادة يختلف عن الشك بعدها',
    citationEn: 'Doubt over completing seven circuits — distinguishes doubt during Tawaf from doubt afterward',
    url: 'https://binbaz.org.sa/fatwas/15728/حكم-من-شك-هل-اتم-سبعة-اشواط-ام-لا', lastVerified: '2026-11-28',
  },
  HARAMAIN_CARE_AUTHORITY: {
    id: 'haramain-care',
    kind: 'OFFICIAL_AUTHORITY' as const,
    bookOrAuthorityAr: 'الهيئة العامة للعناية بشؤون المسجد الحرام والمسجد النبوي',
    bookOrAuthorityEn: 'General Authority for the Care of the Affairs of the Two Holy Mosques',
    citationAr: 'أرقام البوابات الرسمية، عربات الطواف، أمانات الساحات، ومواقع مياه زمزم',
    citationEn: 'Official gate numbers, upper-floor cart zones, lockers, and Zamzam stations',
    url: 'https://www.alharamain.gov.sa/',
    lastVerified: '1448 هـ / 2026-11',
  },
  NUSUK_MINISTRY_HAJJ: {
    id: 'nusuk-official',
    kind: 'OFFICIAL_AUTHORITY' as const,
    bookOrAuthorityAr: 'وزارة الحج والعمرة السعودية — منصة نُسك',
    bookOrAuthorityEn: 'Saudi Ministry of Hajj & Umrah — Nusuk Portal',
    citationAr: 'تصاريح العمرة والروضة الشريفة وحجز عربات الحرمين الكهربائية',
    citationEn: 'Official permits for Umrah, Al-Rawdah (incl. Instant Track), and mobility carts',
    url: 'https://www.nusuk.sa/',
    lastVerified: '1448 هـ / 2026-11',
  },
  GACA_ZAMZAM_CIRCULAR: {
    id: 'gaca-zamzam',
    kind: 'OFFICIAL_AUTHORITY' as const,
    bookOrAuthorityAr: 'الهيئة العامة للطيران المدني السعودي (GACA)',
    bookOrAuthorityEn: 'General Authority of Civil Aviation (GACA)',
    citationAr: 'تعميم شحن عبوة واحدة (5 لتر) من مشروع سقيا زمزم بمنافذ المطارات المعتمدة (~12 ر.س)',
    citationEn: 'Aviation rule: one factory-sealed 5L Zamzam carton per passenger on dedicated belt (~12 SAR)',
    url: 'https://gaca.gov.sa/',
    lastVerified: '1448 هـ / 2026-11',
  },
  MAKKAH_TRANSPORT_TARIFF: {
    id: 'tga-makkah-bus',
    kind: 'FIELD_TARIFF' as const,
    bookOrAuthorityAr: 'الهيئة الملكية لمدينة مكة — مشروع حافلات مكة والهيئة العامة للنقل',
    bookOrAuthorityEn: 'Royal Commission for Makkah & Transport General Authority',
    citationAr: 'الأسعار الميدانية الاسترشادية لسيارات الأجرة بالعداد، حافلات مكة (~4 ر.س)، وقطار الحرمين',
    citationEn: 'Reference taxi ranges, flat Makkah Bus (~4 SAR), and official HHR station routes',
    url: 'https://makkahbus.sa/',
    lastVerified: '1448 هـ / 2026-11',
  },
  UMM_AL_QURA_CALENDAR: {
    id: 'umm-alqura',
    kind: 'OFFICIAL_AUTHORITY' as const,
    bookOrAuthorityAr: 'تقويم أم القرى الرسمي (الرياض / مكة المكرمة UTC+3)',
    bookOrAuthorityEn: 'Official Umm Al-Qura Calendar (UTC+3)',
    citationAr: 'زاوية الفجر 18.5°، العشاء +90 دقيقة بعد المغرب (و+120 دقيقة في رمضان المبارك)',
    citationEn: 'Fajr 18.5°, Isha +90 min post-Maghrib (+120 min during Ramadan per Umm Al-Qura)',
    lastVerified: '1448 هـ / 2026-11',
  },
} as const satisfies Record<string, KnowledgeReference>;
