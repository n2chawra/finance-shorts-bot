// Turbine: the turbine hall (after the NRC's pressurized-water-reactor page: the steamline turns the main turbine
// generator, which produces electricity; the unused steam is condensed into water in the condenser and pumped back). A
// long shaft through a small high-pressure stage and a bigger low-pressure stage, the casing's top half lifting away
// over the blade rows, the generator at the end (a spinning rotor inside copper coils), the condenser box below, the
// return pipe, power lines out through the far wall to a small town and a light switch. A board on the back wall for
// the year's figures. Actions: steam, open, shaft, blades, blast, blastB, spinup, spin, turbo, hp, lp, sizes, grow,
// flowsteam, spread, fade, catch, gen, shaftrun, gencut, magnet, field, coils, spark, out, lines, cables, pylons, town,
// homes, offices, cars, factories, switch, lamp, down, cond, condB, drops, water, pumpspin, returnline, cycle, cycleB,
// inlet, board, days, fill, factor, gap, steady, share, sharefill, sharefig, rest.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Focus, glow, mat, TECH, type V3 } from "../../three/index";
import { Hit, hitFrames, q, Shot, SignBoard, useBeat, Words, NIGHT, lerpV, type Anchor } from "./kit";
import { COLD, flowPts, HOT, Pipe, pct, MET } from "./reactor";

const Y = 4;
const STAGES: { x: number; r: number }[] = [
  { x: -8.6, r: 0.8 }, { x: -7.9, r: 0.95 }, { x: -7.2, r: 1.1 },
  { x: -3.6, r: 1.5 }, { x: -2.6, r: 1.8 }, { x: -1.6, r: 2.1 }, { x: -0.6, r: 2.4 },
  { x: 0.6, r: 2.4 }, { x: 1.6, r: 2.1 }, { x: 2.6, r: 1.8 }, { x: 3.6, r: 1.5 },
];
const INLET: V3[] = [[-14, 7.5, -2], [-10, 7.5, -2], [-8.2, Y + 1.2, 0]];
const RET: V3[] = [[0, 0.6, 2.6], [-6, 0.6, 2.6], [-14, 0.6, 2.6]];
const LINES: V3[] = [[11, 8, 0], [14, 8, 0], [20, 8, -1], [27, 8, -2], [33, 6, -2]];
const TOWN: V3 = [34, 0, -3];
const SWITCH: V3 = [40, 2.2, 3];

const Turbine: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has, fig } = b;
  const CF = pct(fig.cf), SH = pct(fig.share);
  const on = (n: string) => has(n) && f >= at(n);
  const steam = Math.max(k("steam", 20), k("blast", 16), k("blastB", 16), k("flowsteam", 20), k("inlet", 16), 0.35);
  const open = has("open") ? k("open", 24) : 1;
  const spinK = has("spinup") ? 0.2 + 0.4 * k("spinup", 30) + 0.4 * k("spin", 30) : has("spin") ? 0.5 + 0.5 * k("spin", 30) : 0.8;
  const speed = 0.05 + 0.25 * spinK + 0.15 * k("turbo", 20);
  const rot = f * speed;
  const bladesK = has("blades") ? k("blades", 40) : 1;
  const hp = k("hp", 16), lp = has("lp") ? k("lp", 40) : 0, grow = k("grow", 30), sizes = k("sizes", 30);
  const shaftLit = Math.max(k("shaft", 20), k("shaftrun", 20));
  const spread = Math.max(k("spread", 30), k("catch", 20)), fade = k("fade", 30);
  const genK = Math.max(k("gen", 20), k("magnet", 20));
  const gencut = has("gencut") ? k("gencut", 24) : (has("magnet") || has("coils") ? 1 : 0.6);
  const coils = Math.max(k("coils", 16), k("field", 16) * 0.6);
  const sparkK = Math.max(k("spark", 14), k("out", 14), k("lines", 14) * 0.6);
  const lineK = Math.max(k("lines", 16), k("cables", 16), k("out", 16) * 0.5, has("homes") || has("town") ? 0.8 : 0);
  const pylons = has("pylons") ? k("pylons", 30) : 1;
  const town = Math.max(k("town", 20), 0.3);
  const homes = k("homes", 16), offices = k("offices", 30), cars = k("cars", 20), factories = k("factories", 20);
  const sw = k("switch", 8), lamp = Math.max(k("lamp", 10), sw * (has("lamp") ? 0 : 1));
  const down = Math.max(k("down", 20), k("cond", 20) * 0.5);
  const cond = Math.max(k("cond", 20), k("condB", 20));
  const drops = Math.max(k("drops", 20), k("condB", 20) * 0.5);
  const ret = Math.max(k("water", 20), k("returnline", 20), k("pumpspin", 16) * 0.5);
  const pumpS = has("pumpspin") ? k("pumpspin", 16) : 0.3;
  const cycleT = has("cycle") && on("cycle") ? (f - at("cycle")) / 120 : -1;
  const cycleDone = k("cycleB", 20);
  const board = Math.max(k("board", 20), has("days") || has("fill") || has("share") ? 1 : 0);
  const days = has("days") ? k("days", 20) : 1;
  const fill = has("fill") ? CF * k("fill", 40) : (has("steady") || has("share") ? CF : 0);
  const gapK = k("gap", 16);
  const steadyK = k("steady", 20);
  const share = k("share", 24), sharefill = has("sharefill") ? SH * k("sharefill", 30) : 0, rest = k("rest", 16);
  const anchors: Record<string, Anchor> = {
    hall: { look: [-1, 4.5, 0], dir: [0.3, 0.35, 1], d: 30 },
    blades: { look: [-1.5, Y, 0], dir: [0.35, 0.45, 1], d: 16 },
    shaft: { look: [0, Y, 0], dir: [0.25, 0.4, 1], d: 17 },
    hp: { look: [-7.9, Y, 0], dir: [0.3, 0.45, 1], d: 10 },
    lp: { look: [1.6, Y, 0], dir: [0.4, 0.4, 1], d: 13 },
    gen: { look: [8.4, Y, 0], dir: [0.4, 0.3, 1], d: 9 },
    cond: { look: [0, 1.6, 2], dir: [0.25, 0.25, 1], d: 10 },
    board: { look: [-2, 10, -5.8], dir: [0, 0.05, 1], d: 11 },
    share: { look: [-2, 8.6, -5.8], dir: [0, 0.05, 1], d: 8 },
    wall: { look: [13, 7, 0], dir: [0.6, 0.2, 1], d: 14 },
    town: { look: [33, 2.5, -2], dir: [0.25, 0.3, 1], d: 22 },
    switch: { look: SWITCH, dir: [0.1, 0.05, 1], d: 3.2 },
  };
  const pos = (n: string): V3 => n === "board" ? [-7.6, 11.6, -5.7] : n === "fill" ? [-7.6 + 11.2 * CF, 10.9, -5.7] : n === "share" ? [-7.6 + 11.2 * SH, 8.9, -5.7] : anchors[n]?.look ?? [0, Y, 0];
  const signP: V3 = [-11, 10.8, -4];
  const inletPath = INLET;
  const steamPath: V3[] = [[-8.6, Y + 0.2, 0.2], [-3.6, Y + 0.2, 0.2], [3.6, Y + 0.2, 0.2], [4.4, Y - 1, 0.2]];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="turbine" backdrop={NIGHT} floor="reflect" bloom={1.1} fov={38}
      dust={{ c: [0, 5, 0], r0: 12, r1: 34, size: 0.07, color: "#d6e6ff" }}>
      <Focus at={anchors.shaft!.look} range={10} />
      <directionalLight position={[-10, 16, 10]} intensity={1.4} />
      <pointLight position={[0, 10, 6]} intensity={1.4} distance={30} color="#eef3ff" />
      {/* the hall: back wall, deck */}
      <mesh position={[0, 7, -6.2]} material={mat("clay", "#262b34")}><boxGeometry args={[30, 14, 0.4]} /></mesh>
      <mesh position={[0, 2.1, 0]} material={mat("brushed", "#3d4450", MET)}><boxGeometry args={[24, 0.3, 6]} /></mesh>
      <mesh position={[14, 7, 0]} material={mat("clay", "#2a2f38")}><boxGeometry args={[0.5, 14, 12]} /></mesh>
      <Hit f={f} hit={hitFrames(b)} amp={0.008}>
        {/* the shaft */}
        <mesh position={[0, Y, 0]} rotation-z={Math.PI / 2} material={mat("brushed", "#c3cad6", { ...MET, emissive: TECH.cyan, emissiveIntensity: q(0.4 * shaftLit) })}><cylinderGeometry args={[0.25, 0.25, 22, 24]} /></mesh>
        {/* the blade rows */}
        {STAGES.map((s, i) => {
          const isHp = i < 3;
          const shown = Math.max(0, Math.min(1, bladesK * STAGES.length - i));
          const flare = isHp ? hp : Math.max(lp * Math.max(0, Math.min(1, lp * 8 - (i - 3))), grow * 0.6);
          const r = s.r * (has("grow") ? 0.85 + 0.15 * grow : 1);
          return shown > 0.02 ? (
            <group key={i} position={[s.x, Y, 0]} rotation-x={rot + i * 0.2} scale={q(shown)}>
              {Array.from({ length: 14 }, (_, j) => (
                <mesh key={j} rotation-x={(j / 14) * Math.PI * 2} position={[0, 0, 0]}>
                  <group position={[0, r / 2 + 0.25, 0]} rotation-y={0.5}>
                    <mesh material={mat("brushed", isHp ? "#737b87" : "#666e7a", { ...MET, emissive: isHp ? TECH.amber : TECH.cyan, emissiveIntensity: q(0.35 * flare + 0.1 * sizes) })}><boxGeometry args={[0.12, r, 0.32]} /></mesh>
                  </group>
                </mesh>
              ))}
            </group>
          ) : null;
        })}
        {/* the casing: lower half stays, upper half lifts away */}
        {[[-7.9, 1.3, 2.6], [0, 2.7, 8.4]].map(([x, r, L], i) => (
          <group key={i}>
            <mesh position={[x!, Y, 0]} rotation-z={Math.PI / 2} material={mat("brushed", "#6d7684", { ...MET, side: 2 })}><cylinderGeometry args={[r!, r!, L!, 40, 1, true, Math.PI, Math.PI]} /></mesh>
            <mesh position={[x!, Y + 5 * open, -2 * open]} rotation-z={Math.PI / 2} material={mat("brushed", "#7d8694", { ...MET, side: 2, transparent: open > 0.5, opacity: q(1 - 0.7 * open) })}><cylinderGeometry args={[r!, r!, L!, 40, 1, true, 0, Math.PI]} /></mesh>
          </group>
        ))}
        {/* steam through the blades */}
        {flowPts(inletPath, f, 10, 0.02).map((pt, i) => <mesh key={`i${i}`} position={pt} material={mat("clay", "#ffffff", { transparent: true, opacity: q(0.7 * steam), depthWrite: false })}><sphereGeometry args={[0.35, 10, 8]} /></mesh>)}
        {INLET.slice(1).map((pt, i) => <Pipe key={`ip${i}`} a={INLET[i]!} b={pt} r={0.4} m={mat("brushed", "#8d96a6", { ...MET, emissive: HOT, emissiveIntensity: q(0.5 * k("inlet", 16)) })} />)}
        {flowPts(steamPath, f, 22, 0.016 + 0.01 * spinK).map((pt, i) => {
          const u = (pt[0] + 8.6) / 13;
          const w = 0.25 + 1.6 * u * Math.max(spread, 0.4);
          return <mesh key={`s${i}`} position={[pt[0], pt[1] + Math.sin(i * 2.1) * w * 0.5, Math.cos(i * 1.3) * w * 0.5]} material={mat("clay", "#f4f8ff", { transparent: true, opacity: q(0.6 * steam * (1 - 0.6 * fade * u)), depthWrite: false })}><sphereGeometry args={[0.18 + 0.25 * u, 8, 6]} /></mesh>;
        })}
        {/* the generator */}
        <group position={[8.4, Y, 0]}>
          <mesh rotation-z={Math.PI / 2} material={mat("brushed", "#59626f", { ...MET, side: 2, emissive: "#2a3a52", emissiveIntensity: q(0.5 * genK) })}><cylinderGeometry args={[2, 2, 5, 48, 1, true, 0.4 + Math.PI * gencut * 0.6, Math.PI * 2 - Math.PI * gencut * 1.2]} /></mesh>
          {/* the rotor: a magnet with N/S poles, spinning */}
          <group rotation-x={rot}>
            <mesh rotation-z={Math.PI / 2} material={mat("glossy", "#3a3f4a")}><cylinderGeometry args={[1.1, 1.1, 4.4, 32]} /></mesh>
            <mesh position={[0, 1.12, 0]} material={mat("glossy", "#e04a3a", { emissive: "#e04a3a", emissiveIntensity: q(0.3 + 0.7 * k("field", 16)) })}><boxGeometry args={[4.2, 0.08, 0.9]} /></mesh>
            <mesh position={[0, -1.12, 0]} material={mat("glossy", "#3a7ae0", { emissive: "#3a7ae0", emissiveIntensity: q(0.3 + 0.7 * k("field", 16)) })}><boxGeometry args={[4.2, 0.08, 0.9]} /></mesh>
          </group>
          {/* copper coils round it */}
          {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[-2 + i * 0.57, 0, 0]} rotation-y={Math.PI / 2} material={mat("copper", "#c77b3c", { emissive: "#ff9a4a", emissiveIntensity: q(0.15 + 0.85 * coils) })}><torusGeometry args={[1.55, 0.12, 10, 40, Math.PI * 1.3]} /></mesh>)}
          {sparkK > 0.02 && Array.from({ length: 8 }, (_, i) => { const u = ((f * 0.04 + i / 8) % 1); return <mesh key={`k${i}`} position={[2.6 + u * 3, 1.5 + u * 2.4, 0.2]} material={glow(TECH.cyan, q(sparkK * (1 - u)))}><sphereGeometry args={[0.12, 8, 6]} /></mesh>; })}
        </group>
        {/* cables and lines out */}
        <Pipe a={[10.6, Y + 1.6, 0]} b={[11, 8, 0]} r={0.12} m={mat("rubber", "#20242c")} />
        {LINES.slice(1).map((pt, i) => <mesh key={`ln${i}`} position={lerpV(LINES[i]!, pt, 0.5)} material={mat("brushed", "#5b6270", MET)} rotation={[0, Math.atan2(pt[0] - LINES[i]![0], pt[2] - LINES[i]![2]), 0]}><boxGeometry args={[0.04, 0.04 + 0.02 * Math.sin(f * 0.2) * k("cables", 16), Math.hypot(pt[0] - LINES[i]![0], pt[2] - LINES[i]![2])]} /></mesh>)}
        {lineK > 0.02 && flowPts(LINES, f, 14, 0.02).map((pt, i) => <mesh key={`lp${i}`} position={pt} material={glow(TECH.cyan, q(lineK))}><sphereGeometry args={[0.2, 8, 6]} /></mesh>)}
        {[[20, -1], [27, -2]].map(([x, z], i) => (
          <group key={`py${i}`} position={[x!, 0, z!]} scale={[1, Math.max(0.02, Math.min(1, pylons * 2 - i)), 1]}>
            <mesh position={[0, 4, 0]} material={mat("brushed", "#9aa3b2", MET)}><cylinderGeometry args={[0.1, 0.4, 8, 4]} /></mesh>
            <mesh position={[0, 8, 0]} material={mat("brushed", "#9aa3b2", MET)}><boxGeometry args={[0.12, 0.12, 3]} /></mesh>
          </group>
        ))}
        {/* the town */}
        <group position={TOWN} scale={q(0.6 + 0.4 * town)}>
          {Array.from({ length: 6 }, (_, i) => (
            <group key={`h${i}`} position={[-5 + i * 1.8, 0, 2]}>
              <mesh position={[0, 0.7, 0]} material={mat("clay", "#c9b9a2")}><boxGeometry args={[1.4, 1.4, 1.4]} /></mesh>
              <mesh position={[0, 1.7, 0]} rotation-y={Math.PI / 4} material={mat("clay", "#8a4a3a")}><coneGeometry args={[1.1, 0.8, 4]} /></mesh>
              <mesh position={[0, 0.7, 0.72]} material={glow("#ffd890", q(0.1 + 0.9 * Math.min(1, homes * 6 - i)))}><planeGeometry args={[0.5, 0.5]} /></mesh>
            </group>
          ))}
          <mesh position={[3, 3, -1]} material={mat("glass", "#3a5a80")}><boxGeometry args={[2.6, 6, 2.6]} /></mesh>
          {Array.from({ length: 6 }, (_, i) => <mesh key={`o${i}`} position={[3, 0.6 + i, 0.32]} material={glow("#ffe6b0", q(0.1 + 0.9 * Math.min(1, offices * 6 - i)))}><planeGeometry args={[2.2, 0.4]} /></mesh>)}
          <group position={[8, 0, -1]}>
            <mesh position={[0, 1.2, 0]} material={mat("clay", "#7c8592")}><boxGeometry args={[4, 2.4, 3]} /></mesh>
            {[0, 1, 2].map((i) => <mesh key={i} position={[-1.3 + i * 1.3, 2.6, 0]} rotation-y={f * 0.2 * factories} material={mat("brushed", "#d0d6e0", MET)}><boxGeometry args={[0.9, 0.06, 0.18]} /></mesh>)}
            <mesh position={[0, 1.2, 1.52]} material={glow("#ffd890", q(0.1 + 0.8 * factories))}><planeGeometry args={[3.4, 0.5]} /></mesh>
          </group>
          {cars > 0.02 && Array.from({ length: 4 }, (_, i) => <mesh key={`c${i}`} position={[-6 + ((f * 0.08 + i * 4) % 16), 0.3, 4]} material={glow(i % 2 ? "#ff5a4a" : "#fff2c8", q(cars))}><boxGeometry args={[0.6, 0.3, 0.3]} /></mesh>)}
        </group>
        {/* the light switch on a wall, and its lamp */}
        <group position={SWITCH}>
          <mesh position={[0, 0, -0.1]} material={mat("clay", "#d9cdb8")}><boxGeometry args={[3.4, 3, 0.1]} /></mesh>
          <mesh material={mat("white", "#f2f2ee")}><boxGeometry args={[0.4, 0.6, 0.06]} /></mesh>
          <mesh position={[0, 0.08 - 0.16 * sw, 0.05]} rotation-x={0.4 - 0.8 * sw} material={mat("white", "#ffffff")}><boxGeometry args={[0.14, 0.24, 0.08]} /></mesh>
          <mesh position={[1, 0.9, 0.3]} material={glow("#ffe2a0", q(0.15 + 0.85 * lamp))}><sphereGeometry args={[0.28, 16, 12]} /></mesh>
          <pointLight position={[1, 0.9, 0.6]} intensity={q(4 * lamp, 10)} distance={4} color="#ffdca0" />
        </group>
        {/* the condenser below and the return */}
        <group position={[0, 0.9, 1.5]}>
          <mesh material={mat("brushed", "#4f5866", { ...MET, transparent: true, opacity: 0.6 })}><boxGeometry args={[8, 1.8, 2.6]} /></mesh>
          {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[0, -0.5 + i * 0.25, 0.2]} rotation-z={Math.PI / 2} material={glow(COLD, q(0.3 + 0.6 * cond))}><cylinderGeometry args={[0.06, 0.06, 7.6, 8]} /></mesh>)}
          {down > 0.02 && Array.from({ length: 10 }, (_, i) => { const u = ((f * 0.02 + i / 10) % 1); return <mesh key={`d${i}`} position={[-3 + i * 0.7, 2.4 - u * 1.4, 0.3]} material={mat("clay", "#ffffff", { transparent: true, opacity: q(0.6 * down * (1 - u)), depthWrite: false })}><sphereGeometry args={[0.25, 8, 6]} /></mesh>; })}
          {drops > 0.02 && Array.from({ length: 24 }, (_, i) => { const u = ((f * 0.04 + i / 24) % 1); return <mesh key={`r${i}`} position={[-3.6 + (i % 12) * 0.62, 0.7 - u * 1.4, 0.6]} material={glow("#9fd0ff", q(0.9 * drops))}><sphereGeometry args={[0.06, 6, 4]} /></mesh>; })}
        </group>
        {RET.slice(1).map((pt, i) => <Pipe key={`rp${i}`} a={RET[i]!} b={pt} r={0.28} m={mat("brushed", "#8d96a6", MET)} />)}
        {ret > 0.02 && flowPts(RET, f, 12, 0.02).map((pt, i) => <mesh key={`rf${i}`} position={[pt[0], pt[1] + 0.3, pt[2]]} material={glow(COLD, q(ret))}><sphereGeometry args={[0.13, 8, 6]} /></mesh>)}
        <group position={[-6, 0.6, 2.6]} rotation-x={f * (0.04 + 0.3 * pumpS)}>{[0, 1].map((i) => <mesh key={i} rotation-x={(i * Math.PI) / 2} material={mat("brushed", "#c9d0db", MET)}><boxGeometry args={[0.1, 1.2, 0.18]} /></mesh>)}</group>
        {/* the ring of light round the loop */}
        {cycleT >= 0 && (() => { const path: V3[] = [...INLET, ...steamPath, [0, 1.6, 2], ...RET]; const pt = flowPts(path, Math.min(cycleT, 0.999) * 100, 1, 0.01)[0]!; return <mesh position={pt} material={glow("#ffffff", 1)}><sphereGeometry args={[0.5, 14, 10]} /></mesh>; })()}
        {cycleDone > 0.02 && <mesh position={[-1, 4, 0.1]} rotation-x={Math.PI / 2} material={glow(TECH.amber, q(0.5 * cycleDone))}><torusGeometry args={[9, 0.06, 6, 80]} /></mesh>}
        {/* the board on the back wall */}
        {board > 0.02 && (
          <group position={[-2, 9.6, -5.9]} scale={[1, q(board), 1]}>
            <mesh position={[0, 0, -0.05]} material={mat("glossy", "#111722")}><boxGeometry args={[12.6, 5.4, 0.1]} /></mesh>
            {/* the year's days */}
            {Array.from({ length: 52 }, (_, i) => {
              const u = (i + 0.5) / 52;
              const lit = u <= fill;
              return u <= days ? <mesh key={i} position={[-5.6 + u * 11.2, 1.1, 0.02]} material={glow(lit ? TECH.amber : "#2e3644", lit ? 0.95 : q(0.5 + 0.4 * gapK))}><boxGeometry args={[0.17, 0.8, 0.04]} /></mesh> : null;
            })}
            {k("factor", 12) > 0.02 && <mesh position={[-5.6 + 11.2 * fill, 1.1, 0.06]} scale={q(1.6 - 0.6 * k("factor", 12))} material={glow("#ffffff", 0.95)}><boxGeometry args={[0.08, 1.3, 0.04]} /></mesh>}
            {k("sharefig", 12) > 0.02 && <mesh position={[-5.6 + 11.2 * sharefill, -1, 0.08]} scale={q(1.6 - 0.6 * k("sharefig", 12))} material={glow("#ffffff", 0.95)}><boxGeometry args={[0.08, 1.1, 0.04]} /></mesh>}
            {steadyK > 0.02 && <mesh position={[0, 1.65, 0.03]} material={glow(TECH.lime, q(0.8 * steadyK))}><boxGeometry args={[11.4, 0.05, 0.02]} /></mesh>}
            {/* all US electricity, the nuclear slice */}
            {share > 0.02 && <mesh position={[-5.6 + 5.6 * share, -1, 0.02]} material={glow(rest > 0.02 ? "#3a4252" : "#4a5466", 0.9)}><boxGeometry args={[11.2 * share, 0.7, 0.04]} /></mesh>}
            {sharefill > 0.002 && <mesh position={[-5.6 + 5.6 * sharefill, -1, 0.05]} material={glow(TECH.cyan, 1)}><boxGeometry args={[11.2 * sharefill, 0.72, 0.04]} /></mesh>}
          </group>
        )}
      </Hit>
      <SignBoard b={b} at={signP} w={3.6} h={0.9} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.45} figH={() => 0.6} />
    </Shot>
  );
};
export default Turbine;
