/** Procedural point-cloud samplers used by the three.js scenes. */

function hash(n: number) {
  const s = Math.sin(n) * 43758.5453123;
  return s - Math.floor(s);
}

/** Signed test: is p inside our stylised pair of lungs (+ trachea/bronchi)? */
function insideLungs(x: number, y: number, z: number) {
  // Trachea
  if (Math.abs(x) < 0.075 && y > 0.72 && y < 1.5 && Math.abs(z) < 0.075) return true;
  // Bronchi: two tubes angling down/out from the carina
  for (const s of [-1, 1]) {
    const t = (0.72 - y) / 0.55; // 0 at carina, 1 lower
    if (t > 0 && t < 1) {
      const cx = s * t * 0.42;
      if ((x - cx) ** 2 + z * z < 0.055 ** 2 * (1 - t * 0.4)) return true;
    }
  }
  const ax = Math.abs(x);
  if (ax < 0.14) return false; // mediastinal gap
  // Lobe body: tapered, flattened ellipsoid pushed off-centre
  const yTop = Math.max(0, y);
  const taper = 1 - 0.42 * Math.pow(Math.min(1, yTop / 0.95), 1.6);
  const rx = 0.44 * taper, ry = 0.98, rz = 0.36 * taper;
  const cx = 0.52;
  const e = ((ax - cx) / rx) ** 2 + ((y + 0.05) / ry) ** 2 + (z / rz) ** 2;
  if (e > 1) return false;
  // Cardiac notch: the heart's seat in the left lung (x < 0). Centred just outside the
  // medial border so it opens toward the middle as an indentation, rather than closing
  // into a hole inside the lobe.
  if (x < 0) {
    const d = ((x + 0.01) / 0.40) ** 2 + ((y + 0.34) / 0.52) ** 2 + (z / 1.6) ** 2;
    if (d < 1) return false;
  }
  return true;
}

/** Rejection-sample `count` points filling the lung volume. Returns xyz triples. */
export function sampleLungs(count: number, seed = 1): Float32Array {
  const out = new Float32Array(count * 3);
  let i = 0, n = seed * 977;
  let guard = 0;
  while (i < count && guard < count * 400) {
    guard++;
    const x = (hash(n++) - 0.5) * 2.2;
    const y = (hash(n++) - 0.5) * 3.1;
    const z = (hash(n++) - 0.5) * 1.0;
    if (!insideLungs(x, y, z)) continue;
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
    i++;
  }
  // Pad any shortfall by echoing earlier samples.
  for (; i < count; i++) {
    const j = i % Math.max(1, i);
    out[i * 3] = out[j * 3]; out[i * 3 + 1] = out[j * 3 + 1]; out[i * 3 + 2] = out[j * 3 + 2];
  }
  return out;
}

/** A rising, twisting smoke plume. */
export function sampleSmoke(count: number, seed = 7): Float32Array {
  const out = new Float32Array(count * 3);
  let n = seed * 331;
  for (let i = 0; i < count; i++) {
    const t = Math.pow(hash(n++), 0.72);          // height 0..1, denser low
    const y = -1.7 + t * 3.6;
    const spread = 0.06 + Math.pow(t, 1.5) * 1.15;
    const a = hash(n++) * Math.PI * 2 + t * 5.2;  // twist
    const r = spread * Math.sqrt(hash(n++));
    out[i * 3] = Math.cos(a) * r + Math.sin(t * 3.1) * 0.22;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = Math.sin(a) * r * 0.7;
  }
  return out;
}

/** Points on a sphere shell (used for the breath orb halo + scatter states). */
export function sampleSphere(count: number, radius = 1, seed = 3): Float32Array {
  const out = new Float32Array(count * 3);
  let n = seed * 131;
  for (let i = 0; i < count; i++) {
    const u = hash(n++) * 2 - 1;
    const a = hash(n++) * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const r = radius * (0.92 + hash(n++) * 0.08);
    out[i * 3] = Math.cos(a) * s * r;
    out[i * 3 + 1] = u * r;
    out[i * 3 + 2] = Math.sin(a) * s * r;
  }
  return out;
}

/** Deterministic per-particle randoms. */
export function seeds(count: number, seed = 11): Float32Array {
  const out = new Float32Array(count);
  let n = seed * 653;
  for (let i = 0; i < count; i++) out[i] = hash(n++);
  return out;
}
