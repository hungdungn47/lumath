// Module: intervals & sets. A and B slide along the x number line as m changes.
(function () {
  'use strict';

  const C = window.SceneColors;
  const { rgba, clamp, dec, niceStep, FONT, MONO } = window.SceneUtil;
  const { epStr } = Solver;
  const t = I18n.t;
  const circled = (i) => '①②③④⑤⑥'[i] || String(i + 1);

  class IntervalView {
    constructor(P) {
      this.P = P;
      this.height = 292;
      this.rows = { rowA: 104, rowB: 164, axis: 226 };
      this.trail = [];
    }

    setup(s) {
      const P = this.P;
      const xs = [];
      for (let i = 0; i <= 60; i++) {
        const m = s.mMin + ((s.mMax - s.mMin) * i) / 60;
        for (const e of [P.A.lo, P.A.hi, P.B.lo, P.B.hi]) if (!e.inf) xs.push(e.a * m + e.b);
      }
      let xMin = Math.min(...xs);
      let xMax = Math.max(...xs);
      if (xMax - xMin < 4) {
        const c = (xMin + xMax) / 2;
        xMin = c - 2;
        xMax = c + 2;
      }
      const pad = (xMax - xMin) * 0.06;
      this.xMin = xMin - pad;
      this.xMax = xMax + pad;
    }

    xPx(x) {
      if (x === -Infinity) return -20;
      if (x === Infinity) return this.s.W + 20;
      const s = this.s;
      return s.padL + ((x - this.xMin) / (this.xMax - this.xMin)) * (s.W - s.padL - s.padR);
    }

    setAt(name, m) {
      const S = this.P[name];
      return { lo: Solver.evalEp(S.lo, m), hi: Solver.evalEp(S.hi, m), loC: S.loC, hiC: S.hiC };
    }

    intersection(m) {
      const a = this.setAt('A', m);
      const b = this.setAt('B', m);
      if (a.lo > a.hi || b.lo > b.hi) return null;
      const I = Solver.intersect([a], [b]);
      return I.length ? I[0] : null;
    }

    step(s, dt) {
      this.s = s;
      // trail of A
      const a = this.setAt('A', s.m);
      const p1 = this.xPx(a.lo);
      const p2 = this.xPx(a.hi);
      const last = this.trail[this.trail.length - 1];
      if (!last || Math.abs(last.p1 - p1) > 0.6 || Math.abs(last.p2 - p2) > 0.6) {
        this.trail.push({ p1, p2 });
        if (this.trail.length > 14) this.trail.shift();
      } else if (this.trail.length) this.trail.shift();

      // sparks rising from A ∩ B
      const I = this.intersection(s.m);
      if (I) {
        const q1 = clamp(this.xPx(I.lo), 0, s.W);
        const q2 = clamp(this.xPx(I.hi), 0, s.W);
        const rate = clamp((q2 - q1) / 14, 0.6, 7) * dt * 60;
        for (let i = 0; i < rate; i++) {
          if (Math.random() > rate - i) break;
          s.spawn({
            x: q1 + Math.random() * (q2 - q1), y: s.L.axis, vx: Math.random() * 28 - 14, vy: -25 - Math.random() * 45,
            life: 0.6 + Math.random() * 0.8, size: 0.8 + Math.random() * 1.6, color: C.inter, drag: 0.98, g: -10,
          });
        }
      }
    }

    focusPoint(s) {
      const a = this.setAt('A', s.m);
      return [clamp((this.xPx(a.lo) + this.xPx(a.hi)) / 2, 30, s.W - 30), s.L.rowA];
    }

    draw(s) {
      this.s = s;
      this.drawTop(s);
    }

    drawTop(s) {
      const ctx = s.ctx;
      const { axis } = s.L;

      // axis with ticks
      ctx.strokeStyle = rgba(C.axis, 0.55);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(8, axis);
      ctx.lineTo(s.W - 8, axis);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s.W - 8, axis);
      ctx.lineTo(s.W - 16, axis - 5);
      ctx.moveTo(s.W - 8, axis);
      ctx.lineTo(s.W - 16, axis + 5);
      ctx.stroke();
      s.text('x', s.W - 12, axis - 16, { color: C.dim, size: 13, align: 'center', font: MONO });

      const step = niceStep(this.xMax - this.xMin, s.W < 520 ? 7 : 14);
      for (let v = Math.ceil(this.xMin / step) * step; v <= this.xMax; v += step) {
        const px = this.xPx(v);
        ctx.strokeStyle = rgba(C.axis, 0.35);
        ctx.beginPath();
        ctx.moveTo(px, axis - 4);
        ctx.lineTo(px, axis + 4);
        ctx.stroke();
        s.text(dec(v), px, axis + 16, { color: C.dim, size: 11, align: 'center', font: MONO });
      }

      // intersection glow on the axis
      const I = this.intersection(s.m);
      if (I) {
        const q1 = this.xPx(I.lo);
        const q2 = this.xPx(I.hi);
        const pulse = 0.75 + 0.25 * Math.sin(s.time * 5);
        ctx.save();
        ctx.shadowColor = C.inter;
        ctx.shadowBlur = 22 * pulse;
        ctx.strokeStyle = C.inter;
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(clamp(q1, -10, s.W + 10), axis);
        ctx.lineTo(clamp(q2, -10, s.W + 10), axis);
        ctx.stroke();
        ctx.restore();
        const mid = clamp((clamp(q1, 0, s.W) + clamp(q2, 0, s.W)) / 2, 40, s.W - 40);
        s.text('A ∩ B', mid, axis - 16, { color: C.inter, size: 12, weight: 700, align: 'center', glow: 10 });
      }

      // focus highlight (drawn under the bands)
      const ft = typeof s.focus === 'number' ? s.tracks[s.focus] : null;
      if (ft) {
        const holds = Solver.contains(ft.atom.set, s.m);
        const col = holds ? C.yes : C.no;
        for (const ref of ft.atom.refs) {
          const S = this.setAt(ref[0], s.m);
          const v = S[ref.slice(2)];
          if (!Number.isFinite(v)) continue;
          const px = this.xPx(v);
          const g = ctx.createLinearGradient(0, s.L.rowA - 40, 0, axis);
          g.addColorStop(0, rgba(ft.color, 0));
          g.addColorStop(1, rgba(ft.color, 0.28));
          ctx.fillStyle = g;
          ctx.fillRect(px - 9, s.L.rowA - 40, 18, axis - s.L.rowA + 40);
          const r = 11 + 3 * Math.sin(s.time * 6);
          ctx.strokeStyle = col;
          ctx.lineWidth = 2;
          ctx.shadowColor = col;
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.arc(px, axis, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
      }

      // ghost trail of A
      this.trail.forEach((tr, i) => {
        const a = (i / this.trail.length) * 0.07;
        if (tr.p2 > tr.p1) {
          ctx.fillStyle = rgba(C.A, a);
          ctx.beginPath();
          ctx.roundRect(tr.p1, s.L.rowA - 13, tr.p2 - tr.p1, 26, 8);
          ctx.fill();
        }
      });

      this.drawBand(s, 'B', s.L.rowB);
      this.drawBand(s, 'A', s.L.rowA);

      // touching endpoints flash
      const a = this.setAt('A', s.m);
      const b = this.setAt('B', s.m);
      const tol = (this.xMax - this.xMin) * 0.0015;
      for (const [va, ca] of [[a.lo, a.loC], [a.hi, a.hiC]]) {
        for (const [vb, cb] of [[b.lo, b.loC], [b.hi, b.hiC]]) {
          if (Number.isFinite(va) && Number.isFinite(vb) && Math.abs(va - vb) < tol) {
            const px = this.xPx(va);
            const shared = ca && cb;
            s.text(t(shared ? 'scene.touchShared' : 'scene.touchNot'), clamp(px, 90, s.W - 90), axis + 56, {
              color: shared ? C.inter : C.no, size: 11, weight: 600, align: 'center', glow: 8,
            });
          }
        }
      }
    }

    drawBand(s, name, y) {
      const ctx = s.ctx;
      const color = C[name];
      const S = this.setAt(name, s.m);
      const P = this.P[name];
      const { axis } = s.L;
      const p1 = this.xPx(S.lo);
      const p2 = this.xPx(S.hi);
      const h = 26;

      // set name + current value
      const valueStr = `${name} = ${S.loC ? '[' : '('}${Number.isFinite(S.lo) ? dec(S.lo) : '−∞'}; ${Number.isFinite(S.hi) ? dec(S.hi) : '+∞'}${S.hiC ? ']' : ')'}`;

      if (S.lo > S.hi || (S.lo === S.hi && !(S.loC && S.hiC))) {
        // empty set at this m
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = rgba(C.no, 0.8);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(Math.min(p1, p2), y - h / 2, Math.abs(p2 - p1) || 2, h, 8);
        ctx.stroke();
        ctx.setLineDash([]);
        s.text(t('scene.empty', { name }), clamp((p1 + p2) / 2, 140, s.W - 140), y, { color: C.no, size: 12, weight: 600, align: 'center', glow: 6 });
        s.text(name, 14, y, { color, size: 18, weight: 700, glow: 12 });
        return;
      }

      // drop lines to the axis
      ctx.setLineDash([3, 5]);
      ctx.strokeStyle = rgba(color, 0.45);
      ctx.lineWidth = 1;
      for (const p of [p1, p2]) {
        if (p < 0 || p > s.W) continue;
        ctx.beginPath();
        ctx.moveTo(p, y + h / 2);
        ctx.lineTo(p, axis);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // body
      const L = clamp(p1, -30, s.W + 30);
      const R = clamp(p2, -30, s.W + 30);
      const g = ctx.createLinearGradient(L, 0, R, 0);
      const span = Math.max(R - L, 1);
      g.addColorStop(0, rgba(color, S.lo === -Infinity ? 0 : 0.42));
      g.addColorStop(Math.min(0.5, 60 / span), rgba(color, 0.3));
      g.addColorStop(Math.max(0.5, 1 - 60 / span), rgba(color, 0.3));
      g.addColorStop(1, rgba(color, S.hi === Infinity ? 0 : 0.42));
      ctx.save();
      ctx.shadowColor = color;
      ctx.shadowBlur = 18;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(L, y - h / 2, R - L, h, 7);
      ctx.fill();
      ctx.restore();
      // shimmering highlight sweeping across the band
      const sx = L + ((s.time * 0.35 + (name === 'A' ? 0 : 0.5)) % 1) * (R - L);
      const sg = ctx.createLinearGradient(sx - 40, 0, sx + 40, 0);
      sg.addColorStop(0, rgba('#ffffff', 0));
      sg.addColorStop(0.5, rgba('#ffffff', 0.13));
      sg.addColorStop(1, rgba('#ffffff', 0));
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(L, y - h / 2, R - L, h, 7);
      ctx.clip();
      ctx.fillStyle = sg;
      ctx.fillRect(sx - 40, y - h / 2, 80, h);
      ctx.restore();

      // brackets / infinity arrows
      this.bracket(s, p1, y, 'L', S.loC, color, S.lo === -Infinity);
      this.bracket(s, p2, y, 'R', S.hiC, color, S.hi === Infinity);

      // endpoint dots on the axis
      for (const [p, closed] of [[p1, S.loC], [p2, S.hiC]]) {
        if (p < 0 || p > s.W) continue;
        ctx.beginPath();
        ctx.arc(p, axis, 5, 0, Math.PI * 2);
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
        ctx.fillStyle = closed ? color : C.hole;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // endpoint labels (A above its band, B below its band)
      const labelY = name === 'A' ? y - 28 : s.L.axis + 36;
      const labels = [];
      for (const [e, v, p] of [[P.lo, S.lo, p1], [P.hi, S.hi, p2]]) {
        if (e.inf) continue;
        const str = e.a === 0 ? dec(v) : `${Solver.linStr(e.a, e.b)} = ${dec(v)}`;
        ctx.font = `600 12px ${MONO}`;
        labels.push({ str, p, w: ctx.measureText(str).width });
      }
      if (labels.length === 2) {
        const [l1, l2] = labels;
        const need = (l1.w + l2.w) / 2 + 10;
        if (l2.p - l1.p < need) {
          const c = (l1.p + l2.p) / 2;
          // keep the pair inside the canvas together, or clamping would stack them again
          const mid = clamp(c, 4 + l1.w / 2 + need / 2, s.W - 4 - l2.w / 2 - need / 2);
          l1.p = mid - need / 2;
          l2.p = mid + need / 2;
        }
      }
      for (const l of labels) {
        s.text(l.str, clamp(l.p, l.w / 2 + 4, s.W - l.w / 2 - 4), labelY, { color, size: 12, weight: 600, align: 'center', font: MONO, glow: name === 'B' ? 6 : 0 });
      }

      // set name at the far left, current interval near it
      s.text(name, 14, y, { color, size: 18, weight: 700, glow: 12 });
      if (name === 'A' || s.W > 700) {
        const nameY = name === 'A' ? y - 52 : y + 50;
        const valX = clamp((clamp(p1, 0, s.W) + clamp(p2, 0, s.W)) / 2, 80, s.W - 80);
        if (name === 'A') s.text(valueStr, valX, nameY, { color: rgba(color, 0.75), size: 12, weight: 500, align: 'center', font: MONO });
      }
    }

    bracket(s, x, y, side, closed, color, infinite) {
      const ctx = s.ctx;
      if (infinite) {
        const ax = side === 'L' ? 14 : s.W - 14;
        const dir = side === 'L' ? -1 : 1;
        s.text(side === 'L' ? '−∞' : '+∞', ax - dir * 4, y - 22, { color, size: 12, weight: 600, align: 'center', font: MONO });
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ax - dir * 10, y - 6);
        ctx.lineTo(ax, y);
        ctx.lineTo(ax - dir * 10, y + 6);
        ctx.stroke();
        return;
      }
      if (x < -10 || x > s.W + 10) return;
      const h = 40;
      const d = side === 'L' ? 1 : -1;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      if (closed) {
        ctx.moveTo(x + d * 8, y - h / 2);
        ctx.lineTo(x, y - h / 2);
        ctx.lineTo(x, y + h / 2);
        ctx.lineTo(x + d * 8, y + h / 2);
      } else {
        ctx.moveTo(x + d * 9, y - h / 2);
        ctx.quadraticCurveTo(x - d * 7, y, x + d * 9, y + h / 2);
      }
      ctx.stroke();
      ctx.restore();
    }
  }


  // ---------- module definition ----------

  const setRow = (n) => ({
    name: `${n} =`, color: n,
    items: [{ br: `${n}loC`, end: 'lo', input: `${n}lo` }, { input: `${n}lo` }, ';', { input: `${n}hi` }, { br: `${n}hiC`, end: 'hi', input: `${n}hi` }],
  });

  const preset = (key, math, A, B, rel) => ({
    key, math,
    state: {
      AloC: A[0] === '[', Alo: A[1], Ahi: A[2], AhiC: A[3] === ']',
      BloC: B[0] === '[', Blo: B[1], Bhi: B[2], BhiC: B[3] === ']', rel,
    },
  });

  const A1 = ['[', 'm-1', 'm+3', ']'];
  const B1 = ['(', '-1', '5', ')'];
  const setText = (S) => `${S.loC ? '[' : '('}${epStr(S.lo)}; ${epStr(S.hi)}${S.hiC ? ']' : ')'}`;

  Modules.push({
    id: 'intervals',
    group: 'basics',
    brackets: true,
    rows: [setRow('A'), setRow('B')],
    hint: 'build.hint',
    findTitle: 'build.find',
    rels: ['overlap', 'disjoint', 'AsubB', 'BsubA'].map((key) => ({ key, sym: () => Solver.RELATIONS[key].sym, words: () => t('relbtn.' + key) })),
    presets: [
      preset('overlap', 'A = [m−1; m+3], B = (−1; 5)', A1, B1, 'overlap'),
      preset('disjoint', 'A = [m−1; m+3], B = (−1; 5)', A1, B1, 'disjoint'),
      preset('AsubB', 'A = [m−1; m+3], B = (−1; 5)', A1, B1, 'AsubB'),
      preset('BsubA', 'A = (m; m+5), B = [1; 3]', ['(', 'm', 'm+5', ')'], ['[', '1', '3', ']'], 'BsubA'),
      preset('stretch', 'A = [m; 2m+1], B = (1; 4)', ['[', 'm', '2m+1', ']'], ['(', '1', '4', ')'], 'overlap'),
      preset('inf', 'A = (m; m+1), B = (−∞; 3]', ['(', 'm', 'm+1', ')'], ['(', '-inf', '3', ']'], 'disjoint'),
      preset('both', 'A = [m; m+2], B = [2m−1; 2m+3]', ['[', 'm', 'm+2', ']'], ['[', '2m-1', '2m+3', ']'], 'AsubB'),
      preset('reversed', 'A = [−m; 3−m], B = [0; 5]', ['[', '-m', '3-m', ']'], ['[', '0', '5', ']'], 'AsubB'),
    ],

    build(state, read) {
      const set = (name) => {
        const lo = read.endpoint(`${name}lo`);
        const hi = read.endpoint(`${name}hi`);
        if (lo.inf === 1) read.fail(`${name}lo`, t('err.loInf', { name }));
        if (hi.inf === -1) read.fail(`${name}hi`, t('err.hiInf', { name }));
        return { lo, hi, loC: state[`${name}loC`] && !lo.inf, hiC: state[`${name}hiC`] && !hi.inf };
      };
      const P = { A: set('A'), B: set('B'), rel: state.rel };
      const R = Solver.solve(P);
      const nV = R.validity.length;
      R.atoms = [...R.validity, ...R.conditions];
      R.atoms.forEach((a, i) => {
        a.tag = i < nV ? 'V' : circled(i - nV);
        a.label = a.result || a.lines[a.lines.length - 1];
      });
      const and = ` ${t('scene.AND')} `;
      const conds = R.conditions.map((_, i) => circled(i)).join(R.combine === 'and' ? and : ` ${t('scene.OR')} `);
      R.answerExpr = (nV && R.combine === 'or' ? `(${conds})` : conds) + (nV ? `${and}V` : '');

      const tags = R.conditions.map((_, i) => circled(i)).join(` ${t(R.combine === 'and' ? 'word.and' : 'word.or')} `);
      return {
        R,
        view: new IntervalView(P),
        statement: t('stmt', {
          A: `<span class="A">A = ${setText(P.A)}</span>`,
          B: `<span class="B">B = ${setText(P.B)}</span>`,
          rel: `<span class="rel">${R.relSym}</span>`,
          words: R.relWords,
        }),
        intro: t('steps.intro', { rel: R.relSym, words: R.relWords, need: t(R.combine === 'and' ? 'steps.needAll' : 'steps.needOne') }),
        combine: t(R.combine === 'and' ? 'steps.combineAnd' : 'steps.combineOr', { tags }),
        combineNote: nV ? t('steps.combineV') : '',
      };
    },
  });
})();
