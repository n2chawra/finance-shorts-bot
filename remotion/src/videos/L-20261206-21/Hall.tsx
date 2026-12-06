// Hall: a dark data-centre hall. Rows of server racks line an aisle that fades into the distance; NVIDIA's rack stands
// at the front of the aisle. A dot of light drops from the ceiling onto it, its trays blink, coolant runs in its side
// pipes, a tray slides out like a drawer with the chips glowing on it, and (beyond the rack) more of these racks rise
// in a line and are linked into one domain.
// Actions: lights, hero, one, rows, fill, mark, tray, chip, seam, spark, pulse, land, blink, cool, xray, count, countb,
// grid, sums, pulseb, heat, warm, fans, pull, links.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { glow, mat, RACK, ServerRack, TECH, type V3 } from "../../three/index";
import { GREEN, HeroRack, RACK_H, trayY } from "./chip";
import { Beam, FloorGrid, grainTexture, NIGHT, q, Ripples, Hit, Shot, useBeat, Words, type Anchor } from "./kit";

const ROWS = 9; // racks along each side of the aisle
const LINE = [-3, -2, -1, 1, 2, 3, 4]; // the extra racks beside ours, beyond the rack

const Hall: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const hot = (n: string, d = 14) => (has(n) ? k(n, d) : 0);
  const beyond = p.beat.id.startsWith("b_");
  const lights = Math.max(hot("lights", 30), has("lights") ? 0 : 0.7);
  const hero = Math.max(hot("hero"), has("hero") ? 0.3 : 0.6);
  const out = Math.max(hot("tray", 20) * 0.6, hot("pull", 24));
  const cool = Math.max(hot("cool", 20), hot("warm") * 0.8);
  const one = Math.max(hot("one", 18), hot("onerack", 18));
  const rows = hot("rows", 30);
  const fillT = has("fill") ? (f - at("fill")) / 6 : beyond && !has("fill") ? 99 : -1;
  const OUT_I = 6;
  const tY = trayY(OUT_I);
  const tz = RACK_H.d / 2 + out * 2.6;
  const anchors: Record<string, Anchor> = {
    hall: { look: [0, 3.2, -6], dir: [0.25, 0.32, 1], d: 12.5 },
    rows: { look: [0, 3.0, -10], dir: [0.3, 0.42, 1], d: 14 },
    far: { look: [0, 3.0, -16], dir: [0.18, 0.55, 1], d: 18 },
    rack: { look: [0, 3.2, 0], dir: [0.3, 0.18, 1], d: 9 },
    tray: { look: [0, tY, 1.8], dir: [0.55, 0.5, 1], d: 6.6 },
    side: { look: [0.6, 3.1, 0], dir: [1, 0.2, 0.7], d: 10 },
    line: { look: [1, 3.2, 0], dir: [0.15, 0.35, 1], d: 22 },
  };
  if (beyond) { anchors.rows = anchors.line!; anchors.rack = { look: [0, 3.2, 0], dir: [0.2, 0.22, 1], d: 12 }; }
  const pos = (on: string): V3 => ({
    rack: [1.6, 5.2, 1.4], low: [1.6, 2.0, 1.4], tray: [1.4, tY + 0.6, tz + 0.4], chip: [0.4, tY + 0.5, tz], pipe: [-1.6, 4.4, -0.6],
    top: [1, 7.4, 1], sign: [0, 8, -2],
  } as Record<string, V3>)[on] ?? [0, 5, 0];
  // the dot of light from the ceiling
  const drop = has("pulse") ? Math.max(0, Math.min(1, (f - at("pulse")) / 26)) : 0;
  const rise = p.beat.id === "b_halls" && has("pulse") ? drop : 0;
  const blink = hot("blink");
  // the grid of tiny lights on the pulled-out tray: thousands of sums at once
  const grid = hot("grid"), sums = hot("sums");
  return (
    <Shot p={p} b={b} anchors={anchors} seed="hall" wall={false} backdrop={NIGHT} floor="reflect" bloom={1.15} light={0.9}
      dust={{ c: [0, 4, -8], r0: 6, r1: 22, size: 0.08, color: "#9cc4ff" }} fog={{ color: "#03050c", near: 18, far: 70 }}>
      {/* floor tiles and the ceiling's light strips */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.002, -20]}><planeGeometry args={[60, 90]} /><meshStandardMaterial map={grainTexture("hallfloor", "#10141c", 30, 9000, "rgba(140,170,220,0.25)", 1024, 1024, 0.5, 1.2, 10)} roughness={0.6} transparent opacity={0.7} /></mesh>
      <FloorGrid x0={-14} x1={14} z0={-60} z1={10} y={0.01} step={1.2} color="#26324a" o={0.5} />
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} position={[0, 11, 4 - i * 5.5]} material={glow("#bcd6ff", q(lights * (i * 0.08 < lights + 0.1 ? 0.55 : 0.1), 10))}><boxGeometry args={[1.2, 0.06, 3.2]} /></mesh>
      ))}
      {/* the rows of racks either side of the aisle */}
      {[-1, 1].map((s) => Array.from({ length: ROWS }, (_, i) => (
        <group key={`${s}-${i}`} position={[s * 4.4, 0, -4 - i * 2.4]} rotation-y={-s * Math.PI / 2} scale={2.6}>
          <ServerRack seed={`h${s}${i}`} lod="low" ledColor={i % 3 ? TECH.cyan : GREEN} />
          <mesh position={[0, RACK.h + 0.03, 0]} material={glow(GREEN, q(lights * (fillT > i ? 0.9 : 0.25), 10))}><boxGeometry args={[RACK.w, 0.02, RACK.d]} /></mesh>
        </group>
      )))}
      {/* more rows rising out of the dark behind (the hook's scale) */}
      {!beyond && rows > 0.01 && [-1, 1].map((s) => Array.from({ length: 6 }, (_, i) => (
        <group key={`r${s}-${i}`} position={[s * 10, -7 * (1 - rows), -10 - i * 3]} rotation-y={-s * Math.PI / 2} scale={2.6}>
          <ServerRack seed={`r${s}${i}`} lod="low" />
          <mesh position={[0, RACK.h + 0.03, 0]} material={glow(GREEN, q(fillT > i ? 0.9 : 0.2, 10))}><boxGeometry args={[RACK.w, 0.02, RACK.d]} /></mesh>
        </group>
      )))}
      {/* our rack */}
      <Hit f={f} hit={b.hit0}><HeroRack f={f} lit={q(hero * (0.5 + 0.5 * blink), 10)} out={out} outAt={OUT_I} cool={q(cool, 10)} one={q(one, 10)} sw={0.2} /></Hit>
      {/* beyond the rack: seven more of these racks rise in a line, then glowing links join their tops */}
      {beyond && LINE.map((x, i) => {
        const r = has("rows") ? k("rows", 24) : 1;
        const lit = fillT > i + 1 ? 1 : 0.25;
        return (
          <group key={x} position={[x * 2.9, -7 * (1 - r), 0]}>
            <HeroRack f={f + i * 7} lit={q(0.3 + 0.6 * lit, 10)} one={q(hot("one", 18), 10)} sw={0.2} />
          </group>
        );
      })}
      {beyond && has("links") && LINE.concat([0]).sort((a, c) => a - c).slice(0, -1).map((x, i, arr) => (
        <Beam key={i} a={[x * 2.9, RACK_H.h + 0.25, 0]} b={[(arr[i + 1] ?? x + 1) * 2.9 + (arr[i + 1] === undefined ? 0 : 0), RACK_H.h + 0.25, 0]} r={0.05} color={GREEN}
          o={q(hot("links", 20) * (0.6 + 0.4 * Math.sin(f * 0.2 + i)), 10)} />
      ))}
      {beyond && has("links") && <Beam a={[-1, RACK_H.h + 0.25, 0]} b={[1, RACK_H.h + 0.25, 0]} r={0.05} color={GREEN} o={q(hot("links", 20), 10)} />}
      {beyond && one > 0.02 && <mesh position={[1.45, RACK_H.h + 0.35, 0]} material={glow(GREEN, q(one * 0.9, 10))}><boxGeometry args={[8 * 2.9 + 0.4, 0.05, 0.05]} /></mesh>}
      {/* the tray pulled out: its chips glow, a grid of lights works on it */}
      {out > 0.05 && (
        <group position={[0, tY + 0.12, tz - 0.9]}>
          {[-0.55, 0.15].map((x, i) => (
            <mesh key={i} position={[x, 0, 0]} rotation-x={-Math.PI / 2} material={glow(i ? "#ffb340" : TECH.cyan, q(0.25 + 0.75 * Math.max(hot("chip"), hot("seam") * 0.6), 10))}><planeGeometry args={[0.5, 0.6]} /></mesh>
          ))}
          {has("seam") && <mesh position={[-0.55, 0.01, 0]} rotation-x={-Math.PI / 2} material={glow(TECH.white, q(hot("seam"), 10))}><planeGeometry args={[0.03, 0.6]} /></mesh>}
          {has("spark") && <mesh position={[-0.5, 0.06, 0.1]} material={glow(TECH.white, q(hot("spark", 6) * (0.5 + 0.5 * Math.sin(f * 0.9)), 10))}><sphereGeometry args={[0.07, 10, 8]} /></mesh>}
          {grid > 0.02 && Array.from({ length: 72 }, (_, i) => {
            const cx = i % 12, cz = Math.floor(i / 12);
            const w = sums > 0.02 ? 0.5 + 0.5 * Math.sin(f * 0.35 - cx * 0.6 - cz * 0.4) : 0.6;
            return <mesh key={i} position={[-0.95 + cx * 0.17, 0.03, -0.42 + cz * 0.17]} rotation-x={-Math.PI / 2} material={glow(i % 5 ? TECH.cyan : "#ffffff", q(grid * w, 10))}><planeGeometry args={[0.1, 0.1]} /></mesh>;
          })}
        </group>
      )}
      {/* heat rising off the trays, air streaks */}
      {has("heat") && Array.from({ length: 6 }, (_, i) => {
        const u = ((f * 0.01 + i / 6) % 1);
        return <mesh key={i} position={[-0.6 + i * 0.24, 1 + u * 6, RACK_H.d / 2 + 0.3]} material={glow("#ff9a3a", q(hot("heat") * 0.35 * (1 - u), 10))}><planeGeometry args={[0.18, 0.5]} /></mesh>;
      })}
      {has("fans") && Array.from({ length: 4 }, (_, i) => {
        const u = ((f * 0.02 + i / 4) % 1);
        return <Beam key={i} a={[-3 + u * 6, 1.2 + i * 1.3, RACK_H.d / 2 + 1.2]} b={[-2.2 + u * 6, 1.2 + i * 1.3, RACK_H.d / 2 + 1.2]} r={0.015} color="#cfe6ff" o={q(hot("fans") * 0.35, 10)} />;
      })}
      {/* the dot of light from the ceiling (or rising out of the hall) */}
      {has("pulse") && drop > 0 && drop < 1 && !rise && <mesh position={[0, 12 - (12 - RACK_H.h - 0.2) * drop, 0]} material={glow(TECH.white, 1)}><sphereGeometry args={[0.18, 12, 8]} /></mesh>}
      {rise > 0 && rise < 1 && <mesh position={[0, 2 + 14 * rise, -8]} material={glow(TECH.white, 1)}><sphereGeometry args={[0.2, 12, 8]} /></mesh>}
      {has("land") && <Ripples f={f} start={at("land")} position={[0, RACK_H.h + 0.05, 0]} reach={1.6} color={TECH.cyan} />}
      {has("pulseb") && (() => { const u = Math.max(0, Math.min(1, (f - at("pulseb")) / 18)); return u > 0 && u < 1 ? <mesh position={[0, tY + 0.2, tz - 2.6 * u]} material={glow(TECH.white, 1)}><sphereGeometry args={[0.12, 12, 8]} /></mesh> : null; })()}
      {has("mark") && <mesh position={[0, tY, tz + 0.02]} material={glow(TECH.white, q(Math.max(0, 1 - (f - at("mark")) / 16) * (f >= at("mark") ? 0.5 : 0), 10))}><planeGeometry args={[2, 0.2]} /></mesh>}
      <Words b={b} pos={pos} signAt={() => [0, 8.2, -1.5]} px={44} off={[0.6, 0.5, 0]} signH={0.7} />
      {/* the pipe that glows with coolant is part of HeroRack; a faint label leader on it */}
      <mesh position={[0, 0, 0]} material={mat("clay", "#000000")} visible={false}><boxGeometry args={[0.01, 0.01, 0.01]} /></mesh>
    </Shot>
  );
};
export default Hall;
