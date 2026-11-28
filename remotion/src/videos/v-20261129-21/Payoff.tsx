// Payoff: "And it never stops: a fresh drop is hit and turned to light {fact2} times every second."
// Medium on the chamber's centre: "never": the slow motion ends, the drops pour through; "stops": a counter on the
// chamber's back wall lights; "fresh": a new drop slides into the beam; "hit": pulse after pulse, a flash for each
// drop; "turned" (wide): the flashes blur into a steady violet glow as the camera pulls back; "every": the
// counter climbs to the figure; "second": its 'every second' line lights.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, FigLabel3D, glow, mat, Stage3D } from "../../three/index";
import { BACK, Beam, C, Catcher, Chamber, Collector, k01, LightRings, Nozzle, PLASMA, PlasmaBall, q, Stream } from "./Parts";

type Params = { fig?: { rate?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const never = m.at("never", 4);
  const stops = m.at("stops", 12);
  const fresh = m.at("fresh", 22);
  const hit = m.at("fresh", 22) + 8;
  const turned = m.at("turned", 42);
  const every = m.at("every", 66);
  const end = Math.max(m.end, every + 30);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, C[1] + 0.6, -0.8], dir: [-0.2, 0.1, 0.97], from: 4.8, to: 4.3, dur: Math.max(10, turned), fov: 40 },
    { at: turned, move: "pullback", look: [0, C[1] + 0.4, 0], dir: [-0.1, 0.2, 0.97], to: 7.4, dur: Math.max(12, every - turned) },
    { at: every, move: "push", look: [0, C[1] + 0.7, 0], dir: [0, 0.18, 0.98], to: 6.4, dur: Math.max(12, end - every) },
  ]);
  const speed = 0.08 + 0.5 * k01(f, never, 14);
  const flashing = f >= Math.min(hit, 6);
  const blur = k01(f, turned, 16);
  const flash = flashing ? (Math.floor(f) % 3 === 0 ? 1 : 0.35) : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1.1} dof={0} blur={1.2} shadowBox={8} fog={{ color: "#05070f", near: 8, far: 30 }}>
        <Camera3D keys={keys} seed="v2921-payoff" />
        <Chamber lit={0.3 + 0.5 * blur} />
        <Nozzle lit={0.6} />
        <Catcher />
        <Collector lit={0.2 + 0.8 * Math.max(blur, flashing ? 0.5 * flash : 0)} />
        <Stream phase={f * speed} n={11} r={0.06} hideCentre={flashing} />
        <Beam o={flashing ? 0.35 + 0.4 * flash : 0.2 * k01(f, fresh, 6)} w={0.05} color="#ff6a4d" />
        {flashing && blur < 0.9 && (
          <mesh position={C} material={glow("#ffffff", q(flash * (1 - blur)))}>
            <sphereGeometry args={[0.14, 20, 14]} />
          </mesh>
        )}
        <PlasmaBall k={flashing ? 0.3 + 0.4 * blur : 0} beat={flash} />
        <LightRings t={flashing ? f - hit : -1} every={6} max={2.6} o={blur} />
        {/* the counter on the back wall */}
        {(
          <mesh position={[0, C[1] + 1.45, -2.2]} material={mat("glossy", "#141b2b")}>
            <boxGeometry args={[2.0, 0.9, 0.05]} />
          </mesh>
        )}
        {<FigLabel3D fig={fig.rate ?? ""} caption="drops hit every second" at={[0, C[1] + 1.45, -2.1]} start={stops} count={Math.max(14, every - stops + 16)} px={120} />}
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;
