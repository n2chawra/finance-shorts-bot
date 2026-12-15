// Rack: one AI rack standing in the hall, front panel open: compute trays above and below, network switch trays in
// the middle, a spine of cables down the back, coolant manifolds at the back corners, a figure panel on its top and the
// energy meter beside it. Actions: front, trays, sweep, slide (one tray slides out), plates, gpus, work, lanes, count,
// dot, split (the question breaks into tiles that fly into trays), whole, dim/undim (everything but the chips), red
// (hot or uncounted parts glow red), coolant, cool (red fades to blue), cables, spine, air/airfade (air streaks over
// the tray), fans, meter, spin, shrink, figt/figl (a plate flashes as its figure lands). Figures from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { glow, mat, TECH, type V3 } from "../../three/index";
import { Beam, Dots, lerpV, NIGHT, q, Shot, SignBoard, useBeat, Words, type Anchor, Hit, hitFrames } from "./kit";
import { COMPUTE, GREEN, HallRacks, Rack as RackModel, RACK, RACK_H, rowY, SWITCH_Y, Tile } from "./chip";
import { Meter } from "./meter";

const SLIDE = COMPUTE[13]!;
const Rack: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const lanes = Math.max(k("lanes", 22), has("whole") ? 0.4 * k("whole", 16) : 0);
  const whole = k("whole", 16);
  const sweep = has("sweep") ? (on("sweep") ? Math.min(1, (f - at("sweep")) / 24) : 0) : -1;
  const trays = has("trays") ? Math.min(1, Math.max(0, (f - at("trays")) / 30)) : 0;
  const dim = Math.max(k("dim", 14) - k("undim", 14), 0);
  const hot = Math.max(k("red", 14) - k("cool", 20) - k("coolant", 30) * (has("red") && at("coolant") > at("red") ? 1 : 0), 0);
  const dot = on("dot") && !on("split") ? lerpV([0.4, RACK_H + 2.4, 2.4], [0, RACK_H - 0.3, RACK.d / 2 + 0.4], k("dot", 20)) : null;
  const tiles = on("split") ? [3, 9, 14, 16].map((ci, i): V3 => lerpV([0, RACK_H - 0.3, RACK.d / 2 + 0.4], [-0.6 + i * 0.4, rowY(COMPUTE[ci]!), RACK.d / 2 + 0.1], Math.min(1, k("split", 22) * 1.3 - i * 0.1))) : [];
  // data beads running into the trays' chips (work)
  const work = k("work", 12);
  const workPts = work > 0.02 ? COMPUTE.filter((_, i) => i % 3 === 0).flatMap((r, i) => {
    const u = ((f * 0.03 + i * 0.21) % 1);
    return [[-0.9 + u * 1.3, rowY(r), RACK.d / 2 + 0.06] as V3];
  }) : [];
  const air = Math.max(k("air", 10) - k("airfade", 16), 0);
  const fans = k("fans", 12);
  const anchors: Record<string, Anchor> = {
    front: { look: [0, RACK_H / 2, 0], dir: [0.38, 0.15, 1], d: 7.0 },
    top: { look: [0.2, RACK_H + 0.1, 1.2], dir: [0.3, 0.12, 1], d: 6.4 },
    tray: { look: [0, rowY(SLIDE), 1.8], dir: [0.45, 1.0, 1], d: 3.6 },
    mid: { look: [0, SWITCH_Y, 1.1], dir: [0.3, 0.1, 1], d: 3.8 },
    back: { look: [0, RACK_H / 2, -1.2], dir: [-0.45, 0.12, -1], d: 6 },
    foot: { look: [0, 1.8, 1.0], dir: [0.3, 0.2, 1], d: 4.4 },
  };
  const pos = (on2: string): V3 => on2 === "top" ? [0.2, RACK_H + 0.45, 1.3] : on2 === "side" ? [2.3, 3.4, 1.2] : on2 === "foot" ? [0, 0.45, 2.0] : [0.2, RACK_H + 0.45, 1.3];
  const flash = (n: string) => (has(n) && on(n) ? Math.max(0, 1 - (f - at(n)) / 20) : 0);
  return (
    <Shot p={p} b={b} anchors={anchors} seed="rack" backdrop={NIGHT} floor="reflect" bloom={1.2} light={0.9}
      dust={{ c: [0, 2.5, 0], r0: 5, r1: 16, size: 0.08, color: "#8fc2ff" }} fog={{ color: "#03050c", near: 12, far: 36 }}>
      <group position={[0, 0, -16]}><HallRacks f={f} lit={() => 0.35} /></group>
      <Hit f={f} hit={hitFrames(b)}><RackModel f={f} trays={Math.max(trays, k("front", 10) * 0.25, has("count") ? 0.5 : 0)} gpus={Math.max(k("gpus", 14), whole * 0.8)} switches={Math.max(k("lanes", 12) * 0.6, has("count") && on("count") ? 0.5 + 0.5 * Math.abs(Math.sin((f - at("count")) * 0.2)) : 0)}
        slide={k("slide", 28)} slideRow={SLIDE} lanes={lanes} mesh={Math.max(k("lanes", 12) * 0.7, work * 0.5)} cables={Math.max(k("cables", 20), k("spine", 14))} coolant={Math.max(k("coolant", 14), k("cool", 14), has("slide") ? 0.4 : 0)}
        whole={whole} dim={dim} sweep={sweep} trayCool={Math.max(k("plates", 14), k("cool", 14))} red={hot} /></Hit>
      <Dots pts={workPts} color={TECH.amber} size={0.1} o={q(work)} />
      {/* the spine lit top to bottom */}
      {has("spine") && on("spine") && <Beam a={[0, 0.3, -RACK.d / 2 - 0.15]} b={[0, 0.3 + (RACK_H - 0.5) * k("spine", 24), -RACK.d / 2 - 0.15]} r={0.05} color={TECH.amber} o={0.9} />}
      {/* air streaks over the slid-out tray */}
      {air > 0.02 && Array.from({ length: 8 }, (_, i) => {
        const u = ((f - at("air")) * 0.05 + i / 8) % 1;
        return <Beam key={i} a={[-1.2 + u * 2.4, rowY(SLIDE) + 0.12 + i * 0.03, 2.0 + (i % 3) * 0.25]} b={[-0.7 + u * 2.4, rowY(SLIDE) + 0.12 + i * 0.03, 2.0 + (i % 3) * 0.25]} r={0.012} color="#dfe8ff" o={q(0.6 * air)} />;
      })}
      {/* fans at the rack's foot */}
      {[-0.5, 0.5].map((x, i) => (
        <group key={i} position={[x, 0.45, RACK.d / 2 + 0.05]} rotation-z={f * (0.03 + 0.4 * fans)}>
          {[0, 1, 2].map((j) => <mesh key={j} rotation-z={(j * Math.PI * 2) / 3} position={[0, 0, 0]} material={mat("brushed", "#4a505a")}><boxGeometry args={[0.36, 0.08, 0.02]} /></mesh>)}
          <mesh material={glow(TECH.cyan, q(0.1 + 0.5 * fans))}><torusGeometry args={[0.22, 0.012, 6, 24]} /></mesh>
        </group>
      ))}
      {dot && <mesh position={dot} material={glow(TECH.cyan, 1)}><sphereGeometry args={[0.1, 12, 8]} /></mesh>}
      {tiles.map((t, i) => <Tile key={i} position={t} w={0.28} h={0.18} color={TECH.amber} lit={0.9} />)}
      {/* the top figure panel and the side plate */}
      <mesh position={[0.2, RACK_H + 0.45, 1.24]} material={mat("brushed", "#1d222b")}><boxGeometry args={[2.6, 0.75, 0.06]} /></mesh>
      <mesh position={[0.2, RACK_H + 0.06, 1.28]} material={glow(GREEN, q(0.3 + 0.7 * flash("figt")))}><boxGeometry args={[2.5, 0.03, 0.02]} /></mesh>
      {has("figl") && <group>
        <mesh position={[2.3, 3.4, 1.14]} material={mat("brushed", "#1d222b")}><boxGeometry args={[2.0, 0.8, 0.06]} /></mesh>
        <mesh position={[2.3, 2.98, 1.18]} material={glow(GREEN, q(0.3 + 0.7 * flash("figl")))}><boxGeometry args={[1.9, 0.03, 0.02]} /></mesh>
        {on("figl") && <Beam a={[RACK.w / 2 + 0.05, 3.3, 1.2]} b={[1.3, 3.4, 1.15]} r={0.01} color={GREEN} o={0.7} />}
      </group>}
      <Meter b={b} position={[-2.0, RACK_H - 0.4, 1.0]} r={0.6} />
      <SignBoard b={b} at={[-2.0, 3.0, 1.4]} />
      <Words b={b} pos={pos} px={44} signAt={() => [-2.0, 3.0, 1.46]} />
    </Shot>
  );
};
export default Rack;
