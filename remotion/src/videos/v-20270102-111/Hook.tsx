// Hook: "Some people are so scared of this bridge,"
// Frame 0 (story.json first_ten): the driver's seat of Dave's teal car on the Mackinac Bridge. Navy sleeves with a hi-vis
// cuff and calm hands on the wheel (Ray's), the open-grating lane running to the ivory north tower, and across the top the
// rear-view mirror full of Dave's terrified eyes (he sits beside the driver). "Some": his eyes go wider and a drop of sweat
// runs; then, for under a second, the flash-forward from the holes beat: straight down past the front tyre through the
// steel grating to the water and a small boat 60 m below. "scared": back in the mirror, closer, his eyes dart left and
// right, brows shooting up. "bridge": the camera leaves the mirror and settles on the tower rising full height ahead,
// hanger cables sweeping past as the car rolls on toward it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Gulls, MK, SmallBoat, Traffic } from "../../three/daylight/mackinac";
import { TealCar } from "../../three/daylight/tealcar";
import { motion, secs, Straits, type V3 } from "./props";
import { add, CamNow, camPath, carAt, carBuzz, carSpin, carZ, KS, MirrorDave, POV_EYE, RayArms, ramp, type MirrorFace } from "./setA";

const E = POV_EYE;
const dir = (d: V3): V3 => add(E, d);

const Life: React.FC<{ s: number }> = ({ s }) => (
  <>
    <Traffic lane={MK.lane.northOuter} t={s} count={5} z0={-300} z1={1500} seed={11} speed={17} />
    <Traffic lane={MK.lane.southOuter} t={s} count={3} z0={-300} z1={1000} seed={12} />
    <Gulls at={[24, 96, 880]} t={s} count={4} radius={26} size={1.6} />
  </>
);

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const s = secs(p.beat.from, f, p.fps);
  const some = m.at("some", 15);
  const scared = Math.max(m.at("scared", 47), some + 20);
  const bridge = Math.max(m.at("bridge", 63), scared + 10);
  const flashA = some + 7, flashB = scared - 1;
  const car = carAt(s);

  if (f >= flashA && f < flashB) {
    // the flash-forward: straight down past the front right tyre, through the grating, to the water far below
    const k = (f - flashA) / Math.max(1, flashB - flashA);
    const cam = add(car, [1.25, 1.45 - 0.15 * k, -0.85]);
    const look = add(cam, [-0.16, -1, -0.34]);
    const gz = carZ(secs(p.beat.from, flashA, p.fps)) - 2;
    return (
      <Straits t={s} look={[car[0], 0, car[2] - 8]} shadowAt={add(car, [0.8, 0, -1.4])} shadowBox={5} grate={{ z: gz, len: 40 }}>
        <CamNow pose={{ pos: cam, look, fov: 58 }} />
        <group position={car}>
          <TealCar wheelSpin={carSpin(s)} speed={0.4} bounce={carBuzz(f)} frame={f} />
        </group>
        <SmallBoat x={car[0] + 4 + 2.5 * (s - 1.1)} z={car[2] - 15 - 3 * (s - 1.1)} t={0} yaw={0.7} speed={0} scale={1} />
        <Life s={s} />
      </Straits>
    );
  }

  // the driver's view (car frame keys, then placed on the moving car)
  const pose = camPath(f, [
    KS(0, E, dir([0, -0.07, -1]), 74),
    KS(scared, add(E, [0.02, 0.01, -0.06]), dir([0.16, 0.2, -1]), 52, 8),
    KS(bridge, add(E, [-0.05, 0.05, -0.03]), dir([-0.02, 0.15, -1]), 40, 16),
  ], 14, 0.0, p.beat.frames);
  const cam = { pos: add(car, pose.pos), look: add(car, pose.look), fov: pose.fov };

  // Dave in the mirror: wide, then wider on "some"; darting on "scared"
  const wide = ramp(f, some, 5);
  const dart = f < scared ? 0 : f < scared + 5 ? 0.36 : f < scared + 10 ? -0.36 : f < scared + 15 ? 0.3 : f < scared + 22 ? -0.2 : 0.05;
  const face: MirrorFace = {
    lids: 0.14 * (1 - wide), iris: 0.82 - 0.14 * wide, brow: 0.55 + 0.3 * wide + 0.15 * ramp(f, scared, 4), mouth: "clench",
    sweat: 0.2 + 0.6 * ramp(f, some, 20), look: [dart, f >= scared ? 0.08 : 0.02], turn: 0.03 * Math.sin(f * 0.9), nod: -0.04 - 0.03 * wide, tilt: 0.02 * Math.sin(f * 0.5),
  };
  const tap = f > 4 && f < bridge ? 0.5 + 0.5 * Math.sin(f * 0.35) : 0;
  return (
    <Straits t={s} look={[car[0], 0, car[2] - 200]} shadowAt={add(car, [0, 1, 0])} shadowBox={4}>
      <CamNow pose={cam} />
      <group position={car}>
        <TealCar wheelSpin={carSpin(s)} speed={0.4} bounce={carBuzz(f)} frame={f} sway={0.15 * Math.sin(f * 0.13)} mirror={<MirrorDave hit={[some, scared]} f={f} face={face} />} />
        <RayArms steer={0} tapR={Math.max(0, tap - 0.6) * 1.2} />
      </group>
      <Life s={s} />
    </Straits>
  );
};
export default Hook;
