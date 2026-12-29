// The problem list page: every example of every module, linking into the visualizer.
(function () {
  'use strict';

  const t = I18n.t;
  const list = document.getElementById('catalog');
  const search = document.getElementById('search');
  const empty = document.getElementById('empty');
  const langBox = document.getElementById('lang');

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  // search ignores case and Vietnamese accents
  const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/−/g, '-').replace(/²/g, '2').replace(/³/g, '3').replace(/\^/g, '');

  // What the reader opened or closed is remembered; otherwise parts with problems start open.
  const KEY = 'lumath-open';
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {}

  const isOpen = (box) => saved[box.dataset.key] ?? box.dataset.total !== '0';

  function setTotal(box, total) {
    box.dataset.total = total;
    box.querySelector('.total').textContent = String(total);
    box.open = isOpen(box);
  }

  // <details> gives the open/close behaviour, keyboard support included
  function disclosure(cls, key, tag, title, total) {
    const box = el('details', `fold ${cls}`);
    box.dataset.key = key;
    box.dataset.total = total;
    box.open = isOpen(box);
    const head = el('summary');
    head.append(el(tag, '', title), el('span', 'total', String(total)));
    head.addEventListener('click', () => {
      if (search.value.trim()) return; // toggling while searching is temporary
      saved[key] = !box.open; // the click has not flipped box.open yet
      try {
        localStorage.setItem(KEY, JSON.stringify(saved));
      } catch {}
    });
    box.append(head);
    return box;
  }

  // A card is labelled with its textbook lesson. When a lesson has several cards, the
  // type and/or example name is added to tell them apart.
  function card(lesson, mod, preset, index) {
    const state = { ...preset.state };
    const a = el('a', 'problem panel');
    a.href = `visualize.html#${mod.id}/${index}`;
    const label = [lesson[I18n.lang]];
    if (lesson.types.length > 1) label.push(t('nav.' + mod.id));
    if (mod.presets.length > 1) label.push(t('preset.' + preset.key));
    a.append(el('span', 'problem-name', label.join(' · ')));
    a.dataset.find = t('nav.' + mod.id); // searchable even when the label leaves it out
    const text = el('p', 'statement-text');
    // the same sentence the visualizer shows, built from the module itself
    text.innerHTML = mod.build(state, makeReader(state)).statement;
    text.querySelector('.q')?.remove();
    a.append(text);
    Thumbs.add(a, mod, preset);
    return a;
  }

  function render() {
    list.innerHTML = '';
    const byId = Object.fromEntries(Modules.map((m) => [m.id, m]));
    let n = 0;
    // grade → chapter → problems, in textbook lesson order
    for (const grade of Curriculum) {
      const lang = I18n.lang;
      const section = disclosure('grade', grade.id, 'h2', grade[lang], 0);
      let total = 0;
      for (const chapter of grade.chapters) {
        const grid = el('div', 'problems');
        for (const lesson of chapter.lessons) {
          for (const mod of lesson.types.map((id) => byId[id])) {
            mod.presets.forEach((preset, i) => grid.append(card(lesson, mod, preset, i)));
          }
        }
        const size = grid.children.length;
        const part = disclosure('chapter', chapter.id, 'h3', chapter[lang], size);
        part.append(grid);
        section.append(part);
        total += size;
      }
      setTotal(section, total);
      n += total;
      list.append(section);
    }
    document.getElementById('count').textContent = t('catalog.count', { n, types: Modules.length });
    filter();
  }

  // While searching, only branches with a match show, all opened.
  function filter() {
    const words = fold(search.value).split(/\s+/).filter(Boolean);
    const searching = words.length > 0;
    let shown = 0;
    for (const item of list.querySelectorAll('.problem')) {
      let hay = `${item.textContent} ${item.dataset.find}`;
      for (let box = item.closest('.fold'); box; box = box.parentElement.closest('.fold')) hay += ' ' + box.querySelector('summary').textContent;
      hay = fold(hay);
      hay += ' ' + (hay.match(/lop \d+/g) || []).join(' ').replace(/lop /g, 'lop'); // "lop12"
      item.hidden = !words.every((w) => hay.includes(w));
      if (!item.hidden) shown++;
    }
    for (const box of list.querySelectorAll('.fold')) {
      box.hidden = searching && !box.querySelector('.problem:not([hidden])');
      box.open = searching || isOpen(box);
    }
    empty.hidden = !searching || shown > 0;
  }

  function syncLang() {
    langBox.dataset.lang = I18n.lang;
    for (const b of langBox.querySelectorAll('button')) b.classList.toggle('active', b.dataset.lang === I18n.lang);
    I18n.applyStatic(document);
    search.placeholder = t('catalog.search');
    render();
  }

  for (const b of langBox.querySelectorAll('button')) b.addEventListener('click', () => I18n.setLang(b.dataset.lang));
  search.addEventListener('input', filter);
  I18n.onChange(syncLang);
  syncLang();
})();
