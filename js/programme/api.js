// Propriétaire : Claude Code. « Mon cours » + coach : l'état enregistré. SEUL fichier du cours importable par les autres modules.
// Un jour = une séance guidée de 20 min ; le jour suivant se débloque dès que la séance est finie, même le jour même (Zakou, 04/12).
import { lire, ecrire } from '../core/stockage.js';
import { emit } from '../core/bus.js';
import { getMotsAReviser } from '../mots/api.js';
import { nouvelleSeance } from '../seance/api.js';
import { planDuJour, messageCoach as messagePur, planifierRevision, noterRevision as noterRev, reussi } from './cours.js';

const CLE = 'programme.cours';
const aujourdhui = () => new Date().toLocaleDateString('sv'); // AAAA-MM-JJ, heure du téléphone

export const getEtat = () => ({ reussies: [], echecs: {}, resultats: [], dernierJour: null, revisions: {}, joursFinis: 0, ...lire(CLE, {}) });
const sauver = (e) => ecrire(CLE, e);

// La séance du jour : { date, n, plan, etape, fini, echecsJour }. Créée au 1er regard de la journée.
export function getSeance() {
  const e = getEtat();
  const d = aujourdhui();
  return e.seance?.date === d ? e.seance : creerSeance(e, d);
}
function creerSeance(e, d) {
  const seance = { date: d, n: e.joursFinis + 1, plan: planDuJour(e, d), etape: 0, fini: false, echecsJour: 0 };
  sauver({ ...e, seance });
  return seance;
}
// Séance finie : commencer le jour suivant sans attendre demain.
export function commencerJourSuivant() {
  const e = getEtat();
  if (!e.seance?.fini) return;
  nouvelleSeance();
  creerSeance(e, aujourdhui());
}
export function majSeance(champs) {
  const e = getEtat();
  const seance = { ...getSeance(), ...champs };
  sauver({ ...getEtat(), seance });
  return seance;
}

// Les étapes de la séance (cahier : révision → je te montre → on fait ensemble → tu fais seul → on vérifie → fin).
// La liste est fixée au début de la journée (des mots ajoutés pendant la séance ne la changent pas).
export function etapesSeance(seance = getSeance()) {
  if (seance.etapes) return seance.etapes;
  const revision = seance.plan.revisions.length > 0 || getMotsAReviser().length > 0;
  const etapes = [...(revision ? ['revision'] : []), 'montrer', 'ensemble', 'seul', 'verifier', 'fin'];
  majSeance({ etapes });
  return etapes;
}

// « On vérifie » terminé : résultat gardé pour le coach.
export function noterVerification(lecon, score, total) {
  const e = getEtat();
  const ok = reussi(score, total);
  const resultats = [...e.resultats, { date: aujourdhui(), lecon, score, total }].slice(-200);
  const echecs = { ...e.echecs, [lecon]: ok ? Math.max(0, (e.echecs[lecon] ?? 0) - 1) : (e.echecs[lecon] ?? 0) + 1 };
  const dejaSue = e.reussies.includes(lecon);
  const reussies = ok && !dejaSue ? [...e.reussies, lecon] : e.reussies;
  const revisions = ok && !dejaSue ? planifierRevision(e.revisions, lecon, aujourdhui()) : e.revisions;
  const seance = { ...e.seance, echecsJour: ok ? e.seance?.echecsJour ?? 0 : (e.seance?.echecsJour ?? 0) + 1 };
  sauver({ ...e, resultats, echecs, reussies, revisions, seance });
  return ok;
}
export function noterRevisionRegle(id, ok) {
  const e = getEtat();
  sauver({ ...e, revisions: noterRev(e.revisions, id, ok, aujourdhui()), echecs: ok ? e.echecs : { ...e.echecs, [id]: (e.echecs[id] ?? 0) + 1 } });
}

export function finirSeanceCours() {
  const e = getEtat();
  if (e.seance?.fini) return e.seance;
  const seance = { ...getSeance(), fini: true };
  sauver({ ...getEtat(), seance, joursFinis: e.joursFinis + 1, dernierJour: aujourdhui() });
  emit('seance:finie', { cours: true });
  return seance;
}

// Message du coach pour l'accueil (1 à 4 phrases courtes).
export function messageCoach() {
  const s = getSeance();
  const lignes = messagePur(getEtat(), s.plan, { fini: s.fini, aReviser: getMotsAReviser().length });
  if (new Date().getDay() === 0) lignes.push('C’est dimanche : ton bilan de la semaine est dans « Plus ».');
  return lignes;
}

// Pour l'accueil : { n, fini, commence }.
export function getJour() {
  const s = getSeance();
  return { n: s.n, fini: s.fini, commence: s.etape > 0, plan: s.plan };
}
