// Helpers shared by the word problems: page elements, multiple choice, progress, and a
// small pen for flat pictures. The problems themselves are in js/stories/.
(function () {
  'use strict';

  const C = window.SceneColors;
  const { rgba, clamp, MONO, FONT } = window.SceneUtil;

  const tr = (x) => (Array.isArray(x) ? x[I18n.lang === 'vi' ? 0 : 1] : x);
  const num = (v, digits = 2) => {
    const s = String(+v.toFixed(digits)).replace('-', '−');
    return I18n.lang === 'vi' ? s.replace('.', ',') : s;
  };

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function button(cls, text, fn) {
    const b = el('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }

  function note(text, ok) {
    const p = el('p', `note-line ${ok ? 'ok' : 'bad'}`, `${ok ? '✓' : '✗'} ${text}`);
    p.setAttribute('role', 'status');
    return p;
  }

  // Multiple choice. `answers` keeps the indexes tried so far under `id`; after each pick
  // onPick(option, index) must draw the page again.
  const answered = (answers, id, options) => (answers[id] || []).some((i) => options[i].ok);
  function choices(answers, id, options, onPick) {
    const box = el('div', 'choices');
    const tried = answers[id] || [];
    const done = answered(answers, id, options);
    options.forEach((o, i) => {
      const used = done || tried.includes(i);
      const b = button('choice', tr(o.text), () => {
        if (used) return;
        answers[id] = [...tried, i];
        onPick(o, i);
      });
      b.dataset.choice = `${id}-${i}`;
      if (tried.includes(i)) b.classList.add(o.ok ? 'right' : 'wrong');
      // aria-disabled, not disabled: a wrong choice keeps the focus and its explanation
      if (used) b.setAttribute('aria-disabled', 'true');
      box.append(b);
    });
    const last = tried[tried.length - 1];
    if (last != null) box.append(note(tr(options[last].why), options[last].ok));
    return box;
  }

  function solution(lines) {
    const list = el('ol', 'solve');
    for (const [math, why] of lines) {
      const li = el('li');
      li.append(el('span', 'line', tr(math)), el('span', 'why-line', tr(why)));
      list.append(li);
    }
    return list;
  }

  // ---------- which problems are finished, kept on this device ----------

  const KEY = 'lumath-stories';
  const progress = {
    all() {
      try {
        return JSON.parse(localStorage.getItem(KEY)) || {};
      } catch {
        return {};
      }
    },
    finish(id) {
      try {
        localStorage.setItem(KEY, JSON.stringify({ ...progress.all(), [id]: true }));
      } catch {}
    },
  };

  // ---------- flat pictures ----------

  function pen(ctx) {
    const d = {
      text(s, x, y, { color = C.text, size = 13, align = 'left', weight = 600, mono = false } = {}) {
        ctx.font = `${weight} ${size}px ${mono ? MONO : FONT}`;
        ctx.textAlign = align;
        ctx.fillStyle = color;
        ctx.fillText(s, x, y);
      },
      line(x0, y0, x1, y1, color, width = 1, dash = []) {
        ctx.setLineDash(dash);
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
        ctx.setLineDash([]);
      },
      dot(x, y, r, color) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 7);
        ctx.fill();
      },
      // axes with ticks; returns the scales and drawing in their units
      chart({ x0, x1, y0, y1 }, { x, y, xName, yName }) {
        const X = (v) => x0 + (v / x.max) * (x1 - x0);
        const Y = (v) => y1 - (v / y.max) * (y1 - y0);
        for (let v = 0; v <= x.max; v += x.step) d.text(num(v), X(v), y1 + 17, { color: C.axis, size: 12, align: 'center', weight: 400, mono: true });
        for (let v = y.step; v <= y.max; v += y.step) {
          d.line(x0, Y(v), x1, Y(v), C.faint);
          d.text(num(v), x0 - 7, Y(v) + 4, { color: C.axis, size: 12, align: 'right', weight: 400, mono: true });
        }
        d.line(x0, y1, x1, y1, C.axis, 1.5);
        d.line(x0, y1, x0, y0 - 8, C.axis, 1.5);
        d.text(xName, x1, y1 + 34, { color: C.axis, size: 12, align: 'right', weight: 400 });
        d.text(yName, x0 - 34, y0 - 14, { color: C.axis, size: 12, weight: 400 });
        const trace = (f, a, b) => {
          ctx.beginPath();
          for (let i = 0; i <= 200; i++) ctx.lineTo(X(a + ((b - a) * i) / 200), Y(f(a + ((b - a) * i) / 200)));
        };
        return {
          X,
          Y,
          curve(f, a, b, color = C.A, width = 3) {
            trace(f, a, b);
            ctx.lineJoin = 'round';
            ctx.strokeStyle = color;
            ctx.lineWidth = width;
            ctx.stroke();
          },
          area(f, a, b, color) {
            trace(f, a, b);
            ctx.lineTo(X(b), Y(0));
            ctx.lineTo(X(a), Y(0));
            ctx.fillStyle = color;
            ctx.fill();
          },
        };
      },
    };
    return d;
  }

  // seen from above, pointing along the angle; drawn over the scene so it is easy to find
  const SHAPES = {
    aircraft: [[13, 0], [9, -2], [3, -2.4], [-3, -12], [-6, -12], [-3, -2.4], [-9, -2], [-12, -6], [-14, -6], [-12, 0], [-14, 6], [-12, 6], [-9, 2], [-3, 2.4], [-6, 12], [-3, 12], [3, 2.4], [9, 2]],
    ship: [[15, 0], [7, -5.5], [-12, -5.5], [-12, 5.5], [7, 5.5]],
    drone: [[12, 0], [3, -3], [5, -10], [0, -5], [-8, -10], [-5, 0], [-8, 10], [0, 5], [5, 10], [3, 3]],
  };
  function icon(ctx, shape, [x, y], angle, color, size = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(size * 1.15, size * 1.15);
    ctx.beginPath();
    for (const p of SHAPES[shape]) ctx.lineTo(...p);
    ctx.closePath();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = C.hole;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  // ---------- a scene on a canvas ----------

  // Draws the scene of a problem at any size: on its own page and on its card in the list.
  // `state` says how far the reader has got; see `e` in js/stories/README.md.
  function stage(scene) {
    const { space } = scene;
    const { V } = window.Space;
    const cam = space && new Space.Camera(space.cam);
    const ball = space && Space.ballAround(space.fit.map((q) => V.scale(q, space.k)));

    function draw(ctx, W, H, time, state) {
      const env = { ctx, W, H, C, rgba, clamp, V, num, tr, ...state, time: state.still ? 0 : time };
      env.ship = (at, angle, color, size) => icon(ctx, 'ship', at, angle, color, size);
      if (!space) return scene.draw(pen(ctx), env);

      const g = Scene.prototype.plot.call({ ctx }, { x: 0, y: 2, w: W, h: H - 4 }, [-ball.r, ball.r], [-ball.r, ball.r], { equal: true });
      const label = ([x, y], text, color, dx = 9, dy = -12) => {
        ctx.save();
        ctx.font = `700 13px ${MONO}`;
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        const left = clamp(g.X(x) + dx, 6, W - 6 - ctx.measureText(text).width);
        // names of points sit higher, clear of an aircraft standing there
        const top = clamp(g.Y(y) + dy - (/^[A-Z]$/.test(text) ? 12 : 0), 10, H - 10);
        ctx.strokeStyle = C.hole;
        ctx.lineWidth = 4;
        ctx.strokeText(text, left, top);
        ctx.fillStyle = color;
        ctx.fillText(text, left, top);
        ctx.restore();
      };
      const d = Space.addSpace({ label }, g, { ctx }, cam, ball, { C, rgba });
      env.pt = (q) => V.scale(q, space.k);
      const screen = (q) => {
        const [right, up] = cam.basis();
        const v = V.sub(env.pt(q), ball.c);
        return [g.X(V.dot(right, v)), g.Y(V.dot(up, v))];
      };
      // the ground is a real surface: what lies under it is dashed, so up and down are clear
      const [x0, x1, y0, y1] = space.ground.map((x) => x * space.k);
      d.face3([[x1, y1, 0], [x0, y1, 0], [x0, y0, 0], [x1, y0, 0]], C.axis, 0.16);
      d.label3([x1, y0, 0], 'Oxy', C.axis);
      d.axes3();
      const over = []; // drawn on top of everything
      env.icon = (shape, q, dir, color, size) =>
        over.push(() => {
          const [a, b] = [screen(q), screen(V.add(q, dir))];
          icon(ctx, shape, a, Math.atan2(b[1] - a[1], b[0] - a[0]), color, size);
        });
      env.ping = (q, color) =>
        over.push(() => {
          const k = (time * 0.8) % 1;
          ctx.beginPath();
          ctx.arc(...screen(q), 14 + 22 * k, 0, 7);
          ctx.strokeStyle = rgba(color, 1 - k);
          ctx.lineWidth = 2;
          ctx.stroke();
        });
      scene.draw(d, env);
      d.flush();
      for (const f of over) f();
    }
    return { cam, draw };
  }

  // Dragging the canvas turns a 3D scene.
  function dragToTurn(cv, cam) {
    let grab = null;
    cv.classList.add('turns');
    cv.addEventListener('pointerdown', (e) => {
      grab = [e.clientX, e.clientY];
      cv.setPointerCapture(e.pointerId);
    });
    cv.addEventListener('pointermove', (e) => {
      if (!grab) return;
      cam.turn((grab[0] - e.clientX) * 0.008, (e.clientY - grab[1]) * 0.008);
      // never below the ground: without perspective the axes would look left-handed from there
      cam.pitch = Math.max(0, cam.pitch);
      grab = [e.clientX, e.clientY];
    });
    for (const end of ['pointerup', 'pointercancel']) cv.addEventListener(end, () => (grab = null));
  }

  window.StoryKit = { tr, num, el, button, note, choices, answered, solution, progress, stage, dragToTurn };
})();
