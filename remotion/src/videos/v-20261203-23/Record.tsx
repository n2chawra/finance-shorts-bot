// Record: "That's how TAT-Eight crossed {fact2} kilometres of seabed, its repeaters running at {fact4} megabits a
// second." (v-20261203-23: the speed plate sits in front of the A-frame, seen end-on, so no bar crosses it.) The stern of a cable ship at sea, the cable paying out over a big drum (wide). "That's": the ship rolls
// on the swell; "crossed": the drum turns, cable sliding into the sea; "kilometres" (medium): the deck board counts up
// the distance; "seabed": the cable sinks away; "repeaters" (close): a repeater slides over the stern; "running": its
// speed tag writes on; "second": it drops into the water.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, Camera3D, direct, FigLabel3D, glow, mat, Ocean, oceanHeight, Repeater, Stage3D, TECH } from "../../three/index";
import { k01, SourcePill } from "./props";

type Params = { fig?: { km?: string; mbps?: string } };
const SKY = { top: "#20324d", bottom: "#0a1420", glow: "rgba(255,190,120,0.10)" };

const Record: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const crossed = m.at("crossed", 10);
  const mid = m.at("mid", 30);
  const km = m.at("kilometres", 40);
  const reps = m.at("repeaters", 70);
  const running = m.at("running", 80);
  const megabits = m.at("megabits", 100);
  const second = m.at("second", 120);
  const end = Math.max(m.end, second + 24);
  const roll = Math.sin(f / 28) * 0.03;
  const heave = oceanHeight(0, 0, f) * 0.5 + 0.12 * Math.sin(Math.PI * k01(f, mid, 14));
  const drum = f * 0.05 * (0.4 + 0.6 * k01(f, crossed, 10));
  // the repeater slides from the deck over the stern roller and drops
  const slide = k01(f, reps, Math.max(12, second - reps));
  const drop = k01(f, megabits, Math.max(16, second - megabits + 10));
  const repX = -1.2 - 2.4 * slide - 0.4 * drop;
  const repY = 1.1 - 2.0 * drop * drop;
  const keys = direct({}, [
    { at: 0, move: "push", look: [-1.5, 1.4, 0], dir: [-0.45, 0.4, 0.8], from: 11, to: 10, dur: Math.max(10, km), fov: 40 },
    { at: km, move: "push", look: [0.2, 1.8, 0], dir: [-0.35, 0.3, 0.89], to: 7.4, dur: Math.max(10, reps - km) },
    { at: reps, move: "push", look: [-2.6, 1.4, 0], dir: [-0.1, 0.3, 0.95], to: 5.6, dur: Math.max(12, end - reps) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SKY} floor={false} bloom={1} dof={0} blur={1} shadowBox={10} fog={{ color: "#0d1a2a", near: 14, far: 50 }}
        overlay={f >= km ? <SourcePill text="Data: IEEE Milestone · Dec 1988" /> : null}>
        <Camera3D keys={keys} seed="v120323-record" />
        <Ocean frame={f} size={80} />
        <group position={[0, heave, 0]} rotation-x={roll}>
          {/* the stern deck and hull */}
          <Block size={[8, 0.3, 4.4]} preset="clay" color="#5b4a3a" position={[1.5, 0.9, 0]} />
          <Block size={[8, 1.4, 4.6]} preset="glossy" color="#e9ecf1" position={[1.5, 0.1, 0]} />
          <Block size={[0.3, 0.8, 4.6]} preset="glossy" color="#c4332f" position={[-2.4, 0.5, 0]} />
          {/* the cable drum */}
          <group position={[2.2, 2.2, 0]} rotation-z={-drum}>
            <mesh rotation-x={Math.PI / 2} material={mat("brushed", "#7d8693")}><cylinderGeometry args={[1.1, 1.1, 2.6, 40]} /></mesh>
            <mesh rotation-x={Math.PI / 2} material={mat("glossy", "#15171c")}><cylinderGeometry args={[0.95, 0.95, 2.4, 40]} /></mesh>
            {[1.3, -1.3].map((z) => (
              <mesh key={z} position={[0, 0, z]} rotation-x={Math.PI / 2} material={mat("glossy", "#c4332f")}><cylinderGeometry args={[1.5, 1.5, 0.1, 40]} /></mesh>
            ))}
          </group>
          {/* the A-frame and stern roller */}
          {[1.8, -1.8].map((z) => (
            <mesh key={z} position={[-2.2, 2.2, z]} rotation-z={0.25} material={mat("glossy", "#f0b400")}><boxGeometry args={[0.22, 2.8, 0.22]} /></mesh>
          ))}
          <mesh position={[-2.55, 3.55, 0]} rotation-x={Math.PI / 2} material={mat("glossy", "#f0b400")}><cylinderGeometry args={[0.12, 0.12, 3.8, 12]} /></mesh>
          <mesh position={[-2.4, 1.1, 0]} rotation-x={Math.PI / 2} material={mat("brushed", "#9aa3b0")}><cylinderGeometry args={[0.25, 0.25, 1.4, 20]} /></mesh>
          {/* the cable: drum → roller → into the sea */}
          <mesh position={[-0.1, 1.75, 0]} rotation-z={Math.PI / 2 + 0.36} material={mat("glossy", "#15171c")}><cylinderGeometry args={[0.07, 0.07, 4.9, 10]} /></mesh>
          <mesh position={[-3.0, 0.1, 0]} rotation-z={-0.5} material={mat("glossy", "#15171c")}><cylinderGeometry args={[0.07, 0.07, 2.2, 10]} /></mesh>
          {/* the deck board */}
          <Block size={[2.4, 1.3, 0.12]} preset="glossy" color="#151a2c" position={[0.6, 2.4, -2.0]} />
          <mesh position={[0.6, 1.72, -1.93]} material={glow(TECH.cyan, 0.6)}><boxGeometry args={[2.3, 0.04, 0.02]} /></mesh>
          {/* the repeater riding the cable over the stern */}
          {f >= reps - 10 && <Repeater position={[repX, repY, 0]} scale={0.45} />}
        </group>
        {f >= km && <FigLabel3D fig={fig.km ?? ""} caption="km of seabed" at={[0.6, 2.4, -1.6]} start={km + 2} count={Math.max(14, reps - km)} px={100} end={reps + 4} />}
        {f >= running && <FigLabel3D fig={fig.mbps ?? ""} caption="megabits a second" at={[-2.6, 2.7, 2.2]} start={running + 2} count={Math.max(12, second - running)} px={100} />}
      </Stage3D>
    </Freeze>
  );
};
export default Record;
