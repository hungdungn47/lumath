// The landing page: one live problem to play with, and a card per grade.
(function () {
  'use strict';

  const t = I18n.t;
  const $ = (s) => document.querySelector(s);
  const { tr, num } = StoryKit;

  // ---------- live demo: the radar problem, complete but without its solution ----------

  const story = Stories.find((s) => s.id === 'radar');
  const view = StoryKit.stage(story.scene);
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const cv = $('#demo-scene');
  const ctx = cv.getContext('2d');
  const slider = $('#demo-t');
  const play = $('#demo-play');
  const { max } = story.play;
  const RUN = 9; // seconds from one end to the other
  let at = 0;
  let playing = false;
  let stopAt = max; // the opening run ends early, with the aircraft in sight

  function moveTo(x) {
    at = x;
    slider.value = x;
    const [text, ok] = story.play.read(at, num);
    const out = $('#demo-read');
    out.textContent = tr(text);
    out.className = ok ? 'ok' : 'bad';
    slider.setAttribute('aria-valuetext', out.textContent);
  }

  function setPlaying(on) {
    playing = on;
    play.textContent = on ? '❚❚' : '▶';
  }

  slider.max = max;
  slider.addEventListener('input', () => {
    setPlaying(false);
    moveTo(+slider.value);
  });
  play.addEventListener('click', () => {
    stopAt = max;
    if (!playing && at >= max) moveTo(0);
    setPlaying(!playing);
  });
  StoryKit.dragToTurn(cv, view.cam);

  let visible = true;
  new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)).observe(cv);

  let last = 0;
  requestAnimationFrame(function loop(time) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (time - last) / 1000);
    last = time;
    if (!visible) return;
    if (playing) {
      moveTo(Math.min(stopAt, at + (dt * max) / RUN));
      if (at >= stopAt) setPlaying(false);
    }
    const [W, H] = [cv.clientWidth, cv.clientHeight];
    const dpr = window.devicePixelRatio || 1;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    view.draw(ctx, W, H, time / 1000, { t: at, seen: at, still: still.matches, grow: () => 1, playing: true, solved: false, extra: null, tab: null });
  });

  // ---------- text ----------

  function renderText() {
    I18n.applyStatic(document);
    cv.setAttribute('aria-label', tr(story.scene.label));
    slider.setAttribute('aria-label', tr(story.play.name));
    moveTo(at);

    const lang = I18n.lang;
    $('#grade-cards').replaceChildren(...Curriculum.map((grade) => {
      const card = document.createElement('a');
      card.className = 'grade-card panel';
      card.href = `problems.html#${grade.id}`;
      const add = (parent, tag, text = '') => parent.appendChild(Object.assign(document.createElement(tag), { textContent: text }));
      add(card, 'h3', grade[lang]);
      add(card, 'p', t('home.gradeInfo', { chapters: grade.chapters.length, lessons: grade.chapters.flatMap((c) => c.lessons).length }));
      const list = add(card, 'ul');
      for (const chapter of grade.chapters) add(list, 'li', chapter[lang]);
      return card;
    }));
  }

  I18n.bindSwitch($('#lang'));
  if (still.matches) at = 5;
  else {
    stopAt = 5;
    setPlaying(true);
  }
  renderText();
  I18n.onChange(renderText);
})();
