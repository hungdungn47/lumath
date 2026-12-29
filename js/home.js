// The landing page: one live problem to drag, and a card per grade.
(function () {
  'use strict';

  const t = I18n.t;
  const $ = (s) => document.querySelector(s);

  // ---------- live demo: the first intervals problem ----------

  const mod = Modules.find((m) => m.id === 'intervals');
  const state = { ...mod.presets[0].state };
  const scene = new Scene($('#demo-scene'), { compact: true });
  const slider = $('#demo-m');
  const play = $('#demo-play');
  let playing = false;
  let phase = 0;
  let stopAt = Infinity; // the opening run ends by itself

  const range = () => scene.mMax - scene.mMin;
  const phaseOf = (m) => Math.acos(1 - (2 * (m - scene.mMin)) / range());

  function setPlaying(on) {
    playing = on;
    if (on) phase = phaseOf(scene.m);
    else stopAt = Infinity;
    play.textContent = on ? '❚❚' : '▶';
  }

  // The tried part of the slider: green where the condition holds, red where it fails.
  let painted = '';
  function paintTrack() {
    const { paint } = scene;
    const color = { 1: 'var(--yes)', '-1': 'var(--no)', 0: 'transparent' };
    const stops = [];
    for (let i = 0, from = 0; i < paint.length; i++) {
      if (paint[i + 1] === paint[i]) continue;
      stops.push(`${color[paint[i]]} ${(from / paint.length) * 100}% ${((i + 1) / paint.length) * 100}%`);
      from = i + 1;
    }
    const next = `linear-gradient(90deg, ${stops.join(', ')})`;
    if (next !== painted) slider.style.setProperty('--tried', (painted = next));
  }

  scene.onTick = (dt) => {
    if (playing) {
      phase += dt * 0.75;
      scene.targetM = scene.mMin + (range() * (1 - Math.cos(phase))) / 2;
      slider.value = scene.targetM;
      if (phase >= stopAt) setPlaying(false);
    }
    paintTrack();
  };

  slider.addEventListener('input', () => {
    setPlaying(false);
    scene.targetM = +slider.value;
  });
  play.addEventListener('click', () => setPlaying(!playing));

  function startDemo() {
    const { R, view } = mod.build(state, makeReader(state));
    scene.setProblem(view, R);
    slider.min = scene.mMin;
    slider.max = scene.mMax;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    scene.m = scene.targetM = still ? 1 : -8;
    slider.value = scene.m;
    if (still) return;
    // once across and back, ending where the sets overlap
    setPlaying(true);
    stopAt = 2 * Math.PI - phaseOf(1);
  }

  // ---------- text ----------

  function renderText() {
    I18n.applyStatic(document);
    const { R, statement } = mod.build(state, makeReader(state));
    scene.setText(R);
    $('#demo-statement').innerHTML = statement;
    $('#demo-statement .q')?.remove();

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
  startDemo();
  renderText();
  I18n.onChange(renderText);
})();
