// holes: "Ray takes the holes. He likes the view. Dave has started praying."
// Inside Dave's teal car from the back seat, the grating lane and the south tower ahead through the windscreen.
// "Ray": Ray flicks the indicator and swings the car left onto the grating lane. "holes": the tyres hit the grid, the car
// dips and buzzes, the keys swing from the ignition and the pine tree from the mirror; the camera is close on his easy
// hands on the wheel. "view": cut to the dash: Ray rests an elbow on the open window and gazes out at the Straits with a
// half smile. "Dave": the camera turns to Dave; his eyes drop to the floor, then his head. "praying": close on Dave, his
// big hands press together, eyes squeezed shut, lips moving.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CARPT } from "../../three/daylight/tealcar";
import { Keys } from "../../three/daylight/folks";
import { Traffic, MK } from "../../three/daylight/mackinac";
import { motion, secs, Straits, lerp } from "./props";
import { Cam, camAt, carToWorld, CarWithPair, kIn, RAY_WHEEL, add, mixV, type CarOnDeck, type Key } from "./setB";
import type { V3 } from "../../three/daylight/stage";

const Z0 = 118, SPEED = 9 / 30; // m per frame

const Holes: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = secs(p.beat.from, f, p.fps);
  const ray = m.at("ray", 10), holes = Math.max(m.at("holes", 28), ray + 12);
  const view = Math.max(m.at("view", 63), holes + 14), dave = Math.max(m.at("dave", 80), view + 8), praying = Math.max(m.at("praying", 98), dave + 8);

  // the car: swings from the outside lane to the grating on "Ray", reaching it on "holes"
  const xAt = (ff: number) => lerp(MK.lane.southOuter, MK.lane.southInner, kIn(ff, ray + 2, holes - ray + 4));
  const x = xAt(f), dx = (xAt(f + 1) - xAt(f - 1)) / 2;
  const yaw = Math.atan2(-dx, SPEED);
  const onGrid = f >= holes;
  const since = f - holes;
  const dip = since >= 0 && since < 18 ? -Math.sin((since / 18) * Math.PI) * 0.035 : 0;
  const buzz = onGrid ? Math.sin(f * 2.7) * 0.004 + Math.sin(f * 1.9 + 1) * 0.003 : 0;
  const c: CarOnDeck = { x, z: Z0 - SPEED * f, yaw, bounce: dip + buzz, roll: onGrid ? Math.sin(f * 1.3) * 0.002 : 0 };
  const swing = (onGrid ? Math.sin(since * 0.32) * 0.5 * Math.exp(-Math.max(0, since) / 45) : 0) + Math.sin(f * 0.11) * 0.06;

  // Ray: the left hand flicks the stalk on "Ray", goes back to the wheel, then to the window sill on "view"
  const stalk: V3 = add(CARPT.wheel.at, [-0.2, -0.08, -0.05]);
  const flick = kIn(f, ray, 6) * (1 - kIn(f, ray + 14, 8));
  const sill: V3 = [-0.82, 1.0, 0.3];
  const toSill = kIn(f, view + 2, 12);
  const handL = mixV(mixV(CARPT.wheel.gripL, stalk, flick), sill, toSill);
  const rayLook = kIn(f, view, 5), rayTurn = kIn(f, view + 4, 14);
  const rayProps = {
    ...RAY_WHEEL, handL, poseL: toSill > 0.5 ? ("open" as const) : ("grip" as const), gripL: lerp(0.85, 0.35, toSill),
    palmL: mixV([-0.5, 0, 0.85], [0, -1, 0], toSill), fingersL: mixV([0.3, 0.6, 0.75], [0, 0, 1], toSill), elbowL: [1, -0.5, -0.5] as V3,
    turn: 0.05 + 0.75 * rayTurn, nod: -0.02 - 0.04 * rayTurn, tilt: 0.06 * rayTurn, lean: -0.04,
    look: [0.05 + 0.4 * rayLook, 0.05] as [number, number], lids: lerp(0.28, 0.38, rayTurn), brow: 0.15, mouth: rayTurn > 0.4 ? ("smile" as const) : ("halfSmile" as const), blink: 9,
  };

  // Dave: rigid, hands flat on his thighs; the bump widens his eyes; on "Dave" his eyes drop, then his head; "praying"
  const jolt = kIn(f, holes, 4);
  const down = kIn(f, dave, 5), headDown = kIn(f, dave + 5, 12);
  const pray = kIn(f, praying, 10);
  const daveProps = {
    handL: [0.14, 0.56, 0.32] as V3, handR: [-0.14, 0.56, 0.32] as V3, palmL: [0, -1, 0] as V3, palmR: [0, -1, 0] as V3, fingersL: [0, -0.1, 1] as V3, fingersR: [0, -0.1, 1] as V3,
    poseL: "grip" as const, poseR: "grip" as const, gripL: 0.55, gripR: 0.55,
    pray, lean: 0.02 + 0.08 * pray, turn: -0.04, nod: 0.02 + 0.32 * headDown - 0.12 * pray, tilt: 0,
    look: [-0.05, 0.05 - 0.5 * down + 0.3 * pray] as [number, number], iris: lerp(0.95, 0.72, jolt), brow: lerp(0.6, 1, jolt),
    lids: pray > 0.3 ? lerp(0.2, 1, kIn(f, praying + 2, 6)) : 0.02, mouth: pray > 0.3 ? ("pray" as const) : ("clench" as const), talk: pray > 0.3 ? 1 : 0,
    sweat: 0.4 + 0.6 * jolt, pale: 0.3, blink: 4,
  };

  // the camera, in the car's axes: the back seat, close on the wheel on "holes", a cut to the dash on "view"
  const keys: Key[] = [
    { at: 0, pos: [1.6, 3.4, 7.5], look: [-0.6, 0.4, -6], fov: 50 },
    { at: ray + 2, pos: [1.9, 3.0, 6.6], look: [-0.8, 0.3, -6], fov: 50, glide: 24 },
    { at: holes, pos: [0.12, 1.3, 0.8], look: [-0.36, 0.92, -0.12], fov: 44, glide: 0 },
    // a cut to a mount on the bonnet, looking back in through the windscreen
    { at: view, pos: [-0.25, 1.22, -1.75], look: [-0.34, 1.14, 0.45], fov: 34, glide: 0 },
    { at: dave, pos: [0.28, 1.13, -1.7], look: [0.38, 1.1, 0.45], fov: 34, glide: 14 },
    { at: praying, pos: [0.3, 1.2, -1.35], look: [0.38, 1.02, 0.45], fov: 30, glide: 12 },
  ];
  const cp = camAt(f, keys, 14, 0.0015);
  const pose = { pos: carToWorld(c, cp.pos), look: carToWorld(c, cp.look), fov: cp.fov };
  const keysAt: V3 = add(CARPT.wheel.at, [0.16, -0.11, -0.12]);

  return (
    <Straits t={t} look={carToWorld(c, [0, 1, 0])} shadowBox={5} span={[-760, 420]} near={0.05}>
      <Cam pose={pose} />
      <CarWithPair c={c} f={f} hit={[holes]}
        car={{ wheelSpin: (SPEED * f) / 0.335, steer: yaw * 9, speed: 0.36, indicator: f >= ray && f < holes + 20 ? 1 : 0, blinkSide: "left", winL: 1, sway: swing, bounce: 0 }}
        ray={{ ...rayProps, hit: [holes] }} dave={{ ...daveProps, hit: [dave, praying] }}>
        <Keys at={keysAt} swing={swing * 0.8} spin={0.3 + swing * 0.3} k={1.1} />
      </CarWithPair>
      <Traffic lane={MK.lane.northInner} t={t} count={5} z0={-700} z1={400} seed={11} speed={16} />
      <Traffic lane={MK.lane.northOuter} t={t} count={4} z0={-700} z1={400} seed={12} speed={18} />
      <Traffic lane={MK.lane.southOuter} t={t} count={3} z0={-700} z1={400} seed={13} speed={12} skip={[Z0 - 60, Z0 + 40]} />
    </Straits>
  );
};
export default Holes;
