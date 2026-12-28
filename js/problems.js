// Exact solvers for the quadratic, root-counting, monotonicity, line/circle and
// trigonometry problems. All return the same shape the UI reads:
// { relSym, relWords, atoms, solution, condSet, criticals, answerExpr }.
// Works in the browser and in node.
(function (root) {
  'use strict';

  const S = typeof module !== 'undefined' && module.exports ? require('./solver.js') : root.Solver;
  const T = (k, p) => (typeof I18n !== 'undefined' ? I18n.t(k, p) : k);
  const EPS = 1e-9;
  const snap = (x) => (Math.abs(x - Math.round(x)) < EPS ? Math.round(x) : x);

  // ---------- polynomials in m: [c0, c1, c2] ----------

  const lin = (e) => [e.b, e.a];
  const add = (p, q) => Array.from({ length: Math.max(p.length, q.length) }, (_, i) => (p[i] || 0) + (q[i] || 0));
  const scale = (p, k) => p.map((c) => c * k);
  const mul = (p, q) => {
    const out = new Array(p.length + q.length - 1).fill(0);
    p.forEach((a, i) => q.forEach((b, j) => (out[i + j] += a * b)));
    return out;
  };
  const at = (p, m) => p.reduceRight((acc, c) => acc * m + c, 0);

  // Real roots of c0 + c1·t + c2·t², ascending. A constant polynomial has none.
  function roots(p) {
    const [c = 0, b = 0, a = 0] = p;
    if (Math.abs(a) < EPS) return Math.abs(b) < EPS ? [] : [snap(-c / b)];
    let D = b * b - 4 * a * c;
    if (Math.abs(D) < EPS * Math.max(1, b * b)) D = 0;
    if (D < 0) return [];
    if (D === 0) return [snap(-b / (2 * a))];
    return [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)].map(snap).sort((x, y) => x - y);
  }

  function polyStr(p, v = 'm', fmt = S.frac) {
    let s = '';
    for (let i = p.length - 1; i >= 0; i--) {
      const c = p[i];
      if (Math.abs(c) < EPS) continue;
      const power = i === 0 ? '' : i === 1 ? v : v + (i === 2 ? '²' : '³');
      const mag = Math.abs(c);
      let k = fmt(mag);
      if (power) k = Math.abs(mag - 1) < EPS ? '' : k.includes('/') ? `(${k})` : k;
      s += s ? (c < 0 ? ' − ' : ' + ') : c < 0 ? '−' : '';
      s += k + power;
    }
    return s || '0';
  }

  // Readable polynomial in x from parsed coefficients: [[expr, 'x²'], ...].
  function formula(terms) {
    let out = '';
    for (const [e, x] of terms) {
      if (!e.a && !e.b) continue;
      let body = S.linStr(e.a, e.b);
      const sum = e.a && e.b;
      const neg = !sum && body.startsWith('−');
      if (neg) body = body.slice(1);
      if (sum && x) body = `(${body})`;
      if (body === '1' && x) body = '';
      out += out ? (neg ? ' − ' : ' + ') : neg ? '−' : '';
      out += body + x;
    }
    return out || '0';
  }

  // Interval set of all t where pred(t) holds, given every point where its truth can change.
  function regions(breaks, pred) {
    const b = [...breaks].filter(Number.isFinite).sort((x, y) => x - y).filter((x, i, a) => !i || x - a[i - 1] > 1e-7);
    const out = [];
    const open = (lo, hi, probe) => pred(probe) && out.push({ lo, hi, loC: false, hiC: false });
    if (!b.length) open(-Infinity, Infinity, 0.12345);
    else {
      open(-Infinity, b[0], b[0] - 1);
      b.forEach((x, i) => {
        if (pred(x)) out.push({ lo: x, hi: x, loC: true, hiC: true });
        const next = b[i + 1];
        if (next === undefined) open(x, Infinity, x + 1);
        else open(x, next, (x + next) / 2);
      });
    }
    return S.union(out, []);
  }

  const gt = (v, strict) => (strict ? v > EPS : v >= -EPS);

  function finish(res) {
    const crit = [];
    for (const set of [res.solution, ...res.atoms.map((a) => a.set)]) {
      for (const iv of set) for (const x of [iv.lo, iv.hi]) if (Number.isFinite(x)) crit.push(x);
    }
    res.criticals = crit.sort((x, y) => x - y).filter((x, i, a) => !i || x - a[i - 1] > 1e-7);
    res.condSet = res.solution;
    return res;
  }

  // An atom is one m-axis track and one step card.
  function atom(tag, say, set, lines, why = '') {
    const result = `m ∈ ${S.setStr(set)}`;
    return { tag, say, why, set, lines: [...lines, result], label: `${lines[0]}  ⇔  ${result}` };
  }

  const AND = () => ` ${T('scene.AND')} `;
  const OR = () => ` ${T('scene.OR')} `;

  // ---------- 1. sign of ax² + bx + c for all x ----------

  const QUAD_OPS = { gt: '> 0', ge: '≥ 0', lt: '< 0', le: '≤ 0' };

  // P = { a, b, c: parsed linear expressions in m, rel: 'gt' | 'ge' | 'lt' | 'le' }
  function quadratic(P) {
    const sign = P.rel[0] === 'g' ? 1 : -1;
    const strict = P.rel[1] === 't';
    const [a, b, c] = [P.a, P.b, P.c].map(lin);
    const D = add(mul(b, b), scale(mul(a, c), -4));
    const lead = (m) => sign * at(a, m) > EPS;
    const noRoots = (m) => (strict ? at(D, m) < -EPS : at(D, m) <= EPS);
    const flat = (m) => Math.abs(at(a, m)) <= EPS && Math.abs(at(b, m)) <= EPS && gt(sign * at(c, m), strict);
    const breaks = [a, b, c, D].flatMap(roots);

    const aOp = sign > 0 ? '> 0' : '< 0';
    const dOp = strict ? '< 0' : '≤ 0';
    const atoms = [
      atom('①', T(sign > 0 ? 'quad.sayUp' : 'quad.sayDown'), regions(breaks, lead), [`a ${aOp}`, `${polyStr(a)} ${aOp}`], T('quad.whyA')),
      atom('②', T(strict ? 'quad.sayMiss' : 'quad.sayTouch'), regions(breaks, noRoots), [`Δ ${dOp}`, `Δ = ${polyStr(D)} ${dOp}`], T(strict ? 'quad.whyLt' : 'quad.whyLe')),
    ];
    const extra = regions(breaks, flat);
    if (extra.length) atoms.push(atom('③', T('quad.sayFlat'), extra, ['a = 0, b = 0', `c ${QUAD_OPS[P.rel]}`], T('quad.whyFlat')));

    return finish({
      atoms,
      solution: regions(breaks, (m) => (lead(m) && noRoots(m)) || flat(m)),
      relSym: `f(x) ${QUAD_OPS[P.rel]}, ∀x`,
      relWords: T('quad.words.' + P.rel),
      answerExpr: `①${AND()}②${extra.length ? OR() + '③' : ''}`,
      D, a,
    });
  }

  // ---------- level sets: how many x reach height y ----------

  // Shared by root counting and trig: rhs = α·m + β crosses the graph count(y) times.
  function levelProblem(P, levels, count) {
    const { a: al, b: be } = P.rhs;
    const near = (y) => levels.find((l) => Math.abs(l - y) < 1e-7) ?? y;
    const countAt = (m) => count(near(al * m + be));
    const breaks = levels.map((y) => snap((y - be) / al));

    const present = new Set([P.k]);
    const sorted = [...new Set(breaks)].sort((x, y) => x - y);
    sorted.forEach((x, i) => {
      present.add(countAt(x));
      present.add(countAt(i ? (x + sorted[i - 1]) / 2 : x - 1));
      if (i === sorted.length - 1) present.add(countAt(x + 1));
    });

    const atoms = [...present].sort((x, y) => x - y).map((n, i) => {
      const set = regions(breaks, (m) => countAt(m) === n);
      const result = `m ∈ ${S.setStr(set)}`;
      return { tag: '①②③④⑤⑥⑦⑧⑨⑩'[i] || String(i + 1), n, say: T('level.say', { n }), why: '', set, lines: [result], label: T('level.label', { n }) + `  ${result}` };
    });
    return { atoms, countAt, solution: atoms.find((x) => x.n === P.k).set, answerExpr: T('level.label', { n: P.k }) };
  }

  const uniq = (xs) => [...xs].sort((x, y) => x - y).filter((x, i, a) => !i || x - a[i - 1] > 1e-6);

  // ---------- 2. number of roots of f(x) = rhs, |f(x)| = rhs or f(|x|) = rhs ----------

  // x values where the chosen shape of ax² + bx + c equals y.
  function shapeRoots({ a, b, c, shape }, y) {
    const f = (level) => roots([c - level, b, a]);
    if (shape === 'abs') {
      if (y < -EPS) return [];
      return uniq(y <= EPS ? f(0) : [...f(y), ...f(-y)]);
    }
    if (shape === 'inner') return uniq(f(y).filter((t) => t > -1e-7).flatMap((t) => (t < 1e-7 ? [0] : [-t, t])));
    return f(y);
  }

  function shapeAt({ a, b, c, shape }, x) {
    const t = shape === 'inner' ? Math.abs(x) : x;
    const v = a * t * t + b * t + c;
    return shape === 'abs' ? Math.abs(v) : v;
  }

  // P = { a, b, c: numbers (a ≠ 0), shape: 'plain'|'abs'|'inner', rhs: parsed, k }
  function rootCount(P) {
    const { a, b, c, shape } = P;
    const vertex = snap(c - (b * b) / (4 * a));
    const levels = shape === 'abs' ? [0, Math.abs(vertex)] : shape === 'inner' ? [c, vertex] : [vertex];
    const res = levelProblem(P, levels, (y) => shapeRoots(P, y).length);
    const f = polyStr([c, b, a], 'x');
    const lhs = shape === 'abs' ? `|${f}|` : shape === 'inner' ? polyStr([c, 0, a], 'x') : f;
    const inner = shape === 'inner' && b ? `${polyStr([0, 0, a], 'x')} ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : S.frac(Math.abs(b))}|x|${c ? (c < 0 ? ' − ' : ' + ') + S.frac(Math.abs(c)) : ''}` : lhs;
    const eq = `${inner} = ${S.linStr(P.rhs.a, P.rhs.b)}`;
    return finish({ ...res, eq, relSym: T('level.sym', { n: P.k }), relWords: T('level.words', { n: P.k }) });
  }

  // ---------- 3. cubic monotonic on ℝ or on a half line ----------

  // P = { a, b, c, d: parsed, rel: 'inc'|'dec', domain: 'all'|'right'|'left', alpha }
  function monotonic(P) {
    const sign = P.rel === 'inc' ? 1 : -1;
    const [a, b, c] = [P.a, P.b, P.c].map(lin);
    // y' = A x² + B x + C, oriented so that we always want y' ≥ 0
    const A = scale(a, 3 * sign);
    const B = scale(b, 2 * sign);
    const C = scale(c, sign);
    const D = add(mul(B, B), scale(mul(A, C), -4));
    const half = P.domain !== 'all';
    const mirror = P.domain === 'left' ? -1 : 1; // x → −x turns (−∞; α) into (−α; +∞)
    const alpha = half ? P.alpha * mirror : 0;
    const Bm = scale(B, mirror);
    const qa = add(add(scale(A, alpha * alpha), scale(Bm, alpha)), C);
    const vx = add(scale(A, 2 * alpha), Bm);
    const breaks = [A, B, C, D, qa, vx].flatMap(roots);

    // y' is never negative (and not identically zero)
    const never = (m) => {
      const x = at(A, m);
      if (x > EPS) return at(D, m) <= EPS;
      return Math.abs(x) <= EPS && Math.abs(at(B, m)) <= EPS && at(C, m) > EPS;
    };
    // y' does go negative somewhere, but only outside the interval
    const outside = (m) => {
      if (!half || never(m)) return false;
      const x = at(A, m);
      if (x > EPS) return at(vx, m) >= -EPS && at(qa, m) >= -EPS;
      return Math.abs(x) <= EPS && at(Bm, m) > EPS && at(qa, m) >= -EPS;
    };

    const show = (p) => polyStr(scale(p, sign));
    const need = sign > 0 ? '≥ 0' : '≤ 0';
    const lead = sign > 0 ? 'a > 0' : 'a < 0';
    const dText = `Δ′ = ${polyStr(scale(D, 0.25))} ≤ 0`;
    const atoms = [atom('①', T(sign > 0 ? 'mono.sayNeverNeg' : 'mono.sayNeverPos'), regions(breaks, never), [`${lead}, Δ′ ≤ 0`, dText], T('mono.whyNever'))];
    if (half) {
      const side = P.domain === 'right' ? '≤' : '≥';
      atoms.push(atom('②', T('mono.sayOutside'), regions(breaks, outside), [
        `y′(${S.frac(P.alpha)}) ${need}, x₀ ${side} ${S.frac(P.alpha)}`,
        `y′(${S.frac(P.alpha)}) = ${show(qa)} ${need}`,
      ], T('mono.whyOutside')));
    }

    const dom = P.domain === 'all' ? 'ℝ' : P.domain === 'right' ? `(${S.frac(P.alpha)}; +∞)` : `(−∞; ${S.frac(P.alpha)})`;
    return finish({
      atoms,
      solution: regions(breaks, (m) => never(m) || outside(m)),
      relSym: T(sign > 0 ? 'mono.symInc' : 'mono.symDec', { dom }),
      relWords: T(sign > 0 ? 'mono.wordsInc' : 'mono.wordsDec', { dom }),
      answerExpr: half ? `①${OR()}②` : '①',
      dom,
    });
  }

  // ---------- 4. line Ax + By + C(m) = 0 against a circle ----------

  // P = { p, q: parsed centre, r, A, B: numbers, C: parsed, rel: 'two'|'tangent'|'none'|'meet' }
  function lineCircle(P) {
    const L = add(add(scale(lin(P.p), P.A), scale(lin(P.q), P.B)), lin(P.C));
    const R = snap(P.r * Math.hypot(P.A, P.B));
    const lo = add(L, [R]); // L + R
    const hi = add(L, [-R]); // L − R
    const sq = add(mul(L, L), [-R * R]);
    const breaks = [lo, hi, sq].flatMap(roots);
    const set = (pred) => regions(breaks, pred);
    const Ls = polyStr(L);
    const rs = S.frac(R);
    const mk = (tag, say, pred, text) => atom(tag, say, set(pred), [text], T('circle.why'));
    const v = (m) => at(L, m);
    const zero = (x) => Math.abs(x) < 1e-7;

    let atoms;
    let pred;
    let join = AND();
    if (P.rel === 'two' || P.rel === 'meet') {
      const s = P.rel === 'two';
      const inLo = (m) => gt(v(m) + R, s);
      const inHi = (m) => gt(R - v(m), s);
      atoms = [
        mk('①', T('circle.sayAbove'), inLo, `${Ls} ${s ? '>' : '≥'} ${S.frac(-R)}`),
        mk('②', T('circle.sayBelow'), inHi, `${Ls} ${s ? '<' : '≤'} ${rs}`),
      ];
      pred = (m) => inLo(m) && inHi(m);
    } else if (P.rel === 'tangent') {
      join = OR();
      const t1 = (m) => zero(v(m) + R);
      const t2 = (m) => zero(v(m) - R);
      atoms = [mk('①', T('circle.sayTan1'), t1, `${Ls} = ${S.frac(-R)}`), mk('②', T('circle.sayTan2'), t2, `${Ls} = ${rs}`)];
      pred = (m) => t1(m) || t2(m);
    } else {
      join = OR();
      const o1 = (m) => v(m) < -R - 1e-7;
      const o2 = (m) => v(m) > R + 1e-7;
      atoms = [mk('①', T('circle.sayOut1'), o1, `${Ls} < ${S.frac(-R)}`), mk('②', T('circle.sayOut2'), o2, `${Ls} > ${rs}`)];
      pred = (m) => o1(m) || o2(m);
    }

    const op = { two: '<', tangent: '=', none: '>', meet: '≤' }[P.rel];
    return finish({
      atoms,
      solution: set(pred),
      relSym: `d(I, Δ) ${op} R`,
      relWords: T('circle.words.' + P.rel),
      answerExpr: `①${join}②`,
      L, R,
    });
  }

  // ---------- 5. roots of sin(ωx) = rhs or cos(ωx) = rhs on an interval ----------

  // All roots, in units of π. x0, x1 are also in units of π.
  function trigRoots({ fn, w, x0, x1, loC, hiC }, y) {
    if (y < -1 - EPS || y > 1 + EPS) return [];
    const u = Math.max(-1, Math.min(1, y));
    const bases = fn === 'sin' ? [Math.asin(u), Math.PI - Math.asin(u)] : [Math.acos(u), -Math.acos(u)];
    const out = [];
    for (const base of bases) {
      const t = base / Math.PI;
      for (let n = Math.floor((x0 * w - t) / 2) - 1; n <= Math.ceil((x1 * w - t) / 2) + 1; n++) {
        const x = (t + 2 * n) / w;
        const okLo = Math.abs(x - x0) < 1e-6 ? loC : x > x0;
        const okHi = Math.abs(x - x1) < 1e-6 ? hiC : x < x1;
        if (okLo && okHi) out.push(x);
      }
    }
    return uniq(out);
  }

  // P = { fn: 'sin'|'cos', w: positive integer, x0, x1, loC, hiC, rhs: parsed, k }
  function trig(P) {
    const f = (x) => snap(Math[P.fn](P.w * x * Math.PI));
    const res = levelProblem(P, [-1, 1, f(P.x0), f(P.x1)], (y) => trigRoots(P, y).length);
    const pi = (v) => (v === 0 ? '0' : v === 1 ? 'π' : v === -1 ? '−π' : S.frac(v).replace(/^(−?)(\d+)(\/\d+)?$/, (_, s, n, d) => `${s}${n === '1' ? '' : n}π${d || ''}`));
    const dom = `${P.loC ? '[' : '('}${pi(P.x0)}; ${pi(P.x1)}${P.hiC ? ']' : ')'}`;
    const eq = `${P.fn} ${P.w === 1 ? '' : P.w}x = ${S.linStr(P.rhs.a, P.rhs.b)}`;
    return finish({ ...res, eq, dom, pi, relSym: T('level.sym', { n: P.k }), relWords: T('level.words', { n: P.k }) });
  }

  const api = { quadratic, rootCount, monotonic, lineCircle, trig, shapeRoots, shapeAt, trigRoots, regions, roots, polyStr, formula, at, lin, add, scale, mul, atom, finish };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Problems = api;
})(this);
