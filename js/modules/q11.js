// Grade 11 lesson questions.
(function () {
  'use strict';
  const { V, commonPerpendicular } = window.Space;
  const { question: q, WORDS, add, sub, neg, mul, sq, at, roots, show, paren, sum, tuple, isZero, cond, cmp, and, or, rootCmp, quad, whole, ints, isInt, num, space, C, rgba, clamp, L } = window.Q;

  const OPS = ['>', '≥', '<', '≤'];
  const ALL_OPS = ['=', '>', '≥', '<', '≤'];
  const rad = (deg) => (deg * Math.PI) / 180;
  const snap = (x) => Math.round(x * 1e12) / 1e12;
  const flip = { '=': '=', '>': '<', '≥': '≤', '<': '>', '≤': '≥' };
  const words = (map, key) => map[key];

  // ---------- vectors whose coordinates are polynomials ----------

  const vec = (p, ...keys) => keys.map((k) => p[k]);
  const val = (v, ...keys) => keys.map((k) => v[k]);
  const dot = (u, v) => add(...u.map((x, i) => mul(x, v[i])));
  const crossP = (u, v) => [sub(mul(u[1], v[2]), mul(u[2], v[1])), sub(mul(u[2], v[0]), mul(u[0], v[2])), sub(mul(u[0], v[1]), mul(u[1], v[0]))];
  const minus = (u, v) => u.map((x, i) => sub(x, v[i]));
  const isNull = (vs) => and(...vs.map((x) => cmp(x, '=')));
  const notNull = (vs) => or(...vs.map((x) => cmp(x, '≠')));
  const ndot = (u, v) => u.reduce((s, x, i) => s + x * v[i], 0);
  const angleBetween = (u, v, acute) => {
    const n = Math.hypot(...u) * Math.hypot(...v);
    if (!n) return NaN;
    const c = ndot(u, v) / n;
    return (Math.acos(clamp(acute ? Math.abs(c) : c, -1, 1)) * 180) / Math.PI;
  };
  const planeText = (p, a, b, c, d) => `${sum([[p[a], 'x'], [p[b], 'y'], [p[c], 'z'], [p[d], '']])} = 0`;
  // foot of the perpendicular from M to the plane ax + by + cz + e = 0
  const footOn = ([a, b, c, e], M) => V.sub(M, V.scale([a, b, c], (ndot([a, b, c], M) + e) / ndot([a, b, c], [a, b, c])));
  // the foot of the origin keeps a moving plane in the picture
  const planeFit = (v, ...keys) => footOn(val(v, ...keys), [0, 0, 0]);
  const acute = (u, v) => (ndot(u, v) < 0 ? V.scale(v, -1) : v);
  const AROUND = [[-2.2, -2.2, -2.2], [2.2, 2.2, 2.2]];
  const angleTest = { theta: (v) => v >= 0 && v <= 90 };

  // ---------- chapter: trigonometry ----------

  const QUAD = { I: 0, II: 0.5, III: 1, IV: 1.5 };
  q('g11b1', {
    name: ['Góc phần tư', 'Quadrants'],
    p: { t: 'm', lo: 0, hi: 2 },
    num: ['lo', 'hi'],
    def: 'II',
    rows: ['α =|( t )·π', '*m ∈|[ lo ; hi ]'],
    rels: Object.keys(QUAD).map((k) => [k, k, `góc phần tư ${k}`, `quadrant ${k}`]),
    text: (p, r) => [`Điểm M biểu diễn góc lượng giác α = ${paren(p.t)}π, với ${show(p.lo)} ≤ m ≤ ${show(p.hi)}. Tìm <b>m</b> để M thuộc góc phần tư thứ ${r}.`, `M represents α = ${paren(p.t)}π with ${show(p.lo)} ≤ m ≤ ${show(p.hi)}. Find <b>m</b> so that M is in quadrant ${r}.`],
    // one box per half turn inside [lo; hi]; keep the picture and the cards readable
    validate: (p, fail) => {
      const turns = Math.abs(at(p.t, p.hi[0]) - at(p.t, p.lo[0]));
      if (turns > 40) fail(['lo', 'hi'], 'Khoảng của m quá rộng: α chỉ được đổi tối đa 40π.', 'The range of m is too wide: α may change by at most 40π.');
    },
    conds: (p, r) => {
      const [lo, hi] = [p.lo[0], p.hi[0]];
      const inRange = (m) => m >= lo - 1e-9 && m <= hi + 1e-9;
      const inQuad = (m) => {
        const x = (((at(p.t, m) - QUAD[r]) % 2) + 2) % 2;
        return inRange(m) && x > 1e-9 && x < 0.5 - 1e-9;
      };
      const ends = [at(p.t, lo), at(p.t, hi)];
      const halves = ints(Math.floor(2 * Math.min(...ends)), Math.ceil(2 * Math.max(...ends)));
      const breaks = [lo, hi, ...halves.flatMap((k) => roots(sub(p.t, k / 2)))];
      const span = { I: '0 < α − k2π < π/2', II: 'π/2 < α − k2π < π', III: 'π < α − k2π < 3π/2', IV: '3π/2 < α − k2π < 2π' }[r];
      return [
        ['m nằm trong khoảng cho trước', 'm is in the given range', and(cmp(sub([0, 1], p.lo), '≥'), cmp(sub([0, 1], p.hi), '≤'))],
        ['Trong khoảng đó, điểm cuối thuộc góc phần tư cần tìm', 'In that range, the end point lies in the quadrant', cond(breaks, inQuad, span)],
      ];
    },
    equal: true,
    fit: () => [[-1.3, -1.3], [1.3, 1.3]],
    draw(d, v, m, r) {
      d.circ([0, 0], 1, C.A, 0.05);
      d.circ([0, 0], 1, C.B, 0.18, QUAD[r] * Math.PI, (QUAD[r] + 0.5) * Math.PI);
      const M = [Math.cos(v.t * Math.PI), Math.sin(v.t * Math.PI)];
      d.seg([0, 0], M, C.inter); d.dot(M); d.label(M, 'M');
      d.badge(`α = ${num(v.t * 180)}°`);
    },
    want: '(1/2; 1)',
  });

  q('g11b2', {
    name: ['a·sin x + b·cos x = c', 'a·sin x + b·cos x = c'],
    p: { a: 1, b: 1, c: 'm' },
    rows: ['|a sin_x_+', '|b cos_x', '*=|c'],
    rels: [['has', '∃x', 'có nghiệm', 'has a solution'], ['none', '∅', 'vô nghiệm', 'has no solution']],
    text: (p, r) => {
      const eq = `${sum([[p.a, ' sin x'], [p.b, ' cos x']])} = ${show(p.c)}`;
      return [`Tìm <b>m</b> để phương trình ${eq} ${r === 'has' ? 'có nghiệm' : 'vô nghiệm'}.`, `Find <b>m</b> so that ${eq} ${r === 'has' ? 'has a solution' : 'has no solution'}.`];
    },
    conds: (p, r) => [['So c² với a² + b²', 'Compare c² with a² + b²', cmp(sub(sq(p.c), add(sq(p.a), sq(p.b))), r === 'has' ? '≤' : '>')]],
    fit: (v) => [[-6.3, -Math.hypot(v.a, v.b) - 1], [6.3, Math.hypot(v.a, v.b) + 1]],
    draw(d, v) {
      d.fn((x) => v.a * Math.sin(x) + v.b * Math.cos(x), C.A);
      d.line(0, 1, v.c, C.B);
      const ok = Math.abs(v.c) <= Math.hypot(v.a, v.b);
      d.badge(ok ? L('có nghiệm', 'has roots') : L('vô nghiệm', 'no root'), ok);
    },
    want: '[−√2; √2]',
  });

  q('g11b3', {
    name: ['Tập xác định với hàm lượng giác', 'Domain with sin or cos'],
    p: { c: 'm', a: 1 },
    rows: ['y = √|c −', '|a ?fn x'],
    selects: { fn: [['sin', 'sin'], ['cos', 'cos']] },
    rels: [['all', 'D = ℝ', 'xác định trên ℝ', 'defined on ℝ'], ['none', 'D = ∅', 'không xác định ở đâu', 'defined nowhere']],
    text: (p, r, s) => {
      const f = sum([[p.c, ''], [neg(p.a), ` ${s.fn} x`]]);
      const w = r === 'all' ? ['xác định trên ℝ', 'is defined on ℝ'] : ['không xác định với mọi x', 'is defined for no x'];
      return [`Tìm <b>m</b> để hàm số y = √(${f}) ${w[0]}.`, `Find <b>m</b> so that y = √(${f}) ${w[1]}.`];
    },
    conds: (p, r) => {
      if (r === 'all') return [['c không nhỏ hơn a', 'c is at least a', cmp(sub(p.c, p.a), '≥')], ['c không nhỏ hơn −a', 'c is at least −a', cmp(add(p.c, p.a), '≥')]];
      return [['c nhỏ hơn a', 'c is below a', cmp(sub(p.c, p.a), '<')], ['c nhỏ hơn −a', 'c is below −a', cmp(add(p.c, p.a), '<')]];
    },
    fit: (v) => [[-6.3, -Math.abs(v.a) - 1], [6.3, Math.abs(v.a) + 1]],
    draw(d, v) {
      const g = (x) => v.a * (v.fn === 'sin' ? Math.sin(x) : Math.cos(x));
      d.fn(g, (x) => (g(x) <= v.c + 1e-9 ? C.yes : C.no));
      d.line(0, 1, v.c, C.B);
      d.note('y = c', C.B);
    },
    want: '[1; +∞)',
  });

  // ---------- chapter: sequences ----------

  q('g11b5', {
    name: ['Dãy số tăng, giảm', 'Monotonic sequences'],
    p: { a: 'm', b: 1, c: 1, d: 2 },
    rows: ['↑|a n_+ b', '↓|c n_+ d'],
    rels: [['inc', '↗', 'dãy tăng', 'increasing'], ['dec', '↘', 'dãy giảm', 'decreasing'], ['const', '→', 'dãy không đổi', 'constant']],
    text: (p, r) => {
      const u = `(${sum([[p.a, 'n'], [p.b, '']])})/(${sum([[p.c, 'n'], [p.d, '']])})`;
      const w = { inc: ['là dãy tăng', 'increasing'], dec: ['là dãy giảm', 'decreasing'], const: ['là dãy không đổi', 'constant'] }[r];
      return [`Tìm <b>m</b> để dãy số uₙ = ${u} (n ≥ 1) ${w[0]}.`, `Find <b>m</b> so that uₙ = ${u} (n ≥ 1) is ${w[1]}.`];
    },
    conds: (p, r) => [
      ['Mẫu không đổi dấu với mọi n ≥ 1', 'The denominator keeps its sign for n ≥ 1', or(and(cmp(p.c, '='), cmp(p.d, '≠')), cmp(mul(p.c, add(p.c, p.d)), '>'))],
      ['Dấu của uₙ₊₁ − uₙ là dấu của ad − bc', 'The sign of uₙ₊₁ − uₙ is that of ad − bc', cmp(sub(mul(p.a, p.d), mul(p.b, p.c)), { inc: '>', dec: '<', const: '=' }[r])],
    ],
    fit: (v) => [[0, 0], [9, 3], [1, (v.a + v.b) / (v.c + v.d)]],
    draw(d, v) {
      ints(1, 8).forEach((n) => d.dot([n, (v.a * n + v.b) / (v.c * n + v.d)], C.A, 6));
      if (v.c) d.line(0, 1, v.a / v.c, rgba(C.B, 0.8), 1.5, [6, 5]);
    },
    want: '(1/2; +∞)',
  });

  const columns = (keys) => ({
    fit: (v) => [[0, -1], [keys.length + 1, 2], ...keys.map((k, i) => [i + 1, v[k]])],
  });
  const drawColumns = (d, values, hi) => values.forEach((x, i) => d.bar(i + 0.7, i + 1.3, x, i === hi ? C.inter : C.A, num(x)));

  q('g11b6', {
    ...columns(['a', 'b', 'c']),
    name: ['Cấp số cộng', 'Arithmetic progressions'],
    p: { a: 1, b: 'm+1', c: 9 },
    rows: ['u₁ =|a', 'u₂ =|b', 'u₃ =|c'],
    rels: [['ap', '÷', 'cấp số cộng', 'arithmetic'], ['up', 'd>0', 'công sai dương', 'positive difference'], ['down', 'd<0', 'công sai âm', 'negative difference']],
    text: (p, r) => {
      const extra = { ap: ['', ''], up: [' có công sai dương', ' with a positive difference'], down: [' có công sai âm', ' with a negative difference'] }[r];
      const list = [p.a, p.b, p.c].map(show).join('; ');
      return [`Tìm <b>m</b> để ba số ${list} theo thứ tự lập thành cấp số cộng${extra[0]}.`, `Find <b>m</b> so that ${list} form an arithmetic progression${extra[1]}.`];
    },
    conds: (p, r) => {
      const list = [['Số hạng giữa là trung bình cộng', 'The middle term is the average', cmp(sub(mul(2, p.b), add(p.a, p.c)), '=')]];
      if (r !== 'ap') list.push(['Dấu của công sai', 'The sign of the difference', cmp(sub(p.b, p.a), r === 'up' ? '>' : '<')]);
      return list;
    },
    draw(d, v) {
      drawColumns(d, [v.a, v.b, v.c], 1);
      d.seg([1, v.a], [3, v.c], C.B, 1.5, [6, 5]);
    },
    want: '{4}',
  });

  q('g11b7', {
    ...columns(['a', 'b', 'c']),
    name: ['Cấp số nhân', 'Geometric progressions'],
    p: { a: 2, b: 'm', c: 8 },
    rows: ['u₁ =|a', 'u₂ =|b', 'u₃ =|c'],
    rels: [['gp', '÷÷', 'cấp số nhân', 'geometric'], ['pos', 'q>0', 'công bội dương', 'positive ratio'], ['neg', 'q<0', 'công bội âm', 'negative ratio']],
    text: (p, r) => {
      const extra = { gp: ['', ''], pos: [' có công bội dương', ' with a positive ratio'], neg: [' có công bội âm', ' with a negative ratio'] }[r];
      const list = [p.a, p.b, p.c].map(show).join('; ');
      return [`Tìm <b>m</b> để ba số ${list} theo thứ tự lập thành cấp số nhân${extra[0]}.`, `Find <b>m</b> so that ${list} form a geometric progression${extra[1]}.`];
    },
    conds: (p, r) => {
      const list = [
        ['Bình phương số giữa bằng tích hai số bên', 'The middle term squared is the product', cmp(sub(sq(p.b), mul(p.a, p.c)), '=')],
        ['Hai số hạng đầu khác 0', 'The first two terms are not zero', and(cmp(p.a, '≠'), cmp(p.b, '≠'))],
      ];
      if (r !== 'gp') list.push(['Dấu của công bội', 'The sign of the ratio', cmp(mul(p.a, p.b), r === 'pos' ? '>' : '<')]);
      return list;
    },
    draw(d, v) {
      drawColumns(d, [v.a, v.b, v.c], 1);
      d.note(`q₁ = ${num(v.b / v.a)}   q₂ = ${num(v.c / v.b)}`);
    },
    want: '{−4; 4}',
  });

  // ---------- chapter: grouped data ----------

  const limit = (v) => Number.isInteger(v) && v >= 1 && v <= 30;
  const counts = (fs, max) => whole(0, max, (m) => fs.every((f) => at(f, m) >= 0 && isInt(at(f, m))), `m ∈ ℕ, m ≤ ${max}`);

  const histogram = (d, x0, w, freqs, hi) => freqs.forEach((f, i) => d.bar(x0 + i * w, x0 + (i + 1) * w, Math.max(0, f), i === hi ? C.inter : C.A, num(f)));
  const grouped = {
    fit: (v) => [[v.x0 - v.w * 0.3, 0], [v.x0 + v.w * 3.3, Math.max(v.f1, v.f3, 1) * 1.8]],
  };

  q('g11b8', {
    ...grouped,
    name: ['Nhóm chứa mốt', 'Modal group'],
    p: { x0: 0, w: 10, f1: 5, f2: 'm', f3: 3, max: 12 },
    num: ['x0', 'w', 'max'],
    check: { w: (v) => v > 0, max: limit },
    rows: ['nhóm|đầu x0', '|rộng w', '*tần_số|f1 ; f2 ; f3', 'giới_hạn|m_≤ max', 'mốt|?g'],
    selects: { g: [['2', 'nhóm 2'], ['1', 'nhóm 1'], ['3', 'nhóm 3']] },
    text: (p, r, s) => {
      const [a, w] = [p.x0[0], p.w[0]];
      const table = [p.f1, p.f2, p.f3].map((f, i) => `[${a + i * w}; ${a + (i + 1) * w}): ${show(f)}`).join(', ');
      return [`Bảng ghép nhóm: ${table}, với m là số tự nhiên, m ≤ ${show(p.max)}. Tìm <b>m</b> để nhóm thứ ${s.g} là nhóm chứa mốt duy nhất.`, `Frequencies: ${table}, where m is a whole number, m ≤ ${show(p.max)}. Find <b>m</b> so that group ${s.g} is the only modal group.`];
    },
    conds: (p, r, s) => {
      const fs = [p.f1, p.f2, p.f3];
      const g = +s.g - 1;
      const others = fs.filter((_, i) => i !== g);
      return [
        ['Tần số là số tự nhiên', 'Frequencies are whole numbers', counts(fs, p.max[0])],
        ['Tần số nhóm này lớn hơn hai nhóm còn lại', 'This frequency beats the other two', and(...others.map((o) => cmp(sub(fs[g], o), '>')))],
      ];
    },
    draw(d, v) {
      histogram(d, v.x0, v.w, [v.f1, v.f2, v.f3], +v.g - 1);
    },
    want: '{6; 7; 8; 9; 10; 11; 12}',
  });

  q('g11b9', {
    ...grouped,
    name: ['Số trung bình ghép nhóm', 'Grouped mean'],
    p: { x0: 0, w: 10, f1: 4, f2: 'm', f3: 6, k: 16, max: 15 },
    num: ['x0', 'w', 'max'],
    check: { w: (v) => v > 0, max: limit },
    rows: ['nhóm|đầu x0', '|rộng w', '*tần_số|f1 ; f2 ; f3', 'giới_hạn|m_≤ max', 'x̄|so_với k'],
    ops: ['≥', '>', '=', '≤', '<'],
    text: (p, r) => {
      const [a, w] = [p.x0[0], p.w[0]];
      const table = [p.f1, p.f2, p.f3].map((f, i) => `[${a + i * w}; ${a + (i + 1) * w}): ${show(f)}`).join(', ');
      return [`Bảng ghép nhóm: ${table}, với m là số tự nhiên, m ≤ ${show(p.max)}. Tìm <b>m</b> để số trung bình x̄ ${r} ${show(p.k)}.`, `Frequencies: ${table}, where m is a whole number, m ≤ ${show(p.max)}. Find <b>m</b> so that the mean x̄ ${r} ${show(p.k)}.`];
    },
    conds: (p, r) => {
      const fs = [p.f1, p.f2, p.f3];
      const [a, w] = [p.x0[0], p.w[0]];
      const total = add(...fs);
      const weighted = add(...fs.map((f, i) => mul(a + (i + 0.5) * w, f)));
      return [
        ['Tần số là số tự nhiên, tổng dương', 'Frequencies are whole numbers, total positive', and(counts(fs, p.max[0]), cmp(total, '>'))],
        ['So tổng có trọng số với k·(tổng tần số)', 'Compare the weighted sum with k·total', cmp(sub(weighted, mul(p.k, total)), r)],
      ];
    },
    draw(d, v) {
      const fs = [v.f1, v.f2, v.f3];
      histogram(d, v.x0, v.w, fs, 1);
      const n = fs.reduce((s, f) => s + f, 0);
      const mean = fs.reduce((s, f, i) => s + f * (v.x0 + (i + 0.5) * v.w), 0) / n;
      d.seg([mean, 0], [mean, d.g.y1], C.B);
      d.seg([v.k, 0], [v.k, d.g.y1], C.inter, 1.5, [6, 5]);
      d.badge(`x̄ = ${num(mean)}`);
    },
    want: '{0; 1; 2; 3; 4; 5; 6; 7; 8; 9; 10}',
  });

  // ---------- chapter: parallel in space ----------

  const POINTS4 = ['ax', 'ay', 'az', 'bx', 'by', 'bz', 'cx', 'cy', 'cz', 'dx', 'dy', 'dz'];
  const four = (v) => [['ax', 'ay', 'az'], ['bx', 'by', 'bz'], ['cx', 'cy', 'cz'], ['dx', 'dy', 'dz']].map((k) => val(v, ...k));

  q('g11b10', {
    ...space(four),
    name: ['Đồng phẳng', 'Coplanar points'],
    p: Object.fromEntries(POINTS4.map((k, i) => [k, [0, 0, 0, 3, 0, 0, 0, 3, 0, 3, 3, 'm'][i]])),
    rows: ['A =|( ax ; ay ; az )', 'B =|( bx ; by ; bz )', 'C =|( cx ; cy ; cz )', '*D =|( dx ; dy ; dz )'],
    rels: [['no', '≠0', 'không đồng phẳng', 'not coplanar'], ['yes', '=0', 'đồng phẳng', 'coplanar']],
    text: (p, r) => {
      const list = ['a', 'b', 'c', 'd'].map((n) => `${n.toUpperCase()}${tuple(p[n + 'x'], p[n + 'y'], p[n + 'z'])}`).join(', ');
      return [`Cho ${list}. Tìm <b>m</b> để bốn điểm ${r === 'no' ? 'không đồng phẳng' : 'đồng phẳng'}.`, `${list}. Find <b>m</b> so that the four points are ${r === 'no' ? 'not coplanar' : 'coplanar'}.`];
    },
    conds: (p, r) => {
      const [A, B, Cp, D] = ['a', 'b', 'c', 'd'].map((n) => vec(p, n + 'x', n + 'y', n + 'z'));
      const det = dot(minus(B, A), crossP(minus(Cp, A), minus(D, A)));
      return [['Tích hỗn tạp [AB, AC]·AD', 'Triple product [AB, AC]·AD', cmp(det, r === 'no' ? '≠' : '=')]];
    },
    draw(d, v) {
      const pts = four(v);
      const [A, B, Cp, D] = pts;
      d.poly3([A, B, Cp], C.B, 0.22);
      for (const [p, q] of [[A, B], [B, Cp], [Cp, A]]) d.face3([p, q, D], C.A, 0.1);
      for (const p of [A, B, Cp]) d.seg3(p, D, C.A, 2.5);
      pts.forEach((p, i) => { d.dot3(p, i < 3 ? C.B : C.inter); d.label3(p, 'ABCD'[i]); });
      // height of D above the plane ABC
      const n = V.cross(V.sub(B, A), V.sub(Cp, A));
      if (V.unit(n)) d.seg3(D, footOn([...n, -ndot(n, A)], D), C.inter, 1.8, [5, 4]);
      d.badge(`V = ${num(Math.abs(ndot(n, V.sub(D, A))) / 6)}`);
    },
    want: '(−∞; 0) ∪ (0; +∞)',
  });

  const LINES = ['px', 'py', 'pz', 'ux', 'uy', 'uz', 'qx', 'qy', 'qz', 'vx', 'vy', 'vz'];
  const lineRows = ['d₁ qua|( px ; py ; pz )', 'u =|( ux ; uy ; uz )', '*d₂ qua|( qx ; qy ; qz )', '*v =|( vx ; vy ; vz )'];
  const lineParams = (values) => Object.fromEntries(LINES.map((k, i) => [k, values[i]]));
  const lineVecs = (p) => [vec(p, 'px', 'py', 'pz'), vec(p, 'ux', 'uy', 'uz'), vec(p, 'qx', 'qy', 'qz'), vec(p, 'vx', 'vy', 'vz')];
  const lineText = (p) => {
    const [P, u, Q, v] = lineVecs(p).map((x) => tuple(...x));
    return [`Cho d₁ qua P${P} có chỉ phương u = ${u}, d₂ qua Q${Q} có chỉ phương v = ${v}.`, `d₁ passes through P${P} along u = ${u}; d₂ through Q${Q} along v = ${v}.`];
  };
  const twoLines = {
    ...space((v) => [val(v, 'px', 'py', 'pz'), val(v, 'qx', 'qy', 'qz')]),
    // seen along the common perpendicular, the angle between the lines has its true size
    look: (v) => V.cross(val(v, 'ux', 'uy', 'uz'), val(v, 'vx', 'vy', 'vz')),
    draw(d, v) {
      const [P, u, Q, w] = [val(v, 'px', 'py', 'pz'), val(v, 'ux', 'uy', 'uz'), val(v, 'qx', 'qy', 'qz'), val(v, 'vx', 'vy', 'vz')];
      d.axes3();
      d.line3(P, u, C.B, 'd₁');
      d.line3(Q, w, C.A, 'd₂');
      const feet = commonPerpendicular(P, u, Q, w);
      let gap = V.unit(u) ? V.len(V.cross(V.sub(Q, P), V.unit(u))) : NaN; // parallel lines
      if (feet) {
        const [E, F] = feet;
        gap = V.len(V.sub(F, E));
        if (d.inBall(E) && d.inBall(F)) {
          if (gap > 1e-3) {
            // slide d₂ along the common perpendicular until it meets d₁
            d.seg3(E, F, C.inter, 2.5);
            d.angle3(E, u, V.sub(F, E), C.inter, 0.12);
            d.angle3(F, w, V.sub(E, F), C.inter, 0.12);
            d.line3(E, w, C.A, '', { dash: [6, 6], faint: true });
          }
          d.dot3(E, C.inter, 5);
          d.dot3(F, C.inter, 5);
          d.angle3(E, u, acute(u, w), C.yes, 0.26);
        }
      }
      d.badge(`${L('góc', 'angle')} = ${num(angleBetween(u, w, true))}°   d = ${num(gap)}`);
    },
  };

  q('g11b11', {
    ...twoLines,
    name: ['Vị trí tương đối hai đường thẳng', 'How two lines sit in space'],
    p: lineParams([0, 0, 0, 1, 2, 2, 3, 0, 0, 2, 'm', 4]),
    rows: lineRows,
    rels: [['par', '∥', 'song song', 'parallel'], ['same', '≡', 'trùng nhau', 'coincide'], ['cross', '×', 'cắt nhau', 'intersect'], ['skew', '⤫', 'chéo nhau', 'skew']],
    text: (p, r) => {
      const [vi, en] = lineText(p);
      const w = { par: ['song song', 'parallel'], same: ['trùng nhau', 'the same line'], cross: ['cắt nhau', 'intersecting'], skew: ['chéo nhau', 'skew'] }[r];
      return [`${vi} Tìm <b>m</b> để hai đường thẳng ${w[0]}.`, `${en} Find <b>m</b> so that they are ${w[1]}.`];
    },
    conds: (p, r) => {
      const [P, u, Q, v] = lineVecs(p);
      const PQ = minus(Q, P);
      const uv = crossP(u, v);
      if (r === 'par') return [['Hai chỉ phương cùng phương', 'The directions are parallel', isNull(uv)], ['Điểm Q không nằm trên d₁', 'Q is not on d₁', notNull(crossP(PQ, u))]];
      if (r === 'same') return [['Hai chỉ phương cùng phương', 'The directions are parallel', isNull(uv)], ['Điểm Q nằm trên d₁', 'Q lies on d₁', isNull(crossP(PQ, u))]];
      return [['Hai chỉ phương không cùng phương', 'The directions are not parallel', notNull(uv)], [r === 'cross' ? 'Ba vectơ đồng phẳng' : 'Ba vectơ không đồng phẳng', r === 'cross' ? 'The three vectors are coplanar' : 'The three vectors are not coplanar', cmp(dot(PQ, uv), r === 'cross' ? '=' : '≠')]];
    },
    want: '{4}',
  });

  q('g11b12', {
    ...space((v) => [val(v, 'px', 'py', 'pz'), planeFit(v, 'a', 'b', 'c', 'e')], AROUND),
    look: (v) => V.cross(val(v, 'a', 'b', 'c'), val(v, 'ux', 'uy', 'uz')),
    cam: [-35, 20],
    name: ['Đường thẳng và mặt phẳng', 'Line and plane'],
    p: { px: 0, py: 0, pz: 2, ux: 1, uy: 1, uz: 'm-2', a: 0, b: 0, c: 1, e: 0 },
    rows: ['d qua|( px ; py ; pz )', 'u =|( ux ; uy ; uz )', '*(P):|a x_+ b y_+', '*|c z_+ e =_0'],
    rels: [['par', '∥', 'song song', 'parallel'], ['in', '⊂', 'nằm trong', 'contained'], ['cross', '×', 'cắt', 'intersects']],
    text: (p, r) => {
      const [P, u] = [tuple(p.px, p.py, p.pz), tuple(p.ux, p.uy, p.uz)];
      const w = { par: ['song song với', 'is parallel to'], in: ['nằm trong', 'lies in'], cross: ['cắt', 'meets'] }[r];
      return [`Đường thẳng d đi qua M${P} có chỉ phương u = ${u}. Tìm <b>m</b> để d ${w[0]} mặt phẳng (P): ${planeText(p, 'a', 'b', 'c', 'e')}.`, `Line d passes through M${P} along u = ${u}. Find <b>m</b> so that d ${w[1]} the plane (P): ${planeText(p, 'a', 'b', 'c', 'e')}.`];
    },
    conds: (p, r) => {
      const n = vec(p, 'a', 'b', 'c');
      const nu = dot(n, vec(p, 'ux', 'uy', 'uz'));
      const onP = add(dot(n, vec(p, 'px', 'py', 'pz')), p.e);
      const valid = ['(P) là mặt phẳng', '(P) is a plane', notNull(n)];
      if (r === 'cross') return [valid, ['u không vuông góc với n', 'u is not perpendicular to n', cmp(nu, '≠')]];
      return [valid, ['u vuông góc với n', 'u is perpendicular to n', cmp(nu, '=')], [r === 'par' ? 'M không thuộc (P)' : 'M thuộc (P)', r === 'par' ? 'M is not on (P)' : 'M is on (P)', cmp(onP, r === 'par' ? '≠' : '=')]];
    },
    draw(d, v) {
      d.axes3();
      const P = val(v, 'a', 'b', 'c', 'e');
      const [M, u] = [val(v, 'px', 'py', 'pz'), val(v, 'ux', 'uy', 'uz')];
      d.dot3(M, C.A);
      d.label3(M, 'M');
      const speed = ndot(P.slice(0, 3), u);
      const I = V.sub(M, V.scale(u, (ndot(P.slice(0, 3), M) + v.e) / speed));
      d.plane3(P, C.B, '(P)', 'n', I);
      d.line3(M, u, C.A, 'd', { reach: I });
      if (Math.abs(speed) > 1e-6) d.dot3(I);
      else d.seg3(M, footOn(P, M), C.inter, 1.8, [5, 4]);
      d.badge(`u·n = ${num(speed)}`);
    },
    want: '{2}',
  });

  const PLANES = ['a1', 'b1', 'c1', 'd1', 'a2', 'b2', 'c2', 'd2'];
  q('g11b13', {
    ...space((v) => [planeFit(v, 'a1', 'b1', 'c1', 'd1'), planeFit(v, 'a2', 'b2', 'c2', 'd2')], AROUND),
    look: (v) => V.cross(val(v, 'a1', 'b1', 'c1'), val(v, 'a2', 'b2', 'c2')),
    cam: [-52, 20],
    zoom: 1,
    name: ['Vị trí tương đối hai mặt phẳng', 'How two planes sit'],
    p: Object.fromEntries(PLANES.map((k, i) => [k, [0, 0, 1, 0, 'm-1', 0, 1, -3][i]])),
    rows: ['(P):|a1 x_+ b1 y_+', '|c1 z_+ d1 =_0', '*(Q):|a2 x_+ b2 y_+', '*|c2 z_+ d2 =_0'],
    rels: [['par', '∥', 'song song', 'parallel'], ['same', '≡', 'trùng nhau', 'coincide'], ['cross', '×', 'cắt nhau', 'intersect']],
    text: (p, r) => {
      const [P, Q] = [planeText(p, 'a1', 'b1', 'c1', 'd1'), planeText(p, 'a2', 'b2', 'c2', 'd2')];
      const w = { par: ['song song', 'are parallel'], same: ['trùng nhau', 'coincide'], cross: ['cắt nhau', 'intersect'] }[r];
      return [`Tìm <b>m</b> để (P): ${P} và (Q): ${Q} ${w[0]}.`, `Find <b>m</b> so that (P): ${P} and (Q): ${Q} ${w[1]}.`];
    },
    conds: (p, r) => {
      const n = vec(p, 'a1', 'b1', 'c1');
      const k = vec(p, 'a2', 'b2', 'c2');
      const valid = ['Cả hai là mặt phẳng', 'Both are planes', and(notNull(n), notNull(k))];
      if (r === 'cross') return [valid, ['Hai pháp tuyến không cùng phương', 'The normals are not parallel', notNull(crossP(n, k))]];
      const scaled = n.map((x, i) => sub(mul(x, p.d2), mul(k[i], p.d1)));
      return [valid, ['Hai pháp tuyến cùng phương', 'The normals are parallel', isNull(crossP(n, k))], r === 'par' ? ['Hệ số tự do không cùng tỉ lệ', 'The constants break the ratio', notNull(scaled)] : ['Hệ số tự do cùng tỉ lệ', 'The constants keep the ratio', isNull(scaled)]];
    },
    draw(d, v) {
      d.axes3();
      d.plane3(val(v, 'a1', 'b1', 'c1', 'd1'), C.B, '(P)', 'n₁');
      d.plane3(val(v, 'a2', 'b2', 'c2', 'd2'), C.A, '(Q)', 'n₂');
    },
    want: '{1}',
  });

  q('g11b14', {
    ...space((v) => [val(v, 'ax', 'ay', 'az'), val(v, 'bx', 'by', 'bz')]),
    cam: [-58, 20],
    name: ['Phép chiếu song song', 'Parallel projection'],
    p: { ax: 0, ay: 0, az: 0, bx: 'm', by: 0, bz: 3, lx: 1, ly: 0, lz: 1 },
    rows: ['A =|( ax ; ay ; az )', 'B =|( bx ; by ; bz )', '*phương_l|( lx ; ly ; lz )'],
    rels: [['point', '•', 'ảnh là một điểm', 'image is a point'], ['segment', '—', 'ảnh là đoạn thẳng', 'image is a segment']],
    text: (p, r) => {
      const [A, B, l] = [['ax', 'ay', 'az'], ['bx', 'by', 'bz'], ['lx', 'ly', 'lz']].map((k) => tuple(...vec(p, ...k)));
      const w = r === 'point' ? ['một điểm', 'a single point'] : ['một đoạn thẳng', 'a segment'];
      return [`Chiếu đoạn AB, với A${A}, B${B}, lên mặt phẳng z = 0 theo phương l = ${l}. Tìm <b>m</b> để hình chiếu là ${w[0]}.`, `Project AB, with A${A}, B${B}, onto z = 0 along l = ${l}. Find <b>m</b> so that the image is ${w[1]}.`];
    },
    conds: (p, r) => {
      const AB = minus(vec(p, 'bx', 'by', 'bz'), vec(p, 'ax', 'ay', 'az'));
      const x = crossP(AB, vec(p, 'lx', 'ly', 'lz'));
      return [['Phương chiếu cắt mặt phẳng chiếu', 'The direction meets the plane', cmp(p.lz, '≠')], [r === 'point' ? 'AB song song với phương chiếu' : 'AB không song song với phương chiếu', r === 'point' ? 'AB is parallel to l' : 'AB is not parallel to l', r === 'point' ? isNull(x) : notNull(x)]];
    },
    draw(d, v) {
      d.axes3();
      const [A, B, l] = [val(v, 'ax', 'ay', 'az'), val(v, 'bx', 'by', 'bz'), val(v, 'lx', 'ly', 'lz')];
      const image = (p) => p.map((x, i) => x - (p[2] / l[2]) * l[i]);
      const [A2, B2] = [image(A), image(B)];
      d.plane3([0, 0, 1, 0], C.B, '', '', V.mix(A2, B2, 0.5));
      if (V.unit(l)) d.arrow3([0, 0, 0], V.scale(V.unit(l), d.R * 0.45), C.inter, 'l');
      d.seg3(A, B, C.A, 3);
      d.seg3(A, A2, C.inter, 1.5, [6, 5]);
      d.seg3(B, B2, C.inter, 1.5, [6, 5]);
      d.seg3(A2, B2, C.B, 5);
      d.dot3(A); d.dot3(B); d.label3(A, 'A'); d.label3(B, 'B');
      d.dot3(A2, C.B, 5); d.dot3(B2, C.B, 5); d.label3(B2, 'B′', C.B);
      if (V.len(V.sub(A, A2)) > 1e-6) d.label3(A2, 'A′', C.B);
      d.badge(`A′B′ = ${num(Math.hypot(...A2.map((x, i) => x - B2[i])))}`);
    },
    want: '{3}',
  });

  // ---------- chapter: limits and continuity ----------

  // coefficients lowest degree first; NaN when the denominator is zero
  const limitAt = (top, bottom) => {
    const degree = (p) => p.reduce((d, c, i) => (Math.abs(c) > 1e-9 ? i : d), -1);
    const [n, d] = [degree(top), degree(bottom)];
    if (d < 0) return NaN;
    if (n < d) return 0;
    const ratio = top[n] / bottom[d];
    return n === d ? ratio : ratio > 0 ? Infinity : -Infinity;
  };

  q('g11b15', {
    name: ['Giới hạn dãy số', 'Limit of a sequence'],
    p: { a: 'm', b: 0, c: 1, d: 2, e: 1, f: 0, k: 3 },
    rows: ['↑|a n²_+ b n_+ c', '↓|d n²_+ e n_+ f', '*lim|so_với k'],
    ops: ['=', '>', '<'],
    text: (p, r) => {
      const u = `(${sum([[p.a, 'n²'], [p.b, 'n'], [p.c, '']])})/(${sum([[p.d, 'n²'], [p.e, 'n'], [p.f, '']])})`;
      return [`Tìm <b>m</b> để lim ${u} ${r} ${show(p.k)}.`, `Find <b>m</b> so that lim ${u} ${r} ${show(p.k)}.`];
    },
    conds: (p, r) => {
      const top = [p.c, p.b, p.a];
      const bottom = [p.f, p.e, p.d];
      const test = (m) => {
        const L0 = limitAt(top.map((x) => at(x, m)), bottom.map((x) => at(x, m)));
        const gap = L0 - at(p.k, m);
        const z = Math.abs(gap) < 1e-9;
        return r === '=' ? z : r === '>' ? !z && gap > 0 : r === '≥' ? z || gap > 0 : r === '<' ? !z && gap < 0 : z || gap < 0;
      };
      const breaks = [...top, ...bottom, ...top.map((x, i) => sub(x, mul(p.k, bottom[i])))].flatMap(roots);
      return [
        ['Mẫu không đồng nhất bằng 0', 'The denominator is not identically zero', or(...bottom.map((x) => cmp(x, '≠')))],
        ['So giới hạn (xét số hạng bậc cao nhất của tử và mẫu) với k', 'Compare the limit (leading terms of top and bottom) with k', cond(breaks, test, `lim ${r} ${show(p.k)}`)],
      ];
    },
    fit: (v) => [[0, v.k - 3], [25, v.k + 3]],
    draw(d, v) {
      ints(1, 24).forEach((n) => d.dot([n, (v.a * n * n + v.b * n + v.c) / (v.d * n * n + v.e * n + v.f)], C.A, 5));
      d.line(0, 1, v.k, C.inter, 2, [6, 5]);
      const value = limitAt([v.c, v.b, v.a], [v.f, v.e, v.d]);
      d.line(0, 1, value, C.B);
      d.badge(`lim = ${value === Infinity ? '+∞' : value === -Infinity ? '−∞' : num(value)}`);
    },
    want: '{6}',
  });

  q('g11b16', {
    name: ['Giới hạn tại một điểm', 'Limit at a point'],
    p: { a: 1, b: '-m', c: 2, x0: 2 },
    rows: ['↑|a x²_+ b x_+ c', '↓|x_− x0'],
    rels: [['finite', 'L', 'giới hạn hữu hạn', 'finite limit'], ['inf', '∞', 'giới hạn vô cực', 'infinite limit']],
    text: (p, r) => {
      const u = `(${sum([[p.a, 'x²'], [p.b, 'x'], [p.c, '']])})/(${sum([[[1], 'x'], [neg(p.x0), '']])})`;
      const w = r === 'finite' ? ['là hữu hạn', 'is finite'] : ['là vô cực', 'is infinite'];
      return [`Tìm <b>m</b> để giới hạn lim ${u} khi x → ${show(p.x0)} ${w[0]}.`, `Find <b>m</b> so that lim ${u} as x → ${show(p.x0)} ${w[1]}.`];
    },
    conds: (p, r) => {
      const top = add(mul(p.a, p.x0, p.x0), mul(p.b, p.x0), p.c);
      return [['Xét tử số tại x₀', 'Look at the numerator at x₀', cmp(top, r === 'finite' ? '=' : '≠')]];
    },
    fit: (v) => [[v.x0 - 5, -8], [v.x0 + 5, 10]],
    draw(d, v) {
      const g = (x) => (v.a * x * x + v.b * x + v.c) / (x - v.x0);
      d.fn(g, C.A, d.g.x0, v.x0 - 0.01);
      d.fn(g, C.A, v.x0 + 0.01, d.g.x1);
      d.line(1, 0, v.x0, rgba(C.axis, 0.8), 1.5, [5, 5]);
      const top = v.a * v.x0 * v.x0 + v.b * v.x0 + v.c;
      if (Math.abs(top) < 0.02) d.dot([v.x0, 2 * v.a * v.x0 + v.b], C.yes, 6, true);
      d.badge(`${L('tử tại x₀', 'numerator at x₀')} = ${num(top)}`);
    },
    want: '{3}',
  });

  q('g11b17', {
    name: ['Hàm số liên tục', 'Continuity'],
    p: { a1: 1, b1: 1, a2: 'm', b2: -1, x0: 2 },
    rows: ['x < x₀|a1 x_+ b1', '*x ≥ x₀|a2 x_+ b2', 'x₀ =|x0'],
    rels: [['cont', '∼', 'liên tục', 'continuous'], ['jump', '≁', 'gián đoạn', 'discontinuous']],
    text: (p, r) => {
      const f = `f(x) = ${sum([[p.a1, 'x'], [p.b1, '']])} (x < ${show(p.x0)}), f(x) = ${sum([[p.a2, 'x'], [p.b2, '']])} (x ≥ ${show(p.x0)})`;
      const w = r === 'cont' ? ['liên tục', 'is continuous'] : ['gián đoạn', 'is discontinuous'];
      return [`Tìm <b>m</b> để hàm số ${f} ${w[0]} tại x = ${show(p.x0)}.`, `Find <b>m</b> so that ${f} ${w[1]} at x = ${show(p.x0)}.`];
    },
    conds: (p, r) => [['So giới hạn trái với giá trị tại x₀', 'Compare the left limit with the value at x₀', cmp(sub(add(mul(p.a2, p.x0), p.b2), add(mul(p.a1, p.x0), p.b1)), r === 'cont' ? '=' : '≠')]],
    fit: (v) => [[v.x0 - 4, -3], [v.x0 + 4, 8], [v.x0, v.a1 * v.x0 + v.b1]],
    draw(d, v) {
      d.fn((x) => v.a1 * x + v.b1, C.A, d.g.x0, v.x0);
      d.fn((x) => v.a2 * x + v.b2, C.B, v.x0, d.g.x1);
      d.dot([v.x0, v.a1 * v.x0 + v.b1], C.A, 6, true);
      d.dot([v.x0, v.a2 * v.x0 + v.b2], C.B);
      d.badge(`${L('bước nhảy', 'jump')} = ${num(v.a2 * v.x0 + v.b2 - v.a1 * v.x0 - v.b1)}`);
    },
    want: '{2}',
  });

  // ---------- chapter: exponential and logarithm ----------

  q('g11b18', {
    name: ['So sánh lũy thừa', 'Comparing powers'],
    p: { base: 'm-1', u: '1.7', v: '1.4' },
    num: ['u', 'v'],
    rows: ['cơ_số|base', '*số_mũ|u so_với v'],
    ops: ['>', '≥', '<', '≤', '='],
    text: (p, r) => {
      const b = paren(p.base);
      const [u, v] = [p.u[0], p.v[0]].map((x) => String(x).replace('-', '−')); // exponents stay as typed, raised
      return [`Tìm <b>m</b> để ${b}<sup>${u}</sup> ${r} ${b}<sup>${v}</sup> (cơ số dương).`, `Find <b>m</b> so that ${b}<sup>${u}</sup> ${r} ${b}<sup>${v}</sup> (positive base).`];
    },
    conds: (p, r) => [
      ['Cơ số dương', 'Positive base', cmp(p.base, '>')],
      ['Hiệu hai lũy thừa cùng dấu với (cơ số − 1)(u − v)', 'The difference has the sign of (base − 1)(u − v)', cmp(mul(sub(p.base, 1), sub(p.u, p.v)), r)],
    ],
    fit: (v) => [[0, 0], [3, 5], [v.base, 0]],
    draw(d, v) {
      d.fn((x) => Math.max(0, x) ** v.u, C.A, 0.001);
      d.fn((x) => Math.max(0, x) ** v.v, C.B, 0.001);
      if (v.base > 0) { d.line(1, 0, v.base, C.inter, 1.5, [5, 5]); d.dot([v.base, v.base ** v.u], C.A); d.dot([v.base, v.base ** v.v], C.B); }
      d.note(`a = ${num(v.base)}`);
    },
    want: '(2; +∞)',
  });

  q('g11b19', {
    name: ['Bất phương trình lôgarit', 'Logarithmic inequality'],
    p: { a: 2, x: 'm-1', k: 3 },
    num: ['a', 'k'],
    check: { a: (v) => v > 0 && Math.abs(v - 1) > 1e-9 },
    rows: ['cơ_số|a', '*biểu_thức|x', 'log|so_với k'],
    ops: ['<', '≤', '>', '≥', '='],
    text: (p, r) => [`Tìm <b>m</b> để log cơ số ${show(p.a)} của ${paren(p.x)} xác định và ${r} ${show(p.k)}.`, `Find <b>m</b> so that the base-${show(p.a)} logarithm of ${paren(p.x)} is defined and ${r} ${show(p.k)}.`],
    conds: (p, r) => {
      const a = p.a[0];
      return [
        ['Biểu thức trong lôgarit dương', 'The argument is positive', cmp(p.x, '>')],
        [a > 1 ? 'Cơ số > 1: giữ nguyên chiều' : 'Cơ số < 1: đổi chiều', a > 1 ? 'Base > 1 keeps the direction' : 'Base < 1 reverses it', cmp(sub(p.x, a ** p.k[0]), a > 1 ? r : flip[r])],
      ];
    },
    fit: (v) => [[-1, -4], [Math.min(40, v.a ** v.k + 4), v.k + 3]],
    draw(d, v) {
      const f = (x) => Math.log(x) / Math.log(v.a);
      d.fn(f, C.A, 0.002);
      d.line(0, 1, v.k, C.B, 2, [6, 5]);
      if (v.x > 0) { d.dot([v.x, f(v.x)]); d.badge(`log = ${num(f(v.x))}`); }
      else d.badge(L('không xác định', 'undefined'), false);
    },
    want: '(1; 9)',
  });

  q('g11b20', {
    name: ['Hàm số mũ đồng biến, nghịch biến', 'Exponential growth and decay'],
    p: { base: 'm-2' },
    rows: ['y = aˣ|a_= base'],
    rels: [['inc', '↗', 'đồng biến', 'increasing'], ['dec', '↘', 'nghịch biến', 'decreasing']],
    text: (p, r) => [`Tìm <b>m</b> để hàm số y = ${paren(p.base)}ˣ ${r === 'inc' ? 'đồng biến' : 'nghịch biến'} trên ℝ.`, `Find <b>m</b> so that y = ${paren(p.base)}ˣ is ${r === 'inc' ? 'increasing' : 'decreasing'} on ℝ.`],
    conds: (p, r) => (r === 'inc' ? [['Cơ số lớn hơn 1', 'The base exceeds 1', cmp(sub(p.base, 1), '>')]] : [['Cơ số dương', 'Positive base', cmp(p.base, '>')], ['Cơ số nhỏ hơn 1', 'The base is below 1', cmp(sub(p.base, 1), '<')]]),
    fit: () => [[-4, -1], [4, 8]],
    draw(d, v) {
      if (v.base > 0) d.fn((x) => v.base ** x, v.base > 1 ? C.yes : C.B);
      d.dot([0, 1], C.inter);
      d.badge(v.base > 0 ? `${L('cơ số', 'base')} = ${num(v.base)}` : L('cơ số không hợp lệ', 'invalid base'), v.base > 0);
    },
    want: '(3; +∞)',
  });

  // ---------- chapter: perpendicular in space ----------

  q('g11b22', {
    ...twoLines,
    cam: [-22, 24],
    name: ['Hai đường thẳng vuông góc', 'Perpendicular lines'],
    p: lineParams([0, 0, 0, 1, 'm', 2, 1, 0, 0, 2, 1, -2]),
    rows: lineRows,
    rels: [['perp', '⊥', 'vuông góc', 'perpendicular'], ['meet', '⊥×', 'vuông góc và cắt', 'perpendicular, meeting'], ['skew', '⊥⤫', 'vuông góc và chéo', 'perpendicular, skew']],
    text: (p, r) => {
      const [vi, en] = lineText(p);
      const w = { perp: ['vuông góc', 'perpendicular'], meet: ['vuông góc và cắt nhau', 'perpendicular and meet'], skew: ['vuông góc và chéo nhau', 'perpendicular and skew'] }[r];
      return [`${vi} Tìm <b>m</b> để hai đường thẳng ${w[0]}.`, `${en} Find <b>m</b> so that they are ${w[1]}.`];
    },
    conds: (p, r) => {
      const [P, u, Q, v] = lineVecs(p);
      const list = [['Tích vô hướng hai chỉ phương bằng 0', 'The directions have zero dot product', cmp(dot(u, v), '=')]];
      if (r !== 'perp') list.push([r === 'meet' ? 'Hai đường đồng phẳng' : 'Hai đường không đồng phẳng', r === 'meet' ? 'The lines are coplanar' : 'The lines are not coplanar', cmp(dot(minus(Q, P), crossP(u, v)), r === 'meet' ? '=' : '≠')]);
      return list;
    },
    want: '{2}',
  });

  const linePlane = {
    ...space(() => [], AROUND),
    // side view: the plane becomes a line and the angle has its true size
    look: (v) => V.cross(val(v, 'ux', 'uy', 'uz'), val(v, 'a', 'b', 'c')),
    p: { ux: 2, uy: 0, uz: 'm', a: 1, b: 0, c: 2 },
    rows: ['u =|( ux ; uy ; uz )', '*(P):|a x_+ b y_+', '*|c z_= 0'],
  };

  q('g11b23', {
    ...linePlane,
    cam: [-58, 20],
    name: ['Đường thẳng vuông góc mặt phẳng', 'Line perpendicular to a plane'],
    rels: [['perp', '⊥', 'vuông góc', 'perpendicular'], ['par', '∥', 'song song hoặc nằm trong', 'parallel or inside']],
    text: (p, r) => {
      const u = tuple(p.ux, p.uy, p.uz);
      const P = `${sum([[p.a, 'x'], [p.b, 'y'], [p.c, 'z']])} = 0`;
      const w = r === 'perp' ? ['vuông góc với', 'is perpendicular to'] : ['song song hoặc nằm trong', 'is parallel to or inside'];
      return [`Tìm <b>m</b> để đường thẳng có chỉ phương u = ${u} ${w[0]} mặt phẳng (P): ${P}.`, `Find <b>m</b> so that the line with direction u = ${u} ${w[1]} (P): ${P}.`];
    },
    conds: (p, r) => {
      const u = vec(p, 'ux', 'uy', 'uz');
      const n = vec(p, 'a', 'b', 'c');
      return [['u và n khác vectơ-không', 'u and n are not zero', and(notNull(u), notNull(n))], r === 'perp' ? ['u cùng phương với pháp tuyến n', 'u is parallel to the normal n', isNull(crossP(u, n))] : ['u vuông góc với pháp tuyến n', 'u is perpendicular to the normal n', cmp(dot(u, n), '=')]];
    },
    draw(d, v) {
      d.axes3();
      const n = val(v, 'a', 'b', 'c');
      const u = val(v, 'ux', 'uy', 'uz');
      d.plane3([...n, 0], C.B, '(P)');
      d.line3([0, 0, 0], u, C.A, '', { faint: true, dash: [6, 6] });
      d.arrow3([0, 0, 0], n, C.B, 'n');
      d.arrow3([0, 0, 0], u, C.A, 'u');
      d.angle3([0, 0, 0], u, acute(u, n));
      d.badge(`(u, n) = ${num(angleBetween(u, n, true))}°`);
    },
    want: '{4}',
  });

  q('g11b24', {
    ...linePlane,
    cam: [-58, 20],
    name: ['Góc giữa đường thẳng và mặt phẳng', 'Line–plane angle'],
    p: { ux: 1, uy: 0, uz: 'm', a: 0, b: 0, c: 1, theta: 45 },
    num: ['theta'],
    check: angleTest,
    rows: ['u =|( ux ; uy ; uz )', '*(P):|a x_+ b y_+', '*|c z_= 0', 'góc|so_với theta °'],
    ops: ['≥', '>', '=', '≤', '<'],
    text: (p, r) => {
      const u = tuple(p.ux, p.uy, p.uz);
      const P = `${sum([[p.a, 'x'], [p.b, 'y'], [p.c, 'z']])} = 0`;
      return [`Cho đường thẳng có chỉ phương u = ${u} và mặt phẳng (P): ${P}. Gọi φ là góc giữa chúng. Tìm <b>m</b> để φ ${r} ${show(p.theta)}°.`, `A line has direction u = ${u}, and (P): ${P}. Let φ be the angle between them. Find <b>m</b> so that φ ${r} ${show(p.theta)}°.`];
    },
    conds: (p, r) => {
      const u = vec(p, 'ux', 'uy', 'uz');
      const n = vec(p, 'a', 'b', 'c');
      const s2 = snap(Math.sin(rad(p.theta[0])) ** 2);
      return [['u và n khác vectơ-không', 'u and n are not zero', and(notNull(u), notNull(n))], ['So sin² của góc: (u·n)² với sin²θ·|u|²|n|²', 'Compare sines: (u·n)² with sin²θ·|u|²|n|²', cmp(sub(sq(dot(u, n)), mul(s2, dot(u, u), dot(n, n))), r)]];
    },
    draw(d, v) {
      d.axes3();
      const n = val(v, 'a', 'b', 'c');
      const u = val(v, 'ux', 'uy', 'uz');
      d.plane3([...n, 0], C.B, '(P)');
      d.arrow3([0, 0, 0], u, C.A, 'u');
      const k = ndot(u, n) / ndot(n, n);
      const h = u.map((x, i) => x - k * n[i]);
      d.seg3([0, 0, 0], h, C.B, 2);
      d.seg3(h, u, C.inter, 1.5, [5, 4]);
      if (V.len(V.sub(u, h)) > 1e-6) d.angle3(h, V.scale(h, -1), V.sub(u, h), C.inter, 0.1);
      d.angle3([0, 0, 0], h, u, C.yes, 0.26);
      d.badge(`${L('góc', 'angle')} = ${num(90 - angleBetween(u, n, true))}°`);
    },
    want: '(−∞; −1] ∪ [1; +∞)',
  });

  q('g11b25', {
    ...space(() => [], AROUND),
    // along the common line both planes become lines, so the angle has its true size
    look: (v) => V.cross(val(v, 'a1', 'b1', 'c1'), val(v, 'a2', 'b2', 'c2')),
    cam: [-60, 20],
    name: ['Góc giữa hai mặt phẳng', 'Angle between planes'],
    p: { a1: 0, b1: 0, c1: 1, a2: 1, b2: 0, c2: 'm-2', theta: 90 },
    num: ['theta'],
    check: angleTest,
    rows: ['(P):|a1 x_+ b1 y_+', '|c1 z_= 0', '*(Q):|a2 x_+ b2 y_+', '*|c2 z_= 0', 'góc|so_với theta °'],
    ops: ['=', '>', '≥', '<', '≤'],
    text: (p, r) => {
      const P = `${sum([[p.a1, 'x'], [p.b1, 'y'], [p.c1, 'z']])} = 0`;
      const Q = `${sum([[p.a2, 'x'], [p.b2, 'y'], [p.c2, 'z']])} = 0`;
      return [`Cho (P): ${P} và (Q): ${Q}. Gọi φ là góc giữa hai mặt phẳng. Tìm <b>m</b> để φ ${r} ${show(p.theta)}°.`, `Let φ be the angle between (P): ${P} and (Q): ${Q}. Find <b>m</b> so that φ ${r} ${show(p.theta)}°.`];
    },
    conds: (p, r) => {
      const n = vec(p, 'a1', 'b1', 'c1');
      const k = vec(p, 'a2', 'b2', 'c2');
      const c2 = snap(Math.cos(rad(p.theta[0])) ** 2);
      return [['Cả hai là mặt phẳng', 'Both are planes', and(notNull(n), notNull(k))], ['Góc càng lớn thì cos² càng nhỏ', 'A bigger angle means a smaller cos²', cmp(sub(sq(dot(n, k)), mul(c2, dot(n, n), dot(k, k))), flip[r])]];
    },
    draw(d, v) {
      d.axes3();
      const n = val(v, 'a1', 'b1', 'c1');
      const k = val(v, 'a2', 'b2', 'c2');
      d.plane3([...n, 0], C.B, '(P)');
      d.plane3([...k, 0], C.A, '(Q)');
      // in each plane, the direction perpendicular to the common line
      const w = V.cross(n, k);
      if (V.unit(w)) {
        let [a, b] = [V.unit(V.cross(w, n)), V.unit(V.cross(w, k))];
        b = acute(a, b);
        if (a[2] + b[2] < -1e-9) [a, b] = [V.scale(a, -1), V.scale(b, -1)]; // the upper of the two equal angles
        for (const [e, color] of [[a, C.B], [b, C.A]]) d.seg3([0, 0, 0], V.scale(e, d.R * 0.6), color, 2.5);
        d.angle3([0, 0, 0], a, b, C.yes, 0.28);
      }
      d.badge(`((P), (Q)) = ${num(angleBetween(n, k, true))}°`);
    },
    want: '{2}',
  });

  q('g11b26', {
    ...space((v) => [val(v, 'px', 'py', 'pz'), planeFit(v, 'a', 'b', 'c', 'e')], AROUND),
    look: (v) => V.cross(val(v, 'a', 'b', 'c'), [0.6, -1, 0.3]),
    name: ['Khoảng cách đến mặt phẳng', 'Distance to a plane'],
    p: { px: 1, py: 1, pz: 'm-2', a: 0, b: 0, c: 1, e: 0, k: 3 },
    rows: ['M =|( px ; py ; pz )', '*(P):|a x_+ b y_+', '*|c z_+ e =_0', 'd(M,P)|so_với k'],
    ops: ['=', '<', '≤', '>', '≥'],
    text: (p, r) => {
      const M = tuple(p.px, p.py, p.pz);
      return [`Cho điểm M${M} và mặt phẳng (P): ${planeText(p, 'a', 'b', 'c', 'e')}. Tìm <b>m</b> để d(M, (P)) ${r} ${show(p.k)}.`, `Point M${M} and plane (P): ${planeText(p, 'a', 'b', 'c', 'e')}. Find <b>m</b> so that d(M, (P)) ${r} ${show(p.k)}.`];
    },
    conds: (p, r) => {
      const n = vec(p, 'a', 'b', 'c');
      const top = add(dot(n, vec(p, 'px', 'py', 'pz')), p.e);
      return [['(P) là mặt phẳng', '(P) is a plane', notNull(n)], ['d = |ax + by + cz + e| / |n|', 'd = |ax + by + cz + e| / |n|', rootCmp(sq(top), p.k, r, dot(n, n))]];
    },
    draw(d, v) {
      d.axes3();
      const n = val(v, 'a', 'b', 'c');
      const M = val(v, 'px', 'py', 'pz');
      const k = (ndot(n, M) + v.e) / ndot(n, n);
      const H = M.map((x, i) => x - k * n[i]);
      d.plane3([...n, v.e], C.B, '(P)');
      d.seg3(M, H, C.inter, 2, [5, 4]);
      d.dot3(M); d.label3(M, 'M'); d.dot3(H, C.B); d.label3(H, 'H', C.B);
      if (Math.abs(k) > 1e-6) d.angle3(H, V.sub(M, H), V.cross(n, Math.abs(n[2]) > 1e-9 ? [1, 0, 0] : [0, 0, 1]), C.inter, 0.12);
      d.badge(`d = ${num(Math.abs(k) * Math.hypot(...n))}`);
    },
    want: '{−1; 5}',
  });

  q('g11b27', {
    ...space((v) => [[v.a, v.b, 0], [v.a / 2, v.b / 2, v.h]], []),
    cam: [24, 18],
    zoom: 1,
    name: ['Thể tích khối chóp', 'Volume of a pyramid'],
    p: { a: 3, b: 3, h: 'm', k: 12 },
    rows: ['đáy|a ×', '|b', '*cao|h', 'V|so_với k'],
    ops: ['≤', '<', '=', '≥', '>'],
    text: (p, r) => [`Hình chóp có đáy là hình chữ nhật ${show(p.a)} × ${show(p.b)}, chiều cao ${show(p.h)}. Tìm <b>m</b> để thể tích V ${r} ${show(p.k)}.`, `A pyramid has a ${show(p.a)} × ${show(p.b)} rectangular base and height ${show(p.h)}. Find <b>m</b> so that V ${r} ${show(p.k)}.`],
    conds: (p, r) => [
      ['Các kích thước dương', 'Positive dimensions', and(cmp(p.a, '>'), cmp(p.b, '>'), cmp(p.h, '>'))],
      ['V = ⅓·a·b·h', 'V = ⅓·a·b·h', cmp(sub(mul(p.a, p.b, p.h), mul(3, p.k)), r)],
    ],
    draw(d, v) {
      const h = Math.max(0, v.h);
      const base = [[0, 0, 0], [v.a, 0, 0], [v.a, v.b, 0], [0, v.b, 0]];
      const top = [v.a / 2, v.b / 2, h];
      const O = [v.a / 2, v.b / 2, 0];
      d.poly3(base, C.B, 0.2);
      if (h > 0) {
        base.forEach((b, i) => {
          d.face3([b, base[(i + 1) % 4], top], C.A, 0.12);
          d.seg3(b, top, C.A, 2.5);
        });
        d.seg3(O, top, C.inter, 2, [5, 4]);
        d.angle3(O, [0, 0, 1], [v.a, v.b, 0], C.inter, 0.12);
        d.label3([v.a / 2, v.b / 2, h / 2], 'h', C.inter);
        d.dot3(top);
        d.label3(top, 'S');
      }
      base.forEach((b, i) => d.label3(b, 'ABCD'[i], C.B));
      d.badge(`V = ${num((v.a * v.b * h) / 3)}`);
    },
    want: '(0; 4]',
  });

  // ---------- chapter: probability rules, drawn on a unit square ----------

  const square = { equal: true, bare: true, fit: () => [[-0.1, -0.1], [1.6, 1.1]] };
  const rect = (d, a, b, c, e, color, fill = 0.3) => d.poly([[a, c], [b, c], [b, e], [a, e]], color, fill);
  const unitOk = (x) => and(cmp(x, '≥'), cmp(sub(x, 1), '≤'));

  q('g11b28', {
    ...square,
    name: ['Công thức cộng', 'Addition rule'],
    p: { a: '0.4', b: 'm', u: '0.7' },
    rows: ['P(A) =|a', '*P(B) =|b', 'A,_B|?dep', 'P(A∪B)|so_với u'],
    selects: { dep: [['ind', 'độc lập'], ['exc', 'xung khắc']] },
    ops: ['=', '≤', '<', '≥', '>'],
    text: (p, r, s) => {
      const w = s.dep === 'ind' ? ['độc lập', 'independent'] : ['xung khắc', 'mutually exclusive'];
      return [`A và B ${w[0]}, P(A) = ${show(p.a)}, P(B) = ${show(p.b)}. Tìm <b>m</b> để P(A ∪ B) ${r} ${show(p.u)}.`, `A and B are ${w[1]}, P(A) = ${show(p.a)}, P(B) = ${show(p.b)}. Find <b>m</b> so that P(A ∪ B) ${r} ${show(p.u)}.`];
    },
    conds: (p, r, s) => {
      const union = s.dep === 'ind' ? sub(add(p.a, p.b), mul(p.a, p.b)) : add(p.a, p.b);
      const list = [['Các xác suất hợp lệ', 'Valid probabilities', and(unitOk(p.a), unitOk(p.b), unitOk(union))]];
      list.push(['Công thức cộng xác suất', 'The addition rule', cmp(sub(union, p.u), r)]);
      return list;
    },
    draw(d, v) {
      const a = clamp(v.a, 0, 1);
      const b = clamp(v.b, 0, 1);
      rect(d, 0, 1, 0, 1, C.validity, 0.05);
      rect(d, 0, a, 0, 1, C.A);
      if (v.dep === 'ind') rect(d, 0, 1, 0, b, C.B);
      else rect(d, a, Math.min(1.5, a + b), 0, 1, a + b <= 1 ? C.B : C.no);
      d.badge(`P(A ∪ B) = ${num(v.dep === 'ind' ? a + b - a * b : a + b)}`);
    },
    want: '{1/2}',
  });

  q('g11b29', {
    ...square,
    name: ['Biến cố xung khắc', 'Mutually exclusive events'],
    p: { a: '0.5', b: 'm' },
    rows: ['P(A) =|a', '*P(B) =|b'],
    rels: [['can', 'AB=∅', 'có thể xung khắc', 'can be exclusive'], ['cannot', 'AB≠∅', 'không thể xung khắc', 'cannot be exclusive']],
    text: (p, r) => {
      const w = r === 'can' ? ['có thể', 'can'] : ['không thể', 'cannot'];
      return [`Cho hai biến cố A, B với P(A) = ${show(p.a)}, P(B) = ${show(p.b)}. Tìm tất cả <b>m</b> để A và B ${w[0]} xung khắc với nhau.`, `Events A and B have P(A) = ${show(p.a)}, P(B) = ${show(p.b)}. Find every <b>m</b> for which A and B ${w[1]} be mutually exclusive.`];
    },
    conds: (p, r) => [
      ['Các xác suất hợp lệ', 'Valid probabilities', and(unitOk(p.a), unitOk(p.b))],
      [r === 'can' ? 'P(A) + P(B) ≤ 1' : 'P(A) + P(B) > 1', r === 'can' ? 'P(A) + P(B) ≤ 1' : 'P(A) + P(B) > 1', cmp(sub(add(p.a, p.b), 1), r === 'can' ? '≤' : '>')],
    ],
    draw(d, v) {
      rect(d, 0, 1, 0, 0.6, C.validity, 0.05);
      rect(d, 0, clamp(v.a, 0, 1), 0, 0.6, C.A);
      rect(d, clamp(v.a, 0, 1), clamp(v.a, 0, 1) + clamp(v.b, 0, 1), 0, 0.6, v.a + v.b <= 1 ? C.B : C.no);
      d.badge(`P(A) + P(B) = ${num(v.a + v.b)}`);
    },
    want: '[0; 1/2]',
  });

  q('g11b30', {
    ...square,
    name: ['Công thức nhân', 'Multiplication rule'],
    p: { a: '0.5', b: 'm', k: '0.2' },
    rows: ['P(A) =|a', '*P(B) =|b', 'P(AB)|so_với k'],
    ops: ['≥', '>', '=', '≤', '<'],
    text: (p, r) => [`A và B độc lập, P(A) = ${show(p.a)}, P(B) = ${show(p.b)}. Tìm <b>m</b> để P(AB) ${r} ${show(p.k)}.`, `A and B are independent, P(A) = ${show(p.a)}, P(B) = ${show(p.b)}. Find <b>m</b> so that P(AB) ${r} ${show(p.k)}.`],
    conds: (p, r) => [
      ['Các xác suất hợp lệ', 'Valid probabilities', and(unitOk(p.a), unitOk(p.b))],
      ['P(AB) = P(A)·P(B)', 'P(AB) = P(A)·P(B)', cmp(sub(mul(p.a, p.b), p.k), r)],
    ],
    draw(d, v) {
      const a = clamp(v.a, 0, 1);
      const b = clamp(v.b, 0, 1);
      rect(d, 0, 1, 0, 1, C.validity, 0.05); rect(d, 0, a, 0, 1, C.A, 0.15); rect(d, 0, 1, 0, b, C.B, 0.15); rect(d, 0, a, 0, b, C.inter, 0.5);
      d.badge(`P(AB) = ${num(a * b)}`);
    },
    want: '[2/5; 1]',
  });

  // ---------- chapter: derivatives ----------

  q('g11b31', {
    name: ['Tiếp tuyến của parabol', 'Tangent to a parabola'],
    p: { a: 1, b: 0, c: 0, x0: 'm', k: 4, n: -5 },
    rows: ['y =|a x²_+ b x_+ c', 'tại_x₀|x0', '*Δ:_y_=|k x_+ n'],
    rels: [['par', '∥', 'song song với Δ', 'parallel to Δ'], ['perp', '⊥', 'vuông góc với Δ', 'perpendicular to Δ']],
    text: (p, r) => {
      const f = sum([[p.a, 'x²'], [p.b, 'x'], [p.c, '']]);
      const g = sum([[p.k, 'x'], [p.n, '']]);
      const w = r === 'par' ? ['song song với', 'is parallel to'] : ['vuông góc với', 'is perpendicular to'];
      return [`Tìm <b>m</b> để tiếp tuyến của y = ${f} tại điểm có hoành độ ${show(p.x0)} ${w[0]} đường thẳng y = ${g}.`, `Find <b>m</b> so that the tangent to y = ${f} at x = ${show(p.x0)} ${w[1]} the line y = ${g}.`];
    },
    conds: (p, r) => {
      const slope = add(mul(2, p.a, p.x0), p.b);
      if (r === 'perp') return [['Tích hai hệ số góc bằng −1', 'The slopes multiply to −1', cmp(add(mul(slope, p.k), 1), '=')]];
      const y0 = add(mul(p.a, p.x0, p.x0), mul(p.b, p.x0), p.c);
      return [['Hệ số góc tiếp tuyến bằng k', 'The tangent slope equals k', cmp(sub(slope, p.k), '=')], ['Tiếp tuyến không trùng Δ', 'The tangent is not Δ itself', cmp(sub(y0, add(mul(p.k, p.x0), p.n)), '≠')]];
    },
    fit: (v) => [[-5, -6], [5, 12], [v.x0, v.a * v.x0 * v.x0 + v.b * v.x0 + v.c]],
    draw(d, v) {
      const f = (x) => v.a * x * x + v.b * x + v.c;
      const s = 2 * v.a * v.x0 + v.b;
      d.fn(f, C.A);
      d.line(-v.k, 1, v.n, C.B, 2, [6, 5]);
      d.line(-s, 1, f(v.x0) - s * v.x0, C.inter);
      d.dot([v.x0, f(v.x0)]);
      d.badge(`y′ = ${num(s)}`);
    },
    want: '{2}',
  });

  const cubic = {
    rows: ['y =|a x³_+ b x²', '|+ c x_+ d', '*tại_x₀|x0'],
    fit: (v) => [[v.x0 - 3, -6], [v.x0 + 3, 9]],
  };
  const cubicText = (p) => sum([[p.a, 'x³'], [p.b, 'x²'], [p.c, 'x'], [p.d, '']]);
  const cubicAt = (v) => (x) => v.a * x ** 3 + v.b * x * x + v.c * x + v.d;

  q('g11b32', {
    ...cubic,
    name: ['Dấu của đạo hàm tại điểm', 'Sign of a derivative'],
    p: { a: 1, b: -3, c: 'm', d: 0, x0: 1 },
    ops: ['>', '≥', '<', '≤', '='],
    text: (p, r) => [`Cho y = ${cubicText(p)}. Tìm <b>m</b> để y′(${show(p.x0)}) ${r} 0.`, `y = ${cubicText(p)}. Find <b>m</b> so that y′(${show(p.x0)}) ${r} 0.`],
    conds: (p, r) => [['y′ = 3ax² + 2bx + c', 'y′ = 3ax² + 2bx + c', cmp(add(mul(3, p.a, p.x0, p.x0), mul(2, p.b, p.x0), p.c), r)]],
    draw(d, v) {
      const f = cubicAt(v);
      const s = 3 * v.a * v.x0 ** 2 + 2 * v.b * v.x0 + v.c;
      d.fn(f, C.A);
      d.line(-s, 1, f(v.x0) - s * v.x0, C.B);
      d.dot([v.x0, f(v.x0)]);
      d.badge(`y′(x₀) = ${num(s)}`);
    },
    want: '(3; +∞)',
  });

  q('g11b33', {
    ...cubic,
    name: ['Đạo hàm cấp hai', 'Second derivative'],
    p: { a: 1, b: '-m', c: 0, d: 0, x0: 1 },
    ops: ['≥', '>', '≤', '<', '='],
    text: (p, r) => [`Cho y = ${cubicText(p)}. Tìm <b>m</b> để y″(${show(p.x0)}) ${r} 0.`, `y = ${cubicText(p)}. Find <b>m</b> so that y″(${show(p.x0)}) ${r} 0.`],
    conds: (p, r) => [['y″ = 6ax + 2b', 'y″ = 6ax + 2b', cmp(add(mul(6, p.a, p.x0), mul(2, p.b)), r)]],
    draw(d, v) {
      const f = cubicAt(v);
      const second = (x) => 6 * v.a * x + 2 * v.b;
      d.fn(f, (x) => (second(x) >= 0 ? C.yes : C.no));
      d.line(1, 0, v.x0, C.inter, 1.5, [5, 5]);
      d.dot([v.x0, f(v.x0)]);
      d.badge(`y″(x₀) = ${num(second(v.x0))}`);
      d.note(L('xanh: y″ ≥ 0, đỏ: y″ < 0', 'green: y″ ≥ 0, red: y″ < 0'));
    },
    want: '(−∞; 3]',
  });
})();
