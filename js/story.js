// The page of one word problem: story.html#<id>. Everything that differs between problems
// (texts, choices, numbers, how the scene is drawn) is in js/stories/<id>.js; see
// js/stories/README.md. This file runs the stages, the scene canvas and the camera.
(function () {
  'use strict';

  const C = window.SceneColors;
  const { rgba, clamp, MONO } = window.SceneUtil;
  const Kit = window.StoryKit;
  const { tr, num, el, button, note, solution, progress } = Kit;
  const { V } = window.Space;
  const t = I18n.t;
  const $ = (s) => document.querySelector(s);
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = () => window.innerWidth <= 960;

  const p = Stories.find((s) => s.id === location.hash.slice(1)) || Stories[0];
  const items = p.text.filter((x) => x.id);
  const needed = items.filter((x) => x.need);
  const list = p.layout === 'list'; // one sentence per line, or one flowing paragraph
  const { play, scene } = p;
  const stageNo = (name) => p.stages.indexOf(name);

  const state = {
    stage: 0,
    reached: 0,
    n: 0, // the sentence or phrase being worked on in the build stage
    answers: {},
    picked: new Set(),
    checked: false, // the last check still describes the current picks
    tries: 0,
    filtered: !p.stages.includes('filter'),
    t: play.start || 0,
    seen: play.start || 0, // how far the reader has moved the slider
    guess: null,
    solved: false,
    gaveUp: false, // asked for the answer instead of finding it on the picture
    extra: null,
    tab: scene.tabs?.[0][0],
    twins: new Set(),
    twinsDone: false,
  };
  const now = () => p.stages[state.stage];
  const answered = (id, options) => Kit.answered(state.answers, id, options);
  const known = (item) => !!item?.options && answered(item.id, item.options);

  const finished = {
    read: () => state.reached > stageNo('read'),
    filter: () => state.filtered,
    build: () => needed.every(known),
    kind: () => answered('kind', p.kind),
    play: () => state.solved,
    solve: () => answered('pick', p.pick),
  };

  // ---------- moving through the page ----------

  // Rebuilding the page drops the keyboard focus, so put it back on the same control.
  function update(focus) {
    render();
    document.querySelector(focus)?.focus({ preventScroll: true });
    if (state.stage || !narrow()) $('#work').lastElementChild?.scrollIntoView({ block: 'nearest', behavior: still.matches ? 'auto' : 'smooth' });
  }

  // bring something new to the top, below the scene that stays in view on a phone
  function reveal(node) {
    const pinned = narrow() && now() !== 'read' ? $('#stage').offsetHeight : 0;
    node.style.scrollMarginTop = `${pinned + 16}px`;
    node.scrollIntoView({ block: narrow() ? 'start' : 'nearest', behavior: still.matches ? 'auto' : 'smooth' });
  }

  function arrive() {
    render();
    $('#work h2').focus({ preventScroll: true });
    reveal(now() === 'build' && list ? $('#text .now') : $('#work'));
  }

  function go(stage) {
    setPlaying(false);
    state.stage = stage;
    state.reached = Math.max(state.reached, stage);
    arrive();
  }

  // ---------- the text ----------

  function toggle(id) {
    if (state.picked.has(id)) state.picked.delete(id);
    else state.picked.add(id);
    state.checked = false;
    render();
    document.querySelector(`[data-phrase="${id}"]`).focus({ preventScroll: true });
  }

  function phrase(part) {
    if (!part.id) return el('span', 'filler', tr(part));
    const s = el('span', 'phrase', tr(part.text));
    s.dataset.phrase = part.id;
    if (state.filtered) {
      s.classList.add(part.need ? 'lit' : 'noise');
      s.classList.toggle('ask', !!part.goal);
      return s;
    }
    const on = state.picked.has(part.id);
    s.classList.toggle('on', on);
    if (state.checked && on && !part.need) s.classList.add('bad');
    if (state.checked && state.tries > 1 && !on && part.need) s.classList.add('missed');
    s.setAttribute('role', 'button');
    s.setAttribute('aria-pressed', String(on));
    s.tabIndex = 0;
    s.addEventListener('click', () => toggle(part.id));
    s.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      toggle(part.id);
    });
    return s;
  }

  function sentence(item, i) {
    const reading = now() === 'read';
    const building = now() === 'build';
    const li = el('li', reading || (building && i === state.n) ? 'now' : building && i > state.n ? 'later' : '');
    li.append(el('span', '', tr(item.text)));
    if (known(item)) li.append(el('span', 'line', tr(item.math)));
    return li;
  }

  function renderText() {
    const box = el(list ? 'ol' : 'p', list ? 'sentences' : `story-text ${state.filtered ? 'filtered' : ''}`);
    box.id = 'text';
    box.append(...(list ? items.map(sentence) : p.text.map(phrase)));
    $('#text').replaceWith(box);
    $('#ledger').hidden = list || !state.filtered;
    if (list) return;
    $('#ledger-lines').replaceChildren(...needed.map((item) => {
      const li = el('li', known(item) ? 'done' : '', known(item) ? tr(item.math) : '…');
      li.dataset.line = item.id;
      return li;
    }));
  }

  // The phrase leaves the text and lands in the list of maths lines.
  function fly(item) {
    const from = document.querySelector(`[data-phrase="${item.id}"]`).getClientRects()[0];
    update('.choice:not([aria-disabled]), .next');
    if (still.matches) return;
    const target = document.querySelector(`[data-line="${item.id}"]`);
    const to = target.getBoundingClientRect();
    const ghost = el('span', 'ghost', tr(item.text));
    ghost.setAttribute('aria-hidden', 'true');
    document.body.append(ghost);
    const at = (r, s) => `translate(${r.left}px, ${r.top}px) scale(${s})`;
    ghost.animate([{ transform: at(from, 1), opacity: 1 }, { transform: at(to, 0.8), opacity: 0.2 }], { duration: 650, easing: 'cubic-bezier(0.5, 0, 0.2, 1)' }).finished.finally(() => ghost.remove());
    target.animate([{ opacity: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1 }], { duration: 850 });
  }

  // ---------- the stages ----------

  const words = (s) => s.trim().split(/\s+/).length;
  const nextStage = () => button('btn primary next', t('story.next', { step: stepName(state.stage + 1) }), () => go(state.stage + 1));

  const foundText = () => (state.gaveUp ? t('story.shown', { where: tr(play.read(play.snap, num, state)[0]) }) : tr(play.found(state.guess, num)));
  function toSolution() {
    state.solved = true;
    if (play.snap != null) moveTo(play.snap);
    state.seen = play.max;
    go(stageNo('solve'));
  }

  const views = {
    read(work) {
      work.append(el('h2', '', t('story.readTitle')), el('p', '', t('story.readLead')), el('p', '', tr(p.plan)));
      work.append(button('btn primary next', t('story.start'), () => go(state.stage + 1)));
    },

    filter(work) {
      work.append(el('h2', '', t('story.filterTitle')));
      const noise = items.filter((x) => !x.need);
      if (state.filtered) {
        const ul = el('ul', 'noise-list');
        for (const x of noise) {
          const li = el('li');
          li.append(el('b', '', `“${tr(x.text)}”`), ' ', tr(x.why));
          ul.append(li);
        }
        work.append(note(t('story.filterDone', { n: noise.length }), true), ul, nextStage());
        return;
      }
      work.append(el('p', '', t('story.filterLead')));
      const row = el('div', 'actions');
      const check = button('btn primary check', t('story.check'), () => {
        state.tries++;
        state.checked = true;
        state.filtered = items.every((x) => !!x.need === state.picked.has(x.id));
        update(state.filtered ? '.next' : '.check');
      });
      check.disabled = !state.picked.size;
      row.append(check, button('btn', t('story.show'), () => {
        state.filtered = true;
        update('.next');
      }));
      work.append(row);
      if (!state.checked) return;
      for (const x of noise) if (state.picked.has(x.id)) work.append(note(`“${tr(x.text)}”: ${tr(x.why)}`, false));
      const missing = needed.filter((x) => !state.picked.has(x.id));
      if (missing.length) work.append(note(t('story.missing', { n: missing.length }) + (state.tries > 1 ? ' ' + tr(missing[0].hint) : ''), false));
    },

    build(work) {
      const item = needed[state.n];
      const last = state.n === needed.length - 1;
      if (list) {
        work.append(el('p', 'count', t('story.of', { n: state.n + 1, all: needed.length })), el('h2', '', tr(item.ask)));
      } else {
        work.append(el('h2', '', t('story.translateTitle')));
        const before = needed[known(item) ? state.n : state.n - 1];
        if (before) work.append(note(`“${tr(before.text)}”: ${tr(before.options.find((o) => o.ok).why)}`, true));
        if (known(item)) {
          work.append(el('p', '', t('story.translateDone')), nextStage());
          return;
        }
        work.append(el('p', 'quote', `“${tr(item.text)}”`), el('p', '', t('story.means')));
      }
      work.append(Kit.choices(state.answers, item.id, item.options, (o, i) => {
        if (o.ok && !list) {
          if (!last) state.n++;
          fly(item);
        } else update(o.ok ? '.next' : `[data-choice="${item.id}-${i}"]`);
      }));
      if (!list) work.append(el('p', 'count after', t('story.ofPhrase', { n: state.n + 1, all: needed.length })));
      if (!known(item)) return;
      if (item.aside) work.append(el('p', 'aside', tr(item.aside)));
      work.append(last ? nextStage() : button('btn primary next', t('story.nextSentence'), () => {
        state.n++;
        arrive();
      }));
    },

    kind(work) {
      const full = p.text.map((x) => tr(x.id ? x.text : x)).join('');
      work.append(el('h2', '', t('story.kindTitle')), el('p', '', t('story.bareLead', { n: words(full), k: words(tr(p.bare)) })));
      work.append(el('p', 'bare', tr(p.bare)), el('p', '', t('story.kindAsk')));
      work.append(Kit.choices(state.answers, 'kind', p.kind, (o, i) => update(o.ok ? '.next' : `[data-choice="kind-${i}"]`)));
      if (finished.kind()) work.append(nextStage());
    },

    play(work) {
      work.append(el('h2', '', tr(play.title)), el('p', '', tr(play.lead)));
      if (state.solved) {
        work.append(note(foundText(), true), nextStage());
        return;
      }
      const row = el('div', 'actions');
      row.append(button('btn primary lock', lockText(), () => {
        setPlaying(false);
        state.guess = state.t;
        if (play.judge(state.t, num)) update('.lock');
        else toSolution();
      }));
      // a guess has no position to show
      if (play.snap != null) {
        row.append(button('btn show-answer', t('story.show'), () => {
          state.gaveUp = true;
          toSolution();
        }));
      }
      work.append(row);
      if (state.guess != null) work.append(note(tr(play.judge(state.guess, num)), false));
    },

    solve(work) {
      work.append(el('h2', '', t('story.solveTitle')), note(foundText(), true), solution(p.solve));
      work.append(el('p', 'ask-line', tr(p.pickAsk)));
      work.append(Kit.choices(state.answers, 'pick', p.pick, (o, i) => {
        if (o.ok) progress.finish(p.id);
        update(o.ok ? '[data-extra]' : `[data-choice="pick-${i}"]`);
      }));
      if (!finished.solve()) return;
      work.append(el('p', 'frame', t('story.frame', { name: t('story.frame.' + p.frame) })));
      if (p.ways) work.append(ways());
      work.append(extras());
      if (p.twins) work.append(twins());
      work.append(related());
    },
  };

  const extras = () => foldable(t('story.more'), t('story.moreLead'), p.extras);
  const ways = () => foldable(t('story.ways'), t('story.waysLead'), p.ways);

  // Buttons that open one at a time and may show something on the scene: another question
  // (ask, line, text) or another solution (name, lines).
  function foldable(title, lead, entries) {
    const box = el('section', 'extra');
    box.append(el('h3', '', title), el('p', '', lead));
    for (const x of entries) {
      const on = state.extra === x.id;
      const b = button('twin', '', () => {
        setPlaying(false);
        state.extra = on ? null : x.id;
        if (!on && x.t != null) moveTo(x.t);
        // keep the button just tapped in view, with what it opened below it
        render();
        const again = $(`[data-extra="${x.id}"]`);
        again.focus({ preventScroll: true });
        if (!on) reveal(again);
      });
      b.dataset.extra = x.id;
      b.setAttribute('aria-expanded', String(on));
      b.append(el('span', '', tr(x.ask || x.name)));
      if (on && x.line) b.append(el('span', 'bone', tr(x.line)), el('span', '', tr(x.text)));
      box.append(b);
      if (on && x.lines) box.append(solution(x.lines));
    }
    return box;
  }

  // the same frame in other clothes, with an impostor
  function twins() {
    const box = el('section', 'extra');
    box.append(el('h3', '', t('story.twins')), el('p', '', tr(p.twinsAsk)));
    p.twins.forEach((twin, i) => {
      const on = state.twins.has(i);
      const b = button('twin', '', () => {
        if (state.twinsDone) return;
        if (on) state.twins.delete(i);
        else state.twins.add(i);
        render();
        document.querySelector(`[data-twin="${i}"]`).focus({ preventScroll: true });
      });
      b.dataset.twin = i;
      b.setAttribute('aria-pressed', String(on));
      b.append(el('span', '', tr(twin.text)));
      if (state.twinsDone) {
        b.setAttribute('aria-disabled', 'true');
        b.classList.add(on === twin.same ? 'right' : 'wrong');
        b.append(el('span', 'bone', `${t(twin.same ? 'story.same' : 'story.other')} ${tr(twin.bone)}`));
      }
      box.append(b);
    });
    if (state.twinsDone) {
      const good = p.twins.every((twin, i) => twin.same === state.twins.has(i));
      box.append(note(t(good ? 'story.twinsRight' : 'story.twinsWrong'), good));
      return box;
    }
    const b = button('btn primary twins-check', t('story.check'), () => {
      state.twinsDone = true;
      render();
      $('.related a').focus({ preventScroll: true });
    });
    b.disabled = !state.twins.size;
    box.append(b);
    return box;
  }

  // problems with the same frame, then one that is not finished yet
  function related() {
    const done = progress.all();
    const others = Stories.filter((s) => s !== p);
    const same = others.filter((s) => s.frame === p.frame);
    const fresh = others.find((s) => !done[s.id] && !same.includes(s));
    const box = el('section', 'extra related');
    box.append(el('h3', '', t('story.go')));
    const row = el('div', 'actions');
    const link = (href, text) => {
      const a = el('a', 'btn', text);
      a.href = href;
      row.append(a);
    };
    for (const s of same) link(`story.html#${s.id}`, t('story.sameFrame', { name: tr(s.name) }));
    if (fresh) link(`story.html#${fresh.id}`, t('story.tryNext', { name: tr(fresh.name) }));
    link(p.lesson, t('story.lesson'));
    link('practice.html', t('story.all'));
    box.append(row);
    return box;
  }

  // ---------- controls under the scene ----------

  const slider = $('#fly-t');
  const playBtn = $('#fly-play');
  Object.assign(slider, { min: play.min || 0, max: play.max, step: play.step });
  let playing = false;

  const lockText = () => tr(play.lock(state.t, num));
  function setPlaying(on) {
    playing = on;
    playBtn.textContent = on ? '❚❚' : '▶';
  }
  function moveTo(x) {
    state.t = x;
    state.seen = Math.max(state.seen, x);
    slider.value = x;
    readout();
    const lock = $('.lock');
    if (!lock) return;
    lock.textContent = lockText();
    // the hint was about the previous position
    state.guess = null;
    $('#work .note-line')?.remove();
  }
  function readout() {
    const [text, ok] = play.read(state.t, num, state);
    const out = $('#fly-read');
    out.textContent = tr(text);
    out.className = ok == null ? '' : ok ? 'ok' : 'bad';
    slider.setAttribute('aria-valuetext', out.textContent);
  }
  slider.addEventListener('input', () => {
    setPlaying(false);
    moveTo(+slider.value);
  });
  playBtn.addEventListener('click', () => {
    if (!playing && state.t >= play.max) moveTo(play.min || 0);
    setPlaying(!playing);
  });

  // ---------- the scene ----------

  const cv = $('#scene');
  const ctx = cv.getContext('2d');
  const grown = {};
  const ease = (x) => 1 - (1 - x) ** 3;
  const space = scene.space;
  const cam = space && new Space.Camera(space.cam);
  const ball = space && Space.ballAround(space.fit.map((q) => V.scale(q, space.k)));

  // the scene is there from the start when sentences build it, otherwise from the play stage
  const staged = () => state.stage >= (scene.late ? stageNo('play') : 0);

  function draw(time) {
    const [W, H] = [cv.clientWidth, cv.clientHeight];
    if (!W) return; // hidden
    const dpr = window.devicePixelRatio || 1;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const env = {
      ctx, W, H, C, rgba, clamp, V, num, tr,
      t: state.t,
      seen: state.seen,
      time: still.matches ? 0 : time,
      still: still.matches,
      grow: (id) => ease(grown[id] || 0), // 0 → 1 once the item is answered
      playing: state.reached >= stageNo('play'),
      solved: state.solved,
      extra: now() === 'solve' ? state.extra : null,
      tab: narrow() ? state.tab : null, // null: room for every part of the scene
    };
    env.ship = (at, angle, color, size) => Kit.icon(ctx, 'ship', at, angle, color, size);
    if (!space) return scene.draw(Kit.pen(ctx), env);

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
        Kit.icon(ctx, shape, a, Math.atan2(b[1] - a[1], b[0] - a[0]), color, size);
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

  let last = 0;
  requestAnimationFrame(function loop(time) {
    const dt = Math.min(0.05, (time - last) / 1000);
    last = time;
    for (const x of needed) if (known(x)) grown[x.id] = still.matches ? 1 : Math.min(1, (grown[x.id] || 0) + dt / 1.1);
    if (playing) {
      moveTo(Math.min(play.max, state.t + (dt * (play.max - (play.min || 0))) / 9));
      if (state.t >= play.max) setPlaying(false);
    }
    cam?.step(dt);
    draw(time / 1000);
    requestAnimationFrame(loop);
  });

  if (space) {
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
    for (const b of document.querySelectorAll('#views button')) {
      const goal = { home: cam.home, top: [-Math.PI / 2, Math.PI / 2], side: [-Math.PI / 2, 0] }[b.dataset.view];
      b.addEventListener('click', () => cam.goTo(goal, still.matches));
    }
  }
  $('#views').hidden = !space && !scene.tabs;
  // parts of a flat scene that do not fit together on a phone
  function renderTabs() {
    $('#views').classList.add('tabs-only');
    $('#views').replaceChildren(...scene.tabs.map(([id, name]) => {
      const b = button('', tr(name), () => {
        state.tab = id;
        renderTabs();
        $(`[data-tab="${id}"]`).focus({ preventScroll: true });
      });
      b.dataset.tab = id;
      b.setAttribute('aria-pressed', String(state.tab === id));
      return b;
    }));
  }

  // ---------- page ----------

  const stepName = (i) => t('story.step.' + (p.stages[i] === 'build' && !list ? 'translate' : p.stages[i]));

  function render() {
    I18n.applyStatic(document);
    document.title = `${tr(p.name)} | Lumath`;
    $('#story-name').textContent = tr(p.name);
    $('#stepper').replaceChildren(...p.stages.map((name, i) => {
      const li = el('li');
      const b = button(finished[name]() ? 'done' : '', stepName(i), () => go(i));
      b.disabled = i > state.reached;
      if (i === state.stage) b.setAttribute('aria-current', 'step');
      li.append(b);
      return li;
    }));
    // on a phone the steps scroll sideways: keep the current one in view
    $('#stepper').scrollLeft = $('#stepper [aria-current]').offsetLeft - 40;

    const main = $('#main');
    main.classList.toggle('staged', staged());
    main.classList.toggle('reading', now() === 'read');
    if (scene.tabs) renderTabs();
    cv.setAttribute('aria-label', tr(scene.label));
    slider.setAttribute('aria-label', tr(play.name));
    $('#fly').hidden = state.stage < stageNo('play') || (state.solved && !!play.once);
    renderText();
    const work = $('#work');
    work.replaceChildren();
    views[now()](work);
    work.querySelector('h2').tabIndex = -1;
    slider.value = state.t;
    readout();
  }

  history.scrollRestoration = 'manual'; // another problem starts at the top
  window.addEventListener('hashchange', () => location.reload());
  I18n.bindSwitch($('#lang'));
  render();
  I18n.onChange(render);
})();
