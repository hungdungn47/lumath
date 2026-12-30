// The problem list page: every problem (js/bank.js) as a card, by textbook chapter.
// The URL is #g11 for a grade, #g11c5 for a chapter or #all; ?level=2&real=1&… keeps the
// filters. Searching covers every grade.
(function () {
  'use strict';

  const t = I18n.t;
  const { tr, el, progress } = StoryKit;
  const $ = (id) => document.getElementById(id);
  const list = $('catalog');
  const search = $('search');
  const tabs = $('grades');
  const nav = $('chapters');

  const link = (text, href) => Object.assign(el('a', '', text), { href });
  // search ignores case and Vietnamese accents
  const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/−/g, '-').replace(/²/g, '2').replace(/³/g, '3').replace(/\^/g, '');
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

  // ---------- which grade ----------

  // `null` means every grade, written "all" in links and storage.
  const KEY = 'lumath-grade';
  const gradeOf = (id) => (id === 'all' ? null : Curriculum.find((g) => g.id === id || g.chapters.some((c) => c.id === id)));
  const params = new URLSearchParams(location.search);
  let grade = gradeOf(location.hash.slice(1)); // without one in the link, the last choice
  const [entry] = performance.getEntriesByType('navigation');
  const arriving = !entry || entry.type === 'navigate'; // not a reload or Back
  try {
    const saved = localStorage.getItem(KEY);
    // a chapter opened while looking at every grade stays among them after a reload
    if (grade === undefined || (!arriving && saved === 'all')) grade = gradeOf(saved);
  } catch {}
  grade = grade || null;

  function setGrade(next) {
    grade = next;
    try {
      localStorage.setItem(KEY, grade ? grade.id : 'all');
    } catch {}
  }

  // ---------- filters ----------

  const entries = Bank.all();
  const FILTERS = {
    skill: { values: Bank.SKILLS, text: (v) => t('skill.' + v), test: (p, v) => p.skills.includes(v) },
    level: { values: ['1', '2', '3'], text: (v) => t('level.' + v), test: (p, v) => p.level === +v },
    status: { values: ['todo', 'done'], text: (v) => t('catalog.status.' + v), test: (p, v) => (v === 'done') === !!solved[p.id] },
  };
  let solved = {};
  const real = $('real'); // the one filter that is a checkbox

  const chosen = {}; // filter → value, only for filters in use
  for (const [key, { values }] of Object.entries(FILTERS)) if (values.includes(params.get(key))) chosen[key] = params.get(key);
  real.checked = params.get('real') === '1';
  search.value = params.get('q') || '';

  function saveUrl() {
    const q = new URLSearchParams();
    for (const [key, value] of Object.entries(chosen)) q.set(key, value);
    if (real.checked) q.set('real', '1');
    if (search.value.trim()) q.set('q', search.value.trim());
    const text = q.toString();
    try {
      history.replaceState(null, '', location.pathname + (text && '?' + text) + location.hash);
    } catch {} // browsers limit how often this may be called
  }

  // ---------- cards ----------

  // Cards say "Tìm m để"; the visualizer keeps the full exam wording.
  const shorten = (html) => html.replace('Tìm tất cả giá trị của <b>m</b> để', 'Tìm <b>m</b> để');

  function statement({ mod, preset, story }) {
    const text = el('p', story ? 'statement-text clip' : 'statement-text');
    if (story) {
      text.textContent = story.text.map((x) => tr(x.id ? x.text : x)).join(story.layout === 'list' ? ' ' : '');
      return text;
    }
    const state = { ...preset.state };
    // the same sentence the visualizer shows, built from the module itself
    text.innerHTML = shorten(mod.build(state, makeReader(state)).statement);
    text.querySelector('.q')?.remove();
    return text;
  }

  function nameOf({ mod, preset, story }) {
    if (story) return tr(story.name);
    const name = t('nav.' + mod.id);
    return mod.presets.length > 1 ? `${name}: ${t('preset.' + preset.key)}` : name;
  }

  const levelTag = (p) => el('span', `level level-${p.level}`, t('level.' + p.level));
  const realTag = (p) => (p.real ? [el('span', 'skill-tag real', t('catalog.real'))] : []);
  const skillTags = (p) => p.skills.map((s) => el('span', 'skill-tag', t('skill.' + s)));
  function solvedMark(p) {
    if (!solved[p.id]) return [];
    const mark = el('span', 'solved', '✓');
    mark.setAttribute('role', 'img');
    mark.setAttribute('aria-label', t('catalog.solved'));
    return [mark];
  }

  function card(p) {
    const a = el('a', 'problem panel');
    a.href = p.href;
    // lesson ids end in the textbook's lesson number, e.g. g10b17
    const no = t('catalog.lesson', { n: p.lesson.id.split('b')[1] });
    const title = p.lesson[I18n.lang];
    const name = nameOf(p);
    const tags = el('p', 'tags');
    tags.append(...solvedMark(p), levelTag(p), ...realTag(p), ...skillTags(p));
    a.append(el('h3', '', name), el('p', 'problem-lesson', title === name ? no : `${no} · ${title}`), statement(p), tags);
    Thumbs.add(a, p);
    return a;
  }

  // Everything is built once per language; filter() picks what shows.
  let chapters = [];
  function render() {
    const lang = I18n.lang;
    solved = progress.all();
    for (const p of entries) {
      p.card = card(p);
      const words = [nameOf(p), p.card.textContent, p.grade[lang], p.chapter[lang]].join(' ');
      const hay = fold(words);
      p.find = `${hay} ${(hay.match(/lop \d+/g) || []).join(' ').replace(/lop /g, 'lop')}`; // "lop12"
    }
    chapters = Curriculum.flatMap((g) => g.chapters.map((chapter, i) => {
      const box = el('section', 'chapter');
      box.id = chapter.id;
      const where = el('p', 'chapter-no');
      const grid = el('div', 'problems');
      const problems = entries.filter((p) => p.chapter === chapter);
      grid.append(...problems.map((p) => p.card));
      box.append(where, el('h2', '', chapter[lang]), grid);
      return { grade: g, chapter, box, where, no: t('catalog.chapter', { n: ROMAN[i] }), problems };
    }));
    list.replaceChildren(...chapters.map((c) => c.box));
    for (const [key, { values, text }] of Object.entries(FILTERS)) {
      const option = (value, label) => Object.assign(el('option', '', label), { value });
      $(key).replaceChildren(option('', t(`catalog.${key}.all`)), ...values.map((v) => option(v, text(v))));
    }
    filter();
  }

  // Shows the chosen grade, or while searching every match in all grades.
  let shown = [];
  function filter() {
    const lang = I18n.lang;
    const words = fold(search.value).split(/\s+/).filter(Boolean);
    const searching = words.length > 0;
    // the whole phrase if any problem has it, otherwise every word in any order: without
    // accents "duong tron" (circle) would also match "đường … trong"
    const phrase = words.join(' ');
    const terms = entries.some((p) => p.find.includes(phrase)) ? [phrase] : words;
    const using = Object.entries(chosen);
    shown = entries.filter((p) =>
      (searching || !grade || p.grade === grade) && (!real.checked || p.real) && terms.every((w) => p.find.includes(w)) && using.every(([key, value]) => FILTERS[key].test(p, value)));
    const visible = new Set(shown);
    for (const p of entries) p.card.hidden = !visible.has(p);
    for (const c of chapters) {
      c.box.hidden = !c.problems.some((p) => visible.has(p));
      c.where.textContent = searching || !grade ? `${c.grade[lang]} · ${c.no}` : c.no;
    }

    const tab = (text, id, on) => {
      const a = link(text, '#' + id);
      if (!searching && on) a.setAttribute('aria-current', 'page');
      return a;
    };
    tabs.replaceChildren(tab(t('catalog.allGrades'), 'all', !grade), ...Curriculum.map((g) => tab(g[lang], g.id, g === grade)));
    const open = chapters.filter((c) => !c.box.hidden);
    // with several grades in view, each starts with its name
    nav.replaceChildren(...open.flatMap((c, i) => [
      ...((searching || !grade) && c.grade !== open[i - 1]?.grade ? [el('span', 'nav-grade', c.grade[lang])] : []),
      link(c.chapter[lang], '#' + c.chapter.id),
    ]));
    nav.hidden = !open.length;
    for (const key of Object.keys(FILTERS)) {
      $(key).value = chosen[key] || '';
      $(key).classList.toggle('on', key in chosen);
    }
    const filtering = using.length > 0 || real.checked;
    $('clear').hidden = !filtering;
    $('empty').hidden = shown.length > 0;
    $('random').disabled = !shown.length;
    $('count').textContent = searching || filtering ? t(shown.length === 1 ? 'catalog.found.one' : 'catalog.found', { n: shown.length }) : '';
    clicked = null;
    current = null;
    markChapter();
  }

  function refilter() {
    filter();
    saveUrl();
    window.scrollTo(0, 0);
  }

  for (const key of Object.keys(FILTERS)) {
    $(key).addEventListener('change', (e) => {
      if (e.target.value) chosen[key] = e.target.value;
      else delete chosen[key];
      refilter();
    });
  }
  real.addEventListener('change', refilter);
  function clearFilters() {
    for (const key of Object.keys(chosen)) delete chosen[key];
    real.checked = false;
  }
  $('clear').addEventListener('click', () => {
    clearFilters();
    refilter();
    $('skill').focus();
  });
  $('random').addEventListener('click', () => {
    const fresh = shown.filter((p) => !solved[p.id]);
    const from = fresh.length ? fresh : shown;
    location.href = from[Math.floor(Math.random() * from.length)].href;
  });

  // ---------- moving around ----------

  // The part above the cards is fixed on wide screens; its height places everything below.
  const head = $('head');
  new ResizeObserver(() => document.documentElement.style.setProperty('--head', `${head.offsetHeight}px`)).observe(head);
  document.documentElement.style.setProperty('--head', `${head.offsetHeight}px`);

  let current = null;
  let clicked = null; // a chapter near the end may never reach the top, so a click wins until the reader scrolls

  function markChapter() {
    head.classList.toggle('over', window.scrollY > 4);
    if (nav.hidden) return;
    const links = [...nav.querySelectorAll('a')];
    const line = parseFloat(getComputedStyle(chapters[0].box).scrollMarginTop) + 80;
    const at = links.filter((a) => $(a.hash.slice(1)).getBoundingClientRect().top < line).pop() || links[0];
    const next = clicked || (at && at.hash);
    if (next === current) return;
    current = next;
    for (const a of links) {
      if (a.hash !== current) {
        a.removeAttribute('aria-current');
        continue;
      }
      a.setAttribute('aria-current', 'true');
      // keep it in sight in the list itself, without moving the page
      nav.scrollTo({ left: a.offsetLeft - 16, top: a.offsetTop - nav.clientHeight / 2 });
    }
  }

  // Goes to the grade or chapter in a "#…" link.
  function open(hash) {
    const next = gradeOf(hash);
    if (next === undefined) return;
    const isGrade = !next || next.id === hash;
    // chapter links in search results stay within the results
    if (isGrade || !$(hash) || $(hash).hidden) {
      search.value = '';
      // a link to a chapter must not land on one the filters have emptied
      if (!isGrade) clearFilters();
      setGrade(next);
      filter();
    }
    saveUrl();
    if (isGrade) return window.scrollTo(0, 0);
    $(hash).scrollIntoView();
    clicked = '#' + hash;
    markChapter();
  }

  // Clicks are handled here as well as hashchange: the hash may already be the same.
  for (const box of [tabs, nav]) {
    box.addEventListener('click', (e) => {
      const a = e.target.closest('a');
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      const { hash } = a;
      history.replaceState(null, '', hash); // so Back from a problem returns here
      open(hash.slice(1));
      // the tabs were redrawn; keep keyboard focus on the same link
      box.querySelector(`a[href="${hash}"]`)?.focus({ preventScroll: true });
    });
  }
  window.addEventListener('hashchange', () => open(location.hash.slice(1)));
  window.addEventListener('scroll', markChapter, { passive: true });
  for (const type of ['wheel', 'touchmove', 'keydown', 'pointerdown']) window.addEventListener(type, () => (clicked = null), { passive: true });

  search.addEventListener('input', refilter);

  // ---------- go ----------

  function syncText() {
    I18n.applyStatic(document);
    search.placeholder = t('catalog.search');
    render();
  }

  I18n.bindSwitch($('lang'));
  I18n.onChange(syncText);
  syncText();
  // finished problems are marked when Back brings this page out of the browser's memory
  window.addEventListener('pageshow', (e) => e.persisted && render());
  // on Back and reload the browser restores the scroll position itself
  if (location.hash && arriving) open(location.hash.slice(1));
})();
