// Membrane: the inside of a cheap office keyboard: a rubber dome over three thin plastic sheets on a dark bench. Actions
// (params.moments `do`): cap, lift (the keycap lifts away), stack, dome (the rubber dome swells up), squish, layers (the
// sheets float apart: an exploded view), count, top, tracks (silver tracks light), flow (current runs along them),
// spacer, holes (the spacer's holes glow), stackup (the sheets close up), press, collapse (the dome collapses), push (the
// top sheet bends down), hole, touch (the tracks touch and spark), lamp, switchside (a metal switch beside it), both,
// spot, tag (a price tag), hush, spill (coffee drops roll off), chip, pull, many (contacts light across the sheets),
// grid, ask. Figures only from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, ExplodedView, glow, mat, type V3 } from "../../three/index";
import { Ask, Beam, FloorGrid, PulseRing, q, Shot, useBeat, WARM, Words, type Anchor } from "./kit";
import { AMBER, Chip, Keycap, KeySwitch, Lamp, plastic, firstHit, Hit, Wall } from "./kb";

const W = 4.2, D = 2.8;
const HOLES: [number, number][] = [];
for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) HOLES.push([i * 0.8, j * 0.8]);
const SILVER = "#d8e2f0";

const Sheet: React.FC<{ y: number; color: string; o?: number; tracks?: number; flow?: number; f: number; holes?: number; spacer?: boolean; lit?: number; many?: number; grid?: number }> = ({ y, color, o = 0.75, tracks = 0, flow = 0, f, holes = 0, spacer = false, lit = 0, many = 0, grid = 0 }) => (
  <group position={[0, y, 0]}>
    <mesh material={plastic(color, o, "glossy")}><boxGeometry args={[W, 0.03, D]} /></mesh>
    {lit > 0.02 && <mesh position={[0, 0.02, 0]} material={glow(color, q(0.25 * lit, 10))}><boxGeometry args={[W, 0.005, D]} /></mesh>}
    {spacer && HOLES.map(([x, z], i) => (
      <mesh key={i} position={[x, 0.017, z]} rotation-x={-Math.PI / 2} material={holes > 0.02 ? glow("#9fe0ff", q(0.3 + 0.6 * holes, 10)) : mat("blackPlastic", "#0b0d12")}><circleGeometry args={[0.17, 24]} /></mesh>
    ))}
    {!spacer && (
      <group position={[0, 0.02, 0]}>
        {HOLES.map(([x, z], i) => (
          <mesh key={i} position={[x, 0, z]} rotation-x={-Math.PI / 2} material={glow(SILVER, q(0.25 + 0.6 * Math.max(tracks, many * (0.4 + 0.6 * ((i * 7) % 3) / 2)), 10))}><circleGeometry args={[0.13, 20]} /></mesh>
        ))}
        {[-0.8, 0, 0.8].map((z) => <mesh key={z} position={[0, 0, z]} material={glow(SILVER, q(0.15 + 0.6 * tracks, 10))}><boxGeometry args={[W - 0.4, 0.004, 0.025]} /></mesh>)}
        {grid > 0.02 && [-1.6, -0.8, 0, 0.8, 1.6].map((x) => <mesh key={x} position={[x, 0.002, 0]} material={glow(SILVER, q(0.5 * grid, 10))}><boxGeometry args={[0.025, 0.004, D - 0.4]} /></mesh>)}
        {flow > 0.02 && [-0.8, 0, 0.8].map((z, i) => (
          <mesh key={i} position={[-W / 2 + 0.2 + ((f * 0.05 + i * 0.7) % (W - 0.4)), 0.01, z]} material={glow("#ffffff", 1)}><sphereGeometry args={[0.04, 8, 6]} /></mesh>
        ))}
      </group>
    )}
  </group>
);

const Membrane: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const anchors: Record<string, Anchor> = {
    all: { look: [0, 0.5, 0], dir: [0.3, 0.6, 1], d: 6.0 },
    dome: { look: [0, 0.7, 0], dir: [0.35, 0.45, 1], d: 3.6 },
    layers: { look: [0, 0.6, 0], dir: [0.5, 0.35, 1], d: 4.6 },
    contact: { look: [0, 0.15, 0], dir: [0.4, 0.5, 1], d: 2.8 },
  };
  const exploded = has("layers");
  const sep = exploded ? k("layers", 45) * (1 - k("stackup", 20)) : 0;
  const ytop = 0.15, yspa = 0.1, ybot = 0.05;
  const pos = (on: string): V3 => ({
    dome: [0.5, 1.2, 0.3], top: [1.6, ytop + 0.9 * sep + 0.3, 1.2], layers: [1.6, yspa + 0.45 * sep + 0.3, 1.2], bottom: [1.6, ybot + 0.3, 1.2],
  } as Record<string, V3>)[on] ?? [0.5, 1.2, 0.3];
  const signAt = (): V3 => [0, 2.4, -1.8];
  const press = Math.max(k("press", 8), k("collapse", 8), has("both") ? k("both", 8) : 0);
  const collapse = Math.max(k("collapse", 8), press);
  const push = Math.max(k("push", 8), k("hole", 8), collapse);
  const touch = Math.max(k("touch", 5), has("touch") && !has("press") && !has("collapse") ? 1 : 0, push > 0.95 ? 1 : 0);
  const capOn = has("cap");
  const lift = k("lift", 18);
  const domeS = has("dome") ? 0.3 + 0.7 * k("dome", 14) : 1;
  const squish = has("squish") && f >= at("squish") ? 1 - 0.3 * Math.sin(Math.PI * Math.min(1, (f - at("squish")) / 14)) : 1;
  const domeY = 1 - 0.6 * collapse;
  const count = (i: number) => has("count") && f >= at("count") + i * 8 && f < at("count") + i * 8 + 10 ? 1 : 0;
  const tracks = Math.max(k("tracks", 12), has("flow") ? 1 : 0, touch * 0.5);
  const lampOn = Math.max(k("lamp", 8), has("both") ? k("both", 8) : 0) * (touch > 0.5 ? 1 : 0);
  const sparkK = has("touch") && f >= at("touch") ? Math.max(0, 1 - (f - at("touch")) / 10) : 0;
  const tilt = has("pull") ? 0.05 * k("pull", 30) : 0;
  const dome = (
    <group scale={[domeS, domeS * domeY * squish, domeS]}>
      <mesh rotation-x={Math.PI} position={[0, 0.0, 0]} material={mat("rubber", "#5a5d66", { roughness: 0.7 })}><sphereGeometry args={[0.5, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /></mesh>
      <mesh position={[0, 0.0, 0]} material={mat("rubber", "#4c4f58")}><cylinderGeometry args={[0.5, 0.56, 0.05, 28]} /></mesh>
    </group>
  );
  return (
    <Shot p={p} b={b} anchors={anchors} seed="membrane" backdrop={WARM} floor="reflect" bloom={1.15} light={0.85}
      dust={{ c: [0, 1, 0], r0: 2.5, r1: 9, size: 0.05, color: "#ffd9a8" }}>
      <Wall z={-4} tint="#8a6a3a" />
      <group rotation-x={tilt}>
        <Block size={[8, 0.05, 5]} radius={0.02} material={mat("clay", "#2a2018", { roughness: 0.8 })} position={[0, -0.03, 0]} />
        <FloorGrid x0={-3.9} x1={3.9} z0={-2.4} z1={2.4} y={0.004} step={0.4} color="#4a3a28" o={0.5} />
        <Hit f={f} hit={firstHit(b)} amp={0.05}>
        <ExplodedView start={exploded ? at("layers") : 1e9} dur={45} back={has("stackup") ? at("stackup") : undefined} parts={[
          { key: "bottom", core: true, at: [0, 0, 0], node: <Sheet y={ybot} color="#7fb0d8" o={0.7} tracks={tracks} flow={has("flow") ? 1 : 0} f={f} lit={count(2)} many={k("many", 20)} grid={k("grid", 16)} /> },
          { key: "spacer", at: [0, 0.01, 0], dir: [0, 1, 0], dist: 0.45, node: <Sheet y={yspa} color="#d8d2b8" o={0.55} spacer holes={Math.max(k("holes", 12), k("spacer", 12) * 0.4)} f={f} lit={Math.max(count(1), k("spacer", 12))} /> },
          { key: "top", at: [0, 0.02, 0], dir: [0, 1, 0], dist: 0.9, node: (
            <group>
              <Sheet y={ytop} color="#9fc8e8" o={0.6} tracks={tracks} flow={has("flow") ? 1 : 0} f={f} lit={Math.max(count(0), k("top", 12))} />
              {/* the patch of top sheet under the dome, pushed down through the hole */}
              <mesh position={[0, ytop - 0.06 * push, 0]} material={glow(SILVER, q(0.3 + 0.7 * touch, 10))}><cylinderGeometry args={[0.15, 0.15, 0.02, 20]} /></mesh>
            </group>
          ) },
          { key: "dome", at: [0, 0.03, 0], dir: [0, 1, 0], dist: 1.3, node: <group position={[0, ytop + 0.02, 0]}>{dome}</group> },
        ]} />
        </Hit>
        {sparkK > 0.02 && <group position={[0, ytop, 0.0]}><mesh material={glow("#fff4c0", 1)} scale={0.5 + sparkK}><sphereGeometry args={[0.06, 10, 8]} /></mesh><pointLight intensity={4 * sparkK} distance={2} color="#ffe6a0" /></group>}
        {/* the keycap: on the dome, lifted away, or pressing */}
        <Keycap position={capOn ? [-2.6 * lift, 0.62 + 1.1 * Math.sin(Math.PI * lift) - 0.62 * lift - 0.25 * press, 1.0 * lift] : [-2.6, 0, 1.0]} scale={0.72} ch="J" color="#d9d6cc" />
        {/* the lamp wired to the two tracks */}
        {(has("lamp") || has("both")) && (
          <group>
            <Lamp position={[2.7, 0, 0.6]} on={lampOn} />
            <Beam a={[W / 2 - 0.1, 0.07, 0.4]} b={[2.7, 0.07, 0.4]} r={0.015} color={lampOn > 0.1 ? AMBER : "#5a5f6a"} o={1} />
            <Beam a={[W / 2 - 0.1, 0.17, 0.8]} b={[2.7, 0.07, 0.8]} r={0.015} color={lampOn > 0.1 ? AMBER : "#5a5f6a"} o={1} />
          </group>
        )}
        {/* the metal switch beside it: different parts, same idea */}
        {(has("switchside") || has("both")) && f >= Math.min(at("switchside"), at("both")) && (
          <group position={[-2.6, 0, -0.6]} scale={0.7 * k("switchside", 16, 1)}>
            <KeySwitch press={has("both") ? k("both", 8) : 0} touch={has("both") ? k("both", 8) : 0} leafLit={has("both") ? k("both", 8) : 0} />
          </group>
        )}
        {has("spot") && f >= at("spot") && <PulseRing f={f} start={at("spot")} at={[0, ytop + 0.05, 0]} r={0.6} color={AMBER} />}
        {has("spot") && f >= at("spot") && <PulseRing f={f} start={at("spot")} at={[-2.6, 0.6, -0.6]} r={0.6} color={AMBER} />}
        {/* a price tag swinging from the corner */}
        {has("tag") && f >= at("tag") && (
          <group position={[1.9, 0.9, 1.1]} rotation-z={0.25 * Math.sin((f - at("tag")) * 0.12) * (1 - k("tag", 40))} scale={k("tag", 10)}>
            <Beam a={[0, 0.4, 0]} b={[0, 0, 0]} r={0.008} color="#d8d2c0" o={1} />
            <Block size={[0.5, 0.3, 0.02]} radius={0.04} material={mat("white", "#f0e6c8")} position={[0, -0.15, 0]} />
          </group>
        )}
        {/* quiet: a muffled ring that barely spreads */}
        {has("hush") && f >= at("hush") && <PulseRing f={f} start={at("hush")} at={[0, 0.9, 0]} r={0.4} color="#6a6f7a" flat={false} />}
        {/* spilled coffee beading and rolling off the top sheet */}
        {has("spill") && f >= at("spill") && [0, 1, 2, 3].map((i) => {
          const u = Math.min(1, (f - at("spill") - i * 4) / 34);
          if (u <= 0) return null;
          const x = 0.6 + i * 0.35 + 1.4 * u, y = u < 0.6 ? ytop + 0.06 : ytop + 0.06 - 1.5 * (u - 0.6);
          return <mesh key={i} position={[Math.min(x, W / 2 + 0.05), Math.max(y, 0.04), -0.3 + 0.2 * i]} material={mat("glossy", "#5a3418", { roughness: 0.1 })}><sphereGeometry args={[0.07, 12, 10]} /></mesh>;
        })}
        {has("chip") && <Chip position={[1.8, 0.25, -1.0]} s={0.8 * k("chip", 12)} lit={k("chip", 12)} />}
      </group>
      <Ask b={b} at={[0, 1.8, -0.5]} px={150} />
      <Words b={b} pos={pos} signAt={signAt} px={46} />
    </Shot>
  );
};
export default Membrane;
