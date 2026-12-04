// Propriétaire : Claude Code. Demandes de Zakou du 04/12 : écouter un seul verset, garder sa place, enchaîner les jours.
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

test('toucher un verset (numéro, vide à côté, ou bouton du mot) : CE verset seul est récité', async () => {
  await aller('#/coran/112', '.verset[data-cle="112:2"]');
  await page.click('.bloc-verset[data-cle="112:2"] .num-verset');
  assert.deepEqual(await joues(), ['112002.mp3']);
  await page.evaluate(() => document.querySelector('.bloc-verset[data-cle="112:3"] .verset').click());
  assert.deepEqual(await joues(), ['112003.mp3']);
  await page.click('.bloc-verset[data-cle="112:1"] .mot');
  assert.deepEqual(await joues(), [], 'un mot montre son sens, sans son');
  await page.getByRole('button', { name: 'Écouter ce verset' }).click();
  assert.deepEqual(await joues(), ['112001.mp3']);
  assert.equal(await page.$('.feuille'), null);
});

test('numéro de verset en français et en arabe', async () => {
  assert.deepEqual(await page.$$eval('.bloc-verset[data-cle="112:2"] .num-verset span', (l) => l.map((x) => x.textContent)), ['2', (2).toLocaleString('ar-EG')]);
});

test('retour sur la bonne liste, à la même place (flèche et retour du téléphone)', async () => {
  for (const [liste, retour] of [['#/coran', 'fleche'], ['#/coran/toutes', 'fleche'], ['#/coran/toutes', 'telephone']]) {
    await aller(liste, '.ligne-sourate');
    await page.waitForTimeout(200);
    await page.evaluate(() => window.scrollTo(0, 900));
    const avant = await defilement();
    assert.ok(avant > 500);
    await page.evaluate(() => [...document.querySelectorAll('.ligne-sourate')].find((l) => l.getBoundingClientRect().top > 200).click());
    await page.waitForSelector('.verset');
    assert.equal(await defilement(), 0, 'la sourate s’ouvre en haut');
    if (retour === 'fleche') await page.click('#bouton-retour'); else await page.goBack();
    await page.waitForSelector('.ligne-sourate');
    await page.waitForTimeout(200);
    assert.equal(await page.evaluate(() => location.hash), liste);
    assert.ok(Math.abs(await defilement() - avant) <= 30, `${liste} ${retour} : ${await defilement()} au lieu de ${avant}`);
  }
});

test('Al-Kahf : on quitte, on ferme l’appli, on revient au verset où on lisait', async () => {
  await aller('#/coran/18', '.verset[data-cle="18:45"]');
  await page.evaluate(() => document.querySelector('.bloc-verset[data-cle="18:45"]').scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(700);
  await aller('#/accueil', '.accueil');
  await page.reload();
  await aller('#/coran', '.ligne-sourate');
  assert.match(await page.textContent('#ecran .gros-bouton'), /verset 45/);
  for (let fois = 0; fois < 2; fois++) { // rouvrir sans lire ne perd pas la place
    await aller('#/coran', '.ligne-sourate');
    await aller('#/coran/18', '#revenir-verset');
    await page.waitForTimeout(600);
  }
  assert.equal(await page.textContent('#revenir-verset'), 'Revenir au verset 45');
  await page.click('#revenir-verset');
  await page.waitForTimeout(700);
  const r = await page.$eval('.bloc-verset[data-cle="18:45"]', (b) => { const x = b.getBoundingClientRect(); return [x.top, x.bottom, innerHeight]; });
  assert.ok(r[0] < r[2] / 2 && r[1] > r[2] / 2, 'verset 45 au milieu de l’écran');
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('la:coran.positions'))[18]), 45);
});

test('séance finie : on peut commencer le jour suivant tout de suite, avec la sourate suivante', async () => {
  await page.evaluate(() => {
    const date = new Date().toLocaleDateString('sv');
    const plan = { type: 'nouveau', lecon: 'regarder', revisions: [] };
    localStorage.setItem('la:programme.cours', JSON.stringify({ reussies: ['regarder'], joursFinis: 1, dernierJour: date, seance: { date, n: 1, plan, etape: 4, fini: true } }));
    localStorage.setItem('la:seance.jour', JSON.stringify({ date, sourate: 1, etape: 1, debut: 1, fin: 2, demain: 'suivante' }));
    localStorage.setItem('la:seance.dernierJour', JSON.stringify(date));
    localStorage.setItem('la:seance.position', '1');
  });
  await aller('#/accueil', '#jour-suivant');
  assert.match(await page.textContent('#jour-suivant'), /Commencer le jour 2/);
  await page.click('#jour-suivant');
  await page.waitForSelector('#suivant-cours');
  const e = await page.evaluate(() => JSON.parse(localStorage.getItem('la:programme.cours')));
  assert.deepEqual([e.seance.n, e.seance.plan.lecon, e.seance.fini], [2, 'fatha', false]);
  // Fin du jour 2, le même jour : la sourate avance encore, et le jour 3 est proposé.
  await page.evaluate(() => {
    const c = JSON.parse(localStorage.getItem('la:programme.cours'));
    c.seance.etape = c.seance.etapes.indexOf('ensemble'); localStorage.setItem('la:programme.cours', JSON.stringify(c));
  });
  await aller('#/programme/ensemble', '.texte-recitation .mot');
  assert.notEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('la:seance.jour')).sourate), 1);
  await page.evaluate(() => {
    const c = JSON.parse(localStorage.getItem('la:programme.cours'));
    c.seance.etape = c.seance.etapes.indexOf('fin'); localStorage.setItem('la:programme.cours', JSON.stringify(c));
  });
  await aller('#/programme/fin', '#jour-suivant');
  assert.match(await page.textContent('#jour-suivant'), /Commencer le jour 3/);
  assert.doesNotMatch(await page.textContent('#ecran'), /null/);
  assert.equal(await page.evaluate(() => localStorage.getItem('la:seance.position')), '2');
});
