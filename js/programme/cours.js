// Propriétaire : Claude Code. Logique PURE de « Mon cours » + « le coach » (cahier du 30/11, PROJET.md §4 points 12 et 13).
// Aucun texte arabe ici. Le coach est automatique : des règles simples sur les résultats enregistrés (pas d'IA qui parle).
import { LECONS, getLeconParId as _get } from './logique.js';

// ---- Le parcours : jour 1 = « bien regarder », puis les règles du plus facile au plus dur ----
export const REGARDER = 'regarder';
export const ORDRE = [REGARDER, 'fatha', 'kasra', 'damma', 'sukun', 'non-attachees', 'shadda', 'tanwin', 'longues', 'madd',
  'ta-marbuta', 'al-lunaire', 'al-solaire', 'wasla', 'hamza', 'petit-alif', 'alif-maqsura', 'silah', 'qalqala', 'ghunna', 'muette', 'iqlab'];
export const getLeconParId = _get;

// Séance spéciale du jour 1 (cahier : démonstration animée + conseils).
export const LECON_REGARDER = {
  id: REGARDER, titre: 'Bien regarder les mots', son: 'le mot entier, d’un coup d’œil',
  explication: 'Quand on lit lettre par lettre, on va très lentement et on oublie le début du mot. Les bons lecteurs regardent le mot ENTIER, puis des petits groupes de mots. Regarde la démonstration : d’abord la mauvaise façon, puis la bonne.',
  conseils: ['Pose tes yeux au milieu du mot, pas sur la première lettre.', 'Lis le mot d’un coup, même lentement, puis passe au suivant.', 'Ne reviens pas en arrière : continue, et relis la phrase entière à la fin.', 'Quand un mot revient souvent, ton œil le reconnaît tout seul : c’est le but.'],
};

// 2e explication, plus simple, montrée après 2 échecs (le coach réexplique autrement).
export const EXPLICATIONS_FACILES = {
  [REGARDER]: 'Imagine une photo : tu ne regardes pas chaque point, tu vois tout d’un coup. Pour un mot, c’est pareil : regarde-le en entier.',
  fatha: 'Petit trait EN HAUT = « a ». Un trait en haut, la bouche s’ouvre : « a ».',
  kasra: 'Petit trait EN BAS = « i ». Le trait descend, comme le sourire en « i ».',
  damma: 'Petit « 9 » en haut = « ou ». La bouche fait un rond, comme le petit « 9 ».',
  sukun: 'Petit signe ouvert = pas de son en plus. On dit juste la lettre, collée à celle d’avant.',
  'non-attachees': 'Ces 6 lettres lâchent la main de la lettre suivante. Le mot continue quand même : lis-le d’un seul souffle.',
  shadda: 'Le petit « w » = on appuie fort sur la lettre, comme si on la disait deux fois.',
  tanwin: 'Voyelle écrite 2 fois à la fin = on ajoute « n » : « an », « in », « oun ».',
  longues: 'Voyelle + sa lettre muette (alif, ya, waw) = on tient le son plus longtemps, comme « aaa ».',
  madd: 'La vague = on tient le son encore plus longtemps. Plus long qu’une voyelle longue : imite le récitateur.',
  'ta-marbuta': 'Le « h » avec 2 points, à la fin : on s’arrête dessus → un léger « h » ; on continue → « t ».',
  'al-lunaire': 'Le L a un sukun (petit signe ouvert) : tu dis le L. « al ».',
  'al-solaire': 'Le L n’a rien, la lettre d’après a un petit « w » : tu sautes le L et tu appuies sur la lettre d’après.',
  wasla: 'L’alif avec un petit « s » dessus : en lisant d’un trait, tu le sautes.',
  hamza: 'Le petit « c » à l’envers = un petit coup sec dans la gorge.',
  'petit-alif': 'Le tout petit alif = « a » long, exactement comme un vrai alif.',
  'alif-maqsura': 'Ya sans points à la fin : avec un petit alif dessus → « aa » ; après un « i » → « ii ».',
  silah: 'Le tout petit waw ou ya après « hou » / « hi » : on allonge si on continue de lire.',
  qalqala: 'Q, T, B, J, D avec un sukun (petit signe ouvert) : la lettre rebondit, comme une balle qui touche le sol.',
  ghunna: 'N ou M avec le petit « w » : garde le son dans le nez, « mmm » ou « nnn ».',
  muette: 'Petit rond fermé dessus = cette lettre ne se dit pas.',
  iqlab: 'Tout petit mim sur le N, devant un B = tu dis « m » au lieu de « n ».',
};

export const leconDuCours = (id) => (id === REGARDER ? LECON_REGARDER : getLeconParId(id));

// ---- Dates (AAAA-MM-JJ, sans heure) ----
export function plusJours(date, n) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export const ecartJours = (a, b) => Math.round((new Date(`${b}T12:00:00Z`) - new Date(`${a}T12:00:00Z`)) / 86_400_000);

// ---- Révisions des règles : le lendemain, 3 jours après, 1 semaine après (cahier) ----
export const ECARTS_REVISION = [1, 3, 7];
export function planifierRevision(revisions, id, date) { // règle réussie aujourd'hui → 1re révision demain
  return { ...revisions, [id]: { etape: 0, prochaine: plusJours(date, ECARTS_REVISION[0]) } };
}
export function noterRevision(revisions, id, reussi, date) {
  const r = revisions[id];
  if (!r) return revisions;
  if (!reussi) return { ...revisions, [id]: { etape: 0, prochaine: plusJours(date, ECARTS_REVISION[0]) } };
  const etape = r.etape + 1;
  if (etape >= ECARTS_REVISION.length) return { ...revisions, [id]: { etape, prochaine: null } }; // acquise
  return { ...revisions, [id]: { etape, prochaine: plusJours(date, ECARTS_REVISION[etape] - ECARTS_REVISION[etape - 1]) } };
}
export const revisionsDues = (revisions, date) => Object.entries(revisions)
  .filter(([id, r]) => id !== REGARDER && r.prochaine && r.prochaine <= date).map(([id]) => id);

// ---- Le plan du jour (le coach décide) ----
// etat : { reussies: [ids], echecs: {id: n}, resultats: [{ date, lecon, score, total }], dernierJour: date|null, revisions }
export function planDuJour(etat, date) {
  const reussies = new Set(etat.reussies ?? []);
  const resultats = etat.resultats ?? [];
  const absence = etat.dernierJour ? ecartJours(etat.dernierJour, date) : 0;
  const prochaine = ORDRE.find((id) => !reussies.has(id)) ?? null;
  const faibles = faiblesses(etat);
  const derniers = resultats.slice(-2);
  const difficile = derniers.length === 2 && derniers.every((r) => r.score === r.total);
  // Jour sauté → reprise douce : pas de nouvelle règle, on reprend la dernière vue (ou la plus faible).
  if (absence >= 2 && reussies.size) {
    const lecon = faibles[0] ?? [...reussies].filter((id) => id !== REGARDER).at(-1) ?? REGARDER;
    return { type: 'reprise', lecon, absence, difficile: false, revisions: revisionsDues(etat.revisions ?? {}, date) };
  }
  if (!prochaine) return { type: 'renfort', lecon: faibles[0] ?? ORDRE[1], absence, difficile, revisions: revisionsDues(etat.revisions ?? {}, date) };
  return { type: 'nouveau', lecon: prochaine, absence, difficile, revisions: revisionsDues(etat.revisions ?? {}, date) };
}

// Les règles les plus dures (le plus d'échecs d'abord).
export const faiblesses = (etat) => Object.entries(etat.echecs ?? {}).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([id]) => id);

// ---- Les messages du coach (accueil) : bien fait / dur / aujourd'hui. Simple, encourageant, honnête. ----
const nomRegle = (id) => (leconDuCours(id)?.titre ?? id).replace(/^./, (c) => c.toLowerCase());
export function messageCoach(etat, plan, { fini = false, aReviser = 0 } = {}) {
  const lignes = [];
  const dernier = (etat.resultats ?? []).at(-1);
  if (fini) return ['Séance finie, bravo !', 'Tu peux t’arrêter là, ou continuer avec le jour suivant.'];
  if (!dernier && !(etat.reussies ?? []).length) return ['Bienvenue ! On commence tout doucement.', 'Aujourd’hui : apprendre à bien regarder les mots.'];
  if (plan.type === 'reprise') lignes.push(`Ça fait ${plan.absence} jours. Pas grave : on reprend doucement, sans rien de nouveau.`);
  else if (dernier) {
    if (dernier.score === dernier.total) lignes.push(`Bien joué : ${nomRegle(dernier.lecon)}, ${dernier.score} sur ${dernier.total} !`);
    else if (dernier.score / dernier.total >= 0.75) lignes.push(`Bien : ${nomRegle(dernier.lecon)}, ${dernier.score} sur ${dernier.total}.`);
    else lignes.push(`${nomRegle(dernier.lecon)} : ${dernier.score} sur ${dernier.total}. Ce n’est pas encore ça, on va le retravailler.`);
  }
  const dur = faiblesses(etat).filter((id) => id !== plan.lecon)[0];
  if (dur) lignes.push(`Ce qui était dur : ${nomRegle(dur)}. On le revoit dans les révisions.`);
  const morceaux = [plan.type === 'nouveau' ? nomRegle(plan.lecon) : `revoir ${nomRegle(plan.lecon)}`];
  if (plan.revisions.length) morceaux.push(`${plan.revisions.length} règle${plan.revisions.length > 1 ? 's' : ''} à réviser`);
  if (aReviser) morceaux.push(`${aReviser} mot${aReviser > 1 ? 's' : ''} à réviser`);
  lignes.push(`Aujourd’hui : ${morceaux.join(', ')}.`);
  if (plan.difficile) lignes.push('Tu vas vite : aujourd’hui, des questions un peu plus dures.');
  return lignes;
}

// ---- « On vérifie » : 3 à 5 questions (règle du jour + compréhension) ----
// motsCoran : [{ cle, position, texte }] ; motsAvecSens : [{ cle, position, texte, sens }] (sens français validés seulement).
// reperer(lecon, texte) → indices (vide = la règle n'est pas dans le mot).
export function questionsVerifier(lecon, { motsCoran, motsAvecSens = [], reperer, difficile = false, hasard = Math.random }) {
  const melange = (l) => l.map((x) => [hasard(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
  const longueur = (m) => [...m.texte].length;
  const pool = difficile ? motsCoran.filter((m) => longueur(m) >= 6) : motsCoran.filter((m) => longueur(m) <= 7);
  const qs = [];
  if (lecon.trouve) {
    const uniques = [...new Map(pool.map((m) => [m.texte, m])).values()];
    const oui = melange(uniques.filter((m) => reperer(lecon, m.texte).length));
    const non = melange(uniques.filter((m) => !reperer(lecon, m.texte).length));
    const nbRegle = difficile ? 3 : 2;
    for (let i = 0; i < nbRegle; i++) {
      const bon = i % 2 === 0 ? oui[i] : non[i];
      if (bon) qs.push({ type: 'regle', mot: bon, reponse: i % 2 === 0 });
    }
  }
  const sensUniques = [...new Map(motsAvecSens.filter((m) => m.sens).map((m) => [m.sens, m])).values()];
  const nbSens = Math.min(lecon.trouve ? 2 : 4, sensUniques.length >= 3 ? sensUniques.length : 0);
  for (const m of melange(sensUniques).slice(0, nbSens)) {
    const autres = melange(sensUniques.filter((x) => x.sens !== m.sens)).slice(0, 2).map((x) => x.sens);
    qs.push({ type: 'sens', mot: m, reponse: m.sens, choix: melange([m.sens, ...autres]) });
  }
  return melange(qs);
}
export const reussi = (score, total) => total > 0 && score / total >= 0.75;

// ---- Bilan du dimanche + « Ce que je sais faire » ----
export function bilanSemaine(etat, date) {
  const debut = plusJours(date, -6);
  const semaine = (etat.resultats ?? []).filter((r) => r.date >= debut && r.date <= date);
  const jours = new Set(semaine.map((r) => r.date)).size;
  const reussiesSemaine = [...new Set(semaine.filter((r) => reussi(r.score, r.total)).map((r) => r.lecon))];
  const objectif = jours >= 6 ? 'Garder le rythme : 7 séances, et réussir 5 nouvelles règles.' : `Faire au moins ${Math.min(jours + 2, 7)} séances cette semaine, même courtes.`;
  return { jours, reussiesSemaine, faibles: faiblesses(etat).slice(0, 3), objectif };
}
export function ceQueJeSais(etat) {
  const reussies = new Set(etat.reussies ?? []);
  return ORDRE.map((id) => ({ id, titre: leconDuCours(id).titre, su: reussies.has(id), acquise: (etat.revisions ?? {})[id]?.prochaine === null }));
}

// D'où vient chaque règle (choix B de Zakou, 30/11) : détail et citations dans SOURCES-TAJWID.md.
const TUHFA = 'Tuhfat al-Atfal (al-Jamzuri)';
const MUSHAF = 'Signes du mushaf de Médine, expliqués par Musa\'id at-Tayyar (al-Muharrar)';
const ECOLE = 'Programme officiel saoudien « Lughati », 1re année';
export const SOURCES_REGLES = {
  fatha: ECOLE, kasra: ECOLE, damma: ECOLE, sukun: `${ECOLE} ; ${MUSHAF}`,
  'non-attachees': ECOLE,
  shadda: `${TUHFA}, expliquée par 'Uthman al-Khamis`,
  tanwin: MUSHAF,
  longues: `${TUHFA}, vers 37 à 40, expliquée par 'Uthman al-Khamis (2 temps)`,
  madd: `${TUHFA}, vers 42 à 47, expliquée par 'Uthman al-Khamis (4 à 6 temps) ; ${MUSHAF}`,
  'ta-marbuta': 'Alfiyya d\'Ibn Malik (chapitre de l\'arrêt)',
  'al-lunaire': `${TUHFA}, vers 24 à 28`, 'al-solaire': `${TUHFA}, vers 24 à 28`,
  wasla: 'Alfiyya d\'Ibn Malik (chapitre de l\'alif de liaison)',
  hamza: `${TUHFA}, vers 8 (lettres de la gorge)`,
  'petit-alif': MUSHAF, 'alif-maqsura': MUSHAF,
  silah: `${MUSHAF} ; à l'arrêt : règle de tous les lecteurs`,
  qalqala: 'Al-Muqaddima al-Jazariyya (Ibn al-Jazari)',
  ghunna: `${TUHFA}, vers 17, expliquée par 'Uthman al-Khamis (2 temps)`,
  muette: MUSHAF,
  iqlab: `${TUHFA}, vers 13 ; ${MUSHAF}`,
};
