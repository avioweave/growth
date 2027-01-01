// Regression test for the live demo (demo.js): a real browser caught a SyntaxError here before
// (demo.js imported climateShift/zoneName from './src/phenology.js', but those live in
// './src/climate.js' -- phenology.js only imports climateShift internally, it never re-exports it).
// `npm test` alone never executed demo.js, so this bug shipped silently to GitHub Pages until a
// real browser console check caught it. This test loads demo.js as a real ES module (with a
// minimal DOM stub, since demo.js is browser-only and has no bundler/test harness of its own) so a
// broken import specifier fails `npm test` immediately instead of only failing live in a browser.
import test from 'node:test';
import assert from 'node:assert/strict';

function makeFakeElement(id) {
  return {
    id,
    value: '190',
    textContent: '',
    innerHTML: '',
    style: {},
    _listeners: {},
    addEventListener(type, fn) { this._listeners[type] = fn; },
  };
}

test('demo.js imports resolve and the demo runs end to end with no thrown errors', async () => {
  const ids = [
    'doy', 'zone', 'doyLabel', 'zoneLabel', 'phenoReadout',
    'humanAge', 'humanAgeLabel', 'humanReadout', 'humanMaturityBar', 'humanStages',
    'beeAge', 'beeAgeLabel', 'beeReadout', 'beeMaturityBar', 'beeStages',
  ];
  const elements = new Map(ids.map((id) => [id, makeFakeElement(id)]));
  elements.get('zone').value = '7';
  elements.get('humanAge').value = '25';
  elements.get('beeAge').value = '1';

  globalThis.document = { getElementById: (id) => {
    const el = elements.get(id);
    if (!el) throw new Error(`demo.js requested unknown element #${id}`);
    return el;
  } };
  globalThis.window = {};

  // Import as a fresh module instance each test run (file:// URL + cache-busting query) so repeated
  // test runs don't hit Node's ESM module cache from an earlier import of the same path.
  const url = new URL('../demo.js', import.meta.url);
  url.searchParams.set('t', Date.now().toString());
  await assert.doesNotReject(() => import(url.href));

  assert.ok(globalThis.window.demo, 'demo.js should expose window.demo');
  assert.equal(typeof globalThis.window.demo.renderPheno, 'function');
  assert.equal(typeof globalThis.window.demo.renderHuman, 'function');
  assert.equal(typeof globalThis.window.demo.renderBee, 'function');

  // Readouts actually got populated (the renderers ran, not just defined)
  assert.match(elements.get('phenoReadout').innerHTML, /spring shift/);
  assert.match(elements.get('humanReadout').innerHTML, /stage \d+ of 7/);
  assert.match(elements.get('beeReadout').innerHTML, /stage \d+ of 4/);

  delete globalThis.document;
  delete globalThis.window;
});
