// One roof sector of the Narendra Modi Stadium (Motera, Ahmedabad), first made for v-20261224-71: the close-up machine
// of "why the roof hangs 30 m over the seats with no pillar". The roof is a spoked wheel (a bicycle wheel lying flat):
// a steel compression ring round the outside on its own V-shaped pipe columns, radial cables (an upper and a lower one
// per spoke, held apart by spreader struts) running about 30 m inward to an inner tension ring of bundled cables that
// hangs over the front of the upper tier, and translucent PTFE fibreglass membrane between the spokes. The roof is
// structurally separate from the concrete stand. From Walter P Moore's roof page (PTFE membrane, 30 m cantilever, steel
// pipe ring and columns, roof separate from the grandstand), Construction World's build story and Commons photographs.
//
// Built in metres inside `<SectorScale>` (one kit unit = 4 m; `SECTOR_S`, `sector(p)` turns metres into units). Local
// frame of the middle spoke: x radial, +x toward the pitch; y up from the ground; z along the perimeter. The stadium
// centre is at x = SEC.R, so neighbouring spokes (`neighbours` on each side) turn about it and both rings really curve.
// Pure function of its props; no figure is typed here; no randomness, no clocks.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { concreteMap, galvanised, paintedIron } from "./materials";
import { bevelBoxGeometry } from "../Bevel";

const PI = Math.PI;

/** the sector's numbers (metres) */
export const SEC = {
  /** stadium centre's distance from the outer ring's axis, and the spoke spacing at the outer ring */
  R: 110, spacing: 8,
  /** outer ring box truss: half-width (radial) and its bottom and top chord heights */
  ringHalf: 1.2, ringBot: 34, ringTop: 40,
  /** the inner tension ring: radial position and height when the cables are taut */
  inner: 32, innerY: 36.8,
  /** the cables' lens: the upper cable's rise and the lower cable's drop at mid-span (held apart by struts) */
  lensUp: 0.5, lensDown: 1.4,
  /** slack: how far the inner ring drops and the cables sag at tension 0 */
  drop: 9, slackSag: 3,
  /** V columns: base pin height, and how far outside the ring the base stands (the Vs lean in to the ring) */
  base: 2.6, baseX: -4,
  /** upper tier: top row (x, y), going and rise of a row, rows */
  standX: 3.5, standY: 26, going: 0.8, rise: 0.5, rows: 40,
};
export const SECTOR_S = 0.25;
export const sector = (p: V3): V3 => [p[0] * SECTOR_S, p[1] * SECTOR_S, p[2] * SECTOR_S];
export const SectorScale: React.FC<{ children: React.ReactNode; at?: V3 }> = ({ children, at = [0, 0, 0] }) => <group position={at} scale={SECTOR_S}>{children}</group>;

const DTH = SEC.spacing / SEC.R;
/** a point given in the frame of a spoke turned by `phi` about the stadium centre, in the middle spoke's frame */
export function onRing(phi: number, p: V3): V3 {
  const dx = p[0] - SEC.R, c = Math.cos(phi), s = Math.sin(phi);
  return [SEC.R + dx * c + p[2] * s, p[1], -dx * s + p[2] * c];
}
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
/** the inner ring's height at a tension (0 slack, 1 taut) */
export const innerY = (tension: number) => SEC.innerY - SEC.drop * (1 - clamp01(tension));
const XO = SEC.ringHalf;
/** the cables pin into gusset plates that stand 1.6 m in front of the ring's inner chords */
const XC = XO + 1.6;
/** a spoke's upper and lower cable at t (0 at the outer ring, 1 at the inner ring), in its own frame */
export function upperCable(t: number, tension: number): V3 {
  const yi = innerY(tension) + 0.35, sl = 1 - clamp01(tension);
  return [XC + (SEC.inner - XC) * t, SEC.ringTop + (yi - SEC.ringTop) * t + (SEC.lensUp - SEC.slackSag * sl) * Math.sin(PI * t), 0];
}
export function lowerCable(t: number, tension: number): V3 {
  const yi = innerY(tension) - 0.35, sl = 1 - clamp01(tension);
  return [XC + (SEC.inner - XC) * t, SEC.ringBot + (yi - SEC.ringBot) * t - (SEC.lensDown + SEC.slackSag * sl) * Math.sin(PI * t), 0];
}
/** the inner ring's node on the middle spoke (metres), for a director's arrow or label */
export const innerNode = (tension = 1): V3 => [SEC.inner + 0.6, innerY(tension), 0];

// ---- textures and materials --------------------------------------------------------------------------------------

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat: [number, number] = [1, 1], srgb = true) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
/** PTFE fibreglass: off-white cloth with welded seams, a faint weave and soft dust bands */
const membraneTex = () => canvasTex(512, 512, (g) => {
  g.fillStyle = "#f3efe4"; g.fillRect(0, 0, 512, 512);
  g.globalAlpha = 0.05; g.fillStyle = "#8b7f66";
  for (let i = 0; i < 512; i += 4) { g.fillRect(i, 0, 1, 512); g.fillRect(0, i, 512, 1); }
  g.globalAlpha = 1;
  g.fillStyle = "rgba(150,140,118,0.5)";
  for (const x of [0, 128, 256, 384]) { g.fillRect(x, 0, 5, 512); g.fillRect(x + 9, 0, 2, 512); }
  for (let i = 0; i < 12; i++) {
    const y = (i * 97) % 512, gr = g.createLinearGradient(0, y, 0, y + 60);
    gr.addColorStop(0, "rgba(120,105,80,0)"); gr.addColorStop(0.5, "rgba(120,105,80,0.10)"); gr.addColorStop(1, "rgba(120,105,80,0)");
    g.fillStyle = gr; g.fillRect(0, y, 512, 60);
  }
});
/** a steel bar grating (alpha) */
const gratingTex = () => canvasTex(256, 256, (g) => {
  g.clearRect(0, 0, 256, 256); g.fillStyle = "#ffffff";
  for (let i = 0; i < 256; i += 16) { g.fillRect(i, 0, 4, 256); g.fillRect(0, i, 256, 3); }
}, [1, 1], false);
/** precast stand units: grey concrete with dark unit joints and water stains */
const treadTex = () => canvasTex(512, 256, (g) => {
  g.fillStyle = "#b8b3a9"; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 60; i++) {
    const x = (i * 83) % 512, y = (i * 47) % 256, r = 20 + (i % 7) * 9;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, i % 2 ? "rgba(255,255,255,0.10)" : "rgba(50,45,40,0.12)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  g.fillStyle = "rgba(40,38,34,0.5)"; g.fillRect(0, 0, 3, 256); g.fillRect(509, 0, 3, 256);
  for (let i = 0; i < 18; i++) { const x = (i * 131) % 512; const gr = g.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, "rgba(70,62,50,0.3)"); gr.addColorStop(1, "rgba(70,62,50,0)"); g.fillStyle = gr; g.fillRect(x, 0, 4 + (i % 3) * 3, 200); }
});
/** locked-coil cable: dark galvanised strands spiralling (u along the cable) */
const cableTex = () => canvasTex(256, 64, (g) => {
  g.fillStyle = "#8d9499"; g.fillRect(0, 0, 256, 64);
  g.strokeStyle = "rgba(40,45,50,0.55)"; g.lineWidth = 3;
  for (let i = -64; i < 256 + 64; i += 12) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 32, 64); g.stroke(); }
  g.strokeStyle = "rgba(230,235,238,0.35)"; g.lineWidth = 1.5;
  for (let i = -64; i < 256 + 64; i += 12) { g.beginPath(); g.moveTo(i + 4, 0); g.lineTo(i + 36, 64); g.stroke(); }
}, [1, 1]);

let _m: ReturnType<typeof mats> | null = null;
function mats() {
  const white = paintedIron("#eeede8", "sec");
  return {
    steel: finish(new THREE.MeshStandardMaterial({ map: white, color: "#ffffff", roughness: 0.42, metalness: 0.25 }), "paint"),
    plate: finish(new THREE.MeshStandardMaterial({ map: white, color: "#d9d9d5", roughness: 0.5, metalness: 0.3 }), "paint"),
    bolt: finish(new THREE.MeshStandardMaterial({ map: galvanised(), color: "#9aa0a4", roughness: 0.35, metalness: 0.9 }), "metal"),
    cable: finish(new THREE.MeshStandardMaterial({ map: cableTex(), color: "#ffffff", roughness: 0.38, metalness: 0.85 }), "metal"),
    /** cast steel sockets and clamp nodes, painted grey */
    cast: finish(new THREE.MeshStandardMaterial({ map: paintedIron("#9ea3a6", "cst"), color: "#ffffff", roughness: 0.5, metalness: 0.55 }), "metal"),
    grout: finish(new THREE.MeshStandardMaterial({ color: "#8f8a80", roughness: 0.95 }), "concrete"),
    concrete: finish(new THREE.MeshStandardMaterial({ map: concreteMap([1, 1], "#b9b4aa"), roughness: 0.9 }), "concrete"),
    concreteDark: finish(new THREE.MeshStandardMaterial({ map: concreteMap([1, 1], "#9d988e"), roughness: 0.95 }), "concrete"),
    soffit: finish(new THREE.MeshStandardMaterial({ map: concreteMap([1, 1], "#a7a297"), roughness: 0.95, side: THREE.DoubleSide }), "concrete"),
    tread: finish(new THREE.MeshStandardMaterial({ map: treadTex(), roughness: 0.9 }), "concrete"),
    membrane: new THREE.MeshStandardMaterial({ map: membraneTex(), color: "#e6e1d4", roughness: 0.6, metalness: 0, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false, emissive: "#fff6e6", emissiveIntensity: 0.06 }),
    alu: finish(new THREE.MeshStandardMaterial({ color: "#c3c7ca", roughness: 0.3, metalness: 0.85 }), "brushed"),
    grating: finish(new THREE.MeshStandardMaterial({ color: "#8c9196", roughness: 0.5, metalness: 0.7, alphaMap: gratingTex(), alphaTest: 0.5, side: THREE.DoubleSide }), "metal"),
    rail: finish(new THREE.MeshStandardMaterial({ color: "#e6b41e", roughness: 0.45, metalness: 0.3 }), "paint"),
    lampBody: finish(new THREE.MeshStandardMaterial({ color: "#3a3d42", roughness: 0.4, metalness: 0.7 }), "metal"),
    lens: new THREE.MeshStandardMaterial({ color: "#fff8e0", emissive: "#fff1c8", emissiveIntensity: 1.4, roughness: 0.1 }),
    lensOff: new THREE.MeshStandardMaterial({ color: "#c9d2d8", roughness: 0.08, metalness: 0.5 }),
    seatBlue: finish(new THREE.MeshStandardMaterial({ color: "#2457b3", roughness: 0.4 }), "plastic"),
    seatOrange: finish(new THREE.MeshStandardMaterial({ color: "#e9771f", roughness: 0.4 }), "plastic"),
    seatFrame: finish(new THREE.MeshStandardMaterial({ color: "#4a4d52", roughness: 0.45, metalness: 0.7 }), "metal"),
  };
}
type SecMats = ReturnType<typeof mats>;
const useMats = () => useMemo(() => (_m ??= mats()), []);

// ---- instancing helpers --------------------------------------------------------------------------------------------

type M4 = THREE.Matrix4;
const Inst: React.FC<{ mats: M4[]; material: THREE.Material; children: React.ReactNode; shadow?: boolean }> = ({ mats: ms, material, children, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    ms.forEach((x, i) => m.setMatrixAt(i, x));
    m.count = ms.length; m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere();
  });
  if (!ms.length) return null;
  return <instancedMesh key={ms.length} ref={ref} args={[undefined, undefined, ms.length]} material={material} castShadow={shadow} receiveShadow frustumCulled={false}>{children}</instancedMesh>;
};
const UP = new THREE.Vector3(0, 1, 0);
const v3 = (p: V3) => new THREE.Vector3(...p);
const qY = (a: number) => new THREE.Quaternion().setFromAxisAngle(UP, a);
const m4 = (p: V3, q = new THREE.Quaternion(), s: V3 = [1, 1, 1]) => new THREE.Matrix4().compose(v3(p), q, v3(s));
/** a unit cylinder (radius 1, height 1 along y) stretched between a and b */
function tubeM(a: V3, b: V3, r: number): M4 {
  const A = v3(a), B = v3(b), d = B.clone().sub(A), len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize());
  return new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), q, new THREE.Vector3(r, len, r));
}
/** a unit box laid along a→b (its x), with height h (as near world up as it can) and width w */
function beamM(a: V3, b: V3, h: number, w: number): M4 {
  const A = v3(a), B = v3(b), d = B.clone().sub(A), len = d.length();
  const dir = d.clone().normalize();
  const side = new THREE.Vector3().crossVectors(dir, UP);
  if (side.lengthSq() < 1e-6) side.set(0, 0, 1);
  side.normalize();
  const up = new THREE.Vector3().crossVectors(side, dir).normalize();
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(dir, up, side.clone().negate()));
  return new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), q, new THREE.Vector3(len, h, w));
}
/** a quaternion turning +y to the direction a→b */
const qAlong = (a: V3, b: V3) => new THREE.Quaternion().setFromUnitVectors(UP, v3(b).sub(v3(a)).normalize());
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const along = (a: V3, b: V3, d: number): V3 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); return lerp3(a, b, d / l); };

const unitCyl = new THREE.CylinderGeometry(1, 1, 1, 18, 1);
const unitCylLow = new THREE.CylinderGeometry(1, 1, 1, 10, 1);
const unitHex = new THREE.CylinderGeometry(1, 1, 1, 6, 1);
const unitBox = new THREE.BoxGeometry(1, 1, 1);
/** an open spelter socket: a tapered cast body (along +y from 0 to 1) that the cable enters at the top */
const socketGeo = (() => {
  const pts = [[0.001, 0], [0.62, 0], [0.62, 0.08], [0.55, 0.12], [0.55, 0.5], [0.42, 0.9], [0.3, 0.97], [0.26, 1], [0.001, 1]].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts, 20);
})();
/** a socket's fork: two eye plates with a hole for the pin (in the x-y plane, 0.06 thick) */
const eyeGeo = (() => {
  const s = new THREE.Shape();
  s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0.5, -0.45); s.absarc(0, -0.45, 0.5, 0, -PI, true); s.lineTo(-0.5, 0);
  const hole = new THREE.Path(); hole.absarc(0, -0.5, 0.18, 0, 2 * PI, true); s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2, curveSegments: 20 });
  g.translate(0, 0, -0.05);
  return g;
})();

/** the parts a director can light up */
export type SectorPart = "cables" | "inner" | "outer" | "columns" | "struts" | "membrane" | "stands";

// ---- the sector -------------------------------------------------------------------------------------------------------

export const RoofSector: React.FC<{
  /** 0..1: at 0 the cables go slack and the inner ring sags toward the seats; at 1 taut and level */
  tension?: number;
  /** spokes shown on each side of the middle one (each with its V column, stand block and the bays between) */
  neighbours?: number;
  /** the membrane's opacity (0 hides it; true = 1) */
  membrane?: number | boolean;
  /** a part lit up in orange (cables and struts on the middle spoke; rings, columns, membrane all along) and how strongly */
  highlight?: SectorPart | null;
  glow?: number;
  /** floodlights lit */
  lights?: boolean;
  /** the concrete upper tier under the roof */
  stands?: boolean;
}> = ({ tension = 1, neighbours = 2, membrane = true, highlight = null, glow = 1, lights = true, stands = true }) => {
  const M = useMats();
  const n = Math.max(0, Math.round(neighbours));
  const ten = clamp01(tension);
  const hot = useMemo(() => {
    const mk = (base: THREE.MeshStandardMaterial) => { const h = base.clone(); h.emissive = new THREE.Color("#ff8a1e"); return h; };
    return { steel: mk(M.steel), plate: mk(M.plate), cable: mk(M.cable), cast: mk(M.cast), tread: mk(M.tread) };
  }, [M]);
  const g = clamp01(glow);
  hot.steel.emissiveIntensity = 0.9 * g; hot.plate.emissiveIntensity = 0.9 * g; hot.cable.emissiveIntensity = 1.3 * g;
  hot.cast.emissiveIntensity = 1.0 * g; hot.tread.emissiveIntensity = 0.45 * g;
  const memOp = typeof membrane === "boolean" ? (membrane ? 1 : 0) : clamp01(membrane);
  const memMat = useMemo(() => M.membrane.clone(), [M]);
  memMat.opacity = 0.55 * memOp;
  if (highlight === "membrane") { memMat.emissive.set("#ff9a3c"); memMat.emissiveIntensity = 0.12 + 0.5 * g; } else { memMat.emissive.set("#fff6e6"); memMat.emissiveIntensity = 0.06; }
  const on = (p: SectorPart) => highlight === p;

  const spokes = Array.from({ length: 2 * n + 1 }, (_, i) => (i - n) * DTH);
  const lo = -(n + 0.5) * DTH, hi = (n + 0.5) * DTH;

  // ---- the outer compression ring: a box truss of four pipe chords on the curve, with a catwalk inside ----
  const outer = useMemo(() => {
    const per = 4; // panels per spoke spacing (2 m)
    const steps = (2 * n + 1) * per;
    const h = SEC.ringHalf;
    const at = (i: number, x: number, y: number): V3 => onRing(lo + ((hi - lo) * i) / steps, [x, y, 0]);
    const C = { bi: (i: number) => at(i, h, SEC.ringBot), bo: (i: number) => at(i, -h, SEC.ringBot), ti: (i: number) => at(i, h, SEC.ringTop), to: (i: number) => at(i, -h, SEC.ringTop) };
    const chords: M4[] = [], webs: M4[] = [], cans: M4[] = [], plates: M4[] = [], bolts: M4[] = [], grating: M4[] = [], rails: M4[] = [], posts: M4[] = [];
    for (let i = 0; i <= steps; i++) {
      for (const k of ["bi", "bo", "ti", "to"] as const) {
        const p = C[k](i);
        if (i < steps) chords.push(tubeM(p, C[k](i + 1), 0.42));
        const a = C[k](Math.max(0, i - 1)), b = C[k](Math.min(steps, i + 1));
        cans.push(tubeM(i > 0 ? along(p, a, 0.55) : p, i < steps ? along(p, b, 0.55) : p, 0.5));
      }
      // verticals on both faces, cross ties top and bottom
      webs.push(tubeM(C.bi(i), C.ti(i), 0.2), tubeM(C.bo(i), C.to(i), 0.2), tubeM(C.bi(i), C.bo(i), 0.18), tubeM(C.ti(i), C.to(i), 0.18));
      if (i < steps) {
        const up = i % 2 === 0;
        // diagonals on the inner and outer faces (Warren), plan bracing top and bottom
        webs.push(tubeM(up ? C.bi(i) : C.ti(i), up ? C.ti(i + 1) : C.bi(i + 1), 0.17));
        webs.push(tubeM(up ? C.bo(i) : C.to(i), up ? C.to(i + 1) : C.bo(i + 1), 0.17));
        webs.push(tubeM(C.ti(i), C.to(i + 1), 0.1), tubeM(C.bo(i), C.bi(i + 1), 0.1));
        // a bolted flange splice on each chord every other panel
        if (i % 2 === 1) for (const k of ["bi", "bo", "ti", "to"] as const) {
          const m = lerp3(C[k](i), C[k](i + 1), 0.5), q = qAlong(C[k](i), C[k](i + 1)), dir = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
          for (const o of [-0.06, 0.06]) plates.push(new THREE.Matrix4().compose(v3(m).addScaledVector(dir, o), q, new THREE.Vector3(0.66, 0.09, 0.66)));
          for (let b = 0; b < 12; b++) { const a = (b / 12) * 2 * PI; bolts.push(new THREE.Matrix4().compose(v3(m).add(new THREE.Vector3(Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55).applyQuaternion(q)), q, new THREE.Vector3(0.04, 0.32, 0.04))); }
        }
        // the catwalk on the bottom ties: grating, toe boards, two rails each side on posts
        const pm = lo + ((hi - lo) * (i + 0.5)) / steps, seg = (SEC.R) * ((hi - lo) / steps) + 0.02;
        grating.push(m4(onRing(pm, [0, SEC.ringBot + 0.25, 0]), qY(pm), [1.2, 0.04, seg]));
        for (const s of [-1, 1]) {
          const a = at(i, s * 0.62, SEC.ringBot + 0.25), b = at(i + 1, s * 0.62, SEC.ringBot + 0.25);
          for (const hh of [0.55, 1.1]) rails.push(tubeM([a[0], a[1] + hh, a[2]], [b[0], b[1] + hh, b[2]], 0.03));
          rails.push(beamM([a[0], a[1] + 0.08, a[2]], [b[0], b[1] + 0.08, b[2]], 0.14, 0.012));
          posts.push(tubeM(a, [a[0], a[1] + 1.1, a[2]], 0.03));
        }
      }
    }
    // end plates where the sector is cut
    for (const i of [0, steps]) for (const k of ["bi", "bo", "ti", "to"] as const) plates.push(m4(C[k](i), qAlong(C[k](i), C[k](i === 0 ? 1 : steps - 1)), [0.45, 0.05, 0.45]));
    // gusset plates on the inner face where each spoke's cables pin in, with bolt rows; crossbeams where the Vs land
    const gussets: M4[] = [], beams: M4[] = [];
    spokes.forEach((phi) => {
      const q = qY(phi);
      for (const y of [SEC.ringTop, SEC.ringBot]) {
        gussets.push(m4(onRing(phi, [h + 1.0, y, 0]), q, [2.2, 1.0, 0.08]));
        for (let b = 0; b < 6; b++) for (const s of [-1, 1]) bolts.push(m4(onRing(phi, [h + 0.3 + (b % 3) * 0.25, y + (b < 3 ? -0.28 : 0.28), s * 0.06]), q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), PI / 2)), [0.05, 0.08, 0.05]));
      }
    });
    for (let i = -n - 1; i <= n; i++) {
      const phi = (i + 0.5) * DTH;
      beams.push(m4(onRing(phi, [0, SEC.ringBot - 0.65, 0]), qY(phi), [3.0, 0.7, 0.9]));
    }
    return { chords, webs, cans, plates, bolts, grating, rails, posts, gussets, beams };
  }, [n, lo, hi]);

  // ---- V columns: two diagonal pipes from a pinned base to the ring's crossbeams, half a spacing either side ----
  const cols = useMemo(() => {
    const pipes: { pos: V3; q: THREE.Quaternion; len: number }[] = [];
    const pads: M4[] = [], plinths: M4[] = [], baseplates: M4[] = [], anchors: M4[] = [], clevis: M4[] = [], pins: M4[] = [], caps: M4[] = [];
    spokes.forEach((phi) => {
      const base = onRing(phi, [SEC.baseX, SEC.base, 0]), q = qY(phi);
      pads.push(m4(onRing(phi, [SEC.baseX, 0.6, 0]), q, [5, 1.2, 6.5]));
      plinths.push(m4(onRing(phi, [SEC.baseX, 1.6, 0]), q, [2.6, 1.2, 3.2]));
      baseplates.push(m4(onRing(phi, [SEC.baseX, 2.25, 0]), q, [1.8, 0.1, 2.2]));
      for (const dx of [-0.7, 0.7]) for (const dz of [-0.9, -0.3, 0.3, 0.9]) anchors.push(m4(onRing(phi, [SEC.baseX + dx, 2.38, dz]), q, [0.08, 0.2, 0.08]));
      // base pin: two lugs and a pin across (radial)
      for (const dz of [-0.35, 0.35]) clevis.push(m4(onRing(phi, [SEC.baseX, 2.6, dz]), q, [1.1, 0.9, 0.12]));
      pins.push(tubeM(onRing(phi, [SEC.baseX - 0.7, SEC.base, 0]), onRing(phi, [SEC.baseX + 0.7, SEC.base, 0]), 0.16));
      for (const s of [-1, 1]) {
        const top = onRing(phi + s * DTH / 2, [0, SEC.ringBot - 1.45, 0]);
        const a = along(base, top, 0.5), b = top;
        pipes.push({ pos: lerp3(a, b, 0.5), q: qAlong(a, b), len: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) });
        // top pin bearing under the crossbeam
        const qq = qY(phi + s * DTH / 2);
        for (const dz of [-0.3, 0.3]) clevis.push(m4(onRing(phi + s * DTH / 2, [0, SEC.ringBot - 1.25, dz + s * -0.05]), qq, [1.0, 0.8, 0.1]));
        pins.push(tubeM(onRing(phi + s * DTH / 2, [-0.6, SEC.ringBot - 1.25, 0]), onRing(phi + s * DTH / 2, [0.6, SEC.ringBot - 1.25, 0]), 0.14));
        caps.push(m4(along(top, base, 0.35), qAlong(base, top), [0.68, 0.18, 0.68]));
        caps.push(m4(along(base, top, 0.75), qAlong(base, top), [0.7, 0.2, 0.7]));
      }
    });
    return { pipes, pads, plinths, baseplates, anchors, clevis, pins, caps };
  }, [n]);

  // ---- the spokes: upper and lower cables (twin strands), spreader struts, clamps, sockets, and the inner ring ----
  const spokesBuilt = useMemo(() => {
    const NSEG = 20;
    const res = spokes.map((phi) => {
      const cab: M4[] = [], clamps: M4[] = [], struts: M4[] = [], sockets: M4[] = [], eyes: M4[] = [], pins: M4[] = [];
      const U = (t: number) => onRing(phi, upperCable(t, ten)), L = (t: number) => onRing(phi, lowerCable(t, ten));
      const tang = onRing(phi, [0, 0, 1]), o0 = onRing(phi, [0, 0, 0]);
      const tz = new THREE.Vector3(tang[0] - o0[0], 0, tang[2] - o0[2]).normalize();
      const off = (p: V3, d: number): V3 => [p[0] + tz.x * d, p[1], p[2] + tz.z * d];
      const t0 = 0.035, t1 = 0.975; // the cables run between the sockets
      for (const C of [U, L]) for (const s of [-0.17, 0.17]) for (let k = 0; k < NSEG; k++) {
        const a = t0 + ((t1 - t0) * k) / NSEG, b = t0 + ((t1 - t0) * (k + 1)) / NSEG;
        cab.push(tubeM(off(C(a), s), off(C(b), s), 0.085));
      }
      // membrane clamps along the upper cable, plain bands along the lower
      for (let k = 1; k < 20; k++) {
        const t = k / 20;
        clamps.push(m4(U(t), qAlong(U(t - 0.01), U(t + 0.01)), [0.32, 0.18, 0.6]));
        if (k % 2 === 0) clamps.push(m4(L(t), qAlong(L(t - 0.01), L(t + 0.01)), [0.26, 0.14, 0.52]));
      }
      // spreader struts between the cables, with cast saddle clamps at each end
      for (const t of [0.22, 0.44, 0.66, 0.85]) {
        const a = L(t), b = U(t);
        struts.push(tubeM(along(a, b, 0.25), along(b, a, 0.25), 0.15));
        clamps.push(m4(a, qY(phi), [0.55, 0.42, 0.75]), m4(b, qY(phi), [0.55, 0.42, 0.75]));
      }
      // sockets and eye forks at both ends of each strand pair, pinned to the gussets and the inner node
      for (const C of [U, L]) for (const [tEnd, tIn] of [[0, t0], [1, t1]] as const) {
        const end = C(tEnd), into = C(tIn);
        for (const s of [-0.17, 0.17]) {
          const a = off(end, s), b = off(into, s);
          const q = qAlong(a, b), d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
          sockets.push(new THREE.Matrix4().compose(v3(along(a, b, d * 0.25)), q, new THREE.Vector3(0.6, d * 0.75, 0.6)));
        }
        const qq = qAlong(into, end).multiply(new THREE.Quaternion().setFromAxisAngle(UP, PI / 2));
        eyes.push(new THREE.Matrix4().compose(v3(along(end, into, 0.1)), qq, new THREE.Vector3(1.3, 1.3, 1.3)));
        pins.push(tubeM(off(along(end, into, 0.75), -0.55), off(along(end, into, 0.75), 0.55), 0.17));
        for (const s of [-0.55, 0.55]) pins.push(tubeM(off(along(end, into, 0.75), s), off(along(end, into, 0.75), s * 1.12), 0.26));
      }
      return { cab, clamps, struts, sockets, eyes, pins };
    });
    // the inner tension ring: four cables in a bundle on the curve, cast clamp nodes at each spoke, bands between
    const bundle: M4[] = [], bands: M4[] = [], nodes: { p: V3; phi: number }[] = [], nodeBolts: M4[] = [];
    const steps = (2 * n + 1) * 8, yi = innerY(ten);
    for (const [dx, dy] of [[-0.2, 0.2], [0.2, 0.2], [-0.2, -0.2], [0.2, -0.2]] as const) for (let i = 0; i < steps; i++) {
      const a = onRing(lo + ((hi - lo) * i) / steps, [SEC.inner + 0.6 + dx, yi + dy, 0]);
      const b = onRing(lo + ((hi - lo) * (i + 1)) / steps, [SEC.inner + 0.6 + dx, yi + dy, 0]);
      bundle.push(tubeM(a, b, 0.15));
    }
    for (let i = 1; i < steps; i++) if (i % 8 !== 4) {
      const p = lo + ((hi - lo) * i) / steps;
      bands.push(tubeM(onRing(p, [SEC.inner + 0.6, yi, -0.1]), onRing(p, [SEC.inner + 0.6, yi, 0.1]), 0.48));
    }
    spokes.forEach((phi) => {
      nodes.push({ p: onRing(phi, [SEC.inner + 0.3, yi, 0]), phi });
      for (const dz of [-0.6, -0.2, 0.2, 0.6]) for (const dx of [0.2, 1.0]) nodeBolts.push(m4(onRing(phi, [SEC.inner + dx, yi + 0.62, dz]), qY(phi), [0.07, 0.16, 0.07]));
    });
    // floodlights: two per bay hanging under the inner ring, aimed at the pitch
    const floods: { p: V3; phi: number }[] = [];
    for (let i = -n - 1; i <= n; i++) for (const f of [0.3, 0.7]) {
      const phi = (i + f) * DTH;
      if (phi > lo && phi < hi) floods.push({ p: onRing(phi, [SEC.inner + 0.6, yi - 0.45, 0]), phi });
    }
    return { res, bundle, bands, nodes, nodeBolts, floods };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, ten, lo, hi]);

  // ---- the membrane between the upper cables, a saddle in each bay ----
  const roof = useMemo(() => {
    const out: THREE.BufferGeometry[] = [];
    const nu = 40, nv = 12;
    for (let i = -n - 1; i <= n; i++) {
      const v0 = i === -n - 1 ? 0.5 : 0.035, v1 = i === n ? 0.5 : 0.965;
      const pos: number[] = [], uv: number[] = [], idx: number[] = [];
      for (let a = 0; a <= nu; a++) {
        const t = -0.07 + (0.985 + 0.07) * (a / nu);
        const c = upperCable(t, ten);
        const frac = (t * 6) % 1;
        for (let j = 0; j <= nv; j++) {
          const v = v0 + ((v1 - v0) * j) / nv;
          const y = c[1] + 0.42 + (0.55 * (1 - 0.5 * t)) * Math.sin(PI * v) * (0.4 + 0.6 * ten) - 0.1 * Math.sin(PI * frac) * Math.sin(PI * v);
          pos.push(...onRing((i + v) * DTH, [c[0], y, 0]));
          uv.push(v * 2, c[0] / 12);
        }
        if (a < nu) for (let j = 0; j < nv; j++) { const i0 = a * (nv + 1) + j; idx.push(i0, i0 + nv + 1, i0 + 1, i0 + 1, i0 + nv + 1, i0 + nv + 2); }
      }
      const gm = new THREE.BufferGeometry();
      gm.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      gm.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      gm.setIndex(idx); gm.computeVertexNormals();
      out.push(gm);
    }
    return out;
  }, [n, ten]);
  useLayoutEffect(() => () => roof.forEach((x) => x.dispose()), [roof]);

  // ---- the concrete upper tier: a solid precast bowl. Stepped treads over a sloping soffit, deep rakers on a few
  // massive columns, a full-height rear wall, cut faces at the sector's ends, a front balcony with a deep fascia ----
  const stand = useMemo(() => {
    const treads: M4[] = [], seatsB: M4[] = [], seatsO: M4[] = [], backsB: M4[] = [], backsO: M4[] = [], legs: M4[] = [];
    const rakers: M4[] = [], columns: M4[] = [], walls: M4[] = [], steps: M4[] = [], rails: M4[] = [], ribs: M4[] = [];
    const slope = SEC.rise / SEC.going, xFront = SEC.standX + SEC.rows * SEC.going, yF = SEC.standY - SEC.rows * SEC.rise;
    const yt = (x: number) => SEC.standY - slope * (x - SEC.standX);
    const ys = (x: number) => yt(x) - 1.5; // the soffit under the treads
    const TH = 1.5;
    spokes.forEach((phi, bi) => {
      const q = qY(phi);
      for (let j = 0; j < SEC.rows; j++) {
        const x0 = SEC.standX + j * SEC.going, y = SEC.standY - j * SEC.rise, xm = x0 + SEC.going / 2;
        const w = (SEC.R - xm) * DTH;
        treads.push(m4(onRing(phi, [xm, y - TH / 2, 0]), q, [SEC.going + 0.04, TH, w - 1.3]));
        for (const side of [-1, 1]) for (const h of [0, 1]) {
          const ph = phi + side * (DTH / 2 - 0.62 / (SEC.R - xm));
          steps.push(m4(onRing(ph, [x0 + SEC.going * (0.25 + 0.5 * h), y - SEC.rise * 0.5 * h - TH / 2, 0]), qY(ph), [SEC.going / 2 + 0.02, TH, 1.24]));
        }
        const orange = j >= 16 && (bi + n) % 2 === 1;
        const nSeat = Math.floor((w - 1.8) / 0.5);
        for (let k = 0; k < nSeat; k++) {
          const z = -((nSeat - 1) * 0.5) / 2 + k * 0.5;
          (orange ? seatsO : seatsB).push(m4(onRing(phi, [x0 + 0.4, y + 0.42, z]), q));
          (orange ? backsO : backsB).push(m4(onRing(phi, [x0 + 0.15, y + 0.66, z]), q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -0.18))));
          legs.push(m4(onRing(phi, [x0 + 0.34, y + 0.2, z]), q, [0.05, 0.4, 0.3]));
        }
      }
      const wb = (SEC.R - SEC.standX) * DTH + 0.05, wf = (SEC.R - xFront) * DTH + 0.05;
      // the rear wall, ground to above the top row, with pilasters
      walls.push(m4(onRing(phi, [SEC.standX - 0.25, (SEC.standY + 1.4) / 2, 0]), q, [0.5, SEC.standY + 1.4, wb]));
      for (const z of [-wb / 4, wb / 4]) ribs.push(m4(onRing(phi, [SEC.standX - 0.65, (SEC.standY + 1.4) / 2, z]), q, [0.4, SEC.standY + 1.4, 0.9]));
      ribs.push(m4(onRing(phi, [SEC.standX - 0.6, 0.6, 0]), q, [0.5, 1.2, wb])); // plinth band
      ribs.push(m4(onRing(phi, [SEC.standX - 0.55, SEC.standY + 1.25, 0]), q, [0.6, 0.3, wb])); // coping
      // the front balcony: parapet and a deep fascia down to the rakers' soffit, with a rail on top
      walls.push(m4(onRing(phi, [xFront + 0.1, yF + 0.9, 0]), q, [0.3, 1.3, wf]));
      walls.push(m4(onRing(phi, [xFront - 0.15, yF + SEC.rise - (TH + 2.4) / 2 + 0.25, 0]), q, [0.6, TH + 2.4, wf]));
      rails.push(tubeM(onRing(phi, [xFront + 0.1, yF + 1.7, -wf / 2]), onRing(phi, [xFront + 0.1, yF + 1.7, wf / 2]), 0.045));
    });
    for (let i = 0; i <= 2 * n + 1; i++) {
      const ph = (i - n - 0.5) * DTH;
      // a deep raker under the soffit at each block edge, on three massive columns
      rakers.push(beamM(onRing(ph, [SEC.standX, ys(SEC.standX) - 1.2, 0]), onRing(ph, [xFront - 0.3, ys(xFront - 0.3) - 1.2, 0]), 2.4, 0.8));
      for (const x of [SEC.standX + 1.2, 13.5, 22.5]) { const hgt = ys(x) - 2.4; columns.push(m4(onRing(ph, [x, hgt / 2, 0]), qY(ph), [1.2, hgt, 1.2])); }
    }
    // the soffit: one sloping slab under the whole sector
    const sp: number[] = [], si: number[] = [], su: number[] = [];
    const NS = (2 * n + 1) * 4;
    for (let k = 0; k <= NS; k++) {
      const ph = lo + ((hi - lo) * k) / NS;
      for (const x of [SEC.standX, xFront]) { sp.push(...onRing(ph, [x, ys(x), 0])); su.push(k / 4, x / 8); }
      if (k < NS) { const a = 2 * k; si.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const soffit = new THREE.BufferGeometry();
    soffit.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
    soffit.setAttribute("uv", new THREE.Float32BufferAttribute(su, 2));
    soffit.setIndex(si); soffit.computeVertexNormals();
    // the cut faces at both ends of the sector: the tier's stepped section, solid down to the soffit
    const sh = new THREE.Shape();
    sh.moveTo(SEC.standX - 0.5, ys(SEC.standX) - 2.4);
    sh.lineTo(SEC.standX - 0.5, SEC.standY + 1.4); sh.lineTo(SEC.standX, SEC.standY + 1.4); sh.lineTo(SEC.standX, SEC.standY);
    for (let j = 0; j < SEC.rows; j++) {
      const x1 = SEC.standX + (j + 1) * SEC.going, y = SEC.standY - j * SEC.rise;
      sh.lineTo(x1, y); if (j < SEC.rows - 1) sh.lineTo(x1, y - SEC.rise);
    }
    sh.lineTo(xFront + 0.25, yF + SEC.rise); sh.lineTo(xFront + 0.25, ys(xFront) - 2.4);
    sh.lineTo(SEC.standX - 0.5, ys(SEC.standX) - 2.4);
    const endGeo = new THREE.ExtrudeGeometry(sh, { depth: 0.4, bevelEnabled: false });
    endGeo.translate(0, 0, -0.2);
    return { treads, seatsB, seatsO, backsB, backsO, legs, rakers, columns, walls, steps, rails, ribs, soffit, endGeo };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  useLayoutEffect(() => () => { stand.soffit.dispose(); stand.endGeo.dispose(); }, [stand]);

  const geo = useMemo(() => ({
    pan: bevelBoxGeometry([0.4, 0.07, 0.44], 0.025), back: bevelBoxGeometry([0.06, 0.44, 0.44], 0.025),
    lamp: bevelBoxGeometry([0.5, 0.75, 1.1], 0.06), node: bevelBoxGeometry([1.7, 1.2, 1.6], 0.22), pad: bevelBoxGeometry([1, 1, 1], 0.04),
  }), []);

  const outerMat = on("outer") ? hot.steel : M.steel;
  const colMat = on("columns") ? hot.steel : M.steel;
  const innerMat = on("inner") ? hot.cable : M.cable;
  const nodeMat = on("inner") ? hot.cast : M.cast;
  const standMat = on("stands") ? hot.tread : M.tread;

  return (
    <group>
      {/* outer compression ring */}
      <Inst mats={outer.chords} material={outerMat}><primitive object={unitCyl} attach="geometry" /></Inst>
      <Inst mats={outer.webs} material={outerMat}><primitive object={unitCyl} attach="geometry" /></Inst>
      <Inst mats={outer.cans} material={on("outer") ? hot.plate : M.plate}><primitive object={unitCyl} attach="geometry" /></Inst>
      <Inst mats={outer.plates} material={M.plate}><primitive object={unitCyl} attach="geometry" /></Inst>
      <Inst mats={outer.gussets} material={on("outer") ? hot.plate : M.plate}><primitive object={unitBox} attach="geometry" /></Inst>
      <Inst mats={outer.beams} material={M.plate}><primitive object={geo.pad} attach="geometry" /></Inst>
      <Inst mats={outer.bolts} material={M.bolt}><primitive object={unitHex} attach="geometry" /></Inst>
      <Inst mats={outer.grating} material={M.grating}><primitive object={unitBox} attach="geometry" /></Inst>
      <Inst mats={outer.rails} material={M.rail}><primitive object={unitCylLow} attach="geometry" /></Inst>
      <Inst mats={outer.posts} material={M.rail}><primitive object={unitCylLow} attach="geometry" /></Inst>

      {/* V columns */}
      {cols.pipes.map((p, i) => (
        <mesh key={i} material={colMat} position={p.pos} quaternion={p.q} castShadow receiveShadow><cylinderGeometry args={[0.62, 0.7, p.len, 28]} /></mesh>
      ))}
      <Inst mats={cols.caps} material={colMat}><primitive object={unitCyl} attach="geometry" /></Inst>
      <Inst mats={cols.pads} material={M.concreteDark}><primitive object={geo.pad} attach="geometry" /></Inst>
      <Inst mats={cols.plinths} material={M.concrete}><primitive object={geo.pad} attach="geometry" /></Inst>
      <Inst mats={cols.baseplates} material={M.plate}><primitive object={unitBox} attach="geometry" /></Inst>
      <Inst mats={cols.anchors} material={M.bolt}><primitive object={unitHex} attach="geometry" /></Inst>
      <Inst mats={cols.clevis} material={on("columns") ? hot.plate : M.plate}><primitive object={unitBox} attach="geometry" /></Inst>
      <Inst mats={cols.pins} material={M.bolt}><primitive object={unitCyl} attach="geometry" /></Inst>

      {/* spokes */}
      {spokesBuilt.res.map((r, i) => {
        const mid = i === n;
        return (
          <group key={i}>
            <Inst mats={r.cab} material={mid && on("cables") ? hot.cable : M.cable}><primitive object={unitCylLow} attach="geometry" /></Inst>
            <Inst mats={r.clamps} material={M.cast}><primitive object={geo.pad} attach="geometry" /></Inst>
            <Inst mats={r.struts} material={mid && (on("struts") || on("cables")) ? hot.steel : M.steel}><primitive object={unitCyl} attach="geometry" /></Inst>
            <Inst mats={r.sockets} material={mid && on("cables") ? hot.cast : M.cast}><primitive object={socketGeo} attach="geometry" /></Inst>
            <Inst mats={r.eyes} material={M.cast}><primitive object={eyeGeo} attach="geometry" /></Inst>
            <Inst mats={r.pins} material={M.bolt}><primitive object={unitCyl} attach="geometry" /></Inst>
          </group>
        );
      })}

      {/* inner tension ring */}
      <Inst mats={spokesBuilt.bundle} material={innerMat}><primitive object={unitCylLow} attach="geometry" /></Inst>
      <Inst mats={spokesBuilt.bands} material={nodeMat}><primitive object={unitCylLow} attach="geometry" /></Inst>
      {spokesBuilt.nodes.map((nd, i) => (
        <group key={i} position={nd.p} rotation-y={nd.phi}>
          <mesh geometry={geo.node} material={nodeMat} castShadow receiveShadow />
          {/* the saddle that wraps the bundle, with its split line and cap ribs */}
          <mesh material={nodeMat} position={[0.3, 0, 0]} rotation-x={PI / 2} castShadow><cylinderGeometry args={[0.62, 0.62, 2.2, 24]} /></mesh>
          {[-1.15, 1.15].map((z) => <mesh key={z} material={nodeMat} position={[0.3, 0, z]} rotation-x={PI / 2} castShadow><cylinderGeometry args={[0.72, 0.72, 0.12, 24]} /></mesh>)}
          <mesh material={M.bolt} position={[0.3, 0, 0]} rotation-x={PI / 2}><cylinderGeometry args={[0.635, 0.635, 0.04, 24]} /></mesh>
        </group>
      ))}
      <Inst mats={spokesBuilt.nodeBolts} material={M.bolt}><primitive object={unitHex} attach="geometry" /></Inst>
      {spokesBuilt.floods.map((f, i) => (
        <group key={i} position={f.p} rotation-y={f.phi}>
          <mesh material={M.plate} position={[0, -0.25, 0]} castShadow><cylinderGeometry args={[0.07, 0.07, 0.6, 10]} /></mesh>
          <mesh material={M.lampBody} position={[0, -0.55, 0]} rotation-x={PI / 2} castShadow><cylinderGeometry args={[0.06, 0.06, 1.3, 10]} /></mesh>
          <group position={[0.15, -0.9, 0]} rotation-z={-0.65}>
            <mesh geometry={geo.lamp} material={M.lampBody} castShadow />
            <mesh material={lights ? M.lens : M.lensOff} position={[0.26, 0, 0]} rotation-y={PI / 2}><planeGeometry args={[0.95, 0.62]} /></mesh>
            {[-0.42, -0.25, -0.08, 0.08, 0.25, 0.42].map((z) => <mesh key={z} material={M.lampBody} position={[-0.3, 0, z]}><boxGeometry args={[0.12, 0.66, 0.03]} /></mesh>)}
            <mesh material={M.lampBody} position={[0.42, 0.38, 0]}><boxGeometry args={[0.35, 0.03, 1.12]} /></mesh>
          </group>
        </group>
      ))}

      {/* membrane */}
      {memOp > 0 && roof.map((gm, i) => <mesh key={i} geometry={gm} material={memMat} castShadow={memOp > 0.5} receiveShadow renderOrder={2} />)}

      {stands && (
        <group>
          <Inst mats={stand.treads} material={standMat}><primitive object={unitBox} attach="geometry" /></Inst>
          <Inst mats={stand.steps} material={M.concrete}><primitive object={unitBox} attach="geometry" /></Inst>
          <Inst mats={stand.rakers} material={M.concreteDark}><primitive object={unitBox} attach="geometry" /></Inst>
          <Inst mats={stand.columns} material={M.concrete}><primitive object={geo.pad} attach="geometry" /></Inst>
          <Inst mats={stand.walls} material={M.concrete}><primitive object={unitBox} attach="geometry" /></Inst>
          <Inst mats={stand.ribs} material={M.concreteDark}><primitive object={unitBox} attach="geometry" /></Inst>
          <mesh geometry={stand.soffit} material={M.soffit} receiveShadow castShadow />
          {[lo, hi].map((ph, i) => <mesh key={i} geometry={stand.endGeo} material={M.concrete} position={onRing(ph, [0, 0, i === 0 ? 0.2 : -0.2])} rotation-y={ph} castShadow receiveShadow />)}
          <Inst mats={stand.rails} material={M.alu}><primitive object={unitCylLow} attach="geometry" /></Inst>
          <Inst mats={stand.seatsB} material={M.seatBlue}><primitive object={geo.pan} attach="geometry" /></Inst>
          <Inst mats={stand.backsB} material={M.seatBlue}><primitive object={geo.back} attach="geometry" /></Inst>
          <Inst mats={stand.seatsO} material={M.seatOrange}><primitive object={geo.pan} attach="geometry" /></Inst>
          <Inst mats={stand.backsO} material={M.seatOrange}><primitive object={geo.back} attach="geometry" /></Inst>
          <Inst mats={stand.legs} material={M.seatFrame} shadow={false}><primitive object={unitBox} attach="geometry" /></Inst>
        </group>
      )}
    </group>
  );
};

/** the sector in kit units (one unit = 4 m), the middle V column's base at `at` */
export const RoofSectorScaled: React.FC<React.ComponentProps<typeof RoofSector> & { at?: V3 }> = ({ at, ...p }) => (
  <SectorScale at={at}><RoofSector {...p} /></SectorScale>
);

export type { SecMats };
export default {};
