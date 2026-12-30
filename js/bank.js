// Every problem on the site as one list, with its tags. A problem is either one example of
// a "find m" type (js/modules/) or a long text (js/stories/); the list treats them alike.
//   skills   what you need to know, across grades (SKILLS below)
//   lessons  textbook lessons in js/curriculum.js; the first one decides grade and chapter
//   level    1 one condition · 2 two or three together · 3 cases to split, or a model to set up
//   real     a long real-life text
(function (root) {
  'use strict';

  const SKILLS = ['sets', 'sign', 'count', 'monotonic', 'optimum', 'explog', 'trig', 'sequence', 'integral', 'vector', 'position', 'measure', 'probability', 'statistics'];

  // type id: its skills, then the level of each of its examples
  const TYPES = {
    // grade 10
    'q-g10b1': ['sets sign', 3],
    intervals: ['sets', 2, 2, 2, 2, 3, 1, 2, 2],
    'q-g10b3': ['sign', 1],
    'q-g10b4': ['sign optimum', 2],
    'q-g10b5': ['trig count', 2],
    'q-g10b6': ['measure trig', 2],
    'q-g10b7': ['vector', 1],
    'q-g10b8': ['vector', 1],
    'q-g10b9': ['vector', 1],
    'q-g10b10': ['vector', 1],
    'q-g10b11': ['vector measure', 2],
    'q-g10b12': ['statistics', 1],
    'q-g10b13': ['statistics', 3],
    'q-g10b14': ['statistics', 2],
    'q-g10b15': ['sets sign', 1],
    roots: ['count', 3, 3, 1],
    quadratic: ['sign', 2, 3, 2],
    rootsign: ['sign count', 2, 1],
    radical: ['count', 3, 3],
    'q-g10b19': ['position', 1],
    'q-g10b20': ['position', 1],
    circle: ['position measure', 1, 1, 1],
    circles: ['position measure', 2, 2],
    ellipse: ['position count', 2, 2],
    'q-g10b23': ['probability', 1],
    'q-g10b24': ['probability', 1],
    'q-g10b25': ['probability', 2],
    'q-g10b26': ['probability', 1],
    'q-g10b27': ['probability', 2],
    // grade 11
    'q-g11b1': ['trig', 1],
    'q-g11b2': ['trig', 1],
    'q-g11b3': ['trig optimum', 2],
    trig: ['trig count', 2, 3, 2],
    'q-g11b5': ['sequence', 2],
    'q-g11b6': ['sequence', 1],
    'q-g11b7': ['sequence', 1],
    'q-g11b8': ['statistics', 1],
    'q-g11b9': ['statistics', 2],
    'q-g11b10': ['position', 1],
    'q-g11b11': ['position vector', 2],
    'q-g11b12': ['position vector', 2],
    'q-g11b13': ['position', 2],
    'q-g11b14': ['position', 2],
    'q-g11b15': ['sequence', 1],
    'q-g11b16': ['sequence', 2],
    'q-g11b17': ['sequence', 1],
    'q-g11b18': ['explog', 2],
    'q-g11b19': ['explog sign', 2],
    'q-g11b20': ['explog monotonic', 1],
    exp: ['explog count', 2, 3],
    'q-g11b22': ['position vector', 1],
    'q-g11b23': ['position vector', 1],
    'q-g11b24': ['measure vector', 2],
    'q-g11b25': ['measure position', 1],
    'q-g11b26': ['measure', 1],
    'q-g11b27': ['measure', 1],
    'q-g11b28': ['probability', 2],
    'q-g11b29': ['probability', 2],
    'q-g11b30': ['probability', 1],
    'q-g11b31': ['monotonic position', 1],
    'q-g11b32': ['monotonic', 1],
    'q-g11b33': ['monotonic', 1],
    // grade 12
    monotonic: ['monotonic', 2, 2, 2],
    rational: ['monotonic', 2, 1],
    extrema: ['monotonic', 1, 2],
    quartic: ['monotonic', 1, 3],
    minmax: ['optimum', 3, 2],
    'q-g12b3': ['sequence count', 2],
    hyper: ['count', 2, 2],
    'q-g12b5': ['optimum', 2],
    'q-g12b6': ['vector', 1],
    'q-g12b7': ['vector measure', 1],
    'q-g12b8': ['vector', 1],
    'q-g12b9': ['statistics', 1],
    'q-g12b10': ['statistics', 2],
    'q-g12b11': ['integral sign', 2],
    'q-g12b12': ['integral', 1],
    'q-g12b13': ['integral measure', 2],
    'q-g12b14': ['measure position', 1],
    'q-g12b15': ['position', 2],
    'q-g12b16': ['measure vector', 2],
    'q-g12b17': ['measure position', 2],
    'q-g12b18': ['probability', 1],
    'q-g12b19': ['probability', 2],
  };

  // Every problem in textbook order. A long text comes after the examples of its lesson.
  function all() {
    const mods = Object.fromEntries(root.Modules.map((m) => [m.id, m]));
    const out = [];
    for (const grade of root.Curriculum) {
      for (const chapter of grade.chapters) {
        for (const lesson of chapter.lessons) {
          const place = { grade, chapter, lesson };
          for (const id of lesson.types) {
            const [skills, ...levels] = TYPES[id];
            mods[id].presets.forEach((preset, i) =>
              out.push({ ...place, id: `${id}/${i}`, href: `visualize.html#${id}/${i}`, skills: skills.split(' '), level: levels[i], mod: mods[id], preset }));
          }
          for (const story of root.Stories.filter((s) => s.lessons[0] === lesson.id)) {
            out.push({ ...place, id: story.id, href: `story.html#${story.id}`, skills: story.skills, level: story.level, real: true, story });
          }
        }
      }
    }
    return out;
  }

  root.Bank = { SKILLS, TYPES, all };
})(typeof window !== 'undefined' ? window : globalThis);
