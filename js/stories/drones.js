// Two drones whose paths cross but who never meet: the smallest distance over time.
(function (root) {
  'use strict';

  const right = (vi, en, why) => ({ text: [vi, en], ok: true, why });
  const wrong = (vi, en, why) => ({ text: [vi, en], why });

  const [A, U] = [[0, 0, 20], [3, 4, 1]];
  const [B, W] = [[90, 40, 50], [-3, 4, -1]];
  const [BEST, END] = [15, 24];
  const [ONE, TWO] = [20, 10]; // when each drone passes the point where the paths cross
  const go = (p, v) => (t) => p.map((x, k) => x + v[k] * t);
  const one = go(A, U);
  const two = go(B, W);
  const gap = (t, late = 0) => Math.hypot(...one(t).map((x, k) => x - two(Math.max(0, t - late))[k]));
  const CROSS = one(ONE);

  (root.Stories = root.Stories || []).push({
    id: 'drones',
    name: ['Hai drone giao hàng', 'Two delivery drones'],
    level: 3,
    frame: 'optimum',
    lessons: ['g12b5', 'g12b7'],
    skills: ['optimum', 'vector', 'measure'],
    type: 'minmax',
    layout: 'list',
    stages: ['read', 'build', 'play', 'solve'],
    plan: ['Sau đó ta quay lại từng câu để dựng đường bay. Cảnh đủ rồi, bạn cho hai drone bay thử để tìm đáp án, rồi mới giải trên giấy.', 'Then we go back sentence by sentence to build the flight paths. When the scene is complete, you fly both drones to find the answer, then work it out on paper.'],

    text: [
      {
        id: 'one',
        need: true,
        text: ['Trong không gian Oxyz (đơn vị trên trục là mét), drone thứ nhất xuất phát từ A(0; 0; 20). Mỗi giây vị trí của nó thay đổi theo vectơ u = (3; 4; 1).', 'In space Oxyz (units in metres), the first drone starts from A(0; 0; 20). Every second its position changes by the vector u = (3; 4; 1).'],
        ask: ['Sau t giây, drone thứ nhất ở đâu?', 'Where is the first drone after t seconds?'],
        options: [
          wrong('(3; 4; 1)', '(3; 4; 1)', ['Đó là độ dời trong 1 giây, chưa phải vị trí.', 'That is how far it moves in one second, not where it is.']),
          right('(3t; 4t; 20 + t)', '(3t; 4t; 20 + t)', ['Điểm xuất phát cộng với t lần vectơ u. Ở đây t là thời gian thật.', 'The starting point plus t times u. Here t is real time.']),
          wrong('(3t; 4t; 20t)', '(3t; 4t; 20t)', ['Độ cao bắt đầu từ 20 và mỗi giây tăng 1, nên là 20 + t.', 'The height starts at 20 and grows by 1 each second: 20 + t.']),
        ],
        math: ['M(3t; 4t; 20 + t)', 'M(3t; 4t; 20 + t)'],
      },
      {
        id: 'two',
        need: true,
        text: ['Cùng lúc đó, drone thứ hai xuất phát từ B(90; 40; 50), mỗi giây thay đổi vị trí theo vectơ v = (−3; 4; −1).', 'At the same moment the second drone starts from B(90; 40; 50) and moves by the vector v = (−3; 4; −1) every second.'],
        ask: ['Hai đường bay cắt nhau tại C(60; 80; 40). Hai drone có va vào nhau không?', 'The two paths cross at C(60; 80; 40). Do the drones collide?'],
        options: [
          wrong('Có, vì đường bay cắt nhau', 'Yes, because the paths cross', ['Bẫy hay gặp. Đường bay cắt nhau chưa đủ, hai drone còn phải tới đó cùng lúc.', 'A common trap. Crossing paths are not enough: both must be there at the same time.']),
          right('Không, vì tới đó vào hai lúc khác nhau', 'No, they get there at different times', ['Drone thứ nhất tới sau 20 giây, drone thứ hai chỉ mất 10 giây.', 'The first drone arrives after 20 seconds, the second after only 10.']),
          wrong('Không, vì hai đường chéo nhau', 'No, because the paths are skew', ['Hai đường này có điểm chung (60; 80; 40) nên không chéo nhau.', 'These paths share the point (60; 80; 40), so they are not skew.']),
        ],
        math: ['N(90 − 3t; 40 + 4t; 50 − t)', 'N(90 − 3t; 40 + 4t; 50 − t)'],
      },
      {
        id: 'ask',
        need: true,
        goal: true,
        text: ['Hỏi trong lúc bay, khoảng cách nhỏ nhất giữa hai drone là bao nhiêu mét?', 'While they fly, what is the smallest distance between the two drones, in metres?'],
        ask: ['Phải tìm gì?', 'What must you find?'],
        options: [
          wrong('Khoảng cách giữa hai đường thẳng', 'The distance between the two lines', ['Hai đường cắt nhau nên khoảng cách đó bằng 0, nhưng hai drone không gặp nhau.', 'The lines cross, so that distance is 0, yet the drones never meet.']),
          wrong('Độ dài AB', 'The length AB', ['Đó là khoảng cách lúc xuất phát. Sau đó nó thay đổi.', 'That is the distance at the start. It changes afterwards.']),
          right('Giá trị nhỏ nhất của MN khi t thay đổi', 'The smallest value of MN as t varies', ['Ở cùng một thời điểm t, đo khoảng cách MN, rồi tìm lúc nó nhỏ nhất.', 'Measure MN at the same moment t, then find when it is smallest.']),
        ],
        math: ['Tìm: giá trị nhỏ nhất của MN(t)', 'Find: the minimum of MN(t)'],
      },
    ],

    play: {
      name: ['Thời gian bay', 'Flight time'],
      max: END,
      step: 0.1,
      snap: BEST,
      title: ['Khi nào hai drone gần nhau nhất?', 'When are the drones closest?'],
      lead: ['Kéo thời gian cho hai drone cùng bay, để ý đoạn nối giữa chúng. Chốt lúc nó ngắn nhất.', 'Drag the time to fly both drones and watch the segment between them. Lock in when it is shortest.'],
      lock: (t, num) => [`Chốt: gần nhất ở giây ${num(t)}`, `Closest at second ${num(t)}`],
      read: (t, num, state) => (state.extra === 'late' ? [[`t = ${num(t)} giây: MN = ${num(gap(t, 10), 1)} m`, `t = ${num(t)} s: MN = ${num(gap(t, 10), 1)} m`]] : [[`t = ${num(t)} giây: MN = ${num(gap(t), 1)} m`, `t = ${num(t)} s: MN = ${num(gap(t), 1)} m`]]),
      judge: (t, num) => {
        if (Math.abs(t - BEST) <= 0.5) return null;
        return t < BEST ? [`Ở giây ${num(t)}, hai drone vẫn đang lại gần nhau. Bay tiếp đi.`, `At second ${num(t)} they are still getting closer. Fly on.`] : [`Ở giây ${num(t)}, hai drone đã bay xa nhau ra rồi. Lùi lại.`, `At second ${num(t)} they are already moving apart. Go back.`];
      },
      found: () => ['Bạn đã tìm ra trên hình: gần nhất ở giây thứ 15. Giờ tính bằng giấy bút:', 'You found it on the picture: closest at second 15. Now the calculation:'],
    },

    scene: {
      label: ['Cảnh 3D hai drone và đường bay', '3D scene of the two drones and their paths'],
      space: {
        k: 0.05, // one unit of the drawing is 20 m
        cam: [45, 30],
        ground: [-10, 100, -10, 145],
        fit: [A, B, one(END), two(END), [0, 0, 0], [90, 0, 0], [0, 140, 0]],
      },
      draw(d, e) {
        const { C, pt, grow } = e;
        const late = e.extra === 'late' ? 10 : 0;
        const [p, q] = [one(e.t), two(Math.max(0, e.t - late))];
        const path = (f, id, color, name, from, start) => {
          if (!grow(id)) return;
          d.path3([pt(from), pt(f(END * grow(id)))], color, 2.5, { arrow: true });
          d.dot3(pt(from), color, 4);
          d.label3(pt(from), start, color);
          if (grow(id) === 1) d.label3(pt(f(END)), name, color);
        };
        path(one, 'one', C.A, 'd₁', A, 'A');
        path(two, 'two', C.B, 'd₂', B, 'B');
        if (grow('two') === 1) {
          d.dot3(pt(CROSS), C.text, 4);
          d.label3(pt(CROSS), 'C', C.text);
        }
        if (grow('one')) {
          d.drop3(pt(p));
          e.icon('drone', p, U, C.A, grow('one'));
        }
        if (grow('two')) {
          d.drop3(pt(q));
          e.icon('drone', q, W, C.B, grow('two'));
        }
        if (!e.playing) return;
        const hit = Math.hypot(...p.map((x, k) => x - q[k])) < 1;
        d.seg3(pt(p), pt(q), C.inter, 3);
        if (hit && !e.still) e.ping(p, C.no);
      },
    },

    solve: [
      ['MN² = (90 − 6t)² + 40² + (30 − 2t)²', ['Lấy toạ độ N trừ toạ độ M, ở cùng thời điểm t.', 'Subtract the coordinates of M from those of N, at the same t.']],
      ['MN² = 40t² − 1200t + 10600', ['Khai triển và gom lại, được một tam thức bậc hai theo t.', 'Expand and collect: a quadratic in t.']],
      ['MN² = 40(t − 15)² + 1600 ≥ 1600', ['Nhỏ nhất khi t = 15. Tìm min của MN² rồi mới lấy căn.', 'Smallest when t = 15. Minimise MN² first, then take the root.']],
    ],
    pickAsk: ['Bạn sẽ ghi đáp án nào?', 'What do you write as the answer?'],
    pick: [
      wrong('0 m', '0 m', ['0 là khoảng cách giữa hai đường bay, không phải giữa hai drone.', '0 is the distance between the paths, not between the drones.']),
      wrong('15 m', '15 m', ['15 là thời điểm (giây) hai drone gần nhau nhất.', '15 is the moment, in seconds, when they are closest.']),
      wrong('1600 m', '1600 m', ['1600 là MN². Còn phải lấy căn.', '1600 is MN². You still need the root.']),
      right('40 m', '40 m', ['√1600 = 40, đạt được ở giây thứ 15.', '√1600 = 40, reached at second 15.']),
    ],
    extras: [
      {
        id: 'rule',
        t: BEST,
        ask: ['Quy định hai drone phải cách nhau ít nhất 30 m. Có vi phạm không?', 'Drones must stay at least 30 m apart. Is the rule broken?'],
        line: ['MN ≥ 40 > 30: không vi phạm', 'MN ≥ 40 > 30: the rule is kept'],
        text: ['Chỉ cần kiểm tra giá trị nhỏ nhất, không cần thử từng thời điểm.', 'Checking the minimum is enough; there is no need to try every moment.'],
      },
      {
        id: 'late',
        t: ONE,
        ask: ['Nếu drone thứ hai xuất phát muộn 10 giây thì sao?', 'What if the second drone starts 10 seconds late?'],
        line: ['Cả hai tới (60; 80; 40) ở giây 20: va chạm!', 'Both reach (60; 80; 40) at second 20: they collide!'],
        text: ['Đường bay y như cũ, chỉ khác thời gian. Vì vậy bài chuyển động phải luôn để ý t. Kéo thử để xem.', 'The paths are the same, only the timing changed. With moving objects, always keep an eye on t. Drag to see it.'],
      },
    ],
    facts: { one, two, gap, CROSS, ONE, TWO, BEST, END },
  });
})(typeof window !== 'undefined' ? window : globalThis);
