// Space figures: a camera that can be turned, exact hidden lines and a pen that draws
// points, lines, planes, solids and spheres given by their (x; y; z) coordinates.
// Parallel lines stay parallel (no perspective), as in textbook figures.
// The geometry part also runs in Node (tests).
(function () {
  'use strict';

  const rad = (deg) => (deg * Math.PI) / 180;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  // ---------- vectors ----------

  const V = {
    add: (a, b) => a.map((x, i) => x + b[i]),
    sub: (a, b) => a.map((x, i) => x - b[i]),
    scale: (a, k) => a.map((x) => x * k),
    dot: (a, b) => a.reduce((s, x, i) => s + x * b[i], 0),
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    len: (a) => Math.hypot(...a),
    // null for a vector without a direction
    unit: (a) => {
      const n = Math.hypot(...a);
      return n > 1e-9 && Number.isFinite(n) ? a.map((x) => x / n) : null;
    },
    mix: (a, b, t) => a.map((x, i) => x + (b[i] - x) * t),
  };
  const finite = (...ps) => ps.every((p) => p.every(Number.isFinite));

  // ---------- camera ----------

  const TOP = rad(89.9);

  class Camera {
    // angles in degrees: yaw turns around the z axis, pitch is the height above the floor
    constructor([yaw, pitch] = [32, 20]) {
      this.home = [rad(yaw), rad(pitch)];
      [this.yaw, this.pitch] = this.home;
      this.goal = null;
      this.shown = false;
    }

    // unit vectors pointing right, up and towards the viewer
    basis(sway = 0) {
      const y = this.yaw + sway;
      const [cy, sy, cp, sp] = [Math.cos(y), Math.sin(y), Math.cos(this.pitch), Math.sin(this.pitch)];
      return [[-sy, cy, 0], [-sp * cy, -sp * sy, cp], [cp * cy, cp * sy, sp]];
    }

    turn(dYaw, dPitch) {
      this.goal = null;
      this.yaw += dYaw;
      this.pitch = clamp(this.pitch + dPitch, -TOP, TOP);
    }

    goTo([yaw, pitch], instant) {
      // the short way round
      const turns = Math.round((this.yaw - yaw) / (2 * Math.PI));
      this.goal = [yaw + turns * 2 * Math.PI, clamp(pitch, -TOP, TOP)];
      if (instant) [[this.yaw, this.pitch], this.goal] = [this.goal, null];
    }

    // look along a direction, from whichever end is nearer to the present view
    lookAlong(dir, instant) {
      let d = V.unit(dir);
      if (!d) return;
      if (V.dot(d, this.basis()[2]) < 0) d = V.scale(d, -1);
      const upright = Math.hypot(d[0], d[1]) < 1e-6;
      this.goTo([upright ? this.yaw : Math.atan2(d[1], d[0]), Math.asin(clamp(d[2], -1, 1))], instant);
    }

    step(dt) {
      if (!this.goal) return;
      const k = 1 - Math.exp(-dt * 5);
      this.yaw += (this.goal[0] - this.yaw) * k;
      this.pitch += (this.goal[1] - this.pitch) * k;
      if (Math.abs(this.goal[0] - this.yaw) + Math.abs(this.goal[1] - this.pitch) < 1e-3) [[this.yaw, this.pitch], this.goal] = [this.goal, null];
    }
  }

  // ---------- hidden parts, in view coordinates [right, up, towards the viewer] ----------

  // the part of [0; 1] where every linear function, given by its values at 0 and 1, is positive
  function where(pairs) {
    let [lo, hi] = [0, 1];
    for (const [a, b] of pairs) {
      if (a <= 0 && b <= 0) return null;
      if (a > 0 && b > 0) continue;
      const t = a / (a - b);
      if (a <= 0) lo = Math.max(lo, t);
      else hi = Math.min(hi, t);
    }
    return hi - lo > 1e-9 ? [lo, hi] : null;
  }

  // part of segment ab behind a flat convex face
  function behindFace(a, b, face, eps) {
    const n = faceNormal(face);
    if (!n || Math.abs(n[2]) < 1e-4) return null; // seen edge-on: hides nothing
    const s = Math.sign(n[2]);
    const pairs = [[a, b].map((p) => -s * V.dot(n, V.sub(p, face[0])) - eps)];
    face.forEach((p, i) => {
      const q = face[(i + 1) % face.length];
      pairs.push([a, b].map((r) => s * ((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]))));
    });
    return where(pairs);
  }

  function faceNormal(face) {
    const n = [0, 0, 0];
    for (let i = 1; i + 1 < face.length; i++) V.cross(V.sub(face[i], face[0]), V.sub(face[i + 1], face[0])).forEach((x, k) => (n[k] += x));
    return V.unit(n);
  }

  // part of [0; 1] where |o + t·d| < r
  function within(o, d, r) {
    const [A, B, K] = [V.dot(d, d), V.dot(o, d), V.dot(o, o) - r * r];
    if (A < 1e-12) return K < 0 ? [0, 1] : null;
    const D = B * B - A * K;
    if (D <= 0) return null;
    const [lo, hi] = [Math.max(0, (-B - Math.sqrt(D)) / A), Math.min(1, (-B + Math.sqrt(D)) / A)];
    return hi > lo ? [lo, hi] : null;
  }

  // Part of segment ab inside or behind a ball. The ball and its shadow form a convex set,
  // so the hidden part is a single interval.
  function behindBall(a, b, { c, r }) {
    const [o, e] = [V.sub(a, c), V.sub(b, c)];
    const d = V.sub(e, o);
    const inside = within(o, d, r);
    const shadow = within(o.slice(0, 2), d.slice(0, 2), r);
    const back = where([[-o[2], -e[2]]]);
    const far = shadow && back && [Math.max(shadow[0], back[0]), Math.min(shadow[1], back[1])];
    const parts = [inside, far && far[1] > far[0] ? far : null].filter(Boolean);
    return parts.length ? [Math.min(...parts.map((p) => p[0])), Math.max(...parts.map((p) => p[1]))] : null;
  }

  const hiddenParts = (a, b, faces, balls, eps) =>
    [...faces.map((f) => behindFace(a, b, f, eps)), ...balls.map((s) => behindBall(a, b, s))].filter(Boolean);

  // Where two segments cross on screen: position along each, and how much nearer the first is.
  function crossing([a, b], [c, d]) {
    const [u, v, w] = [V.sub(b, a), V.sub(d, c), V.sub(c, a)];
    const D = u[0] * v[1] - u[1] * v[0];
    const size = Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1]);
    if (Math.abs(D) < 1e-6 * size || !size) return null;
    const t = (w[0] * v[1] - w[1] * v[0]) / D;
    const s = (w[0] * u[1] - w[1] * u[0]) / D;
    if (t <= 0 || t >= 1 || s <= 0 || s >= 1) return null;
    return { t, s, nearer: a[2] + u[2] * t - (c[2] + v[2] * s), sin: Math.abs(D) / size };
  }

  // Faces ordered from far to near; one that passes through another is cut along it.
  function paintOrder(faces) {
    if (!faces.length) return [];
    const [first, ...rest] = faces;
    const n = faceNormal(first.pts);
    if (!n) return paintOrder(rest);
    const near = [];
    const far = [];
    const s = n[2] < 0 ? -1 : 1;
    for (const f of rest) {
      const side = f.pts.map((p) => s * V.dot(n, V.sub(p, first.pts[0])));
      const [front, back] = [[], []];
      f.pts.forEach((p, i) => {
        const j = (i + 1) % f.pts.length;
        if (side[i] >= -1e-6) front.push(p);
        if (side[i] <= 1e-6) back.push(p);
        if ((side[i] > 1e-6 && side[j] < -1e-6) || (side[i] < -1e-6 && side[j] > 1e-6)) {
          const x = V.mix(p, f.pts[j], side[i] / (side[i] - side[j]));
          front.push(x);
          back.push(x);
        }
      });
      if (side.every((x) => x >= -1e-6)) near.push(f);
      else if (side.every((x) => x <= 1e-6)) far.push(f);
      else {
        near.push({ ...f, pts: front });
        far.push({ ...f, pts: back });
      }
    }
    return [...paintOrder(far), first, ...paintOrder(near)];
  }

  // the segment shared by two flat convex faces, or null
  function common(f, g) {
    const [n, k] = [faceNormal(f), faceNormal(g)];
    if (!n || !k) return null;
    const cut = (face, m, o) => {
      const out = [];
      face.forEach((p, i) => {
        const q = face[(i + 1) % face.length];
        const [a, b] = [V.dot(m, V.sub(p, o)), V.dot(m, V.sub(q, o))];
        if (a > 0 !== b > 0) out.push(V.mix(p, q, a / (a - b)));
      });
      return out;
    };
    const dir = V.unit(V.cross(n, k));
    if (!dir || V.len(V.cross(n, k)) < 1e-4) return null;
    const [p, q] = [cut(f, k, g[0]), cut(g, n, f[0])];
    if (p.length < 2 || q.length < 2) return null;
    const o = p[0];
    const range = (ps) => ps.map((x) => V.dot(dir, V.sub(x, o))).sort((a, b) => a - b);
    const [[a, b], [c, d]] = [range(p), range(q)];
    const [lo, hi] = [Math.max(a, c), Math.min(b, d)];
    return hi - lo > 1e-6 ? [lo, hi].map((t) => V.add(o, V.scale(dir, t))) : null;
  }

  // Feet of the common perpendicular of the lines p + t·u and q + s·v; null if parallel.
  function commonPerpendicular(p, u, q, v) {
    const n = V.cross(u, v);
    const nn = V.dot(n, n);
    if (nn < 1e-6 * V.dot(u, u) * V.dot(v, v) || !nn) return null;
    const w = V.sub(q, p);
    return [V.add(p, V.scale(u, V.dot(V.cross(w, v), n) / nn)), V.add(q, V.scale(v, V.dot(V.cross(w, u), n) / nn))];
  }

  // Centre and radius of a ball around the points, so nothing leaves the picture when it turns.
  function ballAround(points) {
    const ps = points.filter((p) => finite(p)).map((p) => p.map((x) => clamp(x, -60, 60)));
    const c = [0, 1, 2].map((k) => (Math.min(...ps.map((p) => p[k])) + Math.max(...ps.map((p) => p[k]))) / 2);
    return { c, r: Math.max(2, ...ps.map((p) => V.len(V.sub(p, c)))) };
  }

  // ---------- drawing ----------

  // d is the flat pen of question-kit.js; its space methods collect shapes, and flush()
  // draws them once all are known, because what is hidden depends on every other shape.
  function addSpace(d, g, s, cam, ball, { C, rgba }) {
    const ctx = s.ctx;
    const axes = cam.basis(s.sway || 0);
    const view = (p) => axes.map((e) => V.dot(e, V.sub(p, ball.c)));
    const px = g.X(1) - g.X(0); // pixels per unit
    const R = ball.r;
    const eps = 2e-3 * R;
    const faces = [];
    const balls = [];
    const lines = [];
    const dots = [];
    const labels = [];
    const planes = [];

    const path = (pts, color, width, opts = {}) => {
      if (finite(...pts)) lines.push({ pts, color, width, dash: [], ...opts });
    };
    const inBall = (p) => finite(p) && V.len(V.sub(p, ball.c)) < R * 1.02;

    Object.assign(d, {
      R,
      seg3: (a, b, color = C.A, width = 2.5, dash = []) => path([a, b], color, width, { dash }),
      path3: path,
      dot3(p, color = C.inter, r = 6) {
        if (finite(p)) dots.push({ p, color, r });
      },
      label3(p, text, color) {
        if (finite(p)) labels.push({ p, text, color });
      },
      arrow3(a, b, color = C.A, label, width = 2.5) {
        path([a, b], color, width, { arrow: true });
        if (label) d.label3(b, label, color);
      },
      // a filled face without an outline
      face3(pts, color = C.A, fill = 0.14) {
        if (finite(...pts)) faces.push({ pts, color, fill });
      },
      poly3(pts, color = C.A, fill = 0.14) {
        d.face3(pts, color, fill);
        pts.forEach((p, i) => path([p, pts[(i + 1) % pts.length]], color, 2, { edge: true }));
      },
      // the line through p with direction u, as long as the picture and a little beyond
      // the point opts.reach, unless that is far outside the picture
      line3(p, u, color, label, opts) {
        const e = V.unit(u);
        if (!e) return d.dot3(p, color);
        const o = V.sub(p, ball.c);
        const b = V.dot(o, e);
        const D = b * b - V.dot(o, o) + 0.81 * R * R;
        let [lo, hi] = D > 0 ? [-b - Math.sqrt(D), -b + Math.sqrt(D)] : [-3, 3];
        if (opts?.reach && finite(opts.reach) && V.len(V.sub(opts.reach, ball.c)) < 1.6 * R) {
          const at = V.dot(V.sub(opts.reach, p), e);
          [lo, hi] = [Math.min(lo, at - 0.15 * R), Math.max(hi, at + 0.15 * R)];
        }
        const end = V.add(p, V.scale(e, hi));
        path([V.add(p, V.scale(e, lo)), end], color, 3, opts);
        if (label) d.label3(V.add(p, V.scale(e, hi * 0.96)), label, color);
      },
      // a square patch of the plane ax + by + cz + e = 0 facing the middle of the picture
      // (or shifted towards the point `near`, so that it stays on the patch)
      plane3([a, b, c, e], color, label, normal, near) {
        const n = V.unit([a, b, c]);
        if (!n || !Number.isFinite(e)) return;
        let m = ball.c;
        if (near && finite(near)) {
          const shift = V.sub(near, m);
          m = V.add(m, V.scale(shift, Math.min(0.75, (0.6 * R) / Math.max(1e-9, V.len(shift)))));
        }
        const o = V.sub(m, V.scale(n, V.dot(n, m) + e / V.len([a, b, c])));
        const u = V.unit(V.cross(n, [0, 0, 1])) || [1, 0, 0]; // two sides are horizontal
        const w = V.cross(n, u);
        const half = R * 0.62;
        const pts = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([i, j]) => V.add(o, V.add(V.scale(u, half * i), V.scale(w, half * j))));
        d.poly3(pts, color, 0.2);
        planes.push(pts);
        if (label) {
          const score = (p) => view(p)[0] + 0.6 * view(p)[1];
          d.label3(V.mix(pts.reduce((x, y) => (score(y) > score(x) ? y : x)), o, 0.12), label, color);
        }
        if (normal) d.arrow3(o, V.add(o, V.scale(n, R * 0.4)), color, normal, 2);
      },
      sphere3(c, r, color = C.A) {
        if (!finite(c, [r]) || r <= 0) return;
        balls.push({ c, r, color });
        const ring = (f) => Array.from({ length: 97 }, (_, i) => V.add(c, V.scale(f((i * Math.PI) / 48), r)));
        path(ring((a) => [Math.cos(a), Math.sin(a), 0]), C.B, 1.8);
        path(ring((a) => [Math.cos(a), 0, Math.sin(a)]), color, 1, { faint: true });
        path(ring((a) => [0, Math.cos(a), Math.sin(a)]), color, 1, { faint: true });
      },
      // edges of the box with opposite corners a and b, parallel to the axes
      box3(a, b, color = C.axis) {
        const pick = (bits) => [0, 1, 2].map((k) => ((bits >> k) & 1 ? b[k] : a[k]));
        for (let i = 0; i < 8; i++) for (let k = 0; k < 3; k++) if (!((i >> k) & 1)) path([pick(i), pick(i | (1 << k))], color, 1.2, { faint: true, dash: [3, 4] });
      },
      // shows where a point is: down to the floor, then to the origin
      drop3(p, color = C.axis) {
        const foot = [p[0], p[1], 0];
        path([p, foot], color, 1.3, { faint: true, dash: [3, 4] });
        path([[0, 0, 0], foot], color, 1.3, { faint: true, dash: [3, 4] });
      },
      // the angle at o between two directions; a small square when it is right
      angle3(o, u, v, color = C.inter, size = 0.2) {
        const [a, b] = [V.unit(u), V.unit(v)];
        if (!a || !b || !finite(o)) return;
        const k = size * R;
        const cos = clamp(V.dot(a, b), -1, 1);
        if (Math.abs(cos) < 2e-3) {
          const h = k * 0.6;
          path([V.add(o, V.scale(a, h)), V.add(o, V.scale(V.add(a, b), h)), V.add(o, V.scale(b, h))], color, 1.8);
          return;
        }
        const side = V.unit(V.sub(b, V.scale(a, cos)));
        const full = Math.acos(cos);
        if (!side || full < 0.01) return;
        const arc = Array.from({ length: 25 }, (_, i) => V.add(o, V.add(V.scale(a, k * Math.cos((full * i) / 24)), V.scale(side, k * Math.sin((full * i) / 24)))));
        faces.push({ pts: [o, ...arc], color, fill: 0.2, clear: true });
        path(arc, color, 2);
      },
      axes3() {
        const n = Math.max(2, Math.round(R * 0.8));
        for (const [end, name] of [[[n, 0, 0], 'x'], [[0, n, 0], 'y'], [[0, 0, n], 'z']]) {
          path([[0, 0, 0], end], rgba(C.axis, 0.85), 1.6, { arrow: true, plain: true });
          labels.push({ p: end, text: name, color: C.axis, shift: name === 'x' ? [-4, 14] : [8, -10] });
        }
        dots.push({ p: [0, 0, 0], color: C.axis, r: 3 });
      },
      inBall,
      flush,
    });

    // floor z = 0
    function grid() {
      const step = [1, 2, 5, 10, 20].find((k) => R / k <= 7) || 50;
      const [cx, cy] = [0, 1].map((k) => Math.round(ball.c[k] / step) * step);
      const N = Math.ceil((R * 0.9) / step);
      g.inside(() => {
        ctx.strokeStyle = rgba(C.axis, 0.13);
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = -N; i <= N; i++) {
          for (const [a, b] of [[[cx + i * step, cy - N * step, 0], [cx + i * step, cy + N * step, 0]], [[cx - N * step, cy + i * step, 0], [cx + N * step, cy + i * step, 0]]]) {
            const [p, q] = [view(a), view(b)];
            ctx.moveTo(g.X(p[0]), g.Y(p[1]));
            ctx.lineTo(g.X(q[0]), g.Y(q[1]));
          }
        }
        ctx.stroke();
      });
    }

    function stroke(run, line, hidden) {
      ctx.save();
      ctx.globalAlpha = (line.faint ? 0.6 : 1) * (hidden ? 0.55 : 1);
      ctx.setLineDash(line.dash.length ? line.dash : hidden ? [5, 5] : []);
      ctx.strokeStyle = line.color;
      ctx.lineWidth = hidden ? Math.max(1, line.width * 0.7) : line.width;
      ctx.lineJoin = 'round';
      if (!hidden && !line.faint && !line.plain && !line.dash.length) {
        ctx.shadowColor = line.color;
        ctx.shadowBlur = 7;
      }
      ctx.beginPath();
      run.forEach((p, i) => (i ? ctx.lineTo(g.X(p[0]), g.Y(p[1])) : ctx.moveTo(g.X(p[0]), g.Y(p[1]))));
      ctx.stroke();
      ctx.restore();
    }

    function head(a, b, color, hidden) {
      const [x, y, x0, y0] = [g.X(b[0]), g.Y(b[1]), g.X(a[0]), g.Y(a[1])];
      const len = Math.hypot(x - x0, y - y0);
      if (len < 4) return;
      const k = Math.min(12, len * 0.6);
      const ang = Math.atan2(y - y0, x - x0);
      ctx.save();
      ctx.globalAlpha = hidden ? 0.55 : 1;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - k * Math.cos(ang - 0.4), y - k * Math.sin(ang - 0.4));
      ctx.lineTo(x - k * Math.cos(ang + 0.4), y - k * Math.sin(ang + 0.4));
      ctx.fill();
      ctx.restore();
    }

    function flush() {
      grid();
      // planes that meet: mark the line they share
      planes.forEach((f, i) => planes.slice(i + 1).forEach((h) => {
        const seg = common(f, h);
        if (seg) path(seg, C.inter, 3);
      }));

      const flat = faces.map((f) => ({ ...f, pts: f.pts.map(view) }));
      const solid = flat.filter((f) => !f.clear).map((f) => f.pts);
      const round = balls.map((b) => ({ ...b, c: view(b.c) }));
      // slightly smaller, so that circles drawn on the surface are not hidden by it
      const shade = round.map((b) => ({ c: b.c, r: b.r * 0.995 }));

      g.inside(() => {
        for (const f of paintOrder(flat)) {
          const n = faceNormal(f.pts);
          ctx.fillStyle = rgba(f.color, f.fill * (0.7 + 0.5 * Math.abs(n ? n[2] : 0)));
          ctx.beginPath();
          f.pts.forEach((p, i) => (i ? ctx.lineTo(g.X(p[0]), g.Y(p[1])) : ctx.moveTo(g.X(p[0]), g.Y(p[1]))));
          ctx.fill();
        }
        for (const b of round) {
          const [x, y, r] = [g.X(b.c[0]), g.Y(b.c[1]), b.r * px];
          const glow = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
          glow.addColorStop(0, rgba(b.color, 0.08));
          glow.addColorStop(0.7, rgba(b.color, 0.2));
          glow.addColorStop(1, rgba(b.color, 0.42));
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fillStyle = glow;
          ctx.fill();
          ctx.strokeStyle = b.color;
          ctx.lineWidth = 2.2;
          ctx.stroke();
        }

        const drawn = lines.map((l) => ({ ...l, v: l.pts.map(view), gaps: [] }));
        // where one line passes in front of another, the far one is broken; lines that
        // really meet are not, which tells skew lines from crossing ones
        const straight = drawn.filter((l) => l.v.length === 2 && !l.faint && !l.plain && !l.edge);
        straight.forEach((a, i) => straight.slice(i + 1).forEach((b) => {
          const x = crossing(a.v, b.v);
          if (!x || Math.abs(x.nearer) < eps * 4) return;
          const [far, at] = x.nearer > 0 ? [b, x.s] : [a, x.t];
          const len = Math.hypot(far.v[1][0] - far.v[0][0], far.v[1][1] - far.v[0][1]) * px;
          const half = (8 * clamp(Math.abs(x.nearer) / (0.1 * R), 0, 1)) / Math.max(0.35, x.sin) / len;
          far.gaps.push([at - half, at + half]);
        }));

        const runs = [];
        for (const line of drawn) {
          let run = null;
          let state = null;
          for (let i = 0; i + 1 < line.v.length; i++) {
            const [a, b] = [line.v[i], line.v[i + 1]];
            const parts = hiddenParts(a, b, solid, shade, eps);
            const cuts = [...new Set([0, 1, ...[...parts, ...line.gaps].flat().filter((t) => t > 0 && t < 1)])].sort((x, y) => x - y);
            const isIn = (list, t) => list.some(([lo, hi]) => t > lo && t < hi);
            for (let k = 0; k + 1 < cuts.length; k++) {
              const mid = (cuts[k] + cuts[k + 1]) / 2;
              const next = isIn(line.gaps, mid) ? 'gap' : isIn(parts, mid) ? 'hidden' : 'seen';
              if (next !== state) runs.push((run = { line, state: (state = next), pts: [V.mix(a, b, cuts[k])] }));
              run.pts.push(V.mix(a, b, cuts[k + 1]));
            }
          }
          line.end = state;
        }
        for (const r of runs) if (r.state === 'hidden') stroke(r.pts, r.line, true);
        for (const r of runs) if (r.state === 'seen') stroke(r.pts, r.line, false);
        for (const l of drawn) if (l.arrow) head(l.v[0], l.v[1], l.color, l.end === 'hidden');
      });

      for (const { p, color, r } of dots) {
        const v = view(p);
        ctx.save();
        if (hiddenParts(v, v, solid, shade, eps).length) ctx.globalAlpha = 0.6;
        // Scene.plot().dot keeps the alpha set here
        g.dot(v[0], v[1], color, { r });
        ctx.restore();
      }
      for (const { p, text, color, shift = [] } of labels) d.label(view(p).slice(0, 2), text, color, ...shift);
    }
    return d;
  }

  const Space = { Camera, V, behindFace, behindBall, crossing, paintOrder, common, commonPerpendicular, ballAround, addSpace };
  if (typeof module !== 'undefined' && module.exports) module.exports = Space;
  if (typeof window !== 'undefined') window.Space = Space;
})();
