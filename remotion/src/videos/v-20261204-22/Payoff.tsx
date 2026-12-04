// Payoff: "On average, one crossing still uses about {fact2} gallons of fresh water."
// Gatun Lake from above (wide), a lake-level board on a post at the water's edge. "even": a ship crosses the lake;
// "crossing": a dotted route traces behind it; "still": the board's marker slips down; "uses": a sheet of water dots lifts
// out of the lake behind the ship; "gallons" (medium): the board counts up to the figure; "fresh": a pale band shows on
// the shore where the lake dropped; "water" (close): push in on the board.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, Camera3D, direct, Dots3D, FigLabel3D, glow, JungleHills, rnd, Stage3D, TECH, WaterBox } from "../../three/index";
import type { V3 } from "../../three/index";
import { DAWN, FOG, k01, Ship, SOURCE, SourcePill } from "./props";

type Params = { fig?: { gallons?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const crossing = m.at("crossing", 12);
  const still = m.at("still", 20);
  const uses = m.at("uses", 28);
  const about = m.at("about", 44);
  const mid = m.at("mid", 52);
  const gallons = m.at("gallons", 60);
  const fresh = m.at("fresh", 66);
  const water = m.at("water", 74);
  const end = Math.max(m.end, water + 24);
  const x = -6 + f * 0.04;
  const drop = 0.5 * k01(f, still, 30);
  const lift: V3[] = Array.from({ length: Math.round(260 * k01(f, uses, 12)) }, (_, i) => {
    const t = (rnd("lf", i) + f * 0.01) % 1;
    return [x - 4 - rnd("lf", i + 300) * 6, -drop + t * 3.5, (rnd("lf", i + 600) - 0.5) * 3];
  });
  const route: V3[] = Array.from({ length: 30 }, (_, i) => [x - 4 - i * 0.6, 0.03 - drop, 0] as V3).filter((_, i) => f >= crossing + i);
  const keys = direct({}, [
    { at: 0, move: "push", look: [1.2, 0.8, 3.2], dir: [-0.3, 0.5, 0.81], from: 15, to: 13, dur: Math.max(10, gallons), fov: 42 },
    { at: gallons, move: "push", look: [2.6, 1.8, 4.6], dir: [-0.25, 0.3, 0.92], to: 8, dur: Math.max(8, water - gallons) },
    { at: water, move: "push", look: [2.8, 2.0, 4.6], dir: [-0.2, 0.25, 0.95], to: 6.5, dur: Math.max(12, end - water) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DAWN} floor={false} bloom={1.1} dof={0} blur={1} shadowBox={30} fog={FOG}
        overlay={f >= mid ? <SourcePill text={SOURCE} /> : null}>
        <Camera3D keys={keys} seed="v120422-payoff" />
        <WaterBox x0={-30} x1={30} z0={-20} z1={5} bottom={-2} level={-drop} f={f} seed="gl" glints={40} />
        {/* the shore: a bank with a pale band where the lake dropped */}
        <Block size={[60, 1.2, 4]} preset="clay" color="#5a7a43" position={[0, -0.4, 7]} />
        <mesh position={[0, -drop / 2 - 0.01, 5.02]} material={glow("#e9dcc0", k01(f, fresh, 8) > 0.05 ? 0.9 : 0.3)}><boxGeometry args={[60, Math.max(0.02, drop), 0.05]} /></mesh>
        <JungleHills x0={-28} x1={28} z={15} y={0.3} />
        <JungleHills x0={-28} x1={28} z={-24} y={0} seed="far" />
        <Ship x={x} level={-drop} f={f} hit={[uses, about, mid, gallons]} seed="lake" />
        {route.length > 1 && <Dots3D points={route} color={TECH.white} size={0.12} />}
        {lift.length > 0 && <Dots3D points={lift} color="#bfe9ff" size={0.08} />}
        {/* the lake-level board on its post */}
        <Block size={[0.14, 3, 0.14]} preset="brushed" color="#555d68" position={[3, 0.8, 4.6]} />
        <Block size={[2.4, 1.3, 0.1]} preset="glossy" color="#0d1424" position={[3, 2.2, 4.6]} />
        <mesh position={[1.95, 1.75 - 0.8 * k01(f, still, 30), 4.66]} material={glow(TECH.amber, 0.9)}><boxGeometry args={[0.2, 0.06, 0.02]} /></mesh>
        {f >= mid - 2 && <FigLabel3D fig={fig.gallons ?? ""} caption="gallons a crossing" at={[3.2, 2.4, 4.8]} start={mid} count={Math.max(10, gallons - mid + 6)} px={96} />}
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;
