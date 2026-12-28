// Module: counting roots. A horizontal line y = rhs(m) sweeps across a parabola-based graph.
(function () {
  'use strict';

  const C = window.SceneColors;
  const { rgba, clamp, dec, MONO } = window.SceneUtil;
  const t = I18n.t;

  class RootsView {
    constructor(P) {
      this.P = P;
      this.height = 400;
    }

    level(m) {
      return this.P.rhs.a * m + this.P.rhs.b;
    }

    setup() {
      const { a, b, c, shape } = this.P;
      const xv = -b / (2 * a);
      const vy = c - (b * b) / (4 * a);
      const half = clamp(Math.sqrt(Math.abs(vy / a)) + 2.5, 3, 9);
      this.xr = shape === 'inner' ? [-Math.abs(xv) - half, Math.abs(xv) + half] : [xv - half, xv + half];
      const top = clamp(Math.abs(vy), 2, 20);
      const up = a > 0;
      if (shape === 'abs') this.yr = [-2.5, top * 2 + 3];
      else this.yr = up ? [Math.min(-2, vy - 2), Math.max(6, vy + top + 6)] : [Math.min(-6, vy - top - 6), Math.max(2, vy + 2)];
    }

    plot(s) {
      return s.plot({ x: 8, y: 60, w: s.W - 16, h: 320 }, this.xr, this.yr);
    }

    focusPoint(s) {
      const y = this.level(s.m);
      const xs = Problems.shapeRoots(this.P, y);
      const g = this.plot(s);
      return [clamp(xs.length ? g.X(xs[0]) : s.W / 2, 30, s.W - 30), clamp(g.Y(y), 80, 370)];
    }

    draw(s) {
      const g = this.plot(s);
      const { a, b, c, shape } = this.P;
      g.axes();
      if (shape !== 'plain') {
        // the untouched parabola, to show what got folded or mirrored
        g.inside(() => {
          s.ctx.globalAlpha = 0.45;
          g.curve((x) => a * x * x + b * x + c, () => C.validity, { width: 1.5, glow: 0 });
        });
      }
      g.curve((x) => Problems.shapeAt(this.P, x), () => C.A);

      const y = this.level(s.m);
      g.line(g.x0, y, g.x1, y, C.B, { width: 2.5, glow: 12 });
      s.text(`y = ${dec(y)}`, s.W - 20, clamp(Math.abs(g.Y(y) - g.Y(0) - 24) < 14 ? g.Y(y) - 28 : g.Y(y) - 12, 96, 372), { color: C.B, size: 12, weight: 700, align: 'right', font: MONO });
      const xs = Problems.shapeRoots(this.P, y);
      for (const x of xs) {
        g.line(x, y, x, 0, rgba(C.inter, 0.7), { dash: [3, 4] });
        g.dot(x, y, C.inter, { r: 6 });
        g.dot(x, 0, C.inter, { r: 3.5, hollow: true });
      }
      s.pill(16, 68, t('level.count', { n: xs.length }), C.inter, { align: 'left', size: 13 });
    }
  }

  const P = (key, math, a, b, c, shape, rhs, rel) => ({ key, math, state: { a, b, c, shape, rhs, rel } });

  Modules.push({
    id: 'roots',
    group: 'algebra',
    rows: [
      { name: 'y =', color: 'A', items: [{ select: 'shape', options: [['plain', 'f(x)'], ['abs', '|f(x)|'], ['inner', 'f(|x|)']] }] },
      { name: 'f =', color: 'A', items: [{ input: 'a' }, 'x² +', { input: 'b' }, 'x +', { input: 'c' }] },
      { name: '= ', color: 'B', items: [{ input: 'rhs' }] },
    ],
    hint: 'roots.hint',
    findTitle: 'level.find',
    rels: ['0', '1', '2', '3', '4'].map((key) => ({ key, sym: () => t('level.label', { n: key }), words: () => '' })),
    presets: [
      P('rootsAbs', '|x² − 4x + 3| = m', '1', '-4', '3', 'abs', 'm', '4'),
      P('rootsInner', 'x² − 4|x| + 3 = m', '1', '-4', '3', 'inner', 'm', '4'),
      P('rootsPlain', 'x² − 2x = 2m − 1', '1', '-2', '0', 'plain', '2m-1', '2'),
    ],

    build(state, read) {
      const Q = { a: read.number('a'), b: read.number('b'), c: read.number('c'), shape: state.shape, rhs: read.linear('rhs'), k: +state.rel };
      if (!Q.a) read.fail('a', t('err.aZero'));
      if (!Q.rhs.a) read.fail('rhs', t('err.needM'));
      const R = Problems.rootCount(Q);
      return {
        R,
        view: new RootsView(Q),
        statement: t('level.stmt', { eq: `<span class="A">${R.eq}</span>`, rel: `<span class="rel">${R.relSym}</span>` }),
        intro: t('roots.intro'),
        combine: t('level.combine', { n: Q.k }),
      };
    },
  });
})();
