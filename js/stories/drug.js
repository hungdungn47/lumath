// Drug level in the blood after an injection: the maximum of a function.
(function (root) {
  'use strict';

  const right = (vi, en, why) => ({ text: [vi, en], ok: true, why });
  const wrong = (vi, en, why) => ({ text: [vi, en], why });

  const f = (t) => (5 * t) / (t * t + 4);
  const slope = (t) => (20 - 5 * t * t) / (t * t + 4) ** 2;
  const [BEST, END] = [2, 10];

  // drifting particles; how many are visible follows the concentration
  const DOTS = Array.from({ length: 90 }, (_, i) => ({ x: (i * 0.618) % 1, y: (i * 0.755) % 1, v: 0.03 + ((i * 7) % 11) * 0.005, p: i % 7 }));

  (root.Stories = root.Stories || []).push({
    id: 'drug',
    name: ['Thuốc trong máu', 'Medicine in the blood'],
    level: 1,
    frame: 'optimum',
    lessons: ['g12b2', 'g12b5'],
    skills: ['optimum', 'monotonic'],
    type: 'minmax',
    stages: ['filter', 'build', 'kind', 'play', 'solve'],

    text: [
      { id: 'weight', text: ['Bệnh nhân An nặng 62 kg', 'A patient, An, weighs 62 kg'], why: ['Cân nặng không có mặt trong công thức nào của đề.', 'The weight appears in no formula here.'] },
      [' được ', ' and is '],
      { id: 'dose', text: ['tiêm 500 mg kháng sinh', 'injected with 500 mg of an antibiotic'], why: ['Liều tiêm đã nằm sẵn trong công thức C(t), không cần dùng riêng.', 'The dose is already built into C(t); you never use it separately.'] },
      [' ', ' '],
      { id: 'clock', text: ['lúc 8 giờ sáng', 'at 8 a.m.'], why: ['Đề hỏi “sau bao lâu”, không hỏi lúc mấy giờ.', 'The question asks “how long after”, not at what time of day.'] },
      ['. Theo các nhà dược lý, ', ' According to pharmacologists, '],
      { id: 'flow', text: ['thuốc khuếch tán từ mô vào máu rồi được thận đào thải dần', 'the drug spreads from the tissue into the blood and is then slowly removed by the kidneys'], why: ['Đây là lời giải thích y học. Nó cho biết nồng độ tăng rồi giảm, nhưng công thức đã nói điều đó.', 'This is medical background. It hints that the level rises and then falls, but the formula already says so.'] },
      ['. Người ta đo được rằng ', '. Measurements show that '],
      { id: 'var', need: true, text: ['sau t giờ kể từ khi tiêm', 't hours after the injection'], hint: ['Chữ t trong đề là gì?', 'What does the letter t stand for?'], math: ['Biến: t ≥ 0 (giờ)', 'Variable: t ≥ 0 (hours)'], options: [
          wrong('t là hằng số chưa biết', 't is an unknown constant', ['Thời gian trôi đi nên t thay đổi. Nó là biến, không phải hằng số.', 'Time passes, so t changes. It is a variable, not a constant.']),
          right('t là biến, t ≥ 0', 't is the variable, t ≥ 0', ['Thời gian tính từ lúc tiêm nên không âm.', 'Time counted from the injection cannot be negative.']),
          wrong('t là biến, t là số thực bất kỳ', 't is the variable, any real number', ['Trước khi tiêm thì chưa có thuốc, nên t không thể âm.', 'Before the injection there is no drug, so t cannot be negative.']),
      ] },
      [', nồng độ thuốc trong máu ', ', the drug level in the blood '],
      { id: 'fn', need: true, text: ['là C(t) = 5t/(t² + 4) (mg/L)', 'is C(t) = 5t/(t² + 4) (mg/L)'], hint: ['Có một công thức, chắc chắn sẽ dùng đến.', 'There is a formula, and you will surely use it.'], math: ['Hàm số: C(t) = 5t/(t² + 4)', 'Function: C(t) = 5t/(t² + 4)'], options: [
          right('Một hàm số cần khảo sát', 'A function to study', ['Mỗi thời điểm t cho một nồng độ C(t), đúng nghĩa một hàm số.', 'Each time t gives one level C(t): exactly what a function is.']),
          wrong('Một phương trình cần giải', 'An equation to solve', ['Đề không cho C(t) bằng một số cụ thể nào, nên chưa có gì để giải.', 'C(t) is not set equal to any number, so there is nothing to solve yet.']),
          wrong('Tốc độ thay đổi của nồng độ', 'The rate at which the level changes', ['C(t) là chính nồng độ. Tốc độ thay đổi của nó là C′(t).', 'C(t) is the level itself. Its rate of change is C′(t).']),
      ] },
      ['. ', '. '],
      { id: 'level', text: ['Thuốc có tác dụng khi nồng độ không dưới 1 mg/L', 'The drug works while its level is at least 1 mg/L'], why: ['Bẫy hay gặp: dữ kiện này đúng, nhưng câu hỏi không nhắc đến “có tác dụng”.', 'A common trap: this is real information, but the question never mentions the drug “working”.'] },
      ['. Hỏi ', '. '],
      { id: 'ask', need: true, goal: true, text: ['sau bao lâu kể từ khi tiêm thì nồng độ thuốc trong máu cao nhất', 'How long after the injection is the drug level in the blood highest'], hint: ['Đề bắt tìm gì? Câu hỏi thường nằm ở cuối.', 'What must you find? The question is usually at the end.'], math: ['Tìm: t để C(t) lớn nhất', 'Find: t where C(t) is largest'], options: [
          wrong('Tính C(t) khi t lớn nhất', 'Compute C(t) at the largest t', ['“Cao nhất” nói về nồng độ, không nói về thời gian.', '“Highest” describes the level, not the time.']),
          wrong('Tìm giá trị lớn nhất của C(t)', 'Find the largest value of C(t)', ['Gần đúng rồi. Nhưng “sau bao lâu” hỏi thời điểm t, không hỏi nồng độ.', 'Close. But “how long after” asks for the time t, not the level.']),
          right('Tìm t để C(t) lớn nhất', 'Find t where C(t) is largest', ['“Sau bao lâu” là t, “cao nhất” là C(t) lớn nhất.', '“How long” is t, and “highest” means C(t) is largest.']),
      ] },
      ['?', '?'],
    ],
    bare: ['Cho C(t) = 5t/(t² + 4) với t ≥ 0. Tìm t để C(t) lớn nhất.', 'Let C(t) = 5t/(t² + 4) for t ≥ 0. Find t where C(t) is largest.'],
    kind: [
      wrong('Giải phương trình C(t) = 0', 'Solve the equation C(t) = 0', ['C(t) = 0 là lúc trong máu không có thuốc, ngược hẳn với “cao nhất”.', 'C(t) = 0 is when there is no drug in the blood, the opposite of “highest”.']),
      wrong('Tính tích phân của C(t)', 'Integrate C(t)', ['Tích phân dùng khi cần cộng dồn một tốc độ. Ở đây chỉ so sánh các giá trị với nhau.', 'An integral adds up a rate. Here we only compare values.']),
      right('Tìm giá trị lớn nhất của hàm số', 'Find the maximum of a function', ['Đúng dạng quen thuộc: lập bảng biến thiên rồi đọc điểm cao nhất.', 'A familiar type: study the sign of the derivative and read off the highest point.']),
      wrong('Giải bất phương trình C(t) ≥ 1', 'Solve the inequality C(t) ≥ 1', ['Đó là câu hỏi “khi nào thuốc có tác dụng”, không phải câu đề đang hỏi.', 'That answers “when does the drug work”, which is not what is asked.']),
    ],

    play: {
      name: ['Thời gian kể từ khi tiêm', 'Time since the injection'],
      max: END,
      step: 0.05,
      snap: BEST,
      title: ['Tìm điểm cao nhất', 'Find the highest point'],
      lead: ['Kéo thời gian, nhìn mạch máu và đồ thị. Khi nồng độ cao nhất thì chốt đáp án.', 'Drag the time and watch the blood and the graph. When the level is at its highest, lock in your answer.'],
      lock: (t, num) => [`Chốt: cao nhất ở t = ${num(t)}`, `Highest at t = ${num(t)}`],
      read: (t, num) => [[`t = ${num(t)} giờ, C = ${num(f(t))} mg/L`, `t = ${num(t)} hours, C = ${num(f(t))} mg/L`]],
      judge: (t, num) => {
        if (Math.abs(t - BEST) <= 0.15) return null;
        return t < BEST ? [`Ở t = ${num(t)} nồng độ vẫn đang tăng. Kéo tiếp đi.`, `At t = ${num(t)} the level is still rising. Go further.`] : [`Ở t = ${num(t)} nồng độ đã giảm rồi. Lùi lại một chút.`, `At t = ${num(t)} the level is already falling. Go back a little.`];
      },
      found: () => ['Bạn đã tìm ra bằng mắt. Còn đây là lý do nó đúng bằng t = 2:', 'You found it by eye. Here is why it is exactly t = 2:'],
    },

    scene: {
      late: true, // nothing to draw until the question is clear
      label: ['Mạch máu và đồ thị nồng độ thuốc theo thời gian', 'A blood vessel and the graph of the drug level over time'],
      draw(d, e) {
        const { ctx, W, H, C, rgba, t, num } = e;
        const c = f(t);
        const share = c / f(BEST);
        const vw = e.clamp(W * 0.2, 54, 130);
        const [vx, vy, vh] = [8, 30, H - 68];
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(vx, vy, vw, vh, 18);
        ctx.fillStyle = rgba(C.no, 0.1);
        ctx.fill();
        ctx.strokeStyle = rgba(C.no, 0.55);
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.clip();
        ctx.fillStyle = rgba(C.A, 0.3 * share);
        ctx.fillRect(vx, vy, vw, vh);
        DOTS.forEach((p, i) => {
          ctx.globalAlpha = e.clamp(share * DOTS.length - i, 0, 1);
          d.dot(vx + 7 + p.x * (vw - 14) + Math.sin(e.time + p.p) * 3, vy + ((p.y + e.time * p.v) % 1) * vh, 3, C.A);
        });
        ctx.restore();
        d.text(e.tr(['Máu', 'Blood']), vx + vw / 2, 18, { align: 'center' });
        d.text(num(c), vx + vw / 2, H - 20, { align: 'center', mono: true });
        d.text('mg/L', vx + vw / 2, H - 5, { align: 'center', size: 11, weight: 400, mono: true });

        const g = d.chart({ x0: vx + vw + 46, x1: W - 14, y0: 32, y1: H - 38 }, { x: { max: END, step: 2 }, y: { max: 1.5, step: 0.5 }, xName: e.tr(['t (giờ)', 't (hours)']), yName: 'C (mg/L)' });
        if (e.extra === 'working') {
          ctx.fillStyle = rgba(C.yes, 0.16);
          ctx.fillRect(g.X(1), g.Y(1.5), g.X(4) - g.X(1), g.Y(0) - g.Y(1.5));
          d.line(g.X(0), g.Y(1), g.X(END), g.Y(1), C.yes, 2, [6, 5]);
        } else if (e.solved) {
          d.line(g.X(BEST), g.Y(0), g.X(BEST), g.Y(f(BEST)), C.inter, 1.5, [5, 5]);
          d.line(g.X(0), g.Y(f(BEST)), g.X(BEST), g.Y(f(BEST)), C.inter, 1.5, [5, 5]);
        }
        g.curve(f, 0, e.seen);
        // the tangent: green while rising, amber when level, red while falling
        const k = slope(t);
        const flat = Math.abs(t - BEST) < 0.08;
        const color = flat ? C.inter : k > 0 ? C.yes : C.no;
        const [dx, dy] = [g.X(1) - g.X(0), (g.Y(1) - g.Y(0)) * k];
        const len = 42 / Math.hypot(dx, dy);
        const [px, py] = [g.X(t), g.Y(c)];
        d.line(px - dx * len, py - dy * len, px + dx * len, py + dy * len, color, 3);
        d.dot(px, py, 7, color);
        d.text(e.tr(flat ? ['đỉnh: hết tăng, chưa giảm', 'level: the peak'] : k > 0 ? ['đang tăng', 'rising'] : ['đang giảm', 'falling']), W - 14, 16, { color, align: 'right' });
      },
    },

    solve: [
      ['C′(t) = 5(4 − t²)/(t² + 4)²', ['Đạo hàm cho biết nồng độ đang tăng hay giảm.', 'The derivative tells whether the level is rising or falling.']],
      ['C′(t) = 0 ⇔ t² = 4 ⇔ t = 2', ['Loại t = −2 vì t ≥ 0.', 'Drop t = −2 because t ≥ 0.']],
      ['0 ≤ t < 2: C′ > 0;  t > 2: C′ < 0', ['Nồng độ tăng đến t = 2 rồi giảm, nên t = 2 là điểm cao nhất.', 'The level rises until t = 2 and then falls, so t = 2 is the highest point.']],
    ],
    pickAsk: ['Bạn có t = 2 và C(2) = 1,25. Đọc lại câu hỏi: bạn sẽ ghi đáp án nào?', 'You have t = 2 and C(2) = 1.25. Read the question again: what do you write as the answer?'],
    pick: [
      wrong('1,25 mg/L', '1.25 mg/L', ['Đó là nồng độ cao nhất C(2). Đề hỏi thời gian.', 'That is the highest level, C(2). The question asks for a time.']),
      wrong('Lúc 2 giờ', 'At 2 o’clock', ['t đếm từ lúc tiêm. Tiêm lúc 8 giờ sáng thì đó là 10 giờ sáng.', 't counts from the injection. Injected at 8 a.m., that moment is 10 a.m.']),
      right('Sau 2 giờ kể từ khi tiêm', '2 hours after the injection', ['Đúng đại lượng, đúng đơn vị, đúng mốc thời gian.', 'The right quantity, the right unit, counted from the right moment.']),
    ],
    extras: [
      {
        id: 'working',
        ask: ['Thuốc có tác dụng trong bao lâu?', 'For how long does the drug work?'],
        line: 'C(t) ≥ 1 ⇔ t² − 5t + 4 ≤ 0 ⇔ 1 ≤ t ≤ 4',
        text: ['Câu “không dưới 1 mg/L” lúc nãy là thừa, giờ thành dữ kiện chính. Thuốc có tác dụng trong 4 − 1 = 3 giờ. Vì vậy hãy đọc câu hỏi trước, rồi mới lọc dữ kiện.', 'The phrase “at least 1 mg/L” was noise before and is now the key fact. The drug works for 4 − 1 = 3 hours. So read the question first, then filter.'],
      },
    ],
    twinsAsk: ['Đề nào dưới đây cũng giấu bài toán “tìm chỗ hàm số lớn nhất”? Chọn tất cả.', 'Which of these hide the same problem, “find where a function is largest”? Tap all of them.'],
    twins: [
      {
        same: true,
        text: ['Một nguồn điện 12 V có điện trở trong 2 Ω cấp điện cho một biến trở R (Ω). Công suất trên biến trở là P(R) = 144R/(R + 2)² (W). Phải chỉnh R bằng bao nhiêu để công suất mạnh nhất?', 'A 12 V source with internal resistance 2 Ω feeds a variable resistor R (Ω). The resistor receives P(R) = 144R/(R + 2)² (W). What R gives the most power?'],
        bone: ['Tìm R > 0 để P(R) lớn nhất → R = 2', 'Find R > 0 where P(R) is largest → R = 2'],
      },
      {
        same: false,
        text: ['Nước chảy vào một bể cá với tốc độ v(t) = 3t² + 2 (lít/phút). Sau 5 phút đầu tiên, trong bể có thêm bao nhiêu lít nước?', 'Water runs into a fish tank at v(t) = 3t² + 2 (litres per minute). How many litres are added in the first 5 minutes?'],
        bone: ['Cộng dồn một tốc độ → tích phân của v(t) từ 0 đến 5 = 135', 'Adding up a rate → the integral of v(t) from 0 to 5 = 135'],
      },
      {
        same: true,
        text: ['Từ tấm bìa vuông cạnh 12 cm, bạn Bình cắt bỏ bốn góc bốn ô vuông cạnh x (cm) rồi gấp thành hộp không nắp để đựng bút. Cắt x bằng bao nhiêu thì hộp đựng được nhiều nhất?', 'From a square card of side 12 cm, Binh cuts a square of side x (cm) off each corner and folds an open box for pens. Which x makes the box hold the most?'],
        bone: ['Tìm 0 < x < 6 để V(x) = x(12 − 2x)² lớn nhất → x = 2', 'Find 0 < x < 6 where V(x) = x(12 − 2x)² is largest → x = 2'],
      },
    ],

    facts: { f, slope, BEST, END },
  });
})(typeof window !== 'undefined' ? window : globalThis);
