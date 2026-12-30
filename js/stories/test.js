// A positive result for a rare disease: Bayes, shown on a crowd of 1000 people.
(function (root) {
  'use strict';

  const right = (vi, en, why) => ({ text: [vi, en], ok: true, why });
  const wrong = (vi, en, why) => ({ text: [vi, en], why });

  const N = 1000;
  // how many of the 1000 are sick, and how many test positive in each group
  const crowd = (rate) => {
    const sick = N * rate;
    return { sick, hit: sick * 0.9, alarm: Math.round((N - sick) * 0.1) };
  };
  const BASE = crowd(0.01);
  const share = ({ hit, alarm }) => hit / (hit + alarm);
  // a fixed shuffle, so the picture is the same on every visit
  const SPOT = Array.from({ length: 1000 }, (_, i) => i);
  for (let i = 999, seed = 7; i > 0; i--) {
    seed = (seed * 48271) % 2147483647;
    const j = seed % (i + 1);
    [SPOT[i], SPOT[j]] = [SPOT[j], SPOT[i]];
  }

  // Everyone as a dot, in the strip of the picture from y = top down to top + height.
  // One colour per person, never two: red and purple are sick (found and missed by the test),
  // blue is a false alarm, and the healthy negatives stay small and grey.
  function drawCrowd(d, e, rate, top, height) {
    const cols = 50;
    const { ctx, W, C, rgba, grow } = e;
    const now = crowd(rate);
    const small = W < 420;
    const twoLines = W < 660; // the legend has up to four entries
    const rows = N / cols + 2; // spare rows for the gap between the two groups
    const head = twoLines ? 46 : 30;
    const cell = Math.min((W - 24) / cols, (height - head - 32) / rows);
    const [x0, y0] = [(W - cell * cols) / 2, top + head];
    const positives = now.hit + now.alarm;
    const rest = (Math.ceil(positives / cols) + 1) * cols; // where the negative group starts
    for (let i = 0; i < N; i++) {
      const sick = i < now.sick;
      const hit = sick && i < now.hit;
      const alarm = !sick && i < now.sick + now.alarm;
      // once the guess is made, everyone who tested positive steps out in front, sick first
      let spot = SPOT[i];
      if (e.solved) spot = hit ? i : alarm ? i - now.sick + now.hit : rest + (sick ? i - now.hit : i - now.alarm - now.hit);
      const x = x0 + ((spot % cols) + 0.5) * cell;
      const y = y0 + (Math.floor(spot / cols) + 0.5) * cell;
      const plus = sick ? grow('hit') : alarm ? grow('alarm') : 0;
      if (sick && grow('sick')) d.dot(x, y, cell * (0.32 + 0.14 * plus), hit || !plus ? C.no : C.B);
      else if (plus) d.dot(x, y, cell * (0.2 + 0.26 * plus), C.A);
      else d.dot(x, y, cell * 0.2, rgba(C.axis, e.solved ? 0.35 : 0.5));
    }
    const count = (n, vi, en) => `${n} ${e.tr([vi, en])}`;
    const legend = [];
    if (grow('hit')) legend.push([C.no, count(now.hit, 'bệnh, dương tính', 'sick, positive')], [C.B, count(now.sick - now.hit, 'bệnh, âm tính', 'sick, negative')]);
    else if (grow('sick')) legend.push([C.no, count(now.sick, 'mắc bệnh', 'sick')]);
    if (grow('alarm')) legend.push([C.A, count(now.alarm, 'khoẻ, dương tính', 'healthy, positive')], [C.axis, count(N - now.sick - now.alarm, 'khoẻ, âm tính', 'healthy, negative')]);
    else legend.unshift([C.axis, count(N, 'người', 'people')]);
    const size = small ? 11.5 : 14;
    let [x, y] = [14, top + 14];
    for (const [i, [color, text]] of legend.entries()) {
      if (twoLines && i === 2) [x, y] = [14, y + 17];
      d.dot(x, y, color === C.axis ? 3 : 5, color);
      d.text(text, x + 9, y + 5, { size });
      x += 9 + ctx.measureText(text).width + (small ? 13 : 26);
    }
    if (!e.solved) return;
    const only = rate < 0.1;
    d.text(e.tr([`Trong ${positives} người dương tính, ${only ? 'chỉ ' : ''}${now.hit} người có bệnh`, `Of ${positives} positive people, ${only ? 'only ' : ''}${now.hit} are sick`]), W / 2, y0 + rows * cell + 20, { align: 'center', size: small ? 12 : 15, color: C.text });
  }

  // The same numbers as a tree: each sentence grows its branches. The products along the
  // two branches that end in B appear only after the guess. Each B has the colour of its people.
  function drawTree(d, e, rate, top, height) {
    const { W, C, rgba, grow, num } = e;
    const small = W < 420;
    const size = small ? 12 : 14;
    if (!grow('sick')) {
      d.text(e.tr(['Cây xác suất sẽ mọc dần qua từng câu.', 'The probability tree grows with each sentence.']), W / 2, top + height / 2, { align: 'center', size, weight: 400, color: C.axis });
      return;
    }
    const bottom = e.solved ? 30 : 8;
    const [x0, x1, x2] = small ? [14, W * 0.25, W * 0.59] : [16, W * 0.32, W * 0.66];
    const Y = (k) => top + 16 + ((height - bottom - 24) * k) / 3; // four leaves, 0 to 3
    const branch = (xa, ya, xb, yb, g, p, color, strong) => {
      if (!g) return;
      d.line(xa, ya, xa + (xb - xa) * g, ya + (yb - ya) * g, color, strong ? 3.5 : 1.8);
      if (g < 1) return;
      // the probability sits beside the branch: above a rising one, below a falling one
      const text = num(p);
      const len = Math.hypot(xb - xa, yb - ya);
      const [nx, ny] = [-Math.abs(yb - ya) / len, ((yb < ya ? -1 : 1) * (xb - xa)) / len];
      const off = 9 + Math.abs(nx) * text.length * size * 0.3;
      d.text(text, (xa + xb) / 2 + nx * off, (ya + yb) / 2 + ny * off + 4, { align: 'center', size, mono: true });
    };
    const node = (x, y, text, color) => {
      d.dot(x, y, 5, color);
      d.text(text, x + 9, y + 5, { size, color });
    };
    const done = e.solved;
    const faint = (color) => (done ? rgba(color, 0.4) : color);
    const root = Y(1.5);
    const groups = [
      { name: ['A: có bệnh', 'A: sick'], p: rate, y: Y(0.5), color: C.no, hue: C.no, miss: C.B, leaves: [0, 1], plus: 0.9, id: 'hit' },
      { name: ['Ā: khoẻ', 'Ā: healthy'], p: 1 - rate, y: Y(2.5), color: C.axis, hue: C.A, miss: C.axis, leaves: [2, 3], plus: 0.1, id: 'alarm' },
    ];
    const gap = small ? 72 : 96; // room for the name of a group before its own branches start
    for (const g of groups) {
      branch(x0, root, x1, g.y, grow('sick'), g.p, g.color, done);
      if (grow('sick') < 1) continue;
      node(x1, g.y, e.tr(g.name), g.color === C.no ? C.no : C.text);
      const k = grow(g.id);
      branch(x1 + gap, g.y, x2, Y(g.leaves[0]), k, g.plus, g.hue, done);
      branch(x1 + gap, g.y, x2, Y(g.leaves[1]), k, 1 - g.plus, faint(g.miss), false);
      if (k < 1) continue;
      node(x2, Y(g.leaves[0]), done ? `B: ${num(g.p)}·${num(g.plus)} = ${num(g.p * g.plus, 3)}` : e.tr(['B: dương tính', 'B: positive']), g.hue);
      node(x2, Y(g.leaves[1]), e.tr(['âm tính', 'negative']), faint(g.miss));
    }
    d.dot(x0, root, 5, C.text);
    if (!done) return;
    const [a, b] = groups.map((g) => num(g.p * g.plus, 3));
    d.text(`P(A | B) = ${a} / (${a} + ${b}) ≈ ${num(share(crowd(rate)), 3)}`, W / 2, top + height - 6, { align: 'center', size: small ? 12 : 15, mono: true, color: C.text });
  }

  (root.Stories = root.Stories || []).push({
    id: 'test',
    name: ['Kết quả dương tính', 'A positive test'],
    level: 3,
    frame: 'bayes',
    lessons: ['g12b19'],
    skills: ['probability'],
    type: 'q-g12b19',
    layout: 'list',
    stages: ['read', 'build', 'play', 'solve'],
    plan: ['Sau đó ta quay lại từng câu và tô màu một đám đông 1000 người, đồng thời vẽ cây xác suất. Bạn sẽ đoán trước đáp án, rồi đếm trên hình để xem mình đoán có đúng không.', 'Then we go back sentence by sentence and colour a crowd of 1000 people while a probability tree grows. You will guess the answer first, then count on the picture to see how close you were.'],

    text: [
      {
        id: 'sick',
        need: true,
        text: ['Tại một địa phương, tỉ lệ người mắc bệnh X là 1%.', 'In one region, 1% of people have disease X.'],
        ask: ['Trong 1000 người, trung bình có mấy người mắc bệnh?', 'Out of 1000 people, how many have the disease on average?'],
        options: [
          wrong('1 người', '1 person', ['1% là 1 trên 100. Với 1000 người thì gấp 10 lần.', '1% is 1 in 100. For 1000 people it is ten times that.']),
          right('10 người', '10 people', ['1000 · 1% = 10. Gọi A là biến cố “mắc bệnh”.', '1000 · 1% = 10. Let A be the event “has the disease”.']),
          wrong('100 người', '100 people', ['100 người là 10%.', '100 people would be 10%.']),
        ],
        math: ['P(A) = 0,01', 'P(A) = 0.01'],
      },
      {
        id: 'hit',
        need: true,
        text: ['Bộ xét nghiệm nhanh cho kết quả dương tính với 90% số người mắc bệnh.', 'A quick test comes out positive for 90% of the people who have it.'],
        ask: ['Con số 90% là xác suất nào?', 'Which probability is the 90%?'],
        options: [
          wrong('P(A | B): dương tính thì có bệnh', 'P(A | B): sick, given positive', ['Bẫy lớn nhất của dạng này. 90% tính trên nhóm mắc bệnh, không phải trên nhóm dương tính.', 'The biggest trap here. The 90% is taken among sick people, not among positive ones.']),
          wrong('P(A ∩ B): vừa có bệnh vừa dương tính', 'P(A ∩ B): sick and positive', ['P(A ∩ B) tính trên tất cả mọi người. Ở đây chỉ xét những người mắc bệnh.', 'P(A ∩ B) is taken among everyone. Here only sick people are considered.']),
          right('P(B | A): có bệnh thì dương tính', 'P(B | A): positive, given sick', ['B là “dương tính”. “Với số người mắc bệnh” chính là điều kiện A. Trong 10 người bệnh có 9 người dương tính.', 'B is “positive”. “Of the people who have it” is the condition A. Of the 10 sick people, 9 test positive.']),
        ],
        math: ['P(B | A) = 0,9', 'P(B | A) = 0.9'],
      },
      {
        id: 'alarm',
        need: true,
        text: ['Tuy nhiên, bộ xét nghiệm cũng cho dương tính với 10% số người không mắc bệnh.', 'However, it is also positive for 10% of the people who do not have it.'],
        ask: ['Trong 1000 người có bao nhiêu người khoẻ mà vẫn dương tính?', 'Out of 1000 people, how many are healthy but still positive?'],
        options: [
          wrong('1 người', '1 person', ['Đó là 10% của 10 người bệnh. Câu này nói về người không bệnh.', 'That is 10% of the 10 sick people. This sentence is about healthy ones.']),
          right('99 người', '99 people', ['Có 990 người khoẻ, 10% của 990 là 99.', 'There are 990 healthy people, and 10% of 990 is 99.']),
          wrong('100 người', '100 people', ['Đó là 10% của cả 1000 người. Phải bỏ 10 người bệnh ra trước.', 'That is 10% of all 1000. Take away the 10 sick people first.']),
        ],
        math: ['P(B | Ā) = 0,1', 'P(B | Ā) = 0.1'],
      },
      {
        id: 'ask',
        need: true,
        goal: true,
        text: ['Bác Hoa đi xét nghiệm và nhận kết quả dương tính. Tính xác suất bác Hoa thật sự mắc bệnh.', 'Mrs Hoa takes the test and it is positive. Find the probability that she really has the disease.'],
        ask: ['Đề hỏi xác suất nào?', 'Which probability is asked for?'],
        options: [
          wrong('P(A): mắc bệnh, không kèm điều kiện gì', 'P(A): sick, with no condition', ['Bỏ sót một thông tin: đã biết kết quả là dương tính.', 'This ignores something known: the result was positive.']),
          right('P(A | B): mắc bệnh, khi đã biết dương tính', 'P(A | B): sick, given positive', ['Đã biết B xảy ra, hỏi A. Ngược chiều với con số 90% trong đề.', 'B is known, A is asked. It is the reverse of the 90% in the text.']),
          wrong('P(B | A): dương tính, khi đã biết mắc bệnh', 'P(B | A): positive, given sick', ['Đó là 90%, đề đã cho sẵn rồi thì không hỏi lại.', 'That is the 90% already given.']),
        ],
        math: ['Tìm: P(A | B)', 'Find: P(A | B)'],
      },
    ],

    play: {
      name: ['Xác suất bạn đoán', 'Your guess'],
      max: 100,
      step: 1,
      start: 50,
      once: true, // a guess: any value is accepted, and there is nothing to drag afterwards
      title: ['Bạn đoán bao nhiêu?', 'What is your guess?'],
      lead: ['Chưa tính vội. Nếu là bác Hoa, bạn nghĩ khả năng mình mắc bệnh là bao nhiêu? Kéo tới con số bạn tin rồi chốt.', 'No calculating yet. If you were Mrs Hoa, how likely would you think it is that you are sick? Drag to the number you believe and lock it in.'],
      lock: (t, num) => [`Tôi đoán ${num(t)}%`, `I guess ${num(t)}%`],
      read: (t, num, state) => (state.solved ? [[`9/(9 + 99) ≈ ${num(share(BASE) * 100, 1)}%`, `9/(9 + 99) ≈ ${num(share(BASE) * 100, 1)}%`]] : [[`Bạn đoán: ${num(t)}%`, `Your guess: ${num(t)}%`]]),
      judge: () => null,
      found: (guess, num) => {
        const real = num(share(BASE) * 100, 1);
        if (Math.abs(guess - share(BASE) * 100) <= 4) return [`Bạn đoán ${num(guess)}%, thực tế khoảng ${real}%. Trực giác rất tốt! Tính lại cho chắc:`, `You guessed ${num(guess)}%, and it is about ${real}%. Great intuition! Now make sure:`];
        return [`Bạn đoán ${num(guess)}%, thực tế chỉ khoảng ${real}%. Nhìn hình: người dương tính giả đông hơn hẳn.`, `You guessed ${num(guess)}%, but it is only about ${real}%. Look at the picture: false alarms far outnumber the sick.`];
      },
    },

    scene: {
      label: ['Đám đông 1000 người tô màu theo bệnh và kết quả xét nghiệm, và cây xác suất tương ứng', 'A crowd of 1000 people coloured by disease and test result, and the matching probability tree'],
      // side by side when there is room; on a phone one at a time
      tabs: [['crowd', ['Đám đông', 'Crowd']], ['tree', ['Cây xác suất', 'Probability tree']]],
      draw(d, e) {
        const rate = e.extra === 'common' ? 0.2 : 0.01;
        if (!e.tab) {
          const half = e.H * 0.5;
          drawCrowd(d, e, rate, 0, half);
          drawTree(d, e, rate, half + 6, e.H - half - 6);
        } else if (e.tab === 'crowd') drawCrowd(d, e, rate, 36, e.H - 36);
        else drawTree(d, e, rate, 36, e.H - 36);
      },
    },

    solve: [
      [['P(B) = 0,01·0,9 + 0,99·0,1 = 0,108', 'P(B) = 0.01·0.9 + 0.99·0.1 = 0.108'], ['Xác suất toàn phần: nhân dọc theo từng nhánh, rồi cộng hai nhánh dẫn tới B trên cây.', 'Total probability: multiply along each branch, then add the two branches that lead to B.']],
      [['P(A | B) = P(A)·P(B | A) / P(B)', 'P(A | B) = P(A)·P(B | A) / P(B)'], ['Công thức Bayes: lấy nhánh đi qua A chia cho tổng các nhánh tới B.', 'Bayes’ formula: the branch through A, divided by all branches that lead to B.']],
      [['P(A | B) = 0,009/0,108 = 1/12 ≈ 0,083', 'P(A | B) = 0.009/0.108 = 1/12 ≈ 0.083'], ['Khớp với hình: 9 trong 108 người dương tính.', 'The same as the picture: 9 of 108 positive people.']],
    ],
    pickAsk: ['Kết luận nào đúng cho bác Hoa?', 'Which conclusion is right for Mrs Hoa?'],
    pick: [
      wrong('Khả năng mắc bệnh là 90%', 'She is 90% likely to be sick', ['90% là P(B | A), tính trên nhóm người bệnh.', '90% is P(B | A), taken among sick people.']),
      wrong('Kết quả xét nghiệm vô nghĩa', 'The test tells her nothing', ['Có ý nghĩa: khả năng mắc bệnh tăng từ 1% lên khoảng 8,3%.', 'It does: her chance rises from 1% to about 8.3%.']),
      right('Khả năng mắc bệnh khoảng 8,3%, nên xét nghiệm thêm', 'About 8.3% likely to be sick, so test again', ['Bệnh hiếm nên phần lớn kết quả dương tính là báo nhầm.', 'The disease is rare, so most positives are false alarms.']),
    ],
    extras: [
      {
        id: 'common',
        ask: ['Nếu tỉ lệ mắc bệnh là 20% thì sao?', 'What if 20% of people had the disease?'],
        line: ['0,2·0,9 / (0,2·0,9 + 0,8·0,1) = 180/260 ≈ 69%', '0.2·0.9 / (0.2·0.9 + 0.8·0.1) = 180/260 ≈ 69%'],
        text: ['Cùng bộ xét nghiệm đó mà kết quả đáng tin hơn hẳn. Tỉ lệ mắc bệnh ban đầu quyết định rất nhiều.', 'The same test becomes far more convincing. The rate you start from matters a lot.'],
      },
    ],
    facts: { crowd, share, BASE, SPOT },
  });
})(typeof window !== 'undefined' ? window : globalThis);
