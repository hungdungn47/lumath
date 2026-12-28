// Run with: node tests/problems.test.js
const assert = require('assert');
const S = require('../js/solver.js');
const X = require('../js/problems.js');
const e = S.parseEndpoint;

let n = 0;
function is(res, want, name) {
  assert.strictEqual(S.setStr(res.solution), want, `${name}: got ${S.setStr(res.solution)}`);
  n++;
}

const quad = (a, b, c, rel) => X.quadratic({ a: e(a), b: e(b), c: e(c), rel });
is(quad('1', '-2m', 'm+2', 'gt'), '(−1; 2)', 'quad >');
is(quad('1', '-2m', 'm+2', 'ge'), '[−1; 2]', 'quad ≥');
is(quad('1', '-2m', 'm+2', 'lt'), '∅', 'quad <');
is(quad('m', '-2m', '1', 'gt'), '[0; 1)', 'quad a depends on m');
is(quad('1', '2', 'm', 'gt'), '(1; +∞)', 'quad constant a');
is(quad('1', 'm', '1', 'ge'), '[−2; 2]', 'quad b=m');

const rc = (shape, k, rhs = 'm', a = 1, b = -4, c = 3) => X.rootCount({ a, b, c, shape, rhs: e(rhs), k });
is(rc('abs', 4), '(0; 1)', 'abs 4');
is(rc('abs', 3), '{1}', 'abs 3');
is(rc('abs', 2), '{0} ∪ (1; +∞)', 'abs 2');
is(rc('abs', 0), '(−∞; 0)', 'abs 0');
is(rc('inner', 4), '(−1; 3)', 'f(|x|) 4');
is(rc('inner', 3), '{3}', 'f(|x|) 3');
is(rc('plain', 2), '(−1; +∞)', 'plain 2');
is(rc('abs', 4, '2m-1'), '(1/2; 1)', 'rhs 2m-1');
is(rc('abs', 4, '-m'), '(−1; 0)', 'rhs -m');

const mono = (a, b, c, rel, domain, alpha = 0) => X.monotonic({ a: e(a), b: e(b), c: e(c), d: e('0'), rel, domain, alpha });
is(mono('1', '0', '-3m', 'inc', 'right', 1), '(−∞; 1]', 'x³−3mx on (1;∞)');
is(mono('1', '-3m', '3m+6', 'inc', 'all'), '[−1; 2]', 'cubic on R');
is(mono('1', '0', '-3m', 'inc', 'all'), '(−∞; 0]', 'x³−3mx on R');
is(mono('1', '0', '-3m', 'inc', 'left', -1), '(−∞; 1]', 'mirrored');
is(mono('-1', '0', '3m', 'dec', 'right', 1), '(−∞; 1]', 'decreasing');
is(mono('1', '0', '-3m', 'dec', 'right', 1), '∅', 'never decreasing on half line');
is(mono('0', 'm', '1', 'inc', 'all'), '{0}', 'linear only');

const lc = (rel) => X.lineCircle({ p: e('0'), q: e('0'), r: Math.sqrt(8), A: 1, B: -1, C: e('m'), rel });
is(lc('two'), '(−4; 4)', 'two points');
is(lc('meet'), '[−4; 4]', 'meet');
is(lc('tangent'), '{−4} ∪ {4}', 'tangent');
is(lc('none'), '(−∞; −4) ∪ (4; +∞)', 'none');
is(X.lineCircle({ p: e('0'), q: e('0'), r: 2, A: 1, B: -1, C: e('m'), rel: 'two' }), '(−2√2; 2√2)', 'surd');

const tg = (fn, w, x0, x1, k, loC = true, hiC = true) => X.trig({ fn, w, x0, x1, loC, hiC, rhs: e('m'), k });
is(tg('sin', 1, 0, 1, 2), '[0; 1)', 'sin [0;π] 2');
is(tg('sin', 1, 0, 1, 1), '{1}', 'sin [0;π] 1');
is(tg('sin', 1, 0, 1, 2, false, false), '(0; 1)', 'sin (0;π)');
is(tg('cos', 1, 0, 2, 2), '(−1; 1]', 'cos [0;2π] 2 roots');

// brute force: the m-set must agree with direct numeric checks away from boundaries
function probe(res, truth, name) {
  for (let m = -6.0137; m < 6; m += 0.0931) {
    if (res.criticals.some((c) => Math.abs(c - m) < 0.02)) continue;
    assert.strictEqual(S.contains(res.solution, m), truth(m), `${name} at m=${m}`);
  }
  n++;
}
const xs = Array.from({ length: 8001 }, (_, i) => -40 + i * 0.01);
for (const [a, b, c] of [['1', '-2m', 'm+2'], ['m-1', '2', 'm+1'], ['m', 'm', '1']]) {
  const val = (s, m) => e(s).a * m + e(s).b;
  probe(quad(a, b, c, 'gt'), (m) => {
    const [A, B, C] = [a, b, c].map((s) => val(s, m));
    if (A < 0) return false;
    return A === 0 ? B === 0 && C > 0 : C - (B * B) / (4 * A) > 0;
  }, `quad ${a},${b},${c}`);
}
for (const [a, b, c, domain, alpha] of [['1', '-3m', '3m+6', 'right', 1], ['m', '-m', '2', 'right', -1], ['1', 'm', 'm', 'left', 2]]) {
  const val = (s, m) => e(s).a * m + e(s).b;
  probe(mono(a, b, c, 'inc', domain, alpha), (m) => xs.every((t) => {
    const x = domain === 'right' ? alpha + (t + 40) : alpha - (t + 40);
    return 3 * val(a, m) * x * x + 2 * val(b, m) * x + val(c, m) >= -1e-6;
  }), `mono ${a},${b},${c} ${domain}`);
}

console.log(`ok   ${n} problem checks`);

// ---------- second set: compare with direct numeric checks ----------

const Y = require('../js/problems-more.js');
const v = (s, m) => e(s).a * m + e(s).b;
const grid = (lo, hi, step) => Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + i * step);
// sign changes of a continuous f on a fine grid
const changes = (f, lo, hi, step = 0.001) => grid(lo, hi, step).reduce((acc, x, i, xs) => acc + (i && f(x) * f(xs[i - 1]) < 0 ? 1 : 0), 0);

for (const k of [0, 1, 2]) {
  probe(Y.exponential({ base: 2, p: e('-2m'), q: e('m+2'), k }), (m) => changes((t) => t * t - 2 * m * t + m + 2, 1e-6, 40) === k, `exp ${k}`);
  probe(Y.radical({ a: 2, b: 3, n: e('m'), k }), (m) => changes((x) => Math.sqrt(2 * x + 3) - x - m, -1.5, 40) === k, `radical ${k}`);
}
for (const rel of ['two', 'around', 'above', 'below']) {
  probe(Y.rootSigns({ a: e('1'), b: e('-2m'), c: e('m+2'), alpha: 1, rel }), (m) => {
    const D = m * m - m - 2;
    if (D <= 0) return false;
    const [x1, x2] = [m - Math.sqrt(D), m + Math.sqrt(D)];
    return { two: true, around: x1 < 1 && x2 > 1, above: x1 > 1, below: x2 < 1 }[rel];
  }, `rootsign ${rel}`);
}
for (const rel of ['two', 'none']) {
  probe(Y.cubicExtrema({ a: e('1'), b: e('-3m'), c: e('3m+6'), d: e('0'), rel }), (m) => changes((x) => 3 * x * x - 6 * m * x + 3 * m + 6, -20, 20) === (rel === 'two' ? 2 : 0), `cubic ${rel}`);
}
for (const [rel, count] of [['three', 3], ['one', 1]]) {
  probe(Y.quartic({ a: e('m-1'), b: e('m'), c: e('0'), rel }), (m) => changes((x) => 4 * (m - 1) * x ** 3 + 2 * m * x, -30.0005, 30) === count, `quartic ${rel}`);
}
for (const rel of ['minGe', 'maxLe']) {
  probe(Y.minMax({ a: e('1'), b: e('-2m'), c: e('2'), p: 0, q: 2, k: 1, rel }), (m) => {
    const vals = grid(0, 2, 0.001).map((x) => x * x - 2 * m * x + 2);
    return rel === 'minGe' ? Math.min(...vals) >= 1 - 1e-9 : Math.max(...vals) <= 1 + 1e-9;
  }, `minmax ${rel}`);
}
probe(Y.rationalMono({ a: e('m'), b: e('4'), c: e('1'), d: e('m'), rel: 'dec', domain: 'right', alpha: 1 }), (m) => m * m < 4 && -m <= 1, 'rational');
for (const [rel, want] of [['two', 2], ['none', 0]]) {
  probe(Y.hyperbolaLine({ a: 1, b: 1, c: 1, d: -1, k: -1, n: e('m'), rel }), (m) => {
    const f = (x) => (x + 1) / (x - 1) - (m - x);
    return changes(f, -40, 0.999) + changes(f, 1.001, 40) === want;
  }, `hyper ${rel}`);
}
for (const rel of ['two', 'apart', 'inside']) {
  probe(Y.twoCircles({ p: e('m'), q: e('1'), r1: 3, r2: 1, rel }), (m) => {
    const d = Math.hypot(m, 1);
    return { two: d < 4 && d > 2, apart: d > 4, inside: d < 2 }[rel];
  }, `circles ${rel}`);
}
probe(Y.ellipseLine({ A: 4, B: 1, k: 1, n: e('m'), rel: 'two' }), (m) => changes((t) => Math.sin(t) - (2 * Math.cos(t) + m), 0, 6.2832) === 2, 'ellipse');

console.log(`ok   ${n} problem checks including the second set`);
