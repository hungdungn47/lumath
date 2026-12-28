// Module: monotonic cubics. The curve is green where it behaves as asked, red where it doesn't.
(function () {
  'use strict';

  const C = window.SceneColors;
  const { rgba, clamp, dec, MONO } = window.SceneUtil;
  const t = I18n.t;

  class MonotonicView {
    constructor(P) {
      this.P = P;
      this.height = 450;
    }

    coeffs(m) {
      return [this.P.a, this.P.b, this.P.c, this.P.d].map((e) => e.a * m + e.b);
    }

    inDomain(x) {
      const { domain, alpha } = this.P;
      return domain === 'all' || (domain === 'right' ? x > alpha : x < alpha);
    }

    setup() {
      const mid = this.P.domain === 'all' ? 0 : this.P.alpha;
      this.xr = [mid - 4, mid + 4];
    }

    boxes(s) {
      return [
        s.plot({ x: 8, y: 56, w: s.W - 16, h: 220 }, this.xr, [-10, 10], { yLabel: 'y' }),
        s.plot({ x: 8, y: 296, w: s.W - 16, h: 140 }, this.xr, [-8, 12], { yLabel: 'y′' }),
      ];
    }

    focusPoint(s) {
      const [g] = this.boxes(s);
      return [g.X(this.P.domain === 'all' ? 0 : this.P.alpha), 166];
    }

    draw(s) {
      const [a, b, c, d] = this.coeffs(s.m);
      const f = (x) => a * x * x * x + b * x * x + c * x + d;
      const df = (x) => 3 * a * x * x + 2 * b * x + c;
      const sign = this.P.rel === 'inc' ? 1 : -1;
      const color = (x) => (!this.inDomain(x) ? C.validity : sign * df(x) >= -1e-9 ? C.yes : C.no);
      for (const g of this.boxes(s)) {
        if (this.P.domain !== 'all') {
          // highlight the interval the question is about
          const from = clamp(g.X(this.P.domain === 'right' ? this.P.alpha : g.x0), g.box.x, g.box.x + g.box.w);
          const to = clamp(g.X(this.P.domain === 'right' ? g.x1 : this.P.alpha), g.box.x, g.box.x + g.box.w);
          s.ctx.fillStyle = rgba(C.accent, 0.08);
          s.ctx.fillRect(from, g.box.y, to - from, g.box.h);
          g.line(this.P.alpha, g.y0, this.P.alpha, g.y1, rgba(C.accent, 0.8), { dash: [5, 5] });
        }
        g.axes();
      }
      const [top, low] = this.boxes(s);
      top.curve(f, color);
      low.curve(df, color, { width: 2.5 });
      const D = b * b - 3 * a * c;
      if (Math.abs(a) > 1e-9 && D >= 0) {
        for (const sg of [-1, 1]) {
          const x = (-b + sg * Math.sqrt(D)) / (3 * a);
          top.dot(x, f(x), C.inter);
          low.dot(x, 0, C.inter);
        }
      }
      if (this.P.domain !== 'all') low.dot(this.P.alpha, df(this.P.alpha), color(this.P.alpha + sign * 1e-6), { r: 5 });
      s.text(`y′ = ${Problems.polyStr([c, 2 * b, 3 * a], 'x', dec)}`, 16, 290, { color: C.accent, size: 12, weight: 600, font: MONO });
    }
  }

  const P = (key, math, a, b, c, domain, alpha, rel) => ({ key, math, state: { a, b, c, d: '0', domain, alpha, rel } });

  Modules.push({
    id: 'monotonic',
    group: 'calculus',
    rows: [
      { name: 'a =', color: 'A', items: [{ input: 'a' }, 'x³'] },
      { name: 'b =', color: 'A', items: [{ input: 'b' }, 'x²'] },
      { name: 'c =', color: 'A', items: [{ input: 'c' }, 'x'] },
      { name: 'd =', color: 'A', items: [{ input: 'd' }] },
      { name: 'x ∈', color: 'B', items: [{ select: 'domain', options: [['all', 'ℝ'], ['right', '(α; +∞)'], ['left', '(−∞; α)']] }, 'α =', { input: 'alpha' }] },
    ],
    hint: 'mono.hint',
    findTitle: 'mono.find',
    rels: ['inc', 'dec'].map((key) => ({ key, sym: () => (key === 'inc' ? '↗' : '↘'), words: () => t('mono.btn.' + key) })),
    presets: [
      P('monoHalf', 'x³ − 3mx ↗ (1; +∞)', '1', '0', '-3m', 'right', '1', 'inc'),
      P('monoAll', 'x³ − 3mx² + (3m+6)x ↗ ℝ', '1', '-3m', '3m+6', 'all', '0', 'inc'),
      P('monoDec', '−x³ + 3mx ↘ (1; +∞)', '-1', '0', '3m', 'right', '1', 'dec'),
    ],

    build(state, read) {
      const Q = { a: read.linear('a'), b: read.linear('b'), c: read.linear('c'), d: read.linear('d'), domain: state.domain, rel: state.rel, alpha: 0 };
      if (Q.domain !== 'all') Q.alpha = read.number('alpha');
      const R = Problems.monotonic(Q);
      const poly = Problems.formula([[Q.a, 'x³'], [Q.b, 'x²'], [Q.c, 'x'], [Q.d, '']]);
      return {
        R,
        view: new MonotonicView(Q),
        statement: t('mono.stmt', { f: `<span class="A">y = ${poly}</span>`, rel: `<span class="rel">${R.relSym}</span>` }),
        intro: t('mono.intro'),
        combine: t(Q.domain === 'all' ? 'mono.combineAll' : 'mono.combineHalf'),
      };
    },
  });
})();
