// The radius of an old well from a broken arc: the law of sines.
(function (root) {
  'use strict';

  const right = (vi, en, why) => ({ text: [vi, en], ok: true, why });
  const wrong = (vi, en, why) => ({ text: [vi, en], why });

  const [BC, DEG, END] = [3.2, 15, 170];
  const rad = (a) => (a * Math.PI) / 180;
  const R = BC / (2 * Math.sin(rad(DEG)));
  // the well is centred at the origin; A and C are level, as in the exam figure
  const at = (deg) => [R * Math.cos(rad(deg)), R * Math.sin(rad(deg))];
  const c = 33;
  const [PB, PC] = [at(c + 2 * DEG), at(c)];
  // A slides t degrees round the well, away from where it was measured
  const START = 180 - c;
  const slide = (t) => at(START + t);
  const BEST = c + 2 * DEG + 180 - START; // AB is a diameter
  const OTHER = c + 180 - START; // AC is a diameter
  const angleC = (t) => (START + t - c - 2 * DEG) / 2;

  (root.Stories = root.Stories || []).push({
    id: 'well',
    name: ['Giếng nước cổ', 'The old well'],
    topic: 'history',
    level: 2,
    grade: 10,
    frame: 'sines',
    lesson: 'visualize.html#g10b6',
    layout: 'list',
    stages: ['read', 'build', 'play', 'solve'],
    plan: ['Sau đó ta quay lại từng câu để vẽ phần giếng còn lại và các số đo. Đủ dữ kiện rồi, bạn cho điểm A chạy quanh miệng giếng để thấy công thức từ đâu ra, rồi mới giải trên giấy.', 'Then we go back sentence by sentence to draw what is left of the well and the measurements. When everything is there, you slide the point A round the well to see where the formula comes from, then work it out on paper.'],

    text: [
      {
        id: 'arc',
        need: true,
        text: ['Một giếng nước cổ xây bằng đá ong hình tròn khi được tìm thấy chỉ còn lại một phần là một cung tròn.', 'An old round well built of laterite was found with only a part of it left: an arc of a circle.'],
        ask: ['Chỉ còn một cung thì có tìm được bán kính không?', 'Can the radius be found from an arc alone?'],
        options: [
          wrong('Không, phải có cả vòng tròn', 'No, the whole circle is needed', ['Một cung đã đủ cho biết đường tròn cong nhiều hay ít.', 'An arc already shows how strongly the circle bends.']),
          wrong('Được, lấy độ dài cung chia cho 2π', 'Yes, divide the length of the arc by 2π', ['Cách này chỉ đúng với chu vi cả vòng tròn, mà ở đây giếng đã vỡ mất một phần.', 'That works only for the whole circumference, and part of this well is gone.']),
          right('Được, ba điểm trên cung là đủ', 'Yes, three points on the arc are enough', ['Qua ba điểm không thẳng hàng có đúng một đường tròn.', 'Exactly one circle passes through three points that are not in line.']),
        ],
        math: ['Giếng là đường tròn tâm O, bán kính R', 'The well is a circle with centre O and radius R'],
      },
      {
        id: 'measure',
        need: true,
        text: ['Để tính bán kính của giếng, người ta chọn 3 điểm A, B, C trên cung tròn và đo được góc A bằng 15°, BC = 3,2 m.', 'To find the radius of the well, 3 points A, B, C were chosen on the arc, and the measurements were: angle A = 15°, BC = 3.2 m.'],
        ask: ['Đường tròn của giếng là gì đối với tam giác ABC?', 'What is the circle of the well to the triangle ABC?'],
        options: [
          right('Đường tròn ngoại tiếp', 'The circumscribed circle', ['Cả ba đỉnh nằm trên đường tròn nên R là bán kính đường tròn ngoại tiếp.', 'All three vertices are on the circle, so R is the circumradius.']),
          wrong('Đường tròn nội tiếp', 'The inscribed circle', ['Đường tròn nội tiếp tiếp xúc với ba cạnh, còn ở đây nó đi qua ba đỉnh.', 'The inscribed circle touches the three sides. This one passes through the vertices.']),
          wrong('Đường tròn đường kính BC', 'The circle with diameter BC', ['Khi đó góc A phải bằng 90°, mà đo được chỉ 15°.', 'Then angle A would be 90°, but it was measured as 15°.']),
        ],
        math: ['△ABC nội tiếp (O; R), Â = 15°, BC = 3,2', '△ABC inscribed in (O; R), Â = 15°, BC = 3.2'],
      },
      {
        id: 'ask',
        need: true,
        goal: true,
        text: ['Tính bán kính của giếng nước (đơn vị là mét, làm tròn kết quả đến hàng phần mười).', 'Find the radius of the well (in metres, rounded to one decimal place).'],
        ask: ['Biết một cạnh và góc đối diện, tìm R bằng công thức nào?', 'One side and the opposite angle are known. Which formula gives R?'],
        options: [
          wrong('BC / sin A = R', 'BC / sin A = R', ['Thiếu số 2. Tỉ số này bằng đường kính, không phải bán kính.', 'A 2 is missing. This ratio equals the diameter, not the radius.']),
          right('BC / sin A = 2R', 'BC / sin A = 2R', ['Đây là định lí sin. Cạnh BC đối diện với góc A nên ghép được với nhau.', 'This is the law of sines. The side BC is opposite angle A, so they go together.']),
          wrong('BC² = AB² + AC² − 2·AB·AC·cos A', 'BC² = AB² + AC² − 2·AB·AC·cos A', ['Định lí côsin cần thêm AB và AC. Đề không cho hai cạnh đó.', 'The law of cosines also needs AB and AC, which are not given.']),
        ],
        math: ['Tìm R: BC / sin A = 2R', 'Find R: BC / sin A = 2R'],
      },
    ],

    play: {
      name: ['Vị trí của điểm A trên miệng giếng', 'Position of the point A on the well'],
      max: END,
      step: 1,
      snap: BEST,
      title: ['Vì sao BC / sin A = 2R?', 'Why is BC / sin A = 2R?'],
      lead: ['Vẽ lại cả miệng giếng rồi kéo cho A chạy trên đó. Góc A có đổi không? Chốt khi cạnh AB đi qua tâm O, tức là AB = 2R.', 'Draw the whole well again and slide A along it. Does the angle A change? Lock in when the side AB passes through the centre O, so that AB = 2R.'],
      lock: () => ['Chốt: AB đi qua tâm O', 'Lock in: AB passes through O'],
      read: (t, num) => [[`Góc A = 15° (không đổi), góc C = ${num(angleC(t), 0)}°`, `Angle A = 15° (always), angle C = ${num(angleC(t), 0)}°`]],
      judge: (t) => {
        if (Math.abs(t - BEST) <= 3) return null;
        if (Math.abs(t - OTHER) <= 3) return ['Đây là lúc AC đi qua tâm. Ý tưởng cũng đúng, nhưng ta cần cạnh AB. Kéo thêm chút nữa.', 'Here AC passes through the centre. The idea works too, but we want the side AB. Drag a little further.'];
        return t < BEST ? ['AB chưa đi qua tâm O. Kéo A đi tiếp.', 'AB does not pass through O yet. Keep sliding A.'] : ['AB đã vượt qua tâm O rồi. Kéo A lùi lại.', 'AB has gone past O. Slide A back.'];
      },
      found: () => ['Góc A vẫn là 15°, còn AB là đường kính nên tam giác ABC vuông tại C. Giờ tính bằng giấy bút:', 'Angle A is still 15°, and AB is a diameter, so the triangle ABC has a right angle at C. Now the calculation:'],
    },

    scene: {
      label: ['Phần giếng còn lại là một cung tròn, ba điểm A, B, C, và cả miệng giếng khi cho A chạy', 'What is left of the well, an arc, with the points A, B, C, and the whole rim once A slides'],
      draw(d, e) {
        const { ctx, W, H, C, rgba, grow, num } = e;
        const PA = slide(e.playing ? e.t : 0);
        const k = grow('arc');
        const small = W < 420;
        const size = small ? 13 : 15;
        const s = Math.min(W - 70, H - 44) / (2 * R + 0.6);
        const P = ([x, y]) => [W / 2 + x * s, H / 2 - y * s];
        const seg = (a, b, color, width, dash) => d.line(...P(a), ...P(b), color, width, dash);
        const circle = ([x, y], r, from, to, color, width, dash = []) => {
          ctx.setLineDash(dash);
          ctx.strokeStyle = color;
          ctx.lineWidth = width;
          ctx.beginPath();
          ctx.arc(...P([x, y]), r * s, -rad(from), -rad(to), true);
          ctx.stroke();
          ctx.setLineDash([]);
        };
        // the opening picture is the exam figure; the first answer turns its arc into the
        // remains of a wall, a little longer than from A to C
        const [from, to] = [6, START + 7];
        const end = from + (to - from) * k;
        circle([0, 0], R + 0.18, from, end, rgba(C.axis, 0.35), 0.36 * s);
        for (let a = from; k && a <= end; a += 5) seg(at(a), at(a).map((v) => v * (1 + 0.36 / R)), rgba(C.axis, 0.7), 1.2);
        circle([0, 0], R, from, to, C.text, 2.5);

        if (e.playing) {
          circle([0, 0], R, to, from + 360, C.A, 2, [7, 5]); // the part that is gone
          d.dot(...P([0, 0]), 4, C.A);
          d.text('O', P([0, 0])[0] + 8, P([0, 0])[1] + 16, { size, color: C.A });
        }

        const m = grow('measure');
        for (const q of [PB, PC]) seg(PA, q, C.B, 2);
        seg(PB, PC, C.inter, 2 + 2 * m);
        // the angle at A, wherever A is
        const [ax, ay] = P(PA);
        const [toB, toC] = [PB, PC].map((q) => Math.atan2(P(q)[1] - ay, P(q)[0] - ax));
        const mid = Math.atan2(Math.sin(toB) + Math.sin(toC), Math.cos(toB) + Math.cos(toC));
        ctx.strokeStyle = C.B;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ax, ay, 2.2 * s, toB, toC);
        ctx.stroke();
        d.text('15°', ax + 3.2 * s * Math.cos(mid), ay + 3.2 * s * Math.sin(mid) + 5, { size, align: 'center', mono: true, color: C.B });
        if (e.playing && Math.abs(e.t - BEST) <= 3) {
          // AB is a diameter: a right angle at C
          const to = [PA, PB].map((q) => Math.atan2(P(q)[1] - P(PC)[1], P(q)[0] - P(PC)[0]));
          const [u, v] = to.map((a) => [11 * Math.cos(a), 11 * Math.sin(a)]);
          const [x, y] = P(PC);
          d.line(x + u[0], y + u[1], x + u[0] + v[0], y + u[1] + v[1], C.yes, 2);
          d.line(x + v[0], y + v[1], x + u[0] + v[0], y + u[1] + v[1], C.yes, 2);
          const [bx, by] = P(PB.map((q) => q * 0.45));
          d.text('2R', bx - 12, by, { size: size + 1, align: 'right', mono: true, color: C.B });
        }
        // names stand outside the wall
        const name = (text, q) => {
          const [x, y] = P(q.map((v) => v * (1 + 20 / (R * s))));
          d.text(text, x, y + 5, { size: size + 1, align: 'center' });
        };
        for (const [text, q] of [['A', PA], ['B', PB], ['C', PC]]) {
          d.dot(...P(q), 5, C.text);
          name(text, q);
        }
        const [lx, ly] = P(at(c + DEG).map((v) => v * (1 + 14 / (R * s))));
        d.text(`${num(BC)} m`, lx, ly + 2, { size, mono: true, color: C.inter });
        if (e.extra === 'centre') {
          seg([0, 0], PB, C.no, 2);
          seg([0, 0], PC, C.no, 2);
          d.text('30°', ...P(at(c + DEG).map((v) => v * 0.3)), { size, align: 'center', mono: true, color: C.no });
        }
      },
    },

    solve: [
      [['sin A = BC / AB = BC / 2R', 'sin A = BC / AB = BC / 2R'], ['Dời A tới chỗ AB là đường kính: góc A không đổi, tam giác vuông tại C. Đây chính là định lí sin BC / sin A = 2R.', 'Move A to where AB is a diameter: angle A stays the same and the triangle has a right angle at C. This is the law of sines, BC / sin A = 2R.']],
      [['R = BC / (2·sin A) = 3,2 / (2·sin 15°) ≈ 6,18', 'R = BC / (2·sin A) = 3.2 / (2·sin 15°) ≈ 6.18'], ['Nhớ để máy tính ở chế độ độ (DEG).', 'Make sure the calculator is set to degrees (DEG).']],
      [['R ≈ 6,2 m', 'R ≈ 6.2 m'], ['Làm tròn đến hàng phần mười, và chỉ làm tròn ở bước cuối cùng.', 'Round to one decimal place, and only at the very end.']],
    ],
    pickAsk: ['Bạn sẽ ghi đáp án nào?', 'What do you write as the answer?'],
    pick: [
      wrong('12,4 m', '12.4 m', ['Đó là 2R, tức là đường kính của giếng.', 'That is 2R, the diameter of the well.']),
      right('6,2 m', '6.2 m', ['Đúng đơn vị mét và đúng một chữ số thập phân như đề yêu cầu.', 'In metres and to one decimal place, as asked.']),
      wrong('2,5 m', '2.5 m', ['Máy tính đang để chế độ radian. Chuyển sang độ rồi bấm lại sin 15°.', 'The calculator is set to radians. Switch to degrees and enter sin 15° again.']),
    ],
    extras: [
      {
        id: 'centre',
        t: 0,
        ask: ['Quên định lí sin thì tính cách nào?', 'What if you forgot the law of sines?'],
        line: ['Góc BOC = 2·15° = 30° ⇒ BC/2 = R·sin 15°', 'Angle BOC = 2·15° = 30° ⇒ BC/2 = R·sin 15°'],
        text: ['Góc ở tâm gấp đôi góc nội tiếp cùng chắn một cung. Kẻ đường cao của tam giác cân OBC là ra cùng kết quả.', 'The angle at the centre is twice the inscribed angle on the same arc. The height of the isosceles triangle OBC gives the same result.'],
      },
      {
        id: 'right',
        ask: ['Vẫn BC = 3,2 m nhưng góc A = 90° thì giếng rộng bao nhiêu?', 'Still BC = 3.2 m, but angle A = 90°: how large is the well?'],
        line: ['sin 90° = 1 ⇒ R = 3,2/2 = 1,6 m', 'sin 90° = 1 ⇒ R = 3.2/2 = 1.6 m'],
        text: ['Khi đó BC là đường kính. Đây là giếng nhỏ nhất có thể chứa đoạn BC.', 'Then BC is a diameter. This is the smallest well that can hold BC.'],
      },
    ],
    facts: { BC, DEG, R, BEST, OTHER, END, slide, angleC, PB, PC },
  });
})(typeof window !== 'undefined' ? window : globalThis);
