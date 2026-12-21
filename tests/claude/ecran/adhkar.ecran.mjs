// Douaas (Zakou 21/12) : seules les douaas au statut « verifie » s'affichent. Aujourd'hui : toutes en vérification.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ouvrirApp } from '../../codex/support-navigateur.mjs';

test('douaas : aucune douaa non vérifiée ne s\'affiche', async () => {
  const d = JSON.parse(await readFile(new URL('../../../data/adhkar/matin-soir.json', import.meta.url), 'utf8'));
  const verifiees = d.douaas.filter((x) => x.statut === 'verifie').length;
  const { page, fermer } = await ouvrirApp('#/adhkar/matin');
  try {
    await page.waitForSelector('#ecran h2');
    assert.equal(await page.$$eval('.douaa', (l) => l.length), d.douaas.filter((x) => x.statut === 'verifie' && x.moment !== 'soir').length);
    if (!verifiees) assert.match(await page.textContent('#ecran'), /En vérification/);
    await page.evaluate(() => { location.hash = '#/accueil'; });
    await page.waitForSelector('#commencer, #jour-suivant');
    assert.equal(await page.$$eval('#ecran a.bouton-secondaire', (l) => l.filter((a) => /Douaas/.test(a.textContent)).length), verifiees ? 1 : 0);
  } finally { await fermer(); }
});
