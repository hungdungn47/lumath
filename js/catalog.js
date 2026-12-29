// The problem list page: one card per problem type, one grade at a time, by chapter.
// The URL is #g11 for a grade or #g11c5 for a chapter. Searching covers every grade.
(function () {
  'use strict';

  const t = I18n.t;
  const $ = (id) => document.getElementById(id);
  const list = $('catalog');
  const search = $('search');
  const tabs = $('grades');
  const nav = $('chapters');

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const link = (text, href) => Object.assign(el('a', '', text), { href });
  // search ignores case and Vietnamese accents
  const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/−/g, '-').replace(/²/g, '2').replace(/³/g, '3').replace(/\^/g, '');
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

  // ---------- which grade ----------

  const KEY = 'lumath-grade';
  const gradeOf = (hash) => Curriculum.find((g) => g.id === hash || g.chapters.some((c) => c.id === hash));
  let grade = gradeOf(location.hash.slice(1));
  if (!grade) {
    try {
      grade = gradeOf(localStorage.getItem(KEY));
    } catch {}
  }
  grade = grade || Curriculum[0];

  function setGrade(next) {
    grade = next;
    try {
      localStorage.setItem(KEY, grade.id);
    } catch {}
  }

  // ---------- cards ----------

  // Cards say "Tìm m để"; the visualizer keeps the full exam wording.
  const shorten = (html) => html.replace('Tìm tất cả giá trị của <b>m</b> để', 'Tìm <b>m</b> để');

  function statement(mod, preset) {
    const state = { ...preset.state };
    const text = el('p', 'statement-text');
    // the same sentence the visualizer shows, built from the module itself
    text.innerHTML = shorten(mod.build(state, makeReader(state)).statement);
    text.querySelector('.q')?.remove();
    return text;
  }

  function card(lesson, mod) {
    const a = el('a', 'problem panel');
    a.href = `visualize.html#${mod.id}/0`;
    const name = t('nav.' + mod.id);
    // lesson ids end in the textbook's lesson number, e.g. g10b17
    const no = t('catalog.lesson', { n: lesson.id.split('b')[1] });
    const title = lesson[I18n.lang];
    const texts = mod.presets.map((preset) => statement(mod, preset));
    a.append(el('h3', '', name), el('p', 'problem-lesson', title === name ? no : `${no} · ${title}`), texts[0]);
    if (mod.presets.length > 1) a.append(el('p', 'problem-more', t('catalog.examples', { n: mod.presets.length })));
    Thumbs.add(a, mod, mod.presets[0]);
    // every example is searchable, not just the one shown
    a.dataset.find = [name, no, title, ...mod.presets.map((p) => t('preset.' + p.key)), ...texts.map((x) => x.textContent)].join(' ');
    return a;
  }

  // Every chapter of every grade is built once per language; filter() picks what shows.
  let chapters = [];
  function render() {
    const lang = I18n.lang;
    const byId = Object.fromEntries(Modules.map((m) => [m.id, m]));
    chapters = Curriculum.flatMap((g) => g.chapters.map((chapter, i) => {
      const box = el('section', 'chapter');
      box.id = chapter.id;
      const where = el('p', 'chapter-no');
      const grid = el('div', 'problems');
      for (const lesson of chapter.lessons) grid.append(...lesson.types.map((id) => card(lesson, byId[id])));
      box.append(where, el('h2', '', chapter[lang]), grid);
      for (const item of grid.children) {
        const hay = fold(`${item.dataset.find} ${g[lang]} ${chapter[lang]}`);
        item.dataset.find = `${hay} ${(hay.match(/lop \d+/g) || []).join(' ').replace(/lop /g, 'lop')}`; // "lop12"
      }
      return { grade: g, chapter, box, where, no: t('catalog.chapter', { n: ROMAN[i] }), cards: [...grid.children] };
    }));
    list.replaceChildren(...chapters.map((c) => c.box));
    filter();
  }

  // Shows the chosen grade, or while searching every match in all grades.
  function filter() {
    const lang = I18n.lang;
    const words = fold(search.value).split(/\s+/).filter(Boolean);
    const searching = words.length > 0;
    // the whole phrase if any card has it, otherwise every word in any order: without
    // accents "duong tron" (circle) would also match "đường … trong"
    const phrase = words.join(' ');
    const terms = chapters.some((c) => c.cards.some((item) => item.dataset.find.includes(phrase))) ? [phrase] : words;
    let found = 0;
    const visible = chapters.filter((c) => {
      let n = 0;
      for (const item of c.cards) {
        item.hidden = !terms.every((w) => item.dataset.find.includes(w));
        if (!item.hidden) n++;
      }
      found += n;
      c.box.hidden = searching ? !n : c.grade !== grade;
      c.where.textContent = searching ? `${c.grade[lang]} · ${c.no}` : c.no;
      return !c.box.hidden;
    });

    tabs.replaceChildren(...Curriculum.map((g) => {
      const a = link(g[lang], '#' + g.id);
      if (!searching && g === grade) a.setAttribute('aria-current', 'page');
      return a;
    }));
    nav.replaceChildren(...visible.map((c) => link(c.chapter[lang], '#' + c.chapter.id)));
    nav.hidden = !visible.length;
    $('empty').hidden = visible.length > 0;
    $('count').textContent = searching ? t('catalog.found', { n: found }) : '';
    clicked = null;
    current = null;
    markChapter();
  }

  // ---------- moving around ----------

  // The part above the cards is fixed on wide screens; its height places everything below.
  const head = $('head');
  new ResizeObserver(() => document.documentElement.style.setProperty('--head', `${head.offsetHeight}px`)).observe(head);
  document.documentElement.style.setProperty('--head', `${head.offsetHeight}px`);

  let current = null;
  let clicked = null; // a chapter near the end may never reach the top, so a click wins until the reader scrolls

  function markChapter() {
    head.classList.toggle('over', window.scrollY > 4);
    const shown = [...nav.children];
    const line = parseFloat(getComputedStyle(chapters[0].box).scrollMarginTop) + 80;
    const at = shown.filter((a) => $(a.hash.slice(1)).getBoundingClientRect().top < line).pop() || shown[0];
    const next = clicked || (at && at.hash);
    if (next === current) return;
    current = next;
    for (const a of shown) {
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
    if (!next) return;
    const isGrade = next.id === hash;
    // chapter links in search results stay within the results
    if (isGrade || !$(hash) || $(hash).hidden) {
      search.value = '';
      setGrade(next);
      filter();
    }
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

  search.addEventListener('input', () => {
    filter();
    window.scrollTo(0, 0);
  });

  // ---------- go ----------

  function syncText() {
    I18n.applyStatic(document);
    search.placeholder = t('catalog.search');
    render();
  }

  I18n.bindSwitch($('lang'));
  I18n.onChange(syncText);
  syncText();
  // on Back and reload the browser restores the scroll position itself
  const [entry] = performance.getEntriesByType('navigation');
  if (location.hash && (!entry || entry.type === 'navigate')) open(location.hash.slice(1));
})();
