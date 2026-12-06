// Spine: the rack turned round. Down its back runs the copper spine; the switch trays in the middle glow amber; pulses
// leave a tray at the top, drop through the switches and come out at a tray at the bottom; trays light one by one and a
// green outline closes round the whole rack (seventy-two GPUs acting as one). From the front, a big glowing model
// splits into slices that slide into the trays.
// Actions: turn, one, two, all, onerack, glint, cables, shine, hop, hops, lit, switch, blink, flash, tray, fig, name,
// count, chip, glow, grow, model, split, into.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { glow, TECH, type V3 } from "../../three/index";
import { BWPackage, GREEN, HeroRack, RACK_H, switchY, trayY } from "./chip";
import { FloorGrid, NIGHT, q, Hit, Shot, useBeat, Words, type Anchor } from "./kit";

const Spine: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const hot = (n: string, d = 14) => (has(n) ? k(n, d) : 0);
  const front = p.beat.id === "n_model";
  const turn = front ? 0 : has("turn") ? hot("turn", 40) : 1;
  const cables = front ? 0 : Math.max(hot("cables", 30), has("cables") ? 0 : 1);
  const hop = Math.max(hot("hop"), hot("hops") * 1.0, hot("fig") * 0.6);
  const sw = Math.max(hot("switch"), hot("flash") * (0.5 + 0.5 * Math.sin(f * 0.6)), hot("hop") * 0.6, 0.2);
  const one = Math.max(hot("onerack", 18), front ? 0 : hot("one", 18) * 0.5 * (p.beat.id === "turn" ? 1 : 0));
  const allT = has("all") ? (f - at("all")) / 2.5 : -1;
  const twoK = hot("two");
  const grow = hot("grow", 20);
  const { w, d, h } = RACK_H;
  const anchors: Record<string, Anchor> = {
    back: { look: [0, 3.2, 0], dir: [0.3, 0.2, 1], d: 11 },
    switch: { look: [0, switchY(4), 0.6], dir: [0.35, 0.25, 1], d: 7.4 },
    top: { look: [0, 5.2, 0.6], dir: [0.3, 0.2, 1], d: 7.4 },
    all: { look: [-1.2, 3.2, 0], dir: [0.15, 0.25, 1], d: 13 },
    front: { look: [0, 3.2, 1.2], dir: [0.35, 0.2, 1], d: 12.5 },
  };
  const pos = (on: string): V3 => ({
    spine: [0.6, 4.2, d / 2 + 0.4], switch: [1.3, switchY(4) + 0.3, d / 2 + 0.3], top: [1.3, h + 0.9, 0.6],
  } as Record<string, V3>)[on] ?? [0, h + 1, 0];
  // trays lighting one after another (on the side facing us)
  const zFace = d / 2 + 0.06;
  const trayGlow = (i: number) => Math.max(allT > i ? 1 : 0, twoK > 0.02 && (i === 3 || i === 14) ? twoK : 0, hot("tray") > 0.02 && i === 5 ? hot("tray") : 0, hot("lit") * 0.6, hot("glow") * 0.4);
  // the model block (front view)
  const model = hot("model", 20), split = hot("split", 20), into = hot("into", 30);
  return (
    <Shot p={p} b={b} anchors={anchors} seed={front ? "spine-front" : "spine"} backdrop={NIGHT} floor="reflect" bloom={1.15} light={0.95}
      dust={{ c: [0, 3, 0], r0: 5, r1: 16, size: 0.07, color: "#ffd6a0" }} fog={{ color: "#03050c", near: 16, far: 46 }}>
      <FloorGrid x0={-10} x1={10} z0={-8} z1={8} y={0.01} step={1} color="#2a2f44" o={0.5} />
      <Hit f={f} hit={b.hit0} amp={0.02}><group rotation-y={Math.PI * turn}>
        <HeroRack f={f} lit={q(0.4 + 0.4 * hot("blink"), 10)} sw={q(sw, 10)} cables={q(cables, 20)} hop={q(hop, 10)} one={q(one, 10)} cool={0.3}
          out={0} outAt={-1} />
        {/* shine on the copper */}
        {hot("shine") > 0.02 && <mesh position={[-w / 2 + ((f - at("shine")) * 0.08) % w, h / 2, -d / 2 - 0.15]} material={glow("#ffd6a0", q(0.35 * hot("shine"), 10))}><planeGeometry args={[0.3, h - 0.8]} /></mesh>}
        {hot("glint") > 0.02 && <mesh position={[0, h / 2, -d / 2 - 0.12]} rotation-y={Math.PI} material={glow("#ffffff", q(0.15 * hot("glint") * (1 - hot("glint")) * 4, 10))}><planeGeometry args={[w, h]} /></mesh>}
      </group></Hit>
      {/* trays lighting on the face toward us */}
      {Array.from({ length: RACK_H.trays }, (_, i) => {
        const g = trayGlow(i);
        return g > 0.02 ? <mesh key={i} position={[0, trayY(i), zFace + 0.05]} material={glow(GREEN, q(0.55 * g, 10))}><planeGeometry args={[w * 0.86, 0.06]} /></mesh> : null;
      })}
      {/* the little chip with two dies, beside the rack (the payoff) */}
      {has("chip") && (
        <group position={[-3.6, 3.0 + 0.2 * Math.sin(f * 0.05), 1]} rotation-x={0.9} scale={0.75 * hot("chip", 16)}>
          <BWPackage lit={0.7} seam={0.6} hbm={0.3} one={q(hot("one", 18), 10)} f={f} />
        </group>
      )}
      {grow > 0.02 && <mesh position={[0, h / 2, 0]} material={glow(GREEN, q(0.08 * grow, 10))}><boxGeometry args={[w + 0.6 * grow, h + 0.6 * grow, d + 0.6 * grow]} /></mesh>}
      {/* the model: one big glowing block that splits into slices, each sliding into a tray */}
      {front && model > 0.02 && Array.from({ length: 9 }, (_, i) => {
        const tI = i * 2;
        const y0 = 3.0 + (i - 4) * (0.28 + 0.25 * split);
        const y1 = trayY(tI);
        const y = y0 + (y1 - y0) * into;
        const z = 4.2 - 2.6 * into;
        const s = 1 + 0.6 * grow * (1 - split);
        return <mesh key={i} position={[0, y, z]} scale={[s * (1 - 0.3 * into), s, s]} material={glow(i % 2 ? "#ffb340" : "#ffd27a", q(0.5 * model, 10))}><boxGeometry args={[1.8, 0.26, 1.0]} /></mesh>;
      })}
      <Words b={b} pos={pos} signAt={() => [-3.2, 7.2, -1]} px={44} off={[0.5, 0.5, 0]} signH={0.6} />
    </Shot>
  );
};
export default Spine;
