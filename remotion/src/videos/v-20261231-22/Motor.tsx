// Motor: "The Ford's coils are the world's largest linear induction motor, laid flat along the track,"
// Back on the Ford's bow at night, the jet waiting at the catapult's start. "Ford's": the deck plates over the catapult
// lift away one after another from the jet's nose toward the bow. "coils": the two rows of copper coil segments lie
// bare in their trough, work lights over them. "largest": one segment glows blue and a label writes on beside it:
// linear induction motor (studied rule color-glowing-focus). "motor": close on that segment's copper coils and iron core.
// "world's": the coils light one after another up the trough toward the bow. "flat": the camera pulls back along the
// trough. "track": the motor, lit end to end, runs the whole length of the catapult to the bow.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH, type CamAnchor } from "../../three/index";
import { statorXs } from "../../three/Emals";
import { camKeys, EMALS, Flash, IllTag, J0, Jet, k01, NightDeck, pulse, shuttleAt } from "./props";

const XS = statorXs();
const PICK = XS.findIndex((x) => x > -42);
const PX = XS[PICK] ?? -42;
const W = (x: number) => x - J0;

const A: Record<string, CamAnchor> = {
  trough: { look: [W(-48), -1.3, 0], dir: [-0.75, 0.55, -0.36], d: 12 },
  segment: { look: [W(PX), -1.15, 0], dir: [0.35, 0.55, -0.76], d: 6.5 },
  length: { look: [W(-28), -1, 0], dir: [-0.85, 0.45, -0.25], d: 16 },
};

const Motor: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fords = m.at("fords", 4);
  const coils = m.at("coils", 18);
  const largest = m.at("largest", 34);
  const motor = m.at("motor", 60);
  const world = m.at("world", 26);
  const flat = m.at("flat", 92);
  const track = m.at("track", 112);
  const lift = k01(f, fords, Math.max(12, coils - fords + 8), (t) => t);
  const head = f >= world ? EMALS.x0 + Math.max(0, f - world) * 1.1 : undefined;
  const lit = 0.12 * k01(f, coils, 8) + 0.45 * k01(f, track, 10);
  return (
    <NightDeck f={f} X={J0} hit={[largest, track]} overlay={<><IllTag /><Flash k={0.5 * pulse(f, fords, 4)} /></>}
      deck={{ tracks: [{ z: 0, lift, liftFrom: 0, head, band: 14, lit, pick: PICK, pickK: k01(f, largest, 9) * (1 - 0.6 * k01(f, flat, 10)), shuttle: shuttleAt(J0), lamps: 0, hit: [coils, motor] }] }}
      under={<>{[-55, -40, -25, -10, 5, 20].map((x) => <pointLight key={x} position={[x, 3, 3.5]} intensity={22} distance={14} decay={1.5} color="#ffe2b8" />)}</>}>
      <Camera3D keys={camKeys(p, A)} seed="v3122-motor" drift={0.004} />
      <Focus at={f < flat ? A.segment!.look : A.length!.look} range={f < flat ? 5 : 30} />
      <Jet f={f} burn={0.2} bar={1} />
      <Label3D at={[W(PX), -1.0, 0]} offset={[2.0, 2.2, -2.2]} text="LINEAR INDUCTION MOTOR" sub="one of its coil segments" start={largest} end={flat + 4} px={52} color={TECH.cyan} dot={0.08} />
    </NightDeck>
  );
};
export default Motor;
