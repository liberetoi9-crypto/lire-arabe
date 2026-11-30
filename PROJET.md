# PROJET — Lire l'arabe couramment (arabe + Coran)

Appli web simple, faite pour **Safari sur iPhone**, pour passer de « lettre par lettre » à « une phrase d'un coup ».
Ce fichier est la consigne unique pour **Claude Code** et **Codex**. Les deux le suivent à la lettre.
**Mis à jour le 30/11/2026 avec le cahier des charges complet de Zakou (il remplace tous ses anciens messages).**

## 0. Économie de tokens (Zakou, 30/11)
- Réponses à Zakou : 10 lignes maximum, pas de répétition, pas de longues explications sauf s'il demande.
- Relire seulement les fichiers utiles à la tâche en cours.
- Tests : seulement ceux liés à ce qu'on vient de modifier. **Tous** les tests seulement avant une mise en ligne.
- **Une tâche à la fois** : une étape, un résumé de 3 lignes à Zakou, puis on attend son « suivant ».
- Avant de coder une grosse partie : décrire l'écran en quelques lignes à Zakou et attendre son accord.

## L'élève
- Parle seulement la darija, pas l'arabe littéraire (fusha) à l'oral.
- Sait un peu lire et écrire, mais lit lettre par lettre ou mot par mot.
- Beaucoup de mots du Coran et de la fusha lui sont inconnus.
- **Objectif** : lire couramment (phrases entières) ET comprendre ce qu'il lit, pour parler la fusha. Le Coran est très important : lire, comprendre, réviser, mémoriser.
- Il veut **une vraie méthode et un vrai accompagnement** (cours jour par jour + coach), pas juste des exercices.
- Appli pour lui seul, Safari iPhone (écran d'accueil), GitHub Pages + code d'accès. Tout en français très simple, « comme à 5 ans ».

## 1. Travail en équipe
- **Claude Code = chef de projet.** Il fusionne dans `main`.
- Chacun travaille sur **sa branche** : `claude/<tache>` ou `codex/<tache>`.
- **Personne ne modifie les fichiers de l'autre** (voir « Qui possède quoi »). Besoin d'un changement chez l'autre → l'écrire dans `TABLEAU.md`, rubrique « Demandes ».
- Chaque partie finie passe à « à vérifier » : l'autre la relit et la teste, puis Claude Code fusionne.
- `TABLEAU.md` est mis à jour à **chaque** tâche commencée ou finie.
- `PROJET.md` et `TABLEAU.md` vivent sur **`main`** seulement (jamais modifiés dans une branche de tâche). Avant de commencer une tâche : `git merge main` dans sa branche pour avoir les dernières consignes.
- Commits en français, courts. Aucune donnée perso dans le dépôt (il est public).

## 2. Règle absolue « ZÉRO ERREUR »
- **Coran : aucune IA n'écrit de texte du Coran.** Jamais, pas même dans un test : les tests lisent les fichiers sources. Tests : texte identique à la source, bon audio pour le bon verset.
- **Seule exception à « aucune IA n'écrit d'arabe » : les phrases de tous les jours en fusha (§4 point 14)**, avec DOUBLE VÉRIFICATION : Claude écrit la phrase avec voyelles, Codex la réécrit à partir du français SANS voir la version de Claude. Elle entre seulement si les deux sont identiques lettre par lettre et voyelle par voyelle (`scripts/comparer-arabe.mjs`). Sinon elle est jetée (ou Zakou choisit). Badge « vérifié par 2 IA » + bouton « Signaler ». Jamais mélangées avec le Coran.
- **Adhkar** : uniquement depuis une source reconnue de Ahl as-Sunna wal-Jama'a (ex. Hisn al-Muslim). Montrer la source ET sa licence à Zakou AVANT. Aucune IA n'écrit ces textes. Les passages du Coran dans les adhkar viennent du texte officiel.
- **Tout en français** : tous les sens et traductions sont en français, partout. **L'anglais ne s'affiche jamais.** Test automatique : aucun texte anglais affiché.
  - Sens des mots du Coran : sens anglais de quran.com traduit en français, vérifié avec Hamidullah (mot de Hamidullah en priorité), double vérification avec Codex (chacun sans voir l'autre). Versions différentes → on montre les deux à Zakou, il choisit.
  - Mot sans sens validé : « sens en cours de vérification », jamais l'anglais.
- **Coran** : texte uniquement depuis l'API officielle quran.com (`api.quran.com/api/v4`), contrôlé avec Tanzil.net. Écriture uthmani, lecture Hafs, toutes les voyelles.
- Chaque verset affiché est contrôlé automatiquement : sa clé `sourate:verset` doit être exactement celle demandée, sinon on n'affiche rien et on montre une erreur.
- **Arabe normal** : rien d'inventé. Section « Mes textes » où l'élève ajoute lui-même des textes vérifiés. L'appli affiche, lit à voix haute, enlève les voyelles progressivement. C'est tout.
- Tant que « Mes textes » est vide : l'exercice « voyelles progressives » utilise des versets du Coran (source officielle).
- **Aucune traduction inventée.** Traductions de versets uniquement de sources officielles (Hamidullah via quran.com ou Rachid Maach via QuranEnc, au choix), avec la source écrite à côté.
- Bouton **« Signaler une erreur »** sur chaque texte et chaque verset → le texte est mis de côté (plus proposé) jusqu'à vérification.
- **Un doute → on s'arrête et on demande à Zakou.** On ne devine jamais.
- On ne modifie **jamais** les caractères d'un texte source. Les exercices changent seulement **l'affichage** (copie, couleur, voyelles cachées).

## 3. Récitateurs
- Seulement Ahl as-Sunna wal-Jama'a, reconnus, avec ijaza. Pour l'instant **seulement** :
  1. **Mahmoud Khalil Al-Husary, mu'allim** — principal (everyayah : `Husary_Muallim_128kbps`, vérifié verset par verset).
  2. **Yasser Al-Dosari** — deuxième choix (everyayah : `Yasser_Ad-Dussary_128kbps`, vérifié verset par verset).
- **Aucun autre récitateur sans l'accord de Zakou. Pas de Mishary Al-Afasy.**
- Sons uniquement depuis everyayah.com ou l'API quran.com.
- Tout en **Hafs**. Jamais un audio Warsh avec un texte Hafs.
- **Jamais de voix de synthèse pour le Coran ni pour les adhkar** (adhkar : vraie voix enregistrée seulement). Les sons « mot par mot » de quran.com ne sont PAS utilisés (autre voix).
- Les 11 sourates de Dosari « à vérifier par Zakou » restent avec Husary tant qu'il ne les a pas validées.
- « Suis la récitation » (mot qui s'allume) : **Husary seulement** — quran.com n'a pas les moments mot par mot de Dosari (vérifié le 13/11).
- Menu pour choisir le récitateur.
- Warsh prévu dans le code (champ `riwaya` des récitateurs) mais **éteint**.

## 4. Fonctionnalités
1. **Séance du jour (20 min)**
   - Coran 10 min : sourates du Juz Amma, des plus courtes aux plus longues (classées par nombre de mots). Texte avec voyelles + écoute verset par verset, verset récité surligné.
   - Arabe normal 10 min : un texte de « Mes textes », traduction française cachée (bouton) si l'élève l'a ajoutée.
2. **Voix**
   - Coran : vraies récitations uniquement.
   - Arabe normal : voix arabe de l'iPhone (`speechSynthesis`, langue `ar`). Tout le texte, ou toucher un mot pour l'entendre seul.
   - Vitesse : lent / normal.
   - Mode « répète après moi » : un verset ou une phrase, une pause, l'élève répète.
3. **Lecture répétée** : compteur « lu 1/5, 2/5… », chronomètre, temps gardés.
4. **Voyelles progressives** (exercice à part ; le Coran normal garde toujours toutes ses voyelles)
   - Niveau 1 : toutes les voyelles.
   - Niveau 2 : d'abord on enlève les voyelles des petits mots fréquents, ensuite une voyelle sur deux dans les autres mots.
   - Niveau 3 : aucune voyelle.
   - Toucher un mot → ses voyelles réapparaissent.
5. **Petits mots fréquents** (règle actuelle : les 40 mots de 3 lettres ou moins les plus fréquents, = 22,9 % du Coran ; réglable) : l'appli compte elle-même les mots les plus fréquents dans le texte officiel complet du Coran et les surligne en couleur. Le texte n'est jamais modifié, seule la couleur change.
6. **Enregistrement** : l'élève s'enregistre et se réécoute à côté de l'audio officiel.
7. **Progression** : calendrier des jours faits (série de jours d'affilée), graphique des temps de lecture. Tout sur le téléphone, sans compte.
8. **Comprendre les mots**
   - Toucher un mot du Coran → son sens **en français** (`data/coran/sens-fr.json` : anglais de quran.com traduit, Hamidullah en priorité, double vérification Codex ; fait pour Fatiha + Juz Amma, reste du Coran à faire). Sinon « sens en cours de vérification ». quran.com n'a pas de mot à mot en français (vérifié le 10/11/2026).
   - Traduction française du verset entier, au choix (menu) :
     - **Hamidullah** : depuis quran.com (traduction n° 31), avec ses notes. Vérifié le 10/11 : QuranEnc a aussi `french_hameedullah` (même texte), mais il est **retiré de sa liste officielle** (pas de numéro de version, plus suivi). On garde donc quran.com, la source suivie.
     - **Rachid Maach** : depuis l'API QuranEnc.com (clé `french_rashid`), prise en direct.
   - Conditions QuranEnc à respecter (lues le 10/11/2026) :
     1. rien changer, ajouter ni enlever : traduction affichée telle quelle, **avec ses notes** (bouton « Notes ») ;
     2. écrire « Rachid Maach — QuranEnc.com » sous le verset ;
     3. afficher le numéro de version (donné par `/api/v1/translations/list/fr`) ;
     4. garder les infos du traducteur (« Traduit par Rachid Maach ») ;
     5. lien « Prévenir QuranEnc » à côté de « Signaler une erreur » (c'est Zakou qui leur écrit) ;
     6. toujours la dernière version : prise en direct + un test vérifie la version ;
     7. aucune publicité.
   - Bouton « Ajouter à mes mots » + révision en mode cartes.
9. **Choisir n'importe quelle sourate** (ajout du 10/11)
   - En plus du Juz Amma, on peut ouvrir n'importe laquelle des **114 sourates** pour la lire et l'écouter.
10. **Parcours de mémorisation** (ajout du 10/11 — tâche Codex)
   - **Déblocage** : verrouillé au début. Se débloque quand la phase lecture est finie : toutes les sourates du Juz Amma lues au moins 5 fois chacune (lecture répétée), avec un chrono de plus en plus rapide = **la 5e lecture est plus rapide que la 1re ET l'élève coche « j'ai lu sans m'arrêter sur les mots »** (réponse de Zakou, 10/11). Ou bouton « Je suis prêt ».
   - **Ordre** (réponse de Zakou, 10/11) : **la Fatiha en premier**, puis **le Juz Amma** de la plus courte à la plus longue, puis **le reste des sourates** de la plus courte à la plus longue. Mots comptés dans le texte officiel : `ordreMemorisation()` du module Coran (pas de liste inventée). La sourate suivante se débloque seulement quand la précédente est VALIDÉE. Les longues sourates sont coupées en morceaux de **5 versets par défaut**, avec un **réglage** pour changer ce nombre (ex. longs versets d'Al-Baqara) ; chaque morceau est validé avant le suivant.
   - **Apprendre** : écouter un verset en boucle avec le récitateur (3, 5 ou 10 fois, au choix). Le texte se cache petit à petit : d'abord la fin du verset, puis tout le verset. Enchaîner : verset 1, puis 1+2, puis 1+2+3, etc.
   - **Valider vraiment** : test du jour = réciter toute la sourate de mémoire, texte caché, en s'enregistrant. Ensuite l'appli montre le texte et fait réécouter l'enregistrement à côté du récitateur. L'élève coche chaque verset : « parfait » ou « erreur / hésitation ». Il faut réussir le test **sans aucune erreur 3 jours différents** (ex. jour 1, jour 3, jour 7). Une erreur = compteur à zéro. Bouton facultatif « Validé par quelqu'un » (une personne a écouté sans erreur).
   - **Aucune correction automatique de la récitation par intelligence artificielle** (règle zéro erreur) : c'est l'élève qui coche.
   - **Révision** : chaque jour, révision des sourates validées (les plus anciennes et celles avec des erreurs en premier). Révision ratée = la sourate repasse « à revoir ».
   - **Suivi** : page « Ma mémorisation » : gris = pas commencée, orange = en cours, vert = validée, rouge = à revoir. Pour chaque sourate : versets appris, date de validation, dernière révision. Total : sourates et versets validés, pourcentage du Coran appris (en versets, sur 6 236).

11. **Lire** (fait, 11-13/11) : mot flash, lecture par groupes, « Suis la récitation » (ex-karaoké, Husary, mot qui s'allume). Sens français sous chaque mot, traduction française du verset entier à la fin du verset. Le mot « karaoké » n'apparaît nulle part.
12. **Mon cours** (NOUVEAU 2 ; remplace « Mon programme » du 13/11, `js/programme/`) — vraie méthode
   - Parcours jour par jour, chaque jour débloque le suivant. **Séance de 20 min** guidée avec bouton « Suivant ».
   - Chaque séance : 1 **Je te montre** (explication en 3 phrases + démonstration audio) → 2 **On fait ensemble** (lecture avec le récitateur ou la voix, le mot lu s'allume) → 3 **Tu fais seul** (sans aide, avec chrono) → 4 **On vérifie** (3 à 5 questions ; raté → réexplication et on recommence) → 5 **Révision** (le lendemain, 3 jours après, 1 semaine après).
   - Équilibre : 5 min révision / 5 min nouvelle règle ou mots / 5 min lecture fluide / 5 min compréhension.
   - Séance spéciale « bien regarder » : démonstration animée (lettre par lettre = mauvais, mot entier puis groupes = bon) + conseils.
   - Les 12 leçons de lecture dans le parcours : voyelles, sukun, shadda, tanwin, madd, ta marbuta, al lunaire, al solaire, alif wasla, lettres qui ne s'attachent pas, hamza, petite alif (déjà 19 règles dans `js/programme/logique.js` ; manquent « lettres qui ne s'attachent pas » et « hamza »). Exemples TROUVÉS dans le Coran, jamais écrits.
   - Commence très facile et monte petit à petit.
13. **Le coach** (NOUVEAU 5) — automatique, basé sur les résultats (pas d'IA qui parle)
   - Accueil chaque jour : ce que j'ai bien fait, ce qui était dur, ce qu'on travaille aujourd'hui.
   - En séance : pourquoi chaque exercice, conseils au bon moment, retour clair. 2 échecs → réexplique autrement avec un exemple plus facile. Trop facile → plus difficile.
   - Séance du jour = points faibles + révisions + nouvelle leçon. Jour sauté → reprise douce.
   - Bilan chaque dimanche + objectif de la semaine. Page « Ce que je sais faire » qui grandit. Ton simple, encourageant mais honnête.
14. **Arabe de tous les jours** (NOUVEAU 3) — fusha, double vérification (§2)
   - Thèmes : se présenter, famille, maison, travail, nourriture, temps, mosquée, transports, courses, restaurant.
   - Ordre : mots fréquents → phrases courtes → petits textes → dialogues.
   - Chaque phrase : arabe avec voyelles, traduction française, explication des mots nouveaux, écoute, « répète après moi » avec enregistrement.
   - Mode conversation : question en arabe, je choisis la bonne réponse.
15. **Exercices de compréhension** (NOUVEAU 4)
   - Lire à voix haute puis écouter la bonne prononciation. Arabe → sens parmi 3-4 choix ; français → mot arabe. Phrase à trous. Mots à remettre dans l'ordre. Petit texte + 2-3 questions.
   - Mots nouveaux dans « Mes mots » avec révision automatique. Sens français toujours visible après l'exercice.
16. **Adhkar** (NOUVEAU 6) — source reconnue seulement (§2)
   - Matin, soir, douaa de la journée (réveil, dormir, sortir, manger…). Pour chaque douaa : arabe avec voyelles, sens français (traduction reconnue), nombre de fois, référence du hadith.
   - Vraie voix enregistrée, mot lu qui s'allume (pas la voix de l'iPhone). Compteur à toucher. Parcours matin et soir, un écran par douaa. « Fait aujourd'hui » + série de jours.
   - Passages du Coran : texte officiel + Husary.
17. **Notifications** (NOUVEAU 7) : réponse donnée à Zakou le 30/11 (voir TABLEAU, Questions).

## 5. Affichage — FACILE À LIRE (demande de Zakou)
- Tout doit être facile à lire : gros texte par défaut, bon contraste, de l'espace entre les mots et les lignes, peu de choses par écran, phrases françaises très simples.
- Arabe de droite à gauche (`dir="rtl"`, `lang="ar"`), grande police lisible, taille réglable.
- Coran : police uthmani officielle (KFGQPC Uthmanic Script HAFS).
- Mode clair et mode sombre.
- Pensé d'abord pour l'iPhone (boutons ≥ 44 px, rien qui dépend du survol).

## 5 bis. Organisation et mise en page (validée par Zakou le 10/11 — maquettes : Desktop/lire-arabe-maquettes)
**Règle d'or : quelqu'un qui ouvre l'appli pour la première fois comprend tout de suite quoi faire, sans explication.**
- **Accueil** (cahier du 30/11) : message du coach + un seul gros bouton « Commencer ma séance du jour » (= Mon cours) + la série de jours. Rien d'autre.
- **Menu du bas** : **4 onglets maximum**, icône + mot : Accueil / Coran / Mes mots / Plus. Il ne défile pas. Tout le reste va dans **Plus** (Lire, Arabe de tous les jours, Adhkar, Mes textes, Ma progression, Ce que je sais faire, Mémorisation 🔒 tant que pas débloquée, Sons à vérifier, Réglages, Revoir l'explication). ⚠️ L'onglet « Lire » ajouté le 11/11 (5e onglet) passe dans Plus.
- **Une chose à la fois** : chaque écran a UNE action principale, en gros bouton.
- **Réglages cachés derrière ⚙️** (feuille qui monte du bas) : récitateur, vitesse, répétitions, pause pour répéter, traduction, petits mots en couleur, taille du texte.
- **Lecture d'une sourate** : le texte arabe prend presque tout l'écran (pas de cadres ni de boutons entre les versets). Barre du bas : Écouter / Répéter / Traduction. Toucher un verset = le choisir. « Signaler une erreur » = appui long sur le verset (validé par Zakou).
- **Mot touché** : son sens + un seul bouton « ⭐ Ajouter à mes mots ».
- **Coran** : en haut « Continuer : <sourate>, verset N », puis le Juz Amma ; les 114 sourates derrière un bouton.
- **Mes mots** : gros bouton « Réviser N mots », puis la liste ; toucher un mot = le revoir dans son verset.
- **Séance guidée** (C7), étape par étape avec barre de progression et bouton « Suivant » : 1 Écoute la sourate → 2 Lis-la 5 fois → 3 Chrono → 4 Mon texte (Mes textes, s'il y en a — validé par Zakou).
- **Première ouverture** : 3 petits écrans d'explication maximum, avec « Passer ».
- **Mots** : français très simple, jamais de mots techniques.
- **Style** : propre, calme, beaucoup d'espace, grands textes, couleurs douces, le MÊME style partout (variables et composants de `css/base.css` et `js/core/ui.js`, propriétaire Claude Code ; Codex les utilise, ne les recopie pas).
- Aucun texte arabe ne change : seule la mise en page change. Tous les tests du Coran doivent toujours passer. Chaque écran est testé en taille iPhone (WebKit).

## 6. Mise en ligne
- L'appli est **pour Zakou seul**. Choix de Zakou (10/11) : B = dépôt GitHub **public** + GitHub Pages (https://liberetoi9-crypto.github.io/lire-arabe/), plus un **code d'accès** à l'ouverture (oui de Zakou, 10/11, tâche C9). Ajout d'un code d'accès : à confirmer par Zakou.
- Aucune donnée perso dans le dépôt.
- Zakou fait lui-même le test final sur son iPhone.

## 7. Vérification avant de finir
- **Chaque nouvelle partie arrive avec ses propres tests automatiques** (demande de Zakou, 10/11). Pour les sons : test que chaque audio = bon verset et bon récitateur.
- `npm test` : tests sans Internet. `npm run test:en-ligne` : tests avec Internet (vrais sons, sources). `TOUT=1 npm run test:en-ligne` : les 114 sourates.
Tests automatiques (`npm test`) :
- texte du Coran stocké = texte de la source officielle (re-téléchargé et comparé caractère par caractère) ;
- chaque audio pointe vers le bon verset et le bon récitateur, et le fichier existe ;
- traductions = source officielle (id + texte comparés) ;
- affichage arabe dans Safari (moteur WebKit) ;
- sons qui se chargent.
Le résultat des tests + la liste de ce qui a été vérifié par Claude Code ET par Codex est montré à Zakou.

---

# PARTIE TECHNIQUE (pour ne rien casser)

## Choix
- HTML + CSS + JavaScript **sans framework, sans étape de build** (modules ES). Marche tel quel sur GitHub Pages.
- Navigation par adresse `#/...` (`js/core/routeur.js`).
- Stockage : `localStorage` via `js/core/stockage.js` (jamais en direct). Enregistrements audio : IndexedDB.
- Le texte du Coran est téléchargé **une fois** par `scripts/` et rangé dans `data/coran/` (avec la source, la date et une empreinte). L'appli lit ces fichiers : rapide, et marche même avec un mauvais réseau.
- Node 18+ seulement pour les scripts et les tests.

## Qui possède quoi
| Dossier / fichier | Propriétaire |
|---|---|
| `PROJET.md`, `AGENTS.md`, `index.html`, `package.json` | Claude Code |
| `js/core/` (bus, stockage, routeur, signalement, arabe), `js/main.js`, `css/base.css` | Claude Code |
| `js/coran/`, `js/mots/`, `js/seance/`, `js/accueil/`, `js/core/ui.js`, `css/coran.css`, `fonts/`, `icones/` | Claude Code |
| `js/lire/`, `js/programme/` (Mon cours + coach), `js/arabe/` (Arabe de tous les jours), `js/adhkar/`, `css/lire.css`, `css/programme.css`, `data/arabe/`, `data/adhkar/` | Claude Code |
| `data/`, `scripts/`, `tests/claude/`, `.github/` | Claude Code |
| `js/textes/`, `js/exercices/`, `js/enregistrement/`, `js/progression/`, `js/affichage/`, `js/memorisation/` | Codex |
| `css/affichage.css`, `tests/codex/` | Codex |

`TABLEAU.md` : les deux y écrivent, chacun **seulement ses lignes** + la rubrique « Demandes ».

## Comment les parties se parlent
1. **Écrans** : chaque module appelle `enregistrerEcran(nom, { titre, afficher(conteneur, params) })` (`js/core/routeur.js`). Adresses : `#/memorisation`, `#/seance`, `#/coran`, `#/coran/112`, `#/mots`, `#/textes`, `#/exercices`, `#/progression`, `#/reglages`.
2. **Fonctions publiques** : chaque module expose ses fonctions dans son `api.js`. On importe **seulement** l'`api.js` d'un autre module, jamais ses fichiers internes.
   - `js/coran/api.js` (Claude) : `getSourate(n)`, `getVerset(cle)`, `ordreJuzAmma()`, `getTraduction(cle)`, `getSensMots(cle)`, `getRecitateurs()`, `getRecitateurActif()`, `setRecitateurActif(id)`, `urlAudio(cle, id?)`, `creerLecteur()`, `chargerMotsFrequents()` (à appeler une fois) puis `estMotFrequent(texteMot)`.
   - Ajouts Coran (10/11) : `getListeSourates()` (les 114 : numéro, nb de versets, nb de mots), `ordreParMots()` (les 114, de la plus courte à la plus longue), `ordreMemorisation()` (Fatiha, puis Juz Amma court → long, puis le reste court → long), `JUZ_AMMA`, et dans le lecteur `boucle(cle, fois)` pour écouter un verset 3, 5 ou 10 fois.
   - `js/textes/api.js` (Codex) : `getTextes()`, `getTexte(id)`, `getTexteDuJour()`.
   - `js/progression/api.js` (Codex) : `noterSeance({ secondes, type })`, `noterTemps({ id, secondes })`.
   - `js/exercices/api.js` (Codex) : `afficherVoyellesProgressives(conteneur, { mots, niveau })`, `lectureRepetee(conteneur, { objectif })`.
   - `js/enregistrement/api.js` (Codex) : `boutonEnregistrer(conteneur, { cle, urlOfficielle })`.
   - `js/affichage/api.js` (Codex) : `appliquerReglages()`.
3. **Événements** (`js/core/bus.js`, `on` / `emit`) :
   - `verset:debut` `{ cle, recitateur }` / `verset:fin` `{ cle }` — émis par le lecteur Coran.
   - `mot:touche` `{ source: 'coran'|'texte', cle, position, texte }`
   - `texte:signale` `{ type, id }`
   - `seance:finie` `{ secondes }`
   - `affichage:change` `{ theme, taille }`
4. **Stockage** : clés préfixées par module (`memorisation.*`, `coran.*`, `mots.*`, `seance.*`, `textes.*`, `exercices.*`, `progression.*`, `enregistrement.*`, `affichage.*`). Chacun ne touche que ses clés. `signalements` est géré par `js/core/signalement.js`.
5. **Texte arabe** : pour cacher des voyelles à l'affichage, utiliser `js/core/arabe.js` (`sansVoyelles(texte)`, `estVoyelle(caractere)`). Ces fonctions renvoient une **copie** ; l'original n'est jamais modifié.
6. **Affichage** : variables CSS dans `css/base.css` (`--fond`, `--texte`, `--accent`, `--frequent`, `--surligne`, `--taille-arabe`). Codex les redéfinit dans `css/affichage.css` pour le mode sombre et la taille ; il ne refait pas la mise en page.

## Branches
- `main` : seulement ce qui est vérifié. Claude Code fusionne.
- `claude/<tache>` et `codex/<tache>` : une branche par tâche du tableau.
