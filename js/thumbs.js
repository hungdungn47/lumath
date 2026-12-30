// Small pictures for the problem cards. They come from the same draw code as the
// visualizer: a stand-in for the Scene gives each view a small canvas and leaves out
// axis numbers and captions. Hovering or focusing the card moves m.
(function () {
  'use strict';

  const H = 150;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const thumbs = new WeakMap(); // .thumb element → Thumb

  // The value of m shown at rest, where the automatic choice makes a poor picture.
  const REST = { 'q-g10b8': -5, 'q-g10b20': 2, 'q-g10b11': 1.3, 'q-g12b14': 4 };

  // Has the drawing helpers of a Scene (plot, text, pill…) without its animation loop,
  // particles or m-axis.
  function Helpers() {}
  Helpers.prototype = Scene.prototype;

  class Thumb extends Helpers {
    constructor(box, mod, preset) {
      super();
      this.box = box;
      this.cv = box.firstChild;
      this.ctx = this.cv.getContext('2d');
      this.particles = [];
      this.time = 0;
      this.focus = null;
      this.H = H;
      this.padL = this.padR = 30;
      this.L = { rowA: 36, rowB: 82, axis: 124 };
      const state = { ...preset.state };
      const { R, view } = mod.build(state, makeReader(state));
      this.setProblem(view, R);
      // the visualizer leaves wide margins around the answer; here the change should come soon
      const cr = view.mRange || R.criticals;
      const [lo, hi] = cr.length ? [cr[0], cr[cr.length - 1]] : [-2, 2];
      const margin = Math.max(hi - lo, 2) * 0.35;
      this.from = Math.max(this.mMin, lo - margin);
      this.to = Math.min(this.mMax, hi + margin);
      // some views frame the whole range of m, so frame the shorter one
      [this.mMin, this.mMax] = [this.from, this.to];
      if (view.setup) view.setup(this);
      this.tight = mod.spec ? 0.36 : 0;
      this.rest = REST[mod.id] ?? this.solved();
      this.m = this.rest;
    }

    // a value well inside the answer: the middle of its widest part, or of its single points
    solved() {
      const parts = this.R.solution.map((iv) => [Math.max(iv.lo, this.from), Math.min(iv.hi, this.to)]).filter(([a, b]) => b >= a);
      if (!parts.length) return (this.from + this.to) / 2;
      const widest = Math.max(...parts.map(([a, b]) => b - a));
      const best = parts.filter(([a, b]) => b - a > widest - 1e-9);
      const [a, b] = best[Math.floor(best.length / 2)];
      return (a + b) / 2;
    }

    resize() {
      this.W = this.box.clientWidth || 300;
      const dpr = window.devicePixelRatio || 1;
      this.cv.width = Math.round(this.W * dpr);
      this.cv.height = Math.round(H * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // The top plot of a view fills the card; one below it (a derivative, say) is left out.
    // Lesson questions pad their frame for captions, which the card does not need.
    plot(box, xr, yr, opts) {
      this.top = this.top ?? box.y;
      const trim = ([a, b]) => [a + this.tight, b - this.tight];
      return super.plot({ x: 0, y: box.y === this.top ? 4 : H * 4, w: this.W, h: H - 8 }, trim(xr), trim(yr), opts);
    }

    // Only names of points and sets fit: "A", "G", "(C)". Axis letters are left out.
    text(str, x, y, opts = {}) {
      return opts.weight === 700 && str.length <= 3 && !/^[xyz]$/.test(str) ? super.text(str, x, y, { ...opts, glow: 0 }) : 0;
    }

    pill() {
      return 0;
    }

    redraw() {
      this.ctx.clearRect(0, 0, this.W, H);
      this.view.draw(this);
    }

    // m swings through the values where the answer changes, starting from rest
    play() {
      if (this.frame || reduceMotion.matches) return;
      const span = this.to - this.from;
      const phase0 = Math.acos(Math.max(-1, Math.min(1, 1 - (2 * (this.rest - this.from)) / span)));
      const start = performance.now();
      const tick = (now) => {
        this.time = Math.max(0, now - start) / 1000;
        this.m = this.from + (span * (1 - Math.cos(phase0 + this.time * 1.3))) / 2;
        this.sway = 0.4 * Math.sin(this.time * 0.9); // space figures turn a little
        this.redraw();
        this.frame = this.cv.isConnected && requestAnimationFrame(tick);
      };
      this.frame = requestAnimationFrame(tick);
    }

    stop() {
      if (!this.frame) return;
      cancelAnimationFrame(this.frame);
      this.frame = this.time = this.sway = 0;
      this.m = this.rest;
      this.redraw();
    }
  }

  // A long text shows its scene with every sentence drawn, but not the answer. The scene is
  // laid out for a larger canvas and scaled down.
  class StoryThumb {
    constructor(box, { scene }) {
      this.box = box;
      this.cv = box.firstChild;
      this.ctx = this.cv.getContext('2d');
      this.view = StoryKit.stage(scene);
      this.tab = scene.tabs?.[0][0];
      this.resize();
    }

    resize() {
      this.W = this.box.clientWidth || 300;
      const dpr = window.devicePixelRatio || 1;
      this.cv.width = Math.round(this.W * dpr);
      this.cv.height = Math.round(H * dpr);
    }

    redraw() {
      const { ctx } = this;
      const scale = H / 330;
      const k = scale * (window.devicePixelRatio || 1);
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.clearRect(0, 0, this.W / scale, 330);
      this.view.draw(ctx, this.W / scale, 330, 0, { t: 0, seen: 0, still: true, grow: () => 1, playing: false, solved: false, extra: null, tab: this.tab });
    }

    play() {}
    stop() {}
  }

  // Pictures are made when their card first comes near the screen.
  const near = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      near.unobserve(target);
      sized.observe(target); // paints now, and again whenever the width changes
    }
  }, { rootMargin: '300px' });

  const sized = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      if (!target.clientWidth) continue; // inside a closed section
      let thumb = thumbs.get(target);
      if (thumb) thumb.resize();
      else thumbs.set(target, (thumb = target.make()));
      thumb.redraw();
    }
  });

  const repaint = () => {
    for (const box of document.querySelectorAll('.thumb')) thumbs.get(box)?.redraw();
  };
  Theme.onChange(repaint);
  document.fonts?.ready.then(repaint);

  // Adds the picture of a problem (from js/bank.js) to the top of its card (a link).
  function add(card, { mod, preset, story }) {
    const box = document.createElement('div');
    box.className = 'thumb';
    box.setAttribute('aria-hidden', 'true');
    box.append(document.createElement('canvas'));
    box.make = () => (story ? new StoryThumb(box, story) : new Thumb(box, mod, preset));
    card.prepend(box);
    for (const type of ['pointerenter', 'focus']) card.addEventListener(type, (e) => e.pointerType !== 'touch' && thumbs.get(box)?.play());
    for (const type of ['pointerleave', 'blur']) card.addEventListener(type, () => thumbs.get(box)?.stop());
    near.observe(box);
  }

  window.Thumbs = { add };
})();
