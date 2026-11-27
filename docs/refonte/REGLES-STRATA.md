# Règles de travail pour un agent exécutant (Strata) — refonte d'Ancrage

Tu exécutes UNE tâche bornée, décrite dans un fichier `TACHE-NN-*.md` de ce dossier. Rien d'autre.

1. **Branche.** Pars de `refonte/socle`. Crée la branche indiquée dans la tâche (`strata/<nom>`), travaille uniquement dessus. Ne touche jamais à `main`, ne force jamais un push (`--force` interdit).
2. **Périmètre.** Ne modifie que les fichiers listés par la tâche. Pas de renommage, pas d'« amélioration », pas de correction de style, pas de mise à jour de dépendance, pas de nouveau paquet. Si tu vois autre chose à corriger, écris-le dans ton rapport, ne le fais pas.
3. **Zéro changement de comportement** sauf si la tâche le demande explicitement.
4. **Garde-fous à chaque étape** (tous doivent rester verts) : `npm run lint` · `npm run test:smoke` (20/20 modules, 4/4 shell) · `npm run test:unit` (22 tests) · `npm run build`. État de départ : tout est vert. Si un garde-fou devient rouge et que tu ne sais pas pourquoi en deux essais, ARRÊTE-TOI : annule ta dernière modification (`git checkout -- .`) et décris le blocage dans le rapport.
5. **Pas de réseau, pas de clé.** Aucune requête externe, aucun secret dans un fichier.
6. **Commits.** Un commit par étape de la tâche, message en français à l'impératif (« Extrait les calculs du budget dans compute.js »). Identité : `git config user.name "Hermes (Strata)"` et `user.email noreply@anthropic.com`.
7. **Pousse** ta branche `strata/<nom>` (jamais une autre) puis écris le rapport.
8. **Rapport** (fichier `docs/refonte/RAPPORT-NN.md` sur ta branche, 25 lignes maximum) : commits faits ; résultat des 4 garde-fous (collé tel quel) ; sortie du script de vérification s'il y en a un ; ce que tu n'as PAS fait et pourquoi ; tout doute. Pas d'autocongratulation : des faits.
9. En cas de doute sur ce que veut la tâche : ne devine pas, arrête-toi et pose la question dans le rapport.
