// Click: "Then the ring lets go, and the sleeve slides in without a sound, all in just {fact3} to {fact2} milliseconds."
// The cut-open gearbox (close on the teeth). "Then": the gap dial's needle turns green on the line; "lets": the ring's
// teeth turn into line; "slides": the sleeve glides through and locks into the gear's dog teeth; "sound" (medium): all
// turn as one, a soft green flash; "all": a stopwatch beside the shaft starts; "milliseconds" (wide): its face shows the figure.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, FigLabel3D, GEARBOX, GearboxCut, glow, punch, Stage3D, Stopwatch3D, Tacho3D, TECH } from "../../three/index";
import { BACK, FOG, k01, SHAFT, TEETH } from "./props";

type Params = { fig?: { fast?: string; slow?: string } };

const Click: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const then = m.at("then", 2);
  const ringW = m.at("ring", 8);
  const lets = m.at("lets", 14);
  const go = m.at("go", 20);
  const sl = m.at("sleeve", 70);
  const without = m.at("without", 46);
  const slides = m.at("slides", 34);
  const sound = m.at("sound", 54);
  const all = m.at("all", 72);
  const just = m.at("just", 84);
  const to = m.at("to", 96);
  const ms = m.at("milliseconds", 110);
  const end = Math.max(m.end, ms + 24);
  const lead = (Math.PI / GEARBOX.teeth) * (1 - k01(f, lets, 8));
  const slide = 0.5 + 0.5 * k01(f, slides, 14);
  const keys = direct({}, [
    { at: 0, move: "push", look: TEETH, dir: [0.45, 0.3, 0.84], from: 3.6, to: 3.2, dur: Math.max(8, sound), fov: 40 },
    { at: sound, move: "pullback", look: [0.6, 0.6, 0.2], dir: [0.5, 0.3, 0.81], from: 3.2, to: 6.2, dur: 18 },
    { at: all, move: "push", look: [1.2, 0.8, 0.4], dir: [0.55, 0.3, 0.78], from: 6.2, to: 5.6, dur: Math.max(8, just - all) },
    { at: just, move: "push", look: [1.6, 0.9, 0.5], dir: [0.5, 0.3, 0.81], from: 5.6, to: 5.4, dur: Math.max(8, ms - just) },
    { at: ms, move: "pullback", look: [0.9, 0.9, 0.2], dir: [0.45, 0.3, 0.84], from: 5.4, to: 8.6, dur: Math.max(12, end - ms) },
  ]);
  const flash = f >= sound ? 1 - k01(f, sound, 18) : 0;
  const run = k01(f, all, Math.max(10, ms - all));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={7} fog={FOG}>
        <Camera3D keys={keys} seed="v0521-click" />
        <GearboxCut f={f} hit={[ringW, lets, go, sl, without, sound]} slide={slide} shaft={f * SHAFT} gear={f * SHAFT} ringLead={lead} lay caseShell={false} fork
          sleeveLit={f >= slides ? 0.6 : 0} dogLit={f >= without ? 0.7 : 0} ringLit={f >= lets && f < slides ? 0.6 : 0} litColor="#5dff9a" />
        <Tacho3D f={f} hit={then} position={[0.2, 1.8, -0.6]} needle={0.2} mark={0.2} color="#5dff9a" lit={1 - k01(f, sound, 20)} r={0.5} />
        {flash > 0.05 && (
          <mesh position={[0.5, 0, 0]} rotation-y={Math.PI / 2} material={glow("#5dff9a", Math.round(flash * 10) / 10)}>
            <torusGeometry args={[0.75, 0.03, 8, 56]} />
          </mesh>
        )}
        <group visible={f >= all - 4}>
          <Stopwatch3D scale={1 + 0.08 * punch(f, [all, just, to])} position={[2.2, 1.0, 0.8]} sweep={run * 0.4} press={f >= all && f < all + 6 ? 1 : 0} lit={f >= all ? 1 : 0} />
        </group>
        {f >= ms && <FigLabel3D fig={`${fig.fast ?? ""} to ${fig.slow ?? ""}`} caption="milliseconds" at={[2.2, 2.2, 0.9]} start={ms} count={0} px={96} />}
      </Stage3D>
    </Freeze>
  );
};
export default Click;
