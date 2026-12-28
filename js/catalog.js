// The problem list page: every example of every module, linking into the visualizer.
(function () {
  'use strict';

  const t = I18n.t;
  const list = document.getElementById('catalog');
  const search = document.getElementById('search');
  const empty = document.getElementById('empty');
  const langBox = document.getElementById('lang');
  const GROUPS = ['basics', 'algebra', 'calculus', 'geometry'];

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  // search ignores case and Vietnamese accents
  const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/−/g, '-');

  function card(mod, preset, index) {
    const state = { ...preset.state };
    const a = el('a', 'problem panel');
    a.href = `visualize.html#${mod.id}/${index}`;
    a.append(el('span', 'problem-name', t('preset.' + preset.key)));
    const text = el('p', 'statement-text');
    // the same sentence the visualizer shows, built from the module itself
    text.innerHTML = mod.build(state, makeReader(state)).statement;
    text.querySelector('.q')?.remove();
    a.append(text, el('span', 'open', t('catalog.open')));
    return a;
  }

  function render() {
    list.innerHTML = '';
    let n = 0;
    for (const group of GROUPS) {
      const section = el('section', 'topic');
      section.append(el('h2', '', t('group.' + group)));
      for (const mod of Modules.filter((m) => m.group === group)) {
        const block = el('div', 'type');
        const head = el('h3');
        const link = el('a', '', t('nav.' + mod.id));
        link.href = 'visualize.html#' + mod.id;
        head.append(link);
        const grid = el('div', 'problems');
        mod.presets.forEach((preset, i) => grid.append(card(mod, preset, i)));
        n += mod.presets.length;
        block.append(head, grid);
        section.append(block);
      }
      list.append(section);
    }
    document.getElementById('count').textContent = t('catalog.count', { n, types: Modules.length });
    filter();
  }

  function filter() {
    const words = fold(search.value).split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const section of list.children) {
      const topic = section.querySelector('h2').textContent;
      for (const block of section.querySelectorAll('.type')) {
        const type = block.querySelector('h3').textContent;
        for (const item of block.querySelectorAll('.problem')) {
          const hay = fold(`${topic} ${type} ${item.textContent}`);
          item.hidden = !words.every((w) => hay.includes(w));
          if (!item.hidden) shown++;
        }
        block.hidden = !block.querySelector('.problem:not([hidden])');
      }
      section.hidden = !section.querySelector('.type:not([hidden])');
    }
    empty.hidden = shown > 0;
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
