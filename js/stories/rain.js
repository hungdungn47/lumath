// Rain water fills a tank: the integral of a rate, on top of what was already there.
(function (root) {
  'use strict';

  const right = (vi, en, why) => ({ text: [vi, en], ok: true, why });
  const wrong = (vi, en, why) => ({ text: [vi, en], why });

  const [START, FULL, END, BEST] = [57, 300, 12, 9];
  const rate = (t) => 12 * t - t * t;
  const volume = (t) => START + 6 * t * t - t ** 3 / 3;

  (root.Stories = root.Stories || []).push({
    id: 'rain',
    name: ['Bể chứa nước mưa', 'The rain tank'],
    topic: 'weather',
    level: 2,
    grade: 12,
    frame: 'accumulate',
    lesson: 'visualize.html#g12b12',
    layout: 'list',
    stages: ['read', 'build', 'play', 'solve'],
    plan: ['Sau đó ta quay lại từng câu để dựng cái bể và đồ thị. Đủ dữ kiện rồi, bạn cho trời mưa thử để tìm đáp án, rồi mới giải trên giấy.', 'Then we go back sentence by sentence to build the tank and its graph. When everything is there, you let it rain to find the answer, then work it out on paper.'],

    text: [
      {
        id: 'tank',
        need: true,
        text: ['Để chống ngập, một khu phố xây bể ngầm chứa được tối đa 300 m³ nước. Trước cơn mưa, trong bể đã có sẵn 57 m³.', 'To prevent flooding, a district has an underground tank that holds at most 300 m³ of water. Before the rain it already contains 57 m³.'],
        ask: ['Bể còn chứa thêm được bao nhiêu nước?', 'How much more water fits in the tank?'],
        options: [
          wrong('300 m³', '300 m³', ['Đó là sức chứa khi bể rỗng. Bể này đã có sẵn nước.', 'That is for an empty tank. This one already holds some water.']),
          right('243 m³', '243 m³', ['300 − 57 = 243. Nước có sẵn là chi tiết rất dễ bỏ sót.', '300 − 57 = 243. The water already there is easy to overlook.']),
          wrong('357 m³', '357 m³', ['Nước có sẵn chiếm chỗ trong bể nên phải trừ đi, không cộng vào.', 'The water already there takes up room, so subtract it.']),
        ],
        math: ['V(0) = 57, bể đầy khi V = 300', 'V(0) = 57, full when V = 300'],
      },
      {
        id: 'rate',
        need: true,
        text: ['Mưa kéo dài 12 giờ. Sau t giờ kể từ lúc bắt đầu mưa, nước chảy vào bể với tốc độ v(t) = 12t − t² (m³/giờ), với 0 ≤ t ≤ 12.', 'The rain lasts 12 hours. After t hours of rain, water flows into the tank at the rate v(t) = 12t − t² (m³ per hour), for 0 ≤ t ≤ 12.'],
        ask: ['v(t) cho biết điều gì?', 'What does v(t) tell us?'],
        options: [
          wrong('Lượng nước trong bể sau t giờ', 'The water in the tank after t hours', ['Nhìn đơn vị: m³/giờ là tốc độ, còn lượng nước phải là m³.', 'Look at the unit: m³ per hour is a rate. An amount would be in m³.']),
          right('Nước đang chảy vào nhanh hay chậm lúc t', 'How fast water flows in at time t', ['Đơn vị m³/giờ nói rõ đây là tốc độ, tức là V′(t) = v(t).', 'The unit m³ per hour shows a rate, so V′(t) = v(t).']),
          wrong('Lượng nước chảy vào trong t giờ', 'The water that came in during t hours', ['Muốn có lượng nước thì phải cộng dồn tốc độ theo thời gian.', 'To get an amount you must add the rate up over time.']),
        ],
        math: ["V′(t) = v(t) = 12t − t²", "V′(t) = v(t) = 12t − t²"],
      },
      {
        id: 'ask',
        need: true,
        goal: true,
        text: ['Hỏi sau bao nhiêu giờ kể từ lúc bắt đầu mưa thì bể đầy?', 'How many hours after the rain starts is the tank full?'],
        ask: ['Phải giải điều kiện nào?', 'Which condition must be solved?'],
        options: [
          wrong('v(t) = 300', 'v(t) = 300', ['v là tốc độ, còn 300 là lượng nước. Hai đại lượng khác nhau không so sánh được.', 'v is a rate and 300 is an amount. They cannot be compared.']),
          wrong('v(t) lớn nhất', 'v(t) is largest', ['Đó là lúc nước chảy vào mạnh nhất. Khi đó bể chưa chắc đã đầy.', 'That is when water comes in fastest. The tank need not be full then.']),
          right('57 + ∫₀ᵗ v(x)dx = 300', '57 + ∫₀ᵗ v(x)dx = 300', ['Nước có sẵn cộng với nước chảy vào đúng bằng sức chứa.', 'The water already there plus what flowed in equals the capacity.']),
        ],
        math: ['Tìm t: ∫₀ᵗ v(x)dx = 243', 'Find t: ∫₀ᵗ v(x)dx = 243'],
      },
    ],

    play: {
      name: ['Thời gian mưa', 'Hours of rain'],
      max: END,
      step: 0.05,
      snap: BEST,
      title: ['Khi nào bể đầy?', 'When is the tank full?'],
      lead: ['Kéo thời gian cho trời mưa. Diện tích tô màu dưới đồ thị chính là lượng nước đã chảy vào. Chốt khi nước vừa chạm miệng bể.', 'Drag the time to let it rain. The shaded area under the graph is the water that has flowed in. Lock in when the water just reaches the top.'],
      lock: (t, num) => [`Chốt: đầy sau ${num(t)} giờ`, `Full after ${num(t)} hours`],
      read: (t, num) => [[`t = ${num(t)}: 57 + ${num(volume(t) - START, 0)} = ${num(volume(t), 0)} m³`, `t = ${num(t)}: 57 + ${num(volume(t) - START, 0)} = ${num(volume(t), 0)} m³`], volume(t) > FULL + 1e-6 ? false : null],
      judge: (t, num) => {
        if (Math.abs(t - BEST) <= 0.1) return null;
        if (Math.abs(t - 6) <= 0.3) return ['Đây là lúc nước chảy vào mạnh nhất, nhưng bể mới có khoảng 200 m³. Mưa tiếp đi.', 'This is when water comes in fastest, but the tank only holds about 200 m³. Keep raining.'];
        return t < BEST ? [`Bể mới có ${num(volume(t), 0)} m³. Mưa tiếp đi.`, `The tank only holds ${num(volume(t), 0)} m³. Keep raining.`] : ['Nước đã tràn ra ngoài rồi. Lùi lại.', 'The water has already spilled over. Go back.'];
      },
      found: () => ['Bạn đã tìm ra trên hình: bể đầy ở t = 9. Giờ tính bằng giấy bút:', 'You found it on the picture: the tank is full at t = 9. Now the calculation:'],
    },

    scene: {
      label: ['Bể nước và đồ thị tốc độ nước chảy vào', 'The tank and the graph of the inflow rate'],
      draw(d, e) {
        const { ctx, W, H, C, rgba, t, num, grow } = e;
        const tw = e.clamp(W * 0.24, 70, 170);
        const [tx, ty, th] = [10, 56, H - 96];
        const raining = e.playing && t > 0 && t < END;
        if (raining && !e.still) {
          const n = Math.round((rate(t) / 36) * 26) + 2;
          for (let i = 0; i < n; i++) {
            const y = ((i * 0.37 + e.time * 1.4) % 1) * (ty - 12);
            const x = tx + ((i * 0.618) % 1) * tw;
            d.line(x, y + 8, x - 2, y + 16, rgba(C.A, 0.7), 1.5);
          }
        }
        // an empty tank and an empty graph until the first answers
        ctx.strokeStyle = C.axis;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx, ty + th);
        ctx.lineTo(tx + tw, ty + th);
        ctx.lineTo(tx + tw, ty);
        ctx.stroke();
        const k = grow('tank');
        if (k) {
          const v = Math.min(FULL, volume(t));
          const Y = (m) => ty + th - (m / FULL) * th;
          ctx.fillStyle = rgba(C.A, 0.35);
          ctx.fillRect(tx, Y(v * k), tw, ty + th - Y(v * k));
          ctx.fillStyle = rgba(C.B, 0.35);
          ctx.fillRect(tx, Y(START * k), tw, ty + th - Y(START * k));
          d.text(e.tr(['57 có sẵn', '57 before']), tx + tw / 2, Y(START / 2) + 5, { align: 'center', size: 12 });
          if (volume(t) > FULL + 1e-6) {
            d.text(e.tr(['tràn!', 'overflow!']), tx + tw / 2, ty - 8, { color: C.no, align: 'center' });
          }
          d.text(`${num(volume(t), 0)} / 300 m³`, tx + tw / 2, H - 16, { align: 'center', mono: true });
        }
        const g = d.chart({ x0: tx + tw + 46, x1: W - 14, y0: 32, y1: H - 40 }, { x: { max: END, step: 2 }, y: { max: 40, step: 10 }, xName: e.tr(['t (giờ)', 't (hours)']), yName: e.tr(['v (m³/giờ)', 'v (m³/h)']) });
        if (!grow('rate')) return;
        g.area(rate, 0, t, rgba(C.A, 0.35));
        g.curve(rate, 0, END * grow('rate'));
        if (e.solved) d.line(g.X(BEST), g.Y(0), g.X(BEST), g.Y(rate(BEST)), C.inter, 2, [5, 5]);
        if (e.extra === 'peak') d.dot(g.X(6), g.Y(36), 7, C.inter);
        if (e.playing) {
          d.dot(g.X(t), g.Y(rate(t)), 6, C.A);
          if (t > 2.5) d.text(`${num(volume(t) - START, 0)} m³`, g.X(t * 0.62), g.Y(9), { align: 'center', mono: true });
        }
      },
    },

    solve: [
      ['V(t) = 57 + 6t² − t³/3', ['Nguyên hàm của 12t − t², cộng 57 m³ có sẵn.', 'The antiderivative of 12t − t², plus the 57 m³ already there.']],
      ['V(t) = 300 ⇔ t³ − 18t² + 729 = 0', ['Chuyển vế rồi nhân với 3.', 'Move everything to one side and multiply by 3.']],
      ['(t − 9)(t² − 9t − 81) = 0', [ 'Hai nghiệm còn lại là t ≈ 14,6 và t ≈ −5,6, đều nằm ngoài đoạn [0; 12].', 'The other two roots, t ≈ 14.6 and t ≈ −5.6, are outside [0; 12].']],
    ],
    pickAsk: ['Bạn sẽ ghi đáp án nào?', 'What do you write as the answer?'],
    pick: [
      wrong('Sau 6 giờ', 'After 6 hours', ['Lúc 6 giờ nước chảy vào mạnh nhất, nhưng bể chưa đầy.', 'At 6 hours water comes in fastest, but the tank is not full.']),
      right('Sau 9 giờ', 'After 9 hours', ['V(9) = 57 + 243 = 300, và 9 nằm trong 12 giờ mưa.', 'V(9) = 57 + 243 = 300, and 9 is within the 12 hours of rain.']),
      wrong('Sau khoảng 14,6 giờ', 'After about 14.6 hours', ['Mưa chỉ kéo dài 12 giờ nên công thức không còn đúng lúc đó.', 'The rain lasts only 12 hours, so the formula no longer applies.']),
    ],
    extras: [
      {
        id: 'spill',
        t: END,
        ask: ['Khi mưa tạnh, bao nhiêu nước đã tràn ra ngoài?', 'When the rain stops, how much water has spilled?'],
        line: ['57 + ∫₀¹² v(t)dt − 300 = 57 + 288 − 300 = 45 m³', '57 + ∫₀¹² v(t)dt − 300 = 57 + 288 − 300 = 45 m³'],
        text: ['Tính tổng lượng nước như thể bể rất lớn, rồi trừ đi sức chứa.', 'Find the total as if the tank were huge, then subtract its capacity.'],
      },
      {
        id: 'peak',
        t: 6,
        ask: ['Lúc nào nước chảy vào mạnh nhất?', 'When does water flow in fastest?'],
        line: ['v(t) lớn nhất tại t = 6, v(6) = 36 m³/giờ', 'v(t) is largest at t = 6, v(6) = 36 m³ per hour'],
        text: ['Câu này hỏi về tốc độ nên không cần tích phân, chỉ tìm đỉnh của đồ thị.', 'This is about the rate, so no integral: just the top of the graph.'],
      },
    ],
    facts: { rate, volume, START, FULL, END, BEST },
  });
})(typeof window !== 'undefined' ? window : globalThis);
