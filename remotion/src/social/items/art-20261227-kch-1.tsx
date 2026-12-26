// Kaise Chalta Hai, social day 2026-12-27, item 1: Hawa Mahal, Jaipur, in metres.
// The street front looks to +z. Its five storeys step up like a crown; the top three are one room (3.2 m) deep, the
// lower two reach back to a courtyard with two-storey wings on its other three sides.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "../../three/daylight/stage";
import { canvasTex, Human, mat, speckle, std } from "./art-20261222-kch";

type G = CanvasRenderingContext2D;
/** floor levels: ground, 2nd, 3rd, 4th, 5th, roof */
export const FL = [0, 5, 9.5, 13.6, 17.7, 21.8];
export const ROOM = 3.2, DEEP = 8, BAY = 3;
const YARD = 19, WING = 5.5, WX = 20.2;
/** half-width of each storey: 13, 13, 11, 7 and 3 bays */
export const HALF = [WX, WX, 5.5 * BAY + 0.2, 3.5 * BAY + 0.2, 1.5 * BAY + 0.2];
const storeys = (i: number) => (Math.abs(i) <= 1 ? 5 : Math.abs(i) <= 3 ? 4 : Math.abs(i) <= 5 ? 3 : 2);

const PINK = "#c4553c", WHITE = "#fbeadb", DARK = "#4a1f19";

const ogee = (g: G, cx: number, w: number, y0: number, spring: number, top: number) => {
  g.beginPath(); g.moveTo(cx - w / 2, y0); g.lineTo(cx - w / 2, spring);
  g.bezierCurveTo(cx - w / 2, spring - (spring - top) * 0.75, cx - w * 0.14, spring - (spring - top) * 0.72, cx, top);
  g.bezierCurveTo(cx + w * 0.14, spring - (spring - top) * 0.72, cx + w / 2, spring - (spring - top) * 0.75, cx + w / 2, spring);
  g.lineTo(cx + w / 2, y0); g.closePath();
};
const base = (g: G, w: number, h: number, seed: string, c = PINK) => {
  g.fillStyle = c; g.fillRect(0, 0, w, h);
  speckle(g, seed, w, h, 120, ["#ad4730", "#d67a5c", "#9a3e2a"], 8, 60, 0.16);
};
const map = (key: string, w: number, h: number, draw: (g: G) => void) => mat(`hm-${key}`, () => new THREE.MeshStandardMaterial({ roughness: 0.86, side: THREE.DoubleSide, map: canvasTex(`hm-${key}`, w, h, draw) }));

/** a pierced stone screen: rows of small dark holes */
const lattice = (g: G, x: number, y: number, w: number, h: number, n: number) => {
  g.fillStyle = "#e3957a"; g.fillRect(x, y, w, h);
  const s = w / n; g.fillStyle = DARK;
  for (let r = 0; r * s < h; r++) for (let c = 0; c < n; c++) { g.beginPath(); g.arc(x + (c + 0.5) * s, y + (r + 0.5) * s, s * 0.36, 0, 7); g.fill(); }
};
/** one face of a jharokha, 1.2 x 4.1 m */
const FACE = (wide: boolean) => map(`face${wide}`, 384, 1312, (g) => {
  base(g, 384, 1312, "hmf");
  g.strokeStyle = WHITE; g.lineWidth = 12; g.strokeRect(14, 40, 356, 1232);
  // upper window
  g.fillStyle = WHITE; ogee(g, 192, 296, 830, 400, 130); g.fill();
  g.save(); ogee(g, 192, 254, 812, 410, 172); g.clip(); lattice(g, 50, 130, 284, 700, 9);
  g.fillStyle = "#2a110e"; g.fillRect(118, 560, 148, 252); // the small shutter opening
  g.strokeStyle = WHITE; g.lineWidth = 9; g.strokeRect(118, 560, 148, 252); g.beginPath(); g.moveTo(50, 430); g.lineTo(334, 430); g.stroke();
  g.restore();
  // the panel below: a painted flower vase and a small lattice
  g.fillStyle = WHITE; g.fillRect(36, 862, 312, 14);
  g.strokeStyle = WHITE; g.lineWidth = 8; g.strokeRect(48, 906, 288, 320);
  lattice(g, 72, 930, 240, 270, 7);
  g.strokeStyle = WHITE; g.lineWidth = 8; g.beginPath(); g.moveTo(192, 930); g.lineTo(192, 1200); g.moveTo(72, 1065); g.lineTo(312, 1065); g.stroke();
});
/** the strip of wall between two jharokhas (a 3 x 4.1 m tile, the bay hides its middle) */
const STRIP = () => map("strip", 768, 1050, (g) => {
  base(g, 768, 1050, "hms");
  g.fillStyle = WHITE; g.fillRect(0, 0, 768, 22); g.fillRect(0, 700, 768, 12);
  for (const x of [38, 730]) { g.fillStyle = WHITE; ogee(g, x, 66, 640, 330, 210); g.fill(); g.save(); ogee(g, x, 46, 630, 335, 236); g.clip(); lattice(g, x - 30, 200, 60, 440, 4); g.restore(); }
});
/** the plainer end and rear walls (a 3.2 x 4.1 m tile): one arched, latticed opening */
const PLAINW = () => map("plain", 800, 1024, (g) => {
  base(g, 800, 1024, "hmp", "#c95f44");
  g.fillStyle = WHITE; g.fillRect(0, 0, 800, 26); g.fillRect(0, 60, 800, 8);
  g.strokeStyle = WHITE; g.lineWidth = 10; g.strokeRect(190, 200, 420, 800);
  g.fillStyle = WHITE; ogee(g, 400, 350, 1000, 520, 260); g.fill();
  g.fillStyle = "#3b1c17"; ogee(g, 400, 296, 1010, 530, 300); g.fill();
});
/** two-storey courtyard ranges and the old city (a 4 x 4 m tile): arches under an eave */
const CITY = (c: string) => map(`city${c}`, 512, 512, (g) => {
  base(g, 512, 512, `hmc${c}`, c);
  g.fillStyle = WHITE; g.fillRect(0, 8, 512, 16); g.fillRect(0, 484, 512, 8);
  for (const x of [128, 384]) { g.fillStyle = WHITE; ogee(g, x, 176, 440, 220, 100); g.fill(); g.fillStyle = "#4b241c"; ogee(g, x, 140, 440, 226, 126); g.fill(); g.fillStyle = "#e3957a"; g.fillRect(x - 70, 360, 140, 80); }
});
/** the street floor: shop arches 3 m apart, 5 m high */
const SHOPS = () => map("shops", 768, 1280, (g) => {
  base(g, 768, 1280, "hmsh");
  g.fillStyle = WHITE; g.fillRect(0, 0, 768, 30); g.fillRect(0, 170, 768, 12);
  g.strokeStyle = WHITE; g.lineWidth = 12; g.strokeRect(84, 230, 600, 1060);
  g.fillStyle = WHITE; ogee(g, 384, 510, 1280, 680, 320); g.fill();
  g.fillStyle = "#3a1a14"; ogee(g, 384, 440, 1280, 690, 372); g.fill();
  const cols = ["#d8a12c", "#2f7d8c", "#b52b4a", "#e9d7b2", "#4b7a3a", "#d9672b"];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { g.fillStyle = cols[(r * 5 + c * 7) % 6]!; g.fillRect(190 + c * 66, 760 + r * 120, 54, 96); }
});
const ROOF = () => map("roof", 512, 512, (g) => {
  g.fillStyle = "#e0b48f"; g.fillRect(0, 0, 512, 512); speckle(g, "hmr", 512, 512, 260, ["#c98f6c", "#f0cda9", "#b77f60"], 6, 50, 0.22);
  g.strokeStyle = "#c39371"; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.strokeRect(i * 128, -5, 128, 530); g.strokeRect(-5, i * 128, 530, 128); }
});
const TRIM = () => std(WHITE, 0.75), RED = () => std("#bf5139", 0.85), EAVE = () => std("#d8785a", 0.85), GOLD = () => std("#e0a93a", 0.3, 0.8);

/** upright walls as one mesh, uv in tiles of (tw x th) metres measured from each wall's foot */
type Seg = { a: [number, number]; b: [number, number]; y0: number; y1: number };
const Walls: React.FC<{ list: Seg[]; tw: number; th: number; m: THREE.Material }> = ({ list, tw, th, m }) => {
  const g = useMemo(() => {
    const p: number[] = [], uv: number[] = [], idx: number[] = [];
    list.forEach(({ a, b, y0, y1 }, i) => {
      const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / tw)), v = Math.max(1, Math.round((y1 - y0) / th));
      p.push(a[0], y0, a[1], b[0], y0, b[1], b[0], y1, b[1], a[0], y1, a[1]);
      uv.push(0, 0, n, 0, n, v, 0, v);
      idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    });
    const q = new THREE.BufferGeometry();
    q.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); q.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(idx); q.computeVertexNormals();
    return q;
  }, [list, tw, th]);
  return <mesh geometry={g} material={m} castShadow receiveShadow />;
};
/** the four walls of a block, wound to face outwards */
const box4 = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, skip = ""): Seg[] => ([
  ["f", [x0, z1], [x1, z1]], ["r", [x1, z1], [x1, z0]], ["b", [x1, z0], [x0, z0]], ["l", [x0, z0], [x0, z1]],
] as [string, [number, number], [number, number]][]).filter(([k]) => !skip.includes(k)).map(([, a, b]) => ({ a, b, y0, y1 }));

type Bx = { c: V3; s: V3 };
const UNIT = new THREE.BoxGeometry(1, 1, 1);
const Boxes: React.FC<{ list: Bx[]; m: THREE.Material; g?: THREE.BufferGeometry }> = ({ list, m, g = UNIT }) => {
  const o = useMemo(() => {
    const im = new THREE.InstancedMesh(g, m, list.length);
    list.forEach((b, i) => im.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(...b.c), new THREE.Quaternion(), new THREE.Vector3(...b.s))));
    im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
    return im;
  }, [list, m, g]);
  return <primitive object={o} />;
};
const slab = (x0: number, x1: number, z0: number, z1: number, y: number, t = 0.3): Bx => ({ c: [(x0 + x1) / 2, y, (z0 + z1) / 2], s: [x1 - x0, t, z1 - z0] });

// ---- the jharokha ---------------------------------------------------------------------------------------
const PLAN: [number, number][] = [[-1.24, 0], [-1.24, 0.4], [-0.62, 1.12], [0.62, 1.12], [1.24, 0.4], [1.24, 0]];
const planShape = (k: number) => new THREE.Shape(PLAN.map(([x, z]) => new THREE.Vector2(x * k, z * k)));
const slabGeo = (k: number, t: number) => { const g = new THREE.ExtrudeGeometry(planShape(k), { depth: t, bevelEnabled: false }); g.rotateX(Math.PI / 2); return g; };
const SILL = slabGeo(1.06, 0.16), CHAJJA = slabGeo(1.3, 0.1), NECK = slabGeo(1.12, 0.3);
const DOME_PTS = ([[0.98, 0], [1.1, 0.12], [1.13, 0.4], [1.02, 0.78], [0.76, 1.12], [0.42, 1.36], [0.16, 1.5], [0.07, 1.64], [0, 1.66]] as const).map((p) => new THREE.Vector2(...p));
/** a ribbed dome */
const DOME = (() => {
  const g = new THREE.LatheGeometry(new THREE.SplineCurve(DOME_PTS).getPoints(24).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y)), 96);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = 1 - 0.07 * Math.abs(Math.cos(Math.atan2(z, x) * 8)); p.setX(i, x * k); p.setZ(i, z * k); }
  g.computeVertexNormals();
  return g;
})();
const Finial: React.FC<{ y: number; s?: number }> = ({ y, s = 1 }) => (
  <group position-y={y} scale={s}>
    <mesh material={GOLD()} position-y={0.12} castShadow><sphereGeometry args={[0.17, 14, 10]} /></mesh>
    <mesh material={GOLD()} position-y={0.4} castShadow><sphereGeometry args={[0.1, 12, 8]} /></mesh>
    <mesh material={GOLD()} position-y={0.75} castShadow><coneGeometry args={[0.06, 0.7, 8]} /></mesh>
  </group>
);
const Jharokha: React.FC<{ x: number; y: number; h: number; top: boolean; big?: number }> = ({ x, y, h, top, big = 1 }) => {
  const faces: Seg[] = useMemo(() => [0, 1, 2, 3, 4].map((i) => ({ a: PLAN[i]!, b: PLAN[i + 1]!, y0: 0, y1: h - 0.35 })), [h]);
  const main = useMemo(() => faces.slice(1, 4), [faces]), cheeks = useMemo(() => [faces[0]!, faces[4]!], [faces]);
  return (
    <group position={[x, y, 0]}>
      <Walls list={main} tw={9} th={9} m={FACE(true)} />
      <Walls list={cheeks} tw={9} th={9} m={RED()} />
      <mesh geometry={SILL} material={TRIM()} position-y={0.1} castShadow receiveShadow />
      {/* thin white shafts on the corners */}
      {PLAN.slice(1, 5).map(([a, b], i) => <mesh key={i} position={[a, h / 2 - 0.15, b]} material={TRIM()} castShadow><cylinderGeometry args={[0.055, 0.055, h - 0.4, 8]} /></mesh>)}
      <mesh geometry={CHAJJA} material={EAVE()} position-y={h - 0.28} castShadow receiveShadow />
      <mesh geometry={NECK} material={TRIM()} position-y={h} castShadow receiveShadow />
      {top ? (
        <group position={[0, h, 0.02]} scale={[big, big, big]}>
          <mesh geometry={DOME} material={std("#cc5f45", 0.8)} castShadow receiveShadow />
          <mesh material={TRIM()} position-y={0.05} rotation-x={Math.PI / 2}><torusGeometry args={[1.07, 0.07, 8, 40]} /></mesh>
          <Finial y={1.6} />
        </group>
      ) : null}
    </group>
  );
};
/** the brackets under the lowest jharokhas */
const Corbel: React.FC<{ x: number }> = ({ x }) => (
  <group position={[x, FL[1]!, 0]}>
    {[0.98, 0.78, 0.55].map((k, i) => <mesh key={i} position-y={-i * 0.26} scale={[k, 1, k]} geometry={NECK} material={i % 2 ? TRIM() : RED()} castShadow />)}
  </group>
);

const MERLON = (() => { const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0.5, 0.55); s.quadraticCurveTo(0.42, 0.85, 0, 1); s.quadraticCurveTo(-0.42, 0.85, -0.5, 0.55); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); return g; })();
const merlons = (x0: number, x1: number, z0: number, z1: number, y: number, h = 0.7): Bx[] => {
  const out: Bx[] = [], L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 0.62);
  const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; out.push({ c: [x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t], s: alongX ? [0.48, h, 0.16] : [0.16, h, 0.48] }); }
  return out;
};

export const HawaMahal: React.FC = () => {
  const d = useMemo(() => {
    const strips: Seg[] = [], ends: Seg[] = [], plain: Seg[] = [], low: Seg[] = [], floors: Bx[] = [], trims: Bx[] = [], mer: Bx[] = [];
    for (let s = 1; s < 5; s++) {
      const w = HALF[s]!, y0 = FL[s]!, y1 = FL[s + 1]!, back = s === 1 ? DEEP : ROOM;
      const n = Math.floor((2 * w) / BAY), e = (n * BAY) / 2;
      strips.push(...[...Array(n).keys()].map((i): Seg => ({ a: [-e + i * BAY, 0], b: [-e + (i + 1) * BAY, 0], y0, y1 })));
      ends.push({ a: [-w, 0], b: [-e, 0], y0, y1 }, { a: [e, 0], b: [w, 0], y0, y1 });
      (s === 1 ? low : plain).push(...box4(-w, w, -back, 0, y0, y1, "f"));
      floors.push(slab(-w - 0.15, w + 0.15, -back - 0.15, 0.18, y1 + 0.02));
      trims.push(slab(-w - 0.28, w + 0.28, -back - 0.28, 0.3, y1 - 0.3, 0.14));
      // the parapet of the part of this roof that stays open to the sky
      const up = s < 4 ? HALF[s + 1]! : 0;
      for (const k of [-1, 1]) {
        mer.push(...merlons(k * w, k * w, -back, 0.05, y1 + 0.17), ...merlons(k * w, k * (up + 0.1), -back, -back, y1 + 0.17));
        mer.push(...merlons(k * w, k * (up + 0.1), 0.08, 0.08, y1 + 0.17));
      }
      if (s === 1) mer.push(...merlons(-up, up, -back, -back, y1 + 0.17));
    }
    return { strips, ends, low, plain, floors, trims, mer };
  }, []);
  const yard = useMemo(() => {
    const h = 8.6, zb = -DEEP - YARD - WING, walls = [
      ...box4(-WX, -WX + WING, zb, -DEEP, 0, h, "f"), ...box4(WX - WING, WX, zb, -DEEP, 0, h, "f"), ...box4(-WX, WX, zb, zb + WING, 0, h),
      ...box4(-WX, WX, -DEEP, 0, 0, FL[1]!, "f"),
    ];
    const roofs = [slab(-WX, -WX + WING, zb, -DEEP, h, 0.3), slab(WX - WING, WX, zb, -DEEP, h, 0.3), slab(-WX, WX, zb, zb + WING, h + 0.01, 0.3)];
    const eaves = [slab(-WX - 0.3, -WX + WING + 0.7, zb - 0.3, -DEEP, h - 0.4, 0.12), slab(WX - WING - 0.7, WX + 0.3, zb - 0.3, -DEEP, h - 0.4, 0.12), slab(-WX - 0.3, WX + 0.3, zb - 0.3, zb + WING + 0.7, h - 0.41, 0.12)];
    const y = h + 0.14, mer = [...merlons(WX, WX, zb, -DEEP, y), ...merlons(-WX, -WX, zb, -DEEP, y), ...merlons(-WX, WX, zb, zb, y), ...merlons(WX - WING, WX - WING, zb + WING, -DEEP, y), ...merlons(-WX + WING, -WX + WING, zb + WING, -DEEP, y), ...merlons(-WX + WING, WX - WING, zb + WING, zb + WING, y)];
    return { walls, roofs, eaves, mer, zc: -DEEP - YARD / 2 };
  }, []);
  const shops = useMemo((): Seg[] => [...Array(13).keys()].map((i) => ({ a: [-19.5 + i * 3 - (i ? 0 : 0.7), 0], b: [-16.5 + i * 3 + (i === 12 ? 0.7 : 0), 0], y0: 0, y1: FL[1]! })), []);
  const bays = [...Array(13).keys()].map((i) => i - 6);
  return (
    <group>
      <Walls list={shops} tw={9} th={9} m={SHOPS()} />
      <Walls list={d.strips} tw={9} th={9} m={STRIP()} />
      <Walls list={d.plain} tw={3.2} th={9} m={PLAINW()} />
      <Walls list={d.ends} tw={9} th={9} m={RED()} />
      <Walls list={d.low} tw={4} th={4.5} m={CITY("#e6b77c")} />
      <Walls list={yard.walls} tw={4} th={4.3} m={CITY("#e6b77c")} />
      <Boxes list={d.floors} m={ROOF()} /><Boxes list={yard.roofs} m={ROOF()} />
      <Boxes list={d.trims} m={TRIM()} /><Boxes list={yard.eaves} m={EAVE()} />
      <Boxes list={d.mer} m={std("#cf6a4e", 0.85)} g={MERLON} /><Boxes list={yard.mer} m={std("#e2ab78", 0.85)} g={MERLON} />
      {bays.map((i) => (
        <React.Fragment key={i}>
          <Corbel x={i * BAY} />
          {[...Array(storeys(i) - 1).keys()].map((n) => (
            <Jharokha key={n} x={i * BAY} y={FL[n + 1]!} h={FL[n + 2]! - FL[n + 1]!} top={n === storeys(i) - 2} big={i === 0 ? 1.35 : 1} />
          ))}
        </React.Fragment>
      ))}
      {/* the courtyard: paving, a round fountain */}
      <mesh position={[0, 0.06, yard.zc]} rotation-x={-Math.PI / 2} material={ROOF()} receiveShadow><planeGeometry args={[2 * (WX - WING), YARD]} /></mesh>
      <group position={[0, 0, yard.zc]}>
        <mesh position-y={0.35} material={TRIM()} castShadow receiveShadow><cylinderGeometry args={[2.7, 2.9, 0.7, 40]} /></mesh>
        <mesh position-y={0.72} material={std("#3f94a3", 0.15, 0.1)}><cylinderGeometry args={[2.4, 2.4, 0.04, 40]} /></mesh>
        <mesh position-y={1.2} material={TRIM()} castShadow><cylinderGeometry args={[0.7, 0.2, 1.1, 24]} /></mesh>
      </group>
    </group>
  );
};

// ---- the bazaar -----------------------------------------------------------------------------------------
/** an auto-rickshaw, nose to +x, 2.7 m long */
export const Auto: React.FC<{ at: V3; yaw?: number; body?: string; hood?: string }> = ({ at, yaw = 0, body = "#1f8a4c", hood = "#f2c21b" }) => {
  const g = useMemo(() => {
    const ex = (pts: [number, number][], w: number) => { const e = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map((p) => new THREE.Vector2(...p))), { depth: w, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 }); e.translate(0, 0, -w / 2); return e; };
    return {
      low: ex([[-1.25, 0.35], [0.75, 0.35], [1.2, 0.55], [1.15, 1.0], [0.85, 1.12], [0.72, 0.6], [0.2, 0.6], [0.1, 0.95], [-1.3, 0.95]], 1.2),
      top: ex([[-1.3, 1.0], [-0.95, 1.0], [-0.9, 1.6], [0.62, 1.62], [0.85, 1.1], [0.95, 1.12], [0.72, 1.78], [0.1, 1.86], [-1.0, 1.82], [-1.28, 1.6]], 1.2),
    };
  }, []);
  return (
    <group position={at} rotation-y={yaw}>
      <mesh geometry={g.low} material={std(body, 0.4, 0.1)} castShadow receiveShadow /><mesh geometry={g.top} material={std(hood, 0.6)} castShadow receiveShadow />
      <mesh position={[0.78, 1.36, 0]} rotation-z={0.42} material={std("#28343c", 0.1, 0.3)}><boxGeometry args={[0.03, 0.5, 1.1]} /></mesh>
      <mesh position={[-0.55, 1.05, 0]} material={std("#3a2622", 0.8)}><boxGeometry args={[0.5, 0.35, 1.05]} /></mesh>
      <mesh position={[0.2, 1.15, 0]} material={std("#a98455", 0.9)}><capsuleGeometry args={[0.17, 0.4, 4, 10]} /></mesh>
      <mesh position={[0.22, 1.5, 0]} material={std("#8a5a3c", 0.8)}><sphereGeometry args={[0.11, 12, 10]} /></mesh>
      {([[0.95, 0], [-0.8, 0.6], [-0.8, -0.6]] as const).map(([x, z], i) => <mesh key={i} position={[x, 0.25, z]} rotation-x={Math.PI / 2} material={std("#1b1a19", 0.9)} castShadow><cylinderGeometry args={[0.25, 0.25, 0.13, 20]} /></mesh>)}
      <mesh position={[1.23, 0.82, 0]} material={std("#fff6d8", 0.2)}><sphereGeometry args={[0.1, 12, 10]} /></mesh>
    </group>
  );
};
/** a hawker's handcart under a cloth */
const Stall: React.FC<{ at: V3; cloth: string; goods: string }> = ({ at, cloth, goods }) => (
  <group position={at}>
    <mesh position-y={0.85} material={std("#8a5a34", 0.9)} castShadow receiveShadow><boxGeometry args={[2, 0.12, 1.1]} /></mesh>
    {[-0.9, 0.9].flatMap((x) => [-0.5, 0.5].map((z) => <mesh key={`${x}${z}`} position={[x, 1.2, z]} material={std("#6b4426", 0.9)} castShadow><cylinderGeometry args={[0.03, 0.03, 2.4, 6]} /></mesh>))}
    <mesh position-y={2.4} rotation-x={0.13} material={std(cloth, 0.9)} castShadow receiveShadow><boxGeometry args={[2.4, 0.06, 1.6]} /></mesh>
    {[...Array(12).keys()].map((i) => <mesh key={i} position={[-0.8 + (i % 6) * 0.32, 1.02, i < 6 ? -0.22 : 0.22]} material={std(goods, 0.7)} castShadow><sphereGeometry args={[0.18, 10, 8]} /></mesh>)}
    {[-0.6, 0.6].map((x) => <mesh key={x} position={[x, 0.36, 0.58]} rotation-x={Math.PI / 2} material={std("#2c2622", 0.9)}><torusGeometry args={[0.3, 0.05, 6, 20]} /></mesh>)}
  </group>
);

const SARI = ["#c22b5b", "#e08a1e", "#1f8a86", "#7a3a9c", "#d23b2c", "#e7b321"], SHIRT = ["#f2efe6", "#3e6fa3", "#d9d2bf", "#6d8f4f", "#b4573a", "#ffffff"];
export const Bazaar: React.FC = () => {
  const ppl = useMemo(() => [...Array(46).keys()].map((i) => {
    const r = (k: string) => random(`hmp${k}${i}`), pave = i < 30;
    return { at: [-20 + r("x") * 46, pave ? 0.18 : 0.03, pave ? 2 + r("z") * 3.6 : 8 + r("z") * 13] as V3, yaw: (r("d") > 0.5 ? 0 : Math.PI) + (r("y") - 0.5), saree: r("s") > 0.55, c: Math.floor(r("c") * 6), stride: r("t") * 1.4 - 0.7, s: 0.98 + r("h") * 0.14 };
  }), []);
  const asphalt = map("asphalt", 1024, 1024, (g) => { g.fillStyle = "#85786c"; g.fillRect(0, 0, 1024, 1024); speckle(g, "hma", 1024, 1024, 1500, ["#6e6259", "#9b8c7d", "#5f554d"], 2, 14, 0.3); speckle(g, "hmb", 1024, 1024, 40, ["#a08a74", "#6f6359"], 40, 150, 0.15); });
  return (
    <group>
      <mesh position={[0, 0, 14]} rotation-x={-Math.PI / 2} material={asphalt} receiveShadow><planeGeometry args={[320, 60]} /></mesh>
      <mesh position={[0, 0.08, 3.4]} material={ROOF()} receiveShadow><boxGeometry args={[320, 0.16, 6]} /></mesh>
      <mesh position={[0, 0.1, 6.5]} material={TRIM()} receiveShadow><boxGeometry args={[320, 0.2, 0.25]} /></mesh>
      {[...Array(40).keys()].map((i) => <mesh key={i} position={[-90 + i * 4, 0.02, 14]} rotation-x={-Math.PI / 2} material={std("#e9dfc9", 0.9)}><planeGeometry args={[2, 0.18]} /></mesh>)}
      {ppl.map((p, i) => <Human key={i} at={p.at} yaw={p.yaw} s={p.s} saree={p.saree} stride={p.saree ? 0 : p.stride} shirt={(p.saree ? SARI : SHIRT)[p.c]} pants={["#2e3440", "#5a4a3c", "#e6dfd0"][i % 3]} cap={!p.saree && i % 5 === 0 ? SARI[p.c] : undefined} />)}
      <Auto at={[13.5, 0, 10]} yaw={Math.PI} /><Auto at={[2, 0, 11]} yaw={Math.PI} body="#23211f" /><Auto at={[-14, 0, 10]} yaw={Math.PI} /><Auto at={[7, 0, 17]} /><Auto at={[-8, 0, 17.4]} body="#23211f" /><Auto at={[-30, 0, 10.5]} yaw={Math.PI} />
      {([[17, "#d8402f", "#e98b20"], [11, "#e8e0cf", "#c7302b"], [5, "#2c7f86", "#e7c23a"], [-1, "#e1a21f", "#7aa23a"], [-7, "#b8335a", "#e98b20"], [-13, "#e8e0cf", "#e7c23a"], [-19, "#2c7f86", "#c7302b"]] as const).map(([x, c, g]) => <Stall key={x} at={[x, 0.16, 5.3]} cloth={c} goods={g} />)}
      {/* people on the terrace and in the courtyard behind the screen */}
      {([[18, FL[2]! + 0.17, -5, "#c22b5b"], [16.9, FL[2]! + 0.17, -5.4, "#e7b321"], [12, FL[2]! + 0.17, -5.8, "#f2efe6"], [18.3, FL[2]! + 0.17, -1.6, "#e08a1e"], [5, 0.08, -16, "#1f8a86"], [4, 0.08, -17, "#d23b2c"], [-6, 0.08, -23, "#ffffff"], [-7, 0.08, -14, "#e08a1e"], [8, 0.08, -23, "#7a3a9c"], [12.6, FL[3]! + 0.17, -1.6, "#1f8a86"]] as const).map(([x, y, z, c], i) => <Human key={`t${i}`} at={[x, y, z]} yaw={i} s={1.05} saree={c !== "#ffffff" && c !== "#f2efe6"} shirt={c} />)}
    </group>
  );
};

/** the walled city round it: rows of flat-roofed pink houses, trees, the Aravalli ridge in the haze */
export const PinkCity: React.FC = () => {
  const d = useMemo(() => {
    const walls: Seg[][] = [[], [], []], roofs: Bx[] = [], mer: Bx[] = [];
    const add = (x0: number, x1: number, z0: number, z1: number, h: number, k: number, fine = false) => { walls[k]!.push(...box4(x0, x1, z0, z1, 0, h)); roofs.push(slab(x0 - 0.2, x1 + 0.2, z0 - 0.2, z1 + 0.2, h, 0.3)); if (fine) mer.push(...merlons(x0, x1, z1, z1, h + 0.15), ...merlons(x1, x1, z0, z1, h + 0.15)); };
    // the bazaar front beside it, both ways
    for (let i = 0, x = -22; i < 12; i++) { const w = 9 + random(`cw${i}`) * 6; add(x - w, x, -13, 0, random(`ch${i}`) > 0.45 ? 8.4 : 12.4, i % 3, i < 6); x -= w + 0.05; }
    for (let r = 0; r < 14; r++) for (let c = 0; c < 26; c++) {
      const x = 60 - c * 12 + random(`cx${r}-${c}`) * 3, z = -52 - r * 14 + random(`cz${r}-${c}`) * 3;
      const h = [4.3, 8.4, 8.4, 12.4][Math.floor(random(`cy${r}-${c}`) * 4)]!;
      if (random(`cs${r}-${c}`) > 0.1) add(x, x + 8 + random(`cv${r}-${c}`) * 3.4, z, z + 9 + random(`cd${r}-${c}`) * 4, h, (r + c * 2) % 3, r < 2);
      if (random(`cq${r}-${c}`) > 0.6) add(x + 2, x + 5, z + 2, z + 5, h + 3, (r + c) % 3);
    }
    for (let r = 0; r < 2; r++) for (let c = 0; c < 9; c++) add(-37 - c * 13, -26.5 - c * 13, -40 + r * 13, -30 + r * 13, random(`cw${r}${c}`) > 0.5 ? 8.4 : 4.3, (r + c) % 3, c < 4);
    return { walls, roofs, mer };
  }, []);
  const ridge = useMemo(() => {
    const s = new THREE.Shape(); s.moveTo(-500, -10);
    for (let x = -500; x <= 500; x += 5) s.lineTo(x, 26 + Math.sin(x * 0.013) * 9 + Math.sin(x * 0.041 + 1) * 5 + random(`rg${x}`) * 1.6);
    s.lineTo(500, -10); s.closePath();
    return new THREE.ShapeGeometry(s);
  }, []);
  return (
    <group>
      <mesh position={[0, -0.05, 0]} rotation-x={-Math.PI / 2} material={std("#c79a78", 1)} receiveShadow><planeGeometry args={[1200, 1200]} /></mesh>
      {["#e3b394", "#dda68a", "#e8c0a2"].map((c, i) => <Walls key={c} list={d.walls[i]!} tw={4} th={4.1} m={CITY(c)} />)}
      <Boxes list={d.roofs} m={ROOF()} /><Boxes list={d.mer} m={std("#e0ae92", 0.9)} g={MERLON} />
      {[...Array(26).keys()].map((i) => { const x = -70 + random(`tx${i}`) * 110, z = -44 - random(`tz${i}`) * 60; return <group key={i} position={[x, 5, z]}>{[0, 1, 2, 3].map((k) => <mesh key={k} position={[Math.sin(k * 2.2) * 2, 2 + (k % 3), Math.cos(k * 2.2) * 2]} material={std(k % 2 ? "#5c7a3c" : "#6d8a45", 1)} castShadow><icosahedronGeometry args={[2.6, 1]} /></mesh>)}</group>; })}
      <mesh geometry={ridge} material={std("#a58a7c", 1)} position={[-260, 0, -330]} rotation-y={0.65} />
    </group>
  );
};
