// Steps: "So how high does it go? Three chambers like this, one after another, take it {fact1} feet up, onto Gatun Lake."
// The whole flight from the side (wide). "three": the chambers light up the hill; "chambers": pull back; "another": the
// ship moves up chamber by chamber; "take": a height gauge on the top wall starts to climb; "feet" (medium): it lands on
// the figure; "Gatun": the ship sails out onto the lake; "lake" (wide): the lake glints.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, FigLabel3D, glow, Label3D, LOCK, Stage3D, TECH } from "../../three/index";
import { DAWN, FOG, Flight, k01, Ship } from "./props";

type Params = { fig?: { lift?: string } };

const Steps: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const high = m.at("high", 2);
  const three = m.at("three", 20);
  const another = m.at("another", 30);
  const take = m.at("take", 44);
  const feet = m.at("feet", 70);
  const gatun = m.at("gatun", 80);
  const lake = m.at("lake", 90);
  const end = Math.max(m.end, lake + 20);
  const { L, H } = LOCK;
  const u = k01(f, another, Math.max(20, gatun - another), (t) => t);
  const pos = u * 3; // chambers climbed, 0..3
  const x = 4.6 + pos * L;
  const ci = Math.min(2, Math.floor(pos + 0.0001));
  const level = Math.min(3, 1 + pos) * H;
  const levels = [0, 1, 2].map((i) => (i < ci ? 1 : i === ci ? Math.min(1, 0.5 + (pos - ci)) : 0));
  const gates = [0, 1, 2, 3].map((g) => (Math.abs(pos + 0.5 - g) < 0.6 ? 1 : 0));
  const keys = direct({}, [
    { at: 0, move: "push", look: [8, 1.2, 0], dir: [-0.82, 0.5, 0.28], from: 15, to: 14, dur: Math.max(8, three) },
    { at: high, move: "pullback", look: [14, 1.8, 0], dir: [-0.82, 0.52, 0.24], to: 24, dur: Math.max(10, feet - high), fov: 42 },
    { at: feet, move: "push", look: [22, 2.6, 0], dir: [-0.8, 0.5, 0.33], to: 15, dur: Math.max(10, lake - feet) },
    { at: lake, move: "pullback", look: [28, 3.0, 0], dir: [-0.8, 0.55, 0.24], to: 20, dur: Math.max(12, end - lake) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DAWN} floor={false} bloom={1.1} dof={0} blur={1} shadowBox={40} fog={FOG}>
        <Camera3D keys={keys} seed="v120422-steps" />
        <Flight levels={levels} gates={gates} f={f} />
        {[0, 1, 2].map((i) => (f >= three + i * 6 && f < another + 20 ? (
          <mesh key={i} position={[(i + 0.5) * L, (i + 1) * H + LOCK.top + 0.08, 0]} rotation-x={-Math.PI / 2} material={glow(TECH.cyan, 0.5)}><planeGeometry args={[L - 0.4, LOCK.W + 1.2]} /></mesh>
        ) : null))}
        <Ship x={x} level={level} f={f} hit={[another, gatun]} />
        {/* the height gauge: a post on the top wall that grows to the lake's height */}
        <group position={[3 * L - 0.6, 0, -LOCK.W / 2 - 0.6]} scale={[1, Math.max(0.02, k01(f, take, Math.max(10, feet - take))), 1]}>
          <mesh position={[0, (3 * H + 1.2) / 2, 0]} material={glow(TECH.amber, 0.8)}><boxGeometry args={[0.18, 3 * H + 1.2, 0.18]} /></mesh>
        </group>
        {f >= take && <FigLabel3D fig={fig.lift ?? ""} caption="feet up" at={[3 * L - 0.6, 3 * H + 2.2, -LOCK.W / 2 - 0.6]} start={take} count={Math.max(12, feet - take)} px={100} />}
        <Label3D at={[3 * L + 6, 3 * H, 0]} offset={[0, 1.4, 0]} text="Gatun Lake" start={gatun} px={60} color={TECH.cyan} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Steps;
