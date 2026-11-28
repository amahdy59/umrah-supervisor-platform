import {
  BUDGET_EXAMPLES, copy, ESSENTIALS_REVIEWED, ESSENTIALS_SOURCES, findEssentialsCards, findEssentialsExtras,
  PHRASES, quoteIsCurrent, VISITOR_PLANS,
  type EssentialsSourceId, type EssentialsTopic, type LocalizedCopy, type PhraseLanguage,
} from '../../guidance/everyday-essentials.js';
import { getCurrentLanguage } from '../i18n.js';
import { escapeHtml } from '../shared.js';

let topic: EssentialsTopic = 'connect';
let query = '';
let phraseLanguage: PhraseLanguage = 'ar';
let city: 'MAKKAH' | 'MADINAH' = 'MAKKAH';
const topics: Array<{ id: EssentialsTopic; name: LocalizedCopy; hint: LocalizedCopy }> = [
  { id: 'connect', name: copy('الشريحة والدفع', 'SIM & payment'), hint: copy('اشترِ باقة تناسب مدة زيارتك وتحقق من الشروط.', 'Choose a plan for your stay and check its terms.') },
  { id: 'hotel', name: copy('الفندق والشحن', 'Hotel & charging'), hint: copy('بطاقة الكهرباء، المحوّل، والخروج من الفندق.', 'Room power, adapters and getting out of the hotel.') },
  { id: 'shopping', name: copy('الطعام والمتاجر', 'Food & shops'), hint: copy('أساسيات يومية، أمثلة أسعار، وصيدليات.', 'Daily supplies, price examples and pharmacies.') },
  { id: 'phrases', name: copy('عبارات مفيدة', 'Useful phrases'), hint: copy('اختر اللغة وافتح العبارة لتُريها لمن يساعدك.', 'Choose a language and open a phrase to show a helper.') },
  { id: 'help', name: copy('اطلب مساعدة', 'Get help'), hint: copy('اختر الجهة المناسبة للموقف.', 'Choose the right service for the situation.') },
];

export function openEverydayEssentials(nextTopic: EssentialsTopic): HTMLElement | null {
  topic = nextTopic;
  query = '';
  renderEverydayEssentials();
  const disclosure = document.getElementById('essentials-disclosure') as HTMLDetailsElement | null;
  if (disclosure) disclosure.open = true;
  const input = document.getElementById('essentials-search') as HTMLInputElement | null;
  if (input) input.value = '';
  return document.querySelector<HTMLElement>(`[data-essentials-topic="${nextTopic}"]`);
}

export function renderEverydayEssentials(defaultCity: 'MAKKAH' | 'MADINAH' = city): void {
  city = defaultCity;
  const container = document.getElementById('everyday-essentials');
  if (!container) return;
  const isEn = getCurrentLanguage() === 'en';
  const pick = (value: LocalizedCopy) => escapeHtml(isEn ? value.en : value.ar);
  const label = (ar: string, en: string) => pick(copy(ar, en));
  const sourceLinks = (ids: EssentialsSourceId[]) => `<details class="essentials-sources"><summary>${label('المصادر وطبيعة المعلومة', 'Sources & evidence')}</summary><ul>${ids.map((id) => {
    const source = ESSENTIALS_SOURCES[id];
    const kind = source.kind === 'visitor' ? label('تجربة فردية؛ ليست إرشاداً رسمياً', 'Individual experience; not official guidance') : source.kind === 'retailer' ? label('موقع المتجر؛ تحقق من الفرع والسعر', 'Retailer; confirm branch and price') : label('جهة رسمية', 'Official source');
    return `<li><a href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">${pick(source.label)} <span aria-hidden="true">↗</span></a><small>${kind}</small></li>`;
  }).join('')}</ul></details>`;
  const mapLink = (name: string, title: string) => `<a class="btn btn-secondary btn-compact" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(`${name} ${city === 'MAKKAH' ? 'Masjid al Haram Makkah' : 'Al Masjid an Nabawi Madinah'}`)}" target="_blank" rel="noopener noreferrer">${escapeHtml(title)} <span aria-hidden="true">↗</span></a>`;
  const reviewed = new Date(`${ESSENTIALS_REVIEWED}T12:00:00Z`).toLocaleDateString(isEn ? 'en-GB' : 'ar-EG', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Riyadh' });

  if (!container.dataset.initialized) {
    container.innerHTML = `<details id="essentials-disclosure" class="card essentials-shell">
      <summary class="essentials-launcher"><span><strong data-essentials-title></strong><span class="text-muted" data-essentials-intro></span></span><span aria-hidden="true">＋</span></summary>
      <div class="essentials-body"><div class="essentials-review" data-essentials-review></div>
        <div class="essentials-topic-list" role="group" data-essentials-topics></div>
        <search class="essentials-search"><label for="essentials-search" data-essentials-search-label></label><input id="essentials-search" type="search" class="field-input" autocomplete="off" aria-controls="essentials-results"></search>
        <p id="essentials-result-status" role="status" class="essentials-hint"></p>
        <div id="essentials-results"></div>
        <details class="essentials-method"><summary data-essentials-method-title></summary><p data-essentials-method></p></details>
      </div></details>`;
    container.dataset.initialized = 'true';
    container.addEventListener('click', (event) => {
      const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-essentials-topic]');
      if (!button) return;
      topic = button.dataset.essentialsTopic as EssentialsTopic;
      query = '';
      const input = container.querySelector<HTMLInputElement>('#essentials-search');
      if (input) input.value = '';
      renderEverydayEssentials();
    });
    container.querySelector<HTMLInputElement>('#essentials-search')?.addEventListener('input', (event) => {
      query = (event.target as HTMLInputElement).value;
      renderEverydayEssentials();
    });
    container.addEventListener('change', (event) => {
      const select = event.target as HTMLSelectElement;
      if (select.id === 'essentials-city') city = select.value as typeof city;
      else if (select.id === 'essentials-phrase-language') phraseLanguage = select.value as PhraseLanguage;
      else return;
      const disclosures = Array.from(container.querySelectorAll<HTMLDetailsElement>('#essentials-results details'));
      const openIndices = disclosures.flatMap((item, index) => item.open ? [index] : []);
      renderEverydayEssentials();
      const updated = container.querySelectorAll<HTMLDetailsElement>('#essentials-results details');
      openIndices.forEach((index) => { if (updated[index]) updated[index].open = true; });
      container.querySelector<HTMLElement>(`#${select.id}`)?.focus({ preventScroll: true });
    });
  }

  const text = (selector: string, value: string) => { const node = container.querySelector(selector); if (node) node.textContent = value; };
  text('[data-essentials-title]', isEn ? 'Everyday essentials' : 'دليل الحياة اليومية');
  text('[data-essentials-intro]', isEn ? 'SIMs, hotel power, tea, shops and help — open what you need.' : 'الشريحة، كهرباء الفندق، الشاي والمتاجر والمساعدة — افتح ما تحتاجه فقط.');
  text('[data-essentials-review]', `${isEn ? 'Reviewed' : 'مراجعة'} ${reviewed} · ${isEn ? 'Prices and services can change. Sources open online.' : 'قد تتغير الأسعار والخدمات. فتح المصادر يحتاج اتصالاً.'}`);
  text('[data-essentials-search-label]', isEn ? 'Find a practical answer' : 'ابحث عن إجابة عملية');
  const search = container.querySelector<HTMLInputElement>('#essentials-search');
  if (search) search.placeholder = isEn ? 'SIM, key card, plug, tea…' : 'شريحة، بطاقة، محوّل، شاي…';
  text('[data-essentials-method-title]', isEn ? 'How we chose these tips' : 'كيف اخترنا هذه النصائح؟');
  text('[data-essentials-method]', isEn
    ? 'Visitor discussions raised SIM pricing, room power, food costs and lift delays. They are individual accounts, not a survey or proof about a business. We turned the useful issues into practical steps, linking operators, regulators and retailers wherever available. Price allowances are editorial planning examples, not measured averages or guaranteed Haram prices. Phrase translations are a basic communication aid; use an interpreter for contracts or clinical discussions.'
    : 'لفتت تجارب الزوار الانتباه إلى أسعار الشرائح وكهرباء الغرف والطعام وتأخر المصاعد. هي تجارب فردية وليست مسحاً أو دليلاً على متجر بعينه. حوّلنا المفيد منها إلى خطوات وربطناها بالمشغّلين والجهات الرسمية والمتاجر حيث أمكن. مخصصات الميزانية أمثلة تحريرية وليست متوسطات مقاسة أو أسعاراً مضمونة قرب الحرم. العبارات وسيلة تواصل بسيطة؛ اطلب مترجماً للعقود والمناقشات الطبية.');
  const controls = container.querySelector<HTMLElement>('[data-essentials-topics]')!;
  controls.setAttribute('aria-label', isEn ? 'Everyday essentials topics' : 'موضوعات دليل الحياة اليومية');
  // Preserve the focused topic buttons while the results change.
  for (const item of topics) {
    let button = controls.querySelector<HTMLButtonElement>(`[data-essentials-topic="${item.id}"]`);
    if (!button) {
      button = document.createElement('button'); button.type = 'button'; button.className = 'btn btn-secondary essentials-topic';
      button.dataset.essentialsTopic = item.id; button.setAttribute('aria-controls', 'essentials-results'); controls.appendChild(button);
    }
    button.textContent = isEn ? item.name.en : item.name.ar;
    button.setAttribute('aria-pressed', String(!query.trim() && topic === item.id));
  }
  const cards = findEssentialsCards(topic, query);
  const extras = findEssentialsExtras(topic, query);
  const resultCount = cards.length + Object.values(extras).filter(Boolean).length;
  text('#essentials-result-status', query.trim()
    ? (resultCount ? `${resultCount} ${isEn ? 'matching results' : 'نتيجة مطابقة'}` : (isEn ? 'No tips found. Try “SIM”, “plug” or “tea”.' : 'لا توجد نتائج. جرّب «شريحة» أو «محوّل» أو «شاي».'))
    : (isEn ? topics.find((item) => item.id === topic)!.hint.en : topics.find((item) => item.id === topic)!.hint.ar));

  const socketVisual = `<figure class="essentials-socket"><svg viewBox="0 0 160 130" width="120" height="98" role="img" aria-label="${label('شكل مقبس G بثلاث فتحات مستطيلة', 'Type G socket with three rectangular openings')}"><rect x="10" y="5" width="140" height="120" rx="18" fill="none" stroke="currentColor" stroke-width="3"/><rect x="71" y="24" width="18" height="34" rx="2" fill="currentColor"/><rect x="36" y="77" width="32" height="16" rx="2" fill="currentColor"/><rect x="92" y="77" width="32" height="16" rx="2" fill="currentColor"/></svg><figcaption><strong>Type G</strong><span>${label('3 فتحات مستطيلة • رسم للتعرّف فقط', '3 rectangular openings • identification sketch')}</span></figcaption></figure>`;
  let html = cards.map((card) => `<details class="essentials-tip"><summary><strong>${pick(card.title)}</strong><span>${pick(card.takeaway)}</span></summary><div class="essentials-tip-body">${card.visual === 'socket' ? socketVisual : ''}<ol>${card.steps.map((step) => `<li>${pick(step)}</li>`).join('')}</ol>${card.caution ? `<p class="info-box-warn">${pick(card.caution)}</p>` : ''}${sourceLinks(card.sources)}</div></details>`).join('');

  if (extras.plans) {
    html += `<details class="essentials-tip"><summary><strong>${label('قارن باقات الزوار بسرعة', 'Compare visitor SIMs')}</strong><span>${label('أمثلة منشورة وليست ترتيباً لأفضل تغطية.', 'Published examples, not a coverage ranking.')}</span></summary><div class="essentials-tip-body"><div class="essentials-comparison">${VISITOR_PLANS.map((plan) => {
      const current = quoteIsCurrent(plan.validUntil);
      const price = current && plan.priceSar !== undefined ? `${plan.priceSar.toLocaleString(isEn ? 'en' : 'ar')} ${isEn ? 'SAR incl. VAT' : 'ر.س شامل الضريبة'}` : label('تحقق من السعر الحالي', 'Check the current price');
      return `<article><h4>${escapeHtml(plan.operator)} · ${escapeHtml(plan.plan)}</h4><strong>${price}</strong>${current && plan.generalGb !== undefined ? `<p><bdi>${plan.generalGb} GB</bdi> · ${plan.days} ${label('يوماً', 'days')} · ${plan.minutes} ${label('دقيقة', 'minutes')}</p>` : ''}<p>${pick(plan.note)}</p><a href="${escapeHtml(ESSENTIALS_SOURCES[plan.source].url)}" target="_blank" rel="noopener noreferrer">${label('راجع عرض المشغّل', 'Check operator offer')} <span aria-hidden="true">↗</span></a></article>`;
    }).join('')}</div><p class="essentials-hint">${label('راجع السعر والصلاحية والتجديد في يوم الشراء. جودة الشبكة تتأثر بالمبنى والزحام؛ لا نفترض أن شركة واحدة الأفضل لكل فندق.', 'Confirm price, validity and renewal on purchase day. Coverage varies with buildings and crowds; no operator is assumed best for every hotel.')}</p></div></details>`;
  }
  if (extras.shopping) {
    html += `<details class="essentials-tip"><summary><strong>${label('كم أخصص للأساسيات؟', 'What might basics cost?')}</strong><span>${label('افصل بين سعر تجزئة منشور ومخصص ميزانية تقريبي.', 'Distinguish retail examples from planning allowances.')}</span></summary><div class="essentials-tip-body"><p class="essentials-hint">${label('الأسعار أدناه ليست عروضاً من فرع الحرم. الحجم والموسم والمحل والخدمة تغير الإجمالي؛ تأكد قبل الطلب.', 'These are not quotes from a Haram branch. Size, season, shop and service affect the total; confirm before ordering.')}</p><dl class="essentials-prices">${BUDGET_EXAMPLES.map((item) => `<div><dt>${pick(item.item)}<small>${item.type === 'retail' ? label('مثال تجزئة منشور', 'Published retail example') : label('مخصص تخطيطي؛ ليس متوسطاً مقاساً', 'Planning allowance; not a measured average')}</small></dt><dd>${quoteIsCurrent(item.validUntil) ? pick(item.amount) : label('راجع السعر الحالي', 'Check current price')}</dd></div>`).join('')}</dl>${sourceLinks(['milk', 'water', 'foodReport', 'teaReport'])}</div></details>`;
    html += `<details class="essentials-tip"><summary><strong>${label('ابحث عن متجر في مدينتك', 'Find a shop in your city')}</strong><span>${label('روابط بحث وليست مواقع فروع تم التحقق منها ميدانياً.', 'Search links, not field-verified branch pins.')}</span></summary><div class="essentials-tip-body"><label for="essentials-city">${label('المدينة', 'City')}</label><select id="essentials-city" class="field-input"><option value="MAKKAH" ${city === 'MAKKAH' ? 'selected' : ''}>${label('مكة المكرمة', 'Makkah')}</option><option value="MADINAH" ${city === 'MADINAH' ? 'selected' : ''}>${label('المدينة المنورة', 'Madinah')}</option></select><div class="essentials-links">${mapLink('BinDawood', label('بن داود', 'BinDawood'))}${mapLink('Nahdi pharmacy', label('صيدلية النهدي', 'Nahdi pharmacy'))}${mapLink('Al Dawaa pharmacy', label('صيدلية الدواء', 'Al-Dawaa pharmacy'))}${mapLink('tea cafeteria', label('شاي وكافتيريا', 'Tea & cafeterias'))}</div><p class="essentials-hint">${label('الخرائط تحتاج اتصالاً. تحقق من ساعات العمل والطريق الفعلي ومدخل الفرع مع الاستقبال، خاصة للكراسي المتحركة.', 'Maps need a connection. Confirm opening hours, the actual route and entrance with reception, especially for wheelchair access.')}</p></div></details>`;
  }
  if (extras.phrases) {
    html += `<label for="essentials-phrase-language">${label('اللغة التي تريد إظهارها', 'Language to show')}</label><select id="essentials-phrase-language" class="field-input">${[['ar', 'العربية'], ['en', 'English'], ['ur', 'اردو'], ['idn', 'Bahasa Indonesia']].map(([value, name]) => `<option value="${value}" ${phraseLanguage === value ? 'selected' : ''}>${name}</option>`).join('')}</select><div class="essentials-phrases">${PHRASES.map((phrase) => `<details class="essentials-tip"><summary>${pick(phrase.meaning)}</summary><div class="essentials-phrase" lang="${phraseLanguage === 'idn' ? 'id' : phraseLanguage}" dir="${phraseLanguage === 'ar' || phraseLanguage === 'ur' ? 'rtl' : 'ltr'}">${escapeHtml(phraseLanguage === 'en' ? phrase.meaning.en : phraseLanguage === 'idn' ? phrase.idn : phrase[phraseLanguage])}</div></details>`).join('')}</div>`;
  }
  if (extras.help) {
    html = `<div class="essentials-help-grid">${[
      ['997', copy('إسعاف', 'Ambulance'), 'emergency'],
      ['911', copy('طوارئ في مكة والمدينة', 'Emergency in Makkah & Madinah'), 'emergency'],
      ['937', copy('استشارة صحية', 'Health advice'), 'health'],
      ['930', copy('مشكلة فندقية أو سياحية', 'Hotel or tourism complaint'), 'tourism'],
      ['19966', copy('مساعدة في شكوى اتصالات', 'Telecom complaint help'), 'complaint'],
    ].map(([number, name, source]) => `<div><span>${pick(name as LocalizedCopy)}</span><a class="btn ${number === '997' || number === '911' ? 'btn-danger' : 'btn-secondary'}" href="tel:${number}"><bdi>${number}</bdi> · ${label('اتصال', 'Call')}</a><a class="essentials-phone-source" href="${ESSENTIALS_SOURCES[source as EssentialsSourceId].url}" target="_blank" rel="noopener noreferrer">${label('المصدر', 'Source')} ↗</a></div>`).join('')}</div><p class="essentials-hint">${label('لخطر فوري استخدم الطوارئ؛ 937 للاستشارة الصحية و930 للشكاوى السياحية، وليسا بديلاً عن الإسعاف.', 'For immediate danger, use emergency services. Health advice (937) and tourism complaints (930) do not replace an ambulance.')}</p>${html}`;
  }
  container.querySelector<HTMLElement>('#essentials-results')!.innerHTML = html;
}
