# Word problems

One file per problem. `story.html#<id>` runs it and `problems.html` lists it with all other problems; both load the files with a `<script>` tag, so a new problem needs a line in each page.

The shared page (`js/story.js`) handles the stages, choices, slider, camera, themes, languages and phones. A problem file supplies what differs:

| Field | What it is |
|---|---|
| `id`, `name` | for the list and the link |
| `lessons` | lesson ids from `js/curriculum.js`, all of one grade; the first decides the chapter the problem is listed in |
| `skills`, `level` (1–3) | tags; `js/bank.js` lists the skills and says what the levels mean. |
| `type` | the “find m” type to practise afterwards, a module id of the same grade |
| `frame` | the type of maths, named at the end of the solution; needs a `story.frame.*` string |
| `stages` | in order, from `read`, `filter`, `build`, `kind`, `play`, `solve` |
| `layout: 'list'` | one sentence per line; without it, one paragraph with phrases to tap |
| `text` | the sentences or phrases. `need` marks what matters, `goal` the question. Needed ones have `options` and the `math` line they turn into; the others say `why` they are noise |
| `play` | the slider: its range, the readout, `judge(t)` (a hint, or `null` when accepted) and `snap`, the exact answer |
| `scene.draw(d, e)` | any drawing code. With `scene.space`, `d` is the 3D pen of `js/space.js`; otherwise the flat pen of `js/story-kit.js`. `e.grow(id)` goes from 0 to 1 once sentence `id` is answered. Always draw something before the first answer: the figure printed with the exam question, or empty axes |
| `scene.tabs` | parts of a flat scene, `[id, name]`. On a phone the reader switches between them and `e.tab` is the chosen one; on wide screens `e.tab` is `null` and there is room to draw them all |
| `solve`, `pick`, `extras` | the solution, the final answer to choose, and other questions on the same text |
| `ways` | optional other solutions, `{ id, name, lines }` with `lines` like `solve`; opened one at a time after the answer, with `e.extra` set to the id |
| `facts` | numbers and functions for `tests/stories.test.js`, which should recompute everything the texts quote |

Texts are `[Vietnamese, English]` pairs. Wrong choices should be mistakes students really make, each with its reason.
