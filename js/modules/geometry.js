// Modules: two circles, line and ellipse.
(function () {
  'use strict';

  const { graph, define, preset: P, row, at, badge, caption, span, C, rgba, dec } = window.Kit;
  const t = I18n.t;
  const M = window.MoreProblems;

  // ellipse (circle when rx = ry) in world coordinates
  function oval(s, g, x, y, rx, ry, color) {
    const ctx = s.ctx;
    g.inside(() => {
      ctx.beginPath();
      ctx.ellipse(g.X(x), g.Y(y), g.X(x + rx) - g.X(x), g.Y(y) - g.Y(y + ry), 0, 0, Math.PI * 2);
      ctx.fillStyle = rgba(color, 0.1);
      ctx.fill();
      ctx.shadowColor = color;
      ctx.shadowBlur = 16;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.stroke();
    });
  }

  define({
    id: 'circles',
    group: 'geometry',
    rows: [
      { name: 'R =', color: 'A', items: [{ input: 'r1' }] },
      { name: 'r =', color: 'B', items: [{ input: 'r2' }] },
      { name: 'J =', color: 'B', items: ['(', { input: 'p' }, ';', { input: 'q' }, ')'] },
    ],
    rels: [['two', '2'], ['tangent', '1'], ['apart', 'd>R+r'], ['inside', 'd<|R−r|']],
    presets: [
      P('circlesTwo', 'R = 2, r = 1, J(m; 0)', { r1: '2', r2: '1', p: 'm', q: '0', rel: 'two' }),
      P('circlesTan', 'R = 3, r = 2, J(m; 3)', { r1: '3', r2: '2', p: 'm', q: '3', rel: 'tangent' }),
    ],
    solve(state, read) {
      const Q = { p: read.linear('p'), q: read.linear('q'), r1: read.number('r1'), r2: read.number('r2'), rel: state.rel };
      for (const k of ['r1', 'r2']) if (!(Q[k] > 0)) read.fail(k, t('err.radiusPos'));
      if (!Q.p.a && !Q.q.a) read.fail('p', t('err.needM'));
      const R = M.twoCircles(Q);
      const reach = Q.r1 + Q.r2 + Math.max(Q.r1, Q.r2);
      const view = graph({
        xr: [-reach, reach],
        yr: [-Q.r1 * 1.6, Q.r1 * 1.6 + Math.abs(Q.q.b)],
        equal: true,
        height: 440,
        focus: (m) => [at(Q.p, m), at(Q.q, m)],
        draw(g, s, m) {
          const [x, y] = [at(Q.p, m), at(Q.q, m)];
          oval(s, g, 0, 0, Q.r1, Q.r1, C.A);
          oval(s, g, x, y, Q.r2, Q.r2, C.B);
          g.line(0, 0, x, y, C.inter, { dash: [5, 4], width: 2 });
          g.dot(0, 0, C.A, { r: 4 });
          g.dot(x, y, C.B, { r: 4 });
          const d = Math.hypot(x, y);
          // common points of the two circles
          if (d > 1e-9 && d <= Q.r1 + Q.r2 + 1e-9 && d >= Math.abs(Q.r1 - Q.r2) - 1e-9) {
            const along = (d * d + Q.r1 ** 2 - Q.r2 ** 2) / (2 * d);
            const h = Math.sqrt(Math.max(0, Q.r1 ** 2 - along ** 2));
            for (const sg of [-1, 1]) g.dot((x * along - sg * y * h) / d, (y * along + sg * x * h) / d, C.inter, { r: 6 });
          }
          badge(s, `d = ${dec(d)}`);
          caption(s, `R + r = ${dec(Q.r1 + Q.r2)},  |R − r| = ${dec(Math.abs(Q.r1 - Q.r2))}`, C.accent);
        },
      });
      const L = (e) => Solver.linStr(e.a, e.b);
      return { R, view, args: { c: span('A', `(O; ${Solver.frac(Q.r1)})`), d: span('B', `(J; ${Solver.frac(Q.r2)}), J(${L(Q.p)}; ${L(Q.q)})`) } };
    },
  });

  define({
    id: 'ellipse',
    group: 'geometry',
    rows: [row('A', ''), row('B', ''), { name: 'y =', color: 'B', items: [{ input: 'k' }, 'x +', { input: 'n' }] }],
    rels: [['two', '2'], ['tangent', '1'], ['none', '0'], ['meet', '≥1']],
    presets: [
      P('ellipseTwo', 'x²/4 + y² = 1, y = x + m', { A: '4', B: '1', k: '1', n: 'm', rel: 'two' }),
      P('ellipseTan', 'x²/9 + y²/4 = 1, y = 2x + m', { A: '9', B: '4', k: '2', n: 'm', rel: 'tangent' }),
    ],
    solve(state, read) {
      const Q = { A: read.number('A'), B: read.number('B'), k: read.number('k'), n: read.linear('n'), rel: state.rel };
      for (const k of ['A', 'B']) if (!(Q[k] > 0)) read.fail(k, t('err.axes'));
      if (!Q.n.a) read.fail('n', t('err.needM'));
      const R = M.ellipseLine(Q);
      const [a, b] = [Math.sqrt(Q.A), Math.sqrt(Q.B)];
      const view = graph({
        xr: [-a * 2, a * 2],
        yr: [-b * 2, b * 2],
        equal: true,
        height: 440,
        focus: () => [0, 0],
        draw(g, s, m) {
          const n = at(Q.n, m);
          oval(s, g, 0, 0, a, b, C.A);
          g.line(g.x0, Q.k * g.x0 + n, g.x1, Q.k * g.x1 + n, C.B, { width: 2.5, glow: 12 });
          // substitute the line into the ellipse and solve for x
          const qa = 1 / Q.A + (Q.k * Q.k) / Q.B;
          const qb = (2 * Q.k * n) / Q.B;
          const D = qb * qb - 4 * qa * ((n * n) / Q.B - 1);
          const touching = Math.abs(n * n - R.s) < 0.03;
          const xs = touching ? [-qb / (2 * qa)] : D > 0 ? [(-qb - Math.sqrt(D)) / (2 * qa), (-qb + Math.sqrt(D)) / (2 * qa)] : [];
          for (const x of xs) g.dot(x, Q.k * x + n, C.inter, { r: 6 });
          badge(s, t('hyper.count', { n: xs.length }));
        },
      });
      const term = (v, size) => (size === 1 ? `${v}²` : `${v}²/${Solver.frac(size)}`);
      const line = `y = ${Problems.formula([[{ a: 0, b: Q.k }, 'x'], [Q.n, '']])}`;
      return { R, view, args: { c: span('A', `(E): ${term('x', Q.A)} + ${term('y', Q.B)} = 1`), d: span('B', line) } };
    },
  });
})();
