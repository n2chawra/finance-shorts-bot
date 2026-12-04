// Payoff: "That cold air makes most of the record {fact4} pounds of thrust it hit on test. The fire mostly turns the fan."
// The engine on an outdoor test stand at night (wide). "cold": the cold stream blasts out behind; "air": the frame
// strains; "most": a push arrow grows forward; "pounds": the stand shudders; "test": the record plate lights;
// "record": the record plate lights; mid-figure: the display starts counting; "thrust" (medium): it lands; "fire": the small core glows through the glass casing; "mostly": its
// flame flickers; "turns" (close): the shaft lights and the fan turns; "fan": close on the spinning fan.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, Camera3D, direct, EngineAir, FigLabel3D, glow, Label3D, PushArrow3D, Stage3D, TECH, Turbofan } from "../../three/index";
import { Apron, FOG, k01, NIGHT, SOURCE, SourcePill } from "./props";

type Params = { fig?: { thrust?: string } };
const CY = 2.0;

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const cold = m.at("cold", 2);
  const air = m.at("air", 8);
  const most = m.at("most", 16);
  const record = m.at("record", 20);
  const mid = m.at("mid", 40);
  const pounds = m.at("pounds", 80);
  const test = m.at("test", 100);
  const thrust = m.at("thrust", 88);
  const fire = m.at("fire", 120);
  const mostly = m.at("mostly", 126);
  const turns = m.at("turns", 136);
  const fanW = m.at("fan", 146);
  const end = Math.max(m.end, fanW + 24);
  const shake = f >= pounds && f < pounds + 14 ? 0.03 * Math.sin((f - pounds) * 2.4) : f >= air ? 0.008 * Math.sin(f * 1.9) : 0;
  const glass = f >= fire ? 1 : 0;
  const keys = direct({}, [
    { at: 0, move: "push", look: [1.6, CY + 0.4, 0], dir: [0.45, 0.28, 0.85], from: 10.5, to: 9.6, dur: Math.max(12, most + 30), fov: 42 },
    { at: thrust - 6, move: "push", look: [-0.6, CY + 1.2, -0.4], dir: [0.3, 0.25, 0.92], to: 8.0, dur: Math.max(14, fire - thrust + 6) },
    { at: fire, move: "push", look: [1.8, CY, 0], dir: [0.15, 0.2, 0.97], to: 6.0, dur: Math.max(10, turns - fire) },
    { at: turns, move: "push", look: [0.8, CY, 0], dir: [-0.25, 0.2, 0.95], to: 5.2, dur: Math.max(12, end - turns) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor="reflect" bloom={1.25} dof={0} blur={1} shadowBox={12} fog={FOG}
        overlay={f >= mid ? <SourcePill text={SOURCE} /> : null}>
        <Camera3D keys={keys} seed="v120421-payoff" />
        <Apron f={f} seed="payoff" />
        {/* the test stand: a steel frame holding the engine from above */}
        <group position={[shake, 0, 0]}>
          {[-0.2, 3.0].map((x) => [-1.4, 1.4].map((z) => (
            <Block key={`${x}${z}`} size={[0.18, 4.3, 0.18]} preset="brushed" color="#5b6472" position={[x, 2.15, z]} />
          )))}
          <Block size={[3.6, 0.22, 3.0]} preset="brushed" color="#6b7482" position={[1.4, 4.3, 0]} />
          <Block size={[1.6, CY - 0.95 + 4.3 - CY - 1.2, 0.24]} preset="white" color="#e3e8ee" position={[1.3, (CY + 1.2 + 4.3) / 2, 0]} />
          <group position={[0, CY, 0]}>
            <Turbofan spin={f * 0.25 + k01(f, turns, 10) * (f - turns) * 0.1} blur={0.7} fan={k01(f, turns, 8)} open={glass} fire={f >= fire ? 0.6 + 0.4 * k01(f, mostly, 6) : 0.4} openCore={glass} shaft={k01(f, turns, 8)} turbine={0.6} f={f} hit={[pounds, test, turns]} />
            <EngineAir f={f} speed={0.11} n={340} core={false} k={k01(f, cold, 10)} x0={1.5} x1={9} seed="po" size={0.08} />
            <PushArrow3D at={[-0.7, 1.75, 0]} len={1.9} k={k01(f, most, 16)} dir={-1} />
          </group>
          {/* the record plate on the stand */}
          <Block size={[1.2, 0.36, 0.06]} preset="glossy" color="#1a2236" position={[1.4, 3.7, 1.52]} />
          <mesh position={[1.4, 3.7, 1.56]} material={glow(f >= record ? TECH.amber : "#3a2a10", f >= record ? 0.95 : 0.6)}><boxGeometry args={[1.1, 0.06, 0.01]} /></mesh>
        </group>
        {/* the thrust display on a pole */}
        <Block size={[0.12, 3.0, 0.12]} preset="brushed" color="#4a5260" position={[-2.6, 1.5, -1.6]} />
        <Block size={[1.6, 0.9, 0.12]} preset="glossy" color="#0d1220" position={[-2.6, 3.3, -1.6]} />
        {f >= mid - 2 && <FigLabel3D fig={fig.thrust ?? ""} caption="pounds of thrust, record test" at={[-2.4, 3.9, -1.4]} start={mid} count={Math.max(18, thrust - mid)} px={92} />}
        <Label3D at={[3.6, CY + 0.6, 0]} offset={[0.3, 1.2, 0.3]} text="cold air" start={cold + 6} end={thrust} px={56} color={TECH.cyan} align="center" />
        <Label3D at={[1.9, CY, 0]} offset={[0.2, -1.4, 0.4]} text="the fire" start={fire + 2} px={56} color={TECH.amber} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;
