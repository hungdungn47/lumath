// Grade 10 lesson questions.
(function () {
  'use strict';
  const { question: q, WORDS, add, sub, neg, mul, sq, at, roots, show, paren, sum, tuple, isZero, cond, cmp, and, or, rootCmp, quad, whole, ints, num, C, rgba, clamp, L } = window.Q;

  const OPS = ['>', '≥', '<', '≤'];
  const ALL_OPS = ['=', '>', '≥', '<', '≤'];
  const pairs = (list) => list.flatMap((a, i) => list.slice(i + 1).map((b) => [a, b]));

  q('g10b1', {
    name: ['Mệnh đề với mọi, tồn tại', 'For-all and exists statements'],
    p: { a: 'm', b: -2, c: 'm' },
    rows: ['∀/∃|?qt x ∈ ℝ', 'f(x) =|a x²_+ b x_+ c'],
    selects: { qt: [['all', '∀'], ['some', '∃']] },
    ops: OPS,
    text: (p, r, s) => {
      const f = sum([[p.a, 'x²'], [p.b, 'x'], [p.c, '']]);
      const w = s.qt === 'all' ? '∀' : '∃';
      return [`Tìm <b>m</b> để mệnh đề “${w}x ∈ ℝ, ${f} ${r} 0” là mệnh đề đúng.`, `Find <b>m</b> so that “${w}x ∈ ℝ, ${f} ${r} 0” is true.`];
    },
    conds: (p, r, s) => [['Xét dấu tam thức theo a và Δ', 'Sign of the trinomial from a and Δ', quad(p.a, p.b, p.c, r, s.qt === 'all')]],
    fit: (v) => [[-4, -4], [4, 8], [v.a ? -v.b / (2 * v.a) : 0, v.a ? v.c - (v.b * v.b) / (4 * v.a) : v.c]],
    draw(d, v, m, r) {
      const f = (x) => v.a * x * x + v.b * x + v.c;
      const good = (y) => (r === '>' ? y > 0 : r === '≥' ? y >= 0 : r === '<' ? y < 0 : y <= 0);
      d.fn(f, (x) => (good(f(x)) ? C.yes : C.no));
      if (v.a) d.dot([-v.b / (2 * v.a), f(-v.b / (2 * v.a))]);
    },
    want: '(1; +∞)',
  });

  q('g10b3', {
    name: ['Miền nghiệm', 'Half-planes'],
    p: { x0: 1, y0: 2, a: 2, b: 'm', c: 6 },
    rows: ['M =|( x0 ; y0 )', '*BPT|a x_+ b y_so_với c'],
    ops: OPS,
    text: (p, r) => {
      const lhs = `${sum([[p.a, 'x'], [p.b, 'y']])} ${r} ${show(p.c)}`;
      return [`Tìm <b>m</b> để điểm M${tuple(p.x0, p.y0)} thuộc miền nghiệm của bất phương trình ${lhs}.`, `Find <b>m</b> so that M${tuple(p.x0, p.y0)} satisfies ${lhs}.`];
    },
    conds: (p, r) => [['Thay toạ độ M vào bất phương trình', 'Substitute M into the inequality', cmp(sub(add(mul(p.a, p.x0), mul(p.b, p.y0)), p.c), r)]],
    equal: true,
    fit: (v) => [[-4, -3], [6, 6], [v.x0, v.y0]],
    draw(d, v, m, r) {
      const n = Math.hypot(v.a, v.b);
      const up = r[0] === '>' || r === '≥' ? 1 : -1;
      if (n > 1e-9) {
        const [nx, ny] = [(up * v.a) / n, (up * v.b) / n];
        const o = [(v.a * v.c) / (n * n), (v.b * v.c) / (n * n)];
        const at2 = (i, j) => [o[0] - ny * i + nx * j, o[1] + nx * i + ny * j];
        d.poly([at2(90, 0), at2(-90, 0), at2(-90, 90), at2(90, 90)], C.B);
        d.line(v.a, v.b, v.c, C.B);
      }
      const value = v.a * v.x0 + v.b * v.y0;
      const ok = r === '>' ? value > v.c : r === '≥' ? value >= v.c : r === '<' ? value < v.c : value <= v.c;
      d.dot([v.x0, v.y0], ok ? C.yes : C.no, 7);
      d.label([v.x0, v.y0], 'M');
    },
    want: '(2; +∞)',
  });

  q('g10b4', {
    name: ['Giá trị lớn nhất trên miền nghiệm', 'Optimising over a region'],
    p: { a: 1, b: 2, s: 'm', k: 8 },
    rows: ['F =|a x_+ b y', '*miền|x,y_≥_0,_x_+_y_≤ s', 'max F|so_với k'],
    ops: ALL_OPS,
    text: (p, r) => {
      const F = sum([[p.a, 'x'], [p.b, 'y']]);
      return [`Miền nghiệm: x ≥ 0, y ≥ 0, x + y ≤ ${show(p.s)}. Tìm <b>m</b> để giá trị lớn nhất M của F = ${F} thỏa mãn M ${r} ${show(p.k)}.`, `Region: x ≥ 0, y ≥ 0, x + y ≤ ${show(p.s)}. Find <b>m</b> so that the maximum M of F = ${F} satisfies M ${r} ${show(p.k)}.`];
    },
    conds: (p, r) => {
      const as = mul(p.a, p.s);
      const bs = mul(p.b, p.s);
      const best = (m) => Math.max(0, at(as, m), at(bs, m));
      const diff = (m) => best(m) - at(p.k, m);
      const test = (m) => {
        const z = Math.abs(diff(m)) < 1e-8;
        return r === '=' ? z : r === '>' ? !z && diff(m) > 0 : r === '≥' ? z || diff(m) > 0 : r === '<' ? !z && diff(m) < 0 : z || diff(m) < 0;
      };
      const breaks = [sub(as, p.k), sub(bs, p.k), p.k, as, bs, sub(as, bs)].flatMap(roots);
      return [
        ['Miền nghiệm khác rỗng', 'The region is not empty', cmp(p.s, '≥')],
        ['Giá trị lớn nhất đạt tại một đỉnh', 'The maximum is at a vertex', cond(breaks, test, `max(0; ${show(as)}; ${show(bs)}) ${r} ${show(p.k)}`)],
      ];
    },
    equal: true,
    fit: (v) => [[-1, -1], [Math.max(4, v.s), Math.max(4, v.s)]],
    draw(d, v) {
      const s = Math.max(0, v.s);
      d.poly([[0, 0], [s, 0], [0, s]], C.A, 0.22);
      const best = Math.max(0, v.a * s, v.b * s);
      d.line(v.a, v.b, best, C.inter);
      d.line(v.a, v.b, v.k, C.B, 1.5, [6, 5]);
      d.dot(best === 0 ? [0, 0] : v.a * s >= v.b * s ? [s, 0] : [0, s]);
      d.badge(`max F = ${num(best)}`);
      d.note(`F = ${num(v.k)}`, C.B);
    },
    want: '{4}',
  });

  q('g10b5', {
    name: ['Nửa đường tròn đơn vị', 'Unit semicircle'],
    p: { c: 'm-1' },
    rows: ['|?fn α_= c'],
    selects: { fn: [['sin', 'sin'], ['cos', 'cos']] },
    rels: [['2', '2', 'đúng 2 góc', 'two angles'], ['1', '1', 'đúng 1 góc', 'one angle'], ['0', '0', 'không có góc', 'no angle']],
    text: (p, r, s) => {
      const [vi, en] = r === '0' ? ['không có góc α nào', 'no angle α'] : [`có đúng ${r} góc α`, r === '1' ? 'exactly one angle α' : 'exactly two angles α'];
      return [`Tìm <b>m</b> để ${vi} ∈ [0°; 180°] thỏa mãn ${s.fn} α = ${show(p.c)}.`, `Find <b>m</b> so that ${en} in [0°; 180°] satisf${r === '2' ? 'y' : 'ies'} ${s.fn} α = ${show(p.c)}.`];
    },
    conds: (p, r, s) => {
      const count = (m) => {
        const c = at(p.c, m);
        if (s.fn === 'cos') return Math.abs(c) <= 1 + 1e-9 ? 1 : 0;
        if (Math.abs(c - 1) < 1e-9) return 1;
        return c > -1e-9 && c < 1 ? 2 : 0;
      };
      const breaks = [p.c, sub(p.c, 1), add(p.c, 1)].flatMap(roots);
      return [['Đếm giao điểm của đường thẳng với nửa đường tròn', 'Count the intersections with the semicircle', cond(breaks, (m) => count(m) === +r, `n(${show(p.c)}) = ${r}`)]];
    },
    equal: true,
    bare: false,
    fit: () => [[-1.4, -0.4], [1.4, 1.4]],
    draw(d, v) {
      d.circ([0, 0], 1, C.A, 0.08, 0, Math.PI);
      let pts = [];
      if (v.fn === 'sin') {
        d.line(0, 1, v.c, C.B);
        if (v.c >= -1e-9 && v.c <= 1 + 1e-9) {
          const x = Math.sqrt(Math.max(0, 1 - v.c * v.c));
          pts = x < 1e-4 ? [[0, v.c]] : [[-x, v.c], [x, v.c]];
        }
      } else {
        d.line(1, 0, v.c, C.B);
        if (Math.abs(v.c) <= 1) pts = [[v.c, Math.sqrt(1 - v.c * v.c)]];
      }
      for (const p of pts) { d.seg([0, 0], p, C.inter, 2); d.dot(p); }
      d.badge(`${L('số góc', 'angles')}: ${pts.length}`);
    },
    want: '[1; 2)',
  });

  q('g10b6', {
    name: ['Góc trong tam giác', 'Angles of a triangle'],
    p: { c: 3, b: 4, a: 'm' },
    rows: ['AB =|c', 'AC =|b', '*BC =|a'],
    rels: [['obtuse', 'A > 90°', 'góc tù', 'obtuse'], ['right', 'A = 90°', 'góc vuông', 'right'], ['acute', 'A < 90°', 'góc nhọn', 'acute']],
    text: (p, r) => {
      const w = { obtuse: ['là góc tù', 'is obtuse'], right: ['là góc vuông', 'is a right angle'], acute: ['là góc nhọn', 'is acute'] }[r];
      return [`Tam giác ABC có AB = ${show(p.c)}, AC = ${show(p.b)}, BC = ${show(p.a)}. Tìm <b>m</b> để góc A ${w[0]}.`, `Triangle ABC has AB = ${show(p.c)}, AC = ${show(p.b)}, BC = ${show(p.a)}. Find <b>m</b> so that angle A ${w[1]}.`];
    },
    conds: (p, r) => [
      ['Ba cạnh dương và thỏa bất đẳng thức tam giác', 'Positive sides obeying the triangle inequality', and(cmp(sub(add(p.b, p.c), p.a), '>'), cmp(sub(add(p.a, p.c), p.b), '>'), cmp(sub(add(p.a, p.b), p.c), '>'))],
      ['Dấu của cos A theo định lí côsin', 'The sign of cos A from the law of cosines', cmp(sub(add(sq(p.b), sq(p.c)), sq(p.a)), { obtuse: '<', right: '=', acute: '>' }[r])],
    ],
    equal: true,
    bare: true,
    fit: (v) => [[-Math.abs(v.b), -0.6], [Math.max(v.c, v.b), Math.abs(v.b)]],
    draw(d, v) {
      const cos = (v.b * v.b + v.c * v.c - v.a * v.a) / (2 * v.b * v.c);
      const A = Math.acos(clamp(cos, -1, 1));
      const B = [v.c, 0];
      const Cp = [v.b * Math.cos(A), v.b * Math.sin(A)];
      d.poly([[0, 0], B, Cp], Math.abs(cos) <= 1 ? C.A : C.no);
      d.circ([0, 0], Math.abs(v.c) / 5, C.inter, 0.15, 0, A);
      d.label([0, 0], 'A', C.text, -14, 12); d.label(B, 'B'); d.label(Cp, 'C');
      d.badge(Math.abs(cos) <= 1 ? `A = ${num((A * 180) / Math.PI)}°` : L('không phải tam giác', 'not a triangle'));
    },
    want: '(5; 7)',
  });

  const len2 = (x, y) => add(sq(x), sq(y));

  q('g10b7', {
    name: ['Độ dài vectơ', 'Length of a vector'],
    p: { x1: 0, y1: 0, x2: 'm', y2: 4, k: 5 },
    rows: ['A =|( x1 ; y1 )', '*B =|( x2 ; y2 )', '|AB|_so_với|k'],
    ops: ['≤', '<', '=', '≥', '>'],
    text: (p, r) => [`Cho A${tuple(p.x1, p.y1)}, B${tuple(p.x2, p.y2)}. Tìm <b>m</b> để |AB| ${r} ${show(p.k)}.`, `A${tuple(p.x1, p.y1)}, B${tuple(p.x2, p.y2)}. Find <b>m</b> so that |AB| ${r} ${show(p.k)}.`],
    conds: (p, r) => [['Bình phương độ dài rồi so sánh', 'Compare the squared length', rootCmp(len2(sub(p.x2, p.x1), sub(p.y2, p.y1)), p.k, r)]],
    equal: true,
    fit: (v) => [[v.x1 - Math.abs(v.k), v.y1 - 2], [v.x1 + Math.abs(v.k), v.y1 + Math.abs(v.k)], [v.x2, v.y2]],
    draw(d, v) {
      d.circ([v.x1, v.y1], Math.max(0, v.k), C.B, 0.08);
      d.arrow([v.x1, v.y1], [v.x2, v.y2], C.A, 'B');
      d.label([v.x1, v.y1], 'A', C.text, -14, 14);
      d.badge(`|AB| = ${num(Math.hypot(v.x2 - v.x1, v.y2 - v.y1))}`);
    },
    want: '[−3; 3]',
  });

  q('g10b8', {
    name: ['Độ dài tổng, hiệu hai vectơ', 'Length of a sum or difference'],
    p: { a1: 'm', a2: 1, b1: 2, b2: 3, k: 5 },
    rows: ['a =|( a1 ; a2 )', '*b =|( b1 ; b2 )', 'độ_dài|a ?s b so_với k'],
    selects: { s: [['+', '+'], ['-', '−']] },
    ops: ALL_OPS,
    text: (p, r, s) => {
      const w = s.s === '+' ? '|a + b|' : '|a − b|';
      return [`Cho a = ${tuple(p.a1, p.a2)}, b = ${tuple(p.b1, p.b2)}. Tìm <b>m</b> để ${w} ${r} ${show(p.k)}.`, `a = ${tuple(p.a1, p.a2)}, b = ${tuple(p.b1, p.b2)}. Find <b>m</b> so that ${w} ${r} ${show(p.k)}.`];
    },
    conds: (p, r, s) => {
      const f = s.s === '+' ? add : sub;
      return [['Cộng theo toạ độ rồi so độ dài', 'Add coordinates, then compare lengths', rootCmp(len2(f(p.a1, p.b1), f(p.a2, p.b2)), p.k, r)]];
    },
    equal: true,
    fit: (v) => [[-Math.abs(v.k), -2], [Math.abs(v.k), Math.abs(v.k)], [v.a1, v.a2], [v.b1, v.b2]],
    draw(d, v) {
      const k = v.s === '+' ? 1 : -1;
      const tip = [v.a1 + k * v.b1, v.a2 + k * v.b2];
      d.circ([0, 0], Math.max(0, v.k), C.validity, 0.05);
      d.arrow([0, 0], [v.a1, v.a2], C.A, 'a');
      d.arrow([v.a1, v.a2], tip, C.B, k > 0 ? 'b' : '−b');
      d.arrow([0, 0], tip, C.inter);
      d.badge(`${k > 0 ? '|a + b|' : '|a − b|'} = ${num(Math.hypot(...tip))}`);
    },
    want: '{−5; 1}',
  });

  const cross2 = (p) => sub(mul(p.a1, p.b2), mul(p.a2, p.b1));
  const dot2 = (p) => add(mul(p.a1, p.b1), mul(p.a2, p.b2));
  const twoVec = {
    equal: true,
    fit: (v) => [[-3, -2], [3, 3], [v.a1, v.a2], [v.b1, v.b2]],
    draw(d, v) {
      d.arrow([0, 0], [v.b1, v.b2], C.B, 'v');
      d.arrow([0, 0], [v.a1, v.a2], C.A, 'u');
      const n = Math.hypot(v.a1, v.a2) * Math.hypot(v.b1, v.b2);
      if (n) d.badge(`${L('góc', 'angle')} = ${num((Math.acos(clamp((v.a1 * v.b1 + v.a2 * v.b2) / n, -1, 1)) * 180) / Math.PI)}°`);
    },
  };

  q('g10b9', {
    ...twoVec,
    name: ['Cùng phương, vuông góc', 'Parallel or perpendicular'],
    p: { a1: 'm', a2: 2, b1: 3, b2: 6 },
    rows: ['u =|( a1 ; a2 )', '*v =|( b1 ; b2 )'],
    rels: [['par', '∥', 'cùng phương', 'parallel'], ['perp', '⊥', 'vuông góc', 'perpendicular']],
    text: (p, r) => {
      const w = r === 'par' ? ['cùng phương', 'parallel'] : ['vuông góc', 'perpendicular'];
      return [`Tìm <b>m</b> để u = ${tuple(p.a1, p.a2)} và v = ${tuple(p.b1, p.b2)} ${w[0]}.`, `Find <b>m</b> so that u = ${tuple(p.a1, p.a2)} and v = ${tuple(p.b1, p.b2)} are ${w[1]}.`];
    },
    conds: (p, r) => [r === 'par' ? ['Tích chéo bằng 0', 'The cross product is zero', cmp(cross2(p), '=')] : ['Tích vô hướng bằng 0', 'The dot product is zero', cmp(dot2(p), '=')]],
    want: '{1}',
  });

  q('g10b11', {
    ...twoVec,
    name: ['Góc giữa hai vectơ', 'Angle between vectors'],
    p: { a1: 1, a2: 2, b1: 'm', b2: 1 },
    rows: ['a =|( a1 ; a2 )', '*b =|( b1 ; b2 )'],
    rels: [['acute', '< 90°', 'góc nhọn', 'acute'], ['right', '= 90°', 'góc vuông', 'right'], ['obtuse', '> 90°', 'góc tù', 'obtuse']],
    text: (p, r) => {
      const w = { acute: ['góc nhọn (khác 0°)', 'acute (not 0°)'], right: ['góc vuông', 'a right angle'], obtuse: ['góc tù (khác 180°)', 'obtuse (not 180°)'] }[r];
      return [`Cho a = ${tuple(p.a1, p.a2)}, b = ${tuple(p.b1, p.b2)}. Tìm <b>m</b> để góc giữa a và b là ${w[0]}.`, `a = ${tuple(p.a1, p.a2)}, b = ${tuple(p.b1, p.b2)}. Find <b>m</b> so that the angle between them is ${w[1]}.`];
    },
    conds: (p, r) => {
      if (r === 'right') return [['Tích vô hướng bằng 0', 'The dot product is zero', cmp(dot2(p), '=')]];
      return [
        ['Dấu của tích vô hướng', 'The sign of the dot product', cmp(dot2(p), r === 'acute' ? '>' : '<')],
        ['Hai vectơ không cùng phương', 'The vectors are not parallel', cmp(cross2(p), '≠')],
      ];
    },
    want: '(−2; 1/2) ∪ (1/2; +∞)',
  });

  q('g10b10', {
    name: ['Trọng tâm và đường thẳng', 'Centroid and a line'],
    p: { ax: 'm', ay: 0, bx: 2, by: 4, cx: 4, cy: 2, u: 1, v: -1, w: 0 },
    rows: ['A =|( ax ; ay )', 'B =|( bx ; by )', 'C =|( cx ; cy )', '*d:|u x_+ v y_+ w'],
    ops: ['=', '>', '<'],
    text: (p, r) => {
      const line = sum([[p.u, 'x'], [p.v, 'y'], [p.w, '']]);
      return [`Cho A${tuple(p.ax, p.ay)}, B${tuple(p.bx, p.by)}, C${tuple(p.cx, p.cy)}. Tìm <b>m</b> để trọng tâm G của tam giác ABC thỏa mãn ${line} ${r} 0.`, `A${tuple(p.ax, p.ay)}, B${tuple(p.bx, p.by)}, C${tuple(p.cx, p.cy)}. Find <b>m</b> so that the centroid G satisfies ${line} ${r} 0.`];
    },
    conds: (p, r) => [['Thay toạ độ trọng tâm (nhân 3) vào biểu thức', 'Substitute the centroid (times 3)', cmp(add(mul(p.u, add(p.ax, p.bx, p.cx)), mul(p.v, add(p.ay, p.by, p.cy)), mul(3, p.w)), r)]],
    equal: true,
    fit: (v) => [[v.ax, v.ay], [v.bx, v.by], [v.cx, v.cy]],
    draw(d, v) {
      d.line(v.u, v.v, -v.w, C.B, 2, [6, 5]);
      d.poly([[v.ax, v.ay], [v.bx, v.by], [v.cx, v.cy]]);
      const G = [(v.ax + v.bx + v.cx) / 3, (v.ay + v.by + v.cy) / 3];
      d.dot(G);
      d.label(G, 'G'); d.label([v.ax, v.ay], 'A'); d.label([v.bx, v.by], 'B'); d.label([v.cx, v.cy], 'C');
    },
    want: '{0}',
  });

  q('g10b12', {
    name: ['Độ chính xác', 'Accuracy'],
    p: { x: 'm', a: 10, h: 2 },
    rows: ['số đúng|x', '*gần đúng|a', 'h =|h'],
    ops: ['≤', '<', '>'],
    text: (p, r) => [`Số ${show(p.a)} là số gần đúng của một số đúng bằng ${show(p.x)}. Tìm <b>m</b> để sai số tuyệt đối Δ ${WORDS[r][0]} ${show(p.h)}.`, `${show(p.a)} approximates an exact value equal to ${show(p.x)}. Find <b>m</b> so that the absolute error Δ is ${WORDS[r][1]} ${show(p.h)}.`],
    conds: (p, r) => [['Sai số tuyệt đối |số đúng − số gần đúng|', 'Absolute error |exact − approximate|', rootCmp(sq(sub(p.x, p.a)), p.h, r)]],
    fit: (v) => [[v.a - 2 * Math.abs(v.h) - 1, -1.5], [v.a + 2 * Math.abs(v.h) + 1, 1.5]],
    draw(d, v) {
      d.seg([v.a - v.h, 0], [v.a + v.h, 0], C.B, 6);
      d.dot([v.a, 0], C.B, 4); d.label([v.a, 0], 'a', C.B);
      d.dot([v.x, 0], C.inter, 8); d.label([v.x, 0], 'x', C.text, -4, 24);
      d.badge(`Δ = ${num(Math.abs(v.x - v.a))}`);
    },
    want: '[8; 12]',
  });

  // pieces where an order statistic can change: any two values crossing
  const crossings = (vals) => pairs(vals).flatMap(([a, b]) => roots(sub(a, b)));
  const test = (diff, r) => (m) => {
    const v = diff(m);
    const z = Math.abs(v) < 1e-8;
    return r === '=' ? z : r === '>' ? !z && v > 0 : r === '≥' ? z || v > 0 : r === '<' ? !z && v < 0 : z || v < 0;
  };
  const dots = (d, values, hi) => {
    values.forEach((x, i) => d.dot([x, 0], i === hi ? C.inter : C.A, 8));
    if (hi !== undefined) d.label([values[hi], 0], 'x', C.inter, -4, 24);
  };

  const median5 = (v) => [...v].sort((a, b) => a - b)[2];
  q('g10b13', {
    name: ['Trung bình và trung vị', 'Mean and median'],
    p: { a: 2, b: 4, c: 6, d: 8, x: 'm' },
    rows: ['mẫu|a ; b ; c ; d ; x', 'x̄|so_với_trung_vị'],
    ops: ALL_OPS,
    text: (p, r) => {
      const data = [p.a, p.b, p.c, p.d, p.x].map(show).join('; ');
      return [`Cho mẫu số liệu ${data}. Tìm <b>m</b> để số trung bình x̄ ${r} trung vị Me.`, `Data: ${data}. Find <b>m</b> so that the mean x̄ ${r} the median Me.`];
    },
    conds: (p, r) => {
      const vals = [p.a, p.b, p.c, p.d, p.x];
      const total = add(...vals);
      const breaks = [...crossings(vals), ...vals.flatMap((v) => roots(sub(total, mul(5, v))))];
      const diff = (m) => at(total, m) / 5 - median5(vals.map((v) => at(v, m)));
      return [['So số trung bình với số đứng giữa sau khi sắp xếp', 'Compare the mean with the middle value', cond(breaks, test(diff, r), `(${show(total)})/5 ${r} Me`)]];
    },
    fit: (v) => [[Math.min(v.a, v.b, v.c, v.d) - 3, -1.5], [Math.max(v.a, v.b, v.c, v.d) + 3, 2]],
    draw(d, v) {
      const data = [v.a, v.b, v.c, v.d, v.x];
      const mean = data.reduce((s, x) => s + x, 0) / 5;
      dots(d, data, 4);
      d.seg([mean, -1], [mean, 1.4], C.B, 2.5);
      d.seg([median5(data), -1], [median5(data), 1.4], C.yes, 2.5, [6, 5]);
      d.badge(`x̄ = ${num(mean)}`);
      d.note(`Me = ${num(median5(data))}`, C.yes);
    },
    want: '{0; 5; 10}',
  });

  q('g10b14', {
    name: ['Khoảng biến thiên', 'Range'],
    p: { a: 3, b: 5, c: 7, x: 'm', k: 6 },
    rows: ['mẫu|a ; b ; c ; x', 'R|so_với k'],
    ops: ['≤', '<', '=', '≥', '>'],
    text: (p, r) => {
      const data = [p.a, p.b, p.c, p.x].map(show).join('; ');
      return [`Cho mẫu số liệu ${data}. Tìm <b>m</b> để khoảng biến thiên R ${r} ${show(p.k)}.`, `Data: ${data}. Find <b>m</b> so that the range R ${r} ${show(p.k)}.`];
    },
    conds: (p, r) => {
      const vals = [p.a, p.b, p.c, p.x];
      const breaks = [...crossings(vals), ...pairs(vals).flatMap(([a, b]) => [...roots(sub(sub(a, b), p.k)), ...roots(sub(sub(b, a), p.k))])];
      const diff = (m) => {
        const v = vals.map((x) => at(x, m));
        return Math.max(...v) - Math.min(...v) - at(p.k, m);
      };
      return [['Số lớn nhất trừ số nhỏ nhất', 'Largest minus smallest', cond(breaks, test(diff, r), `max − min ${r} ${show(p.k)}`)]];
    },
    fit: (v) => [[Math.min(v.a, v.b, v.c) - 5, -1.5], [Math.max(v.a, v.b, v.c) + 5, 2.5]],
    draw(d, v) {
      const data = [v.a, v.b, v.c, v.x];
      dots(d, data, 3);
      d.seg([Math.min(...data), 1.4], [Math.max(...data), 1.4], C.B, 5);
      d.badge(`R = ${num(Math.max(...data) - Math.min(...data))}`);
    },
    want: '[1; 9]',
  });

  q('g10b15', {
    name: ['Tập xác định của căn', 'Domain of a square root'],
    p: { a: 1, b: '-m', t: 2 },
    rows: ['y = √|a x_+ b', '*trên|?dom t'],
    selects: { dom: [['right', '[α; +∞), α ='], ['left', '(−∞; α], α ='], ['all', 'ℝ']] },
    text: (p, r, s) => {
      const f = sum([[p.a, 'x'], [p.b, '']]);
      const set = s.dom === 'right' ? `[${show(p.t)}; +∞)` : s.dom === 'left' ? `(−∞; ${show(p.t)}]` : 'ℝ';
      return [`Tìm <b>m</b> để hàm số y = √(${f}) xác định trên ${set}.`, `Find <b>m</b> so that y = √(${f}) is defined on ${set}.`];
    },
    conds: (p, r, s) => {
      if (s.dom === 'all') return [['Hệ số của x bằng 0', 'The x coefficient vanishes', cmp(p.a, '=')], ['Hằng số không âm', 'The constant is not negative', cmp(p.b, '≥')]];
      return [
        ['Biểu thức không giảm về phía vô cực của tập', 'It does not fall towards the open end', cmp(p.a, s.dom === 'right' ? '≥' : '≤')],
        ['Biểu thức không âm tại đầu mút α', 'Not negative at the end α', cmp(add(mul(p.a, p.t), p.b), '≥')],
      ];
    },
    fit: (v) => [[v.t - 6, -2], [v.t + 6, 5]],
    draw(d, v) {
      d.fn((x) => (v.a * x + v.b >= 0 ? Math.sqrt(v.a * x + v.b) : NaN), C.A);
      if (v.a) d.dot([-v.b / v.a, 0], C.A);
      const [lo, hi] = v.dom === 'right' ? [v.t, d.g.x1] : v.dom === 'left' ? [d.g.x0, v.t] : [d.g.x0, d.g.x1];
      d.seg([lo, -0.9], [hi, -0.9], C.B, 6);
      d.note(`y = √(ax + b)`);
    },
    want: '(−∞; 2]',
  });

  q('g10b19', {
    name: ['Hệ số góc đường thẳng', 'Slope of a line'],
    p: { x1: 1, y1: 2, x2: 3, y2: 'm', k: 0 },
    rows: ['A =|( x1 ; y1 )', '*B =|( x2 ; y2 )', 'hệ_số_góc|so_với k'],
    ops: ['>', '≥', '<', '≤', '='],
    text: (p, r) => [`Tìm <b>m</b> để đường thẳng đi qua A${tuple(p.x1, p.y1)} và B${tuple(p.x2, p.y2)} có hệ số góc ${r} ${show(p.k)}.`, `Find <b>m</b> so that the line through A${tuple(p.x1, p.y1)} and B${tuple(p.x2, p.y2)} has slope ${r} ${show(p.k)}.`],
    conds: (p, r) => {
      const dx = sub(p.x2, p.x1);
      const dy = sub(p.y2, p.y1);
      return [
        ['Đường thẳng không song song với Oy', 'The line is not vertical', cmp(dx, '≠')],
        ['So hệ số góc Δy/Δx với k (nhân với Δx²)', 'Compare Δy/Δx with k (times Δx²)', cmp(mul(sub(dy, mul(p.k, dx)), dx), r)],
      ];
    },
    equal: true,
    fit: (v) => [[v.x1 - 4, v.y1 - 4], [v.x1 + 4, v.y1 + 4], [v.x2, v.y1]],
    draw(d, v) {
      d.line(-(v.y2 - v.y1), v.x2 - v.x1, (v.x2 - v.x1) * v.y1 - (v.y2 - v.y1) * v.x1, C.A);
      d.dot([v.x1, v.y1], C.A); d.label([v.x1, v.y1], 'A');
      d.dot([v.x2, v.y2]); d.label([v.x2, v.y2], 'B');
      d.badge(v.x2 === v.x1 ? L('đường thẳng đứng', 'vertical line') : `k = ${num((v.y2 - v.y1) / (v.x2 - v.x1))}`);
    },
    want: '(2; +∞)',
  });

  q('g10b20', {
    name: ['Vị trí tương đối hai đường thẳng', 'How two lines sit'],
    p: { a1: 'm', b1: 1, c1: 1, a2: 1, b2: 'm', c2: 'm' },
    rows: ['d₁:|a1 x_+ b1 y_= c1', '*d₂:|a2 x_+ b2 y_= c2'],
    rels: [['cross', '×', 'cắt nhau', 'intersect'], ['par', '∥', 'song song', 'parallel'], ['same', '≡', 'trùng nhau', 'coincide']],
    text: (p, r) => {
      const l1 = `${sum([[p.a1, 'x'], [p.b1, 'y']])} = ${show(p.c1)}`;
      const l2 = `${sum([[p.a2, 'x'], [p.b2, 'y']])} = ${show(p.c2)}`;
      const w = { cross: ['cắt nhau', 'intersect'], par: ['song song', 'are parallel'], same: ['trùng nhau', 'coincide'] }[r];
      return [`Tìm <b>m</b> để hai đường thẳng ${l1} và ${l2} ${w[0]}.`, `Find <b>m</b> so that the lines ${l1} and ${l2} ${w[1]}.`];
    },
    conds: (p, r) => {
      const D = sub(mul(p.a1, p.b2), mul(p.a2, p.b1));
      const Dx = sub(mul(p.c1, p.b2), mul(p.c2, p.b1));
      const Dy = sub(mul(p.a1, p.c2), mul(p.a2, p.c1));
      if (r === 'cross') return [['Định thức hệ số khác 0', 'The determinant is not zero', cmp(D, '≠')]];
      return [
        ['Hai vectơ pháp tuyến cùng phương', 'The normals are parallel', cmp(D, '=')],
        r === 'par' ? ['Hệ số tự do không cùng tỉ lệ', 'The constants break the ratio', or(cmp(Dx, '≠'), cmp(Dy, '≠'))] : ['Hệ số tự do cùng tỉ lệ', 'The constants keep the ratio', and(cmp(Dx, '='), cmp(Dy, '='))],
      ];
    },
    equal: true,
    fit: () => [[-5, -4], [5, 4]],
    draw(d, v) {
      d.line(v.a1, v.b1, v.c1, C.A, 4);
      d.line(v.a2, v.b2, v.c2, C.B, 2);
      const D = v.a1 * v.b2 - v.a2 * v.b1;
      if (Math.abs(D) > 1e-3) d.dot([(v.c1 * v.b2 - v.c2 * v.b1) / D, (v.a1 * v.c2 - v.a2 * v.c1) / D]);
    },
    want: '(−∞; −1) ∪ (−1; 1) ∪ (1; +∞)',
  });

  // ---------- counting and probability: m is a whole number ----------

  const grid = (d, rows, cols, color) => {
    for (let i = 0; i < Math.min(rows, 14); i++) for (let j = 0; j < Math.min(cols, 30); j++) d.dot([j, i], color, 6);
  };
  const small = (v) => Number.isInteger(v) && v >= 1 && v <= 30;

  q('g10b23', {
    name: ['Quy tắc đếm', 'Counting rules'],
    p: { n: 4, k: 1, lo: 12, hi: 32, max: 12 },
    num: ['n', 'k', 'lo', 'hi', 'max'],
    check: { n: small, k: small, max: small },
    rows: ['quần|n', 'giày|k', '*cách_chọn|từ lo đến hi', 'áo|m_≤ max'],
    selects: {},
    rels: [['mul', '×', 'một bộ đủ 3 món', 'one full outfit'], ['add', '+', 'chỉ chọn 1 món', 'pick a single item']],
    text: (p, r) => {
      const w = r === 'mul' ? ['một bộ gồm 1 áo, 1 quần và 1 đôi giày', 'an outfit of 1 shirt, 1 pair of trousers and 1 pair of shoes'] : ['đúng một món đồ', 'exactly one item'];
      return [`Có m áo (1 ≤ m ≤ ${show(p.max)}), ${show(p.n)} quần và ${show(p.k)} đôi giày. Tìm <b>m</b> để số cách chọn ${w[0]} từ ${show(p.lo)} đến ${show(p.hi)}.`, `There are m shirts (1 ≤ m ≤ ${show(p.max)}), ${show(p.n)} ${p.n[0] === 1 ? 'pair' : 'pairs'} of trousers and ${show(p.k)} ${p.k[0] === 1 ? 'pair' : 'pairs'} of shoes. Find <b>m</b> so that the number of ways to choose ${w[1]} is from ${show(p.lo)} to ${show(p.hi)}.`];
    },
    conds: (p, r) => {
      const [n, k, lo, hi, max] = [p.n, p.k, p.lo, p.hi, p.max].map((x) => x[0]);
      const ways = (m) => (r === 'mul' ? m * n * k : m + n + k);
      return [['Số cách nằm trong khoảng cho trước', 'The count is in range', whole(1, max, (m) => ways(m) >= lo && ways(m) <= hi, `${lo} ≤ ${r === 'mul' ? `${n * k}m` : `m + ${n + k}`} ≤ ${hi}`)]];
    },
    bare: true,
    fit: (v) => [[0, 0], [v.max, v.n]],
    draw(d, v, m, r) {
      const a = clamp(Math.round(m), 0, v.max);
      grid(d, v.n, a, C.A);
      const ways = r === 'mul' ? a * v.n * v.k : a + v.n + v.k;
      d.badge(r === 'mul' ? `${a} × ${v.n} × ${v.k} = ${ways}` : `${a} + ${v.n} + ${v.k} = ${ways}`);
    },
    want: '{3; 4; 5; 6; 7; 8}',
  });

  const CHOOSE = { seg: (n) => (n * (n - 1)) / 2, vec: (n) => n * (n - 1), tri: (n) => (n * (n - 1) * (n - 2)) / 6 };
  q('g10b24', {
    name: ['Hoán vị, chỉnh hợp, tổ hợp', 'Permutations and combinations'],
    p: { k: 10, max: 12 },
    num: ['k', 'max'],
    check: { max: small },
    rows: ['đếm|?what', 'số_lượng|?cmp k', 'điểm|m_≤ max'],
    selects: { what: [['seg', 'đoạn thẳng'], ['vec', 'vectơ'], ['tri', 'tam giác']], cmp: [['=', '='], ['≥', '≥'], ['≤', '≤']] },
    text: (p, r, s) => {
      const w = { seg: ['đoạn thẳng nối 2 điểm', 'segments'], vec: ['vectơ khác vectơ-không có đầu, cuối là các điểm đó', 'non-zero vectors between them'], tri: ['tam giác có đỉnh là các điểm đó', 'triangles'] }[s.what];
      return [`Trên đường tròn có m điểm (1 ≤ m ≤ ${show(p.max)}). Tìm <b>m</b> để số ${w[0]} ${WORDS[s.cmp][0]} ${show(p.k)}.`, `There are m points on a circle (1 ≤ m ≤ ${show(p.max)}). Find <b>m</b> so that the number of ${w[1]} is ${WORDS[s.cmp][1]} ${show(p.k)}.`];
    },
    conds: (p, r, s) => {
      const k = p.k[0];
      const f = CHOOSE[s.what];
      const ok = (m) => (s.cmp === '=' ? f(m) === k : s.cmp === '≥' ? f(m) >= k : f(m) <= k);
      const formula = { seg: 'C(m,2)', vec: 'A(m,2)', tri: 'C(m,3)' }[s.what];
      return [['Công thức đếm với m nguyên', 'The counting formula for whole m', whole(1, p.max[0], ok, `${formula} ${s.cmp} ${k}`)]];
    },
    equal: true,
    bare: true,
    fit: () => [[-1.2, -1.1], [1.2, 1.1]],
    draw(d, v, m) {
      const n = clamp(Math.round(m), 0, v.max);
      const pts = ints(0, n - 1).map((i) => [Math.cos((2 * Math.PI * i) / n), Math.sin((2 * Math.PI * i) / n)]);
      d.circ([0, 0], 1, C.validity, 0.04);
      if (n <= 16) pts.forEach((a, i) => pts.slice(i + 1).forEach((b) => d.seg(a, b, C.A, 1.2)));
      pts.forEach((a) => d.dot(a));
      d.badge(`m = ${n}: ${CHOOSE[v.what](n)}`);
    },
    want: '{5}',
  });

  const binom = (n, k) => (k < 0 || k > n ? 0 : ints(1, k).reduce((r, i) => (r * (n - i + 1)) / i, 1));
  q('g10b25', {
    name: ['Hệ số trong nhị thức', 'Binomial coefficient'],
    p: { a: 1, b: 'm', n: 4, j: 2, k: 24 },
    num: ['n', 'j', 'k'],
    check: { n: (v) => Number.isInteger(v) && v >= 1 && v <= 8, j: (v) => Number.isInteger(v) && v >= 0 && v <= 8 },
    rows: ['(a + bx)ⁿ|a =_a', '|b =_b', '|n =_n', '*hệ_số|x^ j so_với k'],
    ops: ALL_OPS,
    text: (p, r) => {
      const inner = sum([[p.a, ''], [p.b, 'x']]);
      const power = `x<sup>${show(p.j)}</sup>`;
      const expr = `(${inner})<sup>${show(p.n)}</sup>`;
      return [`Gọi c là hệ số của ${power} trong khai triển ${expr}. Tìm <b>m</b> để c ${r} ${show(p.k)}.`, `Let c be the coefficient of ${power} in ${expr}. Find <b>m</b> so that c ${r} ${show(p.k)}.`];
    },
    conds: (p, r) => {
      const [n, j] = [p.n[0], p.j[0]];
      const power = (x, e) => ints(1, e).reduce((acc) => mul(acc, x), [1]);
      const coef = j > n ? [0] : mul(binom(n, j), power(p.a, n - j), power(p.b, j));
      return [['Số hạng tổng quát C(n, j)·a^(n−j)·(bx)^j', 'General term C(n, j)·a^(n−j)·(bx)^j', cmp(sub(coef, p.k), r)]];
    },
    fit: (v) => [[-1, -10], [v.n + 1, Math.max(12, Math.abs(v.k) * 1.4)]],
    draw(d, v) {
      ints(0, v.n).forEach((i) => {
        const c = binom(v.n, i) * v.a ** (v.n - i) * v.b ** i;
        d.bar(i - 0.3, i + 0.3, c, i === v.j ? C.inter : C.A, i === v.j ? num(c) : '');
      });
      d.line(0, 1, v.k, C.B, 1.5, [6, 5]);
    },
    want: '{−2; 2}',
  });

  q('g10b26', {
    name: ['Xác suất lấy bi', 'Drawing marbles'],
    p: { red: 'm', blue: 4, pr: '3/5', max: 12 },
    num: ['blue', 'pr', 'max'],
    check: { max: small, blue: (v) => Number.isInteger(v) && v >= 0 && v <= 30 },
    rows: ['bi_đỏ|red', '*bi_xanh|blue', 'P(đỏ)|so_với pr', 'giới_hạn|0_≤_m_≤ max'],
    ops: ['=', '≥', '>', '≤', '<'],
    text: (p, r) => [`Hộp có ${show(p.red)} bi đỏ và ${show(p.blue)} bi xanh (0 ≤ m ≤ ${show(p.max)}). Lấy ngẫu nhiên 1 bi. Tìm <b>m</b> để P(đỏ) ${r} ${show(p.pr)}.`, `A box has ${show(p.red)} red and ${show(p.blue)} blue marbles (0 ≤ m ≤ ${show(p.max)}). One is drawn. Find <b>m</b> so that P(red) ${r} ${show(p.pr)}.`],
    conds: (p, r) => {
      const [blue, pr] = [p.blue[0], p.pr[0]];
      const ok = (m) => {
        const red = at(p.red, m);
        if (red < 0 || !Number.isInteger(Math.round(red * 1e6) / 1e6) || red + blue <= 0) return false;
        const diff = red / (red + blue) - pr;
        const z = Math.abs(diff) < 1e-9;
        return r === '=' ? z : r === '≥' ? z || diff > 0 : r === '>' ? !z && diff > 0 : r === '≤' ? z || diff < 0 : !z && diff < 0;
      };
      return [['Số bi đỏ chia cho tổng số bi', 'Red over total', whole(0, p.max[0], ok, `(${show(p.red)})/(${show(add(p.red, blue))}) ${r} ${show(p.pr)}`)]];
    },
    bare: true,
    fit: () => [[-1, -1.5], [8, 3]],
    draw(d, v, m) {
      const red = clamp(Math.round(v.red), 0, 30);
      ints(0, red + v.blue - 1).forEach((i) => d.dot([i % 8, 2 - Math.floor(i / 8) * 0.7], i < red ? C.no : C.A, 11));
      d.badge(`P = ${red}/${red + v.blue}`);
    },
    want: '{6}',
  });

  const ways = (s, f, how) => ints(1, f).reduce((n, i) => n + ints(1, f).filter((j) => (how === '=' ? i + j === s : how === '≤' ? i + j <= s : i + j >= s)).length, 0);
  q('g10b27', {
    name: ['Tổng hai xúc xắc', 'Sum of two dice'],
    p: { f: 6, k: 6 },
    num: ['f', 'k'],
    check: { f: (v) => Number.isInteger(v) && v >= 2 && v <= 12 },
    rows: ['số_mặt|f', '*tổng|?how m', 'n(A)|?cmp k'],
    selects: { how: [['=', '='], ['≤', '≤'], ['≥', '≥']], cmp: [['=', '='], ['≥', '≥'], ['≤', '≤']] },
    text: (p, r, s) => [`Gieo hai con xúc xắc ${show(p.f)} mặt. Gọi A: “tổng số chấm ${s.how} m”. Tìm <b>m</b> nguyên để n(A) ${s.cmp} ${show(p.k)}.`, `Two ${show(p.f)}-sided dice are rolled. A: “the sum ${s.how} m”. Find whole <b>m</b> so that n(A) ${s.cmp} ${show(p.k)}.`],
    conds: (p, r, s) => {
      const [f, k] = [p.f[0], p.k[0]];
      const ok = (m) => {
        const n = ways(m, f, s.how);
        return s.cmp === '=' ? n === k : s.cmp === '≥' ? n >= k : n <= k;
      };
      return [['Đếm số kết quả thuận lợi', 'Count the favourable outcomes', whole(2, 2 * f, ok, `n(A) ${s.cmp} ${k}`)]];
    },
    bare: true,
    fit: (v) => [[0, 0], [v.f + 1, v.f + 1]],
    draw(d, v, m) {
      const s = Math.round(m);
      for (let i = 1; i <= v.f; i++) {
        for (let j = 1; j <= v.f; j++) {
          const hit = v.how === '=' ? i + j === s : v.how === '≤' ? i + j <= s : i + j >= s;
          d.dot([i, j], hit ? C.inter : C.validity, hit ? 9 : 4);
        }
      }
      d.badge(`n(A) = ${ways(s, v.f, v.how)}`);
    },
    want: '{7}',
  });
})();
