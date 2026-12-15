// chip: the data-centre models this video's beats share (copied from L-20261208-21's kit, drawn generically). An illustration, not to scale.
// - Package: a Blackwell-style GPU package: two reticle-sized dies side by side on one shared base (interposer),
//   joined along their inner edges; memory stacks along the top and bottom edges (two per die per edge, where each
//   die's memory controllers sit); capacitors on the green substrate.
// - ColdPlate, Tray: a liquid-cooled compute tray: two boards, each with one CPU and two GPUs under cold plates,
//   coolant tubes to quick-disconnects at the front.
// - Rack: a rack-scale system laid out like NVIDIA's: power shelves top and bottom, compute trays above and below,
//   NVLink switch trays in the middle, a spine of cable bundles down the back, coolant manifolds at the back corners.
// - HallRacks: a data-centre hall of low-detail racks in two rows, coolant pipes overhead.
// No figures in here: every figure comes from params.fig.
import React from "react";
import { Block, canvasTexture, glow, mat, pcbTexture, rnd, TECH, Top, type V3 } from "../../three/index";
import { Beam, Dots, Outline, q } from "./kit";

type Group = React.JSX.IntrinsicElements["group"];
export const GREEN = "#5ad17a"; // the lit accents of working chips
export const COOL = "#3fa9ff";

// ------------------------------------------------------------------ textures
/** A die's floorplan seen from above: a grid of repeated processor blocks, a cache band across the middle,
 * memory-controller strips along the top and bottom edges and the die-to-die link pads along the inner edge
 * (`inner` = which side faces the other die). */
export function dieFloorTexture(inner: "left" | "right", lit = 0) {
  const L = Math.round(q(lit, 10) * 10);
  return canvasTexture(`L1521-die-${inner}-${L}`, 512, 640, (g) => {
    const w = 512, h = 640;
    g.fillStyle = "#1a2140"; g.fillRect(0, 0, w, h);
    const ix = inner === "right" ? w - 26 : 0;
    // link pads along the inner edge
    g.fillStyle = "#c9a96a";
    for (let y = 30; y < h - 30; y += 9) g.fillRect(ix + 6, y, 14, 5);
    // memory controller strips top and bottom
    g.fillStyle = "#8a7448"; g.fillRect(30, 6, w - 60, 22); g.fillRect(30, h - 28, w - 60, 22);
    // processor blocks: 6 columns x 10 rows, a cache band in the middle
    const x0 = inner === "right" ? 20 : 42, cols = 6, bw = (w - 64) / cols;
    for (let r = 0; r < 10; r++) {
      const y = 40 + r * 50 + (r >= 5 ? 60 : 0);
      for (let c = 0; c < cols; c++) {
        const x = x0 + c * bw;
        const v = rnd("blk", r * 9 + c);
        g.fillStyle = `rgb(${46 + 30 * v + L * 8},${62 + 30 * v + L * 10},${120 + 40 * v + L * 10})`;
        g.fillRect(x + 3, y + 3, bw - 6, 44);
        g.fillStyle = "rgba(255,255,255,0.08)";
        g.fillRect(x + 8, y + 8, bw - 16, 10); g.fillRect(x + 8, y + 24, (bw - 16) * 0.6, 8);
        g.fillStyle = `rgba(118,185,0,${0.25 + 0.06 * L})`; g.fillRect(x + bw - 18, y + 30, 8, 8);
      }
    }
    // cache band
    g.fillStyle = "#2c3a63"; g.fillRect(x0, 292, cols * bw, 52);
    g.strokeStyle = "rgba(160,190,255,0.25)"; g.lineWidth = 1;
    for (let x = x0; x < x0 + cols * bw; x += 8) { g.beginPath(); g.moveTo(x, 294); g.lineTo(x, 342); g.stroke(); }
  });
}

/** The phone's chat screen: a question typing in a bubble (`chars` of `text`), then `lines` answer lines streaming. */
export function chatTexture(text: string, chars: number, lines: number, caret: boolean) {
  return canvasTexture(`L1521-chat-${chars}-${lines}-${caret ? 1 : 0}-${text.length}`, 600, 1240, (g) => {
    g.fillStyle = "#0b0f19"; g.fillRect(0, 0, 600, 1240);
    g.fillStyle = "#151b2b"; g.fillRect(0, 0, 600, 110);
    g.fillStyle = "#cfd8ea"; g.font = "600 38px Poppins, sans-serif"; g.fillText("AI chat", 40, 72);
    g.fillStyle = GREEN; g.beginPath(); g.arc(540, 58, 16, 0, Math.PI * 2); g.fill();
    // the question bubble
    const shown = text.slice(0, chars);
    if (chars > 0) {
      g.font = "500 36px Poppins, sans-serif";
      const words = shown.split(" "); const rows: string[] = []; let cur = "";
      for (const wd of words) { const t = cur ? cur + " " + wd : wd; if (g.measureText(t).width > 400) { rows.push(cur); cur = wd; } else cur = t; }
      rows.push(cur);
      const bh = 40 + rows.length * 48;
      g.fillStyle = "#2f6fdc"; g.beginPath(); g.roundRect(110, 170, 450, bh, 28); g.fill();
      g.fillStyle = "#ffffff"; rows.forEach((r, i) => g.fillText(r, 136, 222 + i * 48));
    }
    // answer lines
    for (let i = 0; i < lines; i++) {
      const y = 380 + i * 62;
      const wd = i % 4 === 3 ? 260 : 420 + 60 * rnd("ans", i);
      g.fillStyle = "#1c2336"; g.beginPath(); g.roundRect(40, y - 12, wd + 30, 50, 14); g.fill();
      g.fillStyle = "#aeb9cf"; g.fillRect(55, y + 6, wd, 14);
    }
    // the input box
    g.fillStyle = "#151b2b"; g.beginPath(); g.roundRect(30, 1120, 540, 84, 40); g.fill();
    if (caret) { g.fillStyle = "#ffffff"; g.fillRect(70, 1140, 4, 44); }
  });
}

// ------------------------------------------------------------------ the package
export const PKG = { dw: 1.3, dd: 1.6, gap: 0.03, top: 0.255, hbm: [0.52, 0.6] as [number, number] } as const;
export const dieX = (s: -1 | 1, part = 0) => s * (PKG.dw / 2 + PKG.gap / 2 + part * 0.22);
/** the 8 memory stacks: [x, z] centres, two per die per edge */
export const HBM: [number, number][] = [-1, 1].flatMap((s) => [-1, 1].flatMap((e) => [-1, 1].map((k) => [dieX(s as -1 | 1) + k * 0.33, e * (PKG.dd / 2 + 0.38)] as [number, number])));

export type PackageProps = Group & {
  lit?: number; seam?: number; part?: number; mem?: number; memPick?: number; memOpen?: number; wires?: number;
  one?: number; grow?: number; lift?: number; dieLift?: number; pickDie?: number; red?: number; base?: boolean; beads?: number; f?: number;
};
/** The GPU package, centred on the origin, the base on y = 0; the dies' top at PKG.top. */
export const Package: React.FC<PackageProps> = ({ lit = 0.3, seam = 0, part = 0, mem = 0, memPick = -1, memOpen = 0, wires = 0, one = 0, grow = 0, lift = 0, dieLift = 0, pickDie = 0, red = 0, base = true, beads = 0, f = 0, ...g }) => {
  const sub = pcbTexture("L1521-sub", "map", "#183528", 512);
  const yI = 0.14, yD = yI + 0.04 + lift * 0.9;
  return (
    <group {...g}>
      {base && <>
        {/* green substrate with its capacitors */}
        <mesh material={mat("clay", "#1b3a2a", { roughness: 0.55 })} position={[0, 0.06, 0]}><boxGeometry args={[5.0, 0.12, 4.2]} /></mesh>
        <Top w={4.9} d={4.1} y={0.121} map={sub} metal={0.1} />
        {Array.from({ length: 36 }, (_, i) => {
          const side = i % 4, t = Math.floor(i / 4) / 8 - 0.5;
          const x = side < 2 ? t * 4.4 : (side === 2 ? -2.25 : 2.25), z = side < 2 ? (side === 0 ? -1.85 : 1.85) : t * 3.4;
          return <mesh key={i} position={[x, 0.15, z]} material={mat("brushed", "#b8a27a")}><boxGeometry args={[0.12, 0.06, 0.07]} /></mesh>;
        })}
        {/* the shared base (interposer) */}
        <mesh material={mat("silicon", "#4a5060", { roughness: 0.35 })} position={[0, yI, 0]}><boxGeometry args={[3.5, 0.04, 3.4]} /></mesh>
        {wires > 0.02 && HBM.map(([x, z], i) => Array.from({ length: 6 }, (_, j) => {
          const xx = x + (j - 2.5) * 0.07;
          const z0 = z > 0 ? z - PKG.hbm[1] / 2 : z + PKG.hbm[1] / 2, z1 = z > 0 ? PKG.dd / 2 - 0.05 : -PKG.dd / 2 + 0.05;
          return <Beam key={`${i}-${j}`} a={[xx, yI + 0.024, z0]} b={[xx, yI + 0.024, z0 + (z1 - z0) * q(wires)]} r={0.006} color={TECH.amber} o={0.9} />;
        }))}
      </>}
      {/* the two dies */}
      {([-1, 1] as const).map((s) => {
        const up = (pickDie === s ? dieLift : 0) * 0.35;
        const L = q(Math.max(lit, red * 0.2), 10);
        return (
          <group key={s} position={[dieX(s, part), yD + up, 0]}>
            <Block size={[PKG.dw, 0.07, PKG.dd]} radius={0.006} material={mat("silicon", red > 0.3 ? "#5a2a30" : undefined)} />
            <Top w={PKG.dw * 0.985} d={PKG.dd * 0.985} y={0.036} map={dieFloorTexture(s < 0 ? "right" : "left", L)} emissive="#ffffff" emissiveIntensity={L * 0.8} metal={0.5} />
          </group>
        );
      })}
      {/* the seam between the dies */}
      {seam > 0.02 && <Beam a={[0, yD + 0.05, -PKG.dd / 2]} b={[0, yD + 0.05, PKG.dd / 2]} r={0.012 + 0.008 * seam} color={GREEN} o={q(seam)} />}
      {/* beads crossing the seam */}
      {beads > 0.02 && <Dots pts={Array.from({ length: 24 }, (_, i) => {
        const z = (rnd("sb", i) - 0.5) * PKG.dd * 0.9, dir = i % 2 ? 1 : -1;
        const u = (((f * 0.03) + rnd("sb", i + 50)) % 1);
        return [dir * (u - 0.5) * 1.4, yD + 0.08, z] as V3;
      })} color={GREEN} size={0.08} o={q(beads)} />}
      {/* memory stacks */}
      {HBM.map(([x, z], i) => {
        const open = i === memPick ? memOpen : 0;
        const k = q(Math.max(mem * (memPick < 0 || i === memPick ? 1 : 0.4), 0), 10);
        return (
          <group key={i} position={[x, yI + 0.02 + lift * 0.9, z]}>
            {Array.from({ length: 9 }, (_, j) => (
              <mesh key={j} position={[0, 0.006 + j * (0.011 + open * 0.09), 0]} material={mat("silicon", j === 0 ? "#3b3f4a" : "#55596a", { emissive: COOL, emissiveIntensity: k * (j === 0 ? 0.2 : 0.6) })}>
                <boxGeometry args={[PKG.hbm[0], 0.0105, PKG.hbm[1]]} />
              </mesh>
            ))}
          </group>
        );
      })}
      {/* one outline round both dies (and stretched past them by `grow`) */}
      <Outline c={[0, yD + 0.02, 0]} s={[(2 * PKG.dw + PKG.gap + 0.1) * (1 + 0.55 * grow), 0.14, PKG.dd + 0.1]} k={q(one)} color={grow > 0.4 ? "#ff6a5a" : GREEN} r={0.014} />
    </group>
  );
};

/** A cold plate (nickel-plated copper block with two tube fittings); `cool` glows its coolant blue. */
export const ColdPlate: React.FC<Group & { w?: number; d?: number; cool?: number }> = ({ w = 1, d = 1, cool = 0, ...g }) => (
  <group {...g}>
    <mesh material={mat("brushed", "#c8ccd4", { emissive: COOL, emissiveIntensity: q(cool, 10) * 0.35 })} position={[0, 0.08, 0]}><boxGeometry args={[w, 0.16, d]} /></mesh>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * w * 0.25, 0.22, -d * 0.3]} material={mat("brushed", "#9aa2ae")}><cylinderGeometry args={[0.06, 0.06, 0.14, 14]} /></mesh>
    ))}
  </group>
);

/** One compute tray, front toward +z, base on y = 0: two boards, each one CPU (back, middle) and two GPUs. */
export const TRAY = { w: 5.2, d: 3.6, h: 0.32 } as const;
export const trayGPU = (b: number, k: number): V3 => [(b ? 1 : -1) * 1.3 + (k ? 0.6 : -0.6), 0.1, 0.35];
export const trayCPU = (b: number): V3 => [(b ? 1 : -1) * 1.3, 0.1, -0.95];
export const Tray: React.FC<Group & { cool?: number; f?: number; gpus?: number; cpu?: number; lift?: number; work?: number; edge?: number; detail?: boolean; pkg?: PackageProps }> = ({ cool = 0, f = 0, gpus = 0, cpu = 0, lift = 0, work = 0, edge = 0, detail = true, pkg, ...g }) => {
  const board = pcbTexture("L1521-board", "map", "#163a28", 512);
  return (
    <group {...g}>
      {/* the sheet-metal tray and its front panel */}
      <mesh material={mat("brushed", "#3a3f48")} position={[0, 0.025, 0]}><boxGeometry args={[TRAY.w, 0.05, TRAY.d]} /></mesh>
      {[-1, 1].map((s) => <Block key={s} size={[0.05, TRAY.h, TRAY.d]} radius={0.01} material={mat("brushed", "#4a505a")} position={[s * TRAY.w / 2, TRAY.h / 2, 0]} />)}
      <mesh material={mat("brushed", "#23272e")} position={[0, TRAY.h / 2, TRAY.d / 2]}><boxGeometry args={[TRAY.w, TRAY.h, 0.06]} /></mesh>
      {[0, 1].map((b) => (
        <group key={b}>
          <mesh material={mat("clay", "#163a28")} position={[(b ? 1 : -1) * 1.3, 0.07, -0.1]}><boxGeometry args={[2.5, 0.04, 3.0]} /></mesh>
          <Top w={2.45} d={2.95} y={0.091} map={board} metal={0.1} />
          {edge > 0.02 && <Outline c={[(b ? 1 : -1) * 1.3, 0.09, -0.1]} s={[2.5, 0.05, 3.0]} k={q(edge)} color={GREEN} r={0.012} />}
          {/* the CPU under its smaller plate */}
          <ColdPlate w={0.75} d={0.75} cool={cool} position={trayCPU(b)} />
          {cpu > 0.02 && <mesh position={[trayCPU(b)[0], 0.27, trayCPU(b)[2]]} material={glow(TECH.cyan, q(cpu))}><boxGeometry args={[0.6, 0.01, 0.6]} /></mesh>}
          {/* two GPUs; the first one's plate can lift away to show the package */}
          {[0, 1].map((k) => {
            const P = trayGPU(b, k);
            const lifted = b === 0 && k === 0 ? lift : 0;
            return (
              <group key={k}>
                {lifted > 0.02 && <Package lit={0.2 + 0.4 * lifted} {...pkg} scale={0.2} position={[P[0], P[1], P[2]]} />}
                <ColdPlate w={1.05} d={1.05} cool={cool} position={[P[0] - lifted * 0.9, P[1] + lifted * 1.2, P[2]]} rotation-z={lifted * 0.5} />
                {gpus > 0.02 && lifted < 0.5 && <mesh position={[P[0], 0.27, P[2]]} material={glow(GREEN, q(gpus))}><boxGeometry args={[0.9, 0.01, 0.9]} /></mesh>}
              </group>
            );
          })}
          {/* coolant tubes from the plates to the quick-disconnects at the front */}
          {detail && [trayCPU(b), trayGPU(b, 0), trayGPU(b, 1)].map((P, i) => (b === 0 && i === 1 && lift > 0.05) ? null : (
            <group key={i}>
              <Beam a={[P[0] - 0.15, 0.3, P[2] - 0.2]} b={[(b ? 1 : -1) * 1.3 - 0.3 + i * 0.05, 0.3, TRAY.d / 2 - 0.1]} r={0.022} color={COOL} o={0.12 + 0.3 * q(cool)} />
              <Beam a={[P[0] + 0.15, 0.3, P[2] - 0.2]} b={[(b ? 1 : -1) * 1.3 + 0.3 + i * 0.05, 0.3, TRAY.d / 2 - 0.1]} r={0.022} color="#ff7a5a" o={0.12 + 0.25 * q(cool)} />
            </group>
          ))}
          {detail && cool > 0.02 && <Dots pts={[trayCPU(b), trayGPU(b, 0), trayGPU(b, 1)].flatMap((P, i) => Array.from({ length: 4 }, (_, j) => {
            const u = ((f * 0.02 + j / 4 + i * 0.13) % 1);
            const a: V3 = [(b ? 1 : -1) * 1.3 - 0.3 + i * 0.05, 0.3, TRAY.d / 2 - 0.1], c: V3 = [P[0] - 0.15, 0.3, P[2] - 0.2];
            return [a[0] + (c[0] - a[0]) * u, 0.32, a[2] + (c[2] - a[2]) * u] as V3;
          }))} color={COOL} size={0.09} o={q(cool)} />}
          {/* work packets from the CPU into each GPU */}
          {work > 0.02 && <Dots pts={[0, 1].flatMap((k) => Array.from({ length: 5 }, (_, j) => {
            const u = ((f * 0.025 + j / 5) % 1), a = trayCPU(b), c = trayGPU(b, k);
            return [a[0] + (c[0] - a[0]) * u, 0.36, a[2] + (c[2] - a[2]) * u] as V3;
          }))} color={TECH.amber} size={0.12} o={q(work)} />}
        </group>
      ))}
      {/* quick-disconnect couplings on the front */}
      {[-1.6, -1.0, 1.0, 1.6].map((x, i) => <mesh key={i} position={[x, 0.22, TRAY.d / 2 + 0.06]} rotation-x={Math.PI / 2} material={mat("brushed", i % 2 ? "#c0503a" : "#2f6fd0")}><cylinderGeometry args={[0.07, 0.07, 0.12, 12]} /></mesh>)}
    </group>
  );
};

// ------------------------------------------------------------------ the rack
// bottom to top: power shelves, 8 compute trays, 9 switch trays, 10 compute trays, power shelves
export const RACK = { w: 1.9, d: 2.6, row: 0.15, y0: 0.25 } as const;
type RowKind = "power" | "compute" | "switch";
export const ROWS: RowKind[] = [
  ...Array<RowKind>(2).fill("power"), ...Array<RowKind>(8).fill("compute"), ...Array<RowKind>(9).fill("switch"), ...Array<RowKind>(10).fill("compute"), ...Array<RowKind>(2).fill("power"),
];
export const RACK_H = RACK.y0 * 2 + ROWS.length * RACK.row;
export const rowY = (i: number) => RACK.y0 + (i + 0.5) * RACK.row;
export const COMPUTE = ROWS.map((r, i) => (r === "compute" ? i : -1)).filter((i) => i >= 0);
export const SWITCHES = ROWS.map((r, i) => (r === "switch" ? i : -1)).filter((i) => i >= 0);
export const SWITCH_Y = (rowY(SWITCHES[0]!) + rowY(SWITCHES[SWITCHES.length - 1]!)) / 2;

export type RackProps = Group & {
  f?: number; trays?: number; gpus?: number; switches?: number; slide?: number; slideRow?: number; lanes?: number; mesh?: number;
  cables?: number; coolant?: number; whole?: number; red?: number; dim?: number; sweep?: number; low?: boolean; trayCool?: number; tangle?: number; hop?: number;
};
/** A rack-scale system, front toward +z, centred on x = z = 0, floor at y = 0. */
export const Rack: React.FC<RackProps> = ({ f = 0, trays = 0, gpus = 0, switches = 0, slide = 0, slideRow = COMPUTE[13]!, lanes = 0, mesh = 0, cables = 0, coolant = 0, whole = 0, red = 0, dim = 0, sweep = -1, low = false, trayCool = 0, tangle = 0, hop = 0, ...g }) => {
  const H = RACK_H, fz = RACK.d / 2;
  return (
    <group {...g}>
      {/* frame: posts, top and bottom, the open sides dark */}
      {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz], i) => <mesh key={i} material={mat("brushed", "#2a2e36")} position={[sx! * RACK.w / 2, H / 2, sz! * fz]}><boxGeometry args={[0.08, H, 0.08]} /></mesh>)}
      <mesh material={mat("brushed", "#1c1f25")} position={[0, H - 0.06, 0]}><boxGeometry args={[RACK.w + 0.1, 0.12, RACK.d + 0.1]} /></mesh>
      <mesh material={mat("brushed", "#1c1f25")} position={[0, 0.1, 0]}><boxGeometry args={[RACK.w + 0.1, 0.2, RACK.d + 0.1]} /></mesh>
      <mesh material={mat("clay", "#0d0f14")} position={[-RACK.w / 2, H / 2, 0]}><boxGeometry args={[0.02, H - 0.3, RACK.d]} /></mesh>
      {ROWS.map((kind, i) => {
        const y = rowY(i);
        const out = i === slideRow ? slide * 1.7 : 0;
        const ci = COMPUTE.indexOf(i);
        const lit = kind === "compute" ? q(Math.max(trays * (sweep < 0 ? 1 : (ci / COMPUTE.length <= sweep ? 1 : 0)), 0), 10) : 0;
        const sw = kind === "switch" ? q(switches, 10) : 0;
        const bad = red > 0.02 && kind === "compute" && ci % 5 === 2 ? red : 0;
        return (
          <group key={i} position={[0, y, out]}>
            <mesh material={mat("brushed", kind === "switch" ? "#262b33" : kind === "power" ? "#1e2228" : "#2e333c")}><boxGeometry args={[RACK.w - 0.1, RACK.row * 0.86, RACK.d - 0.1]} /></mesh>
            {/* the front panel: compute trays show their four GPU windows, switch trays a row of ports */}
            <mesh position={[0, 0, fz - 0.04]} material={mat("clay", "#14171c")}><boxGeometry args={[RACK.w - 0.1, RACK.row * 0.8, 0.02]} /></mesh>
            {kind === "compute" && [0, 1, 2, 3].map((k) => (
              <mesh key={k} position={[-0.6 + k * 0.4, 0, fz - 0.025]} material={glow(bad ? "#ff4a3a" : GREEN, q(0.12 + 0.88 * Math.max(gpus * (1 - dim * 0.7), lit * 0.6, bad), 10))}>
                <boxGeometry args={[0.26, RACK.row * 0.45, 0.01]} />
              </mesh>
            ))}
            {kind === "switch" && Array.from({ length: 8 }, (_, k) => (
              <mesh key={k} position={[-0.75 + k * 0.215, 0, fz - 0.025]} material={glow(TECH.amber, q(0.1 + 0.9 * sw, 10))}><boxGeometry args={[0.13, RACK.row * 0.35, 0.01]} /></mesh>
            ))}
            {kind === "power" && <mesh position={[0.75, 0, fz - 0.025]} material={glow(TECH.cyan, 0.5)}><boxGeometry args={[0.05, 0.03, 0.01]} /></mesh>}
            {/* the slid-out tray shows its insides */}
            {i === slideRow && slide > 0.05 && <Tray scale={[0.34, 0.34, 0.6]} position={[0, -0.05, 0.15]} cool={trayCool} f={f} detail={!low} />}
          </group>
        );
      })}
      {/* back: the spine of cable bundles tying every tray to the switches, and the coolant manifolds */}
      {[-0.6, -0.2, 0.2, 0.6].map((x, i) => (
        <mesh key={i} position={[x, H / 2, -fz - 0.08]} material={mat("copper", undefined, { emissive: "#ff9a4a", emissiveIntensity: q(cables, 10) * 0.7 })}>
          <cylinderGeometry args={[0.07, 0.07, H - 0.5, 10]} />
        </mesh>
      ))}
      {!low && COMPUTE.concat(SWITCHES).map((r, i) => <mesh key={i} position={[0, rowY(r), -fz - 0.02]} material={glow(TECH.amber, q(0.15 + 0.85 * cables, 10))}><boxGeometry args={[1.4, 0.02, 0.02]} /></mesh>)}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (RACK.w / 2 - 0.12), H / 2, -fz - 0.05]} material={mat("glossy", s < 0 ? "#2f6fd0" : "#c0503a", { emissive: s < 0 ? COOL : "#ff7a5a", emissiveIntensity: q(coolant, 10) * 0.8 })}>
          <cylinderGeometry args={[0.06, 0.06, H - 0.4, 10]} />
        </mesh>
      ))}
      {coolant > 0.02 && <Dots pts={Array.from({ length: 14 }, (_, i) => [-(RACK.w / 2 - 0.12), H - 0.2 - (((f * 0.012) + i / 14) % 1) * (H - 0.4), -fz - 0.05] as V3)} color={COOL} size={0.12} o={q(coolant)} />}
      {/* NVLink lanes: from every compute tray down/up the right side into the switch trays */}
      {lanes > 0.02 && COMPUTE.map((r, i) => (
        <Beam key={i} a={[RACK.w / 2 - 0.15 - (i % 4) * 0.04, rowY(r), fz - 0.01]} b={[RACK.w / 2 - 0.15 - (i % 4) * 0.04, rowY(r) + (SWITCH_Y - rowY(r)) * q(lanes), fz - 0.01]} r={0.012} color={GREEN} o={0.85} />
      ))}
      {mesh > 0.02 && <Dots pts={COMPUTE.flatMap((r, i) => {
        const u = ((f * 0.02 + rnd("mesh", i)) % 1);
        const r2 = COMPUTE[(i * 7 + 5) % COMPUTE.length]!;
        const y = u < 0.5 ? rowY(r) + (SWITCH_Y - rowY(r)) * u * 2 : SWITCH_Y + (rowY(r2) - SWITCH_Y) * (u - 0.5) * 2;
        return [[RACK.w / 2 - 0.15 - (i % 4) * 0.04, y, fz + 0.02] as V3];
      })} color={GREEN} size={0.11} o={q(mesh)} />}
      {tangle > 0.02 && COMPUTE.slice(0, 12).map((r, i) => {
        const r2 = COMPUTE[(i * 5 + 3) % COMPUTE.length]!;
        return <Beam key={i} a={[-0.7 + (i % 4) * 0.4, rowY(r), fz + 0.03]} b={[0.7 - (i % 3) * 0.45, rowY(r2), fz + 0.03]} r={0.01} color="#ff5a4a" o={q(tangle)} />;
      })}
      {hop > 0.02 && (() => {
        const a: V3 = [-0.6, rowY(COMPUTE[15]!), fz + 0.05], m: V3 = [0, SWITCH_Y, fz + 0.05], c: V3 = [0.6, rowY(COMPUTE[3]!), fz + 0.05];
        const u = hop;
        const p: V3 = u < 0.5 ? [a[0] + (m[0] - a[0]) * u * 2, a[1] + (m[1] - a[1]) * u * 2, a[2]] : [m[0] + (c[0] - m[0]) * (u - 0.5) * 2, m[1] + (c[1] - m[1]) * (u - 0.5) * 2, a[2]];
        return <group><Beam a={a} b={m} r={0.012} color={TECH.white} o={0.6} /><Beam a={m} b={c} r={0.012} color={TECH.white} o={0.6} /><mesh position={p} material={glow(TECH.white, 1)}><sphereGeometry args={[0.09, 12, 8]} /></mesh></group>;
      })()}
      <Outline c={[0, H / 2, 0]} s={[RACK.w + 0.2, H + 0.1, RACK.d + 0.2]} k={q(whole)} color={GREEN} r={0.025} />
    </group>
  );
};

// ------------------------------------------------------------------ the hall
/** A low-detail rack: a dark cabinet with a front face of tray lines and status lights. */
function rackFaceTexture(seed: number) {
  return canvasTexture(`L1521-rackface-${seed}`, 128, 512, (g) => {
    g.fillStyle = "#0c0f14"; g.fillRect(0, 0, 128, 512);
    for (let i = 0; i < 31; i++) {
      const y = 12 + i * 15.8;
      g.fillStyle = i >= 10 && i < 19 ? "#232830" : "#1a1e25"; g.fillRect(6, y, 116, 13);
      for (let k = 0; k < 4; k++) { if (rnd(`led${seed}`, i * 4 + k) > 0.45) { g.fillStyle = i >= 10 && i < 19 ? "#ffb340" : "#76b900"; g.fillRect(14 + k * 26, y + 4, 14, 5); } }
    }
  });
}
export const HALL = { n: 9, gap: 2.2, row: 4.6 } as const;
export const hallRack = (row: 0 | 1, i: number): V3 => [(i - (HALL.n - 1) / 2) * HALL.gap, 0, row ? HALL.row : -HALL.row];
export const HallRacks: React.FC<{ f: number; lit?: (row: number, i: number) => number; red?: (row: number, i: number) => number; links?: number; net?: number; skip?: [number, number] }> = ({ f, lit, red, links = 0, net = 0, skip }) => (
  <group>
    {[0, 1].map((row) => Array.from({ length: HALL.n }, (_, i) => {
      if (skip && skip[0] === row && skip[1] === i) return null;
      const P = hallRack(row as 0 | 1, i);
      const L = q(lit ? lit(row, i) : 0, 10), R = q(red ? red(row, i) : 0, 10);
      return (
        <group key={`${row}-${i}`} position={P} rotation-y={row ? Math.PI : 0}>
          <mesh material={mat("brushed", "#15181e")} position={[0, RACK_H / 2, 0]}><boxGeometry args={[1.9, RACK_H, 2.6]} /></mesh>
          <mesh position={[0, RACK_H / 2, 1.31]} material={mat("clay", "#ffffff", { map: rackFaceTexture(i % 4), emissive: R > 0 ? "#ffb347" : "#ffffff", emissiveMap: rackFaceTexture(i % 4), emissiveIntensity: 0.35 + 1.2 * Math.max(L, R) })}>
            <planeGeometry args={[1.8, RACK_H - 0.3]} />
          </mesh>
          {L > 0 && <Outline c={[0, RACK_H / 2, 0]} s={[2.0, RACK_H + 0.05, 2.7]} k={L * 0.8} color={GREEN} r={0.02} />}
          {R > 0 && <Outline c={[0, RACK_H / 2, 0]} s={[2.0, RACK_H + 0.05, 2.7]} k={R} color="#ffb347" r={0.02} />}
        </group>
      );
    }))}
    {/* cable trays over each row: the links between neighbouring racks */}
    {[0, 1].map((row) => Array.from({ length: HALL.n - 1 }, (_, i) => {
      const a = hallRack(row as 0 | 1, i), b = hallRack(row as 0 | 1, i + 1);
      const k = q(Math.min(1, Math.max(0, links * HALL.n - i)), 10);
      return <Beam key={`${row}-${i}`} a={[a[0], RACK_H + 0.25, a[2]]} b={[b[0], RACK_H + 0.25, b[2]]} r={0.05} color={GREEN} o={0.1 + 0.85 * k} />;
    }))}
    {net > 0.02 && Array.from({ length: 5 }, (_, i) => {
      const x = (i - 2) * 4.4;
      return <Beam key={i} a={[x, RACK_H + 0.6, -HALL.row]} b={[x, RACK_H + 0.6, HALL.row]} r={0.025} color={TECH.cyan} o={q(net)} />;
    })}
    {/* overhead coolant pipes, the floor tiles */}
    {[-1.2, 1.2].map((z, i) => <mesh key={i} position={[0, RACK_H + 1.3, z]} rotation-z={Math.PI / 2} material={mat("glossy", i ? "#c0503a" : "#2f6fd0")}><cylinderGeometry args={[0.16, 0.16, HALL.n * HALL.gap + 4, 16]} /></mesh>)}
    <Dots pts={Array.from({ length: 30 }, (_, i) => [((((f * 0.01) + i / 30) % 1) - 0.5) * (HALL.n * HALL.gap + 4), RACK_H + 1.3, -1.2] as V3)} color={COOL} size={0.16} o={0.8} />
  </group>
);

/** A die's top view at a large scale (for the die chapter): `cols` × `rows` processor blocks as instanced boxes,
 * a cache band across the middle; `tone(i)` 0..1 lights block i. */
export const DIE = { w: 6, d: 7.5, cols: 6, rows: 10 } as const;
export const blockAt = (i: number): V3 => {
  const c = i % DIE.cols, r = Math.floor(i / DIE.cols);
  const bw = DIE.w / DIE.cols, bh = (DIE.d - 0.9) / DIE.rows;
  return [-DIE.w / 2 + (c + 0.5) * bw, 0.06, -DIE.d / 2 + 0.25 + (r + 0.5) * bh + (r >= 5 ? 0.4 : 0)];
};
const TONES = ["#2e3a66", "#36508a", "#4166a8", "#4f80c4", "#6aa0dc", "#8fc4f0", "#c9e6ff"];
export const BigDie: React.FC<{ tone: (i: number) => number; lift?: (i: number) => number }> = ({ tone, lift }) => {
  const bw = DIE.w / DIE.cols - 0.08, bh = (DIE.d - 0.9) / DIE.rows - 0.08;
  return (
    <group>
      <mesh material={mat("silicon", "#232a44")} position={[0, -0.1, 0]}><boxGeometry args={[DIE.w + 0.3, 0.2, DIE.d + 0.3]} /></mesh>
      {/* memory controller strips top and bottom, link pads along the inner (+x) edge */}
      {[-1, 1].map((s) => <mesh key={s} position={[0, 0.01, s * (DIE.d / 2 + 0.05)]} material={mat("brushed", "#9a8150")}><boxGeometry args={[DIE.w - 0.4, 0.03, 0.12]} /></mesh>)}
      <mesh position={[DIE.w / 2 + 0.07, 0.01, 0]} material={mat("brushed", "#c9a96a")}><boxGeometry args={[0.1, 0.03, DIE.d - 0.6]} /></mesh>
      <mesh position={[0, 0.02, 0.2]} material={mat("silicon", "#3a4a78")}><boxGeometry args={[DIE.w - 0.2, 0.04, 0.32]} /></mesh>
      {Array.from({ length: DIE.cols * DIE.rows }, (_, i) => {
        const P = blockAt(i), t = Math.round(Math.max(0, Math.min(1, tone(i))) * 6);
        return (
          <mesh key={i} position={[P[0], P[1] + (lift ? lift(i) : 0), P[2]]} material={mat("silicon", TONES[t], { emissive: TONES[t], emissiveIntensity: t * 0.22 })}>
            <boxGeometry args={[bw, 0.1, bh]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** One transistor (a FinFET), fin along x, gate across it along z; centred on the origin, the substrate top at y = 0.
 * `gate` glows the gate, `flow` shows current dots streaming along the fin, `wrap` 0..1 brings the gate's sides down. */
export const FIN = { len: 3.2, w: 0.16, h: 0.95, gate: 0.6 } as const;
export const FinFET3D: React.FC<Group & { gate?: number; flow?: number; wrap?: number; f?: number; fin?: number; hi?: number; contacts?: boolean }> = ({ gate = 0, flow = 0, wrap = 1, f = 0, fin = 0, hi = 0, contacts = true, ...g }) => (
  <group {...g}>
    <mesh material={mat("silicon", "#3a3f50")} position={[0, -0.15, 0]}><boxGeometry args={[FIN.len + 0.6, 0.3, 2.0]} /></mesh>
    {/* the oxide around the fin's foot */}
    <mesh material={mat("glass", "#9fb4d0", { transparent: true, opacity: 0.35 })} position={[0, 0.06, 0]}><boxGeometry args={[FIN.len + 0.6, 0.12, 2.0]} /></mesh>
    {/* the fin: the channel */}
    <mesh position={[0, FIN.h / 2, 0]} material={mat("silicon", "#6a7390", { emissive: TECH.cyan, emissiveIntensity: q(Math.max(fin, flow * 0.6), 10) * 0.7 })}>
      <boxGeometry args={[FIN.len, FIN.h, FIN.w]} />
    </mesh>
    {/* source and drain contacts at the fin's ends */}
    {contacts && [-1, 1].map((s) => <Block key={s} size={[0.5, 1.05, 0.6]} radius={0.03} material={mat("brushed", "#b9a06c")} position={[s * (FIN.len / 2 - 0.1), 0.52, 0]} />)}
    {/* the gate: a top bar and two sides wrapping the fin */}
    <group>
      <mesh position={[0, FIN.h + 0.12, 0]} material={mat("brushed", "#8a5a3a", { emissive: TECH.amber, emissiveIntensity: q(gate, 10) * 1.2 })}><boxGeometry args={[FIN.gate, 0.2, 1.4]} /></mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, FIN.h + 0.02 - (FIN.h / 2 + 0.05) * wrap, s * (FIN.w / 2 + 0.09)]} material={mat("brushed", "#8a5a3a", { emissive: TECH.amber, emissiveIntensity: q(gate, 10) * 1.2 })}>
          <boxGeometry args={[FIN.gate, FIN.h * wrap + 0.02, 0.14]} />
        </mesh>
      ))}
    </group>
    {hi > 0.02 && <Outline c={[0, FIN.h / 2 + 0.05, 0]} s={[FIN.len + 0.2, FIN.h + 0.5, 1.6]} k={q(hi)} color={TECH.cyan} r={0.015} />}
    {flow > 0.02 && <Dots pts={Array.from({ length: 16 }, (_, i) => [-FIN.len / 2 + (((f * 0.025) + i / 16) % 1) * FIN.len, FIN.h * 0.55, (rnd("e", i) - 0.5) * 0.12] as V3)} color="#9fe8ff" size={0.13} o={q(flow)} />}
  </group>
);

/** A glowing tile (a number, a word, a work packet): a rounded slab with a lit face; no digits are drawn. */
export const Tile: React.FC<Group & { color?: string; lit?: number; w?: number; h?: number }> = ({ color = TECH.cyan, lit = 0.7, w = 0.5, h = 0.5, ...g }) => (
  <group {...g}>
    <Block size={[w, h, 0.08]} radius={0.04} material={mat("glossy", "#1a2030", { emissive: color, emissiveIntensity: q(lit, 10) * 0.9 })} />
    {[0.2, -0.05, -0.25].map((y, i) => <mesh key={i} position={[(i === 2 ? -0.1 : 0) * w, y * h, 0.045]} material={glow("#ffffff", q(0.5 * lit, 10))}><boxGeometry args={[w * (i === 2 ? 0.4 : 0.6), h * 0.07, 0.005]} /></mesh>)}
  </group>
);

export default Package;
