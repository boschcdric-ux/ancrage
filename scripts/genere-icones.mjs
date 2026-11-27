#!/usr/bin/env node
// Génère src/core/icons.js : icônes Lucide (ISC) en SVG intégré + table émoji → icône.
// Prérequis (une fois, sans modifier package.json) : npm i --no-save lucide-static
// Usage : node scripts/genere-icones.mjs
import { readFileSync, writeFileSync } from 'node:fs';

// émoji (tel qu'il apparaît dans le code, variantes comprises) → nom Lucide
const TABLE = {
  '🫁': 'wind', '💶': 'wallet', '📅': 'calendar', '⚡': 'zap', '🏠': 'house', '🎯': 'target', '🌱': 'sprout',
  '📔': 'notebook', '📓': 'notebook-pen', '💊': 'pill', '🗒️': 'sticky-note', '🗒': 'sticky-note', '🙂': 'smile', '😊': 'smile',
  '🧭': 'compass', '🏢': 'building-2', '🍅': 'timer', '📖': 'book-open', '⚙️': 'settings', '⚙': 'settings',
  '🛒': 'shopping-cart', '✅': 'circle-check', '🌤': 'cloud-sun', '🌤️': 'cloud-sun', '🎉': 'party-popper',
  '🔐': 'lock-keyhole', '📋': 'clipboard-list', '💡': 'lightbulb', '☀️': 'sun', '🌙': 'moon', '🔥': 'flame',
  '🔄': 'refresh-cw', '🔴': 'cloud-off', '🟡': 'cloud-upload', '🟢': 'cloud-check', '🍽': 'utensils', '🍽️': 'utensils',
  '💾': 'save', '📂': 'folder-open', '🔔': 'bell', '📁': 'folder', '📌': 'pin', '✨': 'sparkles', '⭐': 'star',
  '👤': 'user', '🐕': 'dog', '🐱': 'cat', '🐾': 'paw-print', '📍': 'map-pin', '🗑': 'trash-2', '🗑️': 'trash-2',
  '✏️': 'pencil', '✏': 'pencil', '🖊️': 'pen', '🖊': 'pen', '🌿': 'leaf', '⏱': 'timer', '⏱️': 'timer', '🏖': 'tree-palm', '🏖️': 'tree-palm', '😴': 'moon-star',
  '➕': 'plus', '🔗': 'link', '⬅️': 'arrow-left', '➡️': 'arrow-right',
};
const noms = [...new Set(Object.values(TABLE))].sort();
const interieur = (nom) => {
  const svg = readFileSync(new URL(`../node_modules/lucide-static/icons/${nom}.svg`, import.meta.url), 'utf8');
  const m = /<svg[^>]*>([\s\S]*?)<\/svg>/.exec(svg);
  return m[1].replace(/\s+/g, ' ').replace(/> </g, '><').trim();
};
const icones = Object.fromEntries(noms.map((n) => [n, interieur(n)]));
const js = `// GÉNÉRÉ par scripts/genere-icones.mjs — ne pas modifier à la main.
// Icônes Lucide (https://lucide.dev, licence ISC, Copyright (c) Lucide Icons and Contributors), traits fins.
// Usage : icone('compass') → SVG intégré ; iconeDepuisEmoji('🧭') → SVG si l'émoji a une icône, sinon l'émoji tel quel.
// Les émojis choisis par l'utilisateur (catégories du budget…) sont des données : ils ne passent PAS par ici.

const ICONES = ${JSON.stringify(icones, null, 2)};

const EMOJI_VERS_ICONE = ${JSON.stringify(TABLE, null, 2)};

/** SVG intégré (hérite de la couleur du texte). \`taille\` en em. */
export function icone(nom, { taille = 1.25, titre = '' } = {}) {
  const corps = ICONES[nom];
  if (!corps) return '';
  const a11y = titre ? \`role="img" aria-label="\${titre}"\` : 'aria-hidden="true"';
  return \`<svg class="icone icone--\${nom}" width="\${taille}em" height="\${taille}em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" \${a11y}>\${corps}</svg>\`;
}

/** Icône correspondant à un émoji de l'interface ; un émoji sans icône est rendu tel quel. */
export function iconeDepuisEmoji(emoji, options) {
  const nom = EMOJI_VERS_ICONE[String(emoji || '').trim()];
  if (nom) return icone(nom, options);
  // Repli : l'emoji peut venir d'une saisie, on l'échappe pour l'insérer dans du HTML.
  return String(emoji || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

export function aUneIcone(emoji) {
  return Object.prototype.hasOwnProperty.call(EMOJI_VERS_ICONE, String(emoji || '').trim());
}
`;
writeFileSync(new URL('../src/core/icons.js', import.meta.url), js);
console.log(`OK : ${noms.length} icônes, ${Object.keys(TABLE).length} correspondances émoji → icône.`);
