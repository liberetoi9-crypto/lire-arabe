Salut. Je te présente toute mon appli **Sakina**. Lis tout, puis dis-moi comment l'améliorer.

## C'est quoi
- Une appli web pour iPhone, qu'on installe sur l'écran d'accueil depuis Safari.
- Elle est faite pour une seule personne, moi. Je parle la darija et je lis l'arabe lettre par lettre ou mot par mot.
- **Mon but :** lire l'arabe couramment, des phrases entières, et comprendre ce que je lis, surtout le Coran. Je veux aussi le réviser, le mémoriser, et à terme parler la fusha.
- **Comment elle est faite :**
  - HTML, CSS et JavaScript simples, sans framework ;
  - hébergée gratuitement sur GitHub Pages, avec un code d'accès ;
  - aucun compte : tout reste dans le téléphone (localStorage) ;
  - un petit serveur Cloudflare (Worker) envoie les notifications.
- Tout est en français très simple, et l'anglais ne s'affiche jamais.

## Règles absolues (zéro erreur) : ne propose rien qui les casse
1. **Le texte du Coran ne vient que de la source officielle** (API quran.com, écriture uthmani, lecture Hafs, contrôlée avec Tanzil). Aucune IA n'écrit ni ne modifie un seul caractère du Coran.
2. **Les traductions des versets sont officielles :** Hamidullah (via quran.com) ou Rachid Maach (via QuranEnc). La source est écrite à côté.
3. **Récitateurs :**
   - seulement Mahmoud Khalil Al-Husary (mu'allim, le principal) et Yasser Al-Dosari ;
   - pas de Mishary Al-Afasy, aucun autre sans mon accord ;
   - jamais de voix de synthèse pour le Coran ni pour les douaas.
4. **Douaas :** seulement depuis une source reconnue de Ahl as-Sunna wal-Jama'a, sans texte écrit par une IA.
5. **Aucune traduction inventée, et rien traduit de l'anglais :** on cherche toujours une vraie traduction française existante.
6. **Bouton « Signaler une erreur » partout :** le texte signalé est mis de côté.
7. **Pas de correction automatique de ma récitation par IA :** c'est moi qui coche.
8. **Un doute :** on s'arrête et on me demande.

## Ce que l'appli fait aujourd'hui

**Barre du bas :** Accueil, Coran, Mes mots, Plus.

**Accueil**
- Un message du « coach ».
- Un gros bouton « Commencer ma séance du jour » (jour 1, 2, 3…).
- Un bouton « Douaas du matin » ou « du soir », selon l'heure.
- Ma série de jours d'affilée.

**Mon cours / séance du jour (environ 20 min)**
- Un vrai parcours jour par jour :
  - jour 1 : apprendre à bien regarder les mots ;
  - ensuite les règles, de la plus facile à la plus dure : fatha, kasra, damma, soukoun, chadda, tanwin, lettres longues… ;
  - pour chaque règle : une explication « comme à 5 ans », puis des exemples trouvés dans les vrais versets.
- Puis la lecture :
  - les sourates du Juz Amma, de la plus courte à la plus longue ;
  - écoute verset par verset, le verset récité est surligné ;
  - lecture répétée 5 fois avec un compteur et un chrono (mes temps sont gardés) ;
  - « répète après moi » : un verset, une pause, je répète.
- Jours de reprise douce si je rate des jours.

**Coran**
- Les 114 sourates, avec toutes les voyelles.
- Écoute verset par verset (Husary ou Dosari), vitesse normale, un peu lente ou lente, et répétition 1 à 10 fois.
- Je touche un mot et j'ai son sens en français.
- Traduction du verset entier : Hamidullah ou Rachid Maach, avec ses notes.
- Bouton « Ajouter à mes mots ».
- Les petits mots fréquents sont colorés : les 40 mots de 3 lettres ou moins les plus fréquents, comptés par l'appli dans tout le Coran. Ils font 22,9 % des mots.

**Lire** (exercices de fluidité)
- Mot flash.
- Lecture par groupes de mots.
- « Suis la récitation » : le mot récité s'allume (Husary seulement).
- Voyelles progressives :
  - niveau 1 : toutes les voyelles ;
  - niveau 2 : on enlève d'abord celles des petits mots ;
  - niveau 3 : aucune voyelle ;
  - je touche un mot pour revoir ses voyelles.
- Je peux m'enregistrer et me réécouter à côté du récitateur.

**Apprendre par cœur** (méthode « activation puis 10-10-5 »)
- Ordre : Fatiha, puis le Juz Amma du plus court au plus long, puis le reste.
- Pour chaque verset :
  1. Bien lire en écoutant.
  2. Lire 10 fois en regardant le texte.
  3. Réciter 10 fois de mémoire (le texte est flouté, je peux le montrer).
  4. Vérifier 5 fois.
- L'appli retient les versets appris et me propose le suivant.

**Mes mots**
- Les mots que j'ai ajoutés, à réviser en mode cartes, avec des boîtes de révision espacée.

**Douaas du matin et du soir**
- Source : La citadelle du musulman (Hisn al-Muslim), chapitre 27.
- Texte : traduction française officielle du site Risala (Présidence des deux Saintes Mosquées), avec l'arabe, la phonétique et le français.
- Ayat al-Kursi et les 3 Qoul : texte officiel du Coran et récitateur de l'appli.
- Un compteur à toucher (× 3, × 7, × 100…).
- Un bouton « Écouter » (enregistrements de hisnmuslim.com).

**Notifications** (même appli fermée, iPhone avec l'appli sur l'écran d'accueil)
- Les 5 prières à l'heure exacte, avec les horaires de ma mosquée (tableau Mawaqit), ainsi que la date de l'hégire.
- Douaas : du matin à Fajr + 30 min, du soir à Asr + 30 min.
- Duha, avant de dormir, et qiyam (dernier tiers de la nuit, désactivé par défaut).
- Vendredi : al-Kahf le jeudi soir et le vendredi matin.
- Jeûnes : la veille du lundi, du jeudi et des jours blancs.
- Rappel de la séance du jour si je ne l'ai pas faite.
- Je choisis chaque type de notif, et il y a un bouton « notif d'essai ».

**Plus**
- Lire, Arabe de tous les jours, Rappels de la Sunna, Mes textes.
- Ce que je sais faire, Bilan de la semaine.
- Apprendre par cœur, Douaas, Notifications.
- Ma progression (pas encore faite), Sons à vérifier, Réglages, Revoir l'explication.
- **Arabe de tous les jours** : des phrases en fusha. Deux IA les écrivent chacune de leur côté, et une phrase n'entre que si les deux versions sont identiques lettre par lettre.
- **Mes textes** : j'ajoute moi-même des textes arabes vérifiés, puis l'appli les lit et enlève les voyelles petit à petit.

**Côté « vraie appli »**
- Pas de zoom, pas de glissement, les boutons réagissent au toucher.
- Tests automatiques : 81 tests de logique et 55 tests d'écran sur un iPhone simulé.

## Ce qui n'est pas encore bien
- Le sens des mots du Coran (sous chaque mot) a été traduit de l'anglais (quran.com). Je ne veux plus ça : il faut une vraie source française mot à mot.
- « Ma progression » n'est pas faite : calendrier des jours, graphique des temps.
- L'appli a beaucoup d'entrées dans « Plus ». Une idée : 4 onglets (Accueil / Coran / Apprendre / Moi).
- Pour l'instant, seules les douaas du matin et du soir sont dans l'appli.

## Ce que je te demande
1. **Les 10 meilleures améliorations,** classées de la plus utile à la moins utile, pour que j'apprenne vraiment à lire et comprendre, et que l'appli soit agréable comme une vraie appli. Pour chacune : ce que ça change pour moi, et si c'est petit, moyen ou gros.
2. **Une meilleure organisation des écrans** (navigation), simple et intuitive.
3. **Des sources sérieuses et existantes** pour :
   - le sens des mots du Coran en français, mot à mot ;
   - les autres douaas de Hisn al-Muslim en français.
   Donne le nom exact et le lien, sans inventer.
4. **Ce qui manque** par rapport aux meilleures applis du genre (Quran.com, Tarteel, Bayyinah, Duolingo…), en respectant mes règles absolues.
5. **Ce que tu enlèverais ou simplifierais.**

Réponds en français simple, en phrases courtes.
