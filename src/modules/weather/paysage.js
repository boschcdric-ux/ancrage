/**
 * Bande « paysage » de la carte météo : ciel, astre, nuages, pluie, collines, eau.
 * Décoratif (aria-hidden) : la météo reste dite en texte dans la carte.
 * Inspiré de la carte paysage de KSAplay (Uiverse.io, MIT), redessiné en CSS pur.
 */

const SCENES = [
  { test: /☀/u, scene: 'clair' },
  { test: /🌤|⛅/u, scene: 'voile' },
  { test: /🌫/u, scene: 'brume' },
  { test: /⛈|🌩/u, scene: 'orage' },
  { test: /🌧|🌦/u, scene: 'pluie' },
  { test: /❄|🌨/u, scene: 'neige' },
  { test: /☁/u, scene: 'couvert' }
];

export function sceneDepuisEmoji(emoji) {
  const e = String(emoji || '');
  return SCENES.find((s) => s.test.test(e))?.scene || 'voile';
}

export function estNuit(date = new Date()) {
  const h = date.getHours();
  return h < 7 || h >= 20;
}

/** @param {string} emoji emoji de condition ; @param {{nuit?: boolean}} [options] */
export function paysageMeteo(emoji, options = {}) {
  const scene = sceneDepuisEmoji(emoji);
  const nuit = Boolean(options.nuit);
  const pluvieux = scene === 'pluie' || scene === 'orage';
  const gouttes = pluvieux
    ? Array.from({ length: 9 }, (_, i) => `<i class="paysage__goutte" style="--i:${i}"></i>`).join('')
    : '';
  return `
    <div class="paysage paysage--${scene} ${nuit ? 'paysage--nuit' : 'paysage--jour'}" aria-hidden="true">
      <span class="paysage__astre"></span>
      <span class="paysage__nuage paysage__nuage--1"></span>
      <span class="paysage__nuage paysage__nuage--2"></span>
      <span class="paysage__nuage paysage__nuage--3"></span>
      ${gouttes}
      <span class="paysage__colline paysage__colline--1"></span>
      <span class="paysage__colline paysage__colline--2"></span>
      <span class="paysage__eau"><i></i><i></i><i></i></span>
    </div>
  `;
}
