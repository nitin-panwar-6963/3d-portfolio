import * as THREE from "three";

export type TreeData = {
  bark: THREE.BufferGeometry;
  leafMatrices: THREE.Matrix4[];
  leafBase: number; // the first leafBase leaves are always shown, the rest only in the light theme
  leafColors: THREE.Color[];
  anchors: THREE.Vector3[]; // where the fruits hang (tree space)
  stemTops: THREE.Vector3[]; // where each stem is attached to a branch
  bounds: THREE.Box3;
};

export const groundAt = (r: number) => -3.0 - 0.045 * r * r;

function mulberry(seed: number) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Procedural gnarled tree: tapered branches in one geometry, leaf instances and fruit anchors. */
export function buildTree(seed = 11, fruitCount = 24): TreeData {
  const rand = mulberry(seed);
  const R = (a: number, b: number) => a + (b - a) * rand();
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], col: number[] = [], idx: number[] = [];
  const moss = new THREE.Color(0x4f7a2c);
  const tips: { p: THREE.Vector3; d: THREE.Vector3 }[] = [];
  const spots: THREE.Vector3[] = [];
  const spots2: THREE.Vector3[] = [];

  const addTube = (pts: THREE.Vector3[], r0: number, r1: number, seg: number, flute = 0) => {
    const curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.5);
    const len = curve.getLength();
    const N = Math.max(5, Math.ceil(len * 7));
    const tang: THREE.Vector3[] = [], nrm: THREE.Vector3[] = [], bin: THREE.Vector3[] = [];
    for (let i = 0; i <= N; i++) tang.push(curve.getTangentAt(i / N).normalize());
    const first = new THREE.Vector3(0, 0, 1).cross(tang[0]);
    if (first.lengthSq() < 1e-4) first.set(1, 0, 0).cross(tang[0]);
    nrm.push(first.normalize());
    for (let i = 1; i <= N; i++) {
      const nx = nrm[i - 1].clone();
      const ax = new THREE.Vector3().crossVectors(tang[i - 1], tang[i]);
      if (ax.lengthSq() > 1e-10) nx.applyAxisAngle(ax.normalize(), Math.acos(THREE.MathUtils.clamp(tang[i - 1].dot(tang[i]), -1, 1)));
      nx.addScaledVector(tang[i], -nx.dot(tang[i])).normalize();
      nrm.push(nx);
    }
    for (let i = 0; i <= N; i++) bin.push(new THREE.Vector3().crossVectors(tang[i], nrm[i]).normalize());
    const base = pos.length / 3;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const p = curve.getPointAt(t);
      const r = r1 + (r0 - r1) * Math.pow(1 - t, 0.85);
      const n = nrm[i], b = bin[i];
      const mossy = THREE.MathUtils.clamp((-2.3 - p.y) / 0.9, 0, 0.65);
      for (let j = 0; j <= seg; j++) {
        const a = (j / seg) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        const dx = n.x * c + b.x * s, dy = n.y * c + b.y * s, dz = n.z * c + b.z * s;
        const k = 1 + 0.07 * Math.sin(a * 3 + t * 17 + r0 * 9) + 0.05 * Math.sin(t * 41 + a * 5) + flute * Math.sin(a * 5 + t * 4) + flute * 0.5 * Math.sin(a * 9 - t * 6);
        pos.push(p.x + dx * r * k, p.y + dy * r * k, p.z + dz * r * k);
        nor.push(dx, dy, dz);
        uv.push((j / seg) * Math.max(1, Math.round(r0 * 8)), t * len * 0.9);
        col.push(1 - mossy * (1 - moss.r), 1 - mossy * (1 - moss.g), 1 - mossy * (1 - moss.b));
      }
    }
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < seg; j++) {
        const a = base + i * (seg + 1) + j, b2 = a + seg + 1;
        idx.push(a, a + 1, b2, b2, a + 1, b2 + 1);
      }
    }
  };

  const axis = new THREE.Vector3();
  const grow = (origin: THREE.Vector3, dir: THREE.Vector3, len: number, rad: number, depth: number) => {
    const d = dir.clone().normalize(), p = origin.clone();
    const pts = [origin.clone()];
    const marks: { p: THREE.Vector3; d: THREE.Vector3; t: number }[] = [];
    const steps = 4;
    for (let i = 1; i <= steps; i++) {
      d.x += R(-0.35, 0.35); d.y += R(-0.2, 0.28) + 0.06; d.z += R(-0.35, 0.35); d.normalize();
      p.addScaledVector(d, len / steps);
      pts.push(p.clone());
      marks.push({ p: p.clone(), d: d.clone(), t: i / steps });
    }
    const r1 = Math.max(0.012, rad * 0.45);
    addTube(pts, rad, r1, depth >= 2 ? 10 : 6, depth >= 3 ? 0.08 : 0);
    if (depth === 1) spots.push(marks[2].p.clone());
    if (depth === 2) spots2.push(marks[2].p.clone());
    if (depth === 0) { tips.push({ p: p.clone(), d: d.clone() }); return; }
    const kids = depth >= 2 ? 3 : 2;
    for (let k = 0; k < kids; k++) {
      const m = marks[Math.min(marks.length - 2, Math.floor(rand() * (marks.length - 1)))];
      const v = new THREE.Vector3(R(-1, 1), R(-0.3, 1), R(-1, 1));
      axis.crossVectors(m.d, v);
      if (axis.lengthSq() < 1e-6) axis.set(0, 0, 1);
      axis.normalize();
      const cd = m.d.clone().applyAxisAngle(axis, R(0.5, 1.0));
      cd.y += 0.12;
      const radAt = r1 + (rad - r1) * Math.pow(1 - m.t, 0.85);
      grow(m.p, cd, len * R(0.55, 0.72), radAt * 0.62, depth - 1);
    }
    grow(p, d, len * 0.7, r1, depth - 1); // continuation of the branch
  };

  // trunk: twisting, tapering
  const trunkPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 11; i++) {
    const s = i / 11;
    trunkPts.push(new THREE.Vector3(0.45 * Math.sin(s * 5 + 0.4) * Math.sqrt(s), -3.0 + 4.3 * s, 0.4 * Math.cos(s * 4.2 + 1.0) * Math.sqrt(s)));
  }
  addTube(trunkPts, 1.0, 0.36, 20, 0.1);
  const trunk = new THREE.CatmullRomCurve3(trunkPts);

  // main limbs
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 + R(-0.3, 0.3);
    grow(trunk.getPointAt(R(0.66, 0.98)), new THREE.Vector3(Math.cos(a) * 0.8, 0.5 + R(0, 0.25), Math.sin(a) * 0.8), R(2.2, 2.7), 0.32, 3);
  }
  // two low side limbs and a crown
  grow(trunk.getPointAt(0.38), new THREE.Vector3(-0.9, 0.28, 0.35), 2.1, 0.22, 2);
  grow(trunk.getPointAt(0.5), new THREE.Vector3(0.85, 0.3, -0.5), 2.0, 0.2, 2);
  grow(trunk.getPointAt(1), new THREE.Vector3(0.05, 1, 0.05), 1.7, 0.2, 2);

  // roots spreading over the ground
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI * 2 + R(-0.2, 0.2), c = Math.cos(a), s = Math.sin(a), L = R(1.8, 2.7);
    addTube([
      new THREE.Vector3(c * 0.3, -2.3, s * 0.3), new THREE.Vector3(c * 0.9, -2.85, s * 0.9),
      new THREE.Vector3(c * (L * 0.65), -3.1, s * (L * 0.65)), new THREE.Vector3(c * L, -3.3, s * L),
    ], 0.44, 0.05, 8, 0.05);
  }

  const bark = new THREE.BufferGeometry();
  bark.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  bark.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  bark.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  bark.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  bark.setIndex(idx);

  // leaves around every branch tip
  const leafMatrices: THREE.Matrix4[] = [], leafColors: THREE.Color[] = [];
  const q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), lp = new THREE.Vector3();
  const addLeaves = (c: THREE.Vector3, count: number, spread: number) => {
    for (let i = 0; i < count; i++) {
      lp.set(R(-1, 1), R(-0.7, 0.9), R(-1, 1));
      if (lp.lengthSq() > 1) lp.normalize();
      lp.set(lp.x * spread, lp.y * spread * 0.8, lp.z * spread).add(c);
      e.set(R(0, 6.28), R(0, 6.28), R(0, 6.28)); q.setFromEuler(e);
      const s2 = R(0.7, 1.35); sc.set(s2, s2, s2);
      leafMatrices.push(new THREE.Matrix4().compose(lp.clone(), q.clone(), sc.clone()));
      const dist = Math.min(Math.hypot(lp.x, lp.z) / 3.5, 1), up = THREE.MathUtils.clamp((lp.y + 1) / 6, 0, 1);
      const magic = rand() < 0.08, dry = !magic && rand() < 0.06;
      const ao = 0.55 + 0.45 * Math.min(1, lp.distanceTo(c) / spread);          // darker deep inside a clump
      const core = 0.55 + 0.45 * Math.min(1, Math.hypot(lp.x, lp.y - 2.5, lp.z) / 4); // darker deep inside the canopy
      leafColors.push(new THREE.Color().setHSL(magic ? R(0.42, 0.5) : dry ? R(0.14, 0.19) : R(0.23, 0.33), R(0.42, 0.65), (0.17 + 0.13 * dist + 0.12 * up + R(-0.02, 0.05)) * ao * core * 1.25));
    }
  };
  tips.forEach((t) => addLeaves(t.p, 44, 0.78));
  spots.forEach((c) => addLeaves(c, 22, 0.6));
  spots2.forEach((c) => addLeaves(c, 12, 0.5));
  const baseLeafCount = leafMatrices.length;
  // extra foliage: a fuller, greener canopy in daylight
  tips.forEach((t) => addLeaves(t.p, 20, 0.95));
  spots.forEach((c) => addLeaves(c, 14, 0.75));
  spots2.forEach((c) => addLeaves(c, 9, 0.62));

  // fruit anchors: peripheral lower tips (farthest-point sampling); fruits hang below and outside the foliage
  let cand = tips.filter((t) => Math.hypot(t.p.x, t.p.z) > 1.3 && t.p.y > -0.3 && t.p.y < 3.6);
  if (cand.length < fruitCount) cand = tips.filter((t) => t.p.y > -0.3);
  if (cand.length < fruitCount) cand = tips.slice();
  const chosen = [cand[0]];
  while (chosen.length < Math.min(fruitCount, cand.length)) {
    let best = cand[0], bd = -1;
    cand.forEach((c) => {
      if (chosen.includes(c)) return;
      let d = Infinity;
      chosen.forEach((h) => { d = Math.min(d, h.p.distanceTo(c.p)); });
      if (d > bd) { bd = d; best = c; }
    });
    chosen.push(best);
  }
  const outDir = (c: { p: THREE.Vector3 }) => new THREE.Vector3(c.p.x, 0, c.p.z).normalize();
  const anchors = chosen.map((c) => c.p.clone().addScaledVector(outDir(c), 0.5).add(new THREE.Vector3(0, -1.0, 0)));
  const stemTops = chosen.map((c) => c.p.clone().addScaledVector(outDir(c), 0.1));
  while (anchors.length < fruitCount) { anchors.push(anchors[anchors.length % chosen.length].clone()); stemTops.push(stemTops[stemTops.length % chosen.length].clone()); }

  // remove the leaves that would hide a fruit
  const keepM: THREE.Matrix4[] = [], keepC: THREE.Color[] = [], lp2 = new THREE.Vector3();
  let keptBase = 0;
  leafMatrices.forEach((m, k) => {
    lp2.setFromMatrixPosition(m);
    if (anchors.every((a) => a.distanceTo(lp2) > 0.95)) { keepM.push(m); keepC.push(leafColors[k]); if (k < baseLeafCount) keptBase++; }
  });

  const bounds = new THREE.Box3().setFromBufferAttribute(bark.getAttribute("position") as THREE.BufferAttribute);
  tips.forEach((t) => bounds.expandByPoint(t.p));
  return { bark, leafMatrices: keepM, leafBase: keptBase, leafColors: keepC, anchors, stemTops, bounds };
}
