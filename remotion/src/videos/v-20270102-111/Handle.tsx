// handle: "Every car has these two people. One is enjoying the view. The other is holding the door handle, like that's
// going to help."
// Alongside Dave's open passenger window on the grating lane, the camera riding with the car, the south tower ahead and
// the Straits beyond. "Every": the whole car on the grid, both faces in the open window; "people": the camera eases in to the
// window: Dave rigid nearest, Ray at ease beyond him. "enjoying": long lens onto Ray, who leans across to look out at
// the Straits with a smile. "view": a gull glides in beside the window; Ray gives it a small nod. "other": the camera
// slides to Dave, rigid, staring ahead; his right hand grabs the door handle. "handle": extreme close down through the
// window on his fist clamped on the pull handle, the knuckles going white. "help": the camera pulls back to the two of
// them; Dave grips harder, his fist shaking, and the door doesn't move.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CARPT } from "../../three/daylight/tealcar";
import { Freighter, MK, Traffic } from "../../three/daylight/mackinac";
import { motion, secs, Straits, lerp, pulse } from "./props";
import { Cam, camAt, carToWorld, CarWithPair, GlideGull, kIn, mixV, RAY_WHEEL, type CarOnDeck, type Key } from "./setB";
import type { V3 } from "../../three/daylight/stage";

const Z0 = -300, SPEED = 9 / 30;

const Handle: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = secs(p.beat.from, f, p.fps);
  const every = m.at("every", 11), people = Math.max(m.at("people", 46), every + 10), enjoying = Math.max(m.at("enjoying", 76), people + 10);
  const view = Math.max(m.at("view", 93), enjoying + 8), other = Math.max(m.at("other", 118), view + 10), handle = Math.max(m.at("handle", 149), other + 12);
  const help = Math.max(m.at("help", 184), handle + 10);

  const buzz = Math.sin(f * 2.7) * 0.004 + Math.sin(f * 1.9 + 1) * 0.003;
  const c: CarOnDeck = { x: MK.lane.southInner, z: Z0 - SPEED * f, yaw: 0, bounce: buzz };

  // Ray: at the wheel; on "enjoying" eyes, then head, then body lean across to look out of Dave's window; a nod on "view"
  const rl = kIn(f, enjoying, 5), rh = kIn(f, enjoying + 4, 14), rb = kIn(f, enjoying + 8, 18);
  const nod = pulse(f, view + 10, 8);
  const rayProps = {
    ...RAY_WHEEL,
    turn: -0.85 * rh + 0.05, nod: 0.04 + 0.16 * nod - 0.05 * rh, tilt: -0.08 * rh, lean: 0.2 * rb, sway: -0.1 * rb,
    look: [-0.42 * rl, 0.02 + 0.08 * nod] as [number, number], lids: lerp(0.3, 0.42, rh), brow: 0.2, mouth: rh > 0.4 ? ("smile" as const) : ("halfSmile" as const), blink: 9,
  };

  // Dave: rigid, staring ahead; grabs the handle on "other" (fast), knuckles whiten on "handle", harder on "help"
  const grab = kIn(f, other + 6, 6);
  const white = kIn(f, handle + 2, 20), harder = kIn(f, help, 6);
  const shake = (0.004 + 0.006 * harder) * Math.sin(f * 2.9) * grab;
  const rest: V3 = [0.5, 0.66, 0.15];
  const handR = mixV(rest, CARPT.doorHandleR, grab);
  const daveProps = {
    handR: [handR[0] + shake, handR[1], handR[2] + shake * 0.5] as V3, space: "world" as const, poseR: "grip" as const, gripR: lerp(0.5, 1, grab),
    paleR: Math.min(1, 0.2 + 0.6 * white + 0.2 * harder),
    handL: [0.55, 0.64, 0.3] as V3, palmL: [0, -1, 0] as V3, fingersL: [0, -0.1, 1] as V3, poseL: "grip" as const, gripL: 0.6,
    turn: -0.02 + 0.01 * Math.sin(f * 0.4) * harder, nod: -0.02, lean: -0.05, look: [0, 0.03] as [number, number], iris: 0.72, brow: lerp(0.85, 1, harder),
    lids: 0, mouth: "clench" as const, sweat: 1, pale: 0.45, blink: 7,
  };

  // the camera in the car's axes, outside the passenger window
  const keys: Key[] = [
    { at: 0, pos: [3.4, 1.5, -2.6], look: [0.2, 1.08, 0.2], fov: 40 },
    { at: every, pos: [3.2, 1.48, -2.35], look: [0.2, 1.08, 0.25], fov: 40, glide: 40 },
    { at: people, pos: [2.0, 1.32, -1.5], look: [0.05, 1.15, 0.42], fov: 36, glide: 20 },
    { at: enjoying, pos: [1.75, 1.1, -0.25], look: [-0.3, 1.2, 0.32], fov: 30, glide: 18 },
    { at: other, pos: [0.06, 1.12, -0.62], look: [0.56, 0.92, 0.26], fov: 64, glide: 0 },
    { at: help, pos: [2.6, 1.42, -1.9], look: [0.1, 1.08, 0.35], fov: 38, glide: 0 },
  ];
  const cp = camAt(f, keys, 18, 0.006);
  const pose = { pos: carToWorld(c, cp.pos), look: carToWorld(c, cp.look), fov: cp.fov };

  // the gull: glides in from behind beside the window on "view", holds there, then drifts up and away
  const gk = kIn(f, view - 6, 22), gOut = kIn(f, other, 30);
  const gull: V3 = carToWorld({ ...c, bounce: 0 }, [0.98 + 0.6 * gOut, 1.5 + Math.sin(t * 1.3) * 0.04 + 1.2 * gOut, lerp(4, -0.7, gk) - 3 * gOut]);

  return (
    <Straits t={t} look={carToWorld(c, [0, 1, 0])} shadowBox={5} span={[-760, 0]} near={0.05}>
      <Cam pose={pose} />
      <CarWithPair c={c} f={f} hit={[handle]} car={{ wheelSpin: (SPEED * f) / 0.335, speed: 0.36, winR: 1, winL: 1, sway: Math.sin(f * 0.13) * 0.18, bounce: 0 }} ray={{ ...rayProps, hit: [enjoying] }} dave={{ ...daveProps, hit: [other, handle] }} />
      {f >= view - 8 && <GlideGull at={gull} t={t} flap={f < view + 4 ? 0.8 : 0.15 + 0.6 * gOut} bank={Math.sin(t * 0.9) * 0.08} size={0.55} />}
      <Freighter x={-520} z={-500} t={t} yaw={-0.4} />
      <Freighter x={700} z={-900} t={t} yaw={0.9} />
      <Traffic lane={MK.lane.northInner} t={t} count={5} z0={-760} z1={0} seed={31} speed={16} />
      <Traffic lane={MK.lane.northOuter} t={t} count={4} z0={-760} z1={0} seed={32} speed={18} />
    </Straits>
  );
};
export default Handle;
