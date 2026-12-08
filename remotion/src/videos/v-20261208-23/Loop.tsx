// Loop: "Kick or button: which would you trust on a cold morning?"
// Back on the dark stage, the engine idling (medium). "Kick": the lever is up and ready; "button": a starter button
// blinks on a bar above; "trust": the piston bobs; "cold": frost creeps on the fins; "leg": the boot lifts onto the
// pedal; "lever": the hook's opening framing.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, glow, KICK, BikeTop, KickEngine, mat, Stage3D } from "../../three/index";
import { BACK, BootOnPedal, camKeys, EnfieldMark, FOG, k01, RUN } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const kickW = m.at("kick", 2);
  const button = m.at("button", 12);
  const trust = m.at("trust", 30);
  const cold = m.at("cold", 46);
  const leg = m.at("which", 20);
  const frost = k01(f, cold, 16);
  const blink = f >= button ? (Math.floor((f - button) / 8) % 2 ? 1 : 0.4) : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG} overlay={<EnfieldMark k={k01(f, trust, 10) * 0.6} />}>
        <Camera3D keys={camKeys(p, m.at)} seed="v0823-loop" />
        <BikeTop />
        <KickEngine f={f} hit={[kickW, trust]} kick={0} crank={f * RUN * (f >= trust ? 1 : 0.7)} clutch={0} springLit={f < button ? 0.5 : 0} />
        <BootOnPedal kick={0} lift={0.5 * (1 - k01(f, leg, 10))} />
        {/* a handlebar with a starter button above the engine */}
        <group position={[1.3, 4.3, 0.4]}>
          <mesh rotation-z={Math.PI / 2} material={mat("brushed", "#c7ccd6")}>
            <cylinderGeometry args={[0.05, 0.05, 2.2, 16]} />
          </mesh>
          <mesh position={[0.7, 0, 0.08]} material={mat("glossy", "#1b1f27")}>
            <boxGeometry args={[0.3, 0.2, 0.2]} />
          </mesh>
          {f >= button && (
            <mesh position={[0.7, 0, 0.2]} rotation-x={Math.PI / 2} material={glow("#ff4d3d", blink)}>
              <cylinderGeometry args={[0.06, 0.06, 0.04, 16]} />
            </mesh>
          )}
        </group>
        {frost > 0.02 && Array.from({ length: 7 }, (_, i) => (
          <mesh key={i} position={[0, KICK.barrelY0 + 0.2 + i * 0.22, 0.24]} material={glow("#d8f2ff", Math.round(frost * 6) / 10)}>
            <boxGeometry args={[1.5 - i * 0.03, 0.02, 0.02]} />
          </mesh>
        ))}
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
