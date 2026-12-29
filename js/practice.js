// The list of word problems. The type of a problem stays hidden until it is finished,
// because recognising the type is the skill being practised.
(function () {
  'use strict';

  const { tr, el, progress } = window.StoryKit;
  const t = I18n.t;
  const $ = (s) => document.querySelector(s);
  const topics = [...new Set(Stories.map((s) => s.topic))];
  const topic = $('#topic');
  const status = $('#status');

  function card(s, done) {
    const a = el('a', 'problem panel');
    a.href = `story.html#${s.id}`;
    a.append(el('h3', '', tr(s.name)));
    a.append(el('p', 'problem-lesson', [t('topic.' + s.topic), t('level.' + s.level), t('practice.grade', { n: s.grade })].join(' · ')));
    a.append(el('p', 'statement-text clip', s.text.map((x) => tr(x.id ? x.text : x)).join(s.layout === 'list' ? ' ' : '')));
    a.append(el('p', `problem-more ${done ? 'finished' : ''}`, done ? t('practice.done', { type: t('story.frame.' + s.frame) }) : t('practice.hidden')));
    return a;
  }

  function options(select, values) {
    const now = select.value || 'all';
    select.replaceChildren(...values.map(([value, text]) => Object.assign(el('option', '', text), { value })));
    select.value = now;
  }

  function render() {
    I18n.applyStatic(document);
    document.title = `${t('practice.title')} | Lumath`;
    options(topic, [['all', t('practice.allTopics')], ...topics.map((x) => [x, t('topic.' + x)])]);
    options(status, ['all', 'todo', 'done'].map((x) => [x, t('practice.status.' + x)]));
    const done = progress.all();
    const shown = Stories.filter((s) => (topic.value === 'all' || s.topic === topic.value) && (status.value === 'all' || (status.value === 'done') === !!done[s.id]));
    $('#list').replaceChildren(...shown.map((s) => card(s, done[s.id])));
    $('#empty').hidden = !!shown.length;
    $('#count').textContent = t('practice.count', { n: Stories.filter((s) => done[s.id]).length, all: Stories.length });
    // an unfinished problem at random, or any once all are finished
    const left = Stories.filter((s) => !done[s.id]);
    const pool = left.length ? left : Stories;
    $('#random').href = `story.html#${pool[Math.floor(Math.random() * pool.length)].id}`;
  }

  for (const s of [topic, status]) s.addEventListener('change', render);
  window.addEventListener('pageshow', render); // progress may have changed on the way back
  I18n.bindSwitch($('#lang'));
  render();
  I18n.onChange(render);
})();
