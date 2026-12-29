// Bacteria doubling in food left out: exponential growth and a time on the clock.
(function (root) {
  'use strict';

  const right = (vi, en, why) => ({ text: [vi, en], ok: true, why });
  const wrong = (vi, en, why) => ({ text: [vi, en], why });

  const [START, LIMIT, END] = [1000, 1e6, 240];
  const count = (t) => START * 2 ** (t / 20);
  const LAST = 20 * Math.log2(LIMIT / START); // minutes until the limit, about 199.3
  const [COLS, ROWS] = [25, 40];
  // a fixed shuffle, so the picture is the same on every visit
  const SPOT = Array.from({ length: 1000 }, (_, i) => i);
  for (let i = 999, seed = 7; i > 0; i--) {
    seed = (seed * 48271) % 2147483647;
    const j = seed % (i + 1);
    [SPOT[i], SPOT[j]] = [SPOT[j], SPOT[i]];
  }
  // the clock t minutes after 11 a.m.
  const clock = (t) => {
    const m = 11 * 60 + Math.floor(t);
    return [Math.floor(m / 60), String(m % 60).padStart(2, '0')];
  };
  const at = (t) => {
    const [h, m] = clock(t);
    return [`${h} giờ ${m}`, `${h}:${m}`];
  };

  (root.Stories = root.Stories || []).push({
    id: 'rice',
    name: ['Hộp cơm để ngoài', 'The lunch box'],
    topic: 'food',
    level: 2,
    grade: 11,
    frame: 'growth',
    lesson: 'visualize.html#exp',
    layout: 'list',
    stages: ['read', 'build', 'play', 'solve'],
    plan: ['Sau đó ta quay lại từng câu và xem vi khuẩn sinh sôi. Bạn chạy đồng hồ để tìm đáp án, rồi mới giải trên giấy.', 'Then we go back sentence by sentence and watch the bacteria multiply. You run the clock to find the answer, then work it out on paper.'],

    text: [
      {
        id: 'start',
        need: true,
        text: ['Lúc 11 giờ, một hộp cơm được lấy ra để ở nhiệt độ phòng. Khi đó mỗi gam cơm có 1000 vi khuẩn.', 'At 11 a.m. a box of rice is left out at room temperature. At that moment each gram holds 1000 bacteria.'],
        ask: ['Nên gọi t là gì để dễ tính?', 'What is the handiest meaning for t?'],
        options: [
          wrong('Giờ trên đồng hồ, t = 11 lúc bắt đầu', 'The time on the clock, starting at t = 11', ['Vẫn làm được, nhưng công thức sẽ rối. Đếm từ 0 gọn hơn.', 'Possible, but the formula gets messy. Counting from 0 is simpler.']),
          right('Số phút kể từ lúc 11 giờ', 'Minutes since 11 a.m.', ['Lúc bắt đầu t = 0 và N(0) = 1000. Cuối bài nhớ đổi lại ra giờ.', 'It starts at t = 0 with N(0) = 1000. Remember to turn it back into a clock time at the end.']),
          wrong('Số vi khuẩn', 'The number of bacteria', ['Số vi khuẩn phụ thuộc vào thời gian, nên nó là hàm N(t).', 'The number of bacteria depends on time, so it is the function N(t).']),
        ],
        math: ['t: số phút kể từ 11 giờ, N(0) = 1000', 't: minutes since 11 a.m., N(0) = 1000'],
      },
      {
        id: 'double',
        need: true,
        text: ['Giả sử cứ sau 20 phút, số vi khuẩn lại tăng gấp đôi.', 'Suppose the number of bacteria doubles every 20 minutes.'],
        ask: ['Sau 1 giờ, mỗi gam cơm có bao nhiêu vi khuẩn?', 'How many bacteria per gram are there after 1 hour?'],
        options: [
          wrong('4000', '4000', ['Đó là cộng thêm 1000 mỗi lần. “Gấp đôi” là nhân 2, không phải cộng.', 'That adds 1000 each time. Doubling multiplies by 2.']),
          wrong('6000', '6000', ['3 lần gấp đôi không phải là nhân 2·3, mà là nhân 2·2·2.', 'Doubling 3 times is not times 2·3 but times 2·2·2.']),
          right('8000', '8000', ['1 giờ có 3 lần 20 phút: 1000·2·2·2 = 8000. Vậy số mũ là t/20.', 'One hour is 3 times 20 minutes: 1000·2·2·2 = 8000. So the exponent is t/20.']),
        ],
        math: ['N(t) = 1000·2^(t/20)', 'N(t) = 1000·2^(t/20)'],
      },
      {
        id: 'limit',
        need: true,
        text: ['Cơm không còn an toàn khi mỗi gam có hơn 1 triệu vi khuẩn.', 'The rice is no longer safe once a gram holds more than 1 million bacteria.'],
        ask: ['“Còn an toàn” viết thành gì?', 'How do you write “still safe”?'],
        options: [
          right('N(t) ≤ 1 000 000', 'N(t) ≤ 1,000,000', ['“Hơn 1 triệu” là không an toàn, nên đúng 1 triệu vẫn còn được.', '“More than 1 million” is unsafe, so exactly 1 million is still allowed.']),
          wrong('N(t) = 1 000 000', 'N(t) = 1,000,000', ['Đó chỉ là thời điểm ranh giới. Trước đó cơm vẫn an toàn.', 'That is only the boundary. Before it the rice is safe too.']),
          wrong('N(t) > 1 000 000', 'N(t) > 1,000,000', ['Đây là lúc không còn an toàn.', 'This is when it is not safe.']),
        ],
        math: ['An toàn: 1000·2^(t/20) ≤ 1 000 000', 'Safe: 1000·2^(t/20) ≤ 1,000,000'],
      },
      {
        id: 'ask',
        need: true,
        goal: true,
        text: ['Hỏi muộn nhất là mấy giờ mấy phút thì còn ăn hộp cơm này an toàn?', 'What is the latest clock time, in hours and minutes, at which it is still safe to eat?'],
        ask: ['Tìm được t rồi thì làm gì tiếp?', 'Once you have t, what then?'],
        options: [
          wrong('Ghi luôn t làm đáp án', 'Write t as the answer', ['t là số phút đã trôi qua. Đề hỏi giờ trên đồng hồ.', 't is the number of minutes that passed. The question wants a clock time.']),
          wrong('Làm tròn t lên rồi cộng vào 11 giờ', 'Round t up and add it to 11 a.m.', ['Làm tròn lên thì đã vượt ngưỡng mất rồi.', 'Rounding up goes past the limit.']),
          right('Làm tròn t xuống rồi cộng vào 11 giờ', 'Round t down and add it to 11 a.m.', ['“Muộn nhất mà còn an toàn” thì phải làm tròn xuống.', '“Latest and still safe” means rounding down.']),
        ],
        math: ['Tìm: t lớn nhất, đổi ra giờ', 'Find: the largest t, as a clock time'],
      },
    ],

    play: {
      name: ['Số phút kể từ 11 giờ', 'Minutes since 11 a.m.'],
      max: END,
      step: 1,
      snap: 199,
      title: ['Muộn nhất là lúc nào?', 'What is the latest moment?'],
      lead: ['Kéo cho đồng hồ chạy. Mỗi chấm là 1000 vi khuẩn. Chốt ở phút cuối cùng còn an toàn.', 'Drag to run the clock. Each dot is 1000 bacteria. Lock in the last safe minute.'],
      lock: (t) => [`Chốt: muộn nhất ${at(t)[0]}`, `Latest: ${at(t)[1]}`],
      read: (t, num) => {
        const n = Math.round(count(t) / 1000);
        return [[`${at(t)[0]} (t = ${t}): ${n} nghìn vi khuẩn/g`, `${at(t)[1]} (t = ${t}): ${n} thousand per gram`], count(t) <= LIMIT];
      },
      judge: (t) => {
        if (t <= LAST && t >= 196) return null;
        const n = Math.round(count(t) / 1000);
        return t < LAST ? [`Mới có ${n} nghìn vi khuẩn. Vẫn còn ăn được muộn hơn.`, `Only ${n} thousand bacteria. You can still wait longer.`] : [`Đã ${n} nghìn vi khuẩn, quá ngưỡng rồi. Lùi lại.`, `${n} thousand bacteria: past the limit. Go back.`];
      },
      found: () => ['Bạn đã tìm ra trên hình: phút cuối an toàn là t = 199. Giờ tính bằng giấy bút:', 'You found it on the picture: the last safe minute is t = 199. Now the calculation:'],
    },

    scene: {
      label: ['Vi khuẩn sinh sôi và đồ thị số lượng theo thời gian', 'Bacteria multiplying, and the graph of their number over time'],
      draw(d, e) {
        const { W, H, C, rgba, t, grow } = e;
        const over = count(t) > LIMIT;
        const [vi, en] = at(t);
        if (grow('start')) d.text(e.tr([vi, en]), 12, 24, { size: 20, mono: true, color: over ? C.no : C.text });
        // the last thousand dots: 1000 bacteria each, so the box is full exactly at the limit
        const split = W < 560 ? 0.42 : 0.45;
        const cell = Math.min((W * split - 16) / COLS, (H - 76) / ROWS);
        // an empty box and an empty graph until the first answers
        e.ctx.strokeStyle = rgba(C.axis, 0.6);
        e.ctx.lineWidth = 2;
        e.ctx.strokeRect(10, 42, cell * COLS + 4, cell * ROWS + 4);
        if (grow('start')) {
          const n = Math.min(1000, count(t) / 1000);
          for (let i = 0; i < n; i++) {
            const x = 12 + ((SPOT[i] % COLS) + 0.5) * cell;
            const y = 44 + (Math.floor(SPOT[i] / COLS) + 0.5) * cell;
            d.dot(x, y, Math.max(1.4, cell * 0.36) * (n < 40 ? 1.6 : 1), over ? C.no : C.yes);
          }
          d.text(e.tr(['1 chấm = 1000 vi khuẩn', '1 dot = 1000 bacteria']), 12, 44 + cell * ROWS + 22, { size: 12, weight: 400, color: C.axis });
        }
        const g = d.chart({ x0: 12 + cell * COLS + 58, x1: W - 14, y0: 40, y1: H - 40 }, { x: { max: END, step: W < 560 ? 80 : 40 }, y: { max: 1200, step: 400 }, xName: e.tr(['t (phút)', 't (minutes)']), yName: e.tr(['N (nghìn/g)', 'N (thousand/g)']) });
        if (!grow('double')) return;
        const f = (x) => count(x) / 1000;
        const top = 20 * Math.log2(1200); // where the curve leaves the picture
        if (grow('limit')) {
          d.line(g.X(0), g.Y(1000), g.X(0) + (g.X(END) - g.X(0)) * grow('limit'), g.Y(1000), C.no, 2, [6, 5]);
          d.text(e.tr(['1 triệu', '1 million']), g.X(0) + 6, g.Y(1000) - 7, { size: 12, color: C.no });
        }
        g.curve(f, 0, Math.min(top, e.playing ? e.seen : 60 * grow('double')));
        if (e.solved) d.line(g.X(LAST), g.Y(0), g.X(LAST), g.Y(1000), C.inter, 2, [5, 5]);
        if (e.playing && t <= top) d.dot(g.X(t), g.Y(f(t)), 6, over ? C.no : C.yes);
      },
    },

    solve: [
      [['2^(t/20) ≤ 1000', '2^(t/20) ≤ 1000'], ['Chia hai vế cho 1000.', 'Divide both sides by 1000.']],
      [['t ≤ 20·log₂1000 ≈ 199,3', 't ≤ 20·log₂1000 ≈ 199.3'], ['Lấy lôgarit cơ số 2. Cơ số lớn hơn 1 nên giữ chiều bất đẳng thức.', 'Take the base-2 logarithm. The base is above 1, so the sign keeps its direction.']],
      [['199 phút = 3 giờ 19 phút', '199 minutes = 3 hours 19 minutes'], ['Làm tròn xuống, vì phút thứ 200 đã vượt ngưỡng.', 'Round down, because minute 200 is past the limit.']],
    ],
    pickAsk: ['Bạn sẽ ghi đáp án nào?', 'What do you write as the answer?'],
    pick: [
      wrong('199 phút', '199 minutes', ['Đề hỏi giờ trên đồng hồ, không hỏi bao nhiêu phút.', 'The question asks for a clock time, not a number of minutes.']),
      wrong('14 giờ 20 phút', '14:20', ['Tính từ 11 giờ thì đó là phút thứ 200, đã vượt 1 triệu.', 'That is minute 200, already past 1 million.']),
      right('14 giờ 19 phút', '14:19', ['11 giờ + 3 giờ 19 phút, và phút 199 vẫn chưa vượt ngưỡng.', '11:00 plus 3 hours 19 minutes, and minute 199 is still below the limit.']),
    ],
    extras: [
      {
        id: 'fridge',
        ask: ['Nếu để tủ lạnh, cứ 2 giờ mới gấp đôi thì được bao lâu?', 'In a fridge it doubles only every 2 hours. How long is it safe?'],
        line: ['t ≤ 2·log₂1000 ≈ 19,9 giờ', 't ≤ 2·log₂1000 ≈ 19.9 hours'],
        text: ['Số lần gấp đôi vẫn như cũ, khoảng 10 lần. Chỉ thời gian mỗi lần dài gấp 6.', 'It still takes about 10 doublings. Each one just takes 6 times as long.'],
      },
    ],
    facts: { count, clock, START, LIMIT, LAST, END },
  });
})(typeof window !== 'undefined' ? window : globalThis);
