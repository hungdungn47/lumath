// Run with: node tests/space.test.js
// Geometry of the space figures: camera, hidden parts, paint order; then every space
// lesson is drawn on a stand-in canvas from many angles.
const assert = require('assert');
const Space = require('../js/space.js');
const { V, Camera, behindFace, behindBall, crossing, paintOrder, common, commonPerpendicular } = Space;

let checks = 0;
const near = (a, b, msg) => {
  [a].flat().forEach((x, i) => assert.ok(Math.abs(x - [b].flat()[i]) < 1e-6, `${msg}: ${a} ≠ ${b}`));
  checks++;
};
let seed = 11;
const rnd = (a, b) => a + ((b - a) * ((seed = (seed * 48271) % 2147483647) % 100003)) / 100003;
const point = (k = 3) => [rnd(-k, k), rnd(-k, k), rnd(-k, k)];

// camera: orthonormal, right-handed, z never leans sideways
for (let i = 0; i < 200; i++) {
  const c = new Camera([rnd(-180, 180), rnd(-89, 89)]);
  const [r, u, f] = c.basis();
  near([V.len(r), V.len(u), V.dot(r, u), V.dot(r, f), V.dot(u, f), r[2]], [1, 1, 0, 0, 0, 0], 'basis');
  near(V.cross(r, u), f, 'handedness');
  const d = point();
  c.lookAlong(d, true);
  near(Math.abs(V.dot(V.unit(d), c.basis()[2])), 1, 'look along');
}

// hidden parts agree with testing single points
const square = [[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0]];
near(behindFace([-2, 0, -1], [2, 0, -1], square, 1e-9), [0.25, 0.75], 'behind a square');
assert.strictEqual(behindFace([-2, 0, 1], [2, 0, 1], square, 1e-9), null);
for (let i = 0; i < 400; i++) {
  const o = point();
  const [e, f] = [point(), point()];
  const tri = [o, V.add(o, e), V.add(o, f)];
  const [a, b] = [point(), point()];
  const part = behindFace(a, b, tri, 1e-6);
  const ball = { c: point(1), r: rnd(0.5, 2) };
  const round = behindBall(a, b, ball);
  for (let k = 1; k < 40; k++) {
    const t = k / 40;
    const p = V.mix(a, b, t);
    const inPart = (q) => !!q && t > q[0] && t < q[1];
    if ([part, round].some((q) => q && q.some((x) => Math.abs(x - t) < 1e-3))) continue;
    // solve p = o + x·e + y·f on screen, then compare depths
    const D = e[0] * f[1] - e[1] * f[0];
    if (Math.abs(D) > 1e-2) {
      const w = V.sub(p, o);
      const [x, y] = [(w[0] * f[1] - w[1] * f[0]) / D, (e[0] * w[1] - e[1] * w[0]) / D];
      const hidden = x > 0 && y > 0 && x + y < 1 && o[2] + x * e[2] + y * f[2] > p[2] + 1e-4;
      const clear = Math.abs(o[2] + x * e[2] + y * f[2] - p[2]) < 1e-3;
      if (!clear) assert.strictEqual(inPart(part), hidden, `face ${i} at ${t}`);
    }
    const w = V.sub(p, ball.c);
    const flat = Math.hypot(w[0], w[1]);
    assert.strictEqual(inPart(round), V.len(w) < ball.r || (flat < ball.r && w[2] < 0), `ball ${i} at ${t}`);
    checks++;
  }
}

// lines
near(crossing([[-1, 0, 2], [1, 0, 2]], [[0, -1, 0], [0, 1, 0]]).nearer, 2, 'which line is nearer');
const [E, F] = commonPerpendicular([0, 0, 0], [1, 0, 0], [3, 5, 2], [0, 1, 0]);
near([...E, ...F], [3, 0, 0, 3, 0, 2], 'common perpendicular');
assert.strictEqual(commonPerpendicular([0, 0, 0], [1, 2, 2], [3, 0, 0], [2, 4, 4]), null);
const upright = square.map(([x, y]) => [x, 0, y]);
near(common(square, upright).map((p) => Math.abs(p[0])), [1, 1], 'line shared by two planes');
assert.strictEqual(common(square, square.map((p) => V.add(p, [0, 0, 1]))), null);

// paint order: at any pixel, later faces are nearer
const depthAt = (pts, x, y) => {
  const n = V.cross(V.sub(pts[1], pts[0]), V.sub(pts[2], pts[0]));
  const s = pts.map((p, i) => {
    const q = pts[(i + 1) % pts.length];
    return (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]);
  });
  if (Math.abs(n[2]) < 1e-3 || !(s.every((v) => v > 1e-6) || s.every((v) => v < -1e-6))) return null;
  return pts[0][2] - (n[0] * (x - pts[0][0]) + n[1] * (y - pts[0][1])) / n[2];
};
for (let i = 0; i < 100; i++) {
  const order = paintOrder(Array.from({ length: 4 }, () => ({ pts: [point(), point(), point()] })));
  for (let k = 0; k < 30; k++) {
    const [x, y] = point(2);
    const depths = order.map((f) => depthAt(f.pts, x, y)).filter((z) => z !== null);
    depths.forEach((z, j) => assert.ok(!j || z >= depths[j - 1] - 1e-4, `paint order ${depths}`));
    checks++;
  }
}
console.log(`ok   ${checks} geometry checks`);

// ---------- draw every space lesson ----------

global.window = global;
global.localStorage = { getItem: () => null, setItem() {} };
global.Theme = { resolved: 'dark', onChange() {} };
global.ResizeObserver = class { observe() {} };
global.requestAnimationFrame = () => 0;
global.matchMedia = () => ({ matches: true });
global.innerWidth = 1200;
require('../js/i18n.js');
require('../js/i18n-modules.js');
require('../js/i18n-more.js');
global.Solver = require('../js/solver.js');
global.Problems = require('../js/problems.js');
global.MoreProblems = require('../js/problems-more.js');
require('../js/scene.js');
global.Space = Space;
global.Modules = [];
global.Curriculum = require('../js/curriculum.js');
for (const m of ['question-kit', 'q10', 'q11', 'q12']) require(`../js/modules/${m}.js`);

// every coordinate handed to the canvas must be a finite number
const ctx = new Proxy({ measureText: (s) => ({ width: s.length * 8 }) }, {
  get: (o, k) => o[k] ?? ((...args) => {
    for (const a of args.flat()) if (typeof a === 'number') assert.ok(Number.isFinite(a), `${String(k)}(${args})`);
    return { addColorStop() {} };
  }),
  set: () => true,
});
const canvas = { getContext: () => ctx, parentElement: { clientWidth: 800 }, style: {} };
const scene = new Scene(canvas);
const lessons = Modules.filter((x) => x.spec.space);
assert.strictEqual(lessons.length, 18);
const VALUES = ['0', '1', '2', '-1', '3', '0.5', 'm', '-m', 'm+1', '2m-3'];
let drawn = 0;
for (const mod of lessons) {
  for (let round = 0; round < 25; round++) {
    const state = { ...mod.presets[0].state };
    const keys = Object.keys(mod.spec.p).filter((k) => !(mod.spec.num || []).includes(k));
    if (round) for (let k = 0; k < 3; k++) state[keys[Math.floor(rnd(0, keys.length))]] = VALUES[Math.floor(rnd(0, VALUES.length))];
    const read = {
      fail: (k) => { throw Object.assign(new Error(k), { key: k }); },
      linear: (k) => Solver.parseEndpoint(state[k]),
      number: (k) => Solver.parseEndpoint(state[k]).b,
    };
    let out;
    try {
      out = mod.build(state, read);
    } catch (e) {
      if (e.key) continue;
      throw e;
    }
    scene.setProblem(out.view, out.R);
    for (const m of [...out.R.criticals, -3.3, 0, 1, 2.7]) {
      scene.m = m;
      for (const name of ['home', 'key', 'top', 'front', 'side']) {
        if (name !== 'key' || out.view.hasKey) out.view.show(name, m);
        try {
          out.view.draw(scene);
        } catch (e) {
          throw new Error(`${mod.id} ${JSON.stringify(state)} m=${m} ${name}: ${e.stack}`);
        }
        drawn++;
      }
    }
  }
}
console.log(`ok   ${drawn} pictures of ${lessons.length} space lessons drawn`);
