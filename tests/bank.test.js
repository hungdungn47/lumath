// Run with: node tests/bank.test.js
// Every problem is in the shared list once, with valid tags, and every link to it works.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

global.window = global;
global.localStorage = { getItem: () => null, setItem() {} };
const js = path.join(__dirname, '../js');
for (const f of ['i18n', 'i18n-modules', 'i18n-more']) require(`${js}/${f}.js`);
global.Solver = require('../js/solver.js');
global.Problems = require('../js/problems.js');
global.MoreProblems = require('../js/problems-more.js');
global.SceneColors = {};
global.SceneUtil = {};
global.Space = require('../js/space.js');
global.Modules = [];
global.Curriculum = require('../js/curriculum.js');

// load exactly what the page loads, so a file missing from problems.html is caught
const page = fs.readFileSync(path.join(__dirname, '../problems.html'), 'utf8');
const scripts = [...page.matchAll(/src="js\/((?:modules|stories)\/[\w-]+\.js)"/g)].map((m) => m[1]);
for (const f of scripts) require(`${js}/${f}`);
for (const dir of ['modules', 'stories']) for (const f of fs.readdirSync(`${js}/${dir}`).filter((x) => x.endsWith('.js'))) assert(scripts.includes(`${dir}/${f}`), `problems.html does not load ${f}`);
require('../js/bank.js');

const { SKILLS, TYPES, all } = Bank;
const list = all();
const types = new Map(Modules.map((m) => [m.id, m]));
assert.deepStrictEqual(Object.keys(TYPES).sort(), [...types.keys()].sort());
for (const [id, [, ...levels]] of Object.entries(TYPES)) assert.strictEqual(levels.length, types.get(id).presets.length, `${id}: one level per example`);
assert.strictEqual(list.length, Modules.reduce((n, m) => n + m.presets.length, 0) + Stories.length);
assert.strictEqual(new Set(list.map((p) => p.id)).size, list.length);

for (const p of list) {
  assert([1, 2, 3].includes(p.level), `${p.id}: level`);
  assert(p.skills.length >= 1 && p.skills.length <= 3 && new Set(p.skills).size === p.skills.length, `${p.id}: skills`);
  for (const s of p.skills) assert(SKILLS.includes(s), `${p.id}: ${s}`);
}
for (const s of SKILLS) assert(list.some((p) => p.skills.includes(s)), `${s} is used`);

const lessons = new Map(Curriculum.flatMap((g) => g.chapters.flatMap((c) => c.lessons.map((l) => [l.id, { ...l, grade: g.id }]))));
for (const s of Stories) {
  for (const id of s.lessons) assert(lessons.has(id), `${s.id}: lesson ${id}`);
  assert.strictEqual(new Set(s.lessons.map((id) => lessons.get(id).grade)).size, 1, `${s.id}: lessons of one grade`);
  assert(types.has(s.type), `${s.id}: type ${s.type}`);
  assert.strictEqual([...lessons.values()].find((l) => l.types.includes(s.type)).grade, lessons.get(s.lessons[0]).grade, `${s.id}: practice link in the same grade`);
}

for (const lang of ['en', 'vi']) {
  const keys = new Set(I18n.keys(lang));
  for (const key of [...SKILLS.map((s) => 'skill.' + s), 'level.1', 'level.2', 'level.3']) assert(keys.has(key), `${lang}: ${key}`);
  for (const f of ['skill', 'level', 'status']) assert(keys.has(`catalog.${f}.all`), `${lang}: ${f}`);
}
const count = (n) => list.filter((p) => p.level === n).length;
console.log(`ok   ${list.length} problems tagged: ${count(1)} easy, ${count(2)} medium, ${count(3)} hard`);
