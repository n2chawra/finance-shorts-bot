// Dave: "a stranger drives their car across. This is Dave. Dave isn't scared of anything. Except the Mackinac Bridge."
// The hook's line runs on. "stranger": from the tower the camera drops to the navy-sleeved hands on the wheel, the right
// one tapping calmly, the hi-vis cuff; "drives": the hands turn the wheel a touch and hanger cables flick past; "across":
// the view lifts to the road running ahead to the tower. "This": cut to the passenger seat: Dave, big, bearded, red plaid,
// gripping his knees. "Dave": he puffs up his chest, folds his huge arms, chin high. "anything": he flicks a gull feather
// off his shoulder without looking, tough half smile. "Except": his eyes slide to the window, the deck and the water
// running away; the smile drains, he swallows, a knuckle goes white on the door. "Mackinac": cut wide and high, the whole
// bridge over the Straits, the tiny teal car alone on the deck; "Bridge": a red freighter crawls under the deck far below.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Dave as DaveFig, bodyPoint, type FigureProps } from "../../three/daylight/folks";
import { BridgeShadows, Freighter, Gulls, MK, SmallBoat, Traffic } from "../../three/daylight/mackinac";
import { CARPT, TealCar } from "../../three/daylight/tealcar";
import { motion, secs, Straits, type V3 } from "./props";
import { add, CamNow, camPath, carAt, carBuzz, carSpin, daveSeat, Feather, KS, POV_EYE, RAY_EYE, RayArms, ramp } from "./setA";

const E = RAY_EYE;
const lerpV = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

const Life: React.FC<{ s: number }> = ({ s }) => (
  <>
    <Traffic lane={MK.lane.northOuter} t={s} count={5} z0={-300} z1={1500} seed={11} speed={17} />
    <Traffic lane={MK.lane.southOuter} t={s} count={3} z0={-300} z1={1000} seed={12} />
    <Gulls at={[24, 96, 880]} t={s} count={4} radius={26} size={1.6} />
  </>
);

const DaveBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const s = secs(p.beat.from, f, p.fps);
  const stranger = m.at("stranger", 7);
  const drives = Math.max(m.at("drives", 25), stranger + 8);
  const across = Math.max(m.at("across", 52), drives + 10);
  const thisF = Math.max(m.at("this", 80), across + 10);
  const daveF = Math.max(m.at("dave", 93), thisF + 6);
  const scaredF = Math.max(m.at("scared", 120), daveF + 10);
  const anything = Math.max(m.at("anything", 149), scaredF + 10);
  const except = Math.max(m.at("except", 175), anything + 10);
  const mackinac = Math.max(m.at("mackinac", 190), except + 8);
  const bridgeF = Math.max(m.at("bridge", 207), mackinac + 6);
  const car = carAt(s);

  if (f < thisF) {
    // the driver's view: from the tower down to Ray's hands, then ahead along the road
    const pose = camPath(f, [
      KS(0, add(POV_EYE, [-0.05, 0.05, -0.03]), add(POV_EYE, [-0.02, 0.15, -1]), 40),
      KS(stranger, add(E, [0.0, 0.1, 0.3]), add(CARPT.wheel.at, [0.0, 0.0, 0.0]), 64, 14),
      KS(across, add(E, [0.02, 0.03, -0.02]), add(E, [0.03, -0.06, -1]), 56, 16),
    ], 14, 0, thisF);
    const cam = { pos: add(car, pose.pos), look: add(car, pose.look), fov: pose.fov };
    const steer = 0.16 * ramp(f, drives, 8) * (1 - ramp(f, drives + 16, 14));
    const tapR = f >= stranger ? Math.max(0, Math.sin((f - stranger) * 0.42)) : 0;
    return (
      <Straits t={s} look={[car[0], 0, car[2] - 200]} shadowAt={add(car, [0, 1, 0])} shadowBox={4}>
        <CamNow pose={cam} />
        <group position={car}>
          <TealCar wheelSpin={carSpin(s)} steer={steer} speed={0.4} bounce={carBuzz(f)} frame={f} sway={0.15 * Math.sin(f * 0.13)} />
          <RayArms steer={steer} tapR={tapR} />
        </group>
        <Life s={s} />
      </Straits>
    );
  }

  if (f < mackinac) {
    // the passenger seat: Dave
    const puff = ramp(f, daveF, 10);
    const rest: [V3, V3] = [[0.25, 0.62, 0.02], [0.51, 0.62, 0.02]];
    const fold: [V3, V3] = [[0.6, 0.9, 0.29], [0.16, 0.93, 0.27]];
    const kf = ramp(f, scaredF, 10);   // the arms fold on "scared"
    let hL = lerpV(rest[0], fold[0], kf), hR = lerpV(rest[1], fold[1], kf);
    // the flick: his left hand up to the right shoulder and off it on "anything"
    const neck = bodyPoint({ who: "dave", ...daveSeat({ puff, f }) }, "neck");
    const shoulderR: V3 = add(neck, [0.2, -0.07, 0.0]);
    const up = ramp(f, anything - 9, 8) * (1 - ramp(f, anything + 4, 12));
    hL = lerpV(hL, add(shoulderR, [-0.02, 0.02, -0.12]), up);
    if (f >= anything && f < anything + 6) hL = add(hL, [0.08 * ((f - anything) / 6), 0.03, 0.0]);
    // "except": the right hand leaves the fold for the door's pull handle
    const toDoor = ramp(f, except + 8, 10);
    hR = lerpV(hR, add(CARPT.doorHandleR, [-0.02, 0.02, 0.0]), toDoor);
    const drain = ramp(f, except + 6, 10);
    const slide = ramp(f, except, 5), head = ramp(f, except + 5, 10);
    const swallow = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - except - 16) / 8))));
    const dave: Omit<FigureProps, "who"> = daveSeat({
      f, puff, handL: hL, handR: hR, poseL: up > 0.3 ? "point" : "grip", poseR: toDoor > 0.6 ? "grip" : "grip",
      gripL: f < daveF ? 0.85 : 0.75, gripR: toDoor > 0.5 ? 1 : f < daveF ? 0.85 : 0.75, paleR: 0.9 * ramp(f, except + 14, 8), paleL: f < daveF ? 0.35 : 0,
      nod: (f < daveF ? 0.05 : -0.14 * ramp(f, daveF, 10)) + 0.14 * head + 0.05 * swallow, turn: -0.42 * head, tilt: 0.03,
      look: [f < except ? (f < daveF ? 0 : 0.05) : -0.45 * slide, f < except ? (f < daveF ? -0.04 : -0.1) : -0.12 * slide],
      lids: f < daveF ? 0.12 : f < except ? 0.36 : 0.36 - 0.3 * slide, brow: f < daveF ? 0.5 : f < except ? -0.25 : -0.25 + 1.15 * drain,
      iris: f < except ? 0.95 : 0.95 - 0.2 * drain, mouth: f < daveF ? "clench" : f < except + 6 ? "halfSmile" : f < except + 14 ? "neutral" : "clench",
      sweat: 0.6 * ramp(f, except + 10, 20), blink: 4,
    });
    const eyes = bodyPoint({ who: "dave", ...dave }, "eyes");
    const pose = camPath(f, [
      KS(thisF, [0.1, 1.1, -0.6], [0.4, 0.98, 0.42], 70),
      KS(daveF, [0.11, 1.12, -0.58], [0.4, 1.0, 0.42], 68, 12),
      KS(except, add(eyes, [-0.12, -0.12, -0.86]), add(eyes, [0.0, -0.12, 0]), 40, 8),
    ], 12, 0, mackinac);
    const cam = { pos: add(car, pose.pos), look: add(car, pose.look), fov: pose.fov };
    // the feather on his right shoulder, flicked away on "anything"
    const fk = (f - anything) / p.fps;
    const featherAt: V3 = fk < 0 ? add(shoulderR, [0.0, 0.03, -0.02]) : add(shoulderR, [0.9 * fk, 0.03 + 0.5 * fk - 2.2 * fk * fk, -0.02 - 0.4 * fk]);
    return (
      <Straits t={s} look={[car[0] + 30, 0, car[2]]} shadowAt={add(car, [0.3, 1, 0.3])} shadowBox={3}>
        <CamNow pose={cam} />
        <group position={car}>
          <TealCar wheelSpin={carSpin(s)} speed={0.4} bounce={carBuzz(f)} frame={f} sway={0.15 * Math.sin(f * 0.13)} />
          <RayArms steer={0} />
          <DaveFig {...dave} hit={[daveF, scaredF, except]} />
          {fk < 1.2 && <Feather at={featherAt} rot={[0.3 + 4 * Math.max(0, fk), 0.8, 1.2 + 6 * Math.max(0, fk)]} k={1.8} />}
        </group>
        <Life s={s} />
      </Straits>
    );
  }

  // wide and high: the whole bridge, the tiny teal car on its deck, a freighter far below
  const pose = camPath(f, [
    KS(mackinac, [62, 92, 1075], [6, 57, 930], 38),
    KS(bridgeF, [58, 89, 1068], [6, 57, 924], 37, Math.max(10, p.beat.frames - bridgeF)),
  ], 14, 0, p.beat.frames);
  return (
    <Straits t={s} look={[60, 0, 950]} shadowAt={[0, 60, 950]}>
      <BridgeShadows at={[0, 60, 950]} box={400} />
      <CamNow pose={pose} />
      <group position={car} scale={1.8}>
        <TealCar wheelSpin={carSpin(s)} speed={0.4} frame={f} lights={1} />
      </group>
      <Freighter x={95 - 14 * (s - 8)} z={880} t={0} yaw={Math.PI / 2} speed={0} />
      <SmallBoat x={-160} z={1250} t={s} yaw={2.3} speed={6} />
      <Traffic lane={MK.lane.northOuter} t={s} count={3} z0={-1100} z1={400} seed={21} speed={17} />
      <Gulls at={[220, 150, 1250]} t={s} count={3} radius={20} size={2.4} />
    </Straits>
  );
};
export default DaveBeat;
