// Grade 12 lesson questions.
(function () {
  'use strict';
  const { V } = window.Space;
  const { question: q, WORDS, add, sub, neg, mul, sq, at, roots, show, paren, sum, tuple, isZero, cond, cmp, and, or, rootCmp, quad, ints, num, space, C, rgba, clamp, L } = window.Q;

  const rad = (deg) => (deg * Math.PI) / 180;
  const snap = (x) => Math.round(x * 1e12) / 1e12;
  const flip = { '=': '=', '>': '<', '≥': '≤', '<': '>', '≤': '≥' };
  const vec = (p, ...keys) => keys.map((k) => p[k]);
  const val = (v, ...keys) => keys.map((k) => v[k]);
  const dot = (u, v) => add(...u.map((x, i) => mul(x, v[i])));
  const notNull = (vs) => or(...vs.map((x) => cmp(x, '≠')));
  const ndot = (u, v) => u.reduce((s, x, i) => s + x * v[i], 0);
  const AROUND = [[-2.2, -2.2, -2.2], [2.2, 2.2, 2.2]];
  // the foot of the origin on (P) keeps the moving plane in the picture
  const planeFit = (v) => V.scale([v.a, v.b, v.c], -v.e / (v.a ** 2 + v.b ** 2 + v.c ** 2));
  const planeText = (p, a, b, c, d) => `${sum([[p[a], 'x'], [p[b], 'y'], [p[c], 'z'], [p[d], '']])} = 0`;
  // compare a numeric function of m with zero
  const sign = (f, r) => (m) => {
    const v = f(m);
    const z = Math.abs(v) < 1e-8;
    return r === '=' ? z : r === '>' ? !z && v > 0 : r === '≥' ? z || v > 0 : r === '<' ? !z && v < 0 : z || v < 0;
  };

  q('g12b3', {
    name: ['Số tiệm cận đứng', 'Vertical asymptotes'],
    p: { a: 1, b: -3, u: -2, w: 'm' },
    rows: ['↑|a x_+ b', '↓|x²_+ u x_+ w'],
    rels: [['2', '2', '2 tiệm cận đứng', 'two'], ['1', '1', '1 tiệm cận đứng', 'one'], ['0', '0', 'không có', 'none']],
    text: (p, r) => {
      const f = `(${sum([[p.a, 'x'], [p.b, '']])})/(${sum([[[1], 'x²'], [p.u, 'x'], [p.w, '']])})`;
      return [`Tìm <b>m</b> để đồ thị hàm số y = ${f} có đúng ${r} tiệm cận đứng.`, `Find <b>m</b> so that y = ${f} has exactly ${r} vertical asymptote(s).`];
    },
    conds: (p, r) => {
      const D = sub(sq(p.u), mul(4, p.w));
      const res = add(sq(p.b), neg(mul(p.a, p.u, p.b)), mul(sq(p.a), p.w));
      const count = (m) => {
        const [a, b, u, w] = [p.a, p.b, p.u, p.w].map((x) => at(x, m));
        if (Math.abs(a) < 1e-9 && Math.abs(b) < 1e-9) return 0;
        const disc = u * u - 4 * w;
        if (Math.abs(disc) < 1e-7) return 1; // a double root survives even if one factor cancels
        if (disc < 0) return 0;
        return [-1, 1].map((k) => (-u + k * Math.sqrt(disc)) / 2).filter((x) => Math.abs(a * x + b) > 1e-6).length;
      };
      return [['Đếm nghiệm của mẫu không bị tử triệt tiêu', 'Count roots of the denominator the numerator does not cancel', cond([D, res, p.a, p.b].flatMap(roots), (m) => count(m) === +r, `Δ = ${show(D)}`)]];
    },
    fit: () => [[-7, -6], [9, 6]],
    draw(d, v) {
      const g = (x) => (v.a * x + v.b) / (x * x + v.u * x + v.w);
      const xs = Problems.roots([v.w, v.u, 1]);
      const cuts = [d.g.x0, ...xs, d.g.x1];
      for (let i = 0; i + 1 < cuts.length; i++) if (cuts[i + 1] - cuts[i] > 0.02) d.fn(g, C.A, cuts[i] + 0.005, cuts[i + 1] - 0.005);
      const real = xs.filter((x, i) => Math.abs(v.a * x + v.b) > 1e-2 && x !== xs[i - 1]);
      for (const x of real) d.line(1, 0, x, C.inter, 1.5, [5, 5]);
      d.badge(`${L('tiệm cận đứng', 'vertical asymptotes')}: ${real.length}`);
    },
    want: '(−∞; −3) ∪ (−3; 1)',
  });

  q('g12b5', {
    name: ['Tối ưu lợi nhuận', 'Maximising profit'],
    p: { a: -1, b: '2m', c: -16, k: 20 },
    rows: ['P(x) =|a x²_+ b x', '|+ c', '*max_P|so_với k'],
    ops: ['≥', '>', '=', '≤', '<'],
    text: (p, r) => {
      const f = sum([[p.a, 'x²'], [p.b, 'x'], [p.c, '']]);
      return [`Lợi nhuận khi sản xuất x sản phẩm (x ≥ 0) là P(x) = ${f}. Tìm <b>m</b> để lợi nhuận lớn nhất ${r} ${show(p.k)}.`, `Profit for x ≥ 0 units is P(x) = ${f}. Find <b>m</b> so that the maximum profit ${r} ${show(p.k)}.`];
    },
    conds: (p, r) => {
      // on x ≥ 0 a maximum exists when the parabola opens downwards, or the line does not rise
      const exists = (m) => {
        const [a, b] = [p.a, p.b].map((x) => at(x, m));
        return a < -1e-12 || (Math.abs(a) <= 1e-12 && b <= 1e-12);
      };
      const best = (m) => {
        const [a, b, c] = [p.a, p.b, p.c].map((x) => at(x, m));
        return a < -1e-12 && b > 0 ? c - (b * b) / (4 * a) : c;
      };
      const breaks = [p.a, p.b, sub(p.c, p.k), sub(mul(4, p.a, sub(p.c, p.k)), sq(p.b))].flatMap(roots);
      return [
        ['Có giá trị lớn nhất: a < 0, hoặc a = 0 và b ≤ 0', 'A maximum exists: a < 0, or a = 0 and b ≤ 0', cond([p.a, p.b].flatMap(roots), exists, `a = ${show(p.a)},  b = ${show(p.b)}`)],
        ['Giá trị lớn nhất tại đỉnh hoặc tại x = 0', 'The maximum is at the vertex or at x = 0', cond(breaks, (m) => exists(m) && sign((x) => best(x) - at(p.k, x), r)(m), `max P ${r} ${show(p.k)}`)],
      ];
    },
    fit: (v) => [[-1, v.c - 4], [Math.max(8, v.a < 0 ? -v.b / v.a : 8), Math.max(v.k, 0) + 10]],
    draw(d, v) {
      const f = (x) => v.a * x * x + v.b * x + v.c;
      d.fn(f, C.A, 0);
      d.line(0, 1, v.k, C.B, 2, [6, 5]);
      const x = v.a < 0 ? Math.max(0, -v.b / (2 * v.a)) : 0;
      d.dot([x, f(x)]);
      const bounded = v.a < 0 || (v.a === 0 && v.b <= 0);
      d.badge(`Pmax = ${bounded ? num(f(x)) : '+∞'}`);
    },
    want: '[6; +∞)',
  });

  q('g12b6', {
    ...space((v) => [val(v, 'x', 'y', 'z'), val(v, 'x', 'y', 'z').map((c) => c * v.s)]),
    name: ['Tích vectơ với một số', 'Scaled vector'],
    p: { x: 1, y: 2, z: 2, s: 'm', k: 6 },
    rows: ['a =|( x ; y ; z )', '*hệ_số|s', '|s·a|_so_với|k'],
    ops: ['=', '≤', '<', '≥', '>'],
    text: (p, r) => {
      const a = tuple(p.x, p.y, p.z);
      return [`Cho a = ${a}. Tìm <b>m</b> để độ dài của ${paren(p.s)}·a ${WORDS[r][0]} ${show(p.k)}.`, `a = ${a}. Find <b>m</b> so that the length of ${paren(p.s)}·a is ${WORDS[r][1]} ${show(p.k)}.`];
    },
    conds: (p, r) => {
      const a = vec(p, 'x', 'y', 'z');
      return [['|s·a| = |s|·|a|', '|s·a| = |s|·|a|', rootCmp(sq(p.s), p.k, r === '=' ? '=' : r, [1], null)]].map(([vi, en]) => [vi, en, rootCmp(mul(sq(p.s), dot(a, a)), p.k, r)]);
    },
    draw(d, v) {
      d.axes3();
      const a = val(v, 'x', 'y', 'z');
      const sa = a.map((x) => x * v.s);
      d.box3([0, 0, 0], sa, C.A);
      d.arrow3([0, 0, 0], sa, C.A, 's·a');
      d.arrow3([0, 0, 0], a, C.B, 'a', 4.5);
      d.badge(`|s·a| = ${num(Math.hypot(...sa))}`);
    },
    want: '{−2; 2}',
  });

  q('g12b7', {
    ...space((v) => [val(v, 'ax', 'ay', 'az'), val(v, 'bx', 'by', 'bz')]),
    name: ['Khoảng cách hai điểm', 'Distance between points'],
    p: { ax: 'm-1', ay: 2, az: '3-m', bx: 0, by: 0, bz: 0, k: 12 },
    rows: ['M =|( ax ; ay ; az )', '*N =|( bx ; by ; bz )', 'MN²|so_với k'],
    ops: ['≤', '<', '=', '≥', '>'],
    text: (p, r) => {
      const [M, N] = [tuple(p.ax, p.ay, p.az), tuple(p.bx, p.by, p.bz)];
      return [`Cho M${M}, N${N}. Tìm <b>m</b> để MN² ${r} ${show(p.k)}.`, `M${M}, N${N}. Find <b>m</b> so that MN² ${r} ${show(p.k)}.`];
    },
    conds: (p, r) => {
      const diff = ['x', 'y', 'z'].map((n) => sub(p['a' + n], p['b' + n]));
      return [['MN² là tổng bình phương hiệu toạ độ', 'MN² is the sum of squared differences', cmp(sub(dot(diff, diff), p.k), r)]];
    },
    draw(d, v) {
      d.axes3();
      const [M, N] = [val(v, 'ax', 'ay', 'az'), val(v, 'bx', 'by', 'bz')];
      // MN is the diagonal of a box whose sides are the coordinate differences
      d.box3(M, N);
      d.seg3(M, N, C.A, 3);
      d.dot3(M); d.label3(M, 'M'); d.dot3(N, C.B); d.label3(N, 'N');
      d.badge(`MN² = ${num(ndot(M.map((x, i) => x - N[i]), M.map((x, i) => x - N[i])))}`);
    },
    want: '[2 − √3; 2 + √3]',
  });

  q('g12b8', {
    ...space((v) => [val(v, 'ax', 'ay', 'az'), val(v, 'bx', 'by', 'bz')]),
    look: (v) => V.cross(val(v, 'ax', 'ay', 'az'), val(v, 'bx', 'by', 'bz')),
    cam: [-20, 24],
    name: ['Tích vô hướng trong không gian', 'Dot product in space'],
    p: { ax: 'm', ay: 1, az: 2, bx: 1, by: 'm', bz: -1, k: 4 },
    rows: ['a =|( ax ; ay ; az )', '*b =|( bx ; by ; bz )', 'a·b|so_với k'],
    ops: ['=', '>', '≥', '<', '≤'],
    text: (p, r) => {
      const [a, b] = [tuple(p.ax, p.ay, p.az), tuple(p.bx, p.by, p.bz)];
      return [`Cho a = ${a}, b = ${b}. Tìm <b>m</b> để a·b ${r} ${show(p.k)}.`, `a = ${a}, b = ${b}. Find <b>m</b> so that a·b ${r} ${show(p.k)}.`];
    },
    conds: (p, r) => [['a·b là tổng tích các toạ độ', 'a·b is the sum of coordinate products', cmp(sub(dot(vec(p, 'ax', 'ay', 'az'), vec(p, 'bx', 'by', 'bz')), p.k), r)]],
    draw(d, v) {
      d.axes3();
      const [a, b] = [val(v, 'ax', 'ay', 'az'), val(v, 'bx', 'by', 'bz')];
      d.drop3(a, C.A);
      d.drop3(b, C.B);
      d.arrow3([0, 0, 0], a, C.A, 'a');
      d.arrow3([0, 0, 0], b, C.B, 'b');
      d.angle3([0, 0, 0], a, b);
      d.badge(`a·b = ${num(ndot(a, b))}`);
    },
    want: '{3}',
  });

  q('g12b9', {
    name: ['Khoảng biến thiên ghép nhóm', 'Range of grouped data'],
    p: { x0: 10, x1: 20, x2: 30, end: 'm', k: 35 },
    num: ['x0', 'x1', 'x2'],
    rows: ['mốc|x0 ; x1', '|x2', '*đầu_mút_cuối|end', 'R|so_với k'],
    ops: ['≤', '<', '=', '≥', '>'],
    text: (p, r) => {
      const [a, b, c] = [p.x0, p.x1, p.x2].map(show);
      return [`Mẫu ghép nhóm: [${a}; ${b}), [${b}; ${c}), [${c}; ${show(p.end)}). Tìm <b>m</b> để khoảng biến thiên R ${r} ${show(p.k)}.`, `Groups: [${a}; ${b}), [${b}; ${c}), [${c}; ${show(p.end)}). Find <b>m</b> so that the range R ${r} ${show(p.k)}.`];
    },
    conds: (p, r) => [
      ['Các nhóm hợp lệ', 'The groups are valid', and(cmp(sub(p.x1, p.x0), '>'), cmp(sub(p.x2, p.x1), '>'), cmp(sub(p.end, p.x2), '>'))],
      ['R = đầu mút cuối − đầu mút đầu', 'R = last end − first end', cmp(sub(sub(p.end, p.x0), p.k), r)],
    ],
    fit: (v) => [[v.x0 - 5, 0], [v.x0 + Math.abs(v.k) * 1.4, 10]],
    draw(d, v) {
      d.bar(v.x0, v.x1, 4, C.A, '4'); d.bar(v.x1, v.x2, 7, C.A, '7');
      if (v.end > v.x2) d.bar(v.x2, v.end, 5, C.B, '5');
      d.seg([v.x0, 8.5], [Math.max(v.x2, v.end), 8.5], C.inter, 4);
      d.badge(`R = ${num(Math.max(v.x2, v.end) - v.x0)}`);
    },
    want: '(30; 45]',
  });

  q('g12b10', {
    name: ['Phương sai', 'Variance'],
    p: { a: 2, b: 4, x: 'm', k: '8/3' },
    rows: ['mẫu|a ; b ; x', 's²|so_với k'],
    ops: ['≤', '<', '=', '≥', '>'],
    text: (p, r) => {
      const data = [p.a, p.b, p.x].map(show).join('; ');
      return [`Cho mẫu số liệu ${data}. Tìm <b>m</b> để phương sai s² ${r} ${show(p.k)}.`, `Data: ${data}. Find <b>m</b> so that the variance s² ${r} ${show(p.k)}.`];
    },
    conds: (p, r) => {
      const vals = vec(p, 'a', 'b', 'x');
      const top = sub(mul(3, add(...vals.map(sq))), sq(add(...vals)));
      return [['9s² = 3·(tổng bình phương) − (tổng)²', '9s² = 3·(sum of squares) − (sum)²', cmp(sub(top, mul(9, p.k)), r)]];
    },
    fit: (v) => [[Math.min(v.a, v.b) - 6, -1.5], [Math.max(v.a, v.b) + 6, 2]],
    draw(d, v) {
      const data = [v.a, v.b, v.x];
      const mu = data.reduce((s, x) => s + x, 0) / 3;
      const s2 = data.reduce((s, x) => s + (x - mu) ** 2, 0) / 3;
      const sd = Math.sqrt(s2);
      d.poly([[mu - sd, -0.5], [mu + sd, -0.5], [mu + sd, 0.5], [mu - sd, 0.5]], C.B, 0.2);
      d.dot([v.a, 0], C.A, 8); d.dot([v.b, 0], C.A, 8);
      d.dot([v.x, 0], C.inter, 8); d.label([v.x, 0], 'x', C.inter, -4, 26);
      d.seg([mu, -1], [mu, 1.4], C.B);
      d.badge(`s² = ${num(s2)}`);
    },
    want: '[0; 6]',
  });

  q('g12b11', {
    name: ['Dấu của nguyên hàm', 'Sign of an antiderivative'],
    p: { a: 2, b: 'm', c: 1 },
    rows: ['f(x) =|a x_+ b', '*F(0) =|c'],
    ops: ['>', '≥', '<', '≤'],
    text: (p, r) => {
      const f = sum([[p.a, 'x'], [p.b, '']]);
      return [`F là nguyên hàm của f(x) = ${f} với F(0) = ${show(p.c)}. Tìm <b>m</b> để F(x) ${r} 0 với mọi x.`, `F is an antiderivative of f(x) = ${f} with F(0) = ${show(p.c)}. Find <b>m</b> so that F(x) ${r} 0 for all x.`];
    },
    conds: (p, r) => [['F(x) = (a/2)x² + bx + c', 'F(x) = (a/2)x² + bx + c', quad(mul(0.5, p.a), p.b, p.c, r, true)]],
    fit: (v) => [[-5, -5], [5, 8], [v.a ? -v.b / v.a : 0, v.a ? v.c - (v.b * v.b) / (2 * v.a) : v.c]],
    draw(d, v) {
      const F = (x) => (v.a / 2) * x * x + v.b * x + v.c;
      d.fn(F, (x) => (F(x) > 0 ? C.yes : C.no));
      d.line(-v.a, 1, v.b, C.B, 1.5, [6, 5]);
      d.note('F (—)   f (- - -)', C.B);
    },
    want: '(−2; 2)',
  });

  // area between two curves, drawn as thin strips
  const strips = (d, lo, hi, top, bottom, color) => {
    if (!Number.isFinite(lo) || !Number.isFinite(hi)) return;
    const n = 40;
    for (let i = 0; i < n; i++) {
      const a = lo + ((hi - lo) * i) / n;
      const b = lo + ((hi - lo) * (i + 1)) / n;
      d.poly([[a, bottom(a)], [b, bottom(b)], [b, top(b)], [a, top(a)]], color(a), 0.25);
    }
  };

  q('g12b12', {
    name: ['Giá trị của tích phân', 'Value of an integral'],
    p: { lo: 0, hi: 'm', a: 2, b: -2, k: 3 },
    rows: ['cận|từ lo đến hi', 'f(x) =|a x_+ b', '*∫|so_với k'],
    ops: ['=', '>', '≥', '<', '≤'],
    text: (p, r) => {
      const f = sum([[p.a, 'x'], [p.b, '']]);
      return [`Tìm <b>m</b> để ∫ từ ${show(p.lo)} đến ${show(p.hi)} của (${f})dx ${r} ${show(p.k)}.`, `Find <b>m</b> so that the integral of (${f}) from ${show(p.lo)} to ${show(p.hi)} ${r} ${show(p.k)}.`];
    },
    conds: (p, r) => {
      const value = add(mul(0.5, p.a, sub(sq(p.hi), sq(p.lo))), mul(p.b, sub(p.hi, p.lo)));
      return [['Tính tích phân bằng nguyên hàm', 'Evaluate with the antiderivative', cmp(sub(value, p.k), r)]];
    },
    fit: () => [[-3, -8], [5, 8]],
    draw(d, v) {
      const f = (x) => v.a * x + v.b;
      strips(d, Math.min(v.lo, v.hi), Math.max(v.lo, v.hi), f, () => 0, (x) => (f(x) > 0 ? C.yes : C.no));
      d.fn(f, C.A);
      d.dot([v.hi, f(v.hi)]);
      d.badge(`∫ = ${num((v.a / 2) * (v.hi * v.hi - v.lo * v.lo) + v.b * (v.hi - v.lo))}`);
    },
    want: '{−1; 3}',
  });

  q('g12b13', {
    name: ['Diện tích hình phẳng', 'Area between curves'],
    p: { a: 1, b: 'm', c: 0, k: 36 },
    rows: ['y =|a x²', '*y =|b x_+ c', 'S|so_với k'],
    ops: ['=', '≤', '<', '≥', '>'],
    text: (p, r) => {
      const f = sum([[p.a, 'x²']]);
      const g = sum([[p.b, 'x'], [p.c, '']]);
      return [`Gọi S là diện tích hình phẳng giới hạn bởi y = ${f} và y = ${g}. Tìm <b>m</b> để S ${r} ${show(p.k)}.`, `Let S be the area between y = ${f} and y = ${g}. Find <b>m</b> so that S ${r} ${show(p.k)}.`];
    },
    conds: (p, r) => {
      const D = add(sq(p.b), mul(4, p.a, p.c));
      const target = mul(6, sq(p.a), p.k);
      const diff = sub(mul(D, D, D), sq(target));
      const area = (m) => Math.max(0, at(D, m)) ** 1.5 / (6 * at(p.a, m) ** 2);
      const breaks = [D, diff, p.a, p.k].flatMap(roots);
      return [
        ['Hai đường tạo được hình phẳng', 'The curves enclose a region', and(cmp(p.a, '≠'), cmp(D, '≥'))],
        ['S = Δ√Δ / (6a²) với Δ = b² + 4ac', 'S = Δ√Δ / (6a²) with Δ = b² + 4ac', cond(breaks, sign((m) => area(m) - at(p.k, m), r), `(${show(D)})^(3/2) ${r} ${show(target)}`)],
      ];
    },
    fit: (v) => {
      const x = Math.min(12, Math.abs(v.b / v.a) + 2);
      return [[-x, -5], [x, Math.min(60, v.a * (x - 2) ** 2 + 6)]];
    },
    draw(d, v) {
      const f = (x) => v.a * x * x;
      const g = (x) => v.b * x + v.c;
      const xs = Problems.roots([-v.c, -v.b, v.a]);
      if (xs.length === 2) strips(d, xs[0], xs[1], g, f, () => C.inter);
      d.fn(f, C.A);
      d.line(-v.b, 1, v.c, C.B);
      d.badge(`S = ${num(Math.max(0, v.b * v.b + 4 * v.a * v.c) ** 1.5 / (6 * v.a * v.a))}`);
    },
    want: '{−6; 6}',
  });

  q('g12b14', {
    ...space((v) => [val(v, 'px', 'py', 'pz'), planeFit(v)], AROUND),
    look: (v) => V.cross(val(v, 'a', 'b', 'c'), [0.6, -1, 0.3]),
    name: ['Khoảng cách từ điểm đến mặt phẳng', 'Point to plane distance'],
    p: { px: 0, py: 0, pz: 0, a: 1, b: 2, c: 2, e: '-m', k: 2 },
    rows: ['M =|( px ; py ; pz )', '*(P):|a x_+ b y_+', '*|c z_+ e =_0', 'd(M,P)|so_với k'],
    ops: ['<', '≤', '=', '>', '≥'],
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
    want: '(−6; 6)',
  });

  const meet = (v) => {
    const [n, P, u] = [val(v, 'a', 'b', 'c'), val(v, 'px', 'py', 'pz'), val(v, 'ux', 'uy', 'uz')];
    return V.add(P, V.scale(u, -(ndot(n, P) + v.e) / ndot(n, u)));
  };
  q('g12b15', {
    ...space((v) => [val(v, 'px', 'py', 'pz'), planeFit(v), meet(v)], AROUND),
    look: (v) => V.cross(val(v, 'a', 'b', 'c'), val(v, 'ux', 'uy', 'uz')),
    name: ['Giao của đường thẳng và mặt phẳng', 'Line meets plane'],
    p: { px: 1, py: 0, pz: 3, ux: 1, uy: 2, uz: -1, a: 0, b: 0, c: 1, e: '-m', k: 0 },
    rows: ['d qua|( px ; py ; pz )', 'u =|( ux ; uy ; uz )', '*(P):|a x_+ b y_+', '*|c z_+ e =_0', 'giao_điểm|?axis ?cmp k'],
    selects: { axis: [['x', 'x'], ['y', 'y'], ['z', 'z']], cmp: [['>', '>'], ['≥', '≥'], ['<', '<'], ['≤', '≤'], ['=', '=']] },
    text: (p, r, s) => {
      const line = ['x', 'y', 'z'].map((n) => `${n} = ${sum([[p['p' + n], ''], [p['u' + n], 't']])}`).join(', ');
      const w = { x: ['hoành độ', 'x'], y: ['tung độ', 'y'], z: ['cao độ', 'z'] }[s.axis];
      return [`d: ${line}. Tìm <b>m</b> để d cắt (P): ${planeText(p, 'a', 'b', 'c', 'e')} tại điểm có ${w[0]} ${s.cmp} ${show(p.k)}.`, `d: ${line}. Find <b>m</b> so that d meets (P): ${planeText(p, 'a', 'b', 'c', 'e')} where ${w[1]} ${s.cmp} ${show(p.k)}.`];
    },
    conds: (p, r, s) => {
      const n = vec(p, 'a', 'b', 'c');
      const den = dot(n, vec(p, 'ux', 'uy', 'uz'));
      const top = add(dot(n, vec(p, 'px', 'py', 'pz')), p.e);
      // coordinate − k, written over the common denominator n·u
      const value = sub(mul(sub(p['p' + s.axis], p.k), den), mul(top, p['u' + s.axis]));
      return [['d cắt (P) tại đúng một điểm', 'd meets (P) at exactly one point', cmp(den, '≠')], ['Thay t vào toạ độ (nhân với (n·u)²)', 'Put t into the coordinate (times (n·u)²)', cmp(mul(value, den), s.cmp)]];
    },
    draw(d, v) {
      d.axes3();
      const n = val(v, 'a', 'b', 'c');
      const P = val(v, 'px', 'py', 'pz');
      const u = val(v, 'ux', 'uy', 'uz');
      const I = meet(v);
      d.plane3([...n, v.e], C.B, '(P)', '', I);
      d.line3(P, u, C.A, 'd', { reach: I });
      d.dot3(P, C.A, 5); d.label3(P, 'M');
      d.dot3(I); d.label3(I, 'I', C.inter); d.drop3(I);
      d.badge(I.every(Number.isFinite) ? `I(${I.map(num).join('; ')})` : L('không cắt', 'no single point'));
    },
    want: '(−∞; 4)',
  });

  q('g12b16', {
    ...space((v) => [val(v, 'ux', 'uy', 'uz'), val(v, 'vx', 'vy', 'vz')]),
    look: (v) => V.cross(val(v, 'ux', 'uy', 'uz'), val(v, 'vx', 'vy', 'vz')),
    cam: [-50, 24],
    name: ['Góc giữa hai đường thẳng', 'Angle between lines'],
    p: { ux: 1, uy: 1, uz: 0, vx: 1, vy: 0, vz: 'm', theta: 60 },
    num: ['theta'],
    check: { theta: (v) => v >= 0 && v <= 90 },
    rows: ['u =|( ux ; uy ; uz )', '*v =|( vx ; vy ; vz )', 'góc|so_với theta °'],
    ops: ['=', '>', '≥', '<', '≤'],
    text: (p, r) => {
      const [u, v] = [tuple(p.ux, p.uy, p.uz), tuple(p.vx, p.vy, p.vz)];
      return [`Hai đường thẳng có chỉ phương u = ${u}, v = ${v}. Gọi φ là góc giữa chúng. Tìm <b>m</b> để φ ${r} ${show(p.theta)}°.`, `Two lines have directions u = ${u}, v = ${v}. Let φ be the angle between them. Find <b>m</b> so that φ ${r} ${show(p.theta)}°.`];
    },
    conds: (p, r) => {
      const u = vec(p, 'ux', 'uy', 'uz');
      const v = vec(p, 'vx', 'vy', 'vz');
      const c2 = snap(Math.cos(rad(p.theta[0])) ** 2);
      return [['u và v khác vectơ-không', 'u and v are not zero', and(notNull(u), notNull(v))], ['Góc càng lớn thì cos² càng nhỏ', 'A bigger angle means a smaller cos²', cmp(sub(sq(dot(u, v)), mul(c2, dot(u, u), dot(v, v))), flip[r])]];
    },
    draw(d, v) {
      d.axes3();
      const [u, w] = [val(v, 'ux', 'uy', 'uz'), val(v, 'vx', 'vy', 'vz')];
      d.line3([0, 0, 0], u, C.B, '', { faint: true });
      d.line3([0, 0, 0], w, C.A, '', { faint: true });
      d.arrow3([0, 0, 0], u, C.B, 'u', 3.5);
      d.arrow3([0, 0, 0], w, C.A, 'v', 3.5);
      d.angle3([0, 0, 0], u, ndot(u, w) < 0 ? V.scale(w, -1) : w, C.yes, 0.26);
      const n = Math.hypot(...u) * Math.hypot(...w);
      d.badge(`${L('góc', 'angle')} = ${num((Math.acos(clamp(Math.abs(ndot(u, w)) / n, 0, 1)) * 180) / Math.PI)}°`);
    },
    want: '{−1; 1}',
  });

  q('g12b17', {
    name: ['Phương trình mặt cầu', 'Equation of a sphere'],
    p: { a: -2, b: -4, c: 0, e: 'm', k: 3 },
    rows: ['x²+y²+z²|+ a x', '|+ b y_+', '|c z_+ e =_0', '*bán_kính|so_với k'],
    ops: ['>', '=', '≤', '<', '≥'],
    text: (p, r) => {
      const eq = `${sum([[[1], 'x²'], [[1], 'y²'], [[1], 'z²'], [p.a, 'x'], [p.b, 'y'], [p.c, 'z'], [p.e, '']])} = 0`;
      return [`Tìm <b>m</b> để ${eq} là phương trình mặt cầu có bán kính R ${r} ${show(p.k)}.`, `Find <b>m</b> so that ${eq} is a sphere with radius R ${r} ${show(p.k)}.`];
    },
    conds: (p, r) => {
      const R2 = sub(mul(0.25, add(sq(p.a), sq(p.b), sq(p.c))), p.e);
      return [['Là mặt cầu khi R² > 0', 'It is a sphere when R² > 0', cmp(R2, '>')], ['So bán kính với k', 'Compare the radius with k', rootCmp(R2, p.k, r)]];
    },
    space: true,
    zoom: 1.25,
    // room for a radius a little above k
    fit: (v) => {
      const c = [-v.a / 2, -v.b / 2, -v.c / 2];
      const r = Math.min(Math.sqrt(Math.max(0, ndot(c, c) - v.e)), 12);
      return [-1, 1].flatMap((k) => [0, 1, 2].map((i) => c.map((x, j) => (i === j ? x + k * r : x)))).concat([[0, 0, 0]]);
    },
    draw(d, v) {
      const I = [-v.a / 2, -v.b / 2, -v.c / 2];
      const r2 = ndot(I, I) - v.e;
      d.axes3();
      if (r2 > 0) {
        const r = Math.sqrt(r2);
        const A = V.add(I, [0, r, 0]);
        d.sphere3(I, r);
        d.seg3(I, A, C.inter, 2.5);
        d.dot3(A, C.inter, 4);
        d.label3(V.mix(I, A, 0.5), 'R', C.inter);
      }
      d.dot3(I); d.label3(I, 'I');
      d.badge(`R² = ${num(r2)}`, r2 > 0);
    },
    want: '(−∞; −4)',
  });

  const rect = (d, a, b, c, e, color, fill) => d.poly([[a, c], [b, c], [b, e], [a, e]], color, fill);
  const unitOk = (x) => and(cmp(x, '≥'), cmp(sub(x, 1), '≤'));

  q('g12b18', {
    name: ['Xác suất có điều kiện', 'Conditional probability'],
    p: { i: '0.2', b: 'm', k: '0.5' },
    rows: ['P(AB) =|i', '*P(B) =|b', 'P(A|B)|so_với k'],
    ops: ['≤', '<', '=', '≥', '>'],
    text: (p, r) => [`P(AB) = ${show(p.i)}, P(B) = ${show(p.b)}. Tìm <b>m</b> để P(A | B) ${r} ${show(p.k)}.`, `P(AB) = ${show(p.i)}, P(B) = ${show(p.b)}. Find <b>m</b> so that P(A | B) ${r} ${show(p.k)}.`],
    conds: (p, r) => [
      ['0 ≤ P(AB) ≤ P(B) ≤ 1 và P(B) > 0', '0 ≤ P(AB) ≤ P(B) ≤ 1 and P(B) > 0', and(cmp(p.i, '≥'), cmp(sub(p.b, p.i), '≥'), cmp(sub(p.b, 1), '≤'), cmp(p.b, '>'))],
      ['P(A | B) = P(AB)/P(B), nhân hai vế với P(B)', 'P(A | B) = P(AB)/P(B), times P(B)', cmp(sub(p.i, mul(p.k, p.b)), r)],
    ],
    equal: true,
    bare: true,
    fit: () => [[-0.1, -0.1], [1.1, 0.7]],
    draw(d, v) {
      rect(d, 0, 1, 0, 0.6, C.validity, 0.05);
      const b = clamp(v.b, 0, 1);
      rect(d, 0, b, 0, 0.6, C.B, 0.2);
      rect(d, 0, clamp(v.i, 0, b), 0, 0.6, C.inter, 0.55);
      d.badge(b > 0 ? `P(A|B) = ${num(v.i / b)}` : 'P(B) = 0');
    },
    want: '[2/5; 1]',
  });

  q('g12b19', {
    name: ['Công thức Bayes', "Bayes' formula"],
    p: { pr: 'm', s: '0.9', e: '0.1', k: '0.5' },
    rows: ['tỉ_lệ_bệnh|pr', 'dương_tính_đúng|s', 'dương_tính_giả|e', '*P(bệnh|+)|so_với k'],
    ops: ['≥', '>', '=', '≤', '<'],
    text: (p, r) => [`Tỉ lệ mắc bệnh là ${show(p.pr)}. Xét nghiệm dương tính đúng ${show(p.s)}, dương tính giả ${show(p.e)}. Tìm <b>m</b> để người dương tính thực sự mắc bệnh với xác suất ${r} ${show(p.k)}.`, `The disease rate is ${show(p.pr)}. True-positive rate ${show(p.s)}, false-positive rate ${show(p.e)}. Find <b>m</b> so that a positive result means disease with probability ${r} ${show(p.k)}.`],
    conds: (p, r) => {
      const sick = mul(p.s, p.pr);
      const positive = add(sick, mul(p.e, sub(1, p.pr)));
      return [
        ['Các tỉ lệ hợp lệ, P(+) > 0', 'Valid rates with P(+) > 0', and(unitOk(p.pr), unitOk(p.s), unitOk(p.e), cmp(positive, '>'))],
        ['Công thức Bayes, nhân hai vế với P(+)', "Bayes' formula, times P(+)", cmp(sub(sick, mul(p.k, positive)), r)],
      ];
    },
    equal: true,
    bare: true,
    fit: () => [[-0.15, -0.1], [1.15, 1.1]],
    draw(d, v) {
      const b = clamp(v.pr, 0, 1);
      rect(d, 0, b, 0, 1, C.no, 0.08); rect(d, b, 1, 0, 1, C.A, 0.08);
      rect(d, 0, b, 0, clamp(v.s, 0, 1), C.no, 0.5); rect(d, b, 1, 0, clamp(v.e, 0, 1), C.A, 0.5);
      const pos = v.s * b + v.e * (1 - b);
      d.badge(`P = ${num(pos ? (v.s * b) / pos : 0)}`);
      d.note(L('đỏ: bệnh và dương tính, xanh: khỏe nhưng dương tính', 'red: sick positives, blue: healthy positives'));
    },
    want: '[1/10; 1]',
  });
})();
