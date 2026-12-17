// Ratio: "The engine can't. Its one gear turns it just {fact1} times per wheel turn, as tall as the Agera's top gear."
// The rear of the see-through car low in frame. "engine": the one gear pair lifts out of the car on a glowing leader
// and grows big above it, facing us: the small engine gear over the big wheel gear, tagged ENGINE and WHEELS; "can't":
// the engine gear jerks and flashes red, unable to turn the still wheel gear; "turns": the wheel gear makes one slow
// turn (its cyan tick going round once) while the engine gear spins round, a counter counting its turns from "just" to
// "times"; "wheel": the wheel gear's tick lands back at the top; "tall": an amber ghost of the Agera's top gear slides in
// from the right; "top": it settles exactly over the pair, the same size.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, Stage3D, TECH } from "../../three/index";
import { Beam, BigWord, Car, glide, idleShake, IllTag, k01, LIFT, LiftedPair, Punch, W } from "./props";

type Params = { fig?: { ratio?: string } };
const AT: [number, number, number] = [0.15, 1.55, 0.95];

const Ratio: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const engine = m.at("engine", 15);
  const cant = m.at("cant", 26);
  const turns = m.at("turns", 67);
  const just = m.at("just", 77);
  const times = m.at("times", 119);
  const wheelW = m.at("wheel", 136);
  const tall = m.at("tall", 169);
  const agera = m.at("agera", 185);
  const top = m.at("top", 199);
  const turn = Math.PI * 2 * k01(f, turns, Math.max(20, times + 8 - turns), Easing.inOut(Easing.sin));
  const lift = k01(f, engine, 18, Easing.out(Easing.back(1.4)));
  const red = Math.max(0, 1 - Math.abs(f - cant - 6) / 10);
  const jitter = red * 0.12 * Math.sin(f * 2.4);
  const ghost = k01(f, tall, Math.max(16, top - tall), Easing.out(Easing.cubic));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor="reflect" bloom={1} dof={1} blur={1} light={0.8}
        overlay={<><IllTag /><SourceLine p={p} y={1240} /><BigWord text="AGERA TOP GEAR" k={k01(f, agera, 14)} size={58} top={400} /></>}>
        <Camera3D keys={glide([LIFT, { ...LIFT, at: tall - 1, d: 6.0, dur: 36 }])} seed="v1722-ratio" />
        <Focus at={AT} range={3} />
        <Punch f={f} hit={[cant]} at={W.engine} amount={0.03}>
          <Car see={0.9} shake={idleShake(f, 0.6)} exhaust={0.3} pt={{ crank: f * 0.3 + turn * 2.73, drumIn: f * 0.3, drumOut: turn * 2.73, wheel: turn, gearLit: k01(f, engine, 8), engineGlow: red > 0.05 ? 0.2 : 0.7 }} wheel={turn} />
        </Punch>
        <Beam from={W.gear} to={[AT[0], AT[1] - 0.6, AT[2]]} k={k01(f, engine, 12)} color={TECH.amber} />
        <Punch f={f} hit={[turns, wheelW, top]} at={AT} amount={0.04}>
          <LiftedPair at={AT} dir={LIFT.dir} k={lift} wheelTurn={turn} lit={0.25 + 0.6 * red} jitter={jitter} labels={engine + 10} ghost={ghost} />
        </Punch>
        {fig.ratio && <FigLabel3D fig={fig.ratio} caption="engine turns per wheel turn" at={[AT[0] - 0.75, AT[1] + 1.05, AT[2] - 0.3]} start={just} end={agera} count={Math.max(8, times - just)} px={110} color={TECH.amber} />}
      </Stage3D>
    </Freeze>
  );
};
export default Ratio;
