// Run with: node tests/stories.test.js
// Every word problem: complete in both languages, one right choice per question, and all
// numbers quoted in the texts recomputed here.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

global.localStorage = { getItem: () => null, setItem: () => {} };
require('../js/i18n.js');
require('../js/i18n-modules.js');
require('../js/i18n-more.js');
const dir = path.join(__dirname, '../js/stories');
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.js'))) require(path.join(dir, f));
const { Stories, I18n } = globalThis;

const isPair = (x) => Array.isArray(x) && x.length === 2 && x.every((s) => typeof s === 'string' && s.length);
const isText = (x) => typeof x === 'string' || isPair(x);
const num = (v, d = 2) => String(+v.toFixed(d));
const keys = I18n.keys('vi');

for (const s of Stories) {
  const at = (what) => `${s.id}: ${what}`;
  for (const key of [`topic.${s.topic}`, `level.${s.level}`, `story.frame.${s.frame}`]) assert(keys.includes(key), at(key));
  for (const [, name] of s.scene.tabs || []) assert(isPair(name), at('tab'));
  assert(isPair(s.name) && isPair(s.scene.label) && isPair(s.pickAsk) && (!s.stages.includes('read') || isPair(s.plan)), at('texts'));
  assert(fs.existsSync(path.join(__dirname, '..', s.lesson.split('#')[0])), at('lesson'));

  const questions = [s.pick];
  for (const x of s.text) {
    assert(isPair(x.id ? x.text : x), at('text'));
    if (!x.id) continue;
    if (!x.need) {
      assert(isPair(x.why), at(x.id + ' says why it is not needed'));
      continue;
    }
    assert(isPair(x.math) && (s.layout === 'list' ? isPair(x.ask) : isPair(x.hint)), at(x.id));
    questions.push(x.options);
  }
  assert.strictEqual(s.text.filter((x) => x.goal).length + (s.id === 'radar' ? 1 : 0), 1, at('one goal'));
  if (s.stages.includes('kind')) questions.push(s.kind);
  for (const options of questions) {
    assert.strictEqual(options.filter((o) => o.ok).length, 1, at('one right choice'));
    for (const o of options) assert(isPair(o.text) && isPair(o.why), at('choice'));
  }
  for (const [math, why] of s.solve) assert(isText(math) && isPair(why), at('solution'));
  for (const x of s.extras) assert(isPair(x.ask) && isText(x.line) && isPair(x.text), at(x.id));
  for (const x of s.ways || []) {
    assert(isPair(x.name) && x.lines.length, at(x.id));
    for (const [math, why] of x.lines) assert(isPair(math) && isPair(why), at(x.id));
  }
  assert.strictEqual(new Set([...s.extras, ...(s.ways || [])].map((x) => x.id)).size, s.extras.length + (s.ways || []).length, at('ids'));
  for (const x of s.twins || []) assert(isPair(x.text) && isPair(x.bone), at('twin'));

  // the slider: every position has a readout, wrong ones a hint, and the answer is accepted
  const { play } = s;
  for (const x of [play.title, play.lead, play.name]) assert(isPair(x), at('play'));
  const state = { solved: false, extra: null };
  let accepted = 0;
  const steps = Math.round(play.max / play.step);
  for (let i = 0; i <= steps; i++) {
    const t = +(i * play.step).toFixed(6);
    assert(isPair(play.read(t, num, state)[0]) && isPair(play.lock(t, num)), at('readout'));
    const hint = play.judge(t, num);
    if (hint) assert(isPair(hint), at('hint'));
    else accepted++;
    assert(!/NaN|undefined/.test([play.read(t, num, state)[0], play.lock(t, num), hint].join()), at('readout at ' + t));
  }
  assert(accepted > 0 && (play.once || accepted < steps / 10), at(`${accepted} accepted positions`));
  if (play.snap != null) assert.strictEqual(play.judge(play.snap, num), null, at('snap is accepted'));
  assert(isPair(play.found(play.snap ?? 50, num)));
}
assert.strictEqual(new Set(Stories.map((s) => s.id)).size, Stories.length);
console.log(`ok   ${Stories.length} word problems complete in both languages`);

// ---------- the numbers ----------

const near = (a, b, eps = 1e-6) => assert(Math.abs(a - b) <= eps, `${a} ≠ ${b}`);
const facts = (id) => Stories.find((s) => s.id === id).facts;
const integral = (f, a, b, n = 20000) => {
  let sum = 0;
  for (let i = 0; i < n; i++) sum += f(a + ((i + 0.5) * (b - a)) / n);
  return (sum * (b - a)) / n;
};
const argmax = (f, a, b) => {
  let best = a;
  for (let x = a; x <= b; x += 0.001) if (f(x) > f(best)) best = x;
  return best;
};

{
  const { f, slope, BEST, END } = facts('drug');
  near(argmax(f, 0, 100), BEST, 0.002);
  near(f(BEST), 1.25);
  for (let x = 0.5; x < END; x += 0.5) near(slope(x), (f(x + 1e-5) - f(x - 1e-5)) / 2e-5);
  near(f(1), 1);
  near(f(4), 1);
  near(argmax((R) => (144 * R) / (R + 2) ** 2, 0, 50), 2, 0.002);
  near(argmax((x) => x * (12 - 2 * x) ** 2, 0, 6), 2, 0.002);
  near(integral((x) => 3 * x * x + 2, 0, 5), 135, 1e-3);
}
{
  const { A, U, R, ENTER, LEAVE, END, at, dist } = facts('radar');
  near(dist(ENTER), R);
  near(dist(LEAVE), R);
  assert.deepStrictEqual([at(ENTER), at(LEAVE)], [[-415, 40, 8], [40, 415, 8]]);
  for (let t = 0; t <= END; t += 0.01) assert.strictEqual(dist(t) < R - 1e-6, t > ENTER + 1e-6 && t < LEAVE - 1e-6);
  for (let t = 0; t < 10; t++) near(13906 * t * t - 152966 * t + 333744, dist(t) ** 2 - R ** 2);
  assert.deepStrictEqual([152966 / 13906, 333744 / 13906], [11, 24]);
  near(Math.hypot(...A), 712, 0.5);
  near(5 * Math.sqrt(13906), 590, 0.5);
  near(at(5.5).reduce((s, x, k) => s + x * U[k], 0), 0);
  near(dist(5.5), 295, 0.5);
}
{
  const { rate, volume, START, FULL, END, BEST } = facts('rain');
  for (let t = 0; t <= END; t++) near(volume(t), START + integral(rate, 0, t), 1e-3);
  near(volume(BEST), FULL);
  near(volume(END) - FULL, 45);
  near(argmax(rate, 0, END), 6, 0.002);
  near(rate(6), 36);
  near(volume(6), 201);
  for (const t of [9, (9 + Math.sqrt(405)) / 2, (9 - Math.sqrt(405)) / 2]) near(t ** 3 - 18 * t * t + 729, 0);
  near((9 + Math.sqrt(405)) / 2, 14.6, 0.05);
  near((9 - Math.sqrt(405)) / 2, -5.6, 0.05);
}
{
  const { count, clock, LIMIT, LAST } = facts('rice');
  near(count(60), 8000);
  near(LAST, 199.3, 0.05);
  assert(count(199) <= LIMIT && count(200) > LIMIT);
  assert.deepStrictEqual([clock(0), clock(199), clock(200)], [[11, '00'], [14, '19'], [14, '20']]);
  near(2 * Math.log2(1000), 19.9, 0.05);
}
{
  const { crowd, share, BASE, SPOT } = facts('test');
  assert.deepStrictEqual(BASE, { sick: 10, hit: 9, alarm: 99 });
  near(share(BASE), 1 / 12);
  near(0.01 * 0.9, 0.009);
  near(0.99 * 0.1, 0.099);
  near((0.01 * 0.9) / (0.01 * 0.9 + 0.99 * 0.1), share(BASE));
  assert.deepStrictEqual(crowd(0.2), { sick: 200, hit: 180, alarm: 80 });
  near(share(crowd(0.2)), 0.69, 0.005);
  assert.strictEqual(new Set(SPOT).size, 1000, 'everyone has a place');
}
{
  const { one, two, gap, CROSS, ONE, TWO, BEST, END } = facts('drones');
  assert.deepStrictEqual([one(ONE), two(TWO), CROSS], [[60, 80, 40], [60, 80, 40], [60, 80, 40]]);
  for (let t = 0; t <= END; t++) near(gap(t) ** 2, 40 * (t - 15) ** 2 + 1600);
  near(40 * 15 * 15 + 1600, 10600);
  near(gap(BEST), 40);
  near(gap(20, 10), 0);
  for (let t = 0; t <= END; t += 0.1) assert(one(t)[2] > 0 && two(t)[2] > 0, 'both stay above the ground');
}
{
  const { A, B, C, D, E, BEST, lamp, dist, angle } = facts('duck');
  const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  assert.deepStrictEqual([d(A, B), d(A, D), d(D, C), d(A, E)], [70, 25, 55, 5]);
  assert.deepStrictEqual([lamp(0), lamp(25), lamp(BEST)], [E, C, [11, 3]]);
  const on = (a, b, c, [x, y]) => near(a * x + b * y + c, 0);
  for (const p of [E, C, lamp(BEST)]) on(1, -2, -5, p);
  for (const p of [D, lamp(BEST)]) on(2, 1, -25, p);
  for (let h = 0; h <= 25; h++) {
    near(dist(h) ** 2, 5 * h * h - 30 * h + 650);
    near(dist(h) ** 2, 5 * (h - 3) ** 2 + 605);
  }
  near((C[0] - E[0]) / C[1], 2);
  near(C[0] / C[1], 2.2); // the wrong choice really is the slope of AC
  const r5 = Math.sqrt(5);
  near(d(E, C), 25 * r5);
  near(d(C, lamp(BEST)), 22 * r5);
  near((55 * 2) / r5, 22 * r5);
  near((3 * r5) / r5, BEST);
  near(argmax((h) => -dist(h), 0, 25), BEST, 0.002);
  near(angle(BEST), 90);
  near(dist(BEST), 11 * Math.sqrt(5));
  near(dist(BEST), 24.6, 0.05);
  near(dist(12.5), 32.5, 0.05);
  near(dist(0), 25.5, 0.05);
  near(((5 + 55) * 25) / 2, 750);
  near((65 * 25) / 2, 812.5);
  near(750 + 812.5, ((70 + 55) * 25) / 2);
}
{
  const { BC, DEG, R, BEST, OTHER, END, slide, angleC, PB, PC } = facts('well');
  const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const at = (p, q, r) => (Math.acos((d(p, q) ** 2 + d(p, r) ** 2 - d(q, r) ** 2) / (2 * d(p, q) * d(p, r))) * 180) / Math.PI;
  near(R, 6.18, 0.005);
  assert.strictEqual(R.toFixed(1), '6.2');
  near(2 * R, 12.4, 0.05);
  near(BC / 2 / Math.sin(DEG), 2.5, 0.05); // the calculator in radians
  near(d(PB, PC), BC);
  for (let t = 0; t <= END; t++) {
    near(at(slide(t), PB, PC), DEG); // sliding A never changes its angle
    near(at(PC, slide(t), PB), angleC(t));
  }
  near(angleC(BEST), 90);
  near(d(slide(BEST), PB), 2 * R);
  near(d(slide(OTHER), PC), 2 * R);
}
{
  const { at, BEST } = facts('ship');
  assert.deepStrictEqual([at(0), at(1), at(BEST), at(4)], [[3, 2], [6, 6], [9, 10], [15, 18]]);
  near(at(BEST)[0] * at(BEST)[1], 90);
  near(Math.hypot(6, 8), 10);
}
console.log('ok   every number quoted in the problems');
