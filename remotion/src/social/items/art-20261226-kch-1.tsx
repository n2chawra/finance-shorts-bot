// Kaise Chalta Hai, social day 2026-12-26, item 1: the Taj Mahal's tomb cut open through the middle, in metres.
// y = 0 is the floor of the tomb hall. The cut is a V through the tomb's axis: to the right the plane z = 0, to
// the left a plane turned TH toward the viewer, so the whole left facade with its great arch (pishtaq) and a slice of
// the white outer dome stay uncut.
// Heights: ceiling dome crown 24.35, outer dome's inside about 45, roof 24, pishtaq 32, finial tip about 64.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "../../three/daylight/stage";
import { canvasTex, glow, Human, mat, speckle, std } from "./art-20261222-kch";

const R = 8.85, WALL = 28.5, CH = 6.2, ROOF = 24, PAR = 26, PISH = 32, PW = 10.5;
/** how far the left cut plane is turned toward the viewer: it meets the facade where the chamfer begins */
const TH = Math.atan((WALL - CH) / WALL);
type P2 = [number, number];

const spline = (pts: P2[], n = 60): P2[] =>
  new THREE.SplineCurve(pts.map((p) => new THREE.Vector2(...p))).getPoints(n).map((v) => [Math.max(0, v.x), v.y]);

// profiles [radius, height], from the bottom up
const DOME_OUT = spline([[12.3, 34.4], [13.7, 36.6], [14.2, 39.2], [13.6, 42.2], [11.6, 45.4], [8.2, 48.3], [4.4, 50.5], [1.6, 52.2], [0.5, 53.6]]);
const DRUM_OUT: P2[] = [[12.6, 24], [12.6, 25], [12.1, 25.3], [12.1, 31.6], [12.5, 31.9], [12.5, 32.5], [12.1, 32.8], [12.1, 33.8], [12.5, 34.0], [12.5, 34.4], [12.2, 34.5]];
const VOID: P2[] = [[R + 0.2, 20], [R + 0.2, 32.8], ...spline([[R + 0.2, 33], [10.1, 36.2], [10.3, 39], [9.2, 41.8], [6.6, 43.9], [3.2, 45.1], [0, 45.5]], 40)];
const CEIL = spline([[R, 18], [8.45, 20.1], [7.0, 22.1], [4.6, 23.55], [2.2, 24.2], [0, 24.35]], 40);
const CEIL_UP = spline([[R + 0.2, 21.2], [8.2, 22.6], [6.6, 24.1], [4.4, 25.15], [2.2, 25.65], [0, 25.8]], 40);

/** the points tall labels aim at */
export const MARK: Record<"outer" | "gap" | "inner", V3> = { outer: [12, 40.5, 0], gap: [4.4, 34, 0], inner: [5.4, 22.9, -0.2] };

const MARBLE = (rx = 1, ry = 1, tint = "#ffffff") => mat(`tj-marble${rx}-${ry}${tint}`, () => new THREE.MeshStandardMaterial({
  color: tint, roughness: 0.55, side: THREE.DoubleSide,
  map: canvasTex("tj-marble", 1024, 1024, (g) => {
    g.fillStyle = "#efe9de"; g.fillRect(0, 0, 1024, 1024);
    for (let r = 0; r < 12; r++) for (let c = 0; c < 6; c++) {
      g.globalAlpha = 0.35; g.fillStyle = ["#f8f4ea", "#e2dbce", "#ece4d6", "#f3eee4"][Math.floor(random(`tm${r}-${c}`) * 4)]!;
      g.fillRect(c * 171 + (r % 2) * 85, r * 85.4, 170, 85);
    }
    speckle(g, "tjm", 1024, 1024, 160, ["#cfc7b8", "#ffffff"], 10, 60, 0.12);
    g.globalAlpha = 0.5; g.strokeStyle = "#c3baa9"; g.lineWidth = 2;
    for (let r = 0; r < 12; r++) {
      g.beginPath(); g.moveTo(0, r * 85.4); g.lineTo(1024, r * 85.4); g.stroke();
      for (let c = 0; c < 6; c++) { const x = c * 171 + (r % 2) * 85; g.beginPath(); g.moveTo(x, r * 85.4); g.lineTo(x, (r + 1) * 85.4); g.stroke(); }
    }
    g.globalAlpha = 1;
  }, [rx, ry]),
}));
const PLAIN = () => mat("tj-plain", () => new THREE.MeshStandardMaterial({ color: "#f3ede1", roughness: 0.5, side: THREE.DoubleSide }));
const INSIDE = () => mat("tj-inside", () => new THREE.MeshStandardMaterial({ color: "#f1e6d2", roughness: 0.6, side: THREE.DoubleSide }));
const RECESS = (c = "#e6dccb") => mat(`tj-recess${c}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, side: THREE.BackSide }));
const DARKVOID = () => mat("tj-void", () => new THREE.MeshStandardMaterial({ color: "#33261f", roughness: 1, side: THREE.DoubleSide, envMapIntensity: 0.25 }));
/** the cut masonry, laid in courses (uv = metres) */
const BRICK = () => mat("tj-brick", () => new THREE.MeshStandardMaterial({
  roughness: 0.95, envMapIntensity: 0.6, side: THREE.DoubleSide,
  map: (() => {
    const t = canvasTex("tj-brick", 1024, 1024, (g) => {
      g.fillStyle = "#d9b894"; g.fillRect(0, 0, 1024, 1024);
      for (let r = 0; r < 16; r++) for (let c = -1; c < 8; c++) {
        g.fillStyle = ["#b87355", "#ad694c", "#c27f60", "#a5614a", "#bb7a5c"][Math.floor(random(`tb${r}-${c}`) * 5)]!;
        g.fillRect(c * 128 + (r % 2) * 64 + 5, r * 64 + 5, 118, 54);
      }
      speckle(g, "tjb", 1024, 1024, 700, ["#7c3a26", "#d99a76"], 2, 8, 0.35);
    });
    t.repeat.set(1 / 6.4, 1 / 6.4);
    return t;
  })(),
}));
const GOLD = () => std("#d9a23a", 0.28, 0.85);
const INLAY = () => std("#4d5a52", 0.7);

const HALF = [Math.PI / 2, Math.PI + TH] as const; // the kept part of a lathe
const Lathe: React.FC<{ pts: P2[]; m: THREE.Material; full?: boolean; seg?: number; shadow?: boolean }> = ({ pts, m, full, seg = 96, shadow = true }) => {
  const g = useMemo(() => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), seg, full ? 0 : HALF[0], full ? Math.PI * 2 : HALF[1]), [pts, full, seg]);
  return <mesh geometry={g} material={m} castShadow={shadow} receiveShadow />;
};

const poly = (pts: P2[], holes: P2[][] = []): THREE.Shape => {
  const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(...p)));
  s.holes = holes.map((h) => new THREE.Path(h.map((p) => new THREE.Vector2(...p))));
  return s;
};
/** a pointed (four-centred) arch opening */
export const arch = (cx: number, w: number, y0: number, spring: number, apex: number): P2[] => {
  const c = new THREE.CubicBezierCurve(new THREE.Vector2(w / 2, spring), new THREE.Vector2(w / 2, spring + (apex - spring) * 0.62), new THREE.Vector2(w * 0.24, spring + (apex - spring) * 0.84), new THREE.Vector2(0, apex));
  const r = c.getPoints(14).map((v): P2 => [v.x, v.y]);
  return [[cx - w / 2, y0], [cx + w / 2, y0], ...r.map(([x, y]): P2 => [cx + x, y]), ...r.slice(0, -1).reverse().map(([x, y]): P2 => [cx - x, y])];
};
const Face: React.FC<{ s: THREE.Shape; m: THREE.Material; z?: number }> = ({ s, m, z = 0 }) => {
  const g = useMemo(() => new THREE.ShapeGeometry(s, 24), [s]);
  return <mesh geometry={g} material={m} position-z={z} receiveShadow castShadow />;
};
/** the inside of an opening: sides and back wall */
const Recess: React.FC<{ pts: P2[]; depth: number; m?: THREE.Material }> = ({ pts, depth, m }) => {
  const g = useMemo(() => new THREE.ExtrudeGeometry(poly(pts), { depth, bevelEnabled: false }), [pts, depth]);
  return <mesh geometry={g} material={m ?? RECESS()} position-z={-depth} receiveShadow />;
};
/** a thin inlay line round an opening or panel */
const Trim: React.FC<{ outer: P2[]; inner: P2[]; m: THREE.Material; z?: number; d?: number }> = ({ outer, inner, m, z = 0, d = 0.12 }) => {
  const g = useMemo(() => new THREE.ExtrudeGeometry(poly(outer, [inner]), { depth: d, bevelEnabled: false }), [outer, inner, d]);
  return <mesh geometry={g} material={m} position-z={z} castShadow receiveShadow />;
};
const rect = (x0: number, y0: number, x1: number, y1: number): P2[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

type Niche = { u: number; w: number; y0: number; spring: number; apex: number; depth: number };
/** a wall seen from outside: from a to b (left to right for the viewer), with arched niches in rectangular frames */
const Wall: React.FC<{ a: P2; b: P2; h: number; niches: Niche[]; m?: THREE.Material; rm?: THREE.Material; frame?: boolean; band?: boolean; base?: number; inlay?: number }> = ({ a, b, h, niches, m, rm, frame = true, band = true, base = 0, inlay = 0.16 }) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), yaw = -Math.atan2(b[1] - a[1], b[0] - a[0]);
  const holes = useMemo(() => niches.map((n) => arch(n.u, n.w, n.y0, n.spring, n.apex)), [niches]);
  const face = useMemo(() => poly(rect(0, base, len, h), holes), [len, h, holes, base]);
  const uvM = m ?? MARBLE(1 / 9, 1 / 7);
  return (
    <group position={[a[0], 0, a[1]]} rotation-y={yaw}>
      <Face s={face} m={uvM} />
      {holes.map((p, i) => {
        const n = niches[i]!, e = 0.55, x0 = n.u - n.w / 2, x1 = n.u + n.w / 2;
        return (
          <React.Fragment key={i}>
            <Recess pts={p} depth={n.depth} m={rm} />
            {frame ? <Trim outer={rect(x0 - e - inlay, n.y0 - 0.02, x1 + e + inlay, n.apex + e + inlay + 0.5)} inner={rect(x0 - e, n.y0, x1 + e, n.apex + e + 0.5)} m={INLAY()} d={0.08} /> : null}
          </React.Fragment>
        );
      })}
      {band ? <mesh position={[len / 2, h - 0.35, 0.12]} material={PLAIN()} castShadow><boxGeometry args={[len, 0.7, 0.4]} /></mesh> : null}
    </group>
  );
};

/** a slender corner shaft ending in a lotus bud above the parapet */
const Shaft: React.FC<{ at: P2; h: number; r?: number }> = ({ at, h, r = 0.42 }) => (
  <group position={[at[0], 0, at[1]]}>
    <mesh position-y={h / 2} material={PLAIN()} castShadow><cylinderGeometry args={[r, r, h, 12]} /></mesh>
    <group position-y={h}><Lathe full seg={16} m={PLAIN()} pts={[[r, 0], [r * 1.7, 0.3], [r * 1.1, 0.6], [r * 1.9, 1.3], [r * 1.5, 2], [r * 0.5, 2.7], [0.08, 3.3], [0.05, 4.1], [0, 4.2]]} /></group>
  </group>
);

const PISHTAQ: Niche[] = [{ u: PW, w: 13.4, y0: 0, spring: 16.5, apex: 25.5, depth: 6.5 }];
const BAY: Niche[] = [{ u: 5.9, w: 7, y0: 0.6, spring: 7.2, apex: 11, depth: 3 }, { u: 5.9, w: 7, y0: 13.4, spring: 19.4, apex: 23, depth: 3 }];
const CORNER: Niche[] = [{ u: 4.38, w: 5, y0: 0.6, spring: 7.6, apex: 11, depth: 1.8 }, { u: 4.38, w: 5, y0: 13.4, spring: 19.8, apex: 23, depth: 1.8 }];
const PDEPTH = 6;

/** the uncut left wing seen from outside */
const LeftWing: React.FC = () => {
  const x = -WALL, c = WALL - CH;
  const bandO = useMemo(() => rect(1.0, 0, 2 * PW - 1.0, PISH - 1.3), []), bandI = useMemo(() => rect(2.3, 0.02, 2 * PW - 2.3, PISH - 2.8), []);
  return (
    <group>
      <Wall a={[x, -c]} b={[x, -PW]} h={PAR} niches={BAY} />
      <Wall a={[x, PW]} b={[x, c]} h={PAR} niches={BAY} />
      {/* the pishtaq: a tall slab standing over the roof */}
      <group position-x={-1}>
        <Wall a={[x, -PW]} b={[x, PW]} h={PISH} niches={PISHTAQ} frame={false} />
        <group position={[x, 0, -PW]} rotation-y={-Math.PI / 2}>
          <Trim outer={bandO} inner={bandI} m={std("#cfc6b4", 0.6)} d={0.1} />
          <Trim outer={rect(2.3, 0, 2 * PW - 2.3, PISH - 2.8)} inner={rect(2.55, 0.02, 2 * PW - 2.55, PISH - 3.05)} m={INLAY()} d={0.14} />
          <Trim outer={rect(0.8, 0, 2 * PW - 0.8, PISH - 1.1)} inner={rect(1.0, 0.02, 2 * PW - 1.0, PISH - 1.3)} m={INLAY()} d={0.14} />
          {/* two storeys of small arches deep in the great niche */}
          {[[1.2, 6.3, 9.3], [11.6, 15.6, 18.2]].map(([y0, sp, ap], i) => <Face key={i} s={poly(arch(PW, 4.6, y0!, sp!, ap!))} m={std("#5a4c40", 0.9)} z={-6.4} />)}
        </group>
        {[-1, 1].map((k) => (
          <mesh key={k} position={[x + PDEPTH / 2, PISH / 2, k * PW]} rotation-y={k > 0 ? 0 : Math.PI} material={MARBLE(1, 4)} castShadow receiveShadow><planeGeometry args={[PDEPTH, PISH]} /></mesh>
        ))}
        <mesh position={[x + PDEPTH / 2, PISH, 0]} rotation-x={-Math.PI / 2} material={PLAIN()} castShadow><planeGeometry args={[PDEPTH, 2 * PW]} /></mesh>
        <mesh position={[x + PDEPTH, (PISH + ROOF) / 2, 0]} rotation-y={Math.PI / 2} material={PLAIN()} castShadow receiveShadow><planeGeometry args={[2 * PW, PISH - ROOF]} /></mesh>
        <Shaft at={[x, -PW]} h={PISH + 0.6} /><Shaft at={[x, PW]} h={PISH + 0.6} />
      </group>
      <Shaft at={[x, -c]} h={PAR + 0.4} />
    </group>
  );
};

/** the cut face: brick core inside a skin of white marble */
const Section: React.FC = () => {
  const { skin, core, rooms, ceilS, ceilB } = useMemo(() => {
    const iwan = new THREE.CubicBezierCurve(new THREE.Vector2(WALL + 1, 25.5), new THREE.Vector2(26, 25), new THREE.Vector2(22.6, 22), new THREE.Vector2(22.4, 16)).getPoints(16).map((v): P2 => [v.x, v.y]);
    const xp = WALL + 1 - PDEPTH;
    const rms = [arch(15.8, 7, 0.02, 6.2, 9.2), arch(15.8, 7, 11.6, 17.4, 20.4)];
    const LW = WALL / Math.cos(TH) - 0.02; // the left plane meets the facade here
    const rmsL = [...rms, arch(27.5, 7.6, 0.02, 6.2, 9.2), arch(27.5, 7.6, 11.6, 17.4, 20.4)];
    const inside: P2[] = [[R, 0], [R, 18], [R + 0.2, 20], ...VOID.slice(1), [0, 53.4], ...[...DOME_OUT].reverse(), ...[...DRUM_OUT].reverse()];
    const outer: P2[] = [...inside, [xp, ROOF], [xp, PISH], [WALL + 1, PISH], ...iwan, [22.4, 0]];
    const outerL: P2[] = [...inside, [LW - 1, ROOF], [LW - 1, PAR], [LW, PAR], [LW, 0]];
    const blend = (a: P2[], b: P2[], t: number): P2[] => a.map((p, i) => { const q = b[Math.min(b.length - 1, Math.round((i / (a.length - 1)) * (b.length - 1)))]!; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; });
    const vUp = VOID.slice(2), oUp = DOME_OUT;
    const e = 0.55;
    const inn = blend(vUp, oUp, 0.06), out = blend(oUp, vUp, 0.13);
    const iw = iwan.map(([x, y]): P2 => [x - e * 0.8, y + e]);
    const crIn: P2[] = [[R + e, 0], [R + e, 20], [R + 0.45, 21], [R + 0.45, 33], ...inn.slice(1, -1), [0, inn[inn.length - 1]![1]], [0, out[out.length - 1]![1] - 0.6], ...[...out].reverse().slice(3), [11.55, 33.4], [11.55, ROOF - e]];
    const cr: P2[] = [...crIn, [xp + e, ROOF - e], [xp + e, PISH - e], [WALL + 1 - e, PISH - e], [WALL + 1 - e, 25.5 + e], ...iw.slice(2), [22.4 - e, 0]];
    const crL: P2[] = [...crIn, [LW - e, ROOF - e], [LW - e, 0]];
    const grow = (hs: P2[][]) => hs.map((h, i) => { const cy = i % 2 ? 16 : 4.6, cx = i > 1 ? 27.5 : 15.8; return h.map(([x, y]): P2 => [cx + (x - cx) * 1.13, Math.max(0.01, cy + (y - cy) * 1.1)]); });
    const cS: P2[] = [...CEIL, ...[...CEIL_UP].reverse()];
    const cB: P2[] = [...blend(CEIL, CEIL_UP, 0.36), ...[...blend(CEIL_UP, CEIL, 0.1)].reverse()];
    return { skin: [poly(outer, rms), poly(outerL, rmsL)], core: [poly(cr, grow(rms)), poly(crL, grow(rmsL))], rooms: [rms, rmsL], ceilS: poly(cS), ceilB: poly(cB) };
  }, []);
  return (
    <>
      {[0, 1].map((k) => (
        <group key={k} rotation-y={k * TH}><group scale-x={k ? -1 : 1}>
          <Face s={skin[k]!} m={PLAIN()} />
          <Face s={core[k]!} m={BRICK()} z={0.06} />
          <Face s={ceilS} m={PLAIN()} z={0.02} />
          <Face s={ceilB} m={BRICK()} z={0.08} />
          {rooms[k]!.map((r, i) => <Recess key={i} pts={r} depth={5} m={RECESS("#cdb999")} />)}
        </group></group>
      ))}
    </>
  );
};

const HALLN: Niche[] = [{ u: 3.666, w: 4.9, y0: 0.02, spring: 5.6, apex: 8.1, depth: 1.5 }, { u: 3.666, w: 4.9, y0: 10.2, spring: 14, apex: 16.2, depth: 1.5 }];
/** from the octagon of the walls to the circle the ceiling dome stands on */
const Squinch: React.FC = () => {
  const g = useMemo(() => {
    const n = 96, pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) {
      const a = Math.PI - TH + (i / n) * (Math.PI + TH), sec = Math.PI / 4;
      const d = ((a + sec / 2) % sec) - sec / 2, ro = R / Math.cos(d);
      pos.push(ro * Math.cos(a), 17.1, ro * Math.sin(a), R * Math.cos(a), 18.1, R * Math.sin(a));
      if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const b = new THREE.BufferGeometry();
    b.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); b.setIndex(idx); b.computeVertexNormals();
    return b;
  }, []);
  return <mesh geometry={g} material={INSIDE()} receiveShadow />;
};

const JALI = () => mat("tj-jali", () => {
  const t = canvasTex("tj-jali", 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256); g.strokeStyle = "#fffaf0"; g.lineWidth = 10;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      g.beginPath(); g.ellipse(i * 64 + 32, j * 64 + 32, 27, 27, 0, 0, 7); g.stroke();
      g.beginPath(); g.moveTo(i * 64, j * 64); g.lineTo(i * 64 + 64, j * 64 + 64); g.moveTo(i * 64 + 64, j * 64); g.lineTo(i * 64, j * 64 + 64); g.stroke();
    }
  }, [1.5, 0.75]);
  return new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.5, color: "#fff6e6" });
});
const Jali: React.FC = () => {
  const r = 4.3, side = 2 * r * Math.tan(Math.PI / 8);
  return (
    <group>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = Math.PI + (i * Math.PI) / 4, half = i === 0 || i === 4;
        return (
          <group key={i} position={[r * Math.cos(a), 0, r * Math.sin(a)]} rotation-y={-a + Math.PI / 2}>
            <group position-x={half ? (i === 0 ? 1 : -1) * side / 4 : 0} scale-x={half ? 0.5 : 1}>
              <mesh position-y={1.35} material={JALI()} castShadow><planeGeometry args={[side, 1.7]} /></mesh>
              <mesh position-y={0.25} material={PLAIN()} castShadow receiveShadow><boxGeometry args={[side, 0.5, 0.22]} /></mesh>
              <mesh position-y={2.27} material={PLAIN()} castShadow><boxGeometry args={[side, 0.16, 0.24]} /></mesh>
              {[-1, 1].map((k) => <mesh key={k} position={[k * side / 2, 1.25, 0]} material={PLAIN()} castShadow><boxGeometry args={[0.2, 2.5, 0.26]} /></mesh>)}
            </group>
          </group>
        );
      })}
    </group>
  );
};
const Cenotaph: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => (
  <group position={at} scale={s}>
    {[[2.1, 0.35, 3.2, 0.17], [1.5, 0.4, 2.6, 0.55], [1.0, 0.5, 2.1, 1.0], [0.7, 0.25, 1.8, 1.37]].map(([w, h, d, y], i) => (
      <mesh key={i} position-y={y!} material={i === 1 ? std("#c9ab80", 0.5) : PLAIN()} castShadow receiveShadow><boxGeometry args={[w!, h!, d!]} /></mesh>
    ))}
  </group>
);

const Hall: React.FC = () => {
  const oct = (i: number): P2 => { const a = Math.PI + Math.PI / 8 + (i * Math.PI) / 4, r = R / Math.cos(Math.PI / 8); return [r * Math.cos(a), r * Math.sin(a)]; };
  return (
    <group>
      {[0, 1, 2].map((i) => (
        <Wall key={i} a={oct(i)} b={oct(i + 1)} h={17.1} niches={HALLN} m={INSIDE()} rm={RECESS("#c4a272")} band={false} inlay={0.12} />
      ))}
      <Wall a={[-R * Math.cos(TH) * 1.007, R * Math.sin(TH) * 1.007]} b={oct(-1)} h={17.1} niches={[]} m={INSIDE()} band={false} />
      <Wall a={oct(-1)} b={oct(0)} h={17.1} niches={[]} m={INSIDE()} band={false} />
      <Wall a={oct(3)} b={[R, 0]} h={17.1} niches={[]} m={INSIDE()} band={false} />
      {[0, 1, 2].map((i) => {
        const a = oct(i), b = oct(i + 1);
        return [9.1, 16.95].map((y) => (
          <mesh key={`${i}-${y}`} position={[(a[0] + b[0]) / 2 * 0.985, y, (a[1] + b[1]) / 2 * 0.985]} rotation-y={-Math.atan2(b[1] - a[1], b[0] - a[0])} material={std("#c9a876", 0.6)}><boxGeometry args={[7.2, 0.3, 0.2]} /></mesh>
        ));
      })}
      <Squinch />
      <Lathe pts={CEIL} m={INSIDE()} shadow={false} />
      {/* faint ribs so the ceiling reads as a bowl */}
      {Array.from({ length: 15 }, (_, i) => {
        const a = Math.PI - TH + 0.03 + (i / 14) * (Math.PI + TH - 0.06);
        const pts = CEIL.slice(0, -4).map(([r, y]) => new THREE.Vector3(r * 0.99 * Math.cos(a), y - 0.05, r * 0.99 * Math.sin(a)));
        return <mesh key={i} material={std("#cdb082", 0.7)}><tubeGeometry args={[new THREE.CatmullRomCurve3(pts), 30, 0.07, 6]} /></mesh>;
      })}
      <Jali />
      <Cenotaph at={[0.2, 0, -1.6]} />
      <Cenotaph at={[-2.35, 0, -1.6]} s={1.12} />
      {/* the lamp on its chain */}
      <mesh position={[0, 17.2, -2]} material={std("#6d5a3a", 0.5, 0.6)}><cylinderGeometry args={[0.05, 0.05, 13.4, 6]} /></mesh>
      <group position={[0, 9.4, -2]}><Lathe full seg={20} m={GOLD()} pts={[[0, 0], [0.4, 0.15], [0.62, 0.6], [0.35, 1.05], [0.5, 1.4], [0, 1.5]]} /></group>
      <mesh position={[0, 10, -2]} material={glow("#ffdf9a")}><sphereGeometry args={[0.3, 12, 10]} /></mesh>
      <pointLight position={[0, 13, -1]} intensity={52} distance={14} decay={1.7} color="#ffcf8c" />
      <pointLight position={[0, 5, 1]} intensity={26} distance={10} decay={1.7} color="#ffd9a4" />
      {/* visitors */}
      <Human at={[-3.6, 0, 3.6]} yaw={-0.3} shirt="#c2412d" saree pants="#e2b04a" />
      <Human at={[-2.6, 0, 4.2]} yaw={0.4} shirt="#2f6f9f" arm={2.4} />
      <Human at={[5.7, 0, -1.7]} yaw={2.8} shirt="#e0a32e" pants="#3b3a44" />
      <Human at={[6.6, 0, -0.9]} yaw={3.4} shirt="#2c7a5b" saree pants="#c9533a" />
      <Human at={[9.5, 0, 3.4]} yaw={2.4} shirt="#f0ede4" pants="#59463a" />
      <Human at={[3.1, 0, 2.2]} yaw={2} shirt="#7a3f86" saree pants="#e8c45a" />
      <Human at={[4.2, 0, 2.6]} yaw={2.4} shirt="#d8dfe4" pants="#2f4660" arm={2.2} />
      <Human at={[4.9, 0, 2.2]} yaw={2.4} shirt="#e1574a" pants="#2f4660" s={0.68} />
    </group>
  );
};

const LOTUS: P2[] = [[1.5, 0], [2.0, 0.3], [1.7, 0.7], [0.9, 1.1], [0.55, 1.7]];
const FINIAL: P2[] = [[0.55, 0], [0.32, 0.9], [0.95, 1.5], [1.15, 2.1], [0.8, 2.7], [0.25, 3.1], [0.22, 3.6], [0.72, 4.2], [0.72, 4.7], [0.2, 5.3], [0.18, 5.9], [0.46, 6.3], [0.4, 6.8], [0.14, 7.3], [0.1, 9.2], [0, 9.6]];
const Domes: React.FC = () => {
  const petals = useMemo(() => Array.from({ length: 76 }, (_, i) => Math.PI - TH + 0.03 + (i / 75) * (Math.PI + TH - 0.06)), []);
  return (
    <group>
      <Lathe pts={DRUM_OUT} m={MARBLE(10, 1.2)} />
      <Lathe pts={DOME_OUT} m={MARBLE(9, 2.2)} />
      <Lathe pts={VOID} m={DARKVOID()} />
      <Lathe pts={CEIL_UP} m={mat("tj-extrados", () => new THREE.MeshStandardMaterial({ color: "#bfa48a", roughness: 1, side: THREE.DoubleSide, envMapIntensity: 0.5 }))} />
      {petals.map((a) => <mesh key={a} position={[12.5 * Math.cos(a), 34.25, 12.5 * Math.sin(a)]} material={PLAIN()} castShadow><sphereGeometry args={[0.36, 10, 8]} /></mesh>)}
      <group position-y={51.9}><Lathe full m={PLAIN()} pts={LOTUS} /></group>
      <group position-y={53.5}><Lathe full seg={28} m={GOLD()} pts={FINIAL} /></group>
      {/* the finial's crescent */}
      <mesh position={[0, 61.6, 0]} rotation-z={Math.PI * 1.15} material={GOLD()} castShadow><torusGeometry args={[0.75, 0.13, 8, 24, Math.PI * 0.7]} /></mesh>
    </group>
  );
};

/** a roof kiosk: eight columns with arches, a wide eave, a small bulbous dome */
const Chhatri: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    <mesh position-y={0.5} material={PLAIN()} castShadow receiveShadow><cylinderGeometry args={[4.4, 4.4, 1, 8]} /></mesh>
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4 + Math.PI / 8, r = 3.6, w = 2 * r * Math.sin(Math.PI / 8);
      return (
        <React.Fragment key={i}>
          <mesh position={[r * Math.cos(a), 3.4, r * Math.sin(a)]} material={PLAIN()} castShadow><cylinderGeometry args={[0.26, 0.32, 5, 10]} /></mesh>
          <group position={[r * Math.cos(Math.PI / 8) * Math.cos(a + Math.PI / 8), 1, r * Math.cos(Math.PI / 8) * Math.sin(a + Math.PI / 8)]} rotation-y={-a - Math.PI / 8 + Math.PI / 2}>
            <Face s={poly(rect(-w / 2, 0.01, w / 2, 6), [arch(0, w - 0.5, 0.05, 3.4, 5)])} m={PLAIN()} />
          </group>
        </React.Fragment>
      );
    })}
    <group position-y={6.8}><Lathe full seg={48} m={PLAIN()} pts={[[5.3, -0.4], [5.2, -0.15], [3.9, 0.5], [3.7, 1.4], ...spline([[3.7, 1.4], [4.3, 2.8], [3.9, 4.4], [2.3, 6.1], [0.7, 7.2], [0.3, 7.8]], 20)]} /></group>
    <group position-y={14.4} scale={0.36}><Lathe full seg={16} m={GOLD()} pts={FINIAL} /></group>
  </group>
);

const Minaret: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    <Lathe full seg={32} m={MARBLE(3, 5)} pts={[[3.4, 0], [3.3, 1], [2.9, 1.2], [2.65, 12], [2.6, 12.3], [3.7, 13], [3.7, 14], [2.6, 14.1], [2.35, 24], [3.3, 24.8], [3.3, 25.8], [2.3, 25.9], [2.05, 33.6], [3.1, 34.4], [3.1, 35.4], [0, 35.5]]} />
    {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[1.7 * Math.cos(i * Math.PI / 4), 37, 1.7 * Math.sin(i * Math.PI / 4)]} material={PLAIN()} castShadow><cylinderGeometry args={[0.18, 0.2, 3.2, 8]} /></mesh>)}
    <group position-y={38.5}><Lathe full seg={28} m={PLAIN()} pts={[[2.8, -0.2], [2.6, 0.1], [1.9, 0.4], [2.15, 1.4], [1.7, 2.6], [0.7, 3.5], [0.15, 4.1], [0.08, 5.6], [0, 5.7]]} /></group>
  </group>
);

const Grounds: React.FC = () => {
  const floor = () => mat("tj-floor", () => new THREE.MeshStandardMaterial({
    roughness: 0.42,
    map: canvasTex("tj-floor", 512, 512, (g) => {
      g.fillStyle = "#eae2d3"; g.fillRect(0, 0, 512, 512);
      g.strokeStyle = "#a4735a"; g.lineWidth = 9;
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
        const x = i * 256 + 128, y = j * 256 + 128;
        g.beginPath();
        for (let k = 0; k <= 16; k++) { const r = k % 2 ? 62 : 112, a = (k * Math.PI) / 8; g.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); }
        g.stroke();
      }
    }, [22, 22]),
  }));
  const trees = useMemo(() => Array.from({ length: 330 }, (_, i) => ({
    x: -420 + random(`tx${i}`) * 840, z: -330 - random(`tz${i}`) * 120, s: 7 + random(`ts${i}`) * 9, c: ["#5d7a45", "#6c8650", "#4f6d41", "#7b8d57"][i % 4]!,
  })), []);
  const near = useMemo(() => Array.from({ length: 26 }, (_, i) => ({ x: 62 + random(`nx${i}`) * 90, z: -110 + random(`nz${i}`) * 90, s: 5 + random(`ns${i}`) * 4 })), []);
  return (
    <group>
      <mesh position={[0, -3.5, 0]} material={PLAIN()} receiveShadow><boxGeometry args={[97, 6.96, 97]} /></mesh>
      <mesh position={[0, 0, 0]} rotation-x={-Math.PI / 2} material={floor()} receiveShadow><planeGeometry args={[97, 97]} /></mesh>
      {/* the low marble rail along the platform's far edge */}
      <mesh position={[0, 0.6, -48]} material={PLAIN()} castShadow><boxGeometry args={[97, 1.2, 0.4]} /></mesh>
      <mesh position={[48, 0.6, 0]} material={PLAIN()} castShadow><boxGeometry args={[0.4, 1.2, 97]} /></mesh>
      <mesh position={[0, -9, 10]} material={std("#b5694c", 0.9)} receiveShadow><boxGeometry args={[320, 4, 180]} /></mesh>
      {near.map((t, i) => Array.from({ length: 9 }, (_, j) => {
        const q = (n: string) => random(`nb${n}${i}-${j}`) - 0.5, r = t.s * (0.42 + random(`nr${i}-${j}`) * 0.25);
        return <mesh key={`${i}-${j}`} position={[t.x + q("x") * t.s * 1.5, -7 + t.s * (1.1 + q("y") * 1.1), t.z + q("z") * t.s * 1.5]} scale={[r, r * 0.85, r]} material={std(["#4c6b38", "#5b7a40", "#3f5e34", "#688547"][(i + j) % 4]!, 0.95)} castShadow><icosahedronGeometry args={[1, 2]} /></mesh>;
      }))}
      {/* the Yamuna behind, its far bank */}
      <mesh position={[0, -14, -200]} rotation-x={-Math.PI / 2} material={std("#7fa3ad", 0.25, 0.1)}><planeGeometry args={[1400, 260]} /></mesh>
      <mesh position={[0, -13.4, -480]} rotation-x={-Math.PI / 2} material={std("#a39a68", 1)}><planeGeometry args={[1400, 360]} /></mesh>
      <mesh position={[60, -13.6, -235]} rotation-x={-Math.PI / 2} scale={[1, 0.16, 1]} material={std("#d2c29a", 1)}><circleGeometry args={[150, 40]} /></mesh>
      {trees.map((t, i) => <mesh key={i} position={[t.x, -14 + t.s * 0.6, t.z]} scale={[t.s * 1.3, t.s, t.s]} material={std(t.c, 1)}><icosahedronGeometry args={[1, 2]} /></mesh>)}
      <Minaret at={[43.5, 0, -43.5]} /><Minaret at={[-43.5, 0, -43.5]} />
    </group>
  );
};

/** the rest of the kept half: roof, back and side walls, the back and right pishtaqs */
const Body: React.FC = () => {
  const c = WALL - CH;
  const roof = useMemo(() => {
    const n = 48, arc = Array.from({ length: n + 1 }, (_, i): P2 => { const t = -TH + (i / n) * (Math.PI + TH); return [-11.9 * Math.cos(t), 11.9 * Math.sin(t)]; });
    const s = poly([...arc, [WALL, 0], [WALL, c], [c, WALL], [-c, WALL], [-WALL, c], [-WALL, -c]]);
    return s;
  }, [c]);
  return (
    <group>
      <group position-y={ROOF} rotation-x={-Math.PI / 2}><Face s={roof} m={PLAIN()} /></group>
      <Wall a={[c, -WALL]} b={[-c, -WALL]} h={PAR} niches={[]} />
      <Wall a={[-c, -WALL]} b={[-WALL, -c]} h={PAR} niches={CORNER} />
      <Wall a={[WALL, -c]} b={[c, -WALL]} h={PAR} niches={[]} />
      <Wall a={[WALL, 0]} b={[WALL, -c]} h={PAR} niches={[]} />
      <mesh position={[0, PISH / 2, -WALL + 2]} material={MARBLE(4, 5)} castShadow receiveShadow><boxGeometry args={[2 * PW, PISH, PDEPTH]} /></mesh>
      <mesh position={[WALL + 1 - PDEPTH / 2, (PISH + ROOF) / 2, -PW / 2 - 0.02]} material={MARBLE(1, 1)} castShadow receiveShadow><boxGeometry args={[PDEPTH - 0.02, PISH - ROOF, PW]} /></mesh>
      <mesh position={[22.35, 8, -PW / 2]} rotation-y={Math.PI / 2} material={PLAIN()} receiveShadow><planeGeometry args={[PW, 16]} /></mesh>
      <mesh position={[26, 13, -6.7]} material={INSIDE()} receiveShadow><planeGeometry args={[7.2, 26]} /></mesh>
      <Shaft at={[WALL + 1, -PW]} h={PISH + 0.6} /><Shaft at={[c, -WALL]} h={PAR + 0.4} /><Shaft at={[-c, -WALL]} h={PAR + 0.4} />
      <Chhatri at={[-18.3, ROOF, -18.3]} /><Chhatri at={[18.3, ROOF, -18.3]} />
    </group>
  );
};

export const TajCut: React.FC = () => (
  <group><Grounds /><Body /><LeftWing /><Section /><Domes /><Hall /></group>
);
