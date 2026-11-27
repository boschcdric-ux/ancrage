// core/theme.js — Gestion des thèmes et mode auto jour/nuit

const THEMES = ['dark', 'light', 'warm'];
const STORAGE_KEY = 'adhd-theme-override';
const PALETTE_KEY = 'ancrage-palette';
// Palettes du Design Vault (voir src/style/palettes.css) ; '' = thème par défaut d'Ancrage
const PALETTES = ['', 'soie', 'ardoise', 'verre'];

function getPalette() {
  try {
    const p = localStorage.getItem(PALETTE_KEY) || '';
    return PALETTES.includes(p) ? p : '';
  } catch {
    return '';
  }
}

function setPalette(palette) {
  const p = PALETTES.includes(palette) ? palette : '';
  try {
    if (p) localStorage.setItem(PALETTE_KEY, p); else localStorage.removeItem(PALETTE_KEY);
  } catch { /* stockage indisponible : la palette vaut pour la session */ }
  applyPalette();
}

const SURFACE_KEY = 'ancrage-surface';
const SURFACES = ['plat', 'relief', 'vitrail'];

function getSurface() {
  try {
    const x = localStorage.getItem(SURFACE_KEY) || 'plat';
    return SURFACES.includes(x) ? x : 'plat';
  } catch {
    return 'plat';
  }
}

function setSurface(surface) {
  const x = SURFACES.includes(surface) ? surface : 'plat';
  try {
    if (x === 'plat') localStorage.removeItem(SURFACE_KEY); else localStorage.setItem(SURFACE_KEY, x);
  } catch { /* stockage indisponible : le style vaut pour la session */ }
  applySurface();
}

function applySurface() {
  const x = getSurface();
  if (x !== 'plat') document.documentElement.setAttribute('data-surface', x);
  else document.documentElement.removeAttribute('data-surface');
}

function applyPalette() {
  const p = getPalette();
  if (p) document.documentElement.setAttribute('data-palette', p);
  else document.documentElement.removeAttribute('data-palette');
}

function getAutoTheme() {
  const hour = new Date().getHours();
  if (hour >= 7 && hour < 20) return 'light';
  return 'dark';
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
}

function getActiveTheme() {
  const override = localStorage.getItem(STORAGE_KEY);
  // L'override expire à minuit
  if (override) {
    try {
      const { theme, date } = JSON.parse(override);
      if (date === new Date().toDateString()) return theme;
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      return getAutoTheme();
    }
  }
  return getAutoTheme();
}

function setThemeOverride(theme) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    theme,
    date: new Date().toDateString()
  }));
  applyTheme(theme);
}

function removeThemeOverride() {
  localStorage.removeItem(STORAGE_KEY);
  applyTheme(getActiveTheme());
}

function getThemeUiSelectionState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return { isAuto: true, manualTheme: null };
  try {
    const parsed = JSON.parse(raw);
    const theme = parsed && typeof parsed.theme === 'string' ? parsed.theme : null;
    const date = parsed && typeof parsed.date === 'string' ? parsed.date : null;
    if (theme && date === new Date().toDateString()) {
      return { isAuto: false, manualTheme: theme };
    }
  } catch {
    /* auto */
  }
  return { isAuto: true, manualTheme: null };
}

function initTheme() {
  applyPalette();
  applySurface();
  applyTheme(getActiveTheme());
  // Vérification toutes les minutes
  setInterval(() => applyTheme(getActiveTheme()), 60_000);
}

export { getSurface, setSurface, SURFACES, getPalette, setPalette, PALETTES, initTheme, setThemeOverride, getActiveTheme, removeThemeOverride, getThemeUiSelectionState, THEMES };
