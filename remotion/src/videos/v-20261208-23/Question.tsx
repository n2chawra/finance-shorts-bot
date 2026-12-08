// Question: "So once it fires, why doesn't the spinning engine whip the lever round?"
// The engine with the boot still on the pedal (medium). "once": the plug's tip glows; "fires": a spark; "why": the
// crank lurches; "spinning": the flywheels whirl faster; "whip" (close on the pedal): the lever twitches under the boot;
// "lever": a red arrow sweeps round the lever's arc; "round": the boot lifts a little.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, glow, BikeTop, KickEngine, pedalAt, Stage3D } from "../../three/index";
import { BACK, BootOnPedal, camKeys, FOG, k01 } from "./props";

const Question: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const once = m.at("once", 4);
  const fires = m.at("fires", 10);
  const engine = m.at("why", 22);
  const spinning = m.at("spinning", 30);
  const kickW = m.at("whip", 40);
  const back = m.at("lever", 46);
  const rider = m.at("round", 54);
  const lurch = k01(f, engine, 6) * 0.6 + Math.max(0, f - spinning) * 0.3;
  const twitch = f >= kickW ? 0.9 - 0.08 * Math.sin((f - kickW) * 1.3) * (1 - k01(f, kickW + 6, 14)) : 0.9;
  const pp = pedalAt(0.9);
  const arrow = k01(f, back, 8);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={camKeys(p, m.at)} seed="v0823-question" />
        <BikeTop />
        <KickEngine f={f} hit={[engine, spinning, kickW]} crankLit={f >= spinning ? 0.6 : 0} kick={twitch} crank={2 * Math.PI + lurch} clutch={lurch * 0.4} squeeze={f < fires ? 0.9 : 0}
          spark={f >= fires && f < fires + 8 ? 1 : f >= once && f < fires ? 0.3 : 0} fire={f >= fires + 2 ? 0.7 : 0} />
        <BootOnPedal kick={twitch} lift={0.12 * k01(f, rider, 6)} />
        {arrow > 0.02 && (
          <group position={[pp[0] + 0.5, pp[1] + 0.2, 1.3]} rotation-z={0.9}>
            <mesh position={[0, 0.5 * arrow, 0]} material={glow("#ff4d3d", 1)}>
              <boxGeometry args={[0.07, arrow, 0.07]} />
            </mesh>
            <mesh position={[0, arrow + 0.1, 0]} material={glow("#ff4d3d", 1)}>
              <coneGeometry args={[0.14, 0.26, 14]} />
            </mesh>
          </group>
        )}
      </Stage3D>
    </Freeze>
  );
};
export default Question;
