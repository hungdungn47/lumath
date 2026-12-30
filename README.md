# ✦ Lumath

**Visualize high school math problems.** Lumath draws the problems of grades 10–12 as pictures you can drag, turn or play, with step-by-step solutions.

Every lesson of grades 10–12 has at least one problem type (84 in total). The older sixteen are, one tab each (the tab is kept in the URL, e.g. `#trig`):

| Tab | Find all **m** such that… | Example |
|---|---|---|
| Intervals & sets (*Khoảng & tập hợp*) | two sets overlap, don't, or contain one another | A = [m − 1; m + 3], B = (−1; 5) |
| Quadratic sign (*Dấu tam thức*) | ax² + bx + c keeps one sign for all x | x² − 2mx + m + 2 > 0 |
| Counting roots (*Biện luận số nghiệm*) | an equation has exactly k roots | \|x² − 4x + 3\| = m |
| Monotonicity (*Đơn điệu*) | a cubic rises or falls on ℝ or a half line | x³ − 3mx on (1; +∞) |
| Line & circle (*Đường thẳng & đường tròn*) | a line cuts, touches or misses a circle | y = x + m, x² + y² = 8 |
| Trig equations (*Lượng giác*) | sin ωx or cos ωx = f(m) has k roots on an interval | sin x = m on [0; π] |
| Signs of roots (*Dấu của nghiệm*) | the two roots sit a given way around α | x² − 2mx + m + 2 = 0 |
| Exponential (*PT mũ*) | it has exactly k roots | 4ˣ − 2m·2ˣ + m + 2 = 0 |
| Radicals (*PT chứa căn*) | it has exactly k roots | √(2x + 3) = x + m |
| Cubic extrema (*Cực trị bậc ba*) | the extrema exist or sit a given way | x³ − 3mx² + (3m + 6)x |
| Quartic extrema (*Trùng phương*) | there are one or three extrema | x⁴ − 2mx² + 1 |
| Max & min (*GTLN & GTNN*) | the max or min on [p; q] meets a bound | x² − 2mx + 2 on [0; 2] |
| Rational monotonicity (*Phân thức*) | (ax + b)/(cx + d) rises or falls | (mx + 4)/(x + m) |
| Line & hyperbola (*Tương giao*) | they have a given number of common points | y = −x + m |
| Two circles (*Hai đường tròn*) | they cut, touch, are apart or nested | J(m; 0) |
| Line & ellipse (*Elip*) | a line cuts, touches or misses it | x²/4 + y² = 1 |

The home page (`index.html`) explains what Lumath is, with one problem to try on the spot. The problem list (`problems.html`) has a card for every problem, short or long: pick a grade, jump to a textbook chapter, or search across all grades. It can be filtered by skill, difficulty, status and real-life maths; the filters are kept in the URL, e.g. `problems.html?skill=explog&level=2#g11`. `problems.html#g11` opens a grade and `problems.html#g11c5` a chapter. Clicking a card opens `visualize.html`; a link such as `visualize.html#exp/1` opens the second example of that tab.

Some problems are long real-life texts, each hiding a short maths problem. In `story.html#<id>` the reader takes one apart: read it, answer a question about each sentence to build the scene, run it with a slider to find the answer, then solve it on paper. There are nine, one file each in `js/stories/`, which also explains how to add one. Finished problems are remembered in the browser.

The 18 lessons about space (grade 11 chapters IV and VII, grade 12 chapters II and V) are drawn in 3D: drag the figure to turn it, double-click to reset, or use the buttons for the top, front and side views and for the angle that shows the answer best. Hidden edges are dashed, and where one line only passes in front of another the far one is broken.

Every tab has editable parameters, the same m slider, play button, walkthrough and m-axis answer.

The intervals module in detail:

> Given A = [m − 1; m + 3] and B = (−1; 5). Find all m such that A ∩ B ≠ ∅.

Drag m and watch A slide along the number line. The overlap with B glows, and an m-axis below paints itself green where the condition holds and red where it fails. When you're ready, reveal the answer or play an animated step-by-step solution.

**Live:** https://lumath.vercel.app

> 🇻🇳 **Lumath: Trực quan hóa các bài toán THPT.** Hình động cho các bài toán lớp 10, 11, 12, kèm lời giải từng bước. Giao diện mặc định là tiếng Việt; bấm **EN | VI** ở góc trên bên phải để đổi ngôn ngữ.

## Features (intervals)

- **Four question types:** A ∩ B ≠ ∅ (overlap), A ∩ B = ∅ (no overlap), A ⊂ B, B ⊂ A.
- **Any linear endpoints:** `m-1`, `2m+1`, `-m`, `m/2`, `(1/2)m`, plain numbers, `-inf` / `+inf`. B may depend on m too.
- **Open and closed ends:** click a bracket to toggle `[` ↔ `(`. The solver decides `<` vs `≤` from the brackets and explains why.
- **Explore mode:** slide m or press ▶ Play; the m-axis records which values worked.
- **Reveal / Walkthrough:** each condition appears as its own track on the m-axis so you can see them combine (AND = intersection, OR = union) into the answer. The walkthrough moves m to every boundary value.
- **Validity checks:** when an endpoint like `2m+1` lets the set shrink to nothing, a condition "V" is added requiring the set to be non-empty, and the picture shows when it is empty.
- **Live step cards:** every inequality is shown solved (`m − 1 < 5 ⇔ m < 6`), with ✓/✗ for the current m. Hover to highlight it on the picture, click to jump there.
- **Vietnamese and English:** Vietnamese by default; the choice is remembered per browser.
- **Light, dark or match system:** follows your device's setting by default and switches live when it changes. Your choice is remembered, and switching plays a circular reveal from the button.
- A starfield background (soft floating dust in light mode), particle bursts and glowing effects. With `prefers-reduced-motion` on, the stars stop drifting and the page animations are switched off.

Keyboard: `Space` play/pause, `←` `→` nudge m (hold `Shift` for bigger steps), `R` reveal the answer, `W` `A` `S` `D` turn a 3D figure.

## Running it

No install and no build step: plain HTML, CSS and JavaScript.

- Open `index.html` directly in a browser, or
- serve the folder with any static server, e.g. `python3 -m http.server`.

Fonts load from Google Fonts; without a connection the page falls back to system fonts.

## How the solver works

Each relation reduces to comparisons between endpoints, and each comparison is a linear inequality in m. With A = [a₁; a₂] and B = [b₁; b₂] (brackets may be open or closed):

| Question | Condition | Combine | `≤` instead of `<` when… |
|---|---|---|---|
| A ∩ B ≠ ∅ | a₁ ? b₂ and b₁ ? a₂ | AND | both compared ends are closed |
| A ∩ B = ∅ | a₂ ? b₁ or b₂ ? a₁ | OR | at least one compared end is open |
| A ⊂ B | b₁ ? a₁ and a₂ ? b₂ | AND | B's end is closed, or A's end is open |
| B ⊂ A | a₁ ? b₁ and b₂ ? a₂ | AND | A's end is closed, or B's end is open |

Any set whose endpoints move at different rates also gets the validity condition left end ≤ right end (`<` if a bracket is open). Each inequality is solved exactly, flipping the sign when dividing by a negative, and the results are combined with interval-set intersection and union. Answers are shown as fractions, e.g. `m ∈ (−7/2; 6]`.

## Project structure

```
index.html          landing page: what Lumath is, a live demo, links to each grade
problems.html       problem list, by grade and chapter, with filters
visualize.html      visualizer page
practice.html       old address of the word problems, forwards to the list
story.html          one word problem, step by step
css/style.css       styles
js/theme.js         light / dark / system theme, loaded in <head> to avoid a flash
js/i18n.js          translation helper + shared and interval strings
js/i18n-modules.js  strings for the other problem types
js/i18n-more.js     strings for the algebra, calculus and geometry types
js/solver.js        parsing, inequality solving, interval-set algebra (also runs in Node)
js/problems.js      solvers for the other problem types (also runs in Node)
js/problems-more.js solvers for the algebra, calculus and geometry types
js/scene.js         canvas shell: status line, m-axis tracks, plot helpers, particles
js/space.js         3D figures: camera, hidden lines, planes, solids, spheres (geometry also runs in Node)
js/modules/         problem types; question-kit.js + q10–q12.js hold one question per lesson
js/background.js    animated starfield behind the page
js/curriculum.js    problem list outline: grade 10–12 chapters and lessons
js/crumb.js         the path above a problem: grade, chapter, lesson
js/home.js          the landing page: live demo and grade cards
js/stories/         word problems, one file each (see its README)
js/story.js         runs a word problem: stages, slider, scene, camera
js/story-kit.js     choices, notes, progress, and drawing a scene
js/bank.js          every problem as one list, with skills and difficulty
js/thumbs.js        pictures on the problem cards, drawn by the modules
js/catalog.js       the problem list
js/reader.js        input parsing shared by all pages
js/app.js           shared UI: tabs, problem builder, slider, play, walkthrough, step cards
tests/              Node tests for the solvers and translations
```

## Tests

```bash
node tests/solver.test.js   # 15 problems with known answers, plus parser checks
node tests/problems.test.js # other problem types, checked against brute force
node tests/modules.test.js  # every tab, example and question builds in both languages
node tests/bank.test.js     # every problem is listed once, with valid tags and links
node tests/space.test.js    # hidden-line geometry, and every 3D lesson drawn from many angles
node tests/stories.test.js  # word problems: complete in both languages, every number recomputed
node tests/i18n.test.js     # dictionaries match, every used key exists, Vietnamese output
```

## Adding a language

Add a new block next to `en` and `vi` in `js/i18n.js` (and in `js/i18n-modules.js`, extending `I18n.add`) and a button for it in the `#lang` switch in `index.html`, `problems.html` and `visualize.html`. Any key you leave out falls back to English. `tests/i18n.test.js` currently compares only `en` and `vi`, so add the new language to its key check. (The sliding highlight needs a position rule for a third button, like the ones for `.switch-thumb` in `css/style.css`.)
