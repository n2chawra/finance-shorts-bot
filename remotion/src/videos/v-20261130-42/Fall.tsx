// Fall: "The pier dropped, two spans fell {fact1} feet into the creek, and {fact3} vehicles went in before the road was closed."
// The bridge side-on from the bank in the flood: silence, pier three's columns go red at the base ("pier"); the pier tips
// and sinks into the hollow, sub-boom ("dropped"); the two spans it carried fold down into the creek with spray
// ("spans"); a height bracket on the standing pier beside the gap shows the drop ("feet"); a counter on a Thruway sign at
// the gap's edge ticks up the vehicles that went in ("vehicles"); a red ROAD CLOSED barrier swings down ("closed").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Bracket3D, Camera3D, direct, FigLabel3D, Focus, glow, mat } from "../../three/index";
import { Banks, BED, Bridge, DECK, Flood, P2, P3, PIER_X, RainFall, Shot3D } from "./World";

type Params = { fig?: { height?: string; vehicles?: string } };

const Fall: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const pier = m.at("pier", 4), dropped = m.at("dropped", 18), spans = m.at("spans", 30), feet = m.at("feet", 55), vehicles = m.at("vehicles", 80), closed = m.at("closed", 110);
  const drop = m.lerp([dropped, dropped + 20], [0, 1]);
  const fold = m.lerp([dropped + 4, spans + 14], [0, 1]);
  const keys = direct({}, [
    { at: 0, move: "push", look: [P3, 0.6, 0], dir: [0.1, 0.12, 1], from: 8.5, to: 7.5, dur: Math.max(8, dropped), fov: 44 },
    { at: spans, move: "pullback", look: [-0.6, 1.8, 0], dir: [0.12, 0.2, 1], from: 13.5, to: 15.5, dur: Math.max(10, m.end - spans) },
  ]);
  const spray = m.lerp([spans, spans + 26], [0, 1]);
  const gapEdge = PIER_X[1]! + 3.2; // the standing end west of the gap (pier 2)
  const barrier = m.lerp([closed, closed + 10], [0, 1]);
  return (
    <Shot3D f={f}>
      <Camera3D keys={keys} seed="sch-fall" drift={0.012} />
      <Focus at={[P3, 1, 0]} range={8} />
      <Banks />
      <Flood f={f} />
      <Bridge
        piers={{ 3: { hot: f >= pier ? 1 : 0.4, drop, tilt: -0.35 * drop } }}
        spans={{ 2: { fold, hinge: "left", hot: fold > 0 ? 0.3 : 0 }, 3: { fold, hinge: "right", hot: fold > 0 ? 0.3 : 0 } }} />
      {spray > 0 && spray < 1 ? Array.from({ length: 46 }, (_, i) => {
        const a = (i / 46) * Math.PI * 2;
        return (
          <mesh key={i} position={[P3 + Math.cos(a) * (0.5 + 2.4 * spray), 0.1 + 2.2 * spray * Math.abs(Math.sin(a * 3)) - 2 * spray * spray, Math.sin(a) * 1.4 * spray]} material={glow("#e8ddc8", 0.75 * (1 - spray))}>
            <sphereGeometry args={[0.09, 6, 6]} />
          </mesh>
        );
      }) : null}
      {f >= feet ? <Bracket3D from={[P2 + 0.5, DECK, 1.2]} to={[P2 + 0.5, 0, 1.2]} side={[1, 0, 0]} fig={`${fig.height ?? ""} FT`} start={feet} px={60} /> : null}
      {/* the Thruway sign at the west edge of the gap, its counter ticking up */}
      <group position={[gapEdge - 0.35, DECK + 0.1, 1.25]} rotation-y={0.12}>
        {[-0.6, 0.6].map((x) => <mesh key={x} position={[x, 0.7, 0]} material={mat("brushed", "#8a9097")}><boxGeometry args={[0.06, 1.4, 0.06]} /></mesh>)}
        <mesh position={[0, 1.75, 0.02]} material={mat("white", "#1f6b3a")}><boxGeometry args={[1.9, 1.25, 0.04]} /></mesh>
        <mesh position={[0, 1.75, 0.0]} material={mat("white", "#f2f2f2")}><boxGeometry args={[1.98, 1.33, 0.02]} /></mesh>
      </group>
      {f >= vehicles ? <FigLabel3D fig={fig.vehicles ?? ""} caption="VEHICLES" at={[gapEdge - 0.35, DECK + 1.85, 1.4]} start={vehicles} count={14} px={110} height={0.75} plate={false} /> : null}
      {barrier > 0 ? (
        <group position={[gapEdge - 0.1, DECK + 0.35, 0]} rotation-x={(1 - barrier) * 1.4}>
          {Array.from({ length: 6 }, (_, i) => (
            <mesh key={i} position={[0, 0, -0.85 + i * 0.34]} material={i % 2 ? mat("white", "#f2f2f2") : glow("#ff3b30", 0.95)}><boxGeometry args={[0.06, 0.12, 0.34]} /></mesh>
          ))}
        </group>
      ) : null}
      <RainFall f={f} />
    </Shot3D>
  );
};
export default Fall;
