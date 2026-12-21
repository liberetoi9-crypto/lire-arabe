// Douaas du matin et du soir : l'écran s'ouvre, le compteur descend, le son demandé est le bon.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ouvrirApp } from '../../codex/support-navigateur.mjs';

test('douaas du matin : liste, compteur, son', async () => {
  const { page, fermer } = await ouvrirApp('#/adhkar/matin');
  try {
    await page.waitForSelector('.douaa');
    const n = await page.$$eval('.douaa', (l) => l.length);
    assert.equal(n, 23); // 2 passages du Coran + 21 douaas (matin ou matin et soir)
    assert.match(await page.textContent('.douaa[data-id="r4"] .douaa-fr'), /Nous voici au matin/);
    assert.equal(await page.$('.douaa[data-id="r5"]'), null); // version du soir absente le matin
    const c = '.douaa[data-id="r13"] .douaa-compteur';
    for (let i = 0; i < 3; i++) await page.click(c);
    assert.ok(await page.$eval('.douaa[data-id="r13"]', (e) => e.classList.contains('faite')));
    // Aucun son : play() note seulement le fichier demandé.
    await page.evaluate(() => { window.joues = []; HTMLMediaElement.prototype.play = function () { window.joues.push(this.src); return Promise.resolve(); }; });
    await page.click('.douaa[data-id="r13"] .bouton-secondaire');
    assert.deepEqual(await page.evaluate(() => window.joues), ['https://www.hisnmuslim.com/audio/ar/82.mp3']);
    await page.evaluate(() => { location.hash = '#/adhkar/soir'; });
    await page.waitForSelector('.douaa[data-id="r5"]');
    assert.match(await page.textContent('.douaa[data-id="r5"] .douaa-fr'), /Nous voici au soir/);
  } finally { await fermer(); }
});
