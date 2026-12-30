// An aircraft enters the region seen by a radar: a line meets a sphere. Distances in km.
(function (root) {
  'use strict';

  const right = (vi, en, why) => ({ text: [vi, en], ok: true, why });
  const wrong = (vi, en, why) => ({ text: [vi, en], why });

  const A = [-688, -185, 8];
  const U = [91, 75, 0];
  const R = 417;
  const [ENTER, LEAVE, END] = [3, 8, 9.5];
  const at = (t) => A.map((x, k) => x + U[k] * t);
  const dist = (t) => Math.hypot(...at(t));
  const seen = (t) => dist(t) <= R + 1e-6;

  (root.Stories = root.Stories || []).push({
    id: 'radar',
    name: ['Trạm radar', 'The radar'],
    level: 2,
    frame: 'meet',
    lessons: ['g12b17', 'g12b15'],
    skills: ['position', 'vector'],
    type: 'q-g12b17',
    layout: 'list',
    stages: ['read', 'build', 'play', 'solve'],
    plan: ['Sau đó ta quay lại từng câu. Mỗi câu thêm một thứ vào cảnh 3D. Cảnh đủ rồi, bạn cho máy bay bay để tìm đáp án, rồi mới giải trên giấy.', 'Then we go back sentence by sentence. Each one adds something to the 3D scene. When it is complete, you fly the aircraft to find the answer, then work it out on paper.'],

    text: [
      {
        id: 'tower',
        need: true,
        text: ['Trong không gian Oxyz, mỗi đơn vị trên trục ứng với 1 km, đài kiểm soát không lưu đặt tại gốc toạ độ.', 'In space Oxyz, one unit on each axis is 1 km, and the control tower stands at the origin.'],
        ask: ['Đài kiểm soát sẽ hiện ra trong hình là gì?', 'What will the control tower be in the picture?'],
        options: [
          right('Một điểm', 'A point', ['So với hàng trăm km thì cả toà nhà chỉ là một chấm: điểm O.', 'Next to hundreds of km a whole building is just a dot: the point O.']),
          wrong('Một đường thẳng', 'A line', ['Đài đứng yên một chỗ, không kéo dài về hướng nào.', 'The tower stays in one place and extends in no direction.']),
          wrong('Một mặt phẳng', 'A plane', ['Mặt đất mới giống mặt phẳng. Câu này nói về vị trí của đài.', 'The ground is like a plane. This sentence is about where the tower is.']),
        ],
        math: ['O(0; 0; 0)', 'O(0; 0; 0)'],
      },
      {
        id: 'sphere',
        need: true,
        text: ['Máy bay nào cách đài không quá 417 km sẽ hiện trên màn hình radar.', 'Any aircraft at most 417 km from the tower appears on the radar screen.'],
        ask: ['Ranh giới của vùng radar nhìn thấy là hình gì?', 'What shape is the boundary of the region the radar can see?'],
        options: [
          wrong('Đường tròn tâm O', 'A circle with centre O', ['Đường tròn chỉ đúng khi mọi thứ nằm trên mặt đất. Máy bay còn có độ cao.', 'A circle works only if everything is on the ground. Aircraft also have a height.']),
          right('Mặt cầu tâm O', 'A sphere with centre O', ['“Cách O đúng 417 km” trong không gian là mặt cầu. Chữ “không quá” lấy cả phần bên trong.', '“Exactly 417 km from O” in space is a sphere. “At most” also takes in the inside.']),
          wrong('Mặt phẳng cách O 417 km', 'A plane 417 km from O', ['Trên mặt phẳng đó có những điểm cách O rất xa, không phải điểm nào cũng cách O 417 km.', 'Points of that plane can be very far from O; they are not all 417 km away.']),
        ],
        math: ['(S): x² + y² + z² = 417²', '(S): x² + y² + z² = 417²'],
      },
      {
        id: 'plane',
        need: true,
        text: ['Một máy bay đang ở vị trí A(−688; −185; 8).', 'An aircraft is now at A(−688; −185; 8).'],
        ask: ['Lúc này radar đã thấy máy bay chưa?', 'Can the radar see it yet?'],
        options: [
          wrong('Rồi, vì máy bay chỉ cao 8 km', 'Yes, it is only 8 km high', ['Phải tính khoảng cách tới đài, không chỉ độ cao.', 'What counts is the distance to the tower, not just the height.']),
          right('Chưa, vì OA > 417', 'No, because OA > 417', ['OA = √(688² + 185² + 8²) ≈ 712 km, nên A nằm ngoài mặt cầu.', 'OA = √(688² + 185² + 8²) ≈ 712 km, so A is outside the sphere.']),
          wrong('Không đủ dữ kiện', 'Not enough information', ['Có đủ: biết toạ độ của O và A là tính được OA.', 'There is enough: the coordinates of O and A give OA.']),
        ],
        math: ['A(−688; −185; 8), OA ≈ 712', 'A(−688; −185; 8), OA ≈ 712'],
      },
      {
        id: 'path',
        need: true,
        text: ['Máy bay chuyển động theo đường thẳng d có vectơ chỉ phương u = (91; 75; 0), hướng về phía đài kiểm soát.', 'It flies along a line d with direction vector u = (91; 75; 0), heading towards the tower.'],
        ask: ['Đường bay d là đường nào?', 'Which line is the flight path d?'],
        options: [
          wrong('Đường thẳng OA, vì máy bay hướng về đài', 'Line OA, because it heads towards the tower', ['Bẫy hay gặp. AO = (688; 185; −8) không cùng phương với u, nên d không đi qua O. “Hướng về phía đài” chỉ nói máy bay đang lại gần.', 'A common trap. AO = (688; 185; −8) is not parallel to u, so d misses O. “Towards the tower” only says it is getting closer.']),
          wrong('Đường thẳng qua O, phương u', 'The line through O with direction u', ['Phương đúng rồi, nhưng máy bay xuất phát từ A chứ không từ O.', 'The direction is right, but the aircraft starts from A, not from O.']),
          right('Đường thẳng qua A, phương u', 'The line through A with direction u', ['Thành phần z của u bằng 0, nên máy bay luôn cao 8 km.', 'The z part of u is 0, so the aircraft stays 8 km high.']),
        ],
        aside: ['Hình vẽ đúng tỉ lệ: 8 km rất nhỏ so với 417 km nên máy bay gần như sát mặt sàn. Thử nhìn từ trên và nhìn ngang.', 'The scene is drawn to scale: 8 km is tiny next to 417 km, so the aircraft almost touches the floor. Try the top and side views.'],
        math: ['d: x = −688 + 91t, y = −185 + 75t, z = 8', 'd: x = −688 + 91t, y = −185 + 75t, z = 8'],
      },
      {
        id: 'question',
        need: true,
        text: ['Tìm toạ độ vị trí sớm nhất mà máy bay xuất hiện trên màn hình radar.', 'Find the coordinates of the earliest position at which the aircraft appears on the radar screen.'],
        ask: ['Nhìn hình: phải tìm điểm nào?', 'Look at the picture: which point must you find?'],
        options: [
          wrong('Điểm của d gần O nhất', 'The point of d nearest to O', ['Đó là lúc máy bay gần đài nhất. radar đã thấy nó từ trước đó.', 'That is when it is nearest to the tower. The radar saw it before that.']),
          wrong('Giao điểm của d với mặt đất', 'Where d meets the ground', ['Máy bay luôn cao 8 km nên không chạm mặt đất.', 'It stays 8 km high and never meets the ground.']),
          right('Giao điểm đầu tiên của d với mặt cầu', 'The first point where d meets the sphere', ['Vừa chạm mặt cầu là vừa đủ 417 km: radar bắt đầu thấy.', 'Touching the sphere means exactly 417 km away: the radar starts to see it.']),
        ],
        math: ['Tìm M: giao điểm đầu tiên của d và (S)', 'Find M: the first common point of d and (S)'],
      },
    ],

    play: {
      name: ['Giá trị của t', 'Value of t'],
      max: END,
      step: 0.05,
      snap: ENTER,
      title: ['Khi nào radar thấy máy bay lần đầu?', 'When does the radar first see it?'],
      lead: ['Kéo t để máy bay đi dọc d, để ý khoảng cách tới đài. Chốt đúng lúc nó vừa xuất hiện.', 'Drag t to move the aircraft along d and watch its distance to the tower. Lock in the moment it first appears.'],
      lock: (t, num) => [`Chốt: thấy lần đầu ở t = ${num(t)}`, `First seen at t = ${num(t)}`],
      read: (t, num) => {
        const d = Math.round(dist(t));
        return seen(t) ? [[`t = ${num(t)}: OM = ${d} km ≤ 417, đang thấy`, `t = ${num(t)}: OM = ${d} km ≤ 417, on screen`], true] : [[`t = ${num(t)}: OM = ${d} km > 417, chưa thấy`, `t = ${num(t)}: OM = ${d} km > 417, not seen`], false];
      },
      judge: (t) => {
        const d = Math.round(dist(t));
        if (Math.abs(t - ENTER) <= 0.1) return null;
        if (t < ENTER) return [`Máy bay còn cách đài ${d} km. Bay tiếp đi.`, `It is still ${d} km from the tower. Fly on.`];
        if (t <= LEAVE) return [`Máy bay chỉ còn cách đài ${d} km, radar đã thấy từ trước rồi. Lùi lại.`, `It is ${d} km away, so the radar has seen it for a while. Go back.`];
        return ['Máy bay đã ra khỏi vùng. Lùi về chỗ nó đi vào.', 'It has already left the region. Go back to where it entered.'];
      },
      found: () => ['Bạn đã tìm ra trên hình: máy bay vào vùng ở t = 3. Giờ tính bằng giấy bút:', 'You found it on the picture: it enters at t = 3. Now the calculation:'],
    },

    scene: {
      label: ['Cảnh 3D của bài toán trạm radar', '3D scene of the radar problem'],
      space: {
        k: 0.01, // one unit of the drawing is 100 km
        cam: [60, 28], // as in textbooks: Ox towards the reader on the left, Oy right, Oz up
        ground: [-520, 520, -520, 520],
        fit: [A, at(END), ...[-R, R].flatMap((k) => [[k, 0, 0], [0, k, 0], [0, 0, k]])],
      },
      draw(d, e) {
        const { C, V, pt, grow } = e;
        const O = [0, 0, 0];
        const r = R * 0.01;
        const on = seen(e.t);
        if (grow('tower')) {
          d.dot3(O, C.inter, 7 * grow('tower'));
          d.label3(O, e.tr(['O (đài)', 'O (tower)']), C.inter);
        }
        if (grow('sphere')) {
          const size = r * grow('sphere');
          d.sphere3(O, size, C.A);
          if (!e.still) d.path3([O, [size * Math.cos(e.time), size * Math.sin(e.time), 0]], C.yes, 2, { faint: true, plain: true });
          if (grow('sphere') === 1 && !e.playing) d.label3([0, 0, r], '417 km', C.A);
        }
        if (grow('path')) {
          d.path3([pt(A), pt(at(END * grow('path')))], C.B, 2.5, { arrow: true });
          if (grow('path') === 1) d.label3(pt(at(END)), 'd', C.B);
        }
        if (grow('plane')) {
          d.label3(pt(A), 'A', C.text);
          e.icon('aircraft', at(e.t), U, e.playing ? (on ? C.yes : C.no) : C.text, grow('plane'));
        }
        if (e.playing) {
          d.dot3(pt(A), C.text, 4);
          d.seg3(O, pt(at(e.t)), on ? C.yes : C.no, 2, [6, 5]);
          if (on && !e.still) e.ping(at(e.t), C.yes);
        }
        if (e.solved) {
          d.dot3(pt(at(ENTER)), C.inter, 6);
          d.label3(pt(at(ENTER)), 'M', C.inter);
          d.dot3(pt(at(LEAVE)), C.text, 5);
          d.label3(pt(at(LEAVE)), 'N', C.text);
        }
        if (e.extra === 'inside') d.path3([pt(at(ENTER)), pt(at(LEAVE))], C.inter, 5, { edge: true });
        if (e.extra === 'nearest') {
          const h = pt(at(5.5));
          d.seg3(O, h, C.inter, 3);
          d.angle3(h, V.scale(h, -1), U);
          d.label3(h, 'H', C.inter);
        }
      },
    },

    solve: [
      ['(−688 + 91t)² + (−185 + 75t)² + 8² = 417²', ['Thay x, y, z của d vào phương trình mặt cầu.', 'Put x, y, z of d into the equation of the sphere.']],
      ['13906t² − 152966t + 333744 = 0', ['Khai triển và gom lại.', 'Expand and collect.']],
      [['t² − 11t + 24 = 0 ⇔ t = 3 hoặc t = 8', 't² − 11t + 24 = 0 ⇔ t = 3 or t = 8'], ['Chia cho 13906. Hai nghiệm vì d cắt mặt cầu tại hai điểm.', 'Divide by 13906. Two roots, because d meets the sphere twice.']],
    ],
    pickAsk: ['Có hai giá trị t. Giá trị nào trả lời câu hỏi?', 'Two values of t. Which one answers the question?'],
    pick: [
      right('t = 3, M(−415; 40; 8)', 't = 3, M(−415; 40; 8)', ['Máy bay đi từ t = 0, nên gặp t = 3 trước. Đây là lúc vào vùng radar.', 'It starts at t = 0, so it reaches t = 3 first. That is where it enters the region.']),
      wrong('t = 8, N(40; 415; 8)', 't = 8, N(40; 415; 8)', ['Đây là lúc máy bay ra khỏi vùng, tức là vị trí cuối cùng còn thấy.', 'That is where it leaves: the last position still seen.']),
      wrong('Cả hai điểm', 'Both points', ['Đề hỏi “sớm nhất” nên chỉ lấy một điểm.', 'The question says “earliest”, so only one point counts.']),
    ],
    extras: [
      {
        id: 'inside',
        t: LEAVE,
        ask: ['Máy bay bay bao nhiêu km trong vùng radar?', 'How many km does it fly inside the region?'],
        line: ['MN = (8 − 3)·|u| = 5√13906 ≈ 590 km', 'MN = (8 − 3)·|u| = 5√13906 ≈ 590 km'],
        text: ['Độ dài phần đường bay nằm trong mặt cầu.', 'The length of the path inside the sphere.'],
      },
      {
        id: 'nearest',
        t: 5.5,
        ask: ['Lúc gần nhất, máy bay cách đài bao nhiêu km?', 'How close to the tower does it get?'],
        line: ['OH ⊥ d ⇒ t = 5,5 ⇒ OH ≈ 295 km', 'OH ⊥ d ⇒ t = 5.5 ⇒ OH ≈ 295 km'],
        text: ['H là chân đường vuông góc hạ từ O, đúng chính giữa M và N.', 'H is the foot of the perpendicular from O, exactly halfway between M and N.'],
      },
    ],

    facts: { A, U, R, ENTER, LEAVE, END, at, dist },
  });
})(typeof window !== 'undefined' ? window : globalThis);
