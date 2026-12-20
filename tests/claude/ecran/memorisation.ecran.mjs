// Propriétaire : Claude Code. Apprendre par cœur (20/12) : bien lire, puis 10 + 10 + 5.
// Les sons sont BLOQUÉS : on note seulement quels fichiers l'appli veut jouer.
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
      const contenu = await readFile(new URL(chemin, racine));
      res.writeHead(200, { 'content-type': TYPES[extname(chemin)] ?? 'application/octet-stream' });
      res.end(contenu);
    } catch { res.writeHead(404); res.end(); }
  }).listen(0);
  adresse = `http://localhost:${serveur.address().port}/`;
  navigateur = await webkit.launch();
  const contexte = await navigateur.newContext({ ...devices['iPhone 13'] });
  await contexte.route(/\.(mp3|ogg|wav|m4a)(\?|$)/, (r) => r.abort());
  await contexte.addInitScript((e) => {
    localStorage.setItem('la:acces', e);
    localStorage.setItem('la:accueil.bienvenueVue', 'true');
    window.joues = [];
    // Faux lecteur : le son « finit » tout de suite, pour voir si un autre verset part derrière.
    HTMLMediaElement.prototype.play = function () { window.joues.push(this.src.split('/').at(-1)); setTimeout(() => this.dispatchEvent(new Event('ended')), 50); return Promise.resolve(); };
  }, EMPREINTE);
  page = await contexte.newPage();
  await page.goto(adresse + '#/coran');
  await page.waitForSelector('.ligne-sourate');
});
after(async () => { await navigateur?.close(); serveur?.close(); });

const aller = async (hash, selecteur) => { await page.evaluate((h) => { location.hash = h; }, hash); await page.waitForSelector(selecteur); };
const joues = async () => { await page.waitForTimeout(500); return page.evaluate(() => window.joues.splice(0)); };
const defilement = () => page.evaluate(() => Math.round(window.scrollY));

test('apprendre par cœur : 4 étapes, texte caché pendant le « par cœur », versets notés appris', async () => {
  await aller('#/memorisation', '#memo-commencer');
  assert.match(await page.textContent('#ecran'), /Bien lire[\s\S]*10 fois[\s\S]*10 fois[\s\S]*5 fois/);
  await page.click('#memo-commencer');
  await page.waitForSelector('.memo-texte .verset');
  assert.equal(page.url().split('#')[1], '/memorisation/1/1/1', 'commence par la Fatiha, verset 1');
  await page.getByRole('button', { name: 'Écouter' }).click();
  assert.deepEqual(await joues(), ['001001.mp3'].filter((x) => x), 'récite le verset');
  await page.click('#memo-suivant'); // je lis sans bloquer
  const taper = async (fois) => { for (let i = 0; i < fois; i++) await page.click('#memo-suivant'); };
  assert.equal(await page.textContent('.memo-compteur'), '0 / 10');
  assert.equal(await page.$eval('.memo-texte', (e) => e.classList.contains('cache')), false);
  await taper(10);
  assert.equal(await page.$eval('.memo-texte', (e) => e.classList.contains('cache')), true, 'par cœur : texte caché');
  await page.getByRole('button', { name: 'Montrer le texte' }).click();
  assert.equal(await page.$eval('.memo-texte', (e) => e.classList.contains('cache')), false);
  await page.getByRole('button', { name: 'Cacher le texte' }).click();
  await taper(10);
  assert.equal(await page.$eval('.memo-texte', (e) => e.classList.contains('cache')), false, 'vérifier : texte visible');
  await taper(5);
  await page.waitForSelector('#memo-continuer');
  assert.deepEqual(await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('la:memo.appris')))), ['1:1']);
  await page.click('#memo-continuer');
  await page.waitForSelector('.memo-texte .verset');
  assert.equal(page.url().split('#')[1], '/memorisation/1/2/1');
  await aller('#/memorisation', '#memo-commencer');
  assert.match(await page.textContent('#ecran'), /appris 1 verset/);
});
