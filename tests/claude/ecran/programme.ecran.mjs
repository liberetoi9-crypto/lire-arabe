// Propriétaire : Claude Code. « Mon cours » dans WebKit (moteur de Safari), taille iPhone : une séance guidée complète.
// Les sons sont BLOQUÉS (aucun bruit, demande de Zakou du 30/11) : on teste l'enchaînement, pas l'audio.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { webkit, devices } from 'playwright';
import { EMPREINTE } from '../../../js/core/acces.js';

const racine = new URL('../../../', import.meta.url);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
let serveur; let navigateur; let page; let adresse;

before(async () => {
  serveur = createServer(async (req, res) => {
    try {
      const chemin = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html';
      res.writeHead(200, { 'content-type': TYPES[extname(chemin)] ?? 'application/octet-stream' });
      res.end(await readFile(new URL(chemin, racine)));
    } catch { res.writeHead(404); res.end(); }
  }).listen(0);
  adresse = `http://localhost:${serveur.address().port}/`;
  navigateur = await webkit.launch();
  const contexte = await navigateur.newContext({ ...devices['iPhone 13'] });
  await contexte.route(/\.(mp3|ogg|wav|m4a)(\?|$)/, (r) => r.abort());
  await contexte.addInitScript((e) => {
    if (!localStorage.getItem('la:acces')) localStorage.setItem('la:acces', e);
    if (!localStorage.getItem('la:accueil.bienvenueVue')) localStorage.setItem('la:accueil.bienvenueVue', 'true');
  }, EMPREINTE);
  page = await contexte.newPage();
  await page.goto(adresse + '#/accueil');
  await page.waitForSelector('.accueil');
});
after(async () => { await navigateur?.close(); serveur?.close(); });

const tropPetits = () => page.$$eval('button, a, select', (els) => els
  .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
  .map((e) => [e.textContent.trim().slice(0, 30), Math.round(e.getBoundingClientRect().height)])
  .filter(([, h]) => h < 44));
const hash = () => page.evaluate(() => location.hash);
const attendreHash = (h) => page.waitForFunction((x) => location.hash === x, h);
const etat = () => page.evaluate(() => JSON.parse(localStorage.getItem('la:programme.cours') ?? '{}'));
async function repondreJuste() {
  while (await page.$('.prog-choix[data-bon="true"]:not([disabled])')) {
    await page.click('.prog-choix[data-bon="true"]:not([disabled])');
    await page.click('#question-suivante');
  }
}

test('accueil : message du coach (bienvenue) + « Commencer ma séance du jour » (jour 1)', async () => {
  assert.match(await page.textContent('.coach'), /Bienvenue.*bien regarder/s);
  assert.match(await page.textContent('#commencer'), /Commencer ma séance du jour/);
  assert.match(await page.textContent('#commencer'), /Jour 1/);
  assert.deepEqual(await tropPetits(), []);
});

test('jour 1 « bien regarder » : démonstration + conseils, puis Suivant (sans menu, étapes)', async () => {
  await page.click('#commencer');
  await attendreHash('#/programme/montrer');
  await page.waitForSelector('.demo-regarder .prog-mot');
  assert.equal(await page.isVisible('nav.menu'), false, 'pas de menu pendant la séance');
  assert.match(await page.textContent('.etapes-texte'), /Étape 1 sur 4 · Je te montre/);
  assert.match(await page.textContent('.coach-pourquoi'), /Pourquoi/);
  await page.waitForSelector('.demo-regarder .lettre-allumee', { timeout: 5000 });
  assert.match(await page.textContent('.demo-etiquette'), /Lettre par lettre/);
  assert.equal(await page.$$eval('.prog-conseils li', (l) => l.length), 4);
  // Le texte de la démonstration = le texte officiel (joints invisibles mis à part).
  const s = JSON.parse(await readFile(new URL('data/coran/sourates/112.json', racine), 'utf8'));
  const affiche = await page.$$eval('.demo-regarder .prog-mot', (l) => l.map((e) => e.textContent.replace(/‍/g, '')).join(' '));
  assert.equal(affiche, s.versets[0].texte);
  // On ne peut pas sauter une étape en avant.
  await page.evaluate(() => { location.hash = '#/programme/verifier'; });
  await attendreHash('#/programme/montrer');
  await page.waitForSelector('#suivant-cours');
  assert.deepEqual(await tropPetits(), [], 'montrer : 44 px');
  await page.click('#suivant-cours');
});

test('on fait ensemble (Suis la récitation), puis tu fais seul (chrono)', async () => {
  await attendreHash('#/programme/ensemble');
  await page.waitForSelector('.texte-recitation .mot');
  assert.match(await page.textContent('.etapes-texte'), /Étape 2 sur 4 · On fait ensemble/);
  await page.click('#suivant-cours');
  await attendreHash('#/programme/seul');
  await page.waitForSelector('[data-etape="chrono"]');
  assert.equal(await page.isVisible('#suivant-cours'), false, 'Suivant caché avant la lecture');
  await page.click('[data-etape="chrono"]');
  await page.waitForTimeout(1200);
  await page.click('[data-etape="chrono"]');
  await page.waitForSelector('#suivant-cours:not([hidden])');
  await page.click('#suivant-cours');
});

test('on vérifie : questions de compréhension, sens français visible après la réponse, réussi → fin', async () => {
  await attendreHash('#/programme/verifier');
  await page.waitForSelector('.prog-choix', { timeout: 30_000 });
  assert.match(await page.textContent('.prog-consigne'), /Que veut dire ce mot/);
  // Une mauvaise réponse montre quand même le bon sens.
  await page.click('.prog-choix[data-bon="false"]');
  assert.match(await page.textContent('.coach-retour'), /Non\. Ce mot veut dire « /);
  await page.click('#question-suivante');
  await repondreJuste();
  await page.waitForSelector('.prog-score');
  assert.deepEqual(await tropPetits(), [], 'vérifier : 44 px');
  const e = await etat();
  assert.equal(e.resultats.length, 1);
  assert.ok(e.resultats[0].score >= e.resultats[0].total - 1);
  assert.ok(e.reussies.includes('regarder'));
  await page.click('#suivant-cours');
  await attendreHash('#/programme/fin');
  await page.waitForSelector('.fin-seance');
  assert.match(await page.textContent('.fin-seance'), /Jour 1 fini/);
  assert.ok((await page.evaluate(() => JSON.parse(localStorage.getItem('la:mots.liste') ?? '[]'))).length >= 1, 'mots vus ajoutés à Mes mots');
});

test('accueil après la séance : « Séance finie » ; le lendemain = jour 2 (la fatha) avec révision des mots', async () => {
  await page.goto(adresse + '#/accueil');
  await page.waitForSelector('.accueil');
  assert.match(await page.textContent('.accueil'), /Jour 1 fini/);
  await page.evaluate(() => {
    const e = JSON.parse(localStorage.getItem('la:programme.cours'));
    e.seance.date = '2000-01-01'; e.dernierJour = new Date(Date.now() - 86_400_000).toLocaleDateString('sv');
    localStorage.setItem('la:programme.cours', JSON.stringify(e));
  });
  await page.goto(adresse + '#/accueil');
  await page.waitForSelector('#commencer');
  assert.match(await page.textContent('#commencer'), /Jour 2/);
  assert.match(await page.textContent('.coach'), /la fatha/);
  await page.click('#commencer');
  await attendreHash('#/programme/revision');
  await page.waitForSelector('#voir-sens');
  await page.click('#voir-sens');
  assert.ok(!/[a-z]{3,} (the|of|and) /i.test(await page.textContent('.carte .sens')));
});

test('raté 2 fois → le coach explique autrement, avec des exemples plus faciles', async () => {
  await page.evaluate(() => {
    const e = JSON.parse(localStorage.getItem('la:programme.cours'));
    e.seance.etape = 4; // révision, montrer, ensemble, seul faits
    localStorage.setItem('la:programme.cours', JSON.stringify(e));
  });
  await page.goto(adresse + '#/programme/verifier');
  for (let fois = 1; fois <= 2; fois++) {
    if (fois === 2) await page.click('#recommencer');
    await page.waitForSelector('.prog-choix', { timeout: 30_000 });
    while (await page.$('.prog-choix[data-bon="false"]:not([disabled])')) {
      await page.click('.prog-choix[data-bon="false"]:not([disabled])');
      await page.click('#question-suivante');
    }
    await page.waitForSelector('#recommencer');
  }
  assert.match(await page.textContent('.prog-exo'), /Je t’explique autrement/);
  assert.ok(await page.$('.prog-facile'), '2e explication');
  assert.equal((await etat()).echecs.fatha, 2);
});

test('Plus : Lire, Arabe de tous les jours (vérifié par 2 IA), Rappels, Ce que je sais faire, Bilan', async () => {
  await page.goto(adresse + '#/plus');
  await page.waitForSelector('.ligne-plus');
  const t = await page.textContent('#ecran');
  for (const x of ['Lire', 'Arabe de tous les jours', 'Rappels de la Sunna', 'Ce que je sais faire', 'Bilan de la semaine']) assert.match(t, new RegExp(x));
  await page.goto(adresse + '#/programme/je-sais');
  await page.waitForSelector('.prog-etape');
  assert.match(await page.textContent('#ecran'), /1 sur 22/);
  await page.goto(adresse + '#/programme/arabe');
  await page.waitForSelector('[data-lecon]');
  const d = JSON.parse(await readFile(new URL('data/arabe/lecons.json', racine), 'utf8'));
  assert.equal(await page.$$eval('[data-lecon]', (l) => l.length), d.lecons.length);
  assert.match(await page.textContent('#ecran'), /Mode conversation/);
  await page.goto(adresse + '#/programme/bilan');
  await page.waitForSelector('.coach');
  assert.match(await page.textContent('#ecran'), /Objectif de la semaine/);
});

test('arabe de tous les jours : leçon (phrase telle quelle, badge, Signaler cache la phrase) + conversation', async () => {
  const d = JSON.parse(await readFile(new URL('data/arabe/lecons.json', racine), 'utf8'));
  await page.goto(adresse + '#/programme/arabe/1');
  await page.waitForSelector('.prog-phrase .arabe');
  assert.deepEqual(await page.$$eval('.prog-phrase .arabe', (l) => l.map((x) => x.textContent)), d.lecons[0].phrases.map((p) => p.ar));
  assert.equal(await page.$$eval('.prog-phrase .badge-verifie', (l) => l.length), d.lecons[0].phrases.length);
  assert.deepEqual(await tropPetits(), [], 'leçon arabe : 44 px');
  await page.click('.prog-phrase[data-phrase="arabe:1:1"] button:has-text("Signaler une erreur")');
  await page.reload();
  await page.waitForSelector('.prog-phrase');
  assert.equal(await page.$$eval('.prog-phrase .arabe', (l) => l.length), d.lecons[0].phrases.length - 1, 'phrase signalée cachée');
  await page.evaluate(() => localStorage.removeItem('la:signalements'));
  await page.goto(adresse + '#/programme/arabe/conversation');
  await page.waitForSelector('.prog-choix');
  assert.equal(await page.$$eval('.prog-choix', (l) => l.length), 3);
  await page.click('.prog-choix[data-bon="true"]');
  assert.match(await page.textContent('.coach-retour'), /Juste ! « .+\? » → « .+ »/);
});
