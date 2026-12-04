// Propriétaire : Claude Code. « Mon cours » + coach : logique pure (parcours, coach, révisions, questions, règles de lecture, rappels).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { LECONS, reperer, exemples, exercice, rappelsDuJour, RAPPELS, estVendredi } from '../../js/programme/logique.js';
import { ORDRE, REGARDER, leconDuCours, EXPLICATIONS_FACILES, planDuJour, messageCoach, planifierRevision, noterRevision, revisionsDues, questionsVerifier, reussi, bilanSemaine, ceQueJeSais } from '../../js/programme/cours.js';

const racine = new URL('../../', import.meta.url);
const source = async (n) => JSON.parse(await readFile(new URL(`data/coran/sourates/${String(n).padStart(3, '0')}.json`, racine), 'utf8'));
const SOURATES = [1, ...Array.from({ length: 37 }, (_, i) => 78 + i)];
const ARABE = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/u;
let mots;
const tousLesMots = async () => (mots ??= (await Promise.all(SOURATES.map(source)))
  .flatMap((s) => s.versets.flatMap((v) => v.mots.map((m) => ({ cle: v.cle, position: m.position, texte: m.texte })))));

test('parcours : jour 1 « bien regarder », puis les 12 leçons du cahier (et les autres règles), chacune avec une 2e explication', () => {
  assert.equal(ORDRE[0], REGARDER);
  for (const id of ['fatha', 'kasra', 'damma', 'sukun', 'shadda', 'tanwin', 'madd', 'ta-marbuta', 'al-lunaire', 'al-solaire', 'wasla', 'non-attachees', 'hamza', 'petit-alif']) assert.ok(ORDRE.includes(id), id);
  assert.equal(new Set(ORDRE).size, ORDRE.length);
  assert.deepEqual([...ORDRE].sort(), [REGARDER, ...LECONS.map((l) => l.id)].sort(), 'toutes les règles sont dans le parcours');
  for (const id of ORDRE) { assert.ok(leconDuCours(id)?.explication, id); assert.ok(EXPLICATIONS_FACILES[id], id); }
});

test('coach : plan du jour (nouvelle règle, reprise douce après un jour sauté, plus dur si trop facile)', () => {
  const vide = { reussies: [], echecs: {}, resultats: [], dernierJour: null, revisions: {} };
  assert.deepEqual(planDuJour(vide, '2026-12-01').lecon, REGARDER);
  const e = { ...vide, reussies: [REGARDER, 'fatha'], dernierJour: '2026-12-01', resultats: [{ date: '2026-12-01', lecon: 'fatha', score: 4, total: 4 }] };
  assert.deepEqual([planDuJour(e, '2026-12-02').type, planDuJour(e, '2026-12-02').lecon], ['nouveau', 'kasra']);
  const absent = planDuJour({ ...e, echecs: { fatha: 2 } }, '2026-12-05');
  assert.deepEqual([absent.type, absent.lecon, absent.absence], ['reprise', 'fatha', 4]);
  const facile = { ...e, resultats: [{ date: '2026-11-30', lecon: REGARDER, score: 4, total: 4 }, ...e.resultats] };
  assert.equal(planDuJour(facile, '2026-12-02').difficile, true);
  assert.equal(planDuJour(e, '2026-12-02').difficile, false);
});

test('coach : messages simples (bien fait / dur / aujourd’hui), honnêtes, sans IA', () => {
  const vide = { reussies: [], echecs: {}, resultats: [], revisions: {} };
  assert.match(messageCoach(vide, planDuJour(vide, '2026-12-01')).join(' '), /Bienvenue.*bien regarder/);
  const e = { reussies: [REGARDER, 'fatha'], echecs: { damma: 2 }, resultats: [{ date: '2026-12-01', lecon: 'fatha', score: 2, total: 4 }], dernierJour: '2026-12-01', revisions: {} };
  const m = messageCoach(e, planDuJour(e, '2026-12-02'), { aReviser: 3 }).join(' ');
  assert.match(m, /pas encore ça/);
  assert.match(m, /Ce qui était dur : la damma/);
  assert.match(m, /3 mots à réviser/);
  assert.match(messageCoach(e, planDuJour(e, '2026-12-06')).join(' '), /Ça fait 5 jours.*doucement/);
  assert.deepEqual(messageCoach(e, planDuJour(e, '2026-12-02'), { fini: true }), ['Séance finie, bravo !', 'Tu peux t’arrêter là, ou continuer avec le jour suivant.']);
});

test('révisions des règles : le lendemain, 3 jours après, 1 semaine après ; ratée → demain', () => {
  let r = planifierRevision({}, 'fatha', '2026-12-01');
  assert.equal(r.fatha.prochaine, '2026-12-02');
  assert.deepEqual(revisionsDues(r, '2026-12-02'), ['fatha']);
  r = noterRevision(r, 'fatha', true, '2026-12-02'); assert.equal(r.fatha.prochaine, '2026-12-04'); // J+3
  r = noterRevision(r, 'fatha', true, '2026-12-04'); assert.equal(r.fatha.prochaine, '2026-12-08'); // J+7
  r = noterRevision(r, 'fatha', true, '2026-12-08'); assert.equal(r.fatha.prochaine, null); // acquise
  assert.deepEqual(revisionsDues(r, '2027-01-01'), []);
  const rate = noterRevision(planifierRevision({}, 'kasra', '2026-12-01'), 'kasra', false, '2026-12-02');
  assert.deepEqual(rate.kasra, { etape: 0, prochaine: '2026-12-03' });
});

test('« On vérifie » : 3 à 5 questions, réponses justes, mots du texte officiel ; réussi = 75 %', async () => {
  const m = await tousLesMots();
  const lecon = leconDuCours('shadda');
  const avecSens = m.slice(0, 40).map((x, i) => ({ ...x, sens: `sens ${i}` }));
  for (const difficile of [false, true]) {
    const qs = questionsVerifier(lecon, { motsCoran: m, motsAvecSens: avecSens, reperer, difficile });
    assert.ok(qs.length >= 3 && qs.length <= 5, String(qs.length));
    for (const q of qs) {
      assert.ok(m.some((y) => y.texte === q.mot.texte), 'mot recopié tel quel');
      if (q.type === 'regle') assert.equal(reperer(lecon, q.mot.texte).length > 0, q.reponse);
      else { assert.equal(q.choix.length, 3); assert.ok(q.choix.includes(q.reponse)); assert.equal(new Set(q.choix).size, 3); }
    }
  }
  const regarder = questionsVerifier(leconDuCours(REGARDER), { motsCoran: m, motsAvecSens: avecSens, reperer });
  assert.ok(regarder.length >= 3 && regarder.every((q) => q.type === 'sens'), 'jour 1 : questions de compréhension');
  assert.deepEqual([reussi(3, 4), reussi(2, 4), reussi(0, 0)], [true, false, false]);
});

test('bilan du dimanche et « Ce que je sais faire »', () => {
  const e = { reussies: [REGARDER, 'fatha'], echecs: { kasra: 1 }, resultats: [{ date: '2026-11-29', lecon: 'fatha', score: 4, total: 4 }, { date: '2026-11-30', lecon: 'kasra', score: 1, total: 4 }], revisions: { fatha: { etape: 3, prochaine: null } } };
  const b = bilanSemaine(e, '2026-11-30');
  assert.deepEqual([b.jours, b.reussiesSemaine, b.faibles], [2, ['fatha'], ['kasra']]);
  assert.match(b.objectif, /séances/);
  const s = ceQueJeSais(e);
  assert.equal(s.length, ORDRE.length);
  assert.deepEqual(s.filter((x) => x.su).map((x) => x.id), [REGARDER, 'fatha']);
  assert.equal(s.find((x) => x.id === 'fatha').acquise, true);
});

test('chaque règle a au moins 6 vrais exemples dans le Coran et un exercice 4 avec / 4 sans', async () => {
  const m = await tousLesMots();
  for (const l of LECONS) {
    const ex = exemples(l, m);
    assert.equal(ex.length, 6, l.id);
    for (const x of ex) assert.ok(m.some((y) => y.cle === x.cle && y.position === x.position && y.texte === x.texte), 'mot recopié tel quel');
    const exo = exercice(l, m);
    assert.equal(exo.filter((x) => x.bon).length, 4, l.id);
    assert.equal(exo.filter((x) => !x.bon).length, 4, l.id);
    for (const x of exo) assert.equal(reperer(l, x.texte).length > 0, x.bon, `${l.id} : ${x.cle}`);
  }
});

test('règles : contrôles sur des mots connus', async () => {
  const m = await tousLesMots();
  const mot = (cle, p) => m.find((x) => x.cle === cle && x.position === p).texte;
  const regle = (id) => LECONS.find((l) => l.id === id);
  assert.ok(reperer(regle('al-solaire'), mot('112:1', 3)).length, 'Allah (112:1) : L muet');
  assert.ok(reperer(regle('al-lunaire'), mot('78:2', 3)).length, '78:2 « al-’azim » : L dit');
  assert.ok(!reperer(regle('al-lunaire'), mot('112:1', 3)).length);
  assert.ok(reperer(regle('shadda'), mot('78:1', 1)).length, '78:1 « ’amma »');
  assert.ok(reperer(regle('qalqala'), mot('112:3', 2)).length, '112:3 « yalid »');
  assert.ok(reperer(regle('ghunna'), mot('78:1', 1)).length, '« ’amma » : mim avec shadda');
});

test('aucun texte arabe écrit à la main dans le programme (code, leçons d’arabe, rappels)', async () => {
  for (const f of ['js/programme/logique.js', 'js/programme/cours.js', 'js/programme/api.js', 'js/programme/index.js']) {
    const t = await readFile(new URL(f, racine), 'utf8');
    assert.ok(!ARABE.test(t), f);
  }
  for (const r of RAPPELS) assert.ok(!ARABE.test(JSON.stringify(r)));
});

test('rappels de la Sunna : al-Kahf seulement le vendredi (dès le jeudi soir), chacun avec sa source', () => {
  for (const r of RAPPELS) { assert.ok(r.source && r.titre && r.texte, r.id); if (r.adresse) assert.match(r.adresse, /^#\/coran\/\d+(\/\d+)?$/); }
  const kahf = (d) => rappelsDuJour(d).some((r) => r.id === 'kahf');
  assert.ok(kahf(new Date(2026, 10, 13, 10)), 'vendredi 13/11/2026');
  assert.ok(kahf(new Date(2026, 10, 12, 19)), 'jeudi soir');
  assert.ok(!kahf(new Date(2026, 10, 12, 10)), 'jeudi matin');
  assert.ok(!kahf(new Date(2026, 10, 14, 10)), 'samedi');
  assert.ok(estVendredi(new Date(2026, 10, 13, 10)));
  assert.equal(rappelsDuJour(new Date(2026, 10, 13, 10))[0].quand, 'vendredi', 'le vendredi en premier');
});

test('leçons d’arabe : français seulement tant que ce n’est pas vérifié par 2 IA', async () => {
  const d = JSON.parse(await readFile(new URL('data/arabe/lecons.json', racine), 'utf8'));
  assert.ok(d.lecons.length >= 12);
  if (!d.verifie) for (const l of d.lecons) for (const p of l.phrases) assert.equal(p.ar, undefined);
});

test('conversation : question (« ? ») + réponse suivante de la même leçon ; phrases non vérifiées écartées', async () => {
  const { pairesConversation } = await import('../../js/programme/conversation.js');
  const d = JSON.parse(await readFile(new URL('data/arabe/lecons.json', racine), 'utf8'));
  const p = pairesConversation(d);
  assert.ok(p.length >= 6);
  for (const x of p) { assert.ok(x.question.fr.trim().endsWith('?')); assert.ok(!x.reponse.fr.trim().endsWith('?')); }
  assert.equal(pairesConversation(d, (l) => l !== 1).filter((x) => x.lecon === 2).length, 0, 'leçon cachée = aucune paire');
});

test('zéro erreur : chaque règle de Mon cours a une source (SOURCES-TAJWID.md)', async () => {
  const { ORDRE, REGARDER, SOURCES_REGLES } = await import('../../js/programme/cours.js');
  const sans = ORDRE.filter((id) => id !== REGARDER && !SOURCES_REGLES[id]);
  assert.deepEqual(sans, []);
});

test('texte du mushaf de Médine : sukun et lettre muette ont chacun leur signe, celui que la police sait dessiner', async () => {
  const { readFile } = await import('node:fs/promises');
  const { getLeconParId, reperer } = await import('../../js/programme/logique.js');
  const s = JSON.parse(await readFile(new URL('../../data/coran/sourates/018.json', import.meta.url), 'utf8'));
  const tout = s.versets.map((v) => v.texte).join('');
  assert.ok(!tout.includes(String.fromCodePoint(0x6df)), 'plus de signe dessiné en point noir');
  const mot = (verset, position) => s.versets[verset - 1].mots.find((m) => m.position === position).texte;
  const oui = (id, m) => reperer(getLeconParId(id), m).length > 0;
  const kanou = mot(101, 8); // « kanou » : alif muet, aucun sukun
  assert.ok(oui('muette', kanou) && !oui('sukun', kanou));
  const kanat = mot(101, 2); // « kanat » : sukun, rien de muet
  assert.ok(oui('sukun', kanat) && !oui('muette', kanat));
});
