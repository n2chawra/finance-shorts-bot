/**
 * S-20261222-nb-4 (Story, fact): in Longwa village (Mon district, Nagaland) the India-Myanmar border runs through the
 * house of the Angh, the Konyak chief (Outlook Traveller, from the day file). A Konyak village on its hill ridge at
 * sunrise, mist in the valleys and the hills beyond rolling away: the Angh's long house in the middle, a huge thatched
 * roof sweeping low over dark bamboo walls, its front gable with crossed horns at the ridge and mithun skulls over the
 * door; neighbours' houses (thatch and tin) round it, bamboo and banana, two villagers in the courtyard for size. The
 * border is a bright surveyed line on the ground that runs up the roof over the ridge and on across the far hills.
 * No fence, and nothing says which part of the house is in which country. A small inset of India's official map
 * (flat/india.tsx) marks Longwa. Drawn in one-point perspective (metres in, pixels out), so every piece shares a camera.
 */
import React from "react";

import { BRANDS, Foot, Headline, Scrim, Slide, type SocialItem } from "../kit";
import { IndiaMap, frameOf } from "../../flat/india";
import { useMap } from "../../flat/map";
import { INK, rng, shade } from "../../flat/kit";

const brand = BRANDS["india-maps"];
const KIND = "story" as const;
const W = 1080, H = 1920;
const LONGWA: [number, number] = [95.2, 26.66];
const LINE = "#ffcf3d", LINE_HOT = "#ff7a2f";

// ---- the camera: metres -> pixels ------------------------------------------------------------------------------
type V3 = [number, number, number];
const CAM: V3 = [0, 12, -10];
const PITCH = (14 * Math.PI) / 180, F = 1180, X0 = W / 2, Y0 = 950;
const proj = ([x, y, z]: V3): [number, number] => {
  const dx = x - CAM[0], dy = y - CAM[1], dz = z - CAM[2];
  const zc = dz * Math.cos(PITCH) - dy * Math.sin(PITCH);
  const yc = dy * Math.cos(PITCH) + dz * Math.sin(PITCH);
  return [X0 + (F * dx) / zc, Y0 - (F * yc) / zc];
};
const depth = ([x, y, z]: V3) => Math.hypot(x - CAM[0], y - CAM[1], z - CAM[2]);
const poly = (pts: V3[]) => pts.map((p) => proj(p).map((v) => v.toFixed(1)).join(" ")).join(" ");
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/** A house in its own frame: u along its length, w across, v up; placed at (cx, cz) turned by `yaw`. */
type HouseSpec = { cx: number; cz: number; yaw: number; len: number; wid: number; wall: number; ridge: number; floor: number; porch: number; roof: "thatch" | "tin"; seed: string; chief?: boolean };
const toWorld = (h: HouseSpec) => (u: number, w: number, v: number): V3 => {
  // u runs toward the front (the gable with the door), w to the house's right when you face its front
  const c = Math.cos(h.yaw), s = Math.sin(h.yaw);
  return [h.cx + u * s + w * c, v, h.cz - u * c + w * s];
};

const THATCH = "#c99a4e", THATCH_DARK = "#8a6230", TIN = "#8fa3ad", WALL = "#7a5a3a";

const House: React.FC<{ h: HouseSpec; line?: boolean; light?: number }> = ({ h, line, light = 1 }) => {
  const P = toWorld(h);
  const L = h.len / 2, Wd = h.wid / 2, over = h.roof === "thatch" ? 1.6 : 0.6, eave = h.roof === "thatch" ? h.floor + h.wall * 0.55 : h.floor + h.wall;
  const front = L + h.porch;                                   // the +u end: the front, the roof running out over a porch
  const r = rng(h.seed);
  const roofTop = h.roof === "thatch" ? THATCH : TIN;
  // the roof's front plane (facing the camera), its end section, the walls under it
  const E1 = P(-L - over * 0.6, -Wd - over, eave), E2 = P(front, -Wd - over, eave), R2 = P(front + 0.8, 0, h.ridge), R1 = P(-L - over * 0.3, 0, h.ridge);
  const B2 = P(front, Wd + over, eave);
  const thick = h.roof === "thatch" ? 0.55 : 0.12;
  const wallTopAt = (w: number) => eave + (h.ridge - eave) * (1 - Math.abs(w) / (Wd + over));
  const els: React.ReactNode[] = [];
  // posts and the shadow under the raised floor
  els.push(<polygon key="under" points={poly([P(-L, -Wd, 0), P(L, -Wd, 0), P(L, -Wd, h.floor), P(-L, -Wd, h.floor)])} fill="#2b1d14" opacity={0.85} />);
  for (let u = -L; u <= L + 0.01; u += 2.2) {
    const a = proj(P(u, -Wd, 0)), b = proj(P(u, -Wd, h.floor));
    els.push(<line key={`p${u}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#4a3322" strokeWidth={Math.max(2, 9 * 40 / depth(P(u, -Wd, 0)))} />);
  }
  // the long front wall: bamboo matting, dark under the eave
  const fw = [P(-L, -Wd, h.floor), P(L, -Wd, h.floor), P(L, -Wd, wallTopAt(-Wd)), P(-L, -Wd, wallTopAt(-Wd))];
  els.push(<polygon key="fw" points={poly(fw)} fill={shade(WALL, -0.35)} stroke={INK} strokeWidth={2} />);
  for (let i = 1; i < 14; i++) {
    const k = i / 14, a = proj(lerp3(fw[0]!, fw[1]!, k)), b = proj(lerp3(fw[3]!, fw[2]!, k));
    els.push(<line key={`fwl${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#1d130c" strokeWidth={1.4} opacity={0.5} />);
  }
  // the front end: the gable wall, lit by the low sun, with a door and (the chief's) mithun skulls
  const gw = [P(L, -Wd, h.floor), P(L, Wd, h.floor), P(L, Wd, wallTopAt(Wd)), P(L, 0, h.ridge - 0.4), P(L, -Wd, wallTopAt(-Wd))];
  els.push(<polygon key="gw" points={poly(gw)} fill={shade(WALL, 0.18 * light)} stroke={INK} strokeWidth={3} strokeLinejoin="round" />);
  // woven bamboo: a diagonal weave on the gable
  for (let i = -8; i <= 8; i++) {
    const ww = -Wd + (i + 8) * (h.wid / 16), a = proj(P(L, ww, h.floor)), b = proj(P(L, ww, Math.min(wallTopAt(ww), h.ridge - 0.4) - 0.15));
    els.push(<line key={`gwv${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={shade(WALL, -0.2)} strokeWidth={1.3} opacity={0.6} />);
  }
  for (let j = 1; j < 9; j++) {
    const v = h.floor + j * 0.42;
    const a = proj(P(L, -Wd, v)), b = proj(P(L, Wd, v));
    els.push(<line key={`gwh${j}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={shade(WALL, -0.25)} strokeWidth={1.6} opacity={0.55} />);
  }
  // the door
  const dw = Math.min(1.4, h.wid * 0.16);
  els.push(<polygon key="door" points={poly([P(L, -dw, h.floor), P(L, dw, h.floor), P(L, dw, h.floor + 2.0), P(L, -dw, h.floor + 2.0)])} fill="#1a110b" stroke={INK} strokeWidth={2.5} />);
  // the steps up to it (a log ladder)
  els.push(<polygon key="step" points={poly([P(L + 1.2, -dw, 0), P(L + 1.2, dw, 0), P(L, dw, h.floor), P(L, -dw, h.floor)])} fill="#6b4a2c" stroke={INK} strokeWidth={2} />);
  if (h.chief) {
    // carved posts flanking the door, and a row of mithun skulls with their horns across the gable
    for (const s of [-1, 1]) {
      const a = proj(P(L + 0.05, s * (dw + 0.5), h.floor)), b = proj(P(L + 0.05, s * (dw + 0.5), h.floor + 3.2));
      els.push(<line key={`cp${s}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#3b2717" strokeWidth={13} strokeLinecap="round" />);
      els.push(<line key={`cpl${s}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#9a7046" strokeWidth={5} strokeDasharray="10 7" />);
    }
    for (let i = 0; i < 7; i++) {
      const w = -Wd + 0.9 + i * ((h.wid - 1.8) / 6), v = h.floor + 2.75 + (i % 2) * 0.55;
      const [x, y] = proj(P(L + 0.08, w, v));
      const s = 21;
      els.push(
        <g key={`sk${i}`} transform={`translate(${x} ${y}) skewY(-12)`}>
          <path d={`M${-s * 1.7} ${-s * 0.6} Q ${-s * 1.2} ${-s * 0.2} ${-s * 0.5} ${-s * 0.25} L ${s * 0.5} ${-s * 0.25} Q ${s * 1.2} ${-s * 0.2} ${s * 1.7} ${-s * 0.6}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <path d={`M${-s * 1.7} ${-s * 0.6} Q ${-s * 1.2} ${-s * 0.2} ${-s * 0.5} ${-s * 0.25} L ${s * 0.5} ${-s * 0.25} Q ${s * 1.2} ${-s * 0.2} ${s * 1.7} ${-s * 0.6}`} fill="none" stroke="#2a2420" strokeWidth={4.5} strokeLinecap="round" />
          <path d={`M${-s * 0.55} ${-s * 0.4} L ${s * 0.55} ${-s * 0.4} L ${s * 0.3} ${s * 0.9} L ${-s * 0.3} ${s * 0.9} Z`} fill="#efe6d2" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          <circle cx={-s * 0.2} cy={0} r={2.6} fill={INK} /><circle cx={s * 0.2} cy={0} r={2.6} fill={INK} />
        </g>,
      );
    }
  }
  // the roof's end: the underside in deep shade where it runs out over the porch, then the thatch's cut edge
  els.push(<polygon key="soffit" points={poly([P(L, -Wd - over, eave), E2, R2, B2, P(L, Wd + over, eave), P(L, 0, h.ridge)])} fill="#1e140d" opacity={0.75} />);
  const edge = [E2, R2, B2];
  const tw = Math.max(6, thick * 1180 / depth(R2));
  els.push(<polyline key="endEdge" points={poly(edge)} fill="none" stroke={h.roof === "thatch" ? THATCH_DARK : shade(TIN, -0.3)} strokeWidth={tw + 4} strokeLinejoin="round" />);
  if (h.roof === "thatch") {
    // the cut ends of the straw along the thatch's edge
    els.push(<polyline key="endStraw" points={poly(edge)} fill="none" stroke={shade(THATCH, 0.1)} strokeWidth={tw * 0.75} strokeDasharray="3 3" strokeLinejoin="round" />);
  }
  // the roof's front plane
  els.push(<polygon key="roof" points={poly([E1, E2, R2, R1])} fill={roofTop} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />);
  // its texture: thatch strands running down the slope (or tin's corrugations), lighter where the sun catches it
  const n = h.roof === "thatch" ? 110 : 46;
  for (let i = 0; i <= n; i++) {
    const k = i / n, a = proj(lerp3(R1, R2, k)), b = proj(lerp3(E1, E2, k + (h.roof === "thatch" ? (r() - 0.5) * 0.006 : 0)));
    const tone = h.roof === "thatch" ? (r() < 0.5 ? shade(THATCH, -0.22) : shade(THATCH, 0.22)) : (i % 2 ? shade(TIN, -0.18) : shade(TIN, 0.15));
    els.push(<line key={`t${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={tone} strokeWidth={h.roof === "thatch" ? 2.2 : 2.6} opacity={0.85} />);
  }
  if (h.roof === "thatch") {
    // bamboo battens tying the thatch down, and the ragged eave
    for (const k of [0.3, 0.62]) {
      const a = proj(lerp3(R1, E1, k)), b = proj(lerp3(R2, E2, k));
      els.push(<line key={`bt${k}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={THATCH_DARK} strokeWidth={3} opacity={0.7} />);
    }
    const pts: string[] = [];
    const m = 70;
    for (let i = 0; i <= m; i++) {
      const [x, y] = proj(lerp3(E1, E2, i / m));
      pts.push(`${x.toFixed(1)},${(y + (i % 2 ? 9 + r() * 6 : 0) * (34 / depth(E1)) * 1.6).toFixed(1)}`);
    }
    els.push(<polyline key="rag" points={pts.join(" ")} fill="none" stroke={THATCH_DARK} strokeWidth={5} strokeLinejoin="round" />);
    // a soft sunlit sheen across the slope
  }
  // the ridge cap and, at the front, the crossed horns of a Konyak house
  const [ra, rb] = [proj(R1), proj(R2)];
  els.push(<line key="ridge" x1={ra[0]} y1={ra[1]} x2={rb[0]} y2={rb[1]} stroke={h.roof === "thatch" ? "#5e4122" : shade(TIN, -0.4)} strokeWidth={Math.max(5, 0.5 * 1180 / depth(R2))} strokeLinecap="round" />);
  if (h.roof === "thatch") {
    const sz = (h.chief ? 1.7 : 1.1) * 1180 / depth(R2);
    for (const s of [-1, 1]) {
      const d = `M${rb[0]} ${rb[1] + sz * 0.3} q ${s * sz * 0.15} ${-sz * 0.7} ${s * sz * 0.65} ${-sz * 1.05}`;
      els.push(<path key={`hn${s}`} d={d} fill="none" stroke={INK} strokeWidth={sz * 0.2 + 3} strokeLinecap="round" />);
      els.push(<path key={`hnl${s}`} d={d} fill="none" stroke="#6b4a2c" strokeWidth={sz * 0.2} strokeLinecap="round" />);
    }
  }
  // the border, where it crosses this house: up the middle of the gable through the doorway, then all along the ridge
  if (line) {
    const g0 = proj(P(front + 1.4, 0, 0)), g1 = proj(P(L, 0, h.floor)), g2 = proj(P(L, 0, h.ridge - 0.4));
    const segs: [number, number][][] = [[g0, g1, g2], [proj(R2), proj(R1)]];
    els.push(
      <g key="border">
        {segs.map((s, i) => {
          const pts = s.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
          return (
            <g key={i}>
              <polyline points={pts} fill="none" stroke={LINE_HOT} strokeWidth={34} strokeOpacity={0.3} strokeLinecap="round" strokeLinejoin="round" />
              <polyline points={pts} fill="none" stroke={INK} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
              <polyline points={pts} fill="none" stroke={LINE} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
              <polyline points={pts} fill="none" stroke="#ffffff" strokeWidth={3} strokeDasharray="12 10" strokeLinejoin="round" />
            </g>
          );
        })}
      </g>,
    );
  }
  return <g>{els}</g>;
};

// ---- the land ---------------------------------------------------------------------------------------------------
/** A hill ridge as a filled silhouette across the frame: `top` its height (px) at the middle, `amp` how much it
 * rolls, `trees` a fringe of tree crowns along its crest (px); mist pooling in the valley at its foot. */
const Ridge: React.FC<{ top: number; amp: number; seed: string; fill: string; mist?: string; trees?: number; base?: number }> = ({ top, amp, seed, fill, mist, trees = 0, base = 1500 }) => {
  const r = rng(seed), ph = [r() * 6, r() * 6, r() * 6];
  const pts: string[] = [];
  for (let x = -20; x <= W + 20; x += 6) {
    const tree = trees ? -trees * Math.abs(Math.sin(x / (trees * 0.9) + ph[2]! * 3)) * (0.6 + 0.4 * Math.sin(x / 33 + ph[1]!)) : 0;
    const y = top + amp * (0.55 * Math.sin(x / 230 + ph[0]!) + 0.3 * Math.sin(x / 107 + ph[1]!) + 0.15 * Math.sin(x / 47 + ph[2]!)) + tree;
    pts.push(`${x},${y.toFixed(1)}`);
  }
  const id = `m${seed}`;
  return (
    <g>
      {mist ? <defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1={top - amp * 0.3} x2="0" y2={top + amp * 1.6 + 90}><stop offset="0" stopColor={mist} stopOpacity={0} /><stop offset="0.6" stopColor={mist} stopOpacity={0.75} /><stop offset="1" stopColor={mist} stopOpacity={0.97} /></linearGradient></defs> : null}
      <polygon points={`-20,${base} ${pts.join(" ")} ${W + 20},${base}`} fill={fill} />
      {mist ? <rect x={0} y={top - amp} width={W} height={base - top + amp} fill={`url(#${id})`} /> : null}
    </g>
  );
};

/** A clump of bamboo: culms arching out from one root at `at` (px), `h` tall, feathery leaves along their tops. */
const Bamboo: React.FC<{ at: [number, number]; h: number; seed: string; flip?: boolean }> = ({ at: [x, y], h, seed, flip }) => {
  const r = rng(seed);
  return (
    <g>
      {Array.from({ length: 11 }, (_, i) => {
        const lean = ((i - 5) / 5) * 0.6 + (flip ? -0.2 : 0.2), len = h * (0.7 + r() * 0.35);
        const ex = x + Math.sin(lean) * len * 1.1, ey = y - Math.cos(lean) * len * 0.9;
        const mx = x + Math.sin(lean) * len * 0.25, my = y - len * 0.7;
        const at = (k: number) => [(1 - k) * (1 - k) * x + 2 * (1 - k) * k * mx + k * k * ex, (1 - k) * (1 - k) * y + 2 * (1 - k) * k * my + k * k * ey] as const;
        return (
          <g key={i}>
            <path d={`M${x} ${y} Q ${mx} ${my} ${ex} ${ey}`} fill="none" stroke="#3f5a22" strokeWidth={6} />
            <path d={`M${x} ${y} Q ${mx} ${my} ${ex} ${ey}`} fill="none" stroke="#7a9a3c" strokeWidth={2.5} strokeDasharray="26 4" />
            {Array.from({ length: 10 }, (_, j) => {
              const k = 0.4 + j * 0.065, [px, py] = at(k), s = j % 2 ? 1 : -1;
              return <path key={j} d={`M${px} ${py} q ${s * 16} ${4} ${s * 34} ${16 + r() * 8}`} fill="none" stroke={j % 3 ? "#6c9638" : "#4f7a2a"} strokeWidth={7} strokeLinecap="round" />;
            })}
          </g>
        );
      })}
    </g>
  );
};

/** A banana plant at `at` (px), `h` tall: a pale trunk and broad drooping leaves with a midrib, one torn. */
const Banana: React.FC<{ at: [number, number]; h: number; flip?: boolean }> = ({ at: [x, y], h, flip }) => {
  const top = y - h * 0.5;
  return (
    <g transform={flip ? `translate(${2 * x} 0) scale(-1 1)` : undefined}>
      <path d={`M${x - h * 0.05} ${y} L ${x - h * 0.03} ${top} L ${x + h * 0.03} ${top} L ${x + h * 0.05} ${y} Z`} fill="#8f9a55" stroke={INK} strokeWidth={3} />
      {[-62, -28, 8, 40, 72].map((a, i) => {
        const rad = (a * Math.PI) / 180, len = h * (0.55 + (i % 2) * 0.1);
        const ex = x + Math.sin(rad) * len, ey = top - Math.cos(rad) * len * 0.25 + len * 0.35;
        const cx = x + Math.sin(rad) * len * 0.45, cy = top - len * 0.5;
        const w = h * 0.14;
        return (
          <g key={i}>
            <path d={`M${x} ${top} Q ${cx} ${cy - w} ${ex} ${ey} Q ${cx + w * 0.6} ${cy + w * 1.4} ${x} ${top} Z`} fill={i % 2 ? "#5d9636" : "#79ae45"} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
            <path d={`M${x} ${top} Q ${cx} ${cy + w * 0.2} ${ex} ${ey}`} fill="none" stroke="#c8d98a" strokeWidth={2} />
          </g>
        );
      })}
    </g>
  );
};

/** A villager standing at a ground point (metres), `tall` metres, in a Konyak red-and-black shawl. */
const Person: React.FC<{ at: [number, number]; tall?: number; shawl?: string; facing?: 1 | -1 }> = ({ at: [x, z], tall = 1.65, shawl = "#b8322a", facing = 1 }) => {
  const [fx, fy] = proj([x, 0, z]);
  const top = proj([x, tall, z]);
  const u = (fy - top[1]) / 10;
  return (
    <g transform={`translate(${fx} ${fy}) scale(${facing} 1)`}>
      <ellipse cx={u * 2} cy={0} rx={u * 2.8} ry={u * 0.5} fill="#000" opacity={0.3} />
      <rect x={-u * 1.0} y={-u * 4.6} width={u * 0.85} height={u * 4.6} rx={u * 0.3} fill="#2b2622" stroke={INK} strokeWidth={2} />
      <rect x={u * 0.15} y={-u * 4.6} width={u * 0.85} height={u * 4.6} rx={u * 0.3} fill="#2b2622" stroke={INK} strokeWidth={2} />
      <path d={`M${-u * 1.6} ${-u * 4.0} L ${-u * 1.35} ${-u * 8.1} Q 0 ${-u * 8.8} ${u * 1.35} ${-u * 8.1} L ${u * 1.6} ${-u * 4.0} Z`} fill={shawl} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <path d={`M${-u * 1.5} ${-u * 4.9} L ${u * 1.5} ${-u * 4.9}`} stroke="#141010" strokeWidth={u * 0.55} />
      <path d={`M${-u * 1.42} ${-u * 6.3} L ${u * 1.42} ${-u * 6.3}`} stroke="#f2eadb" strokeWidth={u * 0.22} />
      <circle cx={0} cy={-u * 9.1} r={u * 0.95} fill="#8a5a3c" stroke={INK} strokeWidth={2.5} />
      <path d={`M${-u * 0.98} ${-u * 9.3} Q 0 ${-u * 10.6} ${u * 0.98} ${-u * 9.3}`} fill="#1a1414" />
    </g>
  );
};

// ---- the scene --------------------------------------------------------------------------------------------------
/** The chief's house, its front gable turned toward us and a little to the right. */
const CHIEF: HouseSpec = { cx: -2, cz: 24, yaw: (27 * Math.PI) / 180, len: 24, wid: 9, wall: 2.2, ridge: 8.8, floor: 0.9, porch: 1.8, roof: "thatch", seed: "angh", chief: true };
/** The border runs along the chief's house: its middle line w = 0, from the courtyard through the door and the ridge. */
const onLine = (u: number, v = 0): V3 => toWorld(CHIEF)(u, 0, v);
const NEIGHBOURS: HouseSpec[] = [
  { cx: -24, cz: 44, yaw: (55 * Math.PI) / 180, len: 13, wid: 7, wall: 2, ridge: 6.2, floor: 0.8, porch: 1.5, roof: "tin", seed: "n1" },
  { cx: 19, cz: 46, yaw: (10 * Math.PI) / 180, len: 14, wid: 7, wall: 2, ridge: 6.6, floor: 0.8, porch: 2, roof: "thatch", seed: "n2" },
  { cx: 30, cz: 34, yaw: (25 * Math.PI) / 180, len: 11, wid: 6.5, wall: 2, ridge: 5.6, floor: 0.8, porch: 1.5, roof: "tin", seed: "n3" },
];

/** The village terrace: grass to the ridge's edge behind the houses, the packed-earth courtyard in front of the chief's. */
const Ground: React.FC = () => {
  const edge = proj([0, 0, 75])[1];
  const P = toWorld(CHIEF), rg = rng("grass");
  return (
    <g>
      <defs>
        <linearGradient id="earth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7d9a4a" />
          <stop offset="0.4" stopColor="#6e8a3e" />
          <stop offset="1" stopColor="#4d5e2a" />
        </linearGradient>
        <radialGradient id="yard" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#c49a68" />
          <stop offset="0.7" stopColor="#b48a58" />
          <stop offset="1" stopColor="#b48a58" stopOpacity={0} />
        </radialGradient>
      </defs>
      <path d={`M-20 ${edge + 14} Q 280 ${edge - 8} 560 ${edge + 2} T 1100 ${edge + 6} L 1100 ${H} L -20 ${H} Z`} fill="url(#earth)" />
      <polygon points={poly([P(-14, -9, 0), P(18, -11, 0), P(30, -8, 0), P(30, 9, 0), P(18, 11, 0), P(-14, 9, 0)])} fill="#b48a58" opacity={0.9} />
      {/* stones and tufts of grass on the yard's edge */}
      {Array.from({ length: 60 }, (_, i) => {
        const x = rg() * W, y = edge + 30 + rg() * (H - edge - 30), k = 0.6 + ((y - edge) / (H - edge)) * 1.6;
        const blades = [-9, -4, 0, 5, 10].map((dx) => `M${x + dx * k * 0.4} ${y} q ${dx * k * 0.3} ${-12 * k} ${dx * k} ${-(16 + Math.abs(dx)) * k}`).join(" ");
        return <path key={i} d={blades} fill="none" stroke={i % 2 ? "#5d7a30" : "#88a44c"} strokeWidth={2.2 * k} strokeLinecap="round" opacity={0.75} />;
      })}
    </g>
  );
};

/** The border on the ground: from the frame's bottom up the courtyard to the chief's door, a bright surveyed line. */
const GroundLine: React.FC = () => {
  const a = proj(onLine(CHIEF.len / 2 + 28)), b = proj(onLine(CHIEF.len / 2 + CHIEF.porch + 1.4));
  return (
    <g>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={LINE_HOT} strokeWidth={70} strokeOpacity={0.22} strokeLinecap="round" />
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={26} />
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={LINE} strokeWidth={18} />
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#ffffff" strokeWidth={4} strokeDasharray="24 18" />
    </g>
  );
};

/** The border running on from the back of the house across the hills, toward its vanishing point, thinning as it goes. */
const FarLine: React.FC = () => {
  const from = proj(onLine(-CHIEF.len / 2 - 0.3, CHIEF.ridge)), vp = proj(onLine(-6000, -300));
  const segs = 16;
  return (
    <g>
      {Array.from({ length: segs }, (_, i) => {
        const k0 = Math.pow(i / segs, 0.8), k1 = Math.pow((i + 0.62) / segs, 0.8);
        const x0 = from[0] + (vp[0] - from[0]) * k0, y0 = from[1] + (vp[1] - from[1]) * k0;
        const x1 = from[0] + (vp[0] - from[0]) * k1, y1 = from[1] + (vp[1] - from[1]) * k1;
        const w = 8 * (1 - i / segs) + 2.5;
        return <g key={i}><line x1={x0} y1={y0} x2={x1} y2={y1} stroke={LINE_HOT} strokeWidth={w * 2.8} strokeOpacity={0.3} strokeLinecap="round" /><line x1={x0} y1={y0} x2={x1} y2={y1} stroke={LINE} strokeWidth={w} strokeLinecap="round" /></g>;
      })}
    </g>
  );
};

const Art: React.FC = () => {
  const order = [...NEIGHBOURS].sort((a, b) => depth([b.cx, 0, b.cz]) - depth([a.cx, 0, a.cz]));
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5f7fb5" />
          <stop offset="0.22" stopColor="#c9a3b4" />
          <stop offset="0.42" stopColor="#ffc9a0" />
        </linearGradient>
        <radialGradient id="sun" cx="0.22" cy="0.17" r="0.5">
          <stop offset="0" stopColor="#fff7da" stopOpacity={1} />
          <stop offset="0.06" stopColor="#ffe6a8" stopOpacity={0.95} />
          <stop offset="0.25" stopColor="#ffc884" stopOpacity={0.45} />
          <stop offset="1" stopColor="#ffb070" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="warm" x1="0" y1="0" x2="1" y2="0.7">
          <stop offset="0" stopColor="#ffb35c" stopOpacity={0.26} />
          <stop offset="0.6" stopColor="#ffb35c" stopOpacity={0.03} />
          <stop offset="1" stopColor="#1a2a44" stopOpacity={0.2} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#sky)" />
      <rect width={W} height={H * 0.62} fill="url(#sun)" />
      {/* clouds of the morning, low and long */}
      {[[220, 150, 260], [760, 110, 200], [560, 230, 320]].map(([x, y, w], i) => (
        <g key={i} opacity={0.55}><ellipse cx={x} cy={y} rx={w} ry={16} fill="#ffe7cf" /><ellipse cx={x! + w! * 0.25} cy={y! - 12} rx={w! * 0.45} ry={14} fill="#fff1e0" /></g>
      ))}
      {/* the hills of the border country, ridge behind ridge, mist in every valley */}
      <Ridge top={430} amp={70} seed="r1" fill="#a497bd" mist="#fde6cf" />
      <Ridge top={540} amp={75} seed="r2" fill="#8a86ad" mist="#fde9d4" trees={5} />
      <Ridge top={650} amp={60} seed="r3" fill="#6c7d9f" mist="#f8e8d6" trees={7} />
      <Ridge top={760} amp={45} seed="r4" fill="#56717d" mist="#f1e6d8" trees={10} />
      <FarLine />
      <Ground />
      {order.map((h) => <House key={h.seed} h={h} light={0.7} />)}
      <Bamboo at={[-10, 1010]} h={360} seed="b1" />
      <House h={CHIEF} line />
      <GroundLine />
      <Bamboo at={[1050, 1060]} h={460} seed="b2" flip />
      {[[CHIEF.len / 2 + 4.6, -3.4, 1.65, "#b8322a", 1], [CHIEF.len / 2 + 4.2, -2.3, 1.15, "#2a2a2a", -1]].map(([u, w, t, c, f], i) => {
        const [x, , z] = toWorld(CHIEF)(u as number, w as number, 0);
        return <Person key={i} at={[x, z]} tall={t as number} shawl={c as string} facing={f as 1 | -1} />;
      })}
      <rect width={W} height={H} fill="url(#warm)" />
    </svg>
  );
};

/** The inset: India's official map on a paper card, Nagaland in the accent, a pin on Longwa. */
const IW = 330, IH = 380;
const IF = frameOf(["India"], IW, IH, 16);
const Pin: React.FC = () => {
  const { proj: p } = useMap();
  const [x, y] = p(LONGWA)!;
  return (
    <g>
      <circle cx={x} cy={y} r={26} fill="none" stroke={LINE_HOT} strokeWidth={5} />
      <circle cx={x} cy={y} r={9} fill={LINE_HOT} stroke={INK} strokeWidth={3} />
    </g>
  );
};
const Inset: React.FC = () => (
  <div style={{ position: "absolute", left: W - 70 - IW - 20, top: 270, width: IW + 20, padding: 10, background: brand.paper, borderRadius: 24, boxShadow: "0 12px 30px rgba(0,0,0,.35)" }}>
    <svg width={IW} height={IH} viewBox={`0 0 ${IW} ${IH}`} style={{ display: "block", borderRadius: 16 }}>
      <IndiaMap w={IW} h={IH} frame={IF} dim={0.45} sheet="#f4ecdb" states={{ Nagaland: { fill: brand.accent } }}>
        <Pin />
      </IndiaMap>
    </svg>
    <div data-text style={{ fontSize: 36, fontWeight: 800, color: INK, textAlign: "center", lineHeight: 1.2, padding: "8px 0 4px" }}>लोंगवा, नागालैंड</div>
  </div>
);

/** A label on a card with a stem down to a point of the scene. */
const Label: React.FC<{ to: [number, number]; x: number; y: number; text: React.ReactNode; bg?: string }> = ({ to, x, y, text, bg = brand.paper }) => (
  <>
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <line x1={x} y1={y} x2={to[0]} y2={to[1]} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <line x1={x} y1={y} x2={to[0]} y2={to[1]} stroke="#ffffff" strokeWidth={4} strokeLinecap="round" />
      <circle cx={to[0]} cy={to[1]} r={11} fill="#ffffff" stroke={INK} strokeWidth={4} />
    </svg>
    <div data-text style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", whiteSpace: "nowrap", textAlign: "center", background: bg, color: INK, fontSize: 42, fontWeight: 800, lineHeight: 1.2, padding: "12px 24px", borderRadius: 16, border: `4px solid ${INK}`, boxShadow: "0 8px 20px rgba(0,0,0,.35)" }}>{text}</div>
  </>
);

const HOUSE_PT = proj(toWorld(CHIEF)(-2, -3.6, 5.6));
const LINE_PT = proj(onLine(CHIEF.len / 2 + 5.5));

const Story: React.FC = () => (
  <Slide kind={KIND} art={<Art />} bg="#6d8fc0">
    <Scrim bottom={600} color="20,14,10" />
    <Inset />
    <Label to={HOUSE_PT} x={270} y={560} text="आंग (मुखिया) का घर" />
    <Label to={LINE_PT} x={900} y={1170} text={<>भारत–म्यांमार<br />सीमा</>} bg={LINE} />
    <Headline kind={KIND} bottom={410} size={78} accent={LINE}><span style={{ lineHeight: 1.42 }}>मुखिया के घर के <b style={{ whiteSpace: "nowrap" }}>बीच से</b> गुज़रती है सीमा</span></Headline>
    <Foot kind={KIND} brand={brand} source="स्रोत: Outlook Traveller" />
  </Slide>
);

const item: SocialItem = { channel: "india-maps", kind: KIND, slides: [Story] };
export default item;
