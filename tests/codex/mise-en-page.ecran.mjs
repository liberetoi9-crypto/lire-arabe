import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { ouvrirApp } from './support-navigateur.mjs';

let app, page;
before(async () => { app = await ouvrirApp(); page = app.page; await page.waitForSelector('.ligne-plus'); });
after(async () => app?.fermer());

test('4 onglets (21/12) : Apprendre et Moi rangent les anciennes entrées de Plus, le bon onglet est allumé', async () => {
  const titresDe = async (h) => { await page.evaluate((x) => { location.hash = x; }, h); await page.waitForSelector('.ligne-plus'); return page.$$eval('.ligne-plus', ls => ls.map(l => l.textContent.replaceAll("'", '’'))); };
  const apprendre = await titresDe('#/apprendre');
  for (const titre of ['Mon cours', 'Lire', 'Apprendre par cœur', 'Mes mots', 'Mes textes', 'Ce que je sais faire', 'Bilan de la semaine']) assert.ok(apprendre.some(t => t.includes(titre)), titre);
  assert.equal(apprendre.length, 7);
  assert.equal(await page.textContent('.menu a[aria-current="page"]'), 'Apprendre');
  const moi = await titresDe('#/moi');
  for (const titre of ['Douaas', 'Rappels de la Sunna', 'Notifications', 'Sons', 'Réglages', 'Revoir l’explication']) assert.ok(moi.some(t => t.includes(titre)), titre);
  assert.equal(moi.length, 6);
  assert.ok(!moi.some(t => /Bientôt/.test(t)), 'plus de « bientôt »');
  assert.equal(await page.$('.ligne-plus.verrouillee'), null);
  assert.equal(await page.textContent('.menu a[aria-current="page"]'), 'Moi');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  assert.deepEqual(await page.$$eval('.ligne-plus', ls => ls.filter(l => l.getBoundingClientRect().height < 44).map(l => l.textContent)), []);
});

test('Mes textes : une action principale, ajout intact et retour vers Apprendre', async () => {
  await page.evaluate(() => { location.hash = '#/apprendre'; }); await page.waitForSelector('.ligne-plus');
  await page.getByRole('link', { name: 'Mes textes', exact: true }).click();
  await page.waitForSelector('#ecran .gros-bouton');
  assert.equal(await page.locator('#ecran .gros-bouton').count(), 1);
  assert.equal(await page.getAttribute('#bouton-retour', 'href'), '#/apprendre');
  await page.getByRole('link', { name: 'Ajouter un texte', exact: true }).click();
  await page.getByLabel('Titre', { exact: true }).fill('Mon texte de test');
  await page.getByLabel('Texte arabe vérifié').fill('  Charge technique\n inchangée. ');
  await page.getByLabel('Source du texte', { exact: true }).fill('Source de test');
  await page.locator('[name="verifie"]').check();
  await page.getByRole('button', { name: 'Garder ce texte', exact: true }).click();
  await page.waitForSelector('#ecran .arabe');
  assert.equal(await page.textContent('#ecran .arabe'), '  Charge technique\n inchangée. ');
  assert.equal(await page.locator('#ecran .gros-bouton').count(), 1);
  assert.equal(await page.textContent('.menu a[aria-current="page"]'), 'Apprendre');
});

test('Mes textes : vitesse cachée derrière la roue, feuille commune et zones touchables', async () => {
  assert.equal(await page.locator('#ecran select:visible').count(), 0);
  await page.click('#bouton-reglages');
  await page.waitForSelector('.feuille');
  assert.equal(await page.getByLabel('Vitesse', { exact: true }).isVisible(), true);
  await page.getByLabel('Vitesse', { exact: true }).selectOption('lent');
  assert.deepEqual(await page.$$eval('.feuille select', ls => ls.filter(l => l.getBoundingClientRect().height < 44).map(l => l.textContent)), []);
  await page.evaluate(() => { location.hash = '#/plus'; });
  await page.waitForSelector('.ligne-plus');
  assert.equal(await page.locator('.feuille').count(), 0);
});

test('Réglages : style commun, retour vers Moi et accès aux réglages Coran', async () => {
  await page.evaluate(() => { location.hash = '#/moi'; }); await page.waitForSelector('.ligne-plus');
  await page.click('.ligne-plus[href="#/reglages"]');
  await page.waitForSelector('#ecran .gros-bouton');
  assert.equal(await page.textContent('#ecran .gros-bouton'), 'Ouvrir le Coran');
  assert.equal(await page.getAttribute('#bouton-retour', 'href'), '#/moi');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
});
