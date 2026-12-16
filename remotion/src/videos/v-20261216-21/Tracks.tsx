// Tracks: "The front wheels ride one track, the back wheels a second. On the slope, that second track runs higher,
// holding up the back of each step so the tread stays flat."
// The bottom bend seen side-on (medium, the flat landing run turning into the climb): on "ride" the near truss turns
// see-through and the steps roll on; "track": the cyan track lights under the front wheels; "second": the amber track
// lights under the back wheels and every wheel takes its track's colour. "slope": the camera glides up the climb to a
// medium on the incline, where the amber track runs a whole riser above the cyan one; "higher": a white gauge marks
// the gap, ONE STEP HIGHER; "holding": an amber arrow pushes up under one step's back wheels; "flat": the treads above
// glow green, each one level.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, ESC, Focus, Label3D, Pointer3D, escLocal, type CamAnchor } from "../../three/index";
import { anc, EscScene, G, glideKeys, IllTag, k01, poseOf, stepNear } from "./props";

const SPEED = 0.016;

const Tracks: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ride = m.at("ride", 34);
  const track = m.at("track", 51);
  const second = m.at("second", 91);
  const slope = m.at("slope", 116);
  const higher = m.at("higher", 156);
  const holding = m.at("holding", 164);
  const flat = m.at("flat", 254);
  const run = 7 + f * SPEED;
  const gx = 3.6;
  const gy = G.yTop(gx);
  const hold = stepNear(7 + holding * SPEED, gx + 0.9);
  const hp = poseOf(hold, run);
  const backW = escLocal(hp, [-ESC.D, -ESC.wheel], ESC.zBack);
  const greens = [0, 1, 2, 3].map((k) => stepNear(7 + flat * SPEED, gx - 0.6 + k * 0.42));
  const gk = k01(f, flat - 4, 10);
  const lit: [number, number][] = greens.map((i) => [i, 0.6 * gk]);
  const colors: Record<number, string> = Object.fromEntries(greens.map((i) => [i, "#59ff8a"]));
  const A: Record<string, CamAnchor> = {
    bend: anc([0.85, 1.25, 6.6], [0.55, 0.35, 0.3]),
    slope: anc([gx + 0.25, gy + 1.0, 6.4], [gx, gy + 0.1, 0.3]),
  };
  return (
    <Freeze frame={f}>
      <EscScene f={f} hit={[track, second, holding, flat]} esc={{ run, ghost: k01(f, ride - 6, 14), rails: false, frontTrack: k01(f, track, 8), backTrack: k01(f, second, 8), pairLit: 0.5 * k01(f, second + 4, 10), lit, litColor: colors }} shaft={false} overlay={<IllTag />}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 40)} seed="v1621-tracks" drift={0.015} />
        <Focus at={f < slope ? [0.55, 0.35, 0.6] : [gx, gy, 0.6]} range={4} />
        <pointLight position={[1.2, 1.4, 2.4]} intensity={25} distance={7} color="#dbe8ff" />
        <pointLight position={[gx, gy + 1.2, 2.4]} intensity={25} distance={7} color="#dbe8ff" />
        <Label3D at={[-0.2, -ESC.wheel - 0.03, ESC.zFront]} offset={[-0.15, -0.5, 0.3]} text="FRONT TRACK" start={track} end={slope} px={54} color={ESC.colors.front} />
        <Label3D at={[0.9, G.yTop(0.9) - ESC.wheel - 0.03 + 0.05, ESC.zBack]} offset={[0.1, 0.95, 0.3]} text="BACK TRACK" start={second} end={slope} px={54} color={ESC.colors.back} />
        {/* the gap gauge: a white bracket from the cyan track up to the amber one */}
        <group position={[gx + 0.05, gy - ESC.wheel - 0.025, ESC.zBack + 0.1]} scale={[1, k01(f, higher, 10) + 0.001, 1]}>
          <mesh position={[0, ESC.R / 2, 0]}><boxGeometry args={[0.035, ESC.R, 0.03]} /><meshBasicMaterial color="#ffffff" /></mesh>
          {[0, ESC.R].map((y) => <mesh key={y} position={[0, y, 0]}><boxGeometry args={[0.16, 0.03, 0.03]} /><meshBasicMaterial color="#ffffff" /></mesh>)}
        </group>
        <Label3D at={[gx + 0.05, gy - 0.02, ESC.zBack + 0.08]} offset={[-0.35, 1.0, 0.3]} text="ONE STEP HIGHER" start={higher} end={flat} px={52} color="#ffffff" />
        <Pointer3D at={backW} from={[0, -1, 0]} size={0.32} start={holding} end={flat + 10} color={ESC.colors.back} />
      </EscScene>
    </Freeze>
  );
};
export default Tracks;
