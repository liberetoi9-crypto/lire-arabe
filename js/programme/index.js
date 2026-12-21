// Propriétaire : Claude Code. « Mon cours » (cahier du 30/11, PROJET.md §4 points 12-13) : une séance guidée de 20 min par jour.
//   #/programme                 → l'étape en cours de la séance du jour (ou la fin si elle est finie)
//   #/programme/<etape>         revision · montrer · ensemble · seul · verifier · fin   (bouton « Suivant »)
//   #/programme/bilan           bilan de la semaine (dimanche) + objectif
//   #/programme/je-sais         « Ce que je sais faire » (grandit à chaque règle réussie)
//   #/programme/lecon/<id>      revoir une règle quand on veut
//   #/programme/arabe           leçons d'arabe (phrases vérifiées par 2 IA)
//   #/programme/sunna           rappels de la Sunna, avec leur source
// Aucun texte arabe écrit ici : les mots viennent du texte officiel (data/coran), les phrases de data/arabe (vérifiées par 2 IA).
import { enregistrerEcran, changerTitre } from '../core/routeur.js';
import { el, icone, grosBouton, boutonSecondaire, lienBouton, message, etapes, enregistrerEntreePlus } from '../core/ui.js';
import { morceaux } from '../core/arabe.js';
import { boutonSignaler, estSignale } from '../core/signalement.js';
import { getSourateLisible as getSourate, getSensMots, JUZ_AMMA, creerLecteur, texteSourate, getEcoute } from '../coran/api.js';
import { getEtatSeance, commencerSeance, finirSeance } from '../seance/api.js';
import { getMotsAReviser, reviserMot, ajouterMot, estDansMesMots } from '../mots/api.js';
import { etapeChrono } from '../exercices/api.js';
import { suivreRecitation } from '../lire/api.js';
import { groupes } from '../lire/logique.js';
import { pairesConversation } from './conversation.js';
import { reperer, exemples, rappelsDuJour, RAPPELS, estVendredi } from './logique.js';
import { REGARDER, leconDuCours, EXPLICATIONS_FACILES, SOURCES_REGLES, questionsVerifier, reussi, bilanSemaine, ceQueJeSais } from './cours.js';
import { getSeance, majSeance, etapesSeance, getEtat, noterVerification, noterRevisionRegle, finirSeanceCours, commencerJourSuivant } from './api.js';

const TEXTES = {
  revision: 'Révision : ce que tu as appris avant',
  montrer: 'Je te montre',
  ensemble: 'On fait ensemble',
  seul: 'Tu fais seul',
  verifier: 'On vérifie',
  fin: 'Bravo !',
};
// Le coach dit POURQUOI on fait chaque étape (cahier : « pourquoi chaque exercice »).
const POURQUOI = {
  revision: 'Pourquoi ? On revoit juste avant d’oublier : c’est comme ça que ça reste dans la tête.',
  montrer: 'Pourquoi ? Une seule chose nouvelle à la fois, avec de vrais mots du Coran.',
  ensemble: 'Pourquoi ? Ton œil suit le mot pendant que ton oreille l’entend : tu apprends le mot entier.',
  seul: 'Pourquoi ? Lire sans aide, c’est ce qui rend la lecture fluide. Le chrono te montre tes progrès.',
  verifier: 'Pourquoi ? Pour être sûr que c’est compris avant de passer à la suite.',
};

let lecteur = null;
let composant = null;
window.addEventListener('hashchange', () => { lecteur?.arreter(); lecteur = null; composant?.detruire?.(); composant = null; });

enregistrerEntreePlus({ id: 'je-sais', icone: 'progression', titre: 'Ce que je sais faire', adresse: '#/programme/je-sais', ordre: 15, onglet: 'apprendre' });
enregistrerEntreePlus({ id: 'bilan', icone: 'progression', titre: 'Bilan de la semaine', adresse: '#/programme/bilan', ordre: 16, onglet: 'apprendre' });
// Mis de côté le 21/12 (Zakou) : « 2 IA d accord » ne suffit plus. Revient avec des phrases d un vrai manuel.
// enregistrerEntreePlus({ id: 'arabe', icone: 'textes', titre: 'Arabe de tous les jours', sousTitre: 'Phrases vérifiées par 2 IA', adresse: '#/programme/arabe', ordre: 7 });
enregistrerEntreePlus({ id: 'sunna', icone: 'douaa', titre: 'Rappels de la Sunna', sousTitre: 'Al-Kahf le vendredi, le soir…', adresse: '#/programme/sunna', ordre: 8 });

const PAGES = { bilan: 'Bilan de la semaine', 'je-sais': 'Ce que je sais faire', lecon: 'Une règle', arabe: 'Arabe de tous les jours', sunna: 'Rappels de la Sunna' };
enregistrerEcran('programme', {
  titre: (p) => PAGES[p[0]] ?? 'Ma séance du jour',
  retour: (p) => (PAGES[p[0]] ? (p[0] === 'lecon' ? '#/programme/je-sais' : p[0] === 'arabe' && p[1] ? '#/programme/arabe' : p[0] === 'sunna' ? '#/moi' : '#/apprendre') : '#/accueil'),
  sansMenu: (p) => !PAGES[p[0]],
  onglet: (p) => (p[0] === 'sunna' ? 'moi' : 'apprendre'),
  async afficher(conteneur, [page, param]) {
    if (page === 'bilan') return afficherBilan(conteneur);
    if (page === 'je-sais') return afficherJeSais(conteneur);
    if (page === 'lecon') return afficherRegle(conteneur, leconDuCours(param) ?? leconDuCours('fatha'));
    if (page === 'arabe') return afficherArabe(conteneur); // mis de côté le 21/12 : leçons et conversation aussi
    if (page === 'sunna') return afficherSunna(conteneur);
    return afficherEtape(conteneur, page);
  },
});

// ---------- La séance guidée ----------
async function afficherEtape(conteneur, demande) {
  const seance = getSeance();
  const liste = etapesSeance(seance);
  if (seance.fini && demande !== 'fin') { location.replace('#/programme/fin'); return; }
  if (!liste.includes(demande)) { location.replace(`#/programme/${liste[Math.min(seance.etape, liste.length - 1)]}`); return; }
  const k = liste.indexOf(demande);
  // On ne saute pas d'étape en avant (chaque étape débloque la suivante) ; revenir en arrière est permis.
  if (k > seance.etape) { location.replace(`#/programme/${liste[seance.etape]}`); return; }
  const suivant = () => {
    if (seance.etape < k + 1) majSeance({ etape: k + 1 });
    location.hash = `#/programme/${liste[k + 1]}`;
  };
  const lecon = leconDuCours(seance.plan.lecon);
  if (demande !== 'fin') {
    conteneur.append(etapes(k + 1, liste.length - 1, TEXTES[demande]),
      el('p', { className: 'coach-pourquoi', textContent: POURQUOI[demande] }));
  }
  if (demande === 'revision') return etapeRevision(conteneur, seance, suivant);
  if (demande === 'montrer') return etapeMontrer(conteneur, lecon, seance, suivant);
  if (demande === 'ensemble') return etapeEnsemble(conteneur, suivant);
  if (demande === 'seul') return etapeSeul(conteneur, suivant);
  if (demande === 'verifier') return etapeVerifier(conteneur, lecon, seance, suivant);
  return etapeFin(conteneur, lecon);
}

const boutonSuivant = (action, { visible = true } = {}) => {
  const b = grosBouton('Suivant', action, { id: 'suivant-cours' });
  b.hidden = !visible;
  return b;
};

// ---------- Mots du texte officiel ----------
let tousLesMots = null;
async function motsJuzAmma() {
  if (tousLesMots) return tousLesMots;
  const sourates = await Promise.all([1, ...JUZ_AMMA].map((n) => getSourate(n)));
  tousLesMots = sourates.flatMap((s) => s.versets.flatMap((v) => v.mots.map((m) => ({ cle: v.cle, position: m.position, texte: m.texte }))));
  return tousLesMots;
}

// Le mot avec les lettres de la règle en couleur. Couper un mot casse les liaisons dans Safari : joint invisible (U+200D, pas une
// lettre) des deux côtés de chaque coupure, seulement si la lettre d'avant se lie à la suivante. Le texte lu (aria-label) = l'original.
const SANS_LIAISON_GAUCHE = new Set([0x621, 0x622, 0x623, 0x624, 0x625, 0x627, 0x629, 0x62f, 0x630, 0x631, 0x632, 0x648, 0x671, 0x6e5, 0x6e6]);
const JOINT = String.fromCodePoint(0x200d);
function motColore(texte, indices, classe = 'surligne') {
  const garde = new Set(indices);
  const ms = morceaux(texte);
  const lie = (i) => i < ms.length - 1 && !SANS_LIAISON_GAUCHE.has(ms[i].lettre.codePointAt(0)) && ms[i + 1].lettre.codePointAt(0) !== 0x621;
  return el('span', { className: 'arabe coran prog-mot', lang: 'ar', dir: 'rtl', 'aria-label': texte, 'data-texte': texte },
    ...ms.map((m, i) => el('span', { className: garde.has(i) ? classe : '', textContent: (i > 0 && lie(i - 1) ? JOINT : '') + m.lettre + m.signes.join('') + (lie(i) ? JOINT : '') })));
}

// ---------- 1. Révision ----------
async function etapeRevision(conteneur, seance, suivant) {
  const zone = el('div', { className: 'prog-exo' });
  conteneur.append(zone);
  const mots = await motsJuzAmma();
  const regles = seance.plan.revisions.map(leconDuCours).filter(Boolean);
  const finRegles = () => revisionMots(zone, suivant);
  if (!regles.length) return finRegles();
  let i = 0;
  const suite = () => {
    if (i >= regles.length) return finRegles();
    const lecon = regles[i++];
    zone.replaceChildren(el('p', { className: 'message-doux', textContent: `Règle à réviser : ${lecon.titre}` }));
    const qs = questionsVerifier(lecon, { motsCoran: mots, reperer }).filter((q) => q.type === 'regle');
    poserQuestions(zone, qs, lecon, (score, total) => {
      noterRevisionRegle(lecon.id, reussi(score, total));
      zone.append(message(reussi(score, total) ? 'Bien ! Tu la reverras plus tard.' : 'On la reverra demain.'), grosBouton('Continuer', suite));
    });
  };
  suite();
}
function revisionMots(zone, suivant) {
  const aReviser = getMotsAReviser().slice(0, 10);
  if (!aReviser.length) { zone.replaceChildren(message('Rien d’autre à réviser aujourd’hui.'), boutonSuivant(suivant)); return; }
  let i = 0;
  const carte = () => {
    if (i >= aReviser.length) { zone.replaceChildren(message('Mots révisés !'), boutonSuivant(suivant)); return; }
    const m = aReviser[i];
    const sens = el('p', { className: 'sens', hidden: true, textContent: m.sens && m.langue !== 'en' ? m.sens : 'Sens en cours de vérification' });
    const boutons = el('div', { className: 'prog-choix-ligne', hidden: true },
      boutonSecondaire('Je ne savais pas', () => { reviserMot(m.id, false); i++; carte(); }),
      grosBouton('Je savais', () => { reviserMot(m.id, true); i++; carte(); }));
    const motArabe = el('p', { className: 'arabe coran flash-mot', lang: 'ar', dir: 'rtl', textContent: '…' });
    getSourate(m.sourate).then((s) => { motArabe.textContent = s.versets.find((v) => v.cle === m.cle)?.mots.find((x) => x.position === m.position)?.texte ?? ''; });
    zone.replaceChildren(el('p', { className: 'message-doux', textContent: `Mot ${i + 1} sur ${aReviser.length} : que veut-il dire ?` }),
      el('div', { className: 'carte centre' }, motArabe, sens),
      grosBouton('Voir le sens', (e) => { sens.hidden = false; boutons.hidden = false; e.currentTarget.remove(); }, { id: 'voir-sens' }), boutons);
  };
  carte();
}

// ---------- 2. Je te montre ----------
async function etapeMontrer(conteneur, lecon, seance, suivant) {
  if (lecon.id === REGARDER) return demoRegarder(conteneur, suivant);
  const mots = await motsJuzAmma();
  const ex = exemples(lecon, mots);
  const facile = (getEtat().echecs[lecon.id] ?? 0) >= 2;
  conteneur.append(carteRegle(lecon, { facile }),
    el('h2', { className: 'prog-titre', textContent: 'Dans le Coran (en couleur)' }),
    el('div', { className: 'prog-exemples' }, ...ex.map((m) => el('div', { className: 'prog-exemple' }, motColore(m.texte, reperer(lecon, m.texte)), el('small', { textContent: m.cle })))),
    el('div', { className: 'actions-seance' },
      boutonSecondaire('Écouter un exemple', () => ecouter(ex[0].cle), { icone: 'ecouter' }),
      boutonSuivant(suivant)));
}
function carteRegle(lecon, { facile = false } = {}) {
  return el('div', { className: 'carte prog-lecon' },
    el('h2', { textContent: lecon.titre }),
    el('p', { className: 'prog-son' }, 'Son : ', el('b', { textContent: lecon.son })),
    el('p', { textContent: lecon.explication }),
    facile ? el('p', { className: 'prog-facile' }, el('b', { textContent: 'Autrement dit : ' }), EXPLICATIONS_FACILES[lecon.id]) : null,
    SOURCES_REGLES[lecon.id] ? el('p', { className: 'credit', textContent: `Source : ${SOURCES_REGLES[lecon.id]}` }) : null);
}
// Démonstration audio : le verset de l'exemple, avec le récitateur choisi (vrai son, jamais de voix de synthèse).
function ecouter(cle) {
  lecteur?.arreter();
  lecteur = creerLecteur();
  lecteur.vitesse(getEcoute().vitesse);
  lecteur.jouer([cle], { fois: 1 });
}

// Jour 1 : « bien regarder » — démonstration animée (lettre par lettre = mauvais, mot entier puis groupes = bon) + conseils.
async function demoRegarder(conteneur, suivant) {
  const lecon = leconDuCours(REGARDER);
  const v = (await getSourate(112)).versets[0] ?? (await getSourate(1)).versets[0]; // texte officiel, versets signalés exclus
  const scene = el('p', { className: 'arabe coran verset demo-regarder', lang: 'ar', dir: 'rtl' });
  const etiquette = el('p', { className: 'demo-etiquette' });
  const blocs = v.mots.map((m) => ({ m, span: motColore(m.texte, []) }));
  blocs.forEach((b, i) => { scene.append(b.span); if (i < blocs.length - 1) scene.append(' '); });
  let minuteurs = [];
  const eteindre = () => scene.querySelectorAll('.allume, .lettre-allumee').forEach((x) => x.classList.remove('allume', 'lettre-allumee'));
  const effacer = () => { minuteurs.forEach(clearTimeout); minuteurs = []; eteindre(); };
  const plus = (ms, f) => minuteurs.push(setTimeout(f, ms));
  const jouer = () => {
    effacer();
    let t = 0;
    etiquette.className = 'demo-etiquette mauvais'; etiquette.textContent = '✗ Lettre par lettre : très lent, on oublie le début.';
    blocs.forEach((b) => [...b.span.children].forEach((lettre) => { plus(t, () => { scene.querySelectorAll('.lettre-allumee').forEach((x) => x.classList.remove('lettre-allumee')); lettre.classList.add('lettre-allumee'); }); t += 450; }));
    plus(t, () => { eteindre(); etiquette.className = 'demo-etiquette bon'; etiquette.textContent = '✓ Le mot entier, d’un coup d’œil.'; });
    blocs.forEach((b) => { plus(t + 300, () => { blocs.forEach((x) => x.span.classList.remove('allume')); b.span.classList.add('allume'); }); t += 900; });
    t += 600;
    plus(t, () => { etiquette.textContent = '✓✓ Encore mieux : des petits groupes de mots.'; });
    for (const g of groupes(blocs.map((_, i) => i))) {
      plus(t + 300, () => { blocs.forEach((x, i) => x.span.classList.toggle('allume', g.includes(i))); });
      t += 1400;
    }
    plus(t + 300, () => { blocs.forEach((x) => x.span.classList.add('allume')); etiquette.textContent = '✓ Et à la fin, la phrase entière.'; });
  };
  window.addEventListener('hashchange', effacer, { once: true });
  conteneur.append(carteRegle(lecon), el('div', { className: 'carte centre' }, scene, etiquette),
    boutonSecondaire('Revoir la démonstration', jouer, { icone: 'repeter' }),
    el('h2', { className: 'prog-titre', textContent: 'Les conseils' }),
    el('ul', { className: 'prog-conseils' }, ...lecon.conseils.map((c) => el('li', { textContent: c }))),
    el('div', { className: 'actions-seance' }, boutonSuivant(suivant)));
  jouer();
}

// ---------- 3. On fait ensemble (Husary récite, le mot dit s'allume) ----------
async function etapeEnsemble(conteneur, suivant) {
  const etat = await getEtatSeance();
  commencerSeance(etat.sourate.numero);
  changerTitre(etat.sourate.nom);
  const zone = el('div');
  const suite = boutonSuivant(suivant);
  conteneur.append(message('Touche « Écouter ». Suis le mot qui s’allume avec tes yeux, et lis tout bas en même temps.'), zone, el('div', { className: 'actions-seance' }, suite));
  await suivreRecitation(zone, etat.sourate.numero, { surFin: () => suite.classList.add('mis-en-avant') });
}

// ---------- 4. Tu fais seul (sans aide, avec chrono) ----------
async function etapeSeul(conteneur, suivant) {
  const etat = await getEtatSeance();
  const s = await getSourate(etat.sourate.numero);
  changerTitre(s.nom);
  const zone = el('div', { className: 'actions-seance' });
  const suite = boutonSuivant(suivant, { visible: false });
  conteneur.append(message('Lis la sourate seul, à voix haute. Touche « Démarrer », puis « J’ai fini ».'), el('div', { className: 'carte texte-seance' }, await texteSourate(s)), zone);
  composant = etapeChrono(zone, { id: `coran:${s.numero}`, surTermine: () => { suite.hidden = false; suite.classList.add('mis-en-avant'); } });
  zone.append(suite);
}

// ---------- 5. On vérifie (3 à 5 questions ; raté → réexplication, on recommence) ----------
async function etapeVerifier(conteneur, lecon, seance, suivant) {
  const mots = await motsJuzAmma();
  const etat = await getEtatSeance();
  const s = await getSourate(etat.sourate.numero);
  const motsAvecSens = [];
  for (const v of s.versets.slice(0, 6)) {
    try {
      const sens = await getSensMots(v.cle);
      for (const m of v.mots) { const x = sens.find((y) => y.position === m.position); if (x?.sens && [...m.texte].length >= 3) motsAvecSens.push({ cle: v.cle, position: m.position, texte: m.texte, sens: x.sens, source: x.source }); }
    } catch { /* sans Internet : seulement les questions sur la règle */ }
  }
  const zone = el('div', { className: 'prog-exo' });
  conteneur.append(zone);
  const lancer = () => {
    const qs = questionsVerifier(lecon, { motsCoran: mots, motsAvecSens, reperer, difficile: seance.plan.difficile }).slice(0, 5);
    if (!qs.length) { // 21/12 : sans sens des mots (désactivé), le jour « bien regarder » n'a pas de question → c'est l'élève qui valide.
      zone.replaceChildren(message('Pas de questions aujourd’hui : le sens des mots est en vérification.'),
        grosBouton('J’ai bien regardé les mots', () => { noterVerification(lecon.id, 1, 1); suivant(); }, { icone: 'ok', id: 'valider-moi-meme' }));
      return;
    }
    poserQuestions(zone, qs, lecon, (score, total) => {
      const ok = noterVerification(lecon.id, score, total);
      const vus = qs.filter((q) => q.type === 'sens').map((q) => q.mot);
      vus.forEach(({ cle, position, sens, source }) => { if (!estDansMesMots(cle, position)) ajouterMot({ cle, position, sens, langue: 'fr', source }); });
      if (ok) {
        zone.append(el('p', { className: 'coach-retour bon', textContent: score === total ? 'Parfait ! Tout est juste.' : `Bien ! ${score} sur ${total}, c’est réussi.` }),
          vus.length ? message(`${vus.length} mot${vus.length > 1 ? 's' : ''} ajouté${vus.length > 1 ? 's' : ''} à « Mes mots » : tu les reverras en révision.`) : '',
          boutonSuivant(suivant));
        return;
      }
      // Raté : le coach réexplique (autrement après 2 échecs, avec des exemples plus faciles), puis on recommence.
      const echecs = getEtat().echecs[lecon.id] ?? 0;
      const facile = echecs >= 2;
      const plusFaciles = lecon.trouve ? exemples(lecon, mots.filter((m) => [...m.texte].length <= 4), 4) : [];
      zone.append(el('p', { className: 'coach-retour', textContent: `${score} sur ${total}. Pas encore : il faut 3 bonnes réponses sur 4. ${facile ? 'Je t’explique autrement :' : 'Relis bien l’explication :'}` }),
        carteRegle(lecon, { facile }),
        plusFaciles.length ? el('div', { className: 'prog-exemples' }, ...plusFaciles.map((m) => el('div', { className: 'prog-exemple' }, motColore(m.texte, reperer(lecon, m.texte))))) : '',
        grosBouton('On recommence', lancer, { icone: 'repeter', id: 'recommencer' }));
    });
  };
  lancer();
}

// Pose les questions une par une. q.type : 'regle' (oui / non) ou 'sens' (3 choix). Le sens français reste visible après la réponse.
function poserQuestions(zone, qs, lecon, fini) {
  let i = 0; let score = 0;
  if (!qs.length) { fini(0, 0); return; }
  const une = () => {
    if (i >= qs.length) { zone.append(el('p', { className: 'prog-score', textContent: `Score : ${score} / ${qs.length}` })); fini(score, qs.length); return; }
    const q = qs[i];
    const titre = q.type === 'regle' ? `Vois-tu « ${lecon.titre.toLowerCase()} » dans ce mot ?` : 'Que veut dire ce mot ?';
    const choix = q.type === 'regle' ? [['Oui', true], ['Non', false]] : q.choix.map((c) => [c, c]);
    const retour = el('p', { className: 'coach-retour', hidden: true });
    const boutons = choix.map(([texte, valeur]) => {
      const b = el('button', { type: 'button', className: 'prog-choix', textContent: texte, 'data-bon': String(valeur === q.reponse) });
      b.addEventListener('click', () => {
        const juste = valeur === q.reponse;
        if (juste) score++;
        boutons.forEach((x, k) => { x.disabled = true; if (choix[k][1] === q.reponse) x.classList.add('bon'); });
        if (!juste) b.classList.add('erreur');
        retour.hidden = false;
        retour.className = `coach-retour${juste ? ' bon' : ''}`;
        retour.textContent = q.type === 'sens' ? `${juste ? 'Juste !' : 'Non.'} Ce mot veut dire « ${q.reponse} ».` : `${juste ? 'Juste !' : 'Non.'} ${q.reponse ? 'Il y a bien la règle (en couleur).' : 'Ce mot n’a pas cette règle.'}`;
        if (q.type === 'regle' && q.reponse) motZone.replaceChildren(motColore(q.mot.texte, reperer(lecon, q.mot.texte)));
        zone.append(grosBouton(i < qs.length - 1 ? 'Question suivante' : 'Voir mon score', () => { i++; une(); }, { id: 'question-suivante' }));
      });
      return b;
    });
    const motZone = el('div', { className: 'carte centre' }, el('p', { className: 'arabe coran flash-mot', lang: 'ar', dir: 'rtl', textContent: q.mot.texte }));
    zone.replaceChildren(el('p', { className: 'message-doux', textContent: `Question ${i + 1} sur ${qs.length}` }),
      el('p', { className: 'prog-consigne', textContent: titre }), motZone,
      el('div', { className: q.type === 'regle' ? 'prog-grille' : 'prog-liste-choix' }, ...boutons), retour);
  };
  une();
}

// ---------- Fin ----------
async function etapeFin(conteneur, lecon) {
  const avant = getSeance();
  if (!avant.fini) {
    finirSeanceCours();
    finirSeance(); // la sourate suivante sera proposée à la prochaine séance
  }
  const etat = getEtat();
  const dernier = etat.resultats.at(-1);
  conteneur.append(el('div', { className: 'fin-seance' },
    el('div', { className: 'bravo' }, icone('ok', 48), el('p', { textContent: `Jour ${avant.n} fini, bravo !` })),
    el('div', { className: 'coach' },
      el('p', { textContent: dernier ? `Aujourd’hui : ${lecon.titre.toLowerCase()}, ${dernier.score} sur ${dernier.total}.` : `Aujourd’hui : ${lecon.titre.toLowerCase()}.` }),
      el('p', { textContent: 'Tu peux t’arrêter là, ou continuer tout de suite.' }))),
  new Date().getDay() === 0 ? lienBouton('Mon bilan de la semaine', '#/programme/bilan') : '',
  lienBouton('Ce que je sais faire', '#/programme/je-sais'),
  lienBouton('Retour à l’accueil', '#/accueil'),
  grosBouton(`Commencer le jour ${avant.n + 1}`, () => { commencerJourSuivant(); location.hash = '#/programme'; }, { id: 'jour-suivant' }));
}

// ---------- Bilan du dimanche + « Ce que je sais faire » ----------
function afficherBilan(conteneur) {
  const b = bilanSemaine(getEtat(), new Date().toLocaleDateString('sv'));
  conteneur.append(el('div', { className: 'carte prog-lecon' },
    el('h2', { textContent: 'Cette semaine' }),
    el('p', { textContent: `${b.jours} jour${b.jours > 1 ? 's' : ''} de séance sur 7.` }),
    el('p', { textContent: b.reussiesSemaine.length ? `Règles réussies : ${b.reussiesSemaine.map((id) => leconDuCours(id).titre).join(', ')}.` : 'Aucune nouvelle règle réussie cette semaine.' }),
    b.faibles.length ? el('p', { textContent: `À retravailler : ${b.faibles.map((id) => leconDuCours(id).titre).join(', ')}.` }) : null),
  el('div', { className: 'carte coach' }, el('p', {}, el('b', { textContent: 'Objectif de la semaine : ' }), b.objectif)));
}
function afficherJeSais(conteneur) {
  const liste = ceQueJeSais(getEtat());
  const sues = liste.filter((x) => x.su).length;
  conteneur.append(message(`${sues} sur ${liste.length} étapes du cours réussies.`),
    el('div', { className: 'prog-etapes' }, ...liste.map((x) => el('a', { className: `prog-etape${x.su ? ' fait' : ''}`, href: `#/programme/lecon/${x.id}` },
      el('span', { className: 'prog-coche' }, x.su ? icone('ok', 22) : null),
      el('span', { className: 'prog-texte' }, el('b', { textContent: x.titre }), el('small', { textContent: x.acquise ? 'Acquis (révisé 3 fois)' : x.su ? 'Réussi' : 'Pas encore' }))))));
}
async function afficherRegle(conteneur, lecon) {
  if (lecon.id === REGARDER) { conteneur.append(carteRegle(lecon), el('ul', { className: 'prog-conseils' }, ...lecon.conseils.map((c) => el('li', { textContent: c })))); return; }
  const mots = await motsJuzAmma();
  conteneur.append(carteRegle(lecon, { facile: true }),
    el('div', { className: 'prog-exemples' }, ...exemples(lecon, mots).map((m) => el('a', { className: 'prog-exemple', href: `#/coran/${m.cle.replace(':', '/')}/${m.position}` },
      motColore(m.texte, reperer(lecon, m.texte)), el('small', { textContent: m.cle })))));
}

// ---------- Rappels de la Sunna ----------
function carteRappel(r, important = false) {
  return el('div', { className: `carte prog-rappel${important ? ' important' : ''}`, 'data-rappel': r.id },
    el('b', { textContent: r.titre }),
    el('p', { textContent: r.texte }),
    el('p', { className: 'credit', textContent: `Source : ${r.source}` }),
    r.adresse ? el('a', { className: 'bouton-secondaire', href: r.adresse, textContent: 'Ouvrir dans le Coran' }) : null);
}
function afficherSunna(conteneur) {
  const groupesR = [['vendredi', 'Le vendredi'], ['matin-soir', 'Matin et soir'], ['jour', 'Après les prières'], ['soir', 'Le soir, avant de dormir'], ['objectif', 'Objectifs']];
  conteneur.append(message('Seulement des hadiths authentiques (sahih ou hasan), avec leur référence.'));
  if (estVendredi()) conteneur.append(carteRappel(rappelsDuJour().find((r) => r.id === 'kahf'), true));
  for (const [quand, titre] of groupesR) {
    conteneur.append(el('h2', { className: 'prog-titre', textContent: titre }), ...RAPPELS.filter((r) => r.quand === quand).map((r) => carteRappel(r)));
  }
  conteneur.append(el('p', { className: 'credit centre', textContent: 'Pas mis ici car les hadiths sont faibles : Ya-Sin le vendredi ou la nuit, al-Waqi’a contre la pauvreté.' }));
}

// ---------- Arabe de tous les jours (phrases vérifiées par 2 IA) ----------
let lecons = null;
const chargerLecons = () => (lecons ??= fetch(new URL('../../data/arabe/lecons.json', import.meta.url)).then((r) => (r.ok ? r.json() : null)).catch(() => null));
// Une phrase : seulement si vérifiée par 2 IA et pas signalée (règle zéro erreur).
const idPhrase = (l, k) => `arabe:${l + 1}:${k + 1}`;
const phraseVisible = (d, l, k) => Boolean(false && d.verifie && d.lecons[l].phrases[k].ar && !estSignale('phrase', idPhrase(l, k)));
// Écoute : voix arabe de l'iPhone (décision du 30/11, comme « Mes textes » ; jamais pour le Coran ni les adhkar).
function dire(texte, { lent = false, apres } = {}) {
  if (!('speechSynthesis' in window)) return false;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(texte);
  u.lang = 'ar-SA';
  u.rate = lent ? 0.7 : 0.9;
  if (apres) u.onend = apres;
  speechSynthesis.speak(u);
  return true;
}
window.addEventListener('hashchange', () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); });
const melanger = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

async function afficherArabe(conteneur) {
  conteneur.append(message('Mis de côté : ces phrases étaient validées par 2 IA, ce n’est plus suffisant. Elles reviendront depuis un vrai manuel.'));
  return;
  const d = await chargerLecons(); // eslint-disable-line no-unreachable
  if (!d?.lecons?.length) { conteneur.append(message('Les leçons d’arabe ne sont pas encore là.')); return; }
  conteneur.append(message('Des phrases de tous les jours en arabe (fusha). Chaque phrase a été écrite par 2 IA, chacune de son côté : on garde seulement celles qui sont identiques.'),
    lienBouton('Mode conversation', '#/programme/arabe/conversation', { gros: true, sousTexte: 'Une question en arabe : choisis la bonne réponse' }),
    el('div', { className: 'prog-etapes' }, ...d.lecons.map((l, i) => el('a', { className: 'prog-etape', href: `#/programme/arabe/${i + 1}`, 'data-lecon': i + 1 },
      el('span', { className: 'prog-coche' }, String(i + 1)),
      el('span', { className: 'prog-texte' }, el('b', { textContent: l.titre }), el('small', { textContent: `${l.phrases.length} phrases` }))))));
}

async function afficherLeconArabe(conteneur, n) {
  const d = await chargerLecons();
  const l = d?.lecons?.[n - 1];
  if (!l) { location.replace('#/programme/arabe'); return; }
  changerTitre(`Leçon ${n}`);
  conteneur.append(el('div', { className: 'carte prog-lecon' }, el('h2', { textContent: l.titre }), el('p', { textContent: l.explication })),
    message('Écoute, puis répète à voix haute. « Répète après moi » : la phrase est dite lentement, puis c’est à toi.'));
  l.phrases.forEach((p, k) => {
    if (!phraseVisible(d, n - 1, k)) {
      conteneur.append(el('div', { className: 'carte prog-phrase' }, el('p', { textContent: p.fr }), el('p', { className: 'credit', textContent: 'Phrase arabe pas encore vérifiée (ou signalée).' })));
      return;
    }
    const aToi = el('p', { className: 'coach-retour bon', hidden: true, textContent: 'À toi ! Répète la phrase à voix haute.' });
    conteneur.append(el('div', { className: 'carte prog-phrase', 'data-phrase': idPhrase(n - 1, k) },
      el('p', { className: 'arabe', lang: 'ar', dir: 'rtl', textContent: p.ar }),
      el('p', { className: 'prog-fr', textContent: p.fr }),
      el('div', { className: 'prog-choix-ligne' },
        boutonSecondaire('Écouter', () => dire(p.ar), { icone: 'ecouter' }),
        boutonSecondaire('Répète après moi', () => { aToi.hidden = true; dire(p.ar, { lent: true, apres: () => { aToi.hidden = false; } }); }, { icone: 'repeter' })),
      aToi,
      el('p', { className: 'badge-verifie', textContent: '✓ Vérifié par 2 IA' }),
      boutonSignaler('phrase', idPhrase(n - 1, k))));
  });
}

// Mode conversation : une question en arabe (phrase vérifiée), choisir la bonne réponse (phrase vérifiée) parmi 3.
async function afficherConversation(conteneur) {
  const d = await chargerLecons();
  const paires = pairesConversation(d, (l, k) => phraseVisible(d, l, k));
  if (paires.length < 3) { conteneur.append(message('Pas encore assez de phrases vérifiées pour la conversation.')); return; }
  changerTitre('Conversation');
  const zone = el('div', { className: 'prog-exo' });
  conteneur.append(message('Lis la question en arabe. Quelle est la bonne réponse ?'), zone);
  const qs = melanger(paires).slice(0, 5);
  let i = 0; let score = 0;
  const une = () => {
    if (i >= qs.length) {
      zone.replaceChildren(el('p', { className: 'prog-score', textContent: `Score : ${score} / ${qs.length}` }),
        grosBouton('Encore', () => { zone.replaceChildren(); afficherConversation(conteneur.replaceChildren() ?? conteneur); }, { icone: 'repeter' }));
      return;
    }
    const q = qs[i];
    // Les mauvaises réponses viennent d'AUTRES leçons : jamais deux réponses possibles à la même question.
    const autres = melanger(paires.filter((x) => x.lecon !== q.lecon && x.reponse.ar !== q.reponse.ar)).slice(0, 2).map((x) => x.reponse);
    const choix = melanger([q.reponse, ...autres]);
    const retour = el('p', { className: 'coach-retour', hidden: true });
    const boutons = choix.map((c) => {
      const b = el('button', { type: 'button', className: 'prog-choix', 'data-bon': String(c === q.reponse) }, el('span', { className: 'arabe', lang: 'ar', dir: 'rtl', textContent: c.ar }));
      b.addEventListener('click', () => {
        const juste = c === q.reponse;
        if (juste) score++;
        boutons.forEach((x, k) => { x.disabled = true; if (choix[k] === q.reponse) x.classList.add('bon'); });
        if (!juste) b.classList.add('erreur');
        retour.hidden = false;
        retour.className = `coach-retour${juste ? ' bon' : ''}`;
        // Le sens français reste visible après la réponse (cahier).
        retour.textContent = `${juste ? 'Juste !' : 'Non.'} « ${q.question.fr} » → « ${q.reponse.fr} »`;
        zone.append(grosBouton(i < qs.length - 1 ? 'Question suivante' : 'Voir mon score', () => { i++; une(); }, { id: 'question-suivante' }));
      });
      return b;
    });
    zone.replaceChildren(el('p', { className: 'message-doux', textContent: `Question ${i + 1} sur ${qs.length}` }),
      el('div', { className: 'carte centre' }, el('p', { className: 'arabe flash-mot', lang: 'ar', dir: 'rtl', textContent: q.question.ar })),
      el('div', { className: 'prog-liste-choix' }, ...boutons), retour);
  };
  une();
}
