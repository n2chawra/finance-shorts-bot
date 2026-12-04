// Split: "So where's the push from? For every pound of air through the fire, about {fact3} go around it."
// The engine cut open, side-on (medium). "where's": both streams dim; "push": a faint arrow flickers at the nozzle;
// "every": a thin amber stream through the core; "pound": a ring marks it at the inlet; "fire": the burners flare;
// "around" (wide): the wide cyan stream pours round the core, ten dots for each amber one; "go": the ratio tag;
// "it" (medium): the core dims, the fan's stream keeps glowing.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, EngineAir, FAN, FigLabel3D, glow, Label3D, PushArrow3D, Stage3D, TECH } from "../../three/index";
import { Apron, EY, FOG, k01, NIGHT, OnWing } from "./props";
import { SIDE } from "./Fling";

type Params = { fig?: { ratio?: string } };

const Split: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const push = m.at("push", 10);
  const every = m.at("every", 24);
  const pound = m.at("pound", 30);
  const fire = m.at("fire", 44);
  const around = m.at("around", 70);
  const go = m.at("go", 66);
  const it = m.at("it", 76);
  const end = Math.max(m.end, it + 24);
  const flick = f >= push && f < every ? ((f - push) % 8 < 4 ? 1 : 0.4) : 0;
  const ring = k01(f, pound, 6) * (1 - k01(f, fire + 8, 8));
  const flare = f >= fire ? 0.6 + 0.4 * Math.max(0, 1 - (f - fire) / 16) : 0.5;
  const keys = direct({}, [
    { at: 0, move: "push", look: [1.6, EY, 0], dir: [0.15, 0.3, 0.94], from: 10.5, to: 9.8, dur: Math.max(10, around), fov: 42 },
    { at: around, move: "pullback", look: [2.0, EY + 0.2, 0], dir: [0.18, 0.3, 0.94], to: 12.5, dur: Math.max(8, it - around) },
    { at: it, move: "push", look: [1.6, EY, 0], dir: [0.15, 0.25, 0.96], to: 10.0, dur: Math.max(12, end - it) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor="reflect" bloom={1.2} dof={0} blur={1} shadowBox={12} fog={FOG}>
        <Camera3D keys={keys} seed="v120421-split" />
        <Apron f={f} seed="split" />
        <OnWing spin={f * 0.2} open={1} openCore={1} fire={flare * (1 - 0.6 * k01(f, it, 12))} fan={k01(f, it, 10)} turbine={0.5} f={f} wing={false} hit={[fire, around]} />
        <group position={[0, EY, 0]}>
          <EngineAir f={f} speed={0.07} n={260} ratio={10} k={k01(f, every, 10)} bypass={f >= around - 4} core seed="sp" />
          {flick > 0 && <PushArrow3D at={[FAN.L + 0.2, 0, 0]} len={1.0} k={1} color={flick > 0.5 ? TECH.amber : "#7a5a30"} />}
          {ring > 0.05 && (
            <mesh position={[FAN.coreX0 + 0.05, 0, 0]} rotation-y={Math.PI / 2} material={glow(TECH.amber, Math.round(ring * 9) / 10)}>
              <torusGeometry args={[FAN.coreR0 * 0.9, 0.03, 8, 40]} />
            </mesh>
          )}
        </group>
        <Label3D at={[2.0, EY, 0]} offset={[0.4, -1.5, 0.3]} text="through the fire" start={every + 4} px={54} color={TECH.amber} align="center" />
        {f >= go - 2 && <FigLabel3D fig={fig.ratio ?? ""} caption="go around it" at={[1.4, EY + 1.6, 0.4]} start={go} count={12} px={100} color={TECH.cyan} />}
      </Stage3D>
    </Freeze>
  );
};
export default Split;
