// Propriétaire : Claude Code. Règle du 30/11 : aucun texte anglais affiché (WebKit, taille iPhone).
// Les sons sont BLOQUÉS dans ce test (aucun bruit) : il ne lit que des textes.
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
// Mots anglais très courants qu'on ne trouve jamais dans un texte français.
const ANGLAIS = /\b(the|and|of|is|are|you|your|who|which|Lord|Say|indeed|those|they|we|our|will|not)\b/;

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
    localStorage.setItem('la:acces', e);
    localStorage.setItem('la:accueil.bienvenueVue', 'true');
  }, EMPREINTE);
  page = await contexte.newPage();
});
after(async () => { await navigateur?.close(); serveur?.close(); });

const texteVisible = () => page.evaluate(() => document.body.innerText);
const aller = async (hash, sel) => { await page.goto(adresse + hash); await page.waitForSelector(sel); };
const toucherMot = async (cle, position) => {
  await aller(`#/coran/${cle.split(':')[0]}`, `.verset[data-cle="${cle}"]`);
  await page.click(`.verset[data-cle="${cle}"] .mot[data-position="${position}"]`);
  await page.waitForFunction(() => { const s = document.querySelector('.feuille .sens'); return s && !s.textContent.startsWith('Chargement'); }, null, { timeout: 30_000 });
};

test('mot du Coran hors Juz Amma (2:2) : « Sens en cours de vérification », jamais l’anglais', async () => {
  await toucherMot('2:2', 1);
  const t = await page.textContent('.feuille');
  assert.match(t, /Sens en cours de vérification/);
  assert.ok(!ANGLAIS.test(t), t);
});

test('mot du Juz Amma (112:1) : sens français + mention', async () => {
  await toucherMot('112:1', 3);
  const t = await page.textContent('.feuille');
  assert.match(t, /traduit de l’anglais \(quran\.com\)/);
  assert.ok(!ANGLAIS.test(t.replace(/traduit de l’anglais \(quran\.com\)/, '')), t);
});

test('Lire, groupes (112) : sous les mots, que du français', async () => {
  await aller('#/lire/groupes/112', '#commencer-groupes');
  await page.click('[data-rythme="rapide"]');
  await page.click('#commencer-groupes');
  await page.waitForFunction(() => [...document.querySelectorAll('.sens-mot')].every((s) => s.textContent), null, { timeout: 30_000 });
  const sens = await page.$$eval('.sens-mot', (l) => l.map((s) => s.textContent).join(' | '));
  assert.ok(!ANGLAIS.test(sens), sens);
});

test('Mes mots : un ancien mot gardé en anglais affiche « en vérification »', async () => {
  await page.evaluate(() => localStorage.setItem('la:mots.liste', JSON.stringify([{ id: '2:2#1', cle: '2:2', sourate: 2, verset: 2, position: 1, sens: 'This', langue: 'en', source: 'quran.com (mot à mot, anglais)', ajoute: '2026-11-01', boite: 1, prochaine: '2026-11-01' }])));
  await aller('#/mots', '.ligne-mot-texte');
  const t = await texteVisible();
  assert.match(t, /Sens en cours de vérification/);
  assert.ok(!/This|anglais/.test(t), t);
});

// Remarque de Codex (X22, 30/11) : un verset signalé ne doit plus être proposé dans les exercices.
test('verset signalé (112:2) : absent de « Lire » (groupes) et du cours', async () => {
  await page.evaluate(() => localStorage.setItem('la:signalements', JSON.stringify([{ type: 'coran', id: '112:2', raison: '', date: '2026-11-30' }])));
  await page.goto(adresse + '#/lire/groupes/112');
  await page.waitForSelector('#commencer-groupes');
  assert.match(await page.textContent('#ecran'), /3 versets/);
  await page.goto(adresse + '#/lire/recitation/112');
  await page.waitForSelector('.texte-recitation .verset');
  assert.deepEqual(await page.$$eval('.texte-recitation .verset', (l) => l.map((v) => v.dataset.cle)), ['112:1', '112:3', '112:4']);
  await page.evaluate(() => localStorage.removeItem('la:signalements'));
});
