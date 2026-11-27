import { persistDisabledModuleIds } from './nav-modules.js';
import { icone } from '../core/icons.js';

const ONBOARDING_DONE_KEY = 'adhd-app:onboarding:done';
const PROFILE_DONE_KEY = 'adhd-app:profile:done';

const ALL_MODULE_IDS = [
  'now',
  'dashboard',
  'weather',
  'capture',
  'shopping',
  'recipes',
  'budget',
  'calendar',
  'tasks',
  'habits',
  'medications',
  'mood',
  'journal',
  'memo',
  'notes',
  'pomodoro',
  'focus',
  'breathing',
  'planning-boulot',
  'settings'
];

const ALWAYS_ACTIVE_MODULE_IDS = new Set(['now', 'dashboard', 'settings', 'capture']);

/** Modules accessibles dans les Réglages mais jamais activés automatiquement par l'onboarding. */
const OPT_IN_ONLY_MODULE_IDS = new Set(['planning-boulot']);

/** Un seul écran, une seule question : ce qui t'aiderait. Aucun choix = tous les modules. */
const BESOINS = [
  { id: 'finish', icone: 'circle-check', label: 'Finir ce que je commence', modules: ['tasks', 'pomodoro'] },
  { id: 'appointments', icone: 'calendar', label: 'Ne pas oublier les RDV', modules: ['calendar'] },
  { id: 'ideas', icone: 'lightbulb', label: 'Garder mes idées', modules: ['capture', 'memo'] },
  { id: 'money', icone: 'wallet', label: 'Gérer mon argent', modules: ['budget', 'shopping'] },
  { id: 'emotions', icone: 'smile', label: 'Comprendre mes émotions', modules: ['mood', 'journal', 'breathing'] },
  { id: 'routines', icone: 'sprout', label: 'Routines et médicaments', modules: ['habits', 'medications'] }
];

let onboardingStyleElement = null;

function markProfileDone() {
  localStorage.setItem(PROFILE_DONE_KEY, 'true');
}

function isOnboardingDone() {
  return localStorage.getItem(ONBOARDING_DONE_KEY) !== null;
}

function markOnboardingDone() {
  localStorage.setItem(ONBOARDING_DONE_KEY, 'true');
}

function computeActiveModules(besoinIds) {
  const active = new Set(ALWAYS_ACTIVE_MODULE_IDS);
  for (const id of besoinIds) {
    const besoin = BESOINS.find((o) => o.id === id);
    if (besoin) besoin.modules.forEach((mid) => active.add(mid));
  }
  return active;
}

function applyModuleProfile(activeSet) {
  const disabled = ALL_MODULE_IDS.filter((id) => !activeSet.has(id));
  persistDisabledModuleIds(new Set(disabled));
  markProfileDone();
}

function applyAllModulesActive() {
  persistDisabledModuleIds(OPT_IN_ONLY_MODULE_IDS);
  markProfileDone();
}

function injectOnboardingStyles() {
  if (onboardingStyleElement) return;
  onboardingStyleElement = document.createElement('style');
  onboardingStyleElement.setAttribute('data-app-onboarding-style', 'true');
  onboardingStyleElement.textContent = `
    .app-onboarding .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    .app-onboarding {
      position: fixed;
      inset: 0;
      z-index: 100;
      display: flex;
      flex-direction: column;
      min-height: 100dvh;
      box-sizing: border-box;
      padding: max(env(safe-area-inset-top), var(--space-4)) var(--space-4) max(env(safe-area-inset-bottom), var(--space-6));
      background: var(--bg-primary);
      color: var(--text-primary);
      font-family: var(--font-family);
      touch-action: manipulation;
    }

    .app-onboarding__brand {
      flex-shrink: 0;
      text-align: center;
      font-size: var(--text-sm);
      font-weight: var(--font-medium);
      color: var(--text-muted);
      letter-spacing: 0.02em;
      padding-bottom: var(--space-4);
    }

    .app-onboarding__body {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: stretch;
      min-height: 0;
      width: 100%;
      max-width: 28rem;
      margin-left: auto;
      margin-right: auto;
    }

    .app-onboarding__panel {
      display: flex;
      flex-direction: column;
      align-items: stretch;
      gap: var(--space-6);
      width: 100%;
    }

    .app-onboarding__panel--slide {
      animation: profileSlideIn var(--duration-normal) var(--ease-out) both;
    }

    @keyframes profileSlideIn {
      from {
        opacity: 0;
        transform: translateX(24px);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }

    .app-onboarding__title {
      margin: 0;
      text-align: center;
      font-size: clamp(var(--text-2xl), 4.5vw, var(--text-3xl));
      font-weight: var(--font-semibold);
      line-height: 1.25;
      color: var(--text-primary);
    }

    .app-onboarding__subtitle {
      margin: 0;
      text-align: center;
      font-size: var(--text-base);
      line-height: 1.5;
      color: var(--text-secondary);
      white-space: pre-line;
    }

    .app-onboarding__field {
      width: 100%;
      min-height: 140px;
      padding: var(--space-4);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      background: var(--bg-secondary);
      color: var(--text-primary);
      font-size: var(--text-base);
      font-family: var(--font-family);
      line-height: 1.45;
      resize: vertical;
      box-sizing: border-box;
      transition:
        border-color var(--duration-fast) var(--ease-out),
        box-shadow var(--duration-fast) var(--ease-out);
    }

    .app-onboarding__field:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px var(--accent-soft);
    }

    .app-onboarding__field::placeholder {
      color: var(--text-muted);
    }

    .app-onboarding__choices {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .app-onboarding__choice {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      width: 100%;
      min-height: 52px;
      padding: var(--space-3) var(--space-4);
      border: 1px solid var(--border);
      border-radius: var(--radius-full);
      background: var(--bg-secondary);
      color: var(--text-primary);
      font-size: var(--text-base);
      font-family: var(--font-family);
      line-height: 1.35;
      text-align: left;
      cursor: pointer;
      transition:
        border-color var(--duration-fast) var(--ease-out),
        background var(--duration-fast) var(--ease-out),
        box-shadow var(--duration-fast) var(--ease-out);
    }

    .app-onboarding__choice:hover {
      border-color: var(--accent);
    }

    .app-onboarding__choice.is-selected {
      border-color: var(--accent);
      background: var(--accent-soft);
      box-shadow: 0 0 0 1px var(--accent-soft);
    }

    .app-onboarding__choice-emoji {
      flex-shrink: 0;
      font-size: var(--text-xl);
      line-height: 1;
    }

    .app-onboarding__choice-label {
      flex: 1;
    }

    .app-onboarding__choice-check {
      flex-shrink: 0;
      width: 1.25rem;
      color: var(--accent);
    }

    .app-onboarding__footer {
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      align-items: stretch;
      gap: var(--space-2);
      width: 100%;
      max-width: 28rem;
      margin-left: auto;
      margin-right: auto;
      padding-top: var(--space-4);
    }

    .app-onboarding__btn-primary {
      width: 100%;
      min-height: 48px;
      padding: var(--space-3) var(--space-5);
      border: 1px solid var(--accent);
      border-radius: var(--radius-lg);
      background: var(--accent);
      color: var(--text-primary);
      font-size: var(--text-base);
      font-weight: var(--font-semibold);
      font-family: var(--font-family);
      cursor: pointer;
      transition:
        background var(--duration-fast) var(--ease-out),
        border-color var(--duration-fast) var(--ease-out),
        transform var(--duration-fast) var(--ease-out),
        box-shadow var(--duration-normal) var(--ease-default),
        opacity var(--duration-fast) var(--ease-out);
    }

    .app-onboarding__btn-primary:hover:not(:disabled) {
      background: var(--accent-hover);
      border-color: var(--accent-hover);
      transform: translateY(-1px);
      box-shadow: var(--shadow-soft);
    }

    .app-onboarding__btn-primary:active:not(:disabled) {
      transform: translateY(0);
    }

    .app-onboarding__btn-primary:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .app-onboarding__btn-primary[hidden],
    .app-onboarding__footer[hidden] {
      display: none !important;
    }

    .app-onboarding__btn-skip {
      align-self: center;
      margin-top: var(--space-2);
      padding: var(--space-2) var(--space-3);
      border: none;
      background: transparent;
      color: var(--text-muted);
      font-size: var(--text-sm);
      font-family: var(--font-family);
      cursor: pointer;
      text-decoration: underline;
      text-underline-offset: 3px;
    }

    .app-onboarding__btn-skip:hover {
      color: var(--text-secondary);
    }

    .app-onboarding__list {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .app-onboarding__list-item {
      display: flex;
      align-items: flex-start;
      gap: var(--space-3);
      font-size: var(--text-base);
      line-height: 1.45;
      color: var(--text-primary);
    }

    .app-onboarding__list-icon {
      flex-shrink: 0;
      color: var(--success);
      font-size: var(--text-lg);
      line-height: 1.2;
    }

    .app-onboarding__preview-wrap {
      display: flex;
      justify-content: center;
      padding: var(--space-4) 0;
    }

    .app-onboarding__now-preview {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--space-1);
      min-width: 72px;
      min-height: 56px;
      padding: var(--space-2);
      border: 1px solid var(--accent);
      border-radius: var(--radius-md);
      background: var(--accent-soft);
      color: var(--accent);
      font-family: var(--font-family);
      cursor: pointer;
      box-shadow: 0 0 0 1px var(--accent-soft);
      transition: transform var(--duration-fast) var(--ease-out), box-shadow var(--duration-fast) var(--ease-out);
    }

    .app-onboarding__now-preview:hover {
      box-shadow: var(--shadow-soft);
    }

    .app-onboarding__now-preview:active {
      transform: scale(0.97);
    }

    .app-onboarding__now-preview-icon {
      font-size: 24px;
      line-height: 1;
      width: 24px;
      height: 24px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .app-onboarding__now-preview-label {
      font-size: var(--text-xs);
      font-weight: var(--font-medium);
      line-height: 1.15;
      text-align: center;
      max-width: 100%;
    }

    .app-onboarding__hint {
      margin: 0;
      text-align: center;
      font-size: var(--text-sm);
      line-height: 1.5;
      color: var(--text-secondary);
    }

    .app-onboarding__dots {
      flex-shrink: 0;
      display: flex;
      justify-content: center;
      align-items: center;
      gap: var(--space-3);
      padding-top: var(--space-6);
      min-height: 1.5rem;
    }

    .app-onboarding__dot {
      font-size: var(--text-sm);
      line-height: 1;
      color: var(--text-muted);
      user-select: none;
    }

    .app-onboarding__dot.is-active {
      color: var(--accent);
    }

    @media (prefers-reduced-motion: reduce) {
      .app-onboarding__btn-primary,
      .app-onboarding__now-preview,
      .app-onboarding__panel--slide {
        animation: none;
        transition: none;
      }

      .app-onboarding__now-preview:active {
        transform: none;
      }
    }
  `;
  document.head.appendChild(onboardingStyleElement);
}

function renderBesoins(selection) {
  return `
    <ul class="app-onboarding__choices" role="group" aria-label="Ce qui t'aiderait">
      ${BESOINS.map((o) => {
        const choisi = selection.has(o.id);
        return `
          <li>
            <button type="button" class="app-onboarding__choice ${choisi ? 'is-selected' : ''}"
              data-onboarding-besoin="${o.id}" aria-pressed="${choisi ? 'true' : 'false'}">
              <span class="app-onboarding__choice-emoji" aria-hidden="true">${icone(o.icone, { taille: 1.4 })}</span>
              <span class="app-onboarding__choice-label">${o.label}</span>
              <span class="app-onboarding__choice-check" aria-hidden="true">${choisi ? icone('circle-check', { taille: 1.25 }) : ''}</span>
            </button>
          </li>`;
      }).join('')}
    </ul>
  `;
}

function mountOnboarding(onComplete) {
  const app = document.getElementById('app');
  if (!app) return;
  injectOnboardingStyles();

  const selection = new Set();
  const abort = new AbortController();

  app.innerHTML = `
    <div class="app-onboarding" data-app-onboarding role="dialog" aria-modal="true" aria-labelledby="onboarding-titre">
      <div class="app-onboarding__brand">Ancrage</div>
      <div class="app-onboarding__body">
        <div class="app-onboarding__panel animate-fade-in">
          <h2 class="app-onboarding__title" id="onboarding-titre">Qu'est-ce qui t'aiderait ?</h2>
          <p class="app-onboarding__hint">Choisis ce que tu veux. Le reste reste dans les réglages.</p>
          <div data-onboarding-besoins>${renderBesoins(selection)}</div>
        </div>
      </div>
      <div class="app-onboarding__footer">
        <button type="button" class="app-onboarding__btn-primary" data-onboarding-commencer>Commencer</button>
      </div>
    </div>
  `;

  const finir = () => {
    if (selection.size === 0) applyAllModulesActive();
    else applyModuleProfile(computeActiveModules(selection));
    markOnboardingDone();
    abort.abort();
    history.replaceState({}, '', '#now');
    onComplete();
  };

  app.addEventListener(
    'click',
    (event) => {
      const t = event.target;
      if (!(t instanceof Element)) return;
      const besoin = t.closest('[data-onboarding-besoin]');
      if (besoin instanceof HTMLButtonElement) {
        const id = besoin.dataset.onboardingBesoin;
        if (!id) return;
        if (selection.has(id)) selection.delete(id);
        else selection.add(id);
        const zone = app.querySelector('[data-onboarding-besoins]');
        if (zone) zone.innerHTML = renderBesoins(selection);
        app.querySelector(`[data-onboarding-besoin="${id}"]`)?.focus();
        return;
      }
      if (t.closest('[data-onboarding-commencer]')) finir();
    },
    { signal: abort.signal }
  );
}

export { isOnboardingDone, mountOnboarding };
