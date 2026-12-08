// Rack: one rack-scale system standing in the hall, front panel open: compute trays above and below, NVLink switch
// trays in the middle, a spine of cable bundles down the back, coolant manifolds at the back corners. Actions: front,
// trays, count, sweep, slide (one tray slides out), air, coolant, plates, gpus, lanes, route, figl, switch, mesh,
// tangle, red, clear, hop, spine, cables, dim, whole, giant, figt, dot, split, pass, inset, seam. Figures from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { glow, TECH, type V3 } from "../../three/index";
import { Beam, lerpV, NIGHT, q, Shot, SignBoard, useBeat, Words, type Anchor, Hit, hitFrames } from "./kit";
import { COMPUTE, GREEN, HallRacks, Package, Rack as RackModel, RACK, RACK_H, rowY, SWITCH_Y, Tile } from "./chip";

const SLIDE = COMPUTE[13]!;
const Rack: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const lanes = Math.max(k("lanes", 22), k("route", 22), k("clear", 16), has("switch") || has("mesh") || has("hop") ? 0.999 : 0) * (has("tangle") ? (on("clear") ? 1 : 0) : 1);
  const whole = Math.max(k("whole", 16), k("giant", 16));
  const mesh = Math.max(k("mesh", 12), k("pass", 12), k("giant", 10) * 0.8);
  const tangle = Math.max(k("tangle", 18) - k("clear", 12), 0);
  const hopU = on("hop") ? Math.min(1, (f - at("hop")) / 30) : 0;
  const sweep = has("sweep") ? (on("sweep") ? Math.min(1, (f - at("sweep")) / 24) : 0) : -1;
  const trays = has("trays") ? Math.min(1, Math.max(0, (f - at("trays")) / 30)) : 0;
  // the question dot falling into the rack, the work tiles flying into trays
  const dot = on("dot") && !on("split") ? lerpV([0.4, RACK_H + 2.4, 2.4], [0, RACK_H - 0.3, RACK.d / 2 + 0.4], k("dot", 20)) : null;
  const tiles = on("split") ? [3, 9, 14, 16].map((ci, i): V3 => lerpV([0, RACK_H - 0.3, RACK.d / 2 + 0.4], [-0.6 + i * 0.4, rowY(COMPUTE[ci]!), RACK.d / 2 + 0.1], Math.min(1, k("split", 22) * 1.3 - i * 0.1))) : [];
  const anchors: Record<string, Anchor> = {
    front: { look: [0, RACK_H / 2, 0], dir: [0.38, 0.15, 1], d: 7.8 },
    top: { look: [0, RACK_H - 0.4, 0.6], dir: [0.3, 0.1, 1], d: 5 },
    tray: { look: [0, rowY(SLIDE), 1.8], dir: [0.45, 1.0, 1], d: 3.4 },
    mid: { look: [0, SWITCH_Y, 1.1], dir: [0.3, 0.1, 1], d: 3.8 },
    back: { look: [0, RACK_H / 2, -1.2], dir: [-0.45, 0.12, -1], d: 6.6 },
    foot: { look: [0, 1.0, 1.0], dir: [0.3, 0.2, 1], d: 5.2 },
  };
  const pos = (on2: string): V3 => on2 === "top" ? [0, RACK_H + 0.35, 1.3] : on2 === "plate" ? [1.75, 3.6, 1.3] : on2 === "foot" ? [0, 0.45, 2.0] : on2 === "mid" ? [1.6, SWITCH_Y + 0.3, 1.4] : on2 === "side" ? [2.0, 3.2, 1.2] : [0, RACK_H + 0.35, 1.3];
  const inset = k("inset", 16);
  return (
    <Shot p={p} b={b} anchors={anchors} seed="rack" backdrop={NIGHT} floor="reflect" bloom={1.2} light={0.9}
      dust={{ c: [0, 2.5, 0], r0: 5, r1: 16, size: 0.08, color: "#8fc2ff" }} fog={{ color: "#03050c", near: 12, far: 34 }}>
      <group position={[0, 0, -15]}><HallRacks f={f} /></group>
      <Hit f={f} hit={hitFrames(b)}><RackModel f={f} trays={Math.max(trays, k("front", 10) * 0.25, has("count") ? 0.5 : 0)} gpus={Math.max(k("gpus", 14), whole * 0.8)} switches={Math.max(k("switch", 12), k("hop", 10), mesh * 0.6)}
        slide={k("slide", 28)} slideRow={SLIDE} lanes={lanes} mesh={mesh} cables={Math.max(k("cables", 26), k("spine", 10) * 0.25)} coolant={Math.max(k("coolant", 14), has("slide") ? 0.4 : 0)}
        whole={whole} dim={k("dim", 14)} sweep={sweep} trayCool={k("plates", 14)} tangle={has("red") && on("red") ? tangle * (0.6 + 0.4 * Math.abs(Math.sin(f * 0.3))) : tangle} hop={hopU} /></Hit>
      {/* air streaks over the slid-out tray, fading: air alone isn't enough here */}
      {on("air") && Array.from({ length: 6 }, (_, i) => {
        const u = ((f - at("air")) * 0.05 + i / 6) % 1, o = q(0.5 * (1 - k("coolant", 10)));
        return <Beam key={i} a={[-1.2 + u * 2.4, rowY(SLIDE) + 0.15 + i * 0.03, 2.2 + (i % 3) * 0.2]} b={[-0.8 + u * 2.4, rowY(SLIDE) + 0.15 + i * 0.03, 2.2 + (i % 3) * 0.2]} r={0.01} color="#dfe8ff" o={o} />;
      })}
      {dot && <mesh position={dot} material={glow(TECH.cyan, 1)}><sphereGeometry args={[0.1, 12, 8]} /></mesh>}
      {tiles.map((t, i) => <Tile key={i} position={t} w={0.28} h={0.18} color={TECH.amber} lit={0.9} />)}
      {/* a package with its two dies floating beside the rack (n_two) */}
      {inset > 0.02 && <group position={[2.4, 3.0, 0.8]} scale={0.42 * q(inset)} rotation-x={0.8}>
        <Package f={f} lit={0.6} part={0.5 * (1 - k("seam", 14))} seam={1} one={k("seam", 14)} />
      </group>}
      {on("figl") && <Beam a={[RACK.w / 2 + 0.05, 3.4, 1.3]} b={[1.5, 3.55, 1.3]} r={0.01} color={GREEN} o={0.7} />}
      <SignBoard b={b} at={[-2.6, 3.4, 0.6]} />
      <Words b={b} pos={pos} px={44} signAt={() => [-2.6, 3.4, 0.66]} />
    </Shot>
  );
};
export default Rack;
