// A ship moving steadily on a coordinate plane: position = start + time · velocity.
(function (root) {
  'use strict';

  const right = (vi, en, why) => ({ text: [vi, en], ok: true, why });
  const wrong = (vi, en, why) => ({ text: [vi, en], why });

  const [A, U, BEST, END] = [[3, 2], [3, 4], 2, 4];
  const at = (t) => [A[0] + U[0] * t, A[1] + U[1] * t];

  (root.Stories = root.Stories || []).push({
    id: 'ship',
    name: ['Tàu thuỷ ra khơi', 'A ship at sea'],
    level: 1,
    frame: 'motion',
    lessons: ['g10b10'],
    skills: ['vector'],
    type: 'q-g10b10',
    layout: 'list',
    stages: ['read', 'build', 'play', 'solve'],
    plan: ['Sau đó ta quay lại từng câu để đặt con tàu lên mặt phẳng toạ độ. Đủ dữ kiện rồi, bạn cho tàu chạy để xem nó tới đâu, rồi mới giải trên giấy.', 'Then we go back sentence by sentence to put the ship on the coordinate plane. When everything is there, you let it sail to see where it gets, then work it out on paper.'],

    text: [
      {
        id: 'start',
        need: true,
        text: ['Sự chuyển động của một tàu thuỷ được mô hình hoá trên mặt phẳng toạ độ như sau: Tàu khởi hành từ vị trí A(3; 2),', 'The motion of a ship is modelled on the coordinate plane as follows: the ship leaves from the position A(3; 2),'],
        ask: ['Lúc bắt đầu, tàu ở đâu?', 'Where is the ship at the start?'],
        options: [
          wrong('Ở gốc toạ độ O', 'At the origin O', ['O chỉ là mốc để đo. Đề nói rõ tàu xuất phát từ A.', 'O is only the reference point. The text says the ship starts from A.']),
          right('Ở điểm A(3; 2)', 'At the point A(3; 2)', ['Đây là vị trí lúc t = 0. Chi tiết này rất hay bị quên ở bước cuối.', 'This is the position at t = 0. It is often forgotten at the last step.']),
        ],
        math: ['t = 0: tàu ở A(3; 2)', 't = 0: the ship is at A(3; 2)'],
      },
      {
        id: 'velocity',
        need: true,
        text: ['chuyển động thẳng đều với vận tốc (tính theo đơn vị km/h) được biểu thị bởi vectơ v = (3; 4).', 'and moves in a straight line at a constant velocity (in km/h) given by the vector v = (3; 4).'],
        ask: ['Vectơ v = (3; 4) cho biết điều gì?', 'What does the vector v = (3; 4) tell us?'],
        options: [
          wrong('Sau 1 giờ tàu ở điểm (3; 4)', 'After 1 hour the ship is at (3; 4)', ['v là độ dời, không phải vị trí. Tàu đi từ A nên sau 1 giờ nó ở (6; 6).', 'v is a displacement, not a position. The ship starts at A, so after 1 hour it is at (6; 6).']),
          wrong('Mỗi giờ tàu đi được 3 + 4 = 7 km', 'The ship covers 3 + 4 = 7 km each hour', ['Tàu đi chéo chứ không đi theo hai cạnh. Mỗi giờ nó đi được √(3² + 4²) = 5 km.', 'The ship moves diagonally, not along the two sides. Each hour it covers √(3² + 4²) = 5 km.']),
          right('Mỗi giờ x tăng 3 và y tăng 4', 'Each hour x grows by 3 and y by 4', ['Thẳng đều nghĩa là giờ nào cũng tăng như nhau.', 'Constant velocity means the same change every hour.']),
        ],
        math: ['Sau t giờ: (3 + 3t; 2 + 4t)', 'After t hours: (3 + 3t; 2 + 4t)'],
      },
      {
        id: 'ask',
        need: true,
        goal: true,
        text: ['Gọi B(x; y) là vị trí của tàu (trên mặt phẳng toạ độ) tại thời điểm sau khi tàu khởi hành 2 giờ. Tính giá trị của x · y.', 'Let B(x; y) be the position of the ship (on the coordinate plane) 2 hours after it leaves. Find the value of x · y.'],
        ask: ['Điều kiện nào cho ta điểm B?', 'Which condition gives the point B?'],
        options: [
          right('Vectơ AB = 2v', 'Vector AB = 2v', ['Đi 2 giờ từ A thì độ dời gấp đôi v.', 'After 2 hours from A, the displacement is twice v.']),
          wrong('Vectơ OB = 2v', 'Vector OB = 2v', ['Chỉ đúng nếu tàu xuất phát từ O. Tàu này xuất phát từ A.', 'True only if the ship started at O. This one starts at A.']),
          wrong('AB = 2', 'AB = 2', ['2 là số giờ, không phải quãng đường.', '2 is a number of hours, not a distance.']),
        ],
        math: ['Tìm x · y, biết vectơ AB = 2v', 'Find x · y, given vector AB = 2v'],
      },
    ],

    play: {
      name: ['Thời gian tàu chạy', 'Time sailed'],
      max: END,
      step: 0.05,
      snap: BEST,
      title: ['Tàu tới đâu sau 2 giờ?', 'Where is the ship after 2 hours?'],
      lead: ['Kéo thời gian cho tàu chạy. Để ý mỗi giờ tàu đi thêm đúng một vectơ v. Chốt khi tàu tới điểm B.', 'Drag the time to let the ship sail. Notice that each hour adds exactly one vector v. Lock in when the ship reaches B.'],
      lock: (t, num) => [`Chốt: B(${num(at(t)[0])}; ${num(at(t)[1])})`, `Lock in: B(${num(at(t)[0])}; ${num(at(t)[1])})`],
      read: (t, num) => [[`t = ${num(t)} giờ: tàu ở (${num(at(t)[0])}; ${num(at(t)[1])})`, `t = ${num(t)} h: the ship is at (${num(at(t)[0])}; ${num(at(t)[1])})`]],
      judge: (t, num) => (Math.abs(t - BEST) < 0.06 ? null : t < BEST ? [`Tàu mới chạy ${num(t)} giờ. Đề hỏi vị trí sau 2 giờ.`, `The ship has sailed for only ${num(t)} hours. The question is about 2 hours.`] : [`Tàu đã chạy ${num(t)} giờ, quá 2 giờ rồi. Lùi lại.`, `The ship has sailed for ${num(t)} hours, more than 2. Go back.`]),
      found: () => ['Bạn đã tìm ra trên hình: sau 2 giờ tàu ở B(9; 10). Giờ tính bằng giấy bút:', 'You found it on the picture: after 2 hours the ship is at B(9; 10). Now the calculation:'],
    },

    scene: {
      label: ['Mặt phẳng toạ độ có điểm xuất phát A, vectơ vận tốc và đường đi của tàu', 'The coordinate plane with the start A, the velocity vector and the path of the ship'],
      draw(d, e) {
        const { W, H, C, rgba, grow } = e;
        const k = grow('start');
        const small = W < 420;
        const size = small ? 13 : 15;
        const [mx, my] = [18, 20];
        const s = Math.min((W - 60) / mx, (H - 74) / my); // the same scale on both axes
        const [x0, y1] = [(W - mx * s) / 2 + 12, H - 42];
        const g = d.chart({ x0, x1: x0 + mx * s, y0: y1 - my * s, y1 }, { x: { max: mx, step: 3 }, y: { max: my, step: 2 }, xName: 'x', yName: 'y' });
        const P = ([x, y]) => [g.X(x), g.Y(y)];
        for (let x = 3; x <= mx; x += 3) d.line(g.X(x), g.Y(0), g.X(x), g.Y(my), C.faint);
        const arrow = (a, b, color, width) => {
          const [p, q] = [P(a), P(b)];
          const w = Math.atan2(q[1] - p[1], q[0] - p[0]);
          d.line(...p, ...q, color, width);
          for (const turn of [2.6, -2.6]) d.line(...q, q[0] + 10 * Math.cos(w + turn), q[1] + 10 * Math.sin(w + turn), color, width);
        };
        if (!k) return; // an empty coordinate plane until the first answer
        const v = grow('velocity');
        if (v) d.line(...P(A), ...P(at(END * v)), rgba(C.axis, 0.7), 1.5, [5, 5]);
        if (v) {
          // the two parts of v: 3 across and 4 up
          const [p, q] = [P(A), P(at(v))];
          d.line(...p, q[0], p[1], C.B, 2, [3, 3]);
          d.line(q[0], p[1], ...q, C.B, 2, [3, 3]);
          arrow(A, at(v), C.B, 3);
          if (v === 1) {
            d.text('3', (p[0] + q[0]) / 2, p[1] + 15, { size, align: 'center', mono: true, color: C.B });
            d.text('4', q[0] + 6, (p[1] + q[1]) / 2 + 5, { size, mono: true, color: C.B });
            d.text('v', (p[0] + q[0]) / 2 - 12, (p[1] + q[1]) / 2 - 4, { size: size + 1, align: 'center', color: C.B });
          }
        }
        const now = e.playing ? at(e.t) : A;
        if (e.playing) {
          for (let i = 1; i < Math.floor(e.t + 1e-9); i++) arrow(at(i), at(i + 1), C.B, 3); // one more v each full hour
          d.line(...P(A), ...P(now), rgba(C.A, 0.8), 3);
          d.line(...P(now), g.X(now[0]), g.Y(0), C.inter, 1.5, [4, 4]);
          d.line(...P(now), g.X(0), g.Y(now[1]), C.inter, 1.5, [4, 4]);
        }
        d.dot(...P(A), 5, C.text);
        d.text('A', P(A)[0] - 12, P(A)[1] - 5, { size, align: 'right' });
        if (e.solved) {
          d.dot(...P(at(BEST)), 5, C.yes);
          d.text('B(9; 10)', P(at(BEST))[0] - 14, P(at(BEST))[1] - 8, { size, align: 'right', color: C.yes });
        }
        const [p, q] = [P(now), P([now[0] + U[0], now[1] + U[1]])];
        e.ship(p, v ? Math.atan2(q[1] - p[1], q[0] - p[0]) * v : 0, C.A, k * (small ? 1 : 1.25));
      },
    },

    solve: [
      [['Vectơ AB = 2v = (6; 8)', 'Vector AB = 2v = (6; 8)'], ['Mỗi giờ tàu dời đi một vectơ v, nên 2 giờ là 2v.', 'Each hour moves the ship by v, so 2 hours give 2v.']],
      [['B(3 + 6; 2 + 8) = B(9; 10)', 'B(3 + 6; 2 + 8) = B(9; 10)'], ['Cộng độ dời vào toạ độ điểm xuất phát A.', 'Add the displacement to the coordinates of the start A.']],
      [['x · y = 9 · 10 = 90', 'x · y = 9 · 10 = 90'], ['Đề hỏi tích hai toạ độ, không hỏi điểm B.', 'The question asks for the product of the coordinates, not for B.']],
    ],
    pickAsk: ['Bạn sẽ ghi đáp án nào?', 'What do you write as the answer?'],
    pick: [
      wrong('48', '48', ['Đó là 6 · 8, tích hai toạ độ của vectơ AB. Bạn quên cộng điểm xuất phát A.', 'That is 6 · 8, from the vector AB. The start A was not added.']),
      wrong('19', '19', ['Đó là x + y. Đề hỏi tích x · y.', 'That is x + y. The question asks for the product x · y.']),
      right('90', '90', ['B(9; 10) nên x · y = 90.', 'B is (9; 10), so x · y = 90.']),
    ],
    extras: [
      {
        id: 'distance',
        t: BEST,
        ask: ['Trong 2 giờ đó tàu đi được bao nhiêu km?', 'How many kilometres did the ship cover in those 2 hours?'],
        line: ['AB = 2·√(3² + 4²) = 10 km', 'AB = 2·√(3² + 4²) = 10 km'],
        text: ['Quãng đường là độ dài của vectơ AB. Tốc độ của tàu là 5 km/h.', 'The distance is the length of the vector AB. The speed of the ship is 5 km/h.'],
      },
      {
        id: 'when',
        t: 4,
        ask: ['Sau mấy giờ thì tàu tới điểm (15; 18)?', 'After how many hours does the ship reach (15; 18)?'],
        line: ['3 + 3t = 15 và 2 + 4t = 18 ⇒ t = 4', '3 + 3t = 15 and 2 + 4t = 18 ⇒ t = 4'],
        text: ['Cả hai phương trình phải cho cùng một t. Nếu ra hai giá trị khác nhau thì tàu không đi qua điểm đó.', 'Both equations must give the same t. If they do not, the ship never passes that point.'],
      },
    ],
    facts: { A, U, BEST, END, at },
  });
})(typeof window !== 'undefined' ? window : globalThis);
