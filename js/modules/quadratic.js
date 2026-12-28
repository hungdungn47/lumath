// Module: sign of a quadratic. Find m such that ax² + bx + c keeps one sign for all x.
(function () {
  'use strict';

  const C = window.SceneColors;
  const { rgba, clamp, dec, MONO } = window.SceneUtil;
  const t = I18n.t;
  const OPS = { gt: '> 0', ge: '≥ 0', lt: '< 0', le: '≤ 0' };
  const HOLDS = { gt: (v) => v > 0, ge: (v) => v >= -1e-9, lt: (v) => v < 0, le: (v) => v <= 1e-9 };

  class QuadraticView {
    constructor(P) {
      this.P = P;
      this.height = 400;
    }

    coeffs(m) {
      return [this.P.a, this.P.b, this.P.c].map((e) => e.a * m + e.b);
    }

    setup(s) {
      const xs = [0];
      for (let i = 0; i <= 40; i++) {
        const [a, b] = this.coeffs(s.mMin + ((s.mMax - s.mMin) * i) / 40);
        if (Math.abs(a) > 0.3) xs.push(clamp(-b / (2 * a), -8, 8));
      }
      this.xr = [Math.min(...xs) - 3, Math.max(...xs) + 3];
    }

    plot(s) {
      return s.plot({ x: 8, y: 60, w: s.W - 16, h: 320 }, this.xr, [-8, 12]);
    }

    focusPoint(s) {
      const [a, b, c] = this.coeffs(s.m);
      const x = Math.abs(a) > 1e-9 ? -b / (2 * a) : 0;
      const g = this.plot(s);
      return [clamp(g.X(x), 30, s.W - 30), clamp(g.Y(a * x * x + b * x + c), 80, 370)];
    }

    draw(s) {
      const g = this.plot(s);
      const [a, b, c] = this.coeffs(s.m);
      const f = (x) => a * x * x + b * x + c;
      const ok = HOLDS[this.P.rel];
      g.axes();
      // shade the x where the inequality fails
      g.inside(() => {
        s.ctx.fillStyle = rgba(C.no, 0.1);
        const step = 4;
        for (let px = g.box.x; px < g.box.x + g.box.w; px += step) {
          const x = g.x0 + ((px - g.box.x + step / 2) / g.box.w) * (g.x1 - g.x0);
          if (!ok(f(x))) s.ctx.fillRect(px, g.box.y, step, g.box.h);
        }
      });
      g.curve(f, (x) => (ok(f(x)) ? C.A : C.no));
      if (Math.abs(a) > 1e-9) {
        const xv = -b / (2 * a);
        const yv = f(xv);
        g.line(xv, 0, xv, yv, rgba(C.inter, 0.8), { dash: [4, 4] });
        g.dot(xv, yv, ok(yv) ? C.inter : C.no);
        const D = b * b - 4 * a * c;
        if (D >= 0) for (const sg of [-1, 1]) g.dot((-b + sg * Math.sqrt(D)) / (2 * a), 0, C.inter, { r: 4.5, hollow: true });
        s.pill(s.W - 16, 68, `Δ = ${dec(D)}`, D < 0 ? C.yes : C.inter, { align: 'right' });
      }
      s.text(`f(x) = ${Problems.polyStr([c, b, a], 'x', dec)}`, 16, 68, { color: C.A, size: 13, weight: 600, font: MONO });
    }
  }

  const P = (key, math, a, b, c, rel) => ({ key, math, state: { a, b, c, rel } });

  Modules.push({
    id: 'quadratic',
    group: 'algebra',
    rows: [
      { name: 'a =', color: 'A', items: [{ input: 'a' }, 'x²'] },
      { name: 'b =', color: 'A', items: [{ input: 'b' }, 'x'] },
      { name: 'c =', color: 'A', items: [{ input: 'c' }] },
    ],
    hint: 'quad.hint',
    findTitle: 'quad.find',
    rels: Object.keys(OPS).map((key) => ({ key, sym: () => `f(x) ${OPS[key]}`, words: () => t('quad.btn.' + key) })),
    presets: [
      P('quadBasic', 'x² − 2mx + m + 2 > 0', '1', '-2m', 'm+2', 'gt'),
      P('quadLead', 'mx² − 2mx + 1 > 0', 'm', '-2m', '1', 'gt'),
      P('quadNeg', '−x² + mx − 4 ≤ 0', '-1', 'm', '-4', 'le'),
    ],

    build(state, read) {
      const Q = { a: read.linear('a'), b: read.linear('b'), c: read.linear('c'), rel: state.rel };
      const R = Problems.quadratic(Q);
      return {
        R,
        view: new QuadraticView(Q),
        statement: t('quad.stmt', { f: `<span class="A">f(x) = ${Problems.formula([[Q.a, 'x²'], [Q.b, 'x'], [Q.c, '']])}</span>`, rel: `<span class="rel">f(x) ${OPS[Q.rel]}</span>` }),
        intro: t('quad.intro', { rel: R.relSym }),
        combine: t('quad.combine', { expr: R.answerExpr }),
      };
    },
  });
})();
