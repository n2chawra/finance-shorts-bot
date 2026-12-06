// Payoff: "At {fact4} revs a minute, its four rotors fire {fires_years} times every second."
// The four-rotor engine on a test stand, a tachometer and a counter beside it (medium). "revs": it spins up, the
// needle climbing; "minute": the rpm figure on the dial; "four"/"rotors": the units light in turn and punch;
// "fire" (close): orange flashes ripple through all four; "times": the counter counts up; "every": the flashes blur
// into one glow; "second" (wide): back to the whole engine.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, FigLabel3D, ROTARY, RotorStack, Stage3D, Tacho3D, TECH } from "../../three/index";
import { EMBER, FOG, k01 } from "./props";

type Params = { fig?: { rpm?: string; fires?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const revs = m.at("revs", 2);
  const minute = m.at("minute", 10);
  const four = m.at("four", 18);
  const rotors = m.at("rotors", 24);
  const fire = m.at("fire", 30);
  const times = m.at("times", 44);
  const every = m.at("every", 52);
  const second = m.at("second", 60);
  const end = Math.max(m.end, second + 14);
  let angle = 0;
  for (let i = 0; i < f; i++) angle += 0.04 + 0.12 * k01(i, revs, 20) + 0.15 * k01(i, every, 10);
  const keys = direct({}, [
    { at: 0, move: "push", look: [-0.3, -0.6, -1.1], dir: [0.55, 0.25, 0.8], from: 8.6, to: 8.2, dur: Math.max(8, fire), fov: 40 },
    { at: fire, move: "push", look: [-0.1, -0.4, -0.6], dir: [0.5, 0.2, 0.84], from: 8.2, to: 6.0, dur: 14 },
    { at: second, move: "pullback", look: [-0.3, -0.5, -1.1], dir: [0.55, 0.28, 0.79], from: 6.0, to: 9.4, dur: Math.max(12, end - second) },
  ]);
  const firing = (i: number) => {
    if (f < four + i * 3) return 0;
    if (f >= every) return 1;
    if (f >= fire) return Math.floor(f / 2 + i) % 4 === 0 ? 1 : 0.3;
    return 0.5;
  };
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={EMBER} floor={false} bloom={1.2} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={keys} seed="v0622-payoff" />
        <RotorStack angle={angle} n={4} gap={0.75} f={f} hit={[rotors]} fire={firing} />
        <Tacho3D f={f} hit={[minute]} position={[-1.3, 1.5, -1.6]} needle={0.15 + 0.8 * k01(f, revs, 18)} mark={0.95} color={ROTARY.fire} lit={k01(f, revs, 8)} r={0.55} />
        {f >= minute && fig.rpm && <FigLabel3D fig={fig.rpm} caption="revs a minute" at={[-1.3, 1.5, -1.1]} start={minute} count={10} px={70} color={TECH.white} />}
        {f >= times && fig.fires && <FigLabel3D fig={fig.fires} caption="fires a second" at={[1.1, 0.55, 0.6]} start={times} count={18} px={104} color={ROTARY.fire} />}
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;
