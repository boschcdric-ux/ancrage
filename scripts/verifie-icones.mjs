#!/usr/bin/env node
// Vérifie qu'une branche ne change, par rapport à une base, que des emojis → iconeDepuisEmoji(...).
// Usage : node scripts/verifie-icones.mjs <base> [<tete>=HEAD]
import { execFileSync } from 'node:child_process';

const [base, tete = 'HEAD'] = process.argv.slice(2);
if (!base) { console.error('Usage : verifie-icones.mjs <base> [<tete>]'); process.exit(2); }

const diff = execFileSync('git', ['diff', '-U0', '--no-color', `${base}...${tete}`, '--', 'src'], { encoding: 'utf8', maxBuffer: 1 << 28 });
const sansEchappement = (l) => l.replace(/escapeHtml\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g, '$1');
const normalise = (ligne) =>
  sansEchappement(ligne)
    .replace(/\$\{iconeDepuisEmoji\((['"`])(.+?)\1(?:,\s*\{[^}]*\})?\)\}/g, '$2')
    .replace(/\$\{iconeDepuisEmoji\(([^()]*(?:\([^()]*\)[^()]*)*)\)\}/g, '${$1}')
    .replace(/iconeDepuisEmoji\((['"`])(.+?)\1(?:,\s*\{[^}]*\})?\)/g, '$1$2$1')
    .replace(/iconeDepuisEmoji\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g, '$1')
    .trim();

let fichier = '', enleve = [], ajoute = [], ecarts = [], blocs = 0;
const clore = () => {
  if (!enleve.length && !ajoute.length) return;
  blocs++;
  const ajoutesUtiles = ajoute.filter((l) => !/^import\s.*iconeDepuisEmoji.*from/.test(l.trim()));
  const a = ajoutesUtiles.map(normalise), r = enleve.map((l) => sansEchappement(l).trim());
  const memeLongueur = a.length === r.length;
  if (!memeLongueur || a.some((l, i) => l !== r[i])) ecarts.push({ fichier, enleve, ajoute });
  enleve = []; ajoute = [];
};
for (const l of diff.split('\n')) {
  if (l.startsWith('+++ ')) { clore(); fichier = l.slice(6); continue; }
  if (l.startsWith('--- ') || l.startsWith('diff ') || l.startsWith('index ')) continue;
  if (l.startsWith('@@')) { clore(); continue; }
  if (l.startsWith('-')) enleve.push(l.slice(1));
  else if (l.startsWith('+')) ajoute.push(l.slice(1));
}
clore();
if (ecarts.length) {
  console.log(`ÉCART : ${ecarts.length} bloc(s) sur ${blocs} ne sont pas un simple remplacement d'emoji.`);
  for (const e of ecarts.slice(0, 8)) console.log(`\n${e.fichier}\n- ${e.enleve.join('\n- ')}\n+ ${e.ajoute.join('\n+ ')}`);
  process.exit(1);
}
console.log(`OK : ${blocs} bloc(s), uniquement des emojis remplacés par iconeDepuisEmoji.`);
