// Module: line and circle. Compare the distance from the centre with the radius.
(function () {
  'use strict';

  const C = window.SceneColors;
  const { rgba, clamp, dec, MONO } = window.SceneUtil;
  const t = I18n.t;
  const val = (e, m) => e.a * m + e.b;

  class CircleView {
    constructor(P, R) {
      this.P = P;
      this.R = R;
      this.height = 440;
    }

    at(m) {
      return { p: val(this.P.p, m), q: val(this.P.q, m), c: val(this.P.C, m) };
    }

    setup(s) {
      const { r } = this.P;
      const ms = this.R.criticals.length ? this.R.criticals : [s.mMin, s.mMax];
      const ps = [ms[0], ms[ms.length - 1]].map((m) => this.at(m));
      const pad = r * 1.7;
      this.xr = [Math.min(...ps.map((v) => v.p)) - pad, Math.max(...ps.map((v) => v.p)) + pad];
      this.yr = [Math.min(...ps.map((v) => v.q)) - pad, Math.max(...ps.map((v) => v.q)) + pad];
    }

    plot(s) {
      return s.plot({ x: 8, y: 56, w: s.W - 16, h: 370 }, this.xr, this.yr, { equal: true });
    }

    focusPoint(s) {
      const g = this.plot(s);
      const { p, q } = this.at(s.m);
      return [g.X(p), g.Y(q)];
    }

    draw(s) {
      const g = this.plot(s);
      const { A, B, r } = this.P;
      const { p, q, c } = this.at(s.m);
      g.axes();
      const ctx = s.ctx;
      const radius = g.X(p + r) - g.X(p);
      g.inside(() => {
        ctx.beginPath();
        ctx.arc(g.X(p), g.Y(q), radius, 0, Math.PI * 2);
        ctx.fillStyle = rgba(C.A, 0.1);
        ctx.fill();
        ctx.shadowColor = C.A;
        ctx.shadowBlur = 16;
        ctx.strokeStyle = C.A;
        ctx.lineWidth = 3;
        ctx.stroke();
      });

      const n2 = A * A + B * B;
      const n = Math.sqrt(n2);
      const signed = (A * p + B * q + c) / n;
      const fx = p - (A / n) * signed; // foot of the perpendicular from the centre
      const fy = q - (B / n) * signed;
      const [ux, uy] = [-B / n, A / n];
      const far = (g.x1 - g.x0 + g.y1 - g.y0) * 2;
      g.line(fx - ux * far, fy - uy * far, fx + ux * far, fy + uy * far, C.B, { width: 2.5, glow: 12 });

      const d = Math.abs(signed);
      const touching = Math.abs(d - r) < 0.02;
      const col = touching ? C.inter : d < r ? C.yes : C.no;
      g.line(p, q, fx, fy, col, { width: 2, dash: [5, 4] });
      g.dot(p, q, C.A, { r: 4 });
      g.dot(fx, fy, col, { r: 4, hollow: true });
      if (touching) g.dot(fx, fy, C.inter, { r: 7 });
      else if (d < r) {
        const h = Math.sqrt(r * r - d * d);
        for (const sg of [-1, 1]) g.dot(fx + sg * ux * h, fy + sg * uy * h, C.inter, { r: 6 });
      }
      s.text('I', g.X(p) - 12, g.Y(q) - 10, { color: C.A, size: 14, weight: 700, font: MONO });
      s.text('Δ', clamp(g.X(fx + ux * r * 1.35) + 14, 20, s.W - 20), clamp(g.Y(fy + uy * r * 1.35) - 12, 96, 420), { color: C.B, size: 15, weight: 700, font: MONO });
      s.pill(16, 68, `d = ${dec(d)}   ${touching ? '=' : d < r ? '<' : '>'}   R = ${dec(r)}`, col, { align: 'left', size: 13 });
    }
  }

  const P = (key, math, p, q, r2, A, B, Cm, rel) => ({ key, math, state: { p, q, r2, A, B, C: Cm, rel } });

  Modules.push({
    id: 'circle',
    group: 'geometry',
    rows: [
      { name: 'I =', color: 'A', items: ['(', { input: 'p' }, ';', { input: 'q' }, ')'] },
      { name: 'R² =', color: 'A', items: [{ input: 'r2' }] },
      { name: 'Δ:', color: 'B', items: [{ input: 'A' }, 'x +', { input: 'B' }, 'y +', { input: 'C' }, '= 0'] },
    ],
    hint: 'circle.hint',
    findTitle: 'circle.find',
    rels: ['two', 'tangent', 'none', 'meet'].map((key) => ({ key, sym: () => `d ${{ two: '<', tangent: '=', none: '>', meet: '≤' }[key]} R`, words: () => t('circle.btn.' + key) })),
    presets: [
      P('circleTwo', 'y = x + m, x² + y² = 8', '0', '0', '8', '1', '-1', 'm', 'two'),
      P('circleTan', '3x + 4y + m = 0, (x−1)² + (y−2)² = 4', '1', '2', '4', '3', '4', 'm', 'tangent'),
      P('circleMove', 'x − y = 0, I(m; 0), R² = 2', 'm', '0', '2', '1', '-1', '0', 'two'),
    ],

    build(state, read) {
      const r2 = read.number('r2');
      if (!(r2 > 0)) read.fail('r2', t('err.radius'));
      const Q = { p: read.linear('p'), q: read.linear('q'), r: Math.sqrt(r2), A: read.number('A'), B: read.number('B'), C: read.linear('C'), rel: state.rel };
      if (!Q.A && !Q.B) read.fail('A', t('err.line'));
      const R = Problems.lineCircle(Q);
      const L = (e) => Solver.linStr(e.a, e.b);
      const shift = (v, e) => (!e.a && !e.b ? `${v}²` : `(${v} − (${L(e)}))²`.replace(/− \(−(\d+|m)\)/, '+ $1').replace(/− \((\d+|m)\)/, '− $1'));
      const line = Problems.polyStr([0, Q.A], 'x') + (Q.B ? ` ${Q.B < 0 ? '−' : '+'} ${Math.abs(Q.B) === 1 ? '' : Solver.frac(Math.abs(Q.B))}y` : '') +
        (Q.C.a || Q.C.b ? ` + ${L(Q.C)}`.replace('+ −', '− ') : '') + ' = 0';
      return {
        R,
        view: new CircleView(Q, R),
        statement: t('circle.stmt', {
          c: `<span class="A">(C): ${shift('x', Q.p)} + ${shift('y', Q.q)} = ${Solver.frac(r2)}</span>`,
          d: `<span class="B">Δ: ${line.replace(/^0 \+ /, '').replace(/^0 − /, '−')}</span>`,
          rel: `<span class="rel">${R.relWords}</span>`,
        }),
        intro: t('circle.intro', { L: Problems.polyStr(R.L), R: Solver.frac(R.R) }),
        combine: t('circle.combine', { expr: R.answerExpr }),
      };
    },
  });
})();
