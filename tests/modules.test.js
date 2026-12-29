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
global.Space = require('../js/space.js');
global.Modules = [];
global.Curriculum = require('../js/curriculum.js');
for (const m of ['intervals', 'quadratic', 'roots', 'monotonic', 'circle', 'trig', 'more-kit', 'algebra', 'calculus', 'geometry', 'question-kit', 'q10', 'q11', 'q12']) require(`../js/modules/${m}.js`);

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
  circles: ['(−3; −1) ∪ (1; 3)', '{−4; 4}'],
  ellipse: ['(−√5; √5)', '{−2√10; 2√10}'],
};

function reader(state) {
  const read = {
    fail(k, m) { throw Object.assign(new Error(`${k}: ${m}`), { key: k }); },
    endpoint: (k) => Solver.parseEndpoint(state[k]),
    linear: (k) => read.endpoint(k),
    number: (k) => read.endpoint(k).b,
  };
  return read;
}

let built = 0;
assert.strictEqual(Modules.length, 16 + 68);
// every lesson has a problem type, and the outline lists every module exactly once
const lessons = Curriculum.flatMap((g) => g.chapters.flatMap((c) => c.lessons));
assert.deepStrictEqual(lessons.filter((l) => !l.types.length).map((l) => l.id), []);
assert.deepStrictEqual(lessons.flatMap((l) => l.types).sort(), Modules.map((m) => m.id).sort());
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
        if (mod.spec) {
          if (rel.key === preset.state.rel) assert.strictEqual(Solver.setStr(out.R.solution), mod.spec.want, where);
          // the answer set must agree with the conditions at every sampled m, not just the listed ones
          for (let m = -50.0137; m < 50; m += 0.0371) {
            if (out.R.criticals.some((c) => Math.abs(c - m) < 0.01)) continue;
            assert.strictEqual(Solver.contains(out.R.solution, m), out.check(m), `${where} at m=${m}`);
          }
        }
        if (rel.key === preset.state.rel && EXPECT[mod.id]) assert.strictEqual(Solver.setStr(out.R.solution), EXPECT[mod.id][i], where);
      }
    });
  }
}
// every number and every option of a lesson question can be edited, and labels are clean
for (const mod of Modules.filter((x) => x.spec)) {
  const items = mod.rows.flatMap((r) => r.items);
  const inputs = items.filter((i) => i.input).map((i) => i.input);
  const selects = items.filter((i) => i.select).map((i) => i.select);
  assert.deepStrictEqual([...inputs].sort(), Object.keys(mod.spec.p).sort(), `${mod.id}: inputs`);
  assert.deepStrictEqual(selects.sort(), Object.keys(mod.spec.selects || {}).sort(), `${mod.id}: dropdowns`);
  for (const text of [...mod.rows.map((r) => r.name), ...items.filter((i) => typeof i === 'string')]) assert.ok(!/_|\?[a-z]/.test(text), `${mod.id}: label ${text}`);
}
console.log('ok   every parameter of every lesson question has its own box');

// inputs that used to give wrong answers
const answer = (id, changes) => {
  const mod = Modules.find((x) => x.id === id);
  const state = { ...mod.presets[0].state, ...changes };
  return Solver.setStr(mod.build(state, reader(state)).R.solution);
};
const halves = Array.from({ length: 10 }, (_, k) => `(${Solver.frac(0.5 + 2 * k)}; ${1 + 2 * k})`).join(' ∪ ');
assert.strictEqual(answer('q-g11b1', { hi: '20' }), halves);
assert.strictEqual(answer('q-g11b15', { d: '0', rel: '>' }), '(0; +∞)');
assert.strictEqual(answer('q-g12b5', { a: '0', rel: '≤' }), '(−∞; 0]');
assert.throws(() => answer('q-g11b1', { hi: '1000' }), /hi/);
console.log('ok   large ranges and vanishing leading coefficients');

I18n.setLang('en');
const vietnamese = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹáàãéèíìóòõúùý]/i;
for (const mod of Modules.filter((x) => x.spec)) {
  const items = mod.rows.flatMap((r) => [r.name, ...r.items.filter((i) => typeof i === 'string'), ...r.items.flatMap((i) => (i.options || []).map((o) => o[1]))]);
  assert.deepStrictEqual(items.filter((x) => vietnamese.test(mod.label(x))), [], `${mod.id}: no English`);
}
console.log('ok   box labels and options are English in English');

// Random inputs for the lesson questions: the listed breakpoints must be complete, and
// drawing must never crash, whatever the user types and whichever options are chosen.
let seed = 7;
const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
const RANDOM = ['0', '1', '2', '-1', '3', '-2', '0.5', 'm', '-m', 'm+1', '2m-3', '1-m'];
let fuzzed = 0;
for (const mod of Modules.filter((x) => x.spec)) {
  for (let round = 0; round < 60; round++) {
    const state = { ...mod.presets[0].state };
    const keys = Object.keys(mod.spec.p);
    for (let k = 0; k <= rnd(3); k++) {
      const key = keys[rnd(keys.length)];
      state[key] = (mod.spec.num || []).includes(key) ? String(1 + rnd(5)) : RANDOM[rnd(RANDOM.length)];
    }
    for (const [key, options] of Object.entries(mod.spec.selects || {})) state[key] = options[rnd(options.length)][0];
    state.rel = mod.rels[rnd(mod.rels.length)].key;
    let out;
    try {
      out = mod.build(state, reader(state));
    } catch (e) {
      if (e.key) continue; // rejected input, reported next to its box
      throw new Error(`${mod.id} ${JSON.stringify(state)}: ${e.stack}`);
    }
    const where = `${mod.id} ${JSON.stringify(state)}`;
    assert(!/undefined|NaN/.test(out.statement + out.R.atoms.map((a) => a.label).join()), `${where}: ${out.statement} ${out.R.atoms.map((a) => a.label)}`);
    for (let m = -15.0137; m < 15; m += 0.0971) {
      if (out.R.criticals.some((c) => Math.abs(c - m) < 0.02)) continue;
      assert.strictEqual(Solver.contains(out.R.solution, m), out.check(m), `${where} at m=${m} answer ${Solver.setStr(out.R.solution)}`);
    }
    fuzzed++;
  }
}
console.log(`ok   ${fuzzed} random variants of the lesson questions agree with their conditions`);
console.log(`ok   ${built} module builds, all strings present, default answers match`);
