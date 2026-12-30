// A lamp on a fence, as near as possible to the duck house: the smallest value of a quadratic.
(function (root) {
  'use strict';

  const right = (vi, en, why) => ({ text: [vi, en], ok: true, why });
  const wrong = (vi, en, why) => ({ text: [vi, en], why });

  // metres, with A at the origin, AB along Ox and AD along Oy
  const [A, B, D, E, F] = [[0, 0], [70, 0], [0, 25], [5, 0], [55, 25]]; // F is the corner C
  const BEST = 3;
  const lamp = (h) => [5 + 2 * h, h]; // the point of EC at height h above AB
  const dist = (h) => Math.hypot(lamp(h)[0] - D[0], lamp(h)[1] - D[1]);
  // the angle DMC, in degrees
  const angle = (h) => {
    const [x, y] = lamp(h);
    const [a, b] = [[D[0] - x, D[1] - y], [2, 1]]; // towards D, and along the fence towards C
    return (Math.acos((a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b))) * 180) / Math.PI;
  };

  (root.Stories = root.Stories || []).push({
    id: 'duck',
    name: ['Chuồng vịt của ông Bình', 'Mr Bình’s duck house'],
    level: 3,
    frame: 'optimum',
    lessons: ['g10b16', 'g10b20'],
    skills: ['optimum', 'measure'],
    type: 'q-g10b20',
    layout: 'list',
    stages: ['read', 'build', 'play', 'solve'],
    plan: ['Sau đó ta quay lại từng câu để dựng mảnh đất, hàng rào và chuồng vịt. Đủ dữ kiện rồi, bạn dời cột đèn dọc hàng rào để tìm chỗ tốt nhất, rồi mới giải trên giấy.', 'Then we go back sentence by sentence to draw the land, the fence and the duck house. When everything is there, you move the lamp along the fence to find the best spot, then work it out on paper.'],

    text: [
      {
        id: 'land',
        need: true,
        text: ['Ông Bình có một mảnh đất hình thang ABCD vuông tại A và D với độ dài AB = 70 m, AD = 25 m, DC = 55 m.', 'Mr Bình has a piece of land shaped like a trapezium ABCD with right angles at A and D, where AB = 70 m, AD = 25 m and DC = 55 m.'],
        ask: ['Đặt gốc toạ độ tại A, tia Ox chứa B, tia Oy chứa D. Điểm C có toạ độ nào?', 'Put the origin at A, with B on Ox and D on Oy. What are the coordinates of C?'],
        options: [
          wrong('C(70; 25)', 'C(70; 25)', ['Khi đó DC = AB = 70 và mảnh đất là hình chữ nhật. Đề cho DC = 55.', 'Then DC = AB = 70 and the land would be a rectangle. The text says DC = 55.']),
          right('C(55; 25)', 'C(55; 25)', ['Từ D đi song song với AB một đoạn 55 m, nên C cao bằng D.', 'From D go 55 m parallel to AB, so C is as high as D.']),
          wrong('C(25; 55)', 'C(25; 55)', ['Ngược thứ tự: 55 là hoành độ, 25 là tung độ.', 'The order is swapped: 55 is x and 25 is y.']),
        ],
        math: ['A(0; 0), B(70; 0), C(55; 25), D(0; 25)', 'A(0; 0), B(70; 0), C(55; 25), D(0; 25)'],
      },
      {
        id: 'fence',
        need: true,
        text: ['Ông làm một hàng rào CE để chia mảnh đất làm 2 phần, một phần đào ao nuôi vịt (phần chứa điểm D) và một phần trồng rau (phần chứa điểm B). Điểm E nằm trên cạnh AB và cách đỉnh A một khoảng bằng 5 m.', 'He builds a fence CE that splits the land in two: one part becomes a duck pond (the part with D) and the other a vegetable garden (the part with B). The point E lies on the side AB, 5 m from A.'],
        ask: ['Đi dọc hàng rào từ E tới C, cứ xa AB thêm 1 m thì xa AD thêm mấy mét?', 'Walking along the fence from E to C, how much further from AD do you get for each extra metre from AB?'],
        options: [
          wrong('2,2 m', '2.2 m', ['Đó là 55 : 25, tính theo đoạn AC có sẵn trên hình. Hàng rào là CE, còn E chưa có trên hình: phải tự lấy trên AB, cách A 5 m.', 'That is 55 : 25, along the segment AC already in the figure. The fence is CE, and E is not in the figure yet: mark it yourself on AB, 5 m from A.']),
          wrong('0,5 m', '0.5 m', ['Ngược rồi: đó là 25 : 50, tức là xa AD thêm 1 m thì xa AB thêm 0,5 m.', 'The other way round: that is 25 : 50, the extra distance from AB for each metre from AD.']),
          right('2 m', '2 m', ['Từ E tới C: xa AD thêm 55 − 5 = 50 m, xa AB thêm 25 m. Tỉ số là 50 : 25 = 2.', 'From E to C you get 55 − 5 = 50 m further from AD and 25 m further from AB. The ratio is 50 : 25 = 2.']),
        ],
        math: ['E(5; 0). Điểm trên CE cách AB h mét: (5 + 2h; h)', 'E(5; 0). A point of CE at h metres from AB: (5 + 2h; h)'],
      },
      {
        id: 'house',
        need: true,
        text: ['Ở vị trí D, ông xây một chuồng nuôi vịt, đặt ổ lót giúp vịt đẻ trứng. Để vịt đẻ trứng nhiều và chất lượng thì cần nhiều ánh sáng (khoảng 14–17 giờ mỗi ngày).', 'At D he builds a duck house with nests for the eggs. To lay many good eggs, ducks need plenty of light (about 14–17 hours a day).'],
        ask: ['Câu này cho dữ kiện nào để tính?', 'Which fact here is used in the calculation?'],
        options: [
          wrong('Đèn sáng 14–17 giờ mỗi ngày', 'The lamp is on 14–17 hours a day', ['Chi tiết này chỉ để kể chuyện. Đề không hỏi gì về thời gian chiếu sáng.', 'That is only part of the story. Nothing is asked about how long the lamp is on.']),
          right('Chuồng vịt ở điểm D(0; 25)', 'The duck house is at D(0; 25)', ['Cả câu dài chỉ để lại một dữ kiện: vị trí cần được chiếu sáng.', 'The whole long sentence leaves one fact: the place that needs light.']),
          wrong('Chuồng vịt nằm trên hàng rào', 'The duck house is on the fence', ['D là một đỉnh của mảnh đất, không nằm trên CE.', 'D is a corner of the land. It is not on CE.']),
        ],
        math: ['Chuồng vịt: D(0; 25)', 'Duck house: D(0; 25)'],
      },
      {
        id: 'ask',
        need: true,
        goal: true,
        text: ['Trên hàng rào EC, ông Bình dự định lắp thêm một cột đèn chiếu sáng cho chuồng vịt (cột đèn thẳng hàng với E, C và nằm giữa E, C). Hỏi cột đèn phải cách cạnh AB một khoảng bao nhiêu để chuồng vịt nhận được lượng ánh sáng nhiều nhất?', 'On the fence EC, Mr Bình plans to add a lamp post to light the duck house (the post is in line with E and C and lies between them). How far from the side AB must the post be for the duck house to get the most light?'],
        ask: ['Gọi M là cột đèn. “Nhiều ánh sáng nhất” nghĩa là gì?', 'Let M be the lamp post. What does “the most light” mean?'],
        options: [
          wrong('M là trung điểm của EC', 'M is the midpoint of EC', ['Trung điểm cách D khoảng 32,5 m, còn ngay tại E chỉ cách 25,5 m. Trung điểm không có gì đặc biệt ở đây.', 'The midpoint is about 32.5 m from D, while E itself is only 25.5 m away. Nothing is special about the midpoint here.']),
          wrong('M gần cạnh AB nhất', 'M is as near to AB as possible', ['Khoảng cách tới AB là thứ đề hỏi. Còn ánh sáng mạnh hay yếu là do khoảng cách tới chuồng vịt.', 'The distance to AB is what is asked. How bright it is depends on the distance to the duck house.']),
          right('M gần chuồng vịt D nhất', 'M is as near to the duck house D as possible', ['Đèn càng gần thì chuồng càng sáng. Đề không nói thẳng điều này, bạn phải tự dịch ra.', 'The nearer the lamp, the brighter the house. The text never says this outright: you have to translate it.']),
        ],
        math: ['M(5 + 2h; h). Tìm h để DM ngắn nhất', 'M(5 + 2h; h). Find h so that DM is shortest'],
      },
    ],

    play: {
      name: ['Khoảng cách từ cột đèn tới AB', 'Distance from the lamp post to AB'],
      max: 25,
      step: 0.1,
      start: 15,
      snap: BEST,
      title: ['Đặt cột đèn ở đâu?', 'Where should the lamp go?'],
      lead: ['Kéo để dời cột đèn M dọc hàng rào. Để ý độ dài DM và góc giữa DM với hàng rào. Chốt khi M gần chuồng vịt nhất.', 'Drag to move the lamp post M along the fence. Watch the length DM and the angle it makes with the fence. Lock in when M is nearest to the duck house.'],
      lock: (h, num) => [`Chốt: cách AB ${num(h)} m`, `Lock in: ${num(h)} m from AB`],
      read: (h, num) => [[`Cách AB ${num(h)} m: DM = ${num(dist(h))} m`, `${num(h)} m from AB: DM = ${num(dist(h))} m`]],
      judge: (h, num) => {
        if (Math.abs(h - BEST) <= 0.3) return null;
        const a = num(angle(h), 0);
        return h > BEST ? [`DM = ${num(dist(h))} m, vẫn còn ngắn hơn được. Góc DMC đang là ${a}°. Dời đèn về phía E.`, `DM = ${num(dist(h))} m can still get shorter. The angle DMC is ${a}°. Move the lamp towards E.`] : [`DM = ${num(dist(h))} m, bạn đi quá rồi. Góc DMC đang là ${a}°. Dời đèn về phía C một chút.`, `DM = ${num(dist(h))} m: you went too far. The angle DMC is ${a}°. Move the lamp a little towards C.`];
      },
      found: () => ['Bạn đã tìm ra trên hình: DM ngắn nhất khi đèn cách AB 3 m, và lúc đó DM vuông góc với hàng rào. Giờ tính bằng giấy bút:', 'You found it on the picture: DM is shortest when the lamp is 3 m from AB, and then DM is perpendicular to the fence. Now the calculation:'],
    },

    scene: {
      label: ['Mảnh đất hình thang ABCD nhìn từ trên xuống, có hàng rào CE, chuồng vịt ở D và cột đèn M', 'The land ABCD from above, with the fence CE, the duck house at D and the lamp post M'],
      draw(d, e) {
        const { ctx, W, H, C, rgba, grow, num } = e;
        const k = grow('land');
        const small = W < 420;
        const size = small ? 12 : 14;
        const s = Math.min((W - (small ? 84 : 130)) / 70, (H - 110) / 25);
        const [ox, oy] = [(W - 70 * s) / 2 + (small ? 0 : 4), H / 2 + 12.5 * s + 4];
        const P = ([x, y]) => [ox + x * s, oy - y * s];
        const area = (points, color) => {
          ctx.fillStyle = color;
          ctx.beginPath();
          for (const q of points) ctx.lineTo(...P(q));
          ctx.fill();
        };
        const seg = (a, b, color, width, dash) => d.line(...P(a), ...P(b), color, width, dash);
        const name = (text, q, dx, dy, color = C.text) => d.text(text, P(q)[0] + dx, P(q)[1] + dy, { size: size + 1, align: 'center', color });
        const mid = (a, b, u = 0.5) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];

        const f = grow('fence');
        if (f) {
          area([A, E, F, D], rgba(C.A, 0.2 * f));
          area([E, B, F], rgba(C.yes, 0.2 * f));
        }
        // the figure printed in the exam: the land and the diagonal AC, without E
        for (const [a, b] of [[A, B], [B, F], [F, D], [D, A]]) seg(a, b, C.text, 2);
        if (k) {
          // the axes chosen in the first question
          for (const [end, text, dx, dy] of [[[70 + 7 * k, 0], 'x', 4, 16], [[0, 25 + 7 * k], 'y', 0, -6]]) {
            const [x, y] = P(end);
            seg(A, end, C.axis, 1.2);
            const back = text === 'x' ? [[-6, -4], [-6, 4]] : [[-4, 6], [4, 6]];
            for (const [bx, by] of back) d.line(x, y, x + bx, y + by, C.axis, 1.2);
            d.text(text, x + dx, y + dy, { size, align: 'center', color: C.axis });
          }
        }
        seg(A, F, rgba(C.axis, f ? 0.45 : 0.9), 1.5, f ? [4, 5] : []);
        for (const q of [A, B, F]) d.dot(...P(q), 4, C.text);
        name('A', A, -10, 18);
        name('B', B, 8, 18);
        name('C', F, 10, -8);
        name('D', D, small ? -16 : -20, -6);
        if (k === 1) {
          const len = (text, q, dx, dy, align = 'center') => d.text(text, P(q)[0] + dx, P(q)[1] + dy, { size, align, color: C.axis, mono: true });
          len('70 m', mid(A, B, 0.6), 0, 20);
          len('55 m', mid(D, F, 0.6), 0, -9);
          len(small ? '25' : '25 m', mid(A, D), -7, 5, 'right');
        }
        if (f) {
          seg(E, mid(E, F, f), C.B, 4);
          d.dot(...P(E), 5, C.B);
          name('E', E, 3, 19, C.B);
          const shown = e.extra === 'area';
          d.text(shown ? '750 m²' : e.tr(['ao vịt', 'pond']), ...P([28, 18]), { size, align: 'center', color: C.A });
          d.text(shown ? `${num(812.5)} m²` : e.tr(['vườn rau', 'garden']), ...P([48, 6]), { size, align: 'center', color: C.yes });
        }
        const h = grow('house');
        const m = lamp(e.t);
        if (e.playing) {
          // light fades with the distance
          const [x, y] = P(m);
          const glow = ctx.createRadialGradient(x, y, 0, x, y, 24 * s);
          glow.addColorStop(0, rgba(C.inter, 0.3));
          glow.addColorStop(1, rgba(C.inter, 0));
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(x, y, 24 * s, 0, 7);
          ctx.fill();
          const way = e.extra === 'triangles';
          if (!way) {
            seg(D, [0, m[1]], C.A, 2, [4, 4]);
            seg([0, m[1]], m, C.A, 2, [4, 4]);
          }
          seg(D, m, C.inter, 2.5);
          seg(m, [m[0], 0], C.no, 2, [4, 4]);
          const deg = angle(e.t);
          const square = Math.abs(deg - 90) < 0.6;
          // the angle DMC: a small square when it is right, an arc otherwise
          const [toC, toD] = [Math.atan2(-1, 2), Math.atan2(P(D)[1] - y, P(D)[0] - x)];
          const r = small ? 11 : 15;
          ctx.strokeStyle = square ? C.yes : C.text;
          ctx.lineWidth = 2;
          ctx.beginPath();
          if (square) {
            const [p, q] = [toC, toD].map((a) => [r * Math.cos(a), r * Math.sin(a)]);
            ctx.moveTo(x + p[0], y + p[1]);
            ctx.lineTo(x + p[0] + q[0], y + p[1] + q[1]);
            ctx.lineTo(x + q[0], y + q[1]);
          } else ctx.arc(x, y, r, toC, toD, true);
          ctx.stroke();
          d.dot(x, y, 7, C.inter);
          // under the land, so that it never covers the drawing
          d.text(`${e.tr(['góc', 'angle'])} DMC = ${num(deg, 0)}°   DM = ${num(dist(e.t), 1)} m`, W / 2, oy + 46, { size: size + 1, align: 'center', mono: true, color: square ? C.yes : C.text });
          d.text('M', x + 11, y + 17, { size: size + 1 });
        }
        if (e.extra === 'triangles') {
          seg(F, [55, 0], C.no, 2, [4, 4]);
          d.dot(...P([55, 0]), 4, C.no);
          name('H', [55, 0], 0, 19, C.no);
          // the same angle at E and at C
          const a = Math.atan2(1, 2);
          ctx.strokeStyle = C.no;
          ctx.lineWidth = 2;
          for (const [q, from, r] of [[E, -a, 14], [F, Math.PI - a, 9]]) {
            ctx.beginPath();
            ctx.arc(...P(q), r * s, from, from + a);
            ctx.stroke();
            const w = from + a / 2;
            d.text('α', P(q)[0] + (r + 3) * s * Math.cos(w), P(q)[1] + (r + 3) * s * Math.sin(w) + 5, { size, align: 'center', color: C.no });
          }
        }
        if (h) {
          const [x, y] = P(D);
          const r = (small ? 7 : 10) * h;
          // the house is brighter when the lamp is nearer
          ctx.fillStyle = e.playing ? C.inter : C.text;
          ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
          d.text(e.tr(['chuồng vịt', 'duck house']), x + r + 5, y - 10, { size });
        } else d.dot(...P(D), 4, C.text);
      },
    },

    solve: [
      [['DM² = (5 + 2h)² + (25 − h)²', 'DM² = (5 + 2h)² + (25 − h)²'], ['Gọi h là khoảng cách từ M tới AB, 0 < h < 25. M cách AD 5 + 2h và thấp hơn D 25 − h, rồi dùng định lí Pythagore.', 'Let h be the distance from M to AB, 0 < h < 25. M is 5 + 2h from AD and 25 − h below D, then use Pythagoras.']],
      [['DM² = 5h² − 30h + 650 = 5(h − 3)² + 605', 'DM² = 5h² − 30h + 650 = 5(h − 3)² + 605'], ['Khai triển, gom lại rồi viết thành bình phương. Đây là hàm số bậc hai theo h.', 'Expand, collect and complete the square. This is a quadratic function of h.']],
      [['DM² ≥ 605, dấu bằng khi h = 3', 'DM² ≥ 605, with equality when h = 3'], ['DM ngắn nhất khi DM² nhỏ nhất. h = 3 nằm giữa 0 và 25 nên M nằm giữa E và C.', 'DM is shortest when DM² is smallest. h = 3 is between 0 and 25, so M lies between E and C.']],
    ],
    ways: [
      {
        id: 'triangles',
        t: BEST,
        name: ['Tam giác vuông và tỉ số lượng giác', 'Right triangles and trigonometry'],
        lines: [
          [['DM ⟂ CE, kẻ CH ⟂ AB: CH = 25, EH = 55 − 5 = 50', 'DM ⟂ CE, draw CH ⟂ AB: CH = 25, EH = 55 − 5 = 50'], ['Đường ngắn nhất từ D tới hàng rào là đường vuông góc.', 'The shortest way from D to the fence is the perpendicular.']],
          [['EC = √(50² + 25²) = 25√5, sin α = 1/√5, cos α = 2/√5', 'EC = √(50² + 25²) = 25√5, sin α = 1/√5, cos α = 2/√5'], ['Tam giác CEH vuông tại H, α là góc CEH.', 'The triangle CEH has a right angle at H, and α is the angle CEH.']],
          [['Góc DCM = α ⇒ CM = 55·cos α = 22√5', 'Angle DCM = α ⇒ CM = 55·cos α = 22√5'], ['DC ∥ AB nên hai góc so le trong bằng nhau. Tam giác DMC vuông tại M.', 'DC ∥ AB, so the alternate angles are equal. The triangle DMC has a right angle at M.']],
          [['EM = 25√5 − 22√5 = 3√5 ⇒ d(M, AB) = 3√5·sin α = 3', 'EM = 25√5 − 22√5 = 3√5 ⇒ d(M, AB) = 3√5·sin α = 3'], ['Trong tam giác vuông có cạnh huyền EM, khoảng cách tới AB là cạnh đối của góc α.', 'In the right triangle with hypotenuse EM, the distance to AB is the side opposite α.']],
        ],
      },
      {
        id: 'line',
        t: BEST,
        name: ['Phương trình đường thẳng', 'Equations of lines'],
        lines: [
          [['EC = (50; 25) cùng phương (2; 1) ⇒ CE: x − 2y − 5 = 0', 'EC = (50; 25) is parallel to (2; 1) ⇒ CE: x − 2y − 5 = 0'], ['Đường thẳng qua E(5; 0) có vectơ chỉ phương (2; 1).', 'The line through E(5; 0) with direction vector (2; 1).']],
          [['DM ⟂ CE ⇒ DM: 2x + y − 25 = 0', 'DM ⟂ CE ⇒ DM: 2x + y − 25 = 0'], ['DM ngắn nhất khi M là hình chiếu của D trên CE. Vectơ chỉ phương (2; 1) của CE là vectơ pháp tuyến của DM.', 'DM is shortest when M is the foot of the perpendicular from D to CE. The direction vector (2; 1) of CE is a normal vector of DM.']],
          [['x − 2y − 5 = 0 và 2x + y − 25 = 0 ⇒ M(11; 3)', 'x − 2y − 5 = 0 and 2x + y − 25 = 0 ⇒ M(11; 3)'], ['M là giao điểm của CE và DM. Vì 5 < 11 < 55 nên M nằm giữa E và C.', 'M is where CE and DM meet. Since 5 < 11 < 55, M lies between E and C.']],
          [['d(M, AB) = 3', 'd(M, AB) = 3'], ['AB nằm trên trục Ox nên khoảng cách từ M tới AB chính là tung độ của M.', 'AB lies on Ox, so the distance from M to AB is the y-coordinate of M.']],
        ],
      },
    ],
    pickAsk: ['Bạn sẽ ghi đáp án nào?', 'What do you write as the answer?'],
    pick: [
      wrong('11 m', '11 m', ['11 là hoành độ của M, tức là khoảng cách tới cạnh AD.', '11 is the x-coordinate of M, which is its distance to AD.']),
      wrong('Khoảng 24,6 m', 'About 24.6 m', ['Đó là DM, khoảng cách từ đèn tới chuồng vịt. Đề hỏi khoảng cách tới cạnh AB.', 'That is DM, from the lamp to the duck house. The question asks for the distance to AB.']),
      right('3 m', '3 m', ['Tung độ của M(11; 3) là 3. Bước cuối luôn là đọc lại xem đề hỏi khoảng cách nào.', 'The y-coordinate of M(11; 3) is 3. The last step is always to reread which distance is asked for.']),
    ],
    extras: [
      {
        id: 'direct',
        ask: ['Chuồng vịt cách hàng rào bao xa?', 'How far is the duck house from the fence?'],
        line: ['DM = √605 = 11√5 ≈ 24,6 m', 'DM = √605 = 11√5 ≈ 24.6 m'],
        text: ['Đây chính là giá trị nhỏ nhất vừa tìm được. Ai đã học phương trình đường thẳng có thể dùng ngay công thức khoảng cách từ D tới CE.', 'This is the smallest value just found. If you know equations of lines, the distance formula from D to CE gives it at once.'],
      },
      {
        id: 'area',
        ask: ['Ao vịt và vườn rau rộng bao nhiêu?', 'How large are the pond and the garden?'],
        line: ['S(AECD) = (5 + 55)·25/2 = 750 m², S(EBC) = 65·25/2 = 812,5 m²', 'S(AECD) = (5 + 55)·25/2 = 750 m², S(EBC) = 65·25/2 = 812.5 m²'],
        text: ['Ao là hình thang vuông, vườn là tam giác có đáy EB = 70 − 5 = 65 m.', 'The pond is a right trapezium. The garden is a triangle with base EB = 70 − 5 = 65 m.'],
      },
    ],
    facts: { A, B, C: F, D, E, BEST, lamp, dist, angle },
  });
})(typeof window !== 'undefined' ? window : globalThis);
