// WatchGeo: geometry for a mechanical watch movement (How Tech's long video L-20261229-21, additive): flat toothed
// wheels (gear, club-tooth escape wheel, ratchet) with lightening holes, spiral springs (mainspring, hairspring) and
// a heart-shaped reset cam. Cached by their arguments so a render never rebuilds one per frame.
import * as THREE from "three";

// ------------------------------------------------------------------ shapes (cached)
const shapes = new Map<string, THREE.BufferGeometry>();
function cached(key: string, make: () => THREE.BufferGeometry) {
  let g = shapes.get(key);
  if (!g) { g = make(); shapes.set(key, g); }
  return g;
}

/** A flat wheel: `n` teeth on radius r, `holes` lightening holes (crossings), a centre hole; extruded `depth`.
 * kind "club": the escape wheel's slanted club teeth. */
export function wheelGeometry(n: number, r: number, depth: number, holes = 4, kind: "gear" | "club" | "ratchet" = "gear") {
  return cached(`w${n}|${r}|${depth}|${holes}|${kind}`, () => {
    const s = new THREE.Shape();
    const th = kind === "gear" ? Math.min(0.12, r * 0.12) : kind === "ratchet" ? r * 0.09 : r * 0.28;
    const steps = n * 4;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, a = t * Math.PI * 2, ph = (t * n) % 1;
      let rr = r - th;
      if (kind === "gear") rr = ph < 0.15 || ph > 0.85 ? r - th : ph < 0.25 || ph > 0.75 ? r - th * 0.35 : r;
      else if (kind === "ratchet") rr = r - th + th * ph;
      else rr = ph < 0.55 ? r - th : ph < 0.8 ? r - th + th * ((ph - 0.55) / 0.25) : r;
      const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
      if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
    }
    const hub = new THREE.Path(); hub.absarc(0, 0, r * 0.08, 0, Math.PI * 2, true); s.holes.push(hub);
    if (holes > 0) {
      const ri = r * 0.22, ro = r - th - r * 0.14;
      for (let h = 0; h < holes; h++) {
        const a0 = (h / holes) * Math.PI * 2 + 0.22, a1 = ((h + 1) / holes) * Math.PI * 2 - 0.22;
        const p = new THREE.Path();
        p.moveTo(Math.cos(a0) * ri, Math.sin(a0) * ri);
        p.absarc(0, 0, ro, a0 + 0.06, a1 - 0.06, false);
        p.lineTo(Math.cos(a1) * ri, Math.sin(a1) * ri);
        p.absarc(0, 0, ri, a1, a0, true);
        s.holes.push(p);
      }
    }
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: depth * 0.15, bevelSize: Math.min(0.012, r * 0.01), bevelSegments: 1, curveSegments: 24 });
    g.translate(0, 0, -depth / 2);
    return g;
  });
}

/** A spiral tube (mainspring or hairspring): `turns` turns from r0 to r1, its turns crowded inward (k → 0) or
 * outward (k → 1) by `bias`. */
export function spiralGeometry(key: string, turns: number, r0: number, r1: number, tube: number, bias: number, width = 0) {
  const b = Math.round(bias * 30) / 30;
  return cached(`sp${key}|${turns}|${r0}|${r1}|${tube}|${b}|${width}`, () => {
    const pts: THREE.Vector3[] = [];
    const n = Math.round(turns * 48);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      // bias 0: the turns sit tight on the inside (wound); bias 1: pressed out against the wall (let down)
      const u = b < 0.5 ? Math.pow(t, 1 + (0.5 - b) * 4) : 1 - Math.pow(1 - t, 1 + (b - 0.5) * 4);
      const rr = r0 + (r1 - r0) * u;
      const a = t * turns * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * rr, Math.sin(a) * rr, 0));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    if (width > 0) {
      // a flat ribbon: a thin tall box swept along the curve, drawn as a tube squashed in z
      const g = new THREE.TubeGeometry(curve, n * 2, tube, 6, false);
      g.scale(1, 1, width / tube);
      return g;
    }
    return new THREE.TubeGeometry(curve, n * 2, tube, 6, false);
  });
}

/** The heart-shaped reset cam of the chronograph. */
export function heartGeometry(r: number, depth: number) {
  return cached(`heart${r}|${depth}`, () => {
    const s = new THREE.Shape();
    const n = 64;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      // a cardioid-like cam: the low point at the bottom, where the hammer lands
      const rr = r * (0.55 + 0.45 * Math.abs(Math.sin(a / 2)));
      const x = Math.sin(a) * rr, y = -Math.cos(a) * rr;
      if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
    }
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 32 });
    g.translate(0, 0, -depth / 2);
    return g;
  });
}

