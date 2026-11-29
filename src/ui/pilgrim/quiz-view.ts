import { getCurrentLanguage, t } from '../i18n.js';
import { escapeHtml, showToast } from '../shared.js';
import { REF_CATALOG, type KnowledgeReference } from '../../guidance/references.js';
import { renderReferencePillsHtml } from '../references-ui.js';

const QUIZ_SOURCES: Record<string, KnowledgeReference[]> = {
  'q-miqat-flight': [REF_CATALOG.LAJNAH_MIQAT_CROSSING],
  'q-wudu-tawaf': [REF_CATALOG.DARIFTA_WUDU_TAWAF, REF_CATALOG.IBNBAZ_WUDU_TAWAF],
  'q-forgetful-perfume': [REF_CATALOG.IBNBAZ_SCENT_IHRAM, REF_CATALOG.IBN_MAJAH_2043_FORGETTING],
  'q-black-stone-crowd': [REF_CATALOG.BUKHARI_1613_BLACK_STONE_SIGN],
  'q-women-miqat-haid': [REF_CATALOG.AGREED_AISHA_HAID_MIQAT],
  'q-men-herwala': [REF_CATALOG.MUSLIM_1218_SAFA_MARWA],
  'q-lap-doubt': [REF_CATALOG.IBNBAZ_LAP_DOUBT],
};

export interface QuizQuestion {
  id: string;
  genderFilter?: 'MALE' | 'FEMALE';
  questionAr: string;
  questionEn: string;
  optionsAr: string[];
  optionsEn: string[];
  correctIndex: number;
  explanationAr: string;
  explanationEn: string;
  referenceAr: string;
  referenceEn: string;
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-miqat-flight',
    questionAr: 'إذا نمت في الطائرة وتجاوزت الميقات دون إحرام حتى هبطت في مطار جدة، ما الإجراء الشرعي الصحيح؟',
    questionEn: 'If you slept on the flight and crossed the Miqat without entering Ihram until landing in Jeddah, what is the proper ruling?',
    optionsAr: [
      'أحرم من مطار جدة ولا شيء عليّ لأنني كنت نائماً',
      'أعود للميقات (كالجحفة/رابغ أو السيل) لأحرم منه فلا دم عليّ، فإن تعذّر وأحرمت من جدة لزم دم جبران',
      'تبطل العمرة بالكامل ولا يصح الإحرام في هذه السفرة',
    ],
    optionsEn: [
      'Enter Ihram from Jeddah Airport with no penalty since I was asleep',
      'Return to a Miqat (e.g. Juhfah/Rabigh or Qarn al-Manazil) to enter Ihram with no penalty; if impossible and entering Ihram from Jeddah, a fidyah sacrifice applies',
      'The Umrah is completely invalid for this trip',
    ],
    correctIndex: 1,
    explanationAr: 'مطار جدة داخل المواقيت؛ فمن تجاوز الميقات غير محرم وجب عليه الرجوع إليه للإحرام، فإن أحرم من مكانه دون رجوع فعليه دم (شاة) لترك واجب الإحرام من الميقات.',
    explanationEn: 'Jeddah Airport is inside the Miqat boundary. One must return to a Miqat to enter Ihram; otherwise entering Ihram from Jeddah requires a compensatory fidyah.',
    referenceAr: 'صحيح البخاري (1524) • فتاوى اللجنة الدائمة',
    referenceEn: 'Sahih al-Bukhari #1524 • Standing Committee Fatwas',
  },
  {
    id: 'q-wudu-tawaf',
    questionAr: 'إذا انتقض وضوؤك أثناء الشوط الرابع من الطواف، ماذا تفعل؟',
    questionEn: 'If your ablution (wudu) breaks during the 4th circuit of Tawaf, what should you do?',
    optionsAr: [
      'أكمل الطواف بلا وضوء ثم أتوضأ قبل ركعتي المقام',
      'أخرج فوراً بهدوء لأتوضأ، ثم أعود لإكمال الأشواط المتبقية (أو أستأنف من البداية خروجاً من الخلاف)',
      'أخرج من الإحرام فوراً وأذبح فدية',
    ],
    optionsEn: [
      'Continue Tawaf without wudu and only make wudu before the 2 rak’ahs',
      'Exit calmly to renew wudu, then return to complete the remaining circuits (or restart from Lap 1 as precaution)',
      'Exit Ihram immediately and pay a penalty',
    ],
    correctIndex: 1,
    explanationAr: 'اخرج بهدوء لتجديد الوضوء. تجيز دار الإفتاء المصرية الإكمال من موضع التوقف عند العودة مباشرة، بينما يرى ابن باز إعادة الطواف من أوله. اقرأ تفصيل القولين واتبع توجيه عالم تثق به لحالتك.',
    explanationEn: 'Leave calmly to renew wudu. Egyptian Dar al-Ifta permits resuming from the stopping point on returning promptly; Ibn Baz requires restarting. Read both views and follow a trusted scholar’s advice for your circumstances.',
    referenceAr: 'المغني لابن قدامة • المجموع للنووي',
    referenceEn: 'Al-Mughni (Ibn Qudamah) • Al-Majmu (An-Nawawi)',
  },
  {
    id: 'q-forgetful-perfume',
    questionAr: 'غسلت يديك بصابون معطّر في الفندق أو المطار ناسياً أنك مُحرم، فما الحكم؟',
    questionEn: 'You washed your hands with scented soap forgetfully while in Ihram—what is required?',
    optionsAr: [
      'تغسل أثر الطيب بالماء فوراً متى تذكرت، ولا فدية عليك ولا إثم لأنك ناسٍ',
      'تبطل عمرتك ويلزمك إعادة الإحرام من الميقات',
      'يلزمك ذبح شاة فوراً ولو كنت ناسياً',
    ],
    optionsEn: [
      'Wash off the scent with water as soon as you remember; there is no sin or fidyah due to forgetfulness',
      'Your Umrah is void and you must return to the Miqat',
      'A sheep sacrifice is mandatory even if done forgetfully',
    ],
    correctIndex: 0,
    explanationAr: 'من ارتكب محظوراً من الترفه (كالطيب أو لبس المخيط) ناسياً أو جاهلاً فلا فدية عليه ولا إثم، ويكفيه إزالة أثره فور تذكره.',
    explanationEn: 'Commiting a comfort-related restriction (like scent) out of forgetfulness or ignorance carries no sin or penalty; simply wash off the trace immediately.',
    referenceAr: 'صحيح البخاري (1847) • صحيح مسلم (1180)',
    referenceEn: 'Sahih al-Bukhari #1847 • Sahih Muslim #1180',
  },
  {
    id: 'q-black-stone-crowd',
    questionAr: 'عند الزحام الشديد حول الحجر الأسود في صحن المطاف، ما السنة النبوية الصحيحة؟',
    questionEn: 'When the crowd around the Black Stone is dense during Tawaf, what is the authentic Prophetic Sunnah?',
    optionsAr: [
      'المزاحمة والتدافع للوصول لتقبيله لأن الطواف لا يصح إلا بتقبيله',
      'الوقوف طويلاً في مسار المطاف وتطويل الدعاء أمام الحجر',
      'الإشارة إليه عن بُعد باليد اليمنى والتكبير («بسم الله والله أكبر») والمضي دون مزاحمة ولا تقبيل لليد',
    ],
    optionsEn: [
      'Push through the crowd to kiss it because Tawaf is invalid without touching it',
      'Stop in the middle of the Mataf flow for a long supplication',
      'Point toward it from afar with the right hand, say “Bismillah, Allahu Akbar,” and keep walking calmly without kissing the hand',
    ],
    correctIndex: 2,
    explanationAr: 'تقبيل الحجر سنة وإيذاء المسلمين بالزحام حرام؛ والسنة عند الزحام الإشارة باليد اليمنى من بعيد مع التكبير دون الوقوف لتعطيل المطاف.',
    explanationEn: 'Kissing the Black Stone is a Sunnah while harming others by pushing is forbidden. Pointing with the right hand from afar while saying Allahu Akbar fulfills the Sunnah.',
    referenceAr: 'صحيح البخاري (1612، 1613)',
    referenceEn: 'Sahih al-Bukhari #1612 & #1613',
  },
  {
    id: 'q-women-miqat-haid',
    genderFilter: 'FEMALE',
    questionAr: 'للمعتمرة: إذا نزل الحيض قبل الوصول إلى الميقات أو عنده، ماذا تفعل المرأة؟',
    questionEn: 'For female pilgrims: If menstruation begins before or at the Miqat, what should she do?',
    optionsAr: [
      'تتجاوز الميقات بلا نية ولا إحرام، ثم تحرم من الفندق بمكة بعد أن تطهر',
      'تغتسل وتتحفظ وتعقد نية الإحرام وتلبّي من الميقات كالمعتاد، وتنتظر بمكة لا تطوف بالبيت حتى تطهر وتغتسل',
      'تطوف وتسعى وهي حائض دون انتظار لأنها في سفر',
    ],
    optionsEn: [
      'Pass the Miqat without intention and enter Ihram from the Makkah hotel once pure',
      'Enter Ihram and recite Talbiyah at the Miqat as normal, then wait in Makkah until pure before performing Tawaf',
      'Perform Tawaf while menstruating immediately without waiting',
    ],
    correctIndex: 1,
    explanationAr: 'الإحرام ينعقد من الميقات للحائض والنفساء كما أمر النبي ﷺ عائشة وأسماء بنت عميس؛ فتُحرم من الميقات وتمكث بمكة حتى تطهر ثم تطوف وتسعى وتقصر.',
    explanationEn: 'A menstruating woman must still enter Ihram at the Miqat, then remain in Ihram in Makkah until she is pure and performs ghusl, after which she performs Tawaf and Sa’i.',
    referenceAr: 'صحيح البخاري (1650) • صحيح مسلم (1211)',
    referenceEn: 'Sahih al-Bukhari #1650 • Sahih Muslim #1211',
  },
  {
    id: 'q-men-herwala',
    genderFilter: 'MALE',
    questionAr: 'ما حكم الإسراع (الهرولة) بين العلمين الأخضرين في السعي، والرَّمَل في الأشواط الثلاثة الأولى من الطواف؟',
    questionEn: 'What is the ruling on walking briskly between the green lights in Sa’i and Ramal in the first 3 laps of Tawaf?',
    optionsAr: [
      'واجب على الرجال والنساء معاً وتبطل العمرة بتركه',
      'سُنّة للرجال القادرين فقط بشرط عدم إيذاء الطائفين، ولا يُشرع للنساء مطلقاً بل يمشين بسكينة',
      'مكروه في المسجد الحرام مطلقاً',
    ],
    optionsEn: [
      'Mandatory for both men and women; omitting it invalidates Umrah',
      'Sunnah for able men only when there is no crowding; women always walk calmly at a normal pace',
      'Disliked in Masjid al-Haram at all times',
    ],
    correctIndex: 1,
    explanationAr: 'الرَّمَل في الأشواط الثلاثة الأولى والهرولة بين العلمين الأخضرين سنة للرجال دون النساء، وتسقط عند الزحام أو العجز ولا شيء على تاركها.',
    explanationEn: 'Ramal and walking briskly between the green markers are Sunnah for able men only when space permits, and never apply to women.',
    referenceAr: 'صحيح مسلم (1218) • الإجماع لابن المنذر',
    referenceEn: 'Sahih Muslim #1218 • Al-Ijma (Ibn al-Mundhir)',
  },
  {
    id: 'q-lap-doubt',
    questionAr: 'إذا شككت أثناء الطواف أو السعي هل أتممت (3 أشواط أم 4 أشواط) ولم يترجح لديك أحدهما، فما القاعدة الشرعية؟',
    questionEn: 'If you become unsure during Tawaf or Sa’i whether you completed 3 or 4 laps, what is the scholarly rule?',
    optionsAr: [
      'أبني على اليقين وهو العدد الأقل (3 أشواط) وأكمل الباقي حتى 7',
      'أبني على العدد الأكثر (4 أشواط) تيسيراً',
      'أقطع الطواف وأعيده من الشوط الأول وجوباً',
    ],
    optionsEn: [
      'Build on certainty—the lower number (3 laps)—and complete the remaining laps to 7',
      'Take the higher number (4 laps) for convenience',
      'Cancel the Tawaf and restart from Lap 1',
    ],
    correctIndex: 0,
    explanationAr: 'القاعدة الفقهية المطردة: «اليقين لا يزول بالشك»؛ فالأقل (3) متيقن والرابع مشكوك فيه، فيبني على الأقل ويتم سبعة أشواط بيقين.',
    explanationEn: 'Under the principle “Certainty is not overruled by doubt,” the lower count (3) is certain while the 4th is doubtful—so count it as 3 and continue to 7.',
    referenceAr: 'صحيح مسلم (571) • المغني لابن قدامة',
    referenceEn: 'Sahih Muslim #571 • Al-Mughni',
  },
];

const QUIZ_STORAGE_KEY = 'umrah_readiness_quiz_score_v1';

let currentQuestionIdx = 0;
let selectedOptionIdx: number | null = null;
let quizScore = 0;
let quizCompleted = false;
let activeGender: 'MALE' | 'FEMALE' = 'MALE';
const answeredChoices = new Map<string, number>();

function getFilteredQuestions(gender: 'MALE' | 'FEMALE'): QuizQuestion[] {
  return QUIZ_QUESTIONS.filter((q) => !q.genderFilter || q.genderFilter === gender);
}

export function resetUmrahQuiz(gender: 'MALE' | 'FEMALE' = activeGender): void {
  activeGender = gender;
  currentQuestionIdx = 0;
  selectedOptionIdx = null;
  quizScore = 0;
  quizCompleted = false;
  answeredChoices.clear();
  renderUmrahReadinessQuiz(gender);
}

export function renderUmrahReadinessQuiz(gender: 'MALE' | 'FEMALE' = activeGender): void {
  if (gender !== activeGender) {
    currentQuestionIdx = 0;
    selectedOptionIdx = null;
    quizScore = 0;
    quizCompleted = false;
    answeredChoices.clear();
  }
  activeGender = gender;
  const container = document.getElementById('umrah-readiness-quiz-container');
  if (!container) return;

  const isEn = getCurrentLanguage() === 'en';
  const questions = getFilteredQuestions(gender);
  if (currentQuestionIdx >= questions.length) {
    currentQuestionIdx = 0;
  }

  let bestScore: number | null = null;
  try {
    const raw = localStorage.getItem(QUIZ_STORAGE_KEY);
    if (raw !== null) bestScore = Number(raw);
  } catch {
    bestScore = null;
  }

  if (quizCompleted) {
    const pct = Math.round((quizScore / questions.length) * 100);
    const missedQuestions = questions.filter((item) => answeredChoices.get(item.id) !== item.correctIndex);
    const reviewHtml =
      missedQuestions.length > 0
        ? `
          <div style="margin:0.85rem 0;text-align:start;border-top:1px solid var(--border);padding-top:0.75rem;">
            <strong style="font-size:0.9rem;color:var(--primary-ink);display:block;margin-bottom:0.45rem;">
              ${isEn ? 'Topics recommended for review:' : 'مسائل يُنصح بمراجعتها:'}
            </strong>
            <div class="divided-list">
              ${missedQuestions
                .map(
                  (item) => `
                  <div class="divided-row" style="font-size:0.87rem;line-height:1.7;">
                    <strong style="color:var(--text);display:block;margin-bottom:0.2rem;">${escapeHtml(isEn ? item.questionEn : item.questionAr)}</strong>
                    <span style="color:var(--text-muted);">${escapeHtml(isEn ? item.explanationEn : item.explanationAr)}</span>
                    ${renderReferencePillsHtml(QUIZ_SOURCES[item.id], isEn)}
                  </div>
                `
                )
                .join('')}
            </div>
          </div>
        `
        : '';

    container.innerHTML = `
      <div class="card" style="margin-bottom:1.15rem;" aria-labelledby="quiz-heading">
        <div class="card-header">
          <h2 id="quiz-heading" class="card-title">${escapeHtml(t('quiz.cardTitle'))}</h2>
          <span class="badge badge-success">${isEn ? `Practice score: ${quizScore}/${questions.length}` : `نتيجة التدريب: ${quizScore}/${questions.length}`} (${pct}%)</span>
        </div>
        <div style="padding:0.35rem 0 0.75rem;">
          <strong style="font-size:1.05rem;color:var(--primary-ink);display:block;margin-bottom:0.3rem;">
            ${
              isEn
                ? `Practice score: ${quizScore} of ${questions.length} scenarios answered accurately`
                : `نتيجة التدريب العملي: أجبت بدقة على ${quizScore} من أصل ${questions.length} مواقف مختارة`
            }
          </strong>
          <p style="font-size:0.88rem;color:var(--text-muted);line-height:1.65;">
            ${
              missedQuestions.length === 0
                ? isEn
                  ? 'Well done on these selected scenarios. Use the Fiqh reference below whenever a specific question arises.'
                  : 'أحسنت في هذه المواقف التدريبية المختارة؛ ويمكنك الرجوع لموسوعة المسائل بالأسفل متى احتجت تفصيلاً أو دليلاً.'
                : isEn
                  ? 'Review the missed scenarios below with their direct scholarly sources, or retake the practice set.'
                  : 'راجع المواقف التي تحتاج تثبيتاً أدناه مع مصادرها المباشرة، أو أعد التدريب متى شئت.'
            }
          </p>
          ${reviewHtml}
        </div>
        <button type="button" id="btn-quiz-restart" class="btn btn-primary btn-compact">
          ${escapeHtml(t('quiz.restartBtn'))}
        </button>
      </div>
    `;
    container.querySelector('#btn-quiz-restart')?.addEventListener('click', () => {
      resetUmrahQuiz(activeGender);
    });
    return;
  }

  const q = questions[currentQuestionIdx];
  const progressPct = Math.round(((currentQuestionIdx + (selectedOptionIdx !== null ? 1 : 0)) / questions.length) * 100);
  const questionText = isEn ? q.questionEn : q.questionAr;
  const options = isEn ? q.optionsEn : q.optionsAr;
  const explanation = isEn ? q.explanationEn : q.explanationAr;

  const optionsHtml = options
    .map((opt, idx) => {
      let stateCls = '';
      let icon = '';
      if (selectedOptionIdx !== null) {
        if (idx === q.correctIndex) {
          stateCls = 'quiz-correct';
          icon = '✅';
        } else if (idx === selectedOptionIdx) {
          stateCls = 'quiz-wrong';
          icon = '❌';
        }
      }
      return `
        <button
          type="button"
          class="quiz-option-btn ${stateCls}"
          data-quiz-option="${idx}"
          ${selectedOptionIdx !== null ? 'disabled' : ''}
        >
          <span>${escapeHtml(opt)}</span>
          ${icon ? `<span aria-hidden="true">${icon}</span>` : ''}
        </button>
      `;
    })
    .join('');

  const feedbackHtml =
    selectedOptionIdx !== null
      ? `
        <div class="${selectedOptionIdx === q.correctIndex ? 'info-box-neutral' : 'info-box-warn'}" role="status" style="margin-top:0.75rem;border-inline-start:4px solid ${selectedOptionIdx === q.correctIndex ? 'var(--success)' : 'var(--gold)'};">
          <strong>${
            selectedOptionIdx === q.correctIndex
              ? isEn
                ? '✅ Correct Ruling:'
                : '✅ إجابة صحيحة:'
              : isEn
                ? '💡 Correct Scholarly Ruling:'
                : '💡 الصواب الفقهي:'
          }</strong>
          <p style="font-size:0.88rem;line-height:1.7;margin:0.25rem 0 0.4rem;">${escapeHtml(explanation)}</p>
          ${renderReferencePillsHtml(QUIZ_SOURCES[q.id], isEn)}
        </div>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-top:0.75rem;">
          <button type="button" id="btn-quiz-next" class="btn btn-primary" style="flex:1;">
            ${
              currentQuestionIdx + 1 < questions.length
                ? isEn
                  ? 'Next Scenario ➡️'
                  : 'الموقف التالي ⬅️'
                : isEn
                  ? '🎉 View Final Readiness Score'
                  : '🎉 عرض نتيجة الجاهزية النهائية'
            }
          </button>
        </div>
      `
      : '';

  container.innerHTML = `
    <div class="card" style="margin-bottom:1.25rem;" aria-labelledby="quiz-heading">
      <div class="card-header">
        <h2 id="quiz-heading" class="card-title">${escapeHtml(t('quiz.cardTitle'))}</h2>
        <div style="display:flex;gap:0.4rem;align-items:center;flex-wrap:wrap;">
          ${
            bestScore !== null
              ? `<span class="badge badge-success">${isEn ? `Best: ${bestScore}/${questions.length}` : `أفضل نتيجة: ${bestScore}/${questions.length}`}</span>`
              : ''
          }
          <span class="badge badge-primary">${
            isEn ? `Scenario ${currentQuestionIdx + 1} / ${questions.length}` : `موقف ${currentQuestionIdx + 1} من ${questions.length}`
          }</span>
        </div>
      </div>
      <progress class="umrah-progress" max="100" value="${progressPct}" aria-label="${
        isEn ? `Quiz progress ${progressPct}%` : `تقدم الاختبار ${progressPct}%`
      }" style="margin-bottom:0.75rem;"></progress>
      <p style="font-size:0.96rem;font-weight:800;line-height:1.7;color:var(--primary-ink);">
        ${escapeHtml(questionText)}
      </p>
      <div class="quiz-options-list" role="group" aria-label="${escapeHtml(questionText)}">
        ${optionsHtml}
      </div>
      ${feedbackHtml}
    </div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-quiz-option]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (selectedOptionIdx !== null) return;
      const idx = Number(btn.dataset.quizOption);
      selectedOptionIdx = idx;
      answeredChoices.set(q.id, idx);
      if (idx === q.correctIndex) {
        quizScore += 1;
      }
      renderUmrahReadinessQuiz(activeGender);
      (container.querySelector('#btn-quiz-next') as HTMLButtonElement | null)?.focus({ preventScroll: true });
    });
  });

  container.querySelector('#btn-quiz-next')?.addEventListener('click', () => {
    if (currentQuestionIdx + 1 < questions.length) {
      currentQuestionIdx += 1;
      selectedOptionIdx = null;
      renderUmrahReadinessQuiz(activeGender);
      const heading = container.querySelector<HTMLElement>('#quiz-heading');
      heading?.setAttribute('tabindex', '-1');
      heading?.focus({ preventScroll: true });
    } else {
      quizCompleted = true;
      try {
        const prev = Number(localStorage.getItem(QUIZ_STORAGE_KEY) || '0');
        if (quizScore >= prev) {
          localStorage.setItem(QUIZ_STORAGE_KEY, String(quizScore));
        }
      } catch {
        // ignore
      }
      renderUmrahReadinessQuiz(activeGender);
      showToast(
        isEn
          ? `🎓 Quiz complete: ${quizScore}/${questions.length} correct!`
          : `🎓 اكتمل اختبار الجاهزية: ${quizScore} من ${questions.length}`
      );
    }
  });
}
