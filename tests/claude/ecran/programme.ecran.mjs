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

test('on vérifie (jour 1) : sens des mots désactivé → pas de question, l’élève valide lui-même → fin', async () => {
  await attendreHash('#/programme/verifier');
  await page.waitForSelector('#valider-moi-meme', { timeout: 30_000 });
  assert.equal(await page.$('.prog-choix'), null, 'aucune question de sens (sens désactivé le 21/12)');
  assert.deepEqual(await tropPetits(), [], 'vérifier : 44 px');
  await page.click('#valider-moi-meme');
  const e = await etat();
  assert.equal(e.resultats.length, 1);
  assert.ok(e.reussies.includes('regarder'));
  await attendreHash('#/programme/fin');
  await page.waitForSelector('.fin-seance');
  assert.match(await page.textContent('.fin-seance'), /Jour 1 fini/);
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
  await page.waitForFunction(() => /^#\/programme\//.test(location.hash));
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
  await page.goto(adresse + '#/apprendre');
  await page.waitForSelector('.ligne-plus');
  await page.waitForTimeout(300);
  const t = await page.textContent('#ecran') + await (async () => { await page.goto(adresse + '#/moi'); await page.waitForSelector('.ligne-plus'); return page.textContent('#ecran'); })();
  assert.ok(!/Arabe de tous les jours/.test(t), 'mis de côté le 21/12');
  for (const x of ['Lire', 'Rappels de la Sunna', 'Ce que je sais faire', 'Bilan de la semaine']) assert.match(t, new RegExp(x));
  await page.goto(adresse + '#/programme/je-sais');
  await page.waitForSelector('.prog-etape');
  assert.match(await page.textContent('#ecran'), /1 sur 22/);
  await page.goto(adresse + '#/programme/bilan');
  await page.waitForSelector('.coach');
  assert.match(await page.textContent('#ecran'), /Objectif de la semaine/);
});

test('arabe de tous les jours : mis de côté (21/12, « 2 IA d’accord » ne suffit plus)', async () => {
  for (const h of ['#/programme/arabe', '#/programme/arabe/1', '#/programme/arabe/conversation']) {
    await page.goto(adresse + h);
    await page.waitForSelector('.message-doux, .message', { timeout: 10_000 }).catch(() => {});
    assert.equal(await page.$$eval('.prog-phrase, .prog-choix, [data-lecon]', (l) => l.length), 0, h);
  }
});
