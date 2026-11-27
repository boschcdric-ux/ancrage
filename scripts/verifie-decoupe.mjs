#!/usr/bin/env node
// Vérifie qu'un découpage de fichier est purement mécanique : chaque ligne du fichier d'origine
// (hors lignes import/export et indentation) se retrouve, autant de fois, dans les nouveaux fichiers,
// et les nouveaux fichiers n'ajoutent que des lignes import/export/commentaires.
// Usage : node scripts/verifie-decoupe.mjs <ref-git>:<chemin-origine> <nouveau1> [<nouveau2> ...]
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const [spec, ...nouveaux] = process.argv.slice(2);
if (!spec || !nouveaux.length) { console.error('usage : verifie-decoupe.mjs <ref>:<fichier> <nouveaux...>'); process.exit(2); }
const origine = execFileSync('git', ['show', spec], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const norme = (l) => l.trim().replace(/\s+/g, ' ');
const glue = (l) => /^(import\b|export\b\s*(\{|\*|default\s+[A-Za-z_$][\w$]*;?$)|\} from |\/\/|\/\*|\*)/.test(l) || l === '';
const compte = (texte) => {
  const m = new Map();
  let dansImport = false;   // bloc « import { … } from » sur plusieurs lignes : de la colle, pas du code
  for (const brut of texte.split('\n')) {
    const l = norme(brut);
    if (dansImport) { if (/\}\s*from\b/.test(l)) dansImport = false; continue; }
    if (/^(import|export)\s*\{[^}]*$/.test(l)) { dansImport = true; continue; }
    if (glue(l)) continue;
    // « export function f » / « export const x » : on compare sans le mot export
    const k = l.replace(/^export (default )?/, '');
    m.set(k, (m.get(k) || 0) + 1);
  }
  return m;
};
const a = compte(origine);
const b = compte(nouveaux.map((f) => readFileSync(f, 'utf8')).join('\n'));
const manquantes = [], ajoutees = [];
for (const [k, n] of a) if ((b.get(k) || 0) < n) manquantes.push(`${n - (b.get(k) || 0)} × ${k}`);
for (const [k, n] of b) if ((a.get(k) || 0) < n) ajoutees.push(`${n - (a.get(k) || 0)} × ${k}`);
console.log(`origine : ${[...a.values()].reduce((x, y) => x + y, 0)} lignes de code ; nouveaux : ${[...b.values()].reduce((x, y) => x + y, 0)}`);
if (manquantes.length) console.log('MANQUANTES (dans l\'origine, absentes des nouveaux) :\n  ' + manquantes.slice(0, 40).join('\n  '));
if (ajoutees.length) console.log('AJOUTÉES (dans les nouveaux, absentes de l\'origine) :\n  ' + ajoutees.slice(0, 40).join('\n  '));
if (manquantes.length || ajoutees.length) { console.log('\nÉCART : le découpage n\'est pas purement mécanique.'); process.exit(1); }
console.log('OK : aucune ligne perdue, aucune ligne inventée.');
