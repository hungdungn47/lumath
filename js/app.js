// UI controller shared by every module: module tabs, problem builder, m slider /
// autoplay, walkthrough and step panel. Modules live in js/modules/.
(function () {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const C = window.SceneColors;
  const { frac, setStr, ineqStr } = Solver;
  const t = I18n.t;

  const scene = new Scene($('#scene'));
  const slider = $('#mslider');
  let mod = null; // current module definition
  let state = null; // its builder values
  let built = null; // { R, view, statement, intro, combine, combineNote }
  let R = null;
  let revealed = false;
  let playing = false;
  let phase = 0;
  let dragging = false;
  let tween = null;
  let walkToken = 0;

  // ---------- builder ----------

  const sel = $('#preset');
  function fillPresets() {
    const keep = sel.value;
    sel.innerHTML = '';
    mod.presets.forEach((p, i) => sel.add(new Option(p.math ? `${t('preset.' + p.key)}: ${p.math}` : t('preset.' + p.key), i)));
    sel.add(new Option(t('preset.custom'), 'custom'));
    if (keep) sel.value = keep;
  }

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  function custom() {
    sel.value = 'custom';
  }

  // Box labels may be translated by the module; they are refreshed on a language switch.
  const labelText = (text) => (mod.label ? mod.label(text) : text);
  function labelled(node, text) {
    node.dataset.label = text;
    node.textContent = labelText(text);
    return node;
  }

  let inputTimer = 0;
  function buildRows() {
    const box = $('#rows');
    box.innerHTML = '';
    for (const row of mod.rows) {
      const line = el('div', 'set-row');
      line.dataset.set = row.color;
      line.append(labelled(el('span', 'set-name'), row.name));
      for (const item of row.items) {
        if (typeof item === 'string') {
          line.append(labelled(el('span', 'semi'), item));
        } else if (item.br) {
          const b = el('button', 'br');
          b.dataset.key = item.br;
          b.dataset.end = item.end;
          if (item.input) b.dataset.input = item.input;
          b.title = t('build.bracketTitle');
          b.addEventListener('click', () => {
            state[item.br] = !state[item.br];
            custom();
            b.classList.remove('flip');
            void b.offsetWidth;
            b.classList.add('flip');
            syncBrackets();
            rebuild();
          });
          line.append(b);
        } else if (item.select) {
          const s = el('select', 'field');
          s.dataset.key = item.select;
          s.setAttribute('aria-label', row.name);
          for (const [value, text] of item.options) s.add(labelled(new Option('', value), text));
          s.addEventListener('change', () => {
            state[item.select] = s.value;
            custom();
            rebuild();
          });
          line.append(s);
        } else {
          const inp = el('input');
          inp.dataset.key = item.input;
          inp.spellcheck = false;
          inp.autocomplete = 'off';
          inp.setAttribute('aria-label', `${row.name} ${item.input}`);
          inp.addEventListener('input', () => {
            state[item.input] = inp.value;
            custom();
            syncBrackets();
            clearTimeout(inputTimer);
            inputTimer = setTimeout(rebuild, 300);
          });
          line.append(inp);
        }
      }
      box.append(line);
    }
  }

  function buildRels() {
    const box = $('#rels');
    box.innerHTML = '';
    for (const rel of mod.rels) {
      const b = el('button');
      b.dataset.rel = rel.key;
      b.append(el('span', 'sym', rel.sym()));
      if (rel.words()) b.append(el('span', 'words', rel.words()));
      b.classList.toggle('active', state.rel === rel.key);
      b.addEventListener('click', () => {
        state.rel = rel.key;
        custom();
        syncInputs();
        rebuild();
      });
      box.append(b);
    }
  }

  function syncInputs() {
    for (const f of $$('#rows [data-key]')) if (!f.matches('.br')) f.value = state[f.dataset.key];
    syncBrackets();
    for (const b of $$('#rels button')) b.classList.toggle('active', b.dataset.rel === state.rel);
  }

  function syncBrackets() {
    for (const b of $$('#rows .br')) {
      const inf = !!b.dataset.input && /inf|∞/i.test(state[b.dataset.input]);
      const closed = state[b.dataset.key] && !inf;
      b.textContent = b.dataset.end === 'lo' ? (closed ? '[' : '(') : closed ? ']' : ')';
      b.disabled = inf;
    }
  }

  function loadPreset(p) {
    Object.assign(state, p.state);
    syncInputs();
    rebuild();
  }

  sel.addEventListener('change', () => {
    if (sel.value !== 'custom') loadPreset(mod.presets[+sel.value]);
  });

  // ---------- solve + render ----------

  // Returns false (and shows why) when the inputs don't make a problem.
  function solve() {
    const err = $('#error');
    for (const i of $$('#rows input')) i.classList.remove('bad');
    try {
      built = mod.build(state, makeReader(state));
    } catch (e) {
      if (!e.key) console.error(e);
      err.textContent = e.message;
      // a range error names both of its ends
      for (const key of [].concat(e.key || [])) {
        const bad = $(`#rows input[data-key="${key}"]`);
        if (bad) bad.classList.add('bad');
      }
      return false;
    }
    err.textContent = '';
    R = built.R;
    return true;
  }

  function rebuild() {
    if (!solve()) return;
    cancelWalk();
    stopTween();
    scene.setProblem(built.view, R);
    showViews();

    slider.min = scene.mMin;
    slider.max = scene.mMax;
    const start = scene.mMin + (scene.mMax - scene.mMin) * 0.15;
    scene.m = scene.targetM = Math.round(start * 10) / 10;
    slider.value = scene.m;
    scene.prevPaintM = null;

    revealed = false;
    $('#explain').hidden = true;
    $('#chips').innerHTML = '';
    $('#reveal').textContent = t('btn.reveal');
    renderStatement();
    renderSteps();
    renderAnswer();
  }

  function renderStatement() {
    const box = $('#statement');
    box.innerHTML = built.statement;
    box.classList.remove('pop');
    void box.offsetWidth;
    box.classList.add('pop');
  }

  function stepHTML(atom, idx, color, delay) {
    const lines = atom.lines.map((l, i) => {
      const last = i === atom.lines.length - 1;
      return `${i ? '<span class="arrow">⇔</span>' : ''}<span class="${last && i ? 'res' : ''}">${l}</span>`;
    });
    if (atom.flipped) lines.push(`<span class="note">${t('steps.flip')}</span>`);
    return `
      <div class="step" data-i="${idx}" style="--c:${color}; animation-delay:${delay}ms">
        <div class="step-head"><span class="tag">${atom.tag}</span><span class="say">${atom.say}</span><span class="live"></span></div>
        ${atom.compare && atom.kind === 'condition' ? `<div class="compare">${atom.compare}</div>` : ''}
        <div class="math">${lines.join('')}</div>
        ${atom.why ? `<div class="why">${atom.why}</div>` : ''}
      </div>`;
  }

  function renderSteps() {
    // CSS variables (not track.color) so the cards follow theme changes without re-rendering
    const parts = [`<div class="intro">${built.intro}</div>`];
    scene.tracks.forEach((tr, i) => parts.push(stepHTML(tr.atom, i, tr.colorVar, i * 120)));
    parts.push(`
      <div class="step combine" data-i="answer" style="animation-delay:${scene.tracks.length * 120}ms">
        <div class="step-head"><span class="tag">✓</span><span class="say">${t('steps.combine')}</span><span class="live"></span></div>
        <div class="why">${built.combine}: <span style="font-family:var(--mono);color:var(--strong)">${setStr(R.condSet)}</span></div>
        ${built.combineNote ? `<div class="why">${built.combineNote}</div>` : ''}
      </div>`);
    $('#steps').innerHTML = parts.join('');
    liveKey = '';

    for (const card of $$('.step')) {
      const key = card.dataset.i === 'answer' ? 'answer' : +card.dataset.i;
      card.addEventListener('mouseenter', () => {
        if (!walking()) scene.focus = key;
      });
      card.addEventListener('mouseleave', () => {
        if (!walking()) scene.focus = null;
      });
      card.addEventListener('click', () => {
        cancelWalk();
        stopPlay();
        scene.focus = key;
        const atom = key === 'answer' ? null : scene.tracks[key].atom;
        const target = !atom ? insidePoint(R.solution) : atom.bound !== undefined ? atom.bound : insidePoint(atom.set);
        if (target !== null) tweenTo(clampM(target), 0.9);
      });
    }
  }

  function renderAnswer() {
    const empty = !R.solution.length;
    let note = '';
    if (empty) note = t('answer.empty');
    else if (R.solution.every((iv) => iv.lo === iv.hi)) {
      note = R.solution.length === 1 ? t('answer.point') : t('answer.points', { n: R.solution.length });
    }
    $('#answer').innerHTML = `
      <div class="answer-label">${t('answer.label')}</div>
      <div class="answer-main">m ∈ ${setStr(R.solution)}</div>
      <div class="answer-sub">${ineqStr(R.solution)}</div>
      ${note ? `<div class="answer-note">${note}</div>` : ''}
      <div class="answer-note">${t('answer.track', { rel: R.relSym })}</div>`;
  }

  function renderChips() {
    const box = $('#chips');
    if (!R.criticals.length) {
      box.innerHTML = '';
      return;
    }
    box.innerHTML = `<span class="lbl">${t('chips.label')}</span>` +
      R.criticals.map((c, i) => `<button class="chip" data-m="${c}" style="animation-delay:${i * 80}ms">m = ${frac(c)}</button>`).join('');
    for (const ch of box.querySelectorAll('.chip')) {
      ch.addEventListener('click', () => {
        cancelWalk();
        stopPlay();
        tweenTo(+ch.dataset.m, 0.8);
      });
    }
  }

  function insidePoint(S) {
    if (!S.length) return null;
    const iv = S[0];
    if (Number.isFinite(iv.lo) && Number.isFinite(iv.hi)) return (iv.lo + iv.hi) / 2;
    if (Number.isFinite(iv.lo)) return iv.lo + Math.max(1, (scene.mMax - scene.mMin) * 0.1);
    if (Number.isFinite(iv.hi)) return iv.hi - Math.max(1, (scene.mMax - scene.mMin) * 0.1);
    return 0;
  }

  function reveal() {
    if (revealed) return;
    revealed = true;
    scene.reveal(true);
    $('#explain').hidden = false;
    $('#reveal').textContent = t('btn.revealed');
    renderChips();
    renderSteps();
  }

  // ---------- motion ----------

  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  function tweenTo(m, dur = 1) {
    if (tween) tween.resolve();
    return new Promise((resolve) => {
      tween = { from: scene.targetM, to: m, t: 0, dur, resolve };
    });
  }

  function stopTween() {
    if (tween) tween.resolve();
    tween = null;
  }

  function stopPlay() {
    playing = false;
    $('#play').textContent = '▶';
    $('#play').classList.remove('playing');
  }

  function startPlay() {
    cancelWalk();
    stopTween();
    playing = true;
    const u = clamp01((scene.m - scene.mMin) / (scene.mMax - scene.mMin));
    phase = Math.acos(1 - 2 * u);
    $('#play').textContent = '❚❚';
    $('#play').classList.add('playing');
  }

  const clamp01 = (x) => Math.max(0, Math.min(1, x));

  scene.onTick = (dt) => {
    if (!R) return;
    if (playing) {
      phase += dt * 0.55;
      const u = 0.5 - 0.5 * Math.cos(phase);
      scene.targetM = scene.mMin + (scene.mMax - scene.mMin) * u;
    } else if (tween) {
      tween.t += dt;
      const k = Math.min(1, tween.t / tween.dur);
      scene.targetM = tween.from + (tween.to - tween.from) * ease(k);
      if (k >= 1) {
        scene.targetM = tween.to;
        const done = tween.resolve;
        tween = null;
        setTimeout(done, 200); // let the eased value land first
      }
    }
    if (!dragging) slider.value = scene.m;
    updateLive();
  };

  // live ✓/✗ badges on the steps
  let liveKey = '';
  function updateLive() {
    if (!revealed) return;
    const marks = scene.tracks.map((tr) => Solver.contains(tr.atom.set, scene.m));
    marks.push(Solver.contains(R.solution, scene.m));
    const key = marks.join() + scene.focus;
    if (key === liveKey) return;
    liveKey = key;
    for (const el of $$('.step')) {
      const i = el.dataset.i === 'answer' ? marks.length - 1 : +el.dataset.i;
      const live = el.querySelector('.live');
      live.textContent = t(marks[i] ? 'live.true' : 'live.false', { m: dec(scene.m) });
      live.className = 'live ' + (marks[i] ? 'ok' : 'bad');
      el.classList.toggle('focus', scene.focus === (el.dataset.i === 'answer' ? 'answer' : i));
    }
  }
  // refresh the m value in badges even when truth doesn't change
  setInterval(() => {
    liveKey = '';
  }, 120);

  const dec = (v) => String(Math.round(v * 100) / 100).replace('-', '−');

  slider.addEventListener('pointerdown', () => {
    dragging = true;
    cancelWalk();
    stopPlay();
  });
  window.addEventListener('pointerup', () => {
    dragging = false;
  });
  slider.addEventListener('input', () => {
    cancelWalk();
    stopPlay();
    stopTween();
    // snap to a key value when close, so single-point answers can be reached by dragging
    const v = +slider.value;
    const near = R.criticals.find((c) => Math.abs(c - v) < (scene.mMax - scene.mMin) / 250);
    scene.targetM = near ?? v;
  });

  $('#play').addEventListener('click', () => (playing ? stopPlay() : startPlay()));
  $('#reveal').addEventListener('click', reveal);
  $('#walk').addEventListener('click', walkthrough);

  window.addEventListener('keydown', (e) => {
    if (e.target.matches('input:not([type=range]), select') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Space') {
      e.preventDefault();
      playing ? stopPlay() : startPlay();
    } else if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
      e.preventDefault();
      cancelWalk();
      stopPlay();
      const d = (e.shiftKey ? 1 : 0.1) * (e.code === 'ArrowLeft' ? -1 : 1);
      scene.targetM = Math.max(scene.mMin, Math.min(scene.mMax, Math.round((scene.targetM + d) * 100) / 100));
    } else if (scene.view?.cam && 'wasd'.includes(e.key.toLowerCase())) {
      const [yaw, pitch] = { a: [-1, 0], d: [1, 0], w: [0, 1], s: [0, -1] }[e.key.toLowerCase()];
      scene.view.cam.turn(yaw * 0.12, pitch * 0.12);
    } else if (e.key === 'r' || e.key === 'R') reveal();
  });

  // ---------- turning a space figure ----------

  const canvas = $('#scene');
  const views = $('#views');

  function showViews() {
    const { cam, hasKey, height } = scene.view;
    views.hidden = !cam;
    canvas.classList.toggle('turns', !!cam);
    views.style.top = `${height - 40}px`;
    views.querySelector('[data-view="key"]').hidden = !hasKey;
  }
  window.addEventListener('resize', () => scene.view && showViews());

  views.addEventListener('click', (e) => {
    const name = e.target.dataset.view;
    if (name) scene.view.show(name, scene.m);
  });

  let grab = null; // last pointer position while dragging
  canvas.addEventListener('pointerdown', (e) => {
    if (!scene.view?.cam || e.button || e.offsetY > scene.view.height) return;
    grab = { id: e.pointerId, x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('turning');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!grab || e.pointerId !== grab.id || !scene.view.cam) return;
    scene.view.cam.turn((grab.x - e.clientX) * 0.009, (e.clientY - grab.y) * 0.009);
    [grab.x, grab.y] = [e.clientX, e.clientY];
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(type, () => {
      grab = null;
      canvas.classList.remove('turning');
    });
  }
  canvas.addEventListener('dblclick', (e) => {
    if (scene.view?.cam && e.offsetY <= scene.view.height) scene.view.show('home');
  });

  // ---------- walkthrough ----------

  const walking = () => walkActive;
  let walkActive = false;

  function cancelWalk() {
    walkToken++;
    walkActive = false;
    $('#walk').textContent = t('btn.walk');
  }

  async function walkthrough() {
    if (walkActive) {
      cancelWalk();
      scene.focus = null;
      return;
    }
    cancelWalk();
    stopPlay();
    const tok = walkToken;
    walkActive = true;
    $('#walk').textContent = t('btn.stop');
    reveal();
    const alive = () => tok === walkToken;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const span = scene.mMax - scene.mMin;

    const seen = [];
    for (let i = 0; i < scene.tracks.length && alive(); i++) {
      const atom = scene.tracks[i].atom;
      scene.focus = i;
      const card = document.querySelector(`.step[data-i="${i}"]`);
      if (card) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      const d = Math.max(1, span * 0.14);
      // every boundary of this condition not visited yet, approached from the failing side
      const bounds = atom.bound !== undefined ? [atom.bound] : atom.set.flatMap((iv) => [iv.lo, iv.hi])
        .filter((x) => Number.isFinite(x) && !seen.some((y) => Math.abs(x - y) < 1e-6) && seen.push(x));
      if (!bounds.length) {
        const inside = insidePoint(atom.set);
        if (inside !== null) await tweenTo(clampM(inside), 1.0);
        await wait(1500);
        continue;
      }
      for (const bound of bounds) {
        if (!alive()) break;
        const passDir = atom.dir
          ? (atom.dir === '<' || atom.dir === '<=' ? -1 : 1)
          : (Solver.contains(atom.set, bound + 0.01) ? 1 : -1);
        await tweenTo(clampM(bound - passDir * d), 1.1);
        if (!alive()) break;
        await wait(450);
        await tweenTo(bound, 1.0);
        if (!alive()) break;
        await wait(1300);
        await tweenTo(clampM(bound + passDir * d), 1.0);
        if (!alive()) break;
        await wait(700);
      }
    }
    if (!alive()) return;

    scene.focus = 'answer';
    const card = document.querySelector('.step[data-i="answer"]');
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    const target = insidePoint(R.solution);
    if (target !== null) await tweenTo(clampM(target), 1.2);
    if (!alive()) return;
    for (const iv of R.solution) {
      const a = Math.max(scene.mPx(iv.lo), scene.padL);
      const b = Math.min(scene.mPx(iv.hi), scene.W - scene.mPadR);
      for (let k = 0; k <= 4; k++) scene.burst(a + ((b - a) * k) / 4, scene.answerY(), C.yes, 26, 200);
    }
    await wait(2200);
    if (!alive()) return;
    scene.focus = null;
    cancelWalk();
  }

  const clampM = (m) => Math.max(scene.mMin, Math.min(scene.mMax, m));

  // ---------- modules ----------

  const tabs = $('#tabs');

  // Breadcrumb to the lesson, then the problem types of the same chapter.
  function buildTabs() {
    tabs.innerHTML = '';
    tabs.setAttribute('aria-label', t('modules.label'));
    const lang = I18n.lang;
    for (const grade of Curriculum) {
      for (const chapter of grade.chapters) {
        const lesson = chapter.lessons.find((l) => l.types.includes(mod.id));
        if (!lesson) continue;
        const crumb = el('div', 'crumb');
        const link = (text, href) => Object.assign(el('a', '', text), { href });
        crumb.append(
          link(t('catalog.link'), 'problems.html'),
          link(grade[lang], `problems.html#${grade.id}`),
          link(chapter[lang], `problems.html#${chapter.id}`),
          el('b', '', lesson[lang]),
        );
        const line = el('div', 'tab-row');
        for (const id of chapter.lessons.flatMap((l) => l.types)) {
          const a = el('a', id === mod.id ? 'tab active' : 'tab', t('nav.' + id));
          a.href = '#' + id;
          if (id === mod.id) a.setAttribute('aria-current', 'page');
          line.append(a);
        }
        tabs.append(crumb, line);
        return;
      }
    }
  }

  // Everything around the canvas that depends on the module and language.
  function renderChrome() {
    buildTabs();
    $('.tagline').innerHTML = t('tagline.' + mod.id);
    $('#hint').innerHTML = t(mod.hint);
    // one example only: editing a box already makes the problem your own
    sel.hidden = sel.previousElementSibling.hidden = mod.presets.length < 2;
    $('#find').textContent = t(mod.findTitle);
    // a single question has nothing to choose between
    $('#find').hidden = $('#rels').hidden = mod.rels.length < 2;
    $('#legend').hidden = !mod.brackets;
    for (const node of $$('#rows [data-label]')) node.textContent = labelText(node.dataset.label);
    for (const b of $$('#rows .br')) b.title = t('build.bracketTitle');
    fillPresets();
    buildRels();
  }

  // The URL is #module, or #module/n to open its n-th example (links from the problem list).
  function openModule() {
    const [id, index] = location.hash.slice(1).split('/');
    const next = Modules.find((m) => m.id === id) || Modules[0];
    const preset = next.presets[index];
    if (next === mod && !preset) return;
    cancelWalk();
    stopPlay();
    stopTween();
    clearTimeout(inputTimer);
    mod = next;
    if (preset) mod.saved = { state: { ...preset.state }, preset: index };
    else if (!mod.saved) mod.saved = { state: { ...mod.presets[0].state }, preset: '0' };
    state = mod.saved.state;
    sel.innerHTML = '';
    buildRows();
    renderChrome();
    sel.value = mod.saved.preset;
    syncInputs();
    rebuild();
  }

  window.addEventListener('hashchange', () => {
    if (mod) mod.saved.preset = sel.value;
    openModule();
  });

  // ---------- language ----------

  const langBox = $('#lang');

  function syncLangSwitch() {
    langBox.dataset.lang = I18n.lang;
    for (const b of langBox.querySelectorAll('button')) b.classList.toggle('active', b.dataset.lang === I18n.lang);
  }

  for (const b of langBox.querySelectorAll('button')) b.addEventListener('click', () => I18n.setLang(b.dataset.lang));

  // Re-translate everything in place: m, reveal state and the animation keep going.
  I18n.onChange(() => {
    syncLangSwitch();
    I18n.applyStatic(document);
    renderChrome();
    $('#walk').textContent = t(walkActive ? 'btn.stop' : 'btn.walk');
    $('#reveal').textContent = t(revealed ? 'btn.revealed' : 'btn.reveal');
    // on a parse error this only re-raises the message in the new language
    if (solve()) {
      scene.setText(R);
      renderStatement();
      renderSteps();
      renderAnswer();
      if (revealed) renderChips();
    }
    for (const node of $$('.builder, .explain .panel, .controls')) {
      node.classList.remove('relang');
      void node.offsetWidth;
      node.classList.add('relang');
    }
  });

  // ---------- go ----------

  syncLangSwitch();
  I18n.applyStatic(document);
  $('#walk').textContent = t('btn.walk');
  openModule();
})();
