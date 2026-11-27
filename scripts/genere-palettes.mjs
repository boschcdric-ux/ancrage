#!/usr/bin/env node
// Génère src/style/palettes.css depuis src/style/palettes/source.json (palettes du Design Vault, MIT)
// et vérifie les contrastes (WCAG). Usage : node scripts/genere-palettes.mjs [--verif]
// Chaque palette devient un thème : <html data-palette="soie" data-theme="light|dark|warm">.
import { readFileSync, writeFileSync } from 'node:fs';

const SOURCE = new URL('../src/style/palettes/source.json', import.meta.url);
const SORTIE = new URL('../src/style/palettes.css', import.meta.url);
const src = JSON.parse(readFileSync(SOURCE, 'utf8'));

const rgb = (h) => { const m = /^#([0-9a-f]{6})$/i.exec(h.trim()); if (!m) throw new Error('couleur non hex : ' + h); const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const hex = (c) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };   // t=0 → a, t=1 → b
const lum = (h) => { const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const rgba = (h, a) => `rgba(${rgb(h).join(', ')}, ${a})`;

function jetons(p, mode) {
  const v = { ...src[p].clair, ...(mode === 'sombre' ? src[p].sombre : {}) };
  const sombre = mode === 'sombre';
  // texte atténué : on part du texte secondaire et on le rapproche du fond tant que le contraste reste ≥ 3
  let muted = v['fg-muted'];
  for (const t of [0.4, 0.3, 0.2, 0.1]) { const c = mix(v['fg-muted'], v.bg, t); if (ratio(c, v.bg) >= 3 && ratio(c, v.surface) >= 3) { muted = c; break; } }
  return {
    '--bg-primary': v.bg, '--bg-secondary': v.surface, '--bg-tertiary': v['surface-2'],
    '--bg-hover': mix(v['surface-2'], v.fg, 0.1),
    '--text-primary': v.fg, '--text-secondary': v['fg-muted'], '--text-muted': muted,
    '--accent': v.accent, '--accent-hover': mix(v.accent, v.fg, 0.18), '--accent-soft': rgba(v.accent, sombre ? 0.16 : 0.12),
    '--text-on-accent': v['accent-fg'],
    '--success': v.success, '--warning': v.warning, '--danger': v.danger, '--info': v.accent,
    '--border': v.border,
    '--shadow': sombre ? '0 4px 24px rgba(0, 0, 0, 0.45)' : `0 4px 24px ${rgba(v.fg, 0.12)}`,
    '--shadow-soft': sombre ? '0 2px 12px rgba(0, 0, 0, 0.3)' : `0 2px 12px ${rgba(v.fg, 0.07)}`,
  };
}

const controles = [
  ['texte principal / fond', '--text-primary', '--bg-primary', 4.5],
  ['texte principal / carte', '--text-primary', '--bg-secondary', 4.5],
  ['texte secondaire / fond', '--text-secondary', '--bg-primary', 4.5],
  ['texte secondaire / carte', '--text-secondary', '--bg-secondary', 4.5],
  ['texte sur accent / accent', '--text-on-accent', '--accent', 4.5],
  ['accent / carte (élément d\'interface)', '--accent', '--bg-secondary', 3],
  ['texte atténué / fond', '--text-muted', '--bg-primary', 3],
  ['succès / carte', '--success', '--bg-secondary', 3], ['alerte / carte', '--warning', '--bg-secondary', 3], ['danger / carte', '--danger', '--bg-secondary', 3],
];

let css = `/* GÉNÉRÉ par scripts/genere-palettes.mjs depuis src/style/palettes/source.json — ne pas modifier à la main.
   Palettes du Design Vault (MIT ; palettes dérivées de daisyUI, MIT, Copyright (c) 2020 Pouya Saadeghi).
   Usage : <html data-palette="soie" data-theme="light|dark|warm"> ; sans data-palette, le thème par défaut d'Ancrage s'applique. */\n`;
const lignes = [];
let echecs = 0;
for (const p of Object.keys(src)) {
  const police = src[p].polices;
  css += `\n[data-palette="${p}"] {\n  --font-family: ${police['font-body']};\n  --font-display: ${police['font-display']};\n}\n`;
  for (const [mode, sel] of [['clair', `[data-palette="${p}"][data-theme="light"]`], ['sombre', `[data-palette="${p}"][data-theme="dark"],\n[data-palette="${p}"][data-theme="warm"]`]]) {
    const j = jetons(p, mode);
    css += `\n${sel} {\n${Object.entries(j).map(([k, x]) => `  ${k}: ${x};`).join('\n')}\n}\n`;
    for (const [nom, a, b, min] of controles) {
      const r = ratio(j[a], j[b]); const ok = r >= min; if (!ok) echecs++;
      lignes.push(`${ok ? 'OK ' : 'ÉCHEC'}  ${p.padEnd(8)} ${mode.padEnd(6)} ${nom.padEnd(38)} ${r.toFixed(2).padStart(5)} (min ${min})`);
    }
  }
}
writeFileSync(SORTIE, css);
// Pastilles d'aperçu pour le sélecteur de palette (réglages) : fond, carte, accent du thème clair
const apercus = Object.fromEntries(Object.keys(src).map((p) => { const j = jetons(p, 'clair'); return [p, [j['--bg-primary'], j['--bg-secondary'], j['--accent']]]; }));
writeFileSync(new URL('../src/style/palettes/apercus.js', import.meta.url),
  `// GÉNÉRÉ par scripts/genere-palettes.mjs — ne pas modifier à la main.\nexport const APERCUS = ${JSON.stringify(apercus, null, 2)};\n`);
if (process.argv.includes('--verif') || echecs) console.log(lignes.filter((l) => process.argv.includes('--verif') || l.startsWith('ÉCHEC')).join('\n'));
console.log(echecs ? `\n${echecs} contraste(s) insuffisant(s).` : `OK : ${lignes.length} contrôles de contraste réussis, ${SORTIE.pathname.split('/').pop()} écrit.`);
process.exit(echecs ? 1 : 0);
