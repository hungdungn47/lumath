// Modules: signs of quadratic roots, exponential equations, radical equations.
(function () {
  'use strict';

  const { graph, define, preset: P, row, at, badge, caption, span, C, rgba, dec } = window.Kit;
  const t = I18n.t;
  const M = window.MoreProblems;

  define({
    id: 'rootsign',
    group: 'algebra',
    rows: [row('a', 'x²'), row('b', 'x'), row('c'), { name: 'α =', color: 'B', items: [{ input: 'alpha' }] }],
    rels: [['two', 'x₁ ≠ x₂'], ['around', 'x₁<α<x₂'], ['above', 'α<x₁<x₂'], ['below', 'x₁<x₂<α']],
    presets: [
      P('rootsignPos', 'x² − 2mx + m + 2 = 0, 0 < x₁ < x₂', { a: '1', b: '-2m', c: 'm+2', alpha: '0', rel: 'above' }),
      P('rootsignOne', 'x² − 2mx + 3m − 2 = 0, x₁ < 1 < x₂', { a: '1', b: '-2m', c: '3m-2', alpha: '1', rel: 'around' }),
    ],
    solve(state, read) {
      const Q = { a: read.linear('a'), b: read.linear('b'), c: read.linear('c'), alpha: read.number('alpha'), rel: state.rel };
      const R = M.rootSigns(Q);
      const view = graph({
        xr: [Q.alpha - 7, Q.alpha + 7],
        yr: [-10, 10],
        focus: () => [Q.alpha, 0],
        draw(g, s, m) {
          const [a, b, c] = [Q.a, Q.b, Q.c].map((e) => at(e, m));
          g.line(Q.alpha, g.y0, Q.alpha, g.y1, C.B, { dash: [5, 5], width: 2 });
          g.curve((x) => a * x * x + b * x + c, () => C.A);
          const xs = Problems.roots([c, b, a]);
          for (const x of xs) g.dot(x, 0, C.inter, { r: 6 });
          badge(s, xs.map((x, i) => `x${'₁₂'[i]} = ${dec(x)}`).join('   ') || t('level.count', { n: 0 }));
          caption(s, `α = ${dec(Q.alpha)}`, C.B);
        },
      });
      const eq = `${Problems.formula([[Q.a, 'x²'], [Q.b, 'x'], [Q.c, '']])} = 0`;
      return { R, view, args: { f: span('A', eq), alpha: span('B', Solver.frac(Q.alpha)) } };
    },
  });

  define({
    id: 'exp',
    group: 'algebra',
    count: ['0', '1', '2'],
    rows: [{ name: 't =', color: 'A', items: [{ input: 'base' }, 'ˣ'] }, row('p', 't'), row('q')],
    presets: [
      P('expTwo', '4ˣ − 2m·2ˣ + m + 2 = 0', { base: '2', p: '-2m', q: 'm+2', rel: '2' }),
      P('expOne', '9ˣ − 2·3ˣ + m = 0', { base: '3', p: '-2', q: 'm', rel: '1' }),
    ],
    solve(state, read) {
      const Q = { base: read.number('base'), p: read.linear('p'), q: read.linear('q'), k: +state.rel };
      if (!(Q.base > 0 && Q.base !== 1)) read.fail('base', t('err.base'));
      if (!Q.p.a && !Q.q.a) read.fail('q', t('err.needM'));
      const R = M.exponential(Q);
      const xsAt = (m) => M.positive(at(Q.p, m), at(Q.q, m)).map((v) => Math.log(v) / Math.log(Q.base));
      const view = graph({
        xr: [-4, 4],
        yr: [-8, 12],
        focus: (m) => [xsAt(m)[0] ?? 0, 0],
        draw(g, s, m) {
          g.curve((x) => { const v = Q.base ** x; return v * v + at(Q.p, m) * v + at(Q.q, m); }, () => C.A);
          const xs = xsAt(m);
          for (const x of xs) g.dot(x, 0, C.inter, { r: 6 });
          badge(s, t('level.count', { n: xs.length }));
          caption(s, `y = t² ${Problems.polyStr([at(Q.q, m), at(Q.p, m)], 't', dec).replace(/^(?!−)/, '+ ').replace(/^−/, '− ')},  t = ${dec(Q.base)}ˣ`);
        },
      });
      const b = Solver.frac(Q.base);
      const eq = `${Problems.formula([[{ a: 0, b: 1 }, `${b}²ˣ`], [Q.p, `·${b}ˣ`], [Q.q, '']]).replace('1·', '')} = 0`;
      return { R, view, args: { f: span('A', eq) } };
    },
  });

  define({
    id: 'radical',
    group: 'algebra',
    count: ['0', '1', '2'],
    rows: [{ name: '√', color: 'A', items: [{ input: 'a' }, 'x +', { input: 'b' }] }, { name: '= x +', color: 'B', items: [{ input: 'n' }] }],
    presets: [
      P('radTwo', '√(2x + 3) = x + m', { a: '2', b: '3', n: 'm', rel: '2' }),
      P('radOne', '√(4x) = x + m', { a: '4', b: '0', n: 'm', rel: '1' }),
    ],
    solve(state, read) {
      const Q = { a: read.number('a'), b: read.number('b'), n: read.linear('n'), k: +state.rel };
      if (!Q.a) read.fail('a', t('err.aZero'));
      if (!Q.n.a) read.fail('n', t('err.needM'));
      const R = M.radical(Q);
      const x0 = -Q.b / Q.a; // where the root starts
      const view = graph({
        xr: Q.a > 0 ? [x0 - 3, x0 + 9] : [x0 - 9, x0 + 3],
        yr: [-4, 7],
        focus: (m) => { const x = M.radicalRoots(Q.a, Q.b, at(Q.n, m))[0] ?? x0; return [x, x + at(Q.n, m)]; },
        draw(g, s, m) {
          const n = at(Q.n, m);
          g.curve((x) => Math.sqrt(Math.max(0, Q.a * x + Q.b)), () => C.A, { from: Q.a > 0 ? x0 : g.x0, to: Q.a > 0 ? g.x1 : x0 });
          g.dot(x0, 0, C.A);
          // dashed where x + n < 0: a root there would be extraneous
          g.line(g.x0, g.x0 + n, -n, 0, rgba(C.B, 0.6), { dash: [5, 5] });
          g.line(-n, 0, g.x1, g.x1 + n, C.B, { width: 2.5, glow: 12 });
          const xs = M.radicalRoots(Q.a, Q.b, n);
          for (const x of xs) g.dot(x, x + n, C.inter, { r: 6 });
          badge(s, t('level.count', { n: xs.length }));
        },
      });
      const inside = Problems.polyStr([Q.b, Q.a], 'x');
      return { R, view, args: { f: span('A', `√(${inside}) = ${Problems.formula([[{ a: 0, b: 1 }, 'x'], [Q.n, '']])}`) } };
    },
  });
})();
