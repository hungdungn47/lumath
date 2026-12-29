// Compact way to define one "find m" question per textbook lesson.
// Every number in a statement is an input that also accepts a linear expression in m.
// Inputs become polynomials in m, conditions are polynomial comparisons, and the exact
// answer set comes from the real roots of those polynomials (Problems.regions).
(function () {
  'use strict';

  const C = window.SceneColors;
  const { rgba, dec, MONO } = window.SceneUtil;
  // used while building, which also runs without a canvas (tests)
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const t = I18n.t;
  const TAGS = '①②③④';
  const L = (vi, en) => (I18n.lang === 'vi' ? vi : en);

  // ---------- polynomials in m, lowest degree first ----------

  const P = (x) => (Array.isArray(x) ? x : [x]);
  const add = (...ps) => {
    const out = [];
    for (const p of ps) P(p).forEach((c, i) => (out[i] = (out[i] || 0) + c));
    return out;
  };
  const neg = (p) => P(p).map((c) => -c);
  const sub = (a, b) => add(a, neg(b));
  const mul = (...ps) =>
    ps.map(P).reduce((a, b) => {
      const out = new Array(a.length + b.length - 1).fill(0);
      a.forEach((x, i) => b.forEach((y, j) => (out[i + j] += x * y)));
      return out;
    }, [1]);
  const sq = (p) => mul(p, p);
  const at = (p, m) => P(p).reduceRight((s, c) => s * m + c, 0);
  const trim = (p) => {
    const q = [...P(p)];
    const big = Math.max(1, ...q.map(Math.abs));
    while (q.length > 1 && Math.abs(q[q.length - 1]) < 1e-11 * big) q.pop();
    return q;
  };
  // magnitude of the terms, so "is it zero" is judged relative to their size
  const size = (p, m) => P(p).reduce((s, c, i) => s + Math.abs(c * m ** i), 0);
  const isZero = (p, m) => Math.abs(at(p, m)) <= 1e-9 * Math.max(1, size(p, m));

  function roots(poly) {
    const p = trim(poly);
    const n = p.length - 1;
    if (n < 1) return [];
    if (n <= 2) return Problems.roots(p);
    // between two critical points a polynomial is monotonic, so bisection finds every root
    const crit = roots(p.slice(1).map((c, i) => c * (i + 1)));
    const bound = 1 + Math.max(...p.map((c) => Math.abs(c / p[n])));
    const pts = [-bound, ...crit, bound];
    const out = crit.filter((c) => isZero(p, c));
    for (let i = 0; i + 1 < pts.length; i++) {
      let [lo, hi] = [pts[i], pts[i + 1]];
      if (isZero(p, lo) || isZero(p, hi) || at(p, lo) * at(p, hi) > 0) continue;
      for (let k = 0; k < 90; k++) {
        const mid = (lo + hi) / 2;
        if (at(p, lo) * at(p, mid) <= 0) hi = mid;
        else lo = mid;
      }
      out.push((lo + hi) / 2);
    }
    return out.sort((a, b) => a - b);
  }

  // ---------- writing expressions ----------

  const POWER = ['', 'm', 'm²', 'm³', 'm⁴', 'm⁵', 'm⁶', 'm⁷', 'm⁸'];
  function show(poly) {
    const p = trim(poly);
    let s = '';
    for (let i = p.length - 1; i >= 0; i--) {
      const c = p[i];
      if (Math.abs(c) < 1e-9) continue;
      let k = Solver.frac(Math.abs(c));
      if (i) k = Math.abs(Math.abs(c) - 1) < 1e-9 ? '' : k.includes('/') ? `(${k})` : k;
      s += (s ? (c < 0 ? ' − ' : ' + ') : c < 0 ? '−' : '') + k + POWER[i];
    }
    return s || '0';
  }
  const paren = (p) => (/ |^−/.test(show(p)) ? `(${show(p)})` : show(p));
  // sum([[a, 'x²'], [b, 'x'], [c, '']]) → "x² − 2x + m"
  function sum(terms) {
    let out = '';
    for (const [p, suffix] of terms) {
      if (trim(p).every((c) => Math.abs(c) < 1e-9)) continue;
      let body = show(p);
      const many = / /.test(body);
      const minus = !many && body.startsWith('−');
      if (minus) body = body.slice(1);
      if (many && (suffix || out)) body = `(${body})`;
      if (body === '1' && suffix) body = '';
      out += out ? (minus ? ' − ' : ' + ') : minus ? '−' : '';
      out += body ? body + suffix : suffix.trimStart();
    }
    return out || '0';
  }
  const tuple = (...ps) => `(${ps.map(show).join('; ')})`;

  // "… bằng 36", "… lớn hơn 36": a comparison spelled out inside a sentence
  const WORDS = { '=': ['bằng', 'equal to'], '>': ['lớn hơn', 'greater than'], '≥': ['không nhỏ hơn', 'at least'], '<': ['nhỏ hơn', 'less than'], '≤': ['không lớn hơn', 'at most'] };

  // Box labels and dropdown options are written in Vietnamese; this is their English.
  const LABELS = {
    'so với': 'compare with', 'so với trung vị': 'vs median', 'y so với': 'y compared with', miền: 'region', '|AB| so với': '|AB| compared with',
    '|s·a| so với': '|s·a| compared with', 'độ dài': 'length', 'số đúng': 'exact value', 'gần đúng': 'approximation', mẫu: 'data', trên: 'on', 'hệ số góc': 'slope',
    quần: 'trousers', giày: 'shoes', áo: 'shirts', 'cách chọn': 'ways', từ: 'from', đến: 'to', đếm: 'count', 'đoạn thẳng': 'segments',
    vectơ: 'vectors', 'tam giác': 'triangles', 'số lượng': 'how many', điểm: 'points', 'bi đỏ': 'red', 'bi xanh': 'blue',
    'P(đỏ)': 'P(red)', 'giới hạn': 'limit', 'hệ số': 'coefficient', 'số mặt': 'faces', tổng: 'sum', nhóm: 'groups', đầu: 'start',
    rộng: 'width', 'tần số': 'frequency', mốt: 'mode', 'nhóm 1': 'group 1', 'nhóm 2': 'group 2', 'nhóm 3': 'group 3',
    'phương l': 'direction l', 'cơ số': 'base', 'số mũ': 'exponents', 'biểu thức': 'argument', góc: 'angle', đáy: 'base', cao: 'height',
    'độc lập': 'independent', 'xung khắc': 'exclusive', 'tại x₀': 'at x₀', 'd qua': 'd through', 'd₁ qua': 'd₁ through',
    'd₂ qua': 'd₂ through', 'α =': 'α =', 'mốc': 'bounds', 'đầu mút cuối': 'last end', cận: 'bounds', 'giao điểm': 'point',
    'bán kính': 'radius', 'tỉ lệ bệnh': 'disease rate', 'dương tính đúng': 'true positive', 'dương tính giả': 'false positive',
    'P(bệnh|+)': 'P(sick|+)', 'BPT': 'ineq.', 'F(0) =': 'F(0) =',
  };
  const label = (text) => L(text, LABELS[text] || text);

  // ---------- conditions ----------

  const TEST = {
    '>': (v, z) => !z && v > 0,
    '≥': (v, z) => z || v > 0,
    '<': (v, z) => !z && v < 0,
    '≤': (v, z) => z || v < 0,
    '=': (v, z) => z,
    '≠': (v, z) => !z,
  };
  const cond = (breaks, test, line) => ({ breaks, test, line });
  // poly <op> 0
  const cmp = (p, op) => cond(roots(p), (m) => TEST[op](at(p, m), isZero(p, m)), `${show(p)} ${op} 0`);
  const join = (word, pick, cs) => cond(cs.flatMap((c) => c.breaks), (m) => cs[pick]((c) => c.test(m)), cs.map((c) => c.line).join(`  ${word}  `));
  const and = (...cs) => join(L('và', 'and'), 'every', cs);
  const or = (...cs) => join(L('hoặc', 'or'), 'some', cs);
  // √Q <op> k·√N, with Q, N ≥ 0
  function rootCmp(Q, k, op, N = [1], line) {
    const diff = sub(Q, mul(sq(k), N));
    return cond(
      [...roots(diff), ...roots(k)],
      (m) => {
        const kv = at(k, m);
        if (kv < 0 && !isZero(k, m)) return op === '>' || op === '≥' || op === '≠';
        return TEST[op](at(diff, m), isZero(diff, m));
      },
      line || `${show(Q)} ${op} ${show(mul(sq(k), N))}`,
    );
  }
  // q(x) = A x² + B x + C <op> 0 for every x (all) or for some x
  function quad(A, B, K, op, all) {
    const D = sub(sq(B), mul(4, A, K));
    const test = (m) => {
      const up = op[0] === '>' || op === '≥';
      if (isZero(A, m)) {
        if (isZero(B, m)) return TEST[op](at(K, m), isZero(K, m));
        return !all;
      }
      const opensRight = at(A, m) > 0 === up; // the sign we want appears far out
      if (all && !opensRight) return false;
      if (!all && opensRight) return true;
      const extreme = -at(D, m) / (4 * at(A, m));
      return TEST[op](extreme, isZero(D, m));
    };
    return cond([A, B, K, D].flatMap(roots), test, `a = ${show(A)},  Δ = ${show(D)}`);
  }

  // m restricted to whole numbers lo..hi
  const ints = (lo, hi) => Array.from({ length: Math.max(0, hi - lo + 1) }, (_, i) => lo + i);
  const isInt = (m) => Math.abs(m - Math.round(m)) < 1e-6;
  const whole = (lo, hi, test, line) => cond(ints(lo - 1, hi + 1), (m) => isInt(m) && Math.round(m) >= lo && Math.round(m) <= hi && test(Math.round(m)), line);

  // ---------- drawing on top of the plot helper ----------

  // Spread into a spec to draw it in space (js/space.js). points(values) lists what must stay
  // in the picture, besides the origin and a piece of the axes; cam is the first view.
  const space = (points, base = [[0, 0, -1.8], [2.5, 2.5, 2.5]]) => ({ space: true, fit: (v) => [...points(v), [0, 0, 0], ...base] });
  const num = (v) => (Number.isFinite(v) ? dec(v) : '–');

  function pen(g, s) {
    const ctx = s.ctx;
    const pt = ([x, y]) => [g.X(x), g.Y(y)];
    const path = (pts) => {
      ctx.beginPath();
      pts.forEach((p, i) => (i ? ctx.lineTo(...pt(p)) : ctx.moveTo(...pt(p))));
    };
    const finite = (...pts) => pts.every((p) => p.every(Number.isFinite));
    const placed = []; // boxes of the labels drawn this frame
    const d = {
      g,
      s,
      seg(a, b, color = C.A, width = 2.5, dash = []) {
        if (finite(a, b)) g.line(a[0], a[1], b[0], b[1], color, { width, dash, glow: dash.length ? 0 : 8 });
      },
      // line ax + by = c across the whole plot
      line(a, b, c, color, width, dash) {
        if (Math.abs(b) > 1e-9) d.seg([g.x0, (c - a * g.x0) / b], [g.x1, (c - a * g.x1) / b], color, width, dash);
        else if (Math.abs(a) > 1e-9) d.seg([c / a, g.y0], [c / a, g.y1], color, width, dash);
      },
      fn(f, color = C.A, from, to) {
        const colorAt = typeof color === 'function' ? color : () => color;
        g.curve(f, colorAt, { from: from ?? g.x0, to: to ?? g.x1 });
      },
      arrow(a, b, color = C.A, label) {
        if (!finite(a, b)) return;
        d.seg(a, b, color, 2.5);
        const [p, q] = [pt(a), pt(b)];
        const ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
        if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 8) {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.moveTo(...q);
          ctx.lineTo(q[0] - 12 * Math.cos(ang - 0.4), q[1] - 12 * Math.sin(ang - 0.4));
          ctx.lineTo(q[0] - 12 * Math.cos(ang + 0.4), q[1] - 12 * Math.sin(ang + 0.4));
          ctx.fill();
        }
        if (label) d.label(b, label, color);
      },
      dot(p, color = C.inter, r = 6, hollow = false) {
        if (finite(p)) g.dot(p[0], p[1], color, { r, hollow });
      },
      label(p, text, color = C.text, dx = 8, dy = -10) {
        if (!finite(p)) return;
        const [x, y] = pt(p);
        ctx.font = `700 13px ${MONO}`;
        const w = ctx.measureText(text).width;
        const left = clamp(x + dx, 14, Math.max(14, s.W - 14 - w));
        const at0 = clamp(y + dy, g.box.y + 8, g.box.y + g.box.h - 8);
        const free = (top) => !placed.some((b) => left < b.r && left + w > b.l && Math.abs(top - b.y) < 14);
        const row = [0, 16, -16, 32, -32].map((k) => at0 + k).find(free) ?? at0;
        placed.push({ l: left, r: left + w, y: row });
        s.text(text, left, row, { color, size: 13, weight: 700, font: MONO });
      },
      poly(pts, color = C.A, fill = 0.14) {
        if (!finite(...pts)) return;
        g.inside(() => {
          path(pts);
          ctx.closePath();
          ctx.fillStyle = rgba(color, fill);
          ctx.fill();
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          ctx.stroke();
        });
      },
      circ(c, r, color = C.A, fill = 0.1, from = 0, to = Math.PI * 2) {
        if (!finite(c, [r])) return;
        g.inside(() => {
          const [x, y] = pt(c);
          ctx.beginPath();
          ctx.arc(x, y, Math.max(0, g.X(c[0] + r) - x), -to, -from);
          ctx.fillStyle = rgba(color, fill);
          ctx.fill();
          ctx.strokeStyle = color;
          ctx.lineWidth = 2.5;
          ctx.stroke();
        });
      },
      // column between x = a and x = b with height h
      bar(a, b, h, color = C.A, label) {
        d.poly([[a, 0], [b, 0], [b, h], [a, h]], color, 0.3);
        if (label) d.label([(a + b) / 2, h], label, color, -14, -12);
      },
      badge(text, ok) {
        s.pill(16, 68, text, ok === undefined ? C.inter : ok ? C.yes : C.no, { align: 'left', size: 13 });
      },
      note(text, color = C.A) {
        // on narrow screens the badge needs the whole row, so the note goes under the picture
        const narrow = s.W < 620;
        s.textRight(text, s.W - 20, narrow ? 388 : 68, narrow ? s.W - 30 : s.W * 0.6, { color, size: narrow ? 11 : 13, weight: 600, font: MONO });
      },
    };
    return d;
  }

  // Frame the points of interest, gathered at the values of m where the answer changes,
  // so the picture does not rescale while m moves.
  function frame(spec, valuesAt, criticals) {
    const pts = around(criticals).flatMap((m) => spec.fit(valuesAt(m), m)).filter((p) => p.every(Number.isFinite));
    return [0, 1].map((k) => {
      const vs = pts.map((p) => clamp(p[k], -60, 60));
      let lo = Math.min(...vs, 0);
      let hi = Math.max(...vs, 1);
      const pad = (hi - lo) * 0.14 + 0.4;
      return [lo - pad, hi + pad];
    });
  }

  // values of m whose figures must fit in the picture
  const around = (cr) => (cr.length ? [cr[0] - 1, ...cr, cr[cr.length - 1] + 1] : [-2, 0, 2]);

  const cameras = {}; // one per lesson, so editing a number keeps the chosen angle

  function makeSpaceView(id, spec, valuesAt, rel, criticals) {
    const ball = Space.ballAround(around(criticals).flatMap((m) => spec.fit(valuesAt(m), m)));
    const cam = (cameras[id] = cameras[id] || new Space.Camera(spec.cam));
    const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const plot = (s) => {
      // the edge of the ball is rarely used, except sideways on a phone
      const half = ball.r * Math.max(spec.zoom || 0.82, s.W < 420 ? 1 : 0);
      const range = [-half, half];
      return s.plot({ x: 8, y: 84, w: s.W - 16, h: view.height - 118 }, range, range, { equal: true });
    };
    const view = {
      cam,
      get height() {
        return window.innerWidth < 620 ? 430 : 540;
      },
      draw(s) {
        const g = plot(s);
        const d = Space.addSpace(pen(g, s), g, s, cam, ball, { C, rgba });
        spec.draw(d, valuesAt(s.m), s.m, rel);
        d.flush();
      },
      step(s, dt) {
        if (!cam.shown) {
          // swing into place once: shows that the figure has depth and can be turned
          cam.shown = true;
          if (!still()) {
            cam.turn(-0.9, 0.15);
            cam.goTo(cam.home);
          }
        }
        cam.step(dt);
      },
      // named views; 'key' is the direction that shows the lesson's angle or distance best
      hasKey: !!spec.look,
      show(name, m) {
        if (name === 'key') cam.lookAlong(spec.look(valuesAt(m)), still());
        else cam.goTo({ home: cam.home, top: [0, Math.PI / 2], front: [0, 0], side: [Math.PI / 2, 0] }[name], still());
      },
      focusPoint(s) {
        const g = plot(s);
        return [g.X(0), g.Y(0)];
      },
    };
    return view;
  }

  function makeView(id, spec, valuesAt, rel, criticals) {
    if (spec.space) return makeSpaceView(id, spec, valuesAt, rel, criticals);
    const [x, y] = frame(spec, valuesAt, criticals);
    const plot = (s) => s.plot({ x: 8, y: 84, w: s.W - 16, h: 292 }, x, y, { equal: spec.equal });
    return {
      height: 410,
      draw(s) {
        const g = plot(s);
        if (!spec.bare) g.axes();
        spec.draw(pen(g, s), valuesAt(s.m), s.m, rel);
      },
      focusPoint(s) {
        const g = plot(s);
        return [g.X((x[0] + x[1]) / 2), g.Y((y[0] + y[1]) / 2)];
      },
    };
  }

  // ---------- definition ----------

  // Row syntax "label|token token": a token naming a parameter is an input, "?key" a
  // dropdown, anything else is printed. A leading "*" colours the row as the second object.
  function buildRow(text, spec) {
    // split at the last bar: labels such as "P(A|B)" contain bars themselves
    const cut = text.lastIndexOf('|');
    const [head, body] = [text.slice(0, cut), text.slice(cut + 1)];
    const items = body
      .split(' ')
      .filter(Boolean)
      .map((tok) => {
        if (tok in spec.p) return { input: tok };
        if (tok.startsWith('?')) return { select: tok.slice(1), options: spec.selects[tok.slice(1)] };
        return tok.replace(/_/g, ' ');
      });
    return { name: head.replace('*', '').replace(/_/g, ' '), color: head.startsWith('*') ? 'B' : 'A', items };
  }

  // spec: name [vi, en] · p {key: default} · num [keys that must be plain numbers] · rows ·
  //       selects {key: [[value, label]]} · rels [[key, symbol, vi, en]] or ops ['>', …] ·
  //       text(p, rel, state) → [vi, en] · conds(p, rel, state) → [[vi, en, condition]] ·
  //       fit(values) → points · draw(pen, values, m, rel) · want (answer for the defaults)
  //       in space: …space(points) · cam [yaw, pitch] in degrees · look(values) → direction ·
  //       zoom (half the picture height, as a part of the radius that holds the points)
  function question(lessonId, spec) {
    const id = 'q-' + lessonId;
    const keys = Object.keys(spec.p);
    const [vi, en] = spec.name;
    I18n.add(
      { [`nav.${id}`]: en, [`tagline.${id}`]: 'Drag m and watch the picture.', [`preset.${id}`]: 'Example' },
      { [`nav.${id}`]: vi, [`tagline.${id}`]: 'Kéo m và quan sát hình.', [`preset.${id}`]: 'Bài mẫu' },
    );
    const lesson = window.Curriculum.flatMap((g) => g.chapters.flatMap((c) => c.lessons)).find((l) => l.id === lessonId);
    lesson.types.push(id);

    const rels = spec.rels || (spec.ops || []).map((op) => [op, op, '', '']);
    if (!rels.length) rels.push(['all', '', '', '']);
    const selects = Object.fromEntries(Object.entries(spec.selects || {}).map(([k, v]) => [k, v[0][0]]));
    const defaults = { ...Object.fromEntries(keys.map((k) => [k, String(spec.p[k])])), ...selects, rel: spec.def || rels[0][0] };

    Modules.push({
      id,
      spec,
      rows: spec.rows.map((r) => buildRow(r, spec)),
      hint: 'q.hint',
      findTitle: 'q.goal',
      label,
      rels: rels.map(([key, sym, rvi, ren]) => ({ key, sym: () => sym, words: () => L(rvi, ren) })),
      presets: [{ key: id, math: '', state: defaults }],
      build(state, read) {
        const p = {};
        for (const k of keys) {
          if ((spec.num || []).includes(k)) p[k] = [read.number(k)];
          else {
            const e = read.linear(k);
            p[k] = [e.b, e.a];
          }
        }
        for (const [k, rule] of Object.entries(spec.check || {})) if (!rule(p[k][0])) read.fail(k, L('Giá trị này không hợp lệ.', 'This value is not allowed.'));
        const rel = state.rel;
        if (spec.validate) spec.validate(p, (k, vi, en) => read.fail(k, L(vi, en)));
        const list = spec.conds(p, rel, state);
        const breaks = list.flatMap((c) => c[2].breaks).filter(Number.isFinite);
        const atoms = list.map(([cvi, cen, c], i) => Problems.atom(TAGS[i], L(cvi, cen), Problems.regions(c.breaks, c.test), [c.line]));
        const check = (m) => list.every((c) => c[2].test(m));
        const chosen = rels.find((r) => r[0] === rel);
        const R = Problems.finish({
          atoms,
          solution: Problems.regions(breaks, check),
          answerExpr: atoms.map((a) => a.tag).join(` ${t('scene.AND')} `),
          relSym: chosen[1] || L('Yêu cầu', 'Goal'),
          relWords: L(chosen[2], chosen[3]),
        });
        const valuesAt = (m) => ({ ...state, ...Object.fromEntries(keys.map((k) => [k, at(p[k], m)])) });
        const [tv, te] = spec.text(p, rel, state);
        return {
          R,
          view: makeView(id, spec, valuesAt, rel, R.criticals),
          check,
          statement: `<span class="q">${L('Đề bài', 'Problem')}</span>${L(tv, te)}`,
          intro: t('q.intro'),
          combine: t('more.combine', { expr: R.answerExpr }),
        };
      },
    });
  }

  window.Q = { question, WORDS, add, sub, neg, mul, sq, at, roots, show, paren, sum, tuple, isZero, cond, cmp, and, or, rootCmp, quad, whole, ints, isInt, space, num, C, rgba, clamp, L };
})();
