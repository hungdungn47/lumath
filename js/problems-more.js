// Exact solvers for the second set of problem types. Same result shape as problems.js.
// Every solver lists all m where truth can change, then tests each piece with a direct predicate.
(function (root) {
  'use strict';

  const node = typeof module !== 'undefined' && module.exports;
  const S = node ? require('./solver.js') : root.Solver;
  const X = node ? require('./problems.js') : root.Problems;
  const T = (k, p) => (typeof I18n !== 'undefined' ? I18n.t(k, p) : k);
  const { lin, add, scale, mul, at, roots, regions, atom, finish, polyStr } = X;
  const EPS = 1e-9;
  const zero = (v) => Math.abs(v) < 1e-7;
  const TAGS = '①②③④⑤⑥⑦⑧';
  const AND = () => ` ${T('scene.AND')} `;
  const OR = () => ` ${T('scene.OR')} `;

  // conditions: [[sayKey, symbolic text, expanded text, predicate]]
  function build(breaks, conditions, { join = 'and', solve } = {}) {
    const atoms = conditions.map(([say, sym, text, pred], i) => atom(TAGS[i], T(say), regions(breaks, pred), text ? [sym, text] : [sym]));
    const all = (m) => (join === 'and' ? conditions.every((c) => c[3](m)) : conditions.some((c) => c[3](m)));
    return finish({
      atoms,
      solution: regions(breaks, solve || all),
      answerExpr: atoms.map((a) => a.tag).join(join === 'and' ? AND() : OR()),
    });
  }

  // "exactly k roots": one track per possible number of roots.
  function byCount(breaks, countAt, k) {
    const pts = [...breaks].sort((a, b) => a - b).filter((x, i, a) => !i || x - a[i - 1] > 1e-7);
    const present = new Set([k]);
    const probes = pts.length ? [pts[0] - 1, pts[pts.length - 1] + 1] : [0.12345];
    pts.forEach((x, i) => probes.push(x, i ? (x + pts[i - 1]) / 2 : x - 1));
    for (const p of probes) present.add(countAt(p));
    const atoms = [...present].sort((a, b) => a - b).map((n, i) => {
      const set = regions(pts, (m) => countAt(m) === n);
      const result = `m ∈ ${S.setStr(set)}`;
      return { tag: TAGS[i], n, say: T('level.say', { n }), why: '', set, lines: [result], label: `${T('level.label', { n })}  ${result}` };
    });
    return finish({ atoms, countAt, solution: atoms.find((a) => a.n === k).set, answerExpr: T('level.label', { n: k }) });
  }

  // ---------- roots of ax² + bx + c = 0 compared with a number α ----------

  // P = { a, b, c: parsed, alpha, rel: 'two'|'around'|'above'|'below' }
  function rootSigns(P) {
    const [a, b, c] = [P.a, P.b, P.c].map(lin);
    const al = P.alpha;
    // shift t = x − α, so the question becomes about the signs of the roots in t
    const B = add(scale(a, 2 * al), b);
    const C = add(add(scale(a, al * al), scale(b, al)), c);
    const D = add(mul(b, b), scale(mul(a, c), -4));
    const AB = mul(a, B);
    const AC = mul(a, C);
    const breaks = [a, B, C, D].flatMap(roots);
    const disc = ['rootsign.sayTwo', 'a ≠ 0, Δ > 0', `Δ = ${polyStr(D)} > 0`, (m) => !zero(at(a, m)) && at(D, m) > EPS];
    const prod = (sg) => [sg > 0 ? 'rootsign.saySame' : 'rootsign.sayOpposite', `a·f(α) ${sg > 0 ? '>' : '<'} 0`, `${polyStr(AC)} ${sg > 0 ? '>' : '<'} 0`, (m) => sg * at(AC, m) > EPS];
    const sum = (sg) => [sg > 0 ? 'rootsign.sayRight' : 'rootsign.sayLeft', `x₀ ${sg > 0 ? '>' : '<'} α`, '', (m) => sg * at(AB, m) < -EPS];
    const list = { two: [disc], around: [prod(-1)], above: [disc, sum(1), prod(1)], below: [disc, sum(-1), prod(1)] }[P.rel];
    return build(breaks, list);
  }

  // ---------- extrema of a cubic ----------

  // P = { a, b, c, d: parsed, rel: 'two'|'none'|'around'|'positive' }
  function cubicExtrema(P) {
    const [a, b, c] = [P.a, P.b, P.c].map(lin);
    const D = add(mul(b, b), scale(mul(a, c), -3));
    const ab = mul(a, b);
    const ac = mul(a, c);
    const breaks = [a, b, c, D].flatMap(roots);
    const has = (m) => !zero(at(a, m)) && at(D, m) > EPS;
    const two = ['extrema.sayTwo', 'a ≠ 0, Δ′ > 0', `Δ′ = ${polyStr(D)} > 0`, has];
    if (P.rel === 'two') return build(breaks, [two]);
    if (P.rel === 'around') return build(breaks, [['extrema.sayAround', 'a·c < 0', `${polyStr(ac)} < 0`, (m) => at(ac, m) < -EPS]]);
    if (P.rel === 'positive') {
      return build(breaks, [two, ['extrema.saySum', '−2b/(3a) > 0', '', (m) => at(ab, m) < -EPS], ['extrema.sayProd', 'c/(3a) > 0', '', (m) => at(ac, m) > EPS]]);
    }
    return build(breaks, [
      ['extrema.sayFlat', 'a ≠ 0, Δ′ ≤ 0', `Δ′ = ${polyStr(D)} ≤ 0`, (m) => !zero(at(a, m)) && at(D, m) <= EPS],
      ['extrema.sayLine', 'a = 0, b = 0', '', (m) => zero(at(a, m)) && zero(at(b, m))],
    ], { join: 'or' });
  }

  // ---------- extrema of ax⁴ + bx² + c ----------

  // P = { a, b, c: parsed, rel: 'three'|'one'|'oneMin'|'oneMax' }
  function quartic(P) {
    const [a, b] = [P.a, P.b].map(lin);
    const ab = mul(a, b);
    const breaks = [a, b].flatMap(roots);
    const three = (m) => at(ab, m) < -EPS;
    const single = (sg) => (m) => sg * at(a, m) >= -EPS && sg * at(b, m) >= -EPS && !(zero(at(a, m)) && zero(at(b, m)));
    if (P.rel === 'three') return build(breaks, [['quartic.sayThree', 'a·b < 0', `${polyStr(ab)} < 0`, three]]);
    const min = ['quartic.sayMin', 'a ≥ 0, b ≥ 0', '', single(1)];
    const max = ['quartic.sayMax', 'a ≤ 0, b ≤ 0', '', single(-1)];
    return build(breaks, P.rel === 'oneMin' ? [min] : P.rel === 'oneMax' ? [max] : [min, max], { join: 'or' });
  }

  // ---------- smallest / largest value of a parabola on [p; q] ----------

  function extreme(P, m, sign) {
    const [a, b, c] = [P.a, P.b, P.c].map((e) => e.a * m + e.b);
    const f = (x) => a * x * x + b * x + c;
    const xs = [P.p, P.q];
    const xv = -b / (2 * a);
    if (Math.abs(a) > EPS && xv > P.p && xv < P.q) xs.push(xv);
    return xs.reduce((best, x) => (sign * f(x) < sign * f(best) ? x : best), P.p);
  }
  const valueAt = (P, m, x) => (P.a.a * m + P.a.b) * x * x + (P.b.a * m + P.b.b) * x + (P.c.a * m + P.c.b);

  // P = { a, b, c: parsed, p, q, k: numbers, rel: 'minGe'|'minEq'|'maxLe'|'maxEq' }
  function minMax(P) {
    const [a, b, c] = [P.a, P.b, P.c].map(lin);
    const sign = P.rel.startsWith('min') ? 1 : -1;
    const atX = (x) => add(add(scale(a, x * x), scale(b, x)), add(c, [-P.k]));
    const vertex = add(scale(mul(a, add(c, [-P.k])), 4), scale(mul(b, b), -1));
    const breaks = [a, atX(P.p), atX(P.q), vertex, add(scale(a, 2 * P.p), b), add(scale(a, 2 * P.q), b)].flatMap(roots);
    const val = (m) => valueAt(P, m, extreme(P, m, sign));
    const gap = (m) => sign * (val(m) - P.k);
    const name = sign > 0 ? 'min f' : 'max f';
    const k = S.frac(P.k);
    const [ok, notOk] = sign > 0 ? ['≥', '≤'] : ['≤', '≥'];
    const end = (x, key) => [key, `f(${S.frac(x)}) ${ok} ${k}`, `${polyStr(add(atX(x), [P.k]))} ${ok} ${k}`, (m) => sign * at(atX(x), m) >= -1e-7];
    if (P.rel === 'minEq' || P.rel === 'maxEq') {
      return build(breaks, [
        ['minmax.sayBound', `${name} ${ok} ${k}`, '', (m) => gap(m) >= -1e-7],
        ['minmax.sayReach', `${name} ${notOk} ${k}`, '', (m) => gap(m) <= 1e-7],
      ]);
    }
    const inner = (m) => {
      const x = extreme(P, m, sign);
      return x === P.p || x === P.q || sign * (valueAt(P, m, x) - P.k) >= -1e-7;
    };
    return build(breaks, [end(P.p, 'minmax.sayLeft'), end(P.q, 'minmax.sayRight'), ['minmax.sayVertex', `f(x₀) ${ok} ${k}, x₀ ∈ (${S.frac(P.p)}; ${S.frac(P.q)})`, '', inner]]);
  }

  // ---------- monotonic (ax + b)/(cx + d) ----------

  // P = { a, b, c, d: parsed, rel: 'inc'|'dec', domain: 'each'|'right'|'left', alpha }
  function rationalMono(P) {
    const [a, b, c, d] = [P.a, P.b, P.c, P.d].map(lin);
    const sg = P.rel === 'inc' ? 1 : -1;
    const D = add(mul(a, d), scale(mul(b, c), -1));
    const edge = add(scale(c, P.alpha), d);
    const pole = mul(c, edge);
    const breaks = [D, c, edge].flatMap(roots);
    const op = sg > 0 ? '>' : '<';
    const list = [['rational.sayDeriv', `ad − bc ${op} 0`, `${polyStr(D)} ${op} 0`, (m) => sg * at(D, m) > EPS]];
    if (P.domain !== 'each') {
      const side = P.domain === 'right' ? 1 : -1;
      list.push(['rational.sayPole', `−d/c ${side > 0 ? '≤' : '≥'} ${S.frac(P.alpha)}`, '', (m) => side * at(pole, m) >= -EPS]);
    }
    return build(breaks, list);
  }

  // ---------- line y = kx + n(m) against y = (ax + b)/(cx + d) ----------

  // P = { a, b, c, d, k: numbers (c ≠ 0, ad ≠ bc), n: parsed, rel: 'two'|'one'|'none'|'branches' }
  function hyperbolaLine(P) {
    const n = lin(P.n);
    const A = [P.k * P.c];
    const B = add(scale(n, P.c), [P.k * P.d - P.a]);
    const C = add(scale(n, P.d), [-P.b]);
    const D = add(mul(B, B), scale(mul(A, C), -4));
    const pole = -P.d / P.c;
    const atPole = add(add(scale(A, pole * pole), scale(B, pole)), C);
    const side = mul(A, atPole);
    const breaks = [B, C, D, side].flatMap(roots);
    const xs = (m) => roots([at(C, m), at(B, m), at(A, m)]);
    const count = (m) => {
      if (zero(at(A, m))) return xs(m).length;
      const disc = at(D, m);
      return Math.abs(disc) < 1e-7 ? 1 : disc > 0 ? 2 : 0;
    };
    let res;
    if (P.rel === 'branches') {
      res = build(breaks, [['hyper.sayBranches', 'a′·g(−d/c) < 0', '', (m) => at(side, m) < -EPS]]);
    } else {
      const want = { two: 2, one: 1, none: 0 }[P.rel];
      const op = { two: '>', one: '=', none: '<' }[P.rel];
      const text = P.k ? [`Δ ${op} 0`, `${polyStr(D)} ${op} 0`] : [T('level.label', { n: want }), ''];
      res = build(breaks, [['hyper.say.' + P.rel, ...text, (m) => count(m) === want]]);
    }
    return Object.assign(res, { quad: [A, B, C], xs });
  }

  // ---------- base^(2x) + p·base^x + q = 0 ----------

  const positive = (p, q) => roots([q, p, 1]).filter((t) => t > 1e-9);

  // P = { base: number, p, q: parsed, k }
  function exponential(P) {
    const [p, q] = [P.p, P.q].map(lin);
    const D = add(mul(p, p), scale(q, -4));
    const breaks = [p, q, D].flatMap(roots);
    const count = (m) => {
      const disc = at(D, m);
      if (Math.abs(disc) < 1e-7) return -at(p, m) / 2 > 1e-7 ? 1 : 0;
      return positive(at(p, m), zero(at(q, m)) ? 0 : at(q, m)).length;
    };
    return byCount(breaks, count, P.k);
  }

  // ---------- √(ax + b) = x + n ----------

  // With u = x + n ≥ 0 the equation is u² − au + (an − b) = 0.
  function radicalRoots(a, b, n) {
    let C = a * n - b;
    if (zero(C)) C = 0;
    const D = a * a - 4 * C;
    const us = Math.abs(D) < 1e-7 ? [a / 2] : roots([C, -a, 1]);
    return us.filter((u) => u >= -1e-9).map((u) => u - n);
  }

  // P = { a, b: numbers, n: parsed, k }
  function radical(P) {
    const n = lin(P.n);
    const C = add(scale(n, P.a), [-P.b]);
    const D = add([P.a * P.a], scale(C, -4));
    return byCount([C, D].flatMap(roots), (m) => radicalRoots(P.a, P.b, at(n, m)).length, P.k);
  }

  // ---------- circle radius r1 at O against circle radius r2 at (p, q) ----------

  // P = { p, q: parsed, r1, r2: positive numbers, rel: 'two'|'tangent'|'apart'|'inside' }
  function twoCircles(P) {
    const [p, q] = [P.p, P.q].map(lin);
    const d2 = add(mul(p, p), mul(q, q));
    const sum = (P.r1 + P.r2) ** 2;
    const dif = (P.r1 - P.r2) ** 2;
    const breaks = [add(d2, [-sum]), add(d2, [-dif])].flatMap(roots);
    const v = (m) => at(d2, m);
    const ds = polyStr(d2);
    const [s, f] = [S.frac(sum), S.frac(dif)];
    const lists = {
      two: [['circles.sayNear', 'd < R + r', `${ds} < ${s}`, (m) => v(m) < sum - 1e-7], ['circles.sayNotIn', 'd > |R − r|', `${ds} > ${f}`, (m) => v(m) > dif + 1e-7]],
      tangent: [['circles.sayOuter', 'd = R + r', `${ds} = ${s}`, (m) => zero(v(m) - sum)], ['circles.sayInner', 'd = |R − r| > 0', `${ds} = ${f}`, (m) => dif > 0 && zero(v(m) - dif)]],
      apart: [['circles.sayApart', 'd > R + r', `${ds} > ${s}`, (m) => v(m) > sum + 1e-7]],
      inside: [['circles.sayInside', 'd < |R − r|', `${ds} < ${f}`, (m) => v(m) < dif - 1e-7]],
    };
    return build(breaks, lists[P.rel], { join: P.rel === 'tangent' ? 'or' : 'and' });
  }

  // ---------- line y = kx + n(m) against x²/A + y²/B = 1 ----------

  // P = { A, B: positive numbers, k: number, n: parsed, rel: 'two'|'tangent'|'none'|'meet' }
  function ellipseLine(P) {
    const n = lin(P.n);
    const s = P.A * P.k * P.k + P.B; // tangent exactly when n² = s
    const r = Math.sqrt(s);
    const breaks = [add(n, [r]), add(n, [-r])].flatMap(roots);
    const v = (m) => at(n, m);
    const ns = polyStr(n);
    const rs = S.frac(r);
    const ms = S.frac(-r);
    const lists = {
      two: [['circle.sayAbove', `${ns} > ${ms}`, '', (m) => v(m) > -r + 1e-7], ['circle.sayBelow', `${ns} < ${rs}`, '', (m) => v(m) < r - 1e-7]],
      meet: [['circle.sayAbove', `${ns} ≥ ${ms}`, '', (m) => v(m) >= -r - 1e-7], ['circle.sayBelow', `${ns} ≤ ${rs}`, '', (m) => v(m) <= r + 1e-7]],
      tangent: [['circle.sayTan1', `${ns} = ${ms}`, '', (m) => zero(v(m) + r)], ['circle.sayTan2', `${ns} = ${rs}`, '', (m) => zero(v(m) - r)]],
      none: [['circle.sayOut1', `${ns} < ${ms}`, '', (m) => v(m) < -r - 1e-7], ['circle.sayOut2', `${ns} > ${rs}`, '', (m) => v(m) > r + 1e-7]],
    };
    return Object.assign(build(breaks, lists[P.rel], { join: P.rel === 'two' || P.rel === 'meet' ? 'and' : 'or' }), { s });
  }

  const api = { rootSigns, cubicExtrema, quartic, minMax, extreme, valueAt, rationalMono, hyperbolaLine, exponential, positive, radical, radicalRoots, twoCircles, ellipseLine };
  if (node) module.exports = api;
  else root.MoreProblems = api;
})(this);
