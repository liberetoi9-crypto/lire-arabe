// Propriétaire : Claude Code. Règle du 30/11 : tout en français, l'anglais ne s'affiche jamais.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { fusionnerSens, MENTION_SENS_FR } from '../../js/coran/api.js';

test('sens des mots : français validé, sinon null (jamais l’anglais)', () => {
  const qc = [{ position: 1, sens: 'Say' }, { position: 2, sens: 'He' }, { position: 3, sens: null }];
  assert.deepEqual(fusionnerSens(qc, ['dis', 'Lui', 'x']).map((x) => x.sens), ['dis', 'Lui', null]);
  assert.equal(fusionnerSens(qc, ['dis', 'Lui', 'x'])[0].source, MENTION_SENS_FR);
  // Pas de liste française (ou mauvaise longueur) → aucun sens, surtout pas « Say ».
  for (const liste of [undefined, null, ['dis']]) {
    const r = fusionnerSens(qc, liste);
    assert.ok(r.every((x) => x.sens === null && x.langue === null), JSON.stringify(liste));
  }
  // Le résultat ne garde aucune trace de l'anglais.
  assert.ok(!JSON.stringify(fusionnerSens(qc, ['dis', 'Lui', 'x'])).includes('Say'));
});

test('le code des écrans ne déclare aucun texte anglais (lang="en", « Sens en anglais »)', async () => {
  const racine = new URL('../../js/', import.meta.url);
  const fichiers = [];
  for (const d of await readdir(racine, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    for (const f of await readdir(new URL(`${d.name}/`, racine))) if (f.endsWith('.js')) fichiers.push(`${d.name}/${f}`);
  }
  for (const f of fichiers) {
    const t = await readFile(new URL(f, racine), 'utf8');
    assert.ok(!/lang:\s*'en'/.test(t), `${f} : lang 'en'`);
    assert.ok(!/Sens en anglais|mot à mot, anglais/.test(t), `${f} : mention anglaise affichée`);
  }
});
