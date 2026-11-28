import { LEARNING_STAGES, type LearningDestination } from '../../guidance/learning-path.js';
import { getCurrentLanguage } from '../i18n.js';
import { escapeHtml } from '../shared.js';

export function renderLearningPath(navigate: (destination: LearningDestination) => void): void {
  const container = document.getElementById('learning-path');
  if (!container) return;
  const en = getCurrentLanguage() === 'en';
  const pick = (text: { ar: string; en: string }) => escapeHtml(en ? text.en : text.ar);
  const opened = new Set(Array.from(container.querySelectorAll<HTMLDetailsElement>('details[open]')).map((item) => item.id));
  container.innerHTML = `<details id="learning-path-disclosure" class="card learning-path" ${opened.has('learning-path-disclosure') ? 'open' : ''}>
    <summary><strong>${en ? 'Start here: your journey in 4 stages' : 'ابدأ هنا: رحلتك في 4 مراحل'}</strong><span>${en ? 'Before departure → Arrival → Umrah → Daily needs' : 'قبل السفر ← الوصول ← العمرة ← الاحتياجات اليومية'}</span></summary>
    <div class="learning-path-body"><p>${en ? 'Open the stage you need. Each one gives you a goal, a few actions and a question to check your readiness.' : 'افتح المرحلة التي تحتاجها؛ ستجد هدفاً وخطوات قصيرة وسؤالاً يساعدك على التحقق من استعدادك.'}</p>
    <ol class="learning-stages">${LEARNING_STAGES.map((stage, index) => `<li><details id="learning-${stage.id}" ${opened.has(`learning-${stage.id}`) ? 'open' : ''}>
      <summary><strong>${index + 1}. ${pick(stage.title)}</strong><span>${pick(stage.outcome)}</span></summary>
      <div class="learning-stage-body"><ul>${stage.steps.map((step) => `<li>${pick(step)}</li>`).join('')}</ul><p class="learning-check">${pick(stage.check)}</p>
      <div class="essentials-links">${stage.actions.map((action) => `<button type="button" class="btn btn-secondary" data-learning-go="${action.destination}">${pick(action.label)}</button>`).join('')}</div></div>
    </details></li>`).join('')}</ol></div></details>`;
  if (!container.dataset.initialized) {
    container.dataset.initialized = 'true';
    container.addEventListener('click', (event) => {
      const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-learning-go]');
      if (button) navigate(button.dataset.learningGo as LearningDestination);
    });
  }
}
