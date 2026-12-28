// Modules: cubic and quartic extrema, max/min on an interval, rational functions, hyperbola and line.
(function () {
  'use strict';

  const { graph, define, preset: P, row, at, badge, caption, span, C, rgba, clamp, dec } = window.Kit;
  const t = I18n.t;
  const M = window.MoreProblems;
  const linear = (read, keys) => Object.fromEntries(keys.map((k) => [k, read.linear(k)]));
  const poly = (terms) => Problems.formula(terms);

  define({
    id: 'extrema',
    group: 'calculus',
    rows: [row('a', 'x³'), row('b', 'x²'), row('c', 'x'), row('d')],
    rels: [['two', '2'], ['none', '0'], ['around', 'x₁<0<x₂'], ['positive', '0<x₁<x₂']],
    presets: [
      P('extremaTwo', 'x³ − 3mx² + (3m+6)x', { a: '1', b: '-3m', c: '3m+6', d: '0', rel: 'two' }),
      P('extremaSide', 'x³ − 3x² + mx + 1', { a: '1', b: '-3', c: 'm', d: '1', rel: 'around' }),
    ],
    solve(state, read) {
      const Q = { ...linear(read, ['a', 'b', 'c', 'd']), rel: state.rel };
      const R = M.cubicExtrema(Q);
      const view = graph({
        xr: [-5, 5],
        yr: [-12, 14],
        draw(g, s, m) {
          const [a, b, c, d] = [Q.a, Q.b, Q.c, Q.d].map((e) => at(e, m));
          const f = (x) => ((a * x + b) * x + c) * x + d;
          g.curve(f, () => C.A);
          const D = b * b - 3 * a * c;
          const xs = Math.abs(a) > 1e-9 ? (D > 1e-9 ? [(-b - Math.sqrt(D)) / (3 * a), (-b + Math.sqrt(D)) / (3 * a)] : []) : b ? [-c / (2 * b)] : [];
          for (const x of xs) {
            g.line(x, 0, x, f(x), rgba(C.inter, 0.7), { dash: [3, 4] });
            g.dot(x, f(x), C.inter, { r: 6 });
          }
          badge(s, t('extrema.count', { n: xs.length }));
        },
      });
      return { R, view, args: { f: span('A', `y = ${poly([[Q.a, 'x³'], [Q.b, 'x²'], [Q.c, 'x'], [Q.d, '']])}`) } };
    },
  });

  define({
    id: 'quartic',
    group: 'calculus',
    rows: [row('a', 'x⁴'), row('b', 'x²'), row('c')],
    rels: [['three', '3'], ['one', '1'], ['oneMin', '1 min'], ['oneMax', '1 max']],
    presets: [
      P('quarticThree', 'x⁴ − 2mx² + 1', { a: '1', b: '-2m', c: '1', rel: 'three' }),
      P('quarticOne', '(m−1)x⁴ + mx² + 2', { a: 'm-1', b: 'm', c: '2', rel: 'oneMin' }),
    ],
    solve(state, read) {
      const Q = { ...linear(read, ['a', 'b', 'c']), rel: state.rel };
      const R = M.quartic(Q);
      const view = graph({
        xr: [-3.5, 3.5],
        yr: [-8, 10],
        draw(g, s, m) {
          const [a, b, c] = [Q.a, Q.b, Q.c].map((e) => at(e, m));
          const f = (x) => a * x ** 4 + b * x * x + c;
          g.curve(f, () => C.A);
          const flat = Math.abs(a) < 1e-9 && Math.abs(b) < 1e-9;
          const xs = flat ? [] : a * b < -1e-9 ? [-Math.sqrt(-b / (2 * a)), 0, Math.sqrt(-b / (2 * a))] : [0];
          for (const x of xs) g.dot(x, f(x), C.inter, { r: 6 });
          badge(s, t('extrema.count', { n: xs.length }));
        },
      });
      return { R, view, args: { f: span('A', `y = ${poly([[Q.a, 'x⁴'], [Q.b, 'x²'], [Q.c, '']])}`) } };
    },
  });

  define({
    id: 'minmax',
    group: 'calculus',
    rows: [row('a', 'x²'), row('b', 'x'), row('c'), { name: 'x ∈', color: 'B', items: ['[', { input: 'p' }, ';', { input: 'q' }, ']'] }, row('k', '', 'B')],
    rels: [['minGe', 'min ≥ k'], ['minEq', 'min = k'], ['maxLe', 'max ≤ k'], ['maxEq', 'max = k']],
    presets: [
      P('minGe', 'min (x² − 2mx + 2) ≥ 1, [0; 2]', { a: '1', b: '-2m', c: '2', p: '0', q: '2', k: '1', rel: 'minGe' }),
      P('maxEq', 'max (x² − 2x + m) = 5, [0; 3]', { a: '1', b: '-2', c: 'm', p: '0', q: '3', k: '5', rel: 'maxEq' }),
    ],
    solve(state, read) {
      const Q = { ...linear(read, ['a', 'b', 'c']), p: read.number('p'), q: read.number('q'), k: read.number('k'), rel: state.rel };
      if (!(Q.q > Q.p)) read.fail(['p', 'q'], t('err.order'));
      const R = M.minMax(Q);
      const sign = state.rel.startsWith('min') ? 1 : -1;
      const pad = Math.max(2, (Q.q - Q.p) * 0.6);
      const view = graph({
        xr: [Q.p - pad, Q.q + pad],
        yr: [Math.min(-3, Q.k - 7), Math.max(8, Q.k + 6)],
        focus: (m) => { const x = M.extreme(Q, m, sign); return [x, M.valueAt(Q, m, x)]; },
        draw(g, s, m) {
          const f = (x) => M.valueAt(Q, m, x);
          s.ctx.fillStyle = rgba(C.accent, 0.08);
          s.ctx.fillRect(g.X(Q.p), g.box.y, g.X(Q.q) - g.X(Q.p), g.box.h);
          g.curve(f, () => C.validity, { width: 1.5, glow: 0 });
          g.curve(f, () => C.A, { from: Q.p, to: Q.q });
          g.line(g.x0, Q.k, g.x1, Q.k, C.B, { width: 2, glow: 10, dash: [8, 5] });
          const x = M.extreme(Q, m, sign);
          g.dot(Q.p, f(Q.p), C.A);
          g.dot(Q.q, f(Q.q), C.A);
          g.line(x, 0, x, f(x), rgba(C.inter, 0.7), { dash: [3, 4] });
          g.dot(x, f(x), C.inter, { r: 7 });
          badge(s, `${sign > 0 ? 'min' : 'max'} = ${dec(f(x))}`);
          caption(s, `k = ${dec(Q.k)}`, C.B);
        },
      });
      const f = `f(x) = ${poly([[Q.a, 'x²'], [Q.b, 'x'], [Q.c, '']])}`;
      return { R, view, args: { f: span('A', f), dom: span('B', `[${Solver.frac(Q.p)}; ${Solver.frac(Q.q)}]`), k: span('B', Solver.frac(Q.k)) } };
    },
  });

  // both branches of (ax + b)/(cx + d), split at the pole so no line crosses the asymptote
  function hyperbola(g, a, b, c, d, color) {
    const f = (x) => (a * x + b) / (c * x + d);
    const pole = c ? -d / c : null;
    if (pole === null || pole <= g.x0 || pole >= g.x1) g.curve(f, color);
    else {
      g.line(pole, g.y0, pole, g.y1, rgba(C.axis, 0.7), { dash: [5, 5] });
      g.curve(f, color, { from: g.x0, to: pole - 0.004 });
      g.curve(f, color, { from: pole + 0.004, to: g.x1 });
    }
    if (c) g.line(g.x0, a / c, g.x1, a / c, rgba(C.axis, 0.45), { dash: [5, 5] });
  }
  const fraction = (a, b, c, d) => {
    const top = poly([[a, 'x'], [b, '']]);
    const bottom = poly([[c, 'x'], [d, '']]);
    return `y = (${top})/(${bottom})`;
  };

  define({
    id: 'rational',
    group: 'calculus',
    rows: [
      { name: '↑', color: 'A', items: [{ input: 'a' }, 'x +', { input: 'b' }] },
      { name: '↓', color: 'A', items: [{ input: 'c' }, 'x +', { input: 'd' }] },
      { name: 'x ∈', color: 'B', items: [{ select: 'domain', options: [['each', 'D'], ['right', '(α; +∞)'], ['left', '(−∞; α)']] }, 'α =', { input: 'alpha' }] },
    ],
    rels: [['inc', '↗'], ['dec', '↘']],
    presets: [
      P('ratHalf', '(mx+4)/(x+m) ↘ (1; +∞)', { a: 'm', b: '4', c: '1', d: 'm', domain: 'right', alpha: '1', rel: 'dec' }),
      P('ratEach', '(x+m)/(x+2) ↗', { a: '1', b: 'm', c: '1', d: '2', domain: 'each', alpha: '0', rel: 'inc' }),
    ],
    solve(state, read) {
      const Q = { ...linear(read, ['a', 'b', 'c', 'd']), domain: state.domain, rel: state.rel, alpha: 0 };
      if (Q.domain !== 'each') Q.alpha = read.number('alpha');
      const R = M.rationalMono(Q);
      const sign = state.rel === 'inc' ? 1 : -1;
      const view = graph({
        xr: [Q.alpha - 8, Q.alpha + 8],
        yr: [-9, 9],
        focus: () => [Q.alpha, 0],
        draw(g, s, m) {
          const [a, b, c, d] = [Q.a, Q.b, Q.c, Q.d].map((e) => at(e, m));
          const inside = (x) => Q.domain === 'each' || (Q.domain === 'right' ? x > Q.alpha : x < Q.alpha);
          if (Q.domain !== 'each') {
            const from = g.X(Q.domain === 'right' ? Q.alpha : g.x0);
            const to = g.X(Q.domain === 'right' ? g.x1 : Q.alpha);
            s.ctx.fillStyle = rgba(C.accent, 0.08);
            s.ctx.fillRect(from, g.box.y, to - from, g.box.h);
            g.line(Q.alpha, g.y0, Q.alpha, g.y1, rgba(C.accent, 0.8), { dash: [5, 5] });
          }
          const slope = sign * (a * d - b * c);
          hyperbola(g, a, b, c, d, (x) => (!inside(x) ? C.validity : slope > 1e-9 ? C.yes : C.no));
          badge(s, `ad − bc = ${dec(a * d - b * c)}`, slope > 1e-9 ? C.yes : C.no);
        },
      });
      const dom = Q.domain === 'each' ? t('rational.each') : Q.domain === 'right' ? `(${Solver.frac(Q.alpha)}; +∞)` : `(−∞; ${Solver.frac(Q.alpha)})`;
      return { R, view, args: { f: span('A', fraction(Q.a, Q.b, Q.c, Q.d)), dom: span('B', dom) } };
    },
  });

  define({
    id: 'hyper',
    group: 'calculus',
    rows: [
      { name: '↑', color: 'A', items: [{ input: 'a' }, 'x +', { input: 'b' }] },
      { name: '↓', color: 'A', items: [{ input: 'c' }, 'x +', { input: 'd' }] },
      { name: 'y =', color: 'B', items: [{ input: 'k' }, 'x +', { input: 'n' }] },
    ],
    rels: [['two', '2'], ['one', '1'], ['none', '0'], ['branches', 'x₁<x₀<x₂']],
    presets: [
      P('hyperTwo', '(x+1)/(x−1) ∩ y = −x + m', { a: '1', b: '1', c: '1', d: '-1', k: '-1', n: 'm', rel: 'two' }),
      P('hyperNone', '(2x+1)/(x+1) ∩ y = 2x + m', { a: '2', b: '1', c: '1', d: '1', k: '2', n: 'm', rel: 'none' }),
    ],
    solve(state, read) {
      const Q = { a: read.number('a'), b: read.number('b'), c: read.number('c'), d: read.number('d'), k: read.number('k'), n: read.linear('n'), rel: state.rel };
      if (!Q.c) read.fail('c', t('err.cZero'));
      if (!(Q.a * Q.d - Q.b * Q.c)) read.fail('a', t('err.constant'));
      if (!Q.n.a) read.fail('n', t('err.needM'));
      const R = M.hyperbolaLine(Q);
      const [px, py] = [-Q.d / Q.c, Q.a / Q.c];
      const view = graph({
        xr: [px - 8, px + 8],
        yr: [py - 9, py + 9],
        focus: (m) => { const x = R.xs(m)[0] ?? px; return [x, Q.k * x + at(Q.n, m)]; },
        draw(g, s, m) {
          const n = at(Q.n, m);
          hyperbola(g, Q.a, Q.b, Q.c, Q.d, () => C.A);
          g.line(g.x0, Q.k * g.x0 + n, g.x1, Q.k * g.x1 + n, C.B, { width: 2.5, glow: 12 });
          const xs = R.xs(m);
          for (const x of xs) g.dot(x, Q.k * x + n, C.inter, { r: 6 });
          badge(s, t('hyper.count', { n: xs.length }));
        },
      });
      const one = { a: 0, b: 1 };
      const num = (v) => ({ a: 0, b: v });
      const line = `y = ${poly([[num(Q.k), 'x'], [Q.n, '']])}`;
      return { R, view, args: { f: span('A', fraction(num(Q.a), num(Q.b), num(Q.c), num(Q.d))), d: span('B', line) } };
    },
  });
})();
