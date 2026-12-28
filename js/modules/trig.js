// Module: trigonometric equations. A unit circle and the wave move together.
(function () {
  'use strict';

  const C = window.SceneColors;
  const { rgba, clamp, dec, MONO } = window.SceneUtil;
  const t = I18n.t;

  class TrigView {
    constructor(P, R) {
      this.P = P;
      this.R = R;
      this.height = 390;
    }

    level(m) {
      return this.P.rhs.a * m + this.P.rhs.b;
    }

    layout(s) {
      const circle = s.W > 560 ? Math.min(230, s.W * 0.3) : 0;
      const pad = (this.P.x1 - this.P.x0) * 0.08;
      const g = s.plot(
        { x: 8 + circle, y: 70, w: s.W - 16 - circle, h: 300 },
        [this.P.x0 - pad, this.P.x1 + pad], [-1.7, 1.7],
        { xFmt: this.R.pi, xStep: this.P.x1 - this.P.x0 > 2.5 ? 1 : 0.5 },
      );
      return { g, circle };
    }

    focusPoint(s) {
      const { g } = this.layout(s);
      const y = this.level(s.m);
      const xs = Problems.trigRoots(this.P, y);
      return [xs.length ? g.X(xs[0]) : s.W / 2, clamp(g.Y(y), 90, 350)];
    }

    draw(s) {
      const { g, circle } = this.layout(s);
      const { fn, w, x0, x1, loC, hiC } = this.P;
      const f = (x) => Math[fn](w * x * Math.PI);
      const y = this.level(s.m);
      const ctx = s.ctx;

      ctx.fillStyle = rgba(C.accent, 0.08);
      ctx.fillRect(g.X(x0), g.box.y, g.X(x1) - g.X(x0), g.box.h);
      g.axes();
      g.curve(f, () => C.validity, { width: 1.5, glow: 0 });
      g.curve(f, () => C.A, { from: x0, to: x1 });
      g.dot(x0, f(x0), C.A, { hollow: !loC });
      g.dot(x1, f(x1), C.A, { hollow: !hiC });
      g.line(g.x0, y, g.x1, y, C.B, { width: 2.5, glow: 12 });
      const xs = Problems.trigRoots(this.P, y);
      for (const x of xs) {
        g.line(x, y, x, 0, rgba(C.inter, 0.7), { dash: [3, 4] });
        g.dot(x, y, C.inter, { r: 6 });
      }
      s.pill(16 + circle, 68, t('level.count', { n: xs.length }), C.inter, { align: 'left', size: 13 });
      s.text(`y = ${dec(y)}`, s.W - 20, clamp(Math.abs(g.Y(y) - g.Y(0) - 24) < 14 ? g.Y(y) - 28 : g.Y(y) - 12, 96, 362), { color: C.B, size: 12, weight: 700, align: 'right', font: MONO });

      if (!circle) return;
      const cx = 8 + circle / 2;
      const cy = g.Y(0);
      const R = g.Y(0) - g.Y(1) < circle / 2 - 14 ? g.Y(0) - g.Y(1) : circle / 2 - 14;
      const at = (th) => [cx + R * Math.cos(th), cy - R * Math.sin(th)];
      const seg = (p, q, color, width = 1.5, dash = []) => {
        ctx.setLineDash(dash);
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(...p);
        ctx.lineTo(...q);
        ctx.stroke();
        ctx.setLineDash([]);
      };
      const dot = (p, color, r = 5) => {
        ctx.shadowColor = color;
        ctx.shadowBlur = 12;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(p[0], p[1], r, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      };
      seg([cx - R - 10, cy], [cx + R + 10, cy], rgba(C.axis, 0.4));
      seg([cx, cy - R - 10], [cx, cy + R + 10], rgba(C.axis, 0.4));
      ctx.strokeStyle = C.A;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
      // sin reads the height of the point, cos its horizontal position
      if (Math.abs(y) <= 1.4) {
        if (fn === 'sin') seg([cx - R - 10, cy - R * y], [cx + R + 10, cy - R * y], C.B, 2);
        else seg([cx + R * y, cy - R - 10], [cx + R * y, cy + R + 10], C.B, 2);
      }
      // a tracer circles round, matched by a point running along the wave
      const x = x0 + ((s.time * 0.18) % 1) * (x1 - x0);
      seg([cx, cy], at(w * x * Math.PI), rgba(C.accent, 0.8), 1.5);
      dot(at(w * x * Math.PI), C.accent, 4);
      g.dot(x, f(x), C.accent, { r: 4 });
      for (const root of xs) dot(at(w * root * Math.PI), C.inter);
      s.text(`${fn} ${w === 1 ? '' : w}x`, cx, 68, { color: C.A, size: 13, weight: 700, align: 'center', font: MONO });
    }
  }

  const P = (key, math, fn, w, x0, x1, loC, hiC, rhs, rel) => ({ key, math, state: { fn, w, x0, x1, loC, hiC, rhs, rel } });

  Modules.push({
    id: 'trig',
    group: 'basics',
    brackets: true,
    rows: [
      { name: 'y =', color: 'A', items: [{ select: 'fn', options: [['sin', 'sin'], ['cos', 'cos']] }, { input: 'w' }, 'x'] },
      { name: 'x ∈', color: 'A', items: [{ br: 'loC', end: 'lo' }, { input: 'x0' }, 'π ;', { input: 'x1' }, 'π', { br: 'hiC', end: 'hi' }] },
      { name: '= ', color: 'B', items: [{ input: 'rhs' }] },
    ],
    hint: 'trig.hint',
    findTitle: 'level.find',
    rels: ['0', '1', '2', '3', '4'].map((key) => ({ key, sym: () => t('level.label', { n: key }), words: () => '' })),
    presets: [
      P('trigSin', 'sin x = m, [0; π]', 'sin', '1', '0', '1', true, true, 'm', '2'),
      P('trigDouble', 'sin 2x = m, [0; π]', 'sin', '2', '0', '1', true, true, 'm', '2'),
      P('trigCos', 'cos x = m/2, [−π/2; π]', 'cos', '1', '-1/2', '1', true, true, 'm/2', '2'),
    ],

    build(state, read) {
      const Q = { fn: state.fn, w: read.number('w'), x0: read.number('x0'), x1: read.number('x1'), loC: state.loC, hiC: state.hiC, rhs: read.linear('rhs'), k: +state.rel };
      if (!Number.isInteger(Q.w) || Q.w < 1 || Q.w > 6) read.fail('w', t('err.omega'));
      if (!(Q.x1 > Q.x0 && Q.x1 - Q.x0 <= 6)) read.fail(['x0', 'x1'], t('err.domain'));
      if (!Q.rhs.a) read.fail('rhs', t('err.needM'));
      const R = Problems.trig(Q);
      return {
        R,
        view: new TrigView(Q, R),
        statement: t('trig.stmt', { eq: `<span class="A">${R.eq}</span>`, dom: `<span class="B">${R.dom}</span>`, rel: `<span class="rel">${R.relSym}</span>` }),
        intro: t('trig.intro'),
        combine: t('level.combine', { n: Q.k }),
      };
    },
  });
})();
