// Canvas shell shared by every module: status line, the m-axis with condition
// tracks, plot helpers and particle effects.
(function () {
  'use strict';

  // Canvas colors per theme. Colors passed to rgba() must be 6-digit hex.
  const PALETTES = {
    dark: {
      A: '#22d3ee',
      B: '#c084fc',
      inter: '#fbbf24',
      yes: '#34d399',
      no: '#fb7185',
      validity: '#94a3b8',
      atoms: ['#60a5fa', '#f472b6', '#fb923c', '#a3e635'],
      text: '#e2e8f0',
      strong: '#f8fafc',
      dim: '#64748b',
      faint: 'rgba(148,163,184,0.18)',
      axis: '#94a3b8',
      accent: '#a5b4fc',
      hint: '#cbd5e1',
      crit: '#fde68a',
      hole: '#0b1022',
      blend: 'lighter',
    },
    light: {
      A: '#0891b2',
      B: '#9333ea',
      inter: '#d97706',
      yes: '#059669',
      no: '#e11d48',
      validity: '#64748b',
      atoms: ['#2563eb', '#db2777', '#ea580c', '#65a30d'],
      text: '#0f172a',
      strong: '#0f172a',
      dim: '#64748b',
      faint: 'rgba(15,23,42,0.12)',
      axis: '#64748b',
      accent: '#6366f1',
      hint: '#334155',
      crit: '#b45309',
      hole: '#ffffff',
      blend: 'source-over',
    },
  };
  // Mutated in place on theme change so every holder of SceneColors sees the new palette.
  const C = { ...PALETTES[Theme.resolved] };
  Theme.onChange((theme) => Object.assign(C, PALETTES[theme]));
  const FONT = '"Space Grotesk", ui-sans-serif, system-ui, sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, monospace';
  const PAINT_N = 600;
  const t = (k, p) => I18n.t(k, p);

  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const rand = (a, b) => a + Math.random() * (b - a);
  const dec = (v) => {
    const r = Math.round(v * 100) / 100;
    return (Object.is(r, -0) ? 0 : r).toString().replace('-', '−');
  };

  function rgba(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }

  function niceStep(span, target) {
    const raw = span / target;
    const p = Math.pow(10, Math.floor(Math.log10(raw)));
    const f = raw / p;
    return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p;
  }

  class Scene {
    // compact: only the picture and status line, no m-axis section (landing page demo)
    constructor(canvas, { compact = false } = {}) {
      this.cv = canvas;
      this.compact = compact;
      this.ctx = canvas.getContext('2d');
      this.particles = [];
      this.rings = [];
      this.trail = [];
      this.m = 0;
      this.targetM = 0;
      this.focus = null; // index into tracks, 'answer', or null
      this.revealed = false;
      this.revealT = 0;
      this.time = 0;
      this.truth = null;
      this.onTick = null;
      this.onTruthChange = null;
      this.W = 800;
      this.H = 600;
      new ResizeObserver(() => this.resize()).observe(canvas.parentElement);
      Theme.onChange(() => {
        if (this.tracks) this.recolor();
      });
      this.resize();
      let last = performance.now();
      const loop = (t) => {
        const dt = Math.min(0.05, (t - last) / 1000);
        last = t;
        this.step(dt);
        this.draw();
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }

    // ---------- setup ----------

    // view draws the problem-specific picture above the m-axis (see js/modules/).
    setProblem(view, R) {
      this.view = view;
      this.R = R;
      this.tracks = R.atoms.map((atom) => ({ atom }));
      this.recolor();

      const cr = view.mRange || R.criticals;
      if (cr.length) {
        const lo = cr[0];
        const hi = cr[cr.length - 1];
        const span = Math.max(hi - lo, 4);
        this.mMin = Math.floor(lo - span * 0.6);
        this.mMax = Math.ceil(hi + span * 0.6);
      } else {
        this.mMin = -6;
        this.mMax = 6;
      }

      this.paint = new Int8Array(PAINT_N);
      this.prevPaintM = null;
      this.truth = null;
      this.revealed = false;
      this.revealT = 0;
      this.focus = null;
      this.resize();
      if (view.setup) view.setup(this);
    }

    recolor() {
      let n = 0;
      this.tracks.forEach((tr) => {
        const v = tr.atom.kind === 'validity';
        tr.colorVar = v ? 'var(--validity)' : `var(--atom-${n % 4})`;
        tr.color = v ? C.validity : C.atoms[n++ % C.atoms.length];
      });
    }

    // Same problem, freshly translated solver output (language switch).
    setText(R) {
      this.R = R;
      this.tracks.forEach((tr, i) => (tr.atom = R.atoms[i]));
    }

    reveal(on = true) {
      this.revealed = on;
      if (!on) this.revealT = 0;
    }

    resize() {
      const parent = this.cv.parentElement;
      const W = parent.clientWidth;
      const nTracks = this.tracks ? this.tracks.length + 1 : 3;
      const top = this.view ? this.view.height : 292;
      this.L = { ...(this.view && this.view.rows), divider: top, mHead: top + 30, tracksTop: top + 54, trackH: 44 };
      this.L.mAxis = this.L.tracksTop + nTracks * this.L.trackH + 18;
      const H = this.compact ? top : this.L.mAxis + 58;
      const dpr = window.devicePixelRatio || 1;
      this.cv.width = Math.round(W * dpr);
      this.cv.height = Math.round(H * dpr);
      this.cv.style.height = H + 'px';
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.W = W;
      this.H = H;
      this.padL = W < 520 ? 22 : 44;
      this.padR = W < 520 ? 22 : 44;
      this.mPadR = W < 520 ? 44 : 76;
    }

    xPx(x) {
      if (x === -Infinity) return -20;
      if (x === Infinity) return this.W + 20;
      return this.padL + ((x - this.xMin) / (this.xMax - this.xMin)) * (this.W - this.padL - this.padR);
    }

    mPx(m) {
      if (m === -Infinity) return this.padL - 6;
      if (m === Infinity) return this.W - this.mPadR + 6;
      return this.padL + ((m - this.mMin) / (this.mMax - this.mMin)) * (this.W - this.padL - this.mPadR);
    }

    // ---------- simulation ----------

    step(dt) {
      this.time += dt;
      if (this.onTick) this.onTick(dt);
      if (!this.view) return;

      const k = 1 - Math.exp(-dt * 11);
      this.m += (this.targetM - this.m) * k;
      if (Math.abs(this.targetM - this.m) < 1e-4) this.m = this.targetM;

      if (this.revealed) this.revealT = Math.min(1, this.revealT + dt * 0.9);

      this.paintExplored();

      const truth = Solver.contains(this.R.solution, this.m);
      if (this.truth !== null && truth !== this.truth) this.celebrate(truth);
      this.truth = truth;

      if (this.view.step) this.view.step(this, dt);

      // ambient glints along the answer track once revealed
      if (this.revealT > 0.95) {
        for (const iv of this.R.solution) {
          const q1 = clamp(this.mPx(iv.lo), this.padL, this.W - this.mPadR);
          const q2 = clamp(this.mPx(iv.hi), this.padL, this.W - this.mPadR);
          if (Math.random() < ((q2 - q1) / 400) * dt * 60) {
            this.spawn({ x: rand(q1, q2), y: this.answerY(), vx: rand(-6, 6), vy: rand(-28, -8), life: rand(0.5, 1.1), size: rand(0.8, 1.8), color: C.yes, g: 0 });
          }
        }
      }

      for (const p of this.particles) {
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.age += dt;
      }
      this.particles = this.particles.filter((p) => p.age < p.life);
      for (const r of this.rings) r.age += dt;
      this.rings = this.rings.filter((r) => r.age < r.life);
    }

    spawn(o) {
      if (this.particles.length > 900) return;
      this.particles.push(Object.assign({ drag: 0.97, g: 60, age: 0 }, o));
    }

    burst(x, y, color, n = 60, speed = 260) {
      for (let i = 0; i < n; i++) {
        const ang = rand(0, Math.PI * 2);
        const v = rand(speed * 0.25, speed);
        this.spawn({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, life: rand(0.5, 1.2), size: rand(1, 3.2), color, drag: 0.94, g: 120 });
      }
      this.rings.push({ x, y, color, age: 0, life: 0.8, r0: 4, r1: 70 });
    }

    celebrate(truth) {
      const color = truth ? C.yes : C.no;
      const [cx, cy] = this.view.focusPoint(this);
      this.burst(cx, cy, color, truth ? 70 : 30, truth ? 300 : 180);
      if (!this.compact) this.burst(this.mPx(this.m), this.L.mAxis, color, truth ? 50 : 24, truth ? 240 : 150);
      if (this.onTruthChange) this.onTruthChange(truth);
    }

    paintExplored() {
      const idx = (m) => clamp(Math.round(((m - this.mMin) / (this.mMax - this.mMin)) * (PAINT_N - 1)), 0, PAINT_N - 1);
      const cur = idx(this.m);
      const prev = this.prevPaintM === null ? cur : idx(this.prevPaintM);
      const [i0, i1] = prev < cur ? [prev, cur] : [cur, prev];
      for (let i = i0; i <= i1; i++) {
        const m = lerp(this.mMin, this.mMax, i / (PAINT_N - 1));
        this.paint[i] = Solver.contains(this.R.solution, m) ? 1 : -1;
      }
      this.prevPaintM = this.m;
    }

    answerY() {
      return this.L.tracksTop + this.tracks.length * this.L.trackH + 26;
    }

    // ---------- drawing ----------

    draw() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.W, this.H);
      if (!this.view) return;
      this.view.draw(this);
      this.drawStatus();
      if (!this.compact) this.drawMSection();
      this.drawParticles();
    }

    text(str, x, y, { color = C.text, size = 13, weight = 500, align = 'left', font = FONT, glow = 0 } = {}) {
      const ctx = this.ctx;
      ctx.font = `${weight} ${size}px ${font}`;
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = color;
      if (glow) {
        ctx.shadowColor = color;
        ctx.shadowBlur = glow;
      }
      ctx.fillText(str, x, y);
      ctx.shadowBlur = 0;
      return ctx.measureText(str).width;
    }

    measure(str, size, weight = 500, font = FONT) {
      this.ctx.font = `${weight} ${size}px ${font}`;
      return this.ctx.measureText(str).width;
    }

    // the string itself, or cut with an ellipsis so that it is no wider than maxW
    ellipsis(str, maxW, size, weight, font) {
      if (this.measure(str, size, weight, font) <= maxW) return str;
      let cut = str;
      while (cut.length > 1 && this.measure(cut + '…', size, weight, font) > maxW) cut = cut.slice(0, -1);
      return cut.trimEnd() + '…';
    }

    // greedy word wrap
    lines(str, maxW, size, weight, font) {
      const out = [''];
      for (const word of str.split(' ').filter(Boolean)) {
        const next = out[out.length - 1] ? `${out[out.length - 1]} ${word}` : word;
        if (out[out.length - 1] && this.measure(next, size, weight, font) > maxW) out.push(word);
        else out[out.length - 1] = next;
      }
      return out;
    }

    // right-aligned text that wraps onto further lines below y when wider than maxW
    textRight(str, x, y, maxW, { color, size = 13, weight = 600, font = MONO } = {}) {
      this.lines(str, maxW, size, weight, font).forEach((line, i) => this.text(line, x, y + i * (size + 3), { color, size, weight, font, align: 'right' }));
    }

    pill(x, y, label, color, { size = 12, align = 'center', fill = 0.16 } = {}) {
      const ctx = this.ctx;
      ctx.font = `600 ${size}px ${FONT}`;
      const w = ctx.measureText(label).width + 18;
      const h = size + 12;
      const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
      ctx.beginPath();
      ctx.roundRect(left, y - h / 2, w, h, h / 2);
      ctx.fillStyle = rgba(color, fill);
      ctx.fill();
      ctx.strokeStyle = rgba(color, 0.55);
      ctx.lineWidth = 1;
      ctx.stroke();
      this.text(label, left + w / 2, y + 0.5, { color, size, weight: 600, align: 'center' });
      return w;
    }

    drawStatus() {
      const ok = this.truth;
      const col = ok ? C.yes : C.no;
      const left = Math.max(8, this.padL - 30);
      // always two decimals: a width that changes (3.99 → 4) looks like flicker
      const shown = (Math.round(this.m * 100) / 100 || 0).toFixed(2).replace('-', '−');
      const narrow = this.W < 520;
      const size = narrow ? 11 : 13;
      const mSize = narrow ? 16 : 20;
      const truth = t(ok ? 'scene.true' : 'scene.false');
      const room = this.W - 16 - this.measure('m = −00.00', mSize, 700, MONO) - left - (this.measure(truth, size, 600) + 18) - 16;
      const w = this.pill(left, 30, this.ellipsis(this.R.relSym, room - 18, size, 600), C.accent, { size, align: 'left', fill: 0.1 });
      this.pill(left + w + 8, 30, truth, col, { size, align: 'left', fill: 0.18 });
      this.text(`m = ${shown}`, this.W - 16, 30, { color: C.strong, size: mSize, weight: 700, align: 'right', font: MONO, glow: 14 });

      const ft = typeof this.focus === 'number' ? this.tracks[this.focus] : null;
      if (ft && this.W > 900) {
        const holds = Solver.contains(ft.atom.set, this.m);
        this.pill(this.W / 2 + 70, 30, `${this.ellipsis(ft.atom.lines[0], this.W - 620, 13, 600)}   ${holds ? '✓' : '✗'}`, ft.color, { size: 13 });
      }
    }

    // World-coordinate plot inside a pixel box; drawing is clipped to the box.
    plot(box, xr, yr, { equal = false, xLabel = 'x', yLabel = 'y', xFmt = dec, xStep } = {}) {
      const ctx = this.ctx;
      let [x0, x1] = xr;
      let [y0, y1] = yr;
      if (equal) {
        const u = Math.max((x1 - x0) / box.w, (y1 - y0) / box.h);
        const cx = (x0 + x1) / 2;
        const cy = (y0 + y1) / 2;
        [x0, x1] = [cx - (u * box.w) / 2, cx + (u * box.w) / 2];
        [y0, y1] = [cy - (u * box.h) / 2, cy + (u * box.h) / 2];
      }
      const X = (x) => box.x + ((x - x0) / (x1 - x0)) * box.w;
      const Y = (y) => box.y + box.h - ((y - y0) / (y1 - y0)) * box.h;
      const inside = (f) => {
        ctx.save();
        ctx.beginPath();
        ctx.rect(box.x, box.y - 2, box.w, box.h + 4);
        ctx.clip();
        f();
        ctx.restore();
      };
      const line = (ax, ay, bx, by, color, { width = 1.5, dash = [], glow = 0 } = {}) =>
        inside(() => {
          ctx.setLineDash(dash);
          ctx.strokeStyle = color;
          ctx.lineWidth = width;
          ctx.shadowColor = color;
          ctx.shadowBlur = glow;
          ctx.beginPath();
          ctx.moveTo(X(ax), Y(ay));
          ctx.lineTo(X(bx), Y(by));
          ctx.stroke();
        });
      // colorAt may change along the curve (e.g. red where a condition fails)
      const curve = (f, colorAt, { width = 3, glow = 12, from = x0, to = x1 } = {}) =>
        inside(() => {
          ctx.lineWidth = width;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.shadowBlur = glow;
          const N = Math.max(120, Math.round(box.w / 2));
          let color = null;
          let prev = null;
          for (let i = 0; i <= N; i++) {
            const x = from + ((to - from) * i) / N;
            const py = clamp(Y(f(x)), box.y - 4000, box.y + 4000);
            const next = colorAt(x);
            if (next !== color) {
              if (color) ctx.stroke();
              color = next;
              ctx.strokeStyle = color;
              ctx.shadowColor = color;
              ctx.beginPath();
              if (prev) ctx.moveTo(...prev);
            }
            ctx.lineTo(X(x), py);
            prev = [X(x), py];
          }
          ctx.stroke();
        });
      const dot = (x, y, color, { r = 5, hollow = false } = {}) => {
        if (x < x0 || x > x1 || y < y0 || y > y1) return;
        ctx.save();
        ctx.shadowColor = color;
        ctx.shadowBlur = 14;
        ctx.fillStyle = hollow ? C.hole : color;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(X(x), Y(y), r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      };
      const axes = () => {
        const ax = clamp(0, y0, y1);
        const ay = clamp(0, x0, x1);
        const col = rgba(C.axis, 0.55);
        line(x0, ax, x1, ax, col);
        line(ay, y0, ay, y1, col);
        const sx = xStep || niceStep(x1 - x0, box.w < 420 ? 6 : 12);
        const sy = niceStep(y1 - y0, Math.max(3, box.h / 45));
        for (let v = Math.ceil(x0 / sx) * sx; v <= x1; v += sx) {
          line(v, y0, v, y1, rgba(C.axis, 0.09), { width: 1 });
          if (Math.abs(v) > 1e-9 && X(v) > box.x + 12 && X(v) < box.x + box.w - 24) {
            this.text(xFmt(v), X(v), clamp(Y(ax) + 12, box.y + 8, box.y + box.h - 6), { color: C.dim, size: 11, align: 'center', font: MONO });
          }
        }
        for (let v = Math.ceil(y0 / sy) * sy; v <= y1; v += sy) {
          line(x0, v, x1, v, rgba(C.axis, 0.09), { width: 1 });
          if (Math.abs(v) > 1e-9 && Y(v) > Math.max(box.y + 14, 92) && Y(v) < box.y + box.h - 8) {
            this.text(dec(v), clamp(X(ay) - 6, box.x + 26, box.x + box.w - 4), Y(v), { color: C.dim, size: 11, align: 'right', font: MONO });
          }
        }
        this.text(xLabel, box.x + box.w - 4, Y(ax) - 12, { color: C.dim, size: 13, align: 'right', font: MONO });
        this.text(yLabel, X(ay) + 8, Math.max(box.y + 8, 92), { color: C.dim, size: 13, font: MONO });
      };
      return { X, Y, x0, x1, y0, y1, box, line, curve, dot, axes, inside };
    }

    drawMSection() {
      const ctx = this.ctx;
      const { divider, mHead, tracksTop, trackH, mAxis } = this.L;
      const x0 = this.padL;
      const x1 = this.W - this.mPadR;

      const dg = ctx.createLinearGradient(0, 0, this.W, 0);
      dg.addColorStop(0, rgba(C.axis, 0));
      dg.addColorStop(0.5, rgba(C.axis, 0.25));
      dg.addColorStop(1, rgba(C.axis, 0));
      ctx.fillStyle = dg;
      ctx.fillRect(0, divider, this.W, 1);

      const headX = x0 - 30 > 8 ? x0 - 30 : 8;
      const headW = this.text(t('scene.mAxis'), headX, mHead, { color: C.accent, size: 11, weight: 700 });
      if (this.W > 560) this.text(t('scene.legend'), headX + headW + 24, mHead, { color: C.dim, size: 11 });

      // tracks (revealed progressively)
      const items = [...this.tracks.map((t, i) => ({ ...t, i })), { answer: true, color: C.yes }];
      if (!this.revealed && this.revealT === 0) {
        const cy = tracksTop + (items.length * trackH) / 2 - 6;
        const maxW = this.W - 24;
        const rows = [
          ...this.lines(t('scene.hint1'), maxW, 13, 500).map((s) => [s, 13, 0.7]),
          ...this.lines(t('scene.hint2'), maxW, 12, 500).map((s) => [s, 12, 0.5]),
        ];
        rows.forEach(([str, size, alpha], i) => this.text(str, this.W / 2, cy + (i - (rows.length - 1) / 2) * 19, { color: rgba(C.hint, alpha), size, align: 'center' }));
      } else {
        items.forEach((it, k) => {
          const prog = clamp(this.revealT * (items.length + 1) - k, 0, 1);
          if (prog <= 0) return;
          const y = tracksTop + k * trackH;
          const isFocus = it.answer ? this.focus === 'answer' : this.focus === it.i;
          const barY = it.answer ? this.answerY() : y + 26;
          const set = it.answer ? this.R.solution : it.atom.set;
          const holds = Solver.contains(set, this.m);

          ctx.save();
          ctx.globalAlpha = prog * (this.focus === null || isFocus ? 1 : 0.45);

          if (isFocus) {
            ctx.fillStyle = rgba(it.color, 0.07);
            ctx.beginPath();
            ctx.roundRect(4, y + 2, this.W - 8, trackH - 4 + (it.answer ? 8 : 0), 8);
            ctx.fill();
          }

          const labelX = x0 - 30 > 8 ? x0 - 30 : 8;
          const face = it.answer ? FONT : MONO;
          const maxW = this.W - labelX - 8;
          let label = it.answer ? `${t('scene.answer')} = ${this.R.answerExpr}` : `${it.atom.tag}  ${it.atom.label}`;
          let size = 12;
          if (!it.answer && this.measure(label, size, 700, face) > maxW) {
            label = `${it.atom.tag}  ${it.atom.lines[it.atom.lines.length - 1]}`;
            if (this.measure(label, size, 700, face) > maxW) size = 10;
          }
          this.text(this.ellipsis(label, maxW, size, 700, face), labelX, y + 10, { color: it.color, size, weight: 700, font: face, glow: 6 });

          // faint rail
          ctx.strokeStyle = C.faint;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x0, barY);
          ctx.lineTo(x1, barY);
          ctx.stroke();

          // the set, grown from the left by prog
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, y, x0 + (x1 - x0 + 20) * prog, trackH + 20);
          ctx.clip();
          this.drawMSet(set, barY, it.color, it.answer ? 9 : 6);
          ctx.restore();

          // ✓ / ✗ at the right
          this.text(holds ? '✓' : '✗', this.W - this.mPadR / 2, barY, { color: holds ? C.yes : C.no, size: 16, weight: 700, align: 'center', glow: 8 });
          ctx.restore();
        });

        // critical values: dashed guides through all tracks
        if (this.revealT > 0.6) {
          ctx.save();
          ctx.globalAlpha = clamp((this.revealT - 0.6) / 0.4, 0, 1);
          ctx.setLineDash([2, 4]);
          ctx.strokeStyle = rgba(C.hint, 0.25);
          for (const c of this.R.criticals) {
            const px = this.mPx(c);
            if (px < x0 - 1 || px > x1 + 1) continue;
            ctx.beginPath();
            ctx.moveTo(px, tracksTop + 14);
            ctx.lineTo(px, mAxis);
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      // m axis with exploration paint
      ctx.strokeStyle = rgba(C.axis, 0.5);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x0 - 10, mAxis);
      ctx.lineTo(x1 + 14, mAxis);
      ctx.stroke();
      this.text('m', x1 + 22, mAxis, { color: C.dim, size: 13, font: MONO });

      this.drawPaint(mAxis);

      const step = niceStep(this.mMax - this.mMin, this.W < 520 ? 6 : 12);
      const critLabels = this.revealT > 0.6 ? this.R.criticals : [];
      for (let v = Math.ceil(this.mMin / step) * step; v <= this.mMax + 1e-9; v += step) {
        const px = this.mPx(v);
        ctx.strokeStyle = rgba(C.axis, 0.4);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px, mAxis - 4);
        ctx.lineTo(px, mAxis + 4);
        ctx.stroke();
        const half = this.measure(dec(v), 11, 500, MONO) / 2;
        const near = critLabels.some((c) => Math.abs(this.mPx(c) - px) < half + this.measure(Solver.frac(c), 12, 700, MONO) / 2 + 3);
        if (!near) this.text(dec(v), px, mAxis + 18, { color: C.dim, size: 11, align: 'center', font: MONO });
      }
      const rowEnd = [-Infinity, -Infinity, -Infinity];
      for (const c of critLabels) {
        const px = this.mPx(c);
        if (px < x0 - 1 || px > x1 + 1) continue;
        const str = Solver.frac(c);
        const half = this.measure(str, 12, 700, MONO) / 2;
        const row = rowEnd.findIndex((end) => px - half > end + 4);
        if (row < 0) continue; // still listed in the chips below the picture
        rowEnd[row] = px + half;
        this.text(str, px, mAxis + 18 + row * 14, { color: C.crit, size: 12, weight: 700, align: 'center', font: MONO, glow: 6 });
      }

      // the scanner: current m
      const mx = this.mPx(clamp(this.m, this.mMin, this.mMax));
      const col = this.truth ? C.yes : C.no;
      const sg = ctx.createLinearGradient(0, tracksTop, 0, mAxis);
      sg.addColorStop(0, rgba(col, 0));
      sg.addColorStop(1, rgba(col, 0.7));
      ctx.fillStyle = sg;
      ctx.fillRect(mx - 1, tracksTop, 2, mAxis - tracksTop);
      ctx.save();
      ctx.shadowColor = col;
      ctx.shadowBlur = 18;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(mx, mAxis - 3);
      ctx.lineTo(mx - 8, mAxis - 15);
      ctx.lineTo(mx + 8, mAxis - 15);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(mx, mAxis, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawMSet(S, y, color, thick) {
      const ctx = this.ctx;
      const x0 = this.padL;
      const x1 = this.W - this.mPadR;
      ctx.save();
      ctx.lineCap = 'butt';
      for (const iv of S) {
        const a = clamp(this.mPx(iv.lo), x0 - 6, x1 + 6);
        const b = clamp(this.mPx(iv.hi), x0 - 6, x1 + 6);
        ctx.shadowColor = color;
        ctx.shadowBlur = 12;
        ctx.strokeStyle = color;
        ctx.lineWidth = thick;
        ctx.beginPath();
        ctx.moveTo(a, y);
        ctx.lineTo(Math.max(b, a + 0.01), y);
        ctx.stroke();
        ctx.shadowBlur = 0;
        for (const [v, closed, px] of [[iv.lo, iv.loC, a], [iv.hi, iv.hiC, b]]) {
          if (!Number.isFinite(v)) {
            // arrow for infinity
            const s = v > 0 ? 1 : -1;
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(px - s * 7, y - thick);
            ctx.lineTo(px + s * 2, y);
            ctx.lineTo(px - s * 7, y + thick);
            ctx.stroke();
            continue;
          }
          ctx.beginPath();
          ctx.arc(px, y, thick * 0.5 + 2.5, 0, Math.PI * 2);
          ctx.fillStyle = closed ? color : C.hole;
          ctx.fill();
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    drawPaint(y) {
      const ctx = this.ctx;
      const x0 = this.padL;
      const x1 = this.W - this.mPadR;
      ctx.save();
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      let i = 0;
      while (i < PAINT_N) {
        const v = this.paint[i];
        let j = i;
        while (j + 1 < PAINT_N && this.paint[j + 1] === v) j++;
        if (v !== 0) {
          const col = v > 0 ? C.yes : C.no;
          ctx.strokeStyle = rgba(col, v > 0 ? 0.85 : 0.55);
          ctx.shadowColor = col;
          ctx.shadowBlur = v > 0 ? 12 : 4;
          ctx.beginPath();
          ctx.moveTo(lerp(x0, x1, i / (PAINT_N - 1)), y);
          ctx.lineTo(lerp(x0, x1, j / (PAINT_N - 1)) + 0.5, y);
          ctx.stroke();
        }
        i = j + 1;
      }
      ctx.restore();
    }

    drawParticles() {
      const ctx = this.ctx;
      ctx.save();
      ctx.globalCompositeOperation = C.blend;
      for (const p of this.particles) {
        const t = p.age / p.life;
        ctx.globalAlpha = (1 - t) * (t < 0.1 ? t * 10 : 1);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - t * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }
      for (const r of this.rings) {
        const t = r.age / r.life;
        ctx.globalAlpha = (1 - t) * 0.8;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2.5 * (1 - t) + 0.5;
        ctx.beginPath();
        ctx.arc(r.x, r.y, lerp(r.r0, r.r1, 1 - Math.pow(1 - t, 3)), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  window.Scene = Scene;
  window.SceneColors = C;
  window.SceneUtil = { rgba, clamp, dec, niceStep, FONT, MONO };
})();
