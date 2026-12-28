// Run with: node tests/modules.test.js
// Builds every module × preset × question in both languages, without a browser.
const assert = require('assert');

global.window = global;
global.localStorage = { getItem: () => null, setItem() {} };
require('../js/i18n.js');
require('../js/i18n-modules.js');
require('../js/i18n-more.js');
global.Solver = require('../js/solver.js');
global.Problems = require('../js/problems.js');
global.MoreProblems = require('../js/problems-more.js');
global.SceneColors = {};
global.SceneUtil = {};
global.Modules = [];
for (const m of ['intervals', 'quadratic', 'roots', 'monotonic', 'circle', 'trig', 'more-kit', 'algebra', 'calculus', 'geometry']) require(`../js/modules/${m}.js`);

// answers of the default presets of the second set, worked out by hand
const EXPECT = {
  rootsign: ['(2; +∞)', '(−∞; 1)'],
  exp: ['(2; +∞)', '(−∞; 0] ∪ {1}'],
  radical: ['[3/2; 2)', '(−∞; 0) ∪ {1}'],
  extrema: ['(−∞; −1) ∪ (2; +∞)', '(−∞; 0)'],
  quartic: ['(0; +∞)', '[1; +∞)'],
  minmax: ['(−∞; 1]', '{2}'],
  rational: ['[−1; 2)', '(−∞; 2)'],
  hyper: ['(−∞; 2 − 2√2) ∪ (2 + 2√2; +∞)', '(4 − 2√2; 4 + 2√2)'],
  circles: ['(−3; −1) ∪ (1; 3)', '{−4} ∪ {4}'],
  ellipse: ['(−√5; √5)', '{−2√10} ∪ {2√10}'],
};

function reader(state) {
  const read = {
    fail(k, m) { throw new Error(`${k}: ${m}`); },
    endpoint: (k) => Solver.parseEndpoint(state[k]),
    linear: (k) => read.endpoint(k),
    number: (k) => read.endpoint(k).b,
  };
  return read;
}

let built = 0;
assert.strictEqual(Modules.length, 16);
for (const lang of ['en', 'vi']) {
  I18n.setLang(lang);
  const known = new Set(I18n.keys(lang));
  // t() echoes unknown keys, so a key-looking leftover means a missing string
  const clean = (text, where) => {
    for (const word of String(text).match(/[a-z]+(\.[A-Za-z]+)+/g) || []) assert.ok(known.has(word) === false && !/^[a-z]+\.(say|btn|words|stmt|intro|hint|find|count)/.test(word), `${where}: missing ${word}`);
    assert.ok(!/undefined|NaN|\{[a-z]+\}/.test(text), `${where}: ${text}`);
  };
  for (const mod of Modules) {
    for (const key of ['nav.' + mod.id, 'tagline.' + mod.id, mod.hint, mod.findTitle, ...mod.presets.map((p) => 'preset.' + p.key)]) assert.ok(known.has(key), `missing ${key}`);
    mod.presets.forEach((preset, i) => {
      for (const rel of mod.rels) {
        const state = { ...preset.state, rel: rel.key };
        const out = mod.build(state, reader(state));
        const where = `${lang} ${mod.id}/${preset.key}/${rel.key}`;
        clean(rel.words(), where);
        for (const text of [out.statement, out.intro, out.combine, ...out.R.atoms.flatMap((a) => [a.say, a.why, a.label])]) clean(text, where);
        built++;
        if (rel.key === preset.state.rel && EXPECT[mod.id]) assert.strictEqual(Solver.setStr(out.R.solution), EXPECT[mod.id][i], where);
      }
    });
  }
}
console.log(`ok   ${built} module builds, all strings present, default answers match`);
