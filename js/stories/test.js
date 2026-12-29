// A positive result for a rare disease: Bayes, shown on a crowd of 1000 people.
(function (root) {
  'use strict';

  const right = (vi, en, why) => ({ text: [vi, en], ok: true, why });
  const wrong = (vi, en, why) => ({ text: [vi, en], why });

  const N = 1000;
  const COLS = 40;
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

  (root.Stories = root.Stories || []).push({
    id: 'test',
    name: ['Kết quả dương tính', 'A positive test'],
    topic: 'health',
    level: 3,
    grade: 12,
    frame: 'bayes',
    lesson: 'visualize.html#g12b19',
    layout: 'list',
    stages: ['read', 'build', 'play', 'solve'],
    plan: ['Sau đó ta quay lại từng câu và tô màu một đám đông 1000 người. Bạn sẽ đoán trước đáp án, rồi đếm trên hình để xem mình đoán có đúng không.', 'Then we go back sentence by sentence and colour a crowd of 1000 people. You will guess the answer first, then count on the picture to see how close you were.'],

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
          wrong('P(A), vì hỏi khả năng mắc bệnh', 'P(A), since it asks about being sick', ['Bỏ sót một thông tin: đã biết kết quả là dương tính.', 'This ignores something known: the result was positive.']),
          right('P(A | B)', 'P(A | B)', ['Đã biết B xảy ra, hỏi A. Ngược chiều với con số 90% trong đề.', 'B is known, A is asked. It is the reverse of the 90% in the text.']),
          wrong('P(B | A)', 'P(B | A)', ['Đó là 90%, đề đã cho sẵn rồi thì không hỏi lại.', 'That is the 90% already given.']),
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
      label: ['Đám đông 1000 người, tô màu theo bệnh và kết quả xét nghiệm', 'A crowd of 1000 people coloured by disease and test result'],
      draw(d, e) {
        const { W, H, C, rgba, V, grow } = e;
        const now = e.extra === 'common' ? crowd(0.2) : BASE;
        const rows = N / COLS;
        const cell = Math.min((W - 24) / COLS, (H - 96) / rows);
        const [x0, y0] = [(W - cell * COLS) / 2, 34];
        const place = (k) => [x0 + ((k % COLS) + 0.5) * cell, y0 + (Math.floor(k / COLS) + 0.5) * cell];
        const gather = e.solved;
        const positives = now.hit + now.alarm;
        for (let i = 0; i < N; i++) {
          const sick = i < now.sick;
          const hit = sick && i < now.hit;
          const alarm = !sick && i < now.sick + now.alarm;
          const plus = (hit && grow('hit')) || (alarm && grow('alarm'));
          // once the guess is made, everyone who tested positive steps to the front, sick first
          let spot = SPOT[i];
          if (gather) spot = hit ? i : alarm ? i - now.sick + now.hit : positives + (sick ? i - now.hit : i - now.sick - now.alarm + now.sick - now.hit);
          const [x, y] = place(spot);
          const color = sick && grow('sick') ? C.no : C.axis;
          const faded = gather && !plus;
          if (plus) d.dot(x, y, cell * 0.48, rgba(C.inter, 0.85 * plus));
          d.dot(x, y, cell * (sick && grow('sick') ? 0.32 : 0.24), rgba(color, faded ? 0.25 : sick && grow('sick') ? 1 : 0.6));
        }
        const count = (n, vi, en) => `${n} ${e.tr([vi, en])}`;
        const legend = [[C.axis, count(N, 'người', 'people')]];
        if (grow('sick')) legend.push([C.no, count(now.sick, 'mắc bệnh', 'sick')]);
        if (grow('hit')) legend.push([C.inter, count(grow('alarm') ? positives : now.hit, 'dương tính', 'positive')]);
        legend.forEach(([color, text], i) => {
          const x = 14 + (i * (W - 20)) / 3;
          d.dot(x, 14, 5, color);
          d.text(text, x + 10, 19, { size: W < 420 ? 12 : 14 });
        });
        if (gather) d.text(e.tr([`Trong ${positives} người dương tính, chỉ ${now.hit} người có bệnh`, `Of ${positives} positive people, only ${now.hit} are sick`]).replace(now === BASE ? '' : /chỉ |only /, ''), W / 2, y0 + rows * cell + 28, { align: 'center', size: W < 420 ? 13 : 15, color: C.inter });
      },
    },

    solve: [
      [['P(B) = 0,01·0,9 + 0,99·0,1 = 0,108', 'P(B) = 0.01·0.9 + 0.99·0.1 = 0.108'], ['Xác suất toàn phần: dương tính đến từ người bệnh hoặc người khoẻ.', 'Total probability: a positive comes from a sick or a healthy person.']],
      [['P(A | B) = P(A)·P(B | A) / P(B)', 'P(A | B) = P(A)·P(B | A) / P(B)'], ['Công thức Bayes đảo chiều điều kiện.', 'Bayes’ formula reverses the condition.']],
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
