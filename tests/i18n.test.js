// Run with: node tests/i18n.test.js
const assert = require('assert');
const fs = require('fs');
const path = require('path');

global.localStorage = { getItem: () => null, setItem: () => {} };
require('../js/i18n.js');
const S = require('../js/solver.js');
const { I18n } = globalThis;

// 1. Both languages define exactly the same keys.
require('../js/i18n-modules.js');
require('../js/i18n-more.js');
const en = I18n.keys('en');
const vi = I18n.keys('vi');
const missingVi = en.filter((k) => !vi.includes(k));
const missingEn = vi.filter((k) => !en.includes(k));
assert.deepStrictEqual(missingVi, [], 'keys missing in vi: ' + missingVi);
assert.deepStrictEqual(missingEn, [], 'keys missing in en: ' + missingEn);
console.log(`ok   en and vi both have ${en.length} keys`);

// 2. Every literal key referenced in code / HTML exists.
const jsFiles = ['app.js', 'scene.js', 'solver.js', 'problems.js', 'problems-more.js', 'catalog.js', 'home.js', 'story.js', 'practice.js', 'story-kit.js', 'reader.js', 'thumbs.js', ...fs.readdirSync(path.join(__dirname, '../js/modules')).map((f) => 'modules/' + f)];
const used = new Set();
for (const f of [...jsFiles.map((f) => 'js/' + f), 'index.html', 'problems.html', 'visualize.html', 'story.html', 'practice.html']) {
  const src = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  for (const m of src.matchAll(/\b[tT]\(\s*'([\w.]+)'/g)) used.add(m[1]);
  for (const m of src.matchAll(/data-i18n(?:-html|-title|-aria)?="([\w.]+)"/g)) used.add(m[1]);
  for (const m of src.matchAll(/\?\s*'([a-z]+\.\w+)'\s*:\s*'([a-z]+\.\w+)'/g)) used.add(m[1]).add(m[2]);
  // module definitions name their strings indirectly
  for (const m of src.matchAll(/(?:hint|findTitle): '([\w.]+)'/g)) used.add(m[1]);
  for (const m of src.matchAll(/\bP\('(\w+)'|preset\('(\w+)'/g)) used.add('preset.' + (m[1] || m[2]));
}
// keys built at runtime
for (const k of ['intervals', 'quadratic', 'roots', 'monotonic', 'circle', 'trig']) used.add('nav.' + k).add('tagline.' + k);
for (const k of ['read', 'filter', 'build', 'translate', 'kind', 'play', 'solve']) used.add('story.step.' + k);
// (strings of the other modules are checked by rendering them in modules.test.js)
for (const k of ['overlap', 'disjoint', 'AsubB', 'BsubA']) used.add('rel.' + k).add('relbtn.' + k);
for (const k of ['gt', 'ge', 'lt', 'le']) used.add('quad.btn.' + k).add('quad.words.' + k);
for (const k of ['two', 'tangent', 'none', 'meet']) used.add('circle.btn.' + k).add('circle.words.' + k);
for (const k of ['inc', 'dec']) used.add('mono.btn.' + k);
for (const k of ['end.lo', 'end.hi', 'sub.sayLo', 'sub.sayHi', 'sub.whyLeLo', 'sub.whyLeHi', 'sub.whyLtLo', 'sub.whyLtHi']) used.add(k);
const unknown = [...used].filter((k) => !k.endsWith('.') && !en.includes(k));
assert.deepStrictEqual(unknown, [], 'unknown keys used: ' + unknown);
console.log(`ok   all ${used.size} literal keys used in code exist`);

// 3. Solver text comes out in Vietnamese, math unchanged.
const P = {
  A: { lo: S.parseEndpoint('m-1'), hi: S.parseEndpoint('m+3'), loC: true, hiC: true },
  B: { lo: S.parseEndpoint('-1'), hi: S.parseEndpoint('5'), loC: false, hiC: false },
  rel: 'overlap',
};
I18n.setLang('vi');
let R = S.solve(P);
assert.strictEqual(S.setStr(R.solution), '(−4; 6)');
assert.strictEqual(R.relWords, 'A và B có phần chung');
assert.strictEqual(R.conditions[0].say, 'A phải bắt đầu trước khi B kết thúc');
assert.strictEqual(R.conditions[0].compare, 'đầu mút trái của A < đầu mút phải của B');
assert.throws(() => S.parseEndpoint('x+1'), /Không đọc được/);
assert.strictEqual(S.ineqStr(S.solve({ ...P, rel: 'disjoint' }).solution), 'm ≤ −4  hoặc  m ≥ 6');
console.log('ok   solver speaks Vietnamese:', R.conditions[0].say);

I18n.setLang('en');
R = S.solve(P);
assert.strictEqual(R.conditions[0].say, 'A must start before B ends');
const sub = S.solve({ ...P, rel: 'AsubB' });
assert.strictEqual(sub.conditions[0].why, '“<” because B drops its left end but A keeps it, so A must start strictly inside B.');
console.log('ok   and back to English:', R.conditions[0].say);

console.log('\nall passing');
