// Payoff: "Then the rocket pack flies off and crashes far away, so its blast never touches the rover."
// The landing site from a little higher (medium on "lift"): the rover on the ground, the stage above it. "rocket": the
// stage throttles up and rises off the rover; "flies" (wide over the plain): it tilts and flies off; "crashes": far
// away it hits the ground; "far": a dust cloud rises on the horizon; "blast": the clean ground round the rover; "never":
// the wheels sit untouched; "rover" (medium on the rover): its mast lifts and looks round.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, CrashPuff, DescentStage, Focus, MARS_SKY, MarsGround, MarsRover, Stage3D } from "../../three/index";
import { camKeys, k01, RecTag, STAGE_Y } from "./props";

const CRASH: [number, number, number] = [16, 0, -18];

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const rocket = m.at("rocket", 2);
  const flies = m.at("flies", 12);
  const crashes = m.at("crashes", 26);
  const blast = m.at("blast", 50);
  const never = m.at("never", 60);
  const rover = m.at("rover", 72);
  const rise = k01(f, rocket, 14);
  const fly = Math.min(1, Math.max(0, (f - flies) / Math.max(10, crashes - flies + 4)));
  const arc = Math.sin(fly * Math.PI) * 2.5;
  const stage: [number, number, number] = [CRASH[0] * fly, (STAGE_Y + 0.8 * rise) * (1 - fly) + arc * (1 - fly) + 0.6 * fly, CRASH[2] * fly];
  const hit = f >= crashes;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={MARS_SKY} floor={false} bloom={0.55} dof={0.3} blur={1} light={1} threshold={0.95} fog={{ color: "#c99272", near: 40, far: 200 }} overlay={<><RecTag /><SourceLine p={p} /></>}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1321-pay" />
        <Focus at={f < never ? [6, 3, -4] : [0, 1, 0]} range={10} />
        <directionalLight position={[8, 12, 5]} intensity={1.6} color="#ffe6c8" castShadow />
        <MarsGround seed="jezero" />
        <MarsRover f={f} hit={[never, rover]} settle={0.6} mast={k01(f, rover, 16)} look={0.6 * Math.sin(Math.max(0, f - rover - 10) / 20)} lit={k01(f, never, 8) * (1 - k01(f, rover + 10, 10))} />
        {!hit && (
          <group position={stage} rotation-z={-0.5 * k01(f, flies, 12)} rotation-x={0.2 * k01(f, flies, 12)}>
            <DescentStage f={f} hit={[rocket, flies]} fire={1} plume={1.6 + 1.2 * rise} />
          </group>
        )}
        <CrashPuff at={CRASH} k={hit ? Math.min(1, (f - crashes) / 70) : 0} />
        {f >= blast && (
          <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]}>
            <ringGeometry args={[2.0, 2.1 + 0.05 * k01(f, blast, 10), 64]} />
            <meshBasicMaterial color="#9fe3ff" transparent opacity={0.8 * k01(f, blast, 8) * (1 - k01(f, rover, 12))} toneMapped={false} />
          </mesh>
        )}
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;
