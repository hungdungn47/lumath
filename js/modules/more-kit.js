// Shared scaffolding for the graph-based modules: a plot view and a compact module definition.
(function () {
  'use strict';

  const C = window.SceneColors;
  const { rgba, clamp, dec, MONO } = window.SceneUtil;
  const t = I18n.t;

  // draw(g, s, m) paints on the plot; focus(m) gives the world point where bursts appear.
  function graph({ xr, yr, equal = false, height = 410, focus, draw }) {
    const box = (s) => ({ x: 8, y: 56, w: s.W - 16, h: height - 70 });
    const plot = (s) => s.plot(box(s), xr, yr, { equal });
    return {
      height,
      draw(s) {
        const g = plot(s);
        g.axes();
        draw(g, s, s.m);
      },
      focusPoint(s) {
        const g = plot(s);
        const [x, y] = focus ? focus(s.m) : [(xr[0] + xr[1]) / 2, (yr[0] + yr[1]) / 2];
        return [clamp(g.X(x), 30, s.W - 30), clamp(g.Y(y), 80, height - 30)];
      },
    };
  }

  const at = (e, m) => e.a * m + e.b;
  const badge = (s, text, color) => s.pill(16, 68, text, color || C.inter, { align: 'left', size: 13 });
  // beside the badge; on narrow screens in the space left of it, wrapping if needed
  const caption = (s, text, color) => s.textRight(text, s.W - 20, s.W < 520 ? 62 : 68, s.W < 520 ? s.W - 190 : s.W * 0.6, { color: color || C.A, size: s.W < 520 ? 11 : 13 });
  const span = (cls, text) => `<span class="${cls}">${text}</span>`;

  // Turns a short spec into the module shape app.js reads.
  function define(spec) {
    const { id, rels, count } = spec;
    Modules.push({
      ...spec,
      findTitle: count ? 'level.find' : `${id}.find`,
      hint: `${id}.hint`,
      rels: count
        ? count.map((n) => ({ key: n, sym: () => t('level.label', { n }), words: () => '' }))
        : rels.map(([key, sym]) => ({ key, sym: () => sym, words: () => t(`${id}.btn.${key}`) })),
      build(state, read) {
        const { R, view, args } = spec.solve(state, read);
        R.relSym = count ? t('level.sym', { n: +state.rel }) : rels.find((r) => r[0] === state.rel)[1];
        R.relWords = count ? t('level.words', { n: +state.rel }) : t(`${id}.words.${state.rel}`);
        return {
          R,
          view,
          statement: t(`${id}.stmt`, { ...args, rel: span('rel', count ? R.relSym : R.relWords) }),
          intro: t(`${id}.intro`),
          combine: count ? t('level.combine', { n: +state.rel }) : t('more.combine', { expr: R.answerExpr }),
        };
      },
    });
  }

  const preset = (key, math, state) => ({ key, math, state });
  // one labelled coefficient row
  const row = (key, suffix, color = 'A') => ({ name: `${key} =`, color, items: suffix ? [{ input: key }, suffix] : [{ input: key }] });

  window.Kit = { graph, define, preset, row, at, badge, caption, span, C, rgba, clamp, dec };
})();
