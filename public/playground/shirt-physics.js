/* The shirt's pattern and the cloth solver for shirt.html. The page loads this as a
   module, and also runs it as a worker: cutting the pattern takes a moment, and doing
   it there leaves the page free to draw. */
/* ------------------------------------------------------------------ */
/* The pattern. A shirt is two flat panels, front and back, sewn along  */
/* the shoulders, sleeves and sides, and open at the neck, cuffs and    */
/* hem. The back panel's neckline sits higher, as on a real one.        */
/* ------------------------------------------------------------------ */
const NECK = [0.41, 1.33];
export const DIP = { front: 0.34, back: 0.09 };
const curve = (a, b, c, k = 10) => Array.from({ length: k + 1 }, (_, i) => {
  const t = i / k, u = 1 - t;
  return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
});
const CUFF = [[1.66, 0.36], [1.24, 0.12]], HEM = [0.95, -1.42];
/** The outline, clockwise from the left end of the neck, as runs of points; `sewn` marks a seam */
export function outlineRuns(dip) {
  const neck = [];
  for (let k = 0; k <= 32; k++) {
    const a = Math.PI * (1 - k / 32);
    neck.push([NECK[0] * Math.cos(a), NECK[1] - dip * Math.pow(Math.sin(a), 0.8)]);
  }
  const top = [NECK, ...curve([0.8, 1.22], [1.08, 1.14], [1.24, 0.92]), CUFF[0]];
  const side = [CUFF[1], ...curve([1.0, 0.46], [0.9, 0.62], [0.9, 0.4]), ...curve([0.89, 0.1], [0.88, -0.5], HEM)];
  const m = (list) => list.map((p) => [-p[0], p[1]]).reverse();
  return [
    { sewn: false, name: "neck", pts: neck },
    { sewn: true, name: "top", pts: top },
    { sewn: false, name: "cuff", pts: CUFF },
    { sewn: true, name: "side", pts: side },
    { sewn: false, name: "hem", pts: curve(HEM, [0, -1.5], [-HEM[0], HEM[1]], 24) },
    { sewn: true, name: "side", pts: m(side) },
    { sewn: false, name: "cuff", pts: m(CUFF) },
    { sewn: true, name: "top", pts: m(top) },
  ];
}
/** Evenly spaced points along a run */
function sampleRun(pts, h) {
  const out = [];
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const len = acc[acc.length - 1], k = Math.max(1, Math.round(len / h));
  for (let s = 0, i = 1; s < k; s++) {
    const d = (len * s) / k;
    while (acc[i] < d) i++;
    const t = (d - acc[i - 1]) / (acc[i] - acc[i - 1]);
    out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t]);
  }
  return out;
}
function insidePoly(poly, x, y) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
function panel(dip, h, Delaunay) {
  const pts = [], sewn = [];
  for (const run of outlineRuns(dip)) {
    const s = sampleRun(run.pts, h);
    // where a seam meets an opening the corner belongs to the seam
    s.forEach((p, i) => { pts.push(p); sewn.push(run.sewn || i === 0); });
  }
  const edge = pts.length, poly = pts.slice();
  // fill with a honeycomb, nudged a little so the cloth has no grain of its own
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5;
  const row = h * Math.sqrt(3) / 2;
  for (let r = 0, y = -1.5; y < 1.35; r++, y += row) {
    for (let x = -1.8 + (r % 2) * h / 2; x < 1.8; x += h) {
      const px = x + rnd() * h * 0.16, py = y + rnd() * h * 0.16;
      if (!insidePoly(poly, px, py)) continue;
      let near = false;
      for (let i = 0; i < edge && !near; i++) near = Math.hypot(pts[i][0] - px, pts[i][1] - py) < h * 0.72;
      if (!near) { pts.push([px, py]); sewn.push(false); }
    }
  }
  const t = Delaunay.from(pts).triangles, tris = [];
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, c] = [pts[t[i]], pts[t[i + 1]], pts[t[i + 2]]];
    if (!insidePoly(poly, (a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3)) continue;
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(area) < h * h * 0.02) continue;
    tris.push(area > 0 ? [t[i], t[i + 1], t[i + 2]] : [t[i], t[i + 2], t[i + 1]]);
  }
  return { pts, sewn, tris };
}
/** Sorts links into batches in which no point appears twice, so a batch can be solved all at once */
function batch(links, n) {
  const used = Array.from({ length: n }, () => 0), groups = [];
  for (const l of links) {
    const taken = used[l[0]] | used[l[1]];
    let c = 0;
    while (taken & (1 << c)) c++;
    used[l[0]] |= 1 << c; used[l[1]] |= 1 << c;
    (groups[c] ||= []).push(l);
  }
  return groups;
}
/** The points each one is drawn toward: all its neighbours, or on an open edge or a seam only that line */
function threads({ sim, index, split }, n) {
  const seen = new Map();
  for (let i = 0; i < index.length; i += 3) for (let k = 0; k < 3; k++) {
    const a = sim[index[i + k]], b = sim[index[i + (k + 1) % 3]], key = a < b ? a * n + b : b * n + a;
    seen.set(key, (seen.get(key) || 0) + (i < split ? 1 : 10));
  }
  const all = Array.from({ length: n }, () => []), rim = Array.from({ length: n }, () => []);
  for (const [key, uses] of seen) {
    const a = Math.floor(key / n), b = key % n;
    all[a].push(b); all[b].push(a);
    if (uses === 1 || uses === 10 || uses === 11) { rim[a].push(b); rim[b].push(a); }
  }
  const at = new Int32Array(n + 1), to = [];
  for (let i = 0; i < n; i++) { to.push(...(rim[i].length ? rim[i] : all[i])); at[i + 1] = to.length; }
  return { at, to: Int32Array.from(to) };
}
function makeShirt(h, Delaunay, slack = 0.04) {
  const thick = h * 1.1;       // any closer and a layer can slip between the points of another
  const F = panel(DIP.front, h, Delaunay), B = panel(DIP.back, h, Delaunay);
  const flat = [];             // x, height, z of every point, laid out flat
  F.pts.forEach((p, i) => flat.push([p[0], F.sewn[i] ? thick : thick * 1.5, -p[1]]));
  // the seams of both panels are sampled identically: match them up in order
  const seamF = [], mapB = [];
  F.sewn.forEach((s, i) => { if (s) seamF.push(i); });
  let k = 0;
  B.pts.forEach((p, i) => {
    if (B.sewn[i]) mapB.push(seamF[k++]);
    else { mapB.push(flat.length); flat.push([p[0], thick * 0.5, -p[1]]); }
  });
  const n = flat.length;
  const front = F.tris, back = [];
  for (const t of B.tris) {
    if (t.every((v) => B.sewn[v])) continue;
    back.push([t[0], t[2], t[1]]);
  }
  // links: every edge resists stretch; the two points across an edge resist bending
  const edges = new Map();
  const add = (a, b, opp, side) => {
    const key = a < b ? a * n + b : b * n + a, e = edges.get(key);
    if (e) e.opp.push([opp, side]); else edges.set(key, { a, b, opp: [[opp, side]] });
  };
  for (const [a, b, c] of front) { add(a, b, c, 0); add(b, c, a, 0); add(c, a, b, 0); }
  for (const t of back) { const [a, b, c] = t.map((v) => mapB[v]); add(a, b, c, 1); add(b, c, a, 1); add(c, a, b, 1); }
  // Washed cloth is never quite even. A few patches have a little more cloth than the
  // pattern has room for, and that spare is what keeps soft creases in a shirt laid flat.
  const spare = (x, z) => 1 + slack * Math.max(0, Math.sin(x * 3.7 + z * 1.9 + 0.6) * Math.sin(z * 3.1 - x * 2.3 + 1.7) + 0.1);
  const dist = (a, b) => Math.hypot(flat[a][0] - flat[b][0], flat[a][2] - flat[b][2]) * spare((flat[a][0] + flat[b][0]) / 2, (flat[a][2] + flat[b][2]) / 2);
  const stretch = [], bend = [];
  for (const e of edges.values()) {
    stretch.push([e.a, e.b, dist(e.a, e.b)]);
    if (e.opp.length === 2 && e.opp[0][1] === e.opp[1][1]) bend.push([e.opp[0][0], e.opp[1][0], dist(e.opp[0][0], e.opp[1][0])]);
  }
  const ranges = [], linkA = [], linkB = [], linkLen = [];
  [stretch, bend].forEach((list, kind) => {
    for (const g of batch(list, n)) {
      ranges.push({ start: linkA.length, count: g.length, kind });
      for (const [a, b, l] of g) { linkA.push(a); linkB.push(b); linkLen.push(l); }
    }
  });
  const rest = new Float32Array(n * 4);
  flat.forEach((p, i) => { rest[i * 4] = p[0]; rest[i * 4 + 1] = p[1]; rest[i * 4 + 2] = p[2]; });
  // what gets drawn: the panels keep their own corners along a seam, so each has its own print
  const draw = { sim: [], uv: [], index: [] };
  const uv = (p, side) => draw.uv.push((side + (p[0] + 1.8) / 3.6) / 2, (p[1] + 1.8) / 3.6);
  F.pts.forEach((p, i) => { draw.sim.push(i); uv(p, 0); });
  B.pts.forEach((p, i) => { draw.sim.push(mapB[i]); uv(p, 1); });
  for (const t of front) draw.index.push(...t);
  draw.split = draw.index.length;   // the back panel starts here
  for (const t of back) draw.index.push(...t.map((v) => v + F.pts.length));
  draw.sim = Uint32Array.from(draw.sim); draw.uv = Float32Array.from(draw.uv); draw.index = Uint32Array.from(draw.index);
  draw.ring = threads(draw, n);
  return { n, h, thick, rest, ranges, linkA: Uint32Array.from(linkA), linkB: Uint32Array.from(linkB), linkLen: Float32Array.from(linkLen), draw };
}

/** Shortest way through the cloth from the held points to every other one. Cloth does not
    stretch, so nothing can ever be farther from the hand than this. */
export function reachFrom(shirt, hold) {
  const { n, linkA, linkB, linkLen } = shirt;
  if (!shirt.near) {
    const deg = new Int32Array(n + 1);
    for (let i = 0; i < linkA.length; i++) { deg[linkA[i] + 1]++; deg[linkB[i] + 1]++; }
    for (let i = 0; i < n; i++) deg[i + 1] += deg[i];
    const at = deg.slice(), to = new Int32Array(linkA.length * 2), len = new Float32Array(linkA.length * 2);
    for (let i = 0; i < linkA.length; i++) { let k = at[linkA[i]]++; to[k] = linkB[i]; len[k] = linkLen[i]; k = at[linkB[i]]++; to[k] = linkA[i]; len[k] = linkLen[i]; }
    shirt.near = { deg, to, len };
  }
  const { deg, to, len } = shirt.near, d = new Float32Array(n).fill(1e9), step = shirt.h * 0.5, rings = [];
  const put = (i, v) => { d[i] = v; (rings[Math.floor(v / step)] ||= []).push(i); };
  for (let i = 0; i < n; i++) if (hold[i * 4 + 3] > 0) put(i, Math.hypot(hold[i * 4], hold[i * 4 + 1], hold[i * 4 + 2]));
  for (let r = 0; r < rings.length; r++) for (let q = 0; rings[r] && q < rings[r].length; q++) {
    const i = rings[r][q];
    for (let k = deg[i]; k < deg[i + 1]; k++) if (d[i] + len[k] < d[to[k]] - 1e-6) put(to[k], d[i] + len[k]);
  }
  for (let i = 0; i < n; i++) if (!(hold[i * 4 + 3] > 0)) hold[i * 4] = d[i];
}

/* ------------------------------------------------------------------ */
/* The solver, written twice: here in plain JavaScript, and below for   */
/* the graphics card. Both take many tiny steps; in each one the points */
/* move, the links pull them back into shape, points that come closer   */
/* than the cloth is thick push apart, and the table pushes back.       */
/* ------------------------------------------------------------------ */
export const TABLE = { x: 2.35, z: 1.95, floor: -0.42 };
export const GRAVITY = 38;           // a table unit is about 25 cm of real shirt
export const STICK = 0.35;           // touching cloth moving slower than this comes to a stop
export const GIVE = 0.7;             // how flat a crease can set: the closest two points across it may settle
/** Fields of one step: x, y, z of the hand, dt, drag, link and bend stiffness, table and cloth friction, top speed, holding, how tightly it pinches, how easily creases set */
export function cpuSolver(shirt) {
  const { n, thick, rest, ranges, linkA, linkB, linkLen } = shirt;
  const pos = new Float32Array(n * 4), prev = new Float32Array(n * 4), vel = new Float32Array(n * 4), hold = new Float32Array(n * 4);
  const size = 1 << Math.ceil(Math.log2(n * 2)), mask = size - 1;
  const start = new Int32Array(size + 1), items = new Int32Array(n), slot = new Int32Array(n), cell = new Int32Array(n * 3);
  const hash = (x, y, z) => ((Math.imul(x, 92837111) ^ Math.imul(y, 689287499) ^ Math.imul(z, 283923481)) >>> 0) & mask;
  const c = thick * 0.5;
  const set = linkLen.slice();   // bending links remember: past a point the crease stays in
  // half of the 26 cells around one: the other half is covered when looking from the other side
  const HALF = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) if (x > 0 || (x === 0 && (y > 0 || (y === 0 && z > 0)))) HALF.push(x, y, z);
  function touch(P, i, j, x, y, z) {
    if (cell[j * 3] !== x || cell[j * 3 + 1] !== y || cell[j * 3 + 2] !== z) return;
    const a = i * 4, b = j * 4;
    const dx = pos[a] - pos[b], dy = pos[a + 1] - pos[b + 1], dz = pos[a + 2] - pos[b + 2], d2 = dx * dx + dy * dy + dz * dz;
    const w = pos[a + 3] + pos[b + 3];
    if (d2 >= thick * thick || d2 < 1e-14 || w === 0) return;
    // points that lie closer than that in the flat pattern may stay that close
    const ux = rest[a] - rest[b], uy = rest[a + 1] - rest[b + 1], uz = rest[a + 2] - rest[b + 2];
    const gap = Math.min(thick, Math.sqrt(ux * ux + uy * uy + uz * uz)), d = Math.sqrt(d2);
    if (d >= gap) return;
    const pen = gap - d, nx = dx / d, ny = dy / d, nz = dz / d;
    const rx = dx - prev[a] + prev[b], ry = dy - prev[a + 1] + prev[b + 1], rz = dz - prev[a + 2] + prev[b + 2];
    const rn = rx * nx + ry * ny + rz * nz, tx = rx - nx * rn, ty = ry - ny * rn, tz = rz - nz * rn;
    const t = Math.sqrt(tx * tx + ty * ty + tz * tz), f = t > 1e-9 ? Math.min(1, (P.rub * pen) / t) : 0;
    const ox = (nx * pen - tx * f) / w, oy = (ny * pen - ty * f) / w, oz = (nz * pen - tz * f) / w;
    if (pos[a + 3] > 0) { vel[a] += ox; vel[a + 1] += oy; vel[a + 2] += oz; vel[a + 3]++; }
    if (pos[b + 3] > 0) { vel[b] -= ox; vel[b + 1] -= oy; vel[b + 2] -= oz; vel[b + 3]++; }
  }
  function step(P) {
    const { dt } = P;
    for (let i = 0; i < n * 4; i += 4) {
      prev[i] = pos[i]; prev[i + 1] = pos[i + 1]; prev[i + 2] = pos[i + 2];
      if (P.holding && hold[i + 3] > 0) {
        pos[i] = P.x + hold[i] * P.pinch; pos[i + 1] = Math.max(c, P.y + hold[i + 1] * P.pinch); pos[i + 2] = P.z + hold[i + 2] * P.pinch; pos[i + 3] = 0;
        continue;
      }
      let vx = vel[i], vy = vel[i + 1] - GRAVITY * dt, vz = vel[i + 2], s = Math.hypot(vx, vy, vz);
      const slow = Math.max(0, 1 - (P.drag + P.air * s + (vel[i + 3] > 0 ? P.settle : 0)) * dt);   // air: the faster, the harder it holds
      vx *= slow; vy *= slow; vz *= slow; s *= slow;
      if (s > P.top) { const f = P.top / s; vx *= f; vy *= f; vz *= f; }
      pos[i] += vx * dt; pos[i + 1] += vy * dt; pos[i + 2] += vz * dt; pos[i + 3] = 1;
    }
    for (let pass = 0; pass < 2; pass++) for (const r of ranges) {
      if (r.kind && pass) continue;
      const k = r.kind ? P.bend : P.stretch;
      for (let l = r.start, e = r.start + r.count; l < e; l++) {
        const a = linkA[l] * 4, b = linkB[l] * 4, w = pos[a + 3] + pos[b + 3];
        if (w === 0) continue;
        const dx = pos[b] - pos[a], dy = pos[b + 1] - pos[a + 1], dz = pos[b + 2] - pos[a + 2];
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d < 1e-7) continue;
        let pull = (d - set[l]) * k, rx = 0, ry = 0, rz = 0;
        if (r.kind) {
          const give = P.crease * linkLen[l];
          if (d < set[l] - give) set[l] = Math.max(d + give, linkLen[l] * GIVE); else if (d > set[l] + give) set[l] = Math.min(d - give, linkLen[l]);
          // rubbing between threads: neighbours drag each other along, which stops ripples
          const m = P.damp / w;
          rx = (pos[b] - prev[b] - pos[a] + prev[a]) * m; ry = (pos[b + 1] - prev[b + 1] - pos[a + 1] + prev[a + 1]) * m; rz = (pos[b + 2] - prev[b + 2] - pos[a + 2] + prev[a + 2]) * m;
        }
        const f = pull / (d * w), wa = pos[a + 3], wb = pos[b + 3];
        pos[a] += (dx * f + rx) * wa; pos[a + 1] += (dy * f + ry) * wa; pos[a + 2] += (dz * f + rz) * wa;
        pos[b] -= (dx * f + rx) * wb; pos[b + 1] -= (dy * f + ry) * wb; pos[b + 2] -= (dz * f + rz) * wb;
      }
    }
    // sort the points into cells one cloth-thickness wide
    start.fill(0);
    for (let i = 0; i < n; i++) {
      const x = cell[i * 3] = Math.floor(pos[i * 4] / thick), y = cell[i * 3 + 1] = Math.floor(pos[i * 4 + 1] / thick), z = cell[i * 3 + 2] = Math.floor(pos[i * 4 + 2] / thick);
      start[slot[i] = hash(x, y, z)]++;
    }
    for (let i = 0, s = 0; i <= size; i++) { s += start[i]; start[i] = s; }
    for (let i = 0; i < n; i++) items[--start[slot[i]]] = i;
    // cloth against cloth: read everyone's position, add up each point's pushes in `vel`, apply below
    vel.fill(0);
    for (let i = 0; i < n; i++) {
      const cx = cell[i * 3], cy = cell[i * 3 + 1], cz = cell[i * 3 + 2];
      for (let q = start[slot[i]], e = start[slot[i] + 1]; q < e; q++) if (items[q] > i) touch(P, i, items[q], cx, cy, cz);
      for (let o = 0; o < 39; o += 3) {
        const x = cx + HALF[o], y = cy + HALF[o + 1], z = cz + HALF[o + 2], s = hash(x, y, z);
        for (let q = start[s], e = start[s + 1]; q < e; q++) touch(P, i, items[q], x, y, z);
      }
    }
    for (let a = 0; a < n * 4; a += 4) if (vel[a + 3] > 1) { const f = Math.min(1, 1.5 / vel[a + 3]); vel[a] *= f; vel[a + 1] *= f; vel[a + 2] *= f; }
    // table and floor, then the new speed
    for (let a = 0; a < n * 4; a += 4) {
      if (pos[a + 3] > 0) {
        let x = pos[a] + vel[a], y = pos[a + 1] + vel[a + 1], z = pos[a + 2] + vel[a + 2];
        if (P.holding) {
          const hx = x - P.x, hy = y - P.y, hz = z - P.z, l = Math.hypot(hx, hy, hz), far = hold[a];
          if (l > far) { const f = far / l; x = P.x + hx * f; y = P.y + hy * f; z = P.z + hz * f; }
        }
        let nx = 0, ny = 0, nz = 0, pen = 0;
        const top = c - y, sx = TABLE.x + c - Math.abs(x), sz = TABLE.z + c - Math.abs(z);
        if (top > 0 && sx > 0 && sz > 0) {
          if (top <= sx && top <= sz) { ny = 1; pen = top; }
          else if (sx < sz) { nx = Math.sign(x); pen = sx; }
          else { nz = Math.sign(z); pen = sz; }
        } else if (y < TABLE.floor + c) { ny = 1; pen = TABLE.floor + c - y; }
        if (pen > 0) {
          vel[a + 3] = 1;
          x += nx * pen; y += ny * pen; z += nz * pen;
          const rx = x - prev[a], ry = y - prev[a + 1], rz = z - prev[a + 2], rn = rx * nx + ry * ny + rz * nz;
          const tx = rx - nx * rn, ty = ry - ny * rn, tz = rz - nz * rn, t = Math.hypot(tx, ty, tz);
          const f = t > 1e-9 ? Math.min(1, (P.grip * pen) / t) : 0;
          x -= tx * f; y -= ty * f; z -= tz * f;
        }
        if (vel[a + 3] > 0) {
          // at rest against something, cloth stays put. Falling cloth is not at rest.
          const mx = x - prev[a], my = y - prev[a + 1], mz = z - prev[a + 2], m = Math.hypot(mx, my, mz) / (STICK * dt);
          if (m < 1 && my > -0.6 * GRAVITY * dt * dt) { const k = 0.85 * (1 - m); x -= mx * k; y -= my * k; z -= mz * k; }
        }
        pos[a] = x; pos[a + 1] = y; pos[a + 2] = z;
      }
      vel[a] = (pos[a] - prev[a]) / dt; vel[a + 1] = (pos[a + 1] - prev[a + 1]) / dt; vel[a + 2] = (pos[a + 2] - prev[a + 2]) / dt;   // vel[a + 3] still says whether it touches anything
    }
  }
  return {
    name: "CPU",
    ready: () => true,
    place(p) { pos.set(p); prev.set(p); vel.fill(0); set.set(linkLen); },
    setHold(h) { hold.set(h); },
    run(steps, out) { for (const P of steps) step(P); out(pos); },
  };
}

/** Cuts a shirt from points `h` apart */
export async function sew(h) {
  const { default: Delaunator } = await import("https://cdn.jsdelivr.net/npm/delaunator@5.0.1/+esm");
  return makeShirt(h, Delaunator);
}
if (typeof document === "undefined") {
  onmessage = async (e) => {
    const s = await sew(e.data);
    postMessage(s, [s.rest, s.linkA, s.linkB, s.linkLen, s.draw.sim, s.draw.uv, s.draw.index, s.draw.ring.at, s.draw.ring.to].map((a) => a.buffer));
  };
}
