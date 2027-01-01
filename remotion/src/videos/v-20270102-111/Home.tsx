// Home: "Finally, land. Dave breathes. Dave hugs Ray. And Ray says, "So... when are you driving home?""
// The far shore at Mackinaw City in warm late sun: a lawn with a split-rail fence on the water, the whole bridge small
// behind it over the Straits. "Finally": the teal car rolls along the park drive and stops; "land": the passenger door
// flies open and Dave stumbles out onto the grass; "breathes": close to waist-up, his chest heaves, a huge breath out,
// eyes shut, Ray looking over the roof; "hugs": Dave bear-hugs Ray and lifts him off his feet, Ray's cap knocked
// askew; "says": set back down, Ray straightens his cap; "driving": close on Ray's hand holding the keys out, jingling,
// Dave's grin behind; "home": on Dave, the grin collapses into horror, hands to his head, the whole bridge behind him:
// home is on the other side (the last frame his terrified face, as the video opens).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, secs } from "./props";
import { camC, CamC, WorldC, LawnC, lawnAt, add, mixV, LAWN_X, SEAT_D, SEAT_R } from "./setC";
import { Dave, Ray, Keys, bodyPoint, type FigureProps } from "../../three/daylight/folks";
import { TealCar, CARPT, TC } from "../../three/daylight/tealcar";
import { Shore, Freighter, Gulls, SmallBoat } from "../../three/daylight/mackinac";
import type { V3 } from "../../three/daylight/stage";

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (a: number, b: number, x: number) => { const t = cl((x - a) / Math.max(1e-6, b - a)); return t * t * (3 - 2 * t); };
const SUN: V3 = [-24, 9, -14];

/** Dave's spot on the lawn, the car's stop on the drive (its nose west, passenger door toward the lawn) */
const PD = lawnAt(0.6, 24.2);
const CAR_D = 19.7;
const CAR = lawnAt(0.48, CAR_D);
const SLOPE = Math.atan2(lawnAt(0.48, CAR_D + 0.9)[1] - lawnAt(0.48, CAR_D - 0.9)[1], 1.8);
/** car-frame point (nose -z, right +x) to world, the car turned nose west (+π/2 about y) */
const carW = (c: V3, l: V3): V3 => [c[0] + l[2], c[1] + l[1], c[2] - l[0]];

const Home: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = secs(p.beat.from, f, p.fps);
  const fin = m.at("finally", 10), land = Math.max(m.at("land", 23), fin + 8), breathes = Math.max(m.at("breathes", 47), land + 16);
  const hugs = Math.max(m.at("hugs", 74), breathes + 14), says = Math.max(m.at("says", 101), hugs + 14);
  const driving = Math.max(m.at("driving", 137), says + 14), home = Math.max(m.at("home", 149), driving + 6);

  // ---- the car rolls in and stops just before "land"
  const stopAt = land - 2;
  const u = cl(f / stopAt);
  const remain = 13 * (1 - u) * (1 - u);
  const car: V3 = [CAR[0] + remain, CAR[1], CAR[2]];
  const rolled = 13 - remain;
  const rock = f > stopAt ? 0.018 * Math.exp(-(f - stopAt) / 5) * Math.sin((f - stopAt) * 0.9) : 0;
  const doorR = 1.05 * sm(land - 2, land + 3, f) * (1 - 0.0 * f);

  // ---- Dave: in the seat, out and stumbling on "land", standing on the grass
  const seatW = carW(car, [SEAT_D[0], SEAT_D[1], SEAT_D[2]]);
  const out = sm(land, land + 12, f);
  const daveAt: V3 = f < land ? seatW : mixV(seatW, [PD[0], PD[1], PD[2]], out);
  const trip = sm(land + 6, land + 11, f) * (1 - sm(land + 13, land + 22, f));
  const inhale = sm(breathes, breathes + 10, f) * (1 - sm(breathes + 13, breathes + 24, f));
  const exhale = sm(breathes + 12, breathes + 18, f) * (1 - sm(hugs - 4, hugs, f));
  const hugK = sm(hugs, hugs + 5, f) * (1 - sm(says - 2, says + 4, f));
  const lift = sm(hugs + 3, hugs + 10, f) * (1 - sm(says - 4, says + 1, f));
  const horror = sm(home, home + 4, f);
  const hands = sm(home + 2, home + 9, f);
  let dave: Omit<FigureProps, "who">;
  if (f < land) {
    dave = { f, at: seatW, yaw: -Math.PI / 2, sit: 1, pray: 1, lids: 1, brow: 0.6, mouth: "pray", talk: 0.6, sweat: 0.5, pale: 0.5 };
  } else if (f < hugs) {
    const standing = 1 - sm(land, land + 9, f);
    dave = {
      f, at: daveAt, yaw: -Math.PI / 2 - (Math.PI / 2) * sm(land + 4, land + 14, f), sit: standing,
      lean: 0.42 * trip + 0.12 * standing - 0.12 * inhale + 0.18 * exhale, sway: 0.08 * Math.sin(f * 0.4) * trip,
      puff: inhale, nod: -0.15 * inhale + 0.22 * exhale, lids: f < breathes ? 0.1 : 0.2 + 0.8 * sm(breathes + 2, breathes + 6, f),
      brow: f < breathes ? 0.8 : 0.3 - 0.3 * exhale, mouth: f < breathes ? "open" : exhale > 0.3 ? "open" : "neutral",
      armL: f > breathes ? "hips" : "down", armR: f > breathes ? "hips" : "down", sweat: 0.8, iris: 0.85, blink: 3,
    };
    if (f < breathes) {
      // arms out for balance as he stumbles
      dave.handL = [0.52, 1.0 + 0.25 * trip, 0.35]; dave.handR = [-0.52, 1.0 + 0.2 * trip, 0.35];
      dave.armL = undefined; dave.armR = undefined;
    }
  } else if (f < home) {
    // facing Ray (west): the hug, then a big relieved grin
    dave = {
      f, at: PD, yaw: -Math.PI / 2, lean: 0.14 * hugK - 0.12 * lift, tilt: 0.1 * hugK, lids: hugK > 0.5 ? 0.95 : 0.25, brow: 0.2,
      mouth: "smile", look: [0, -0.05], blink: 3, sweat: 0.3,
      ...(hugK > 0.02
        ? { handL: mixV([0.27, 0.86, 0.06], [0.14, 1.12 + 0.1 * lift, 0.5], hugK), handR: mixV([-0.27, 0.86, 0.06], [-0.14, 1.16 + 0.1 * lift, 0.48], hugK), elbowL: [1, -0.2, 0] as V3, elbowR: [-1, -0.2, 0] as V3, poseL: "open" as const, poseR: "open" as const, gripL: 0.5, gripR: 0.5 }
        : {}),
    };
  } else {
    // "home": eyes first, then the head, then the body turns to us; the grin collapses; hands to his head
    const headT = sm(home + 1, home + 6, f), bodyT = sm(home + 3, home + 10, f);
    dave = {
      f, at: PD, yaw: -Math.PI / 2 - (Math.PI / 2) * bodyT, turn: -0.5 * headT * (1 - bodyT), look: [-0.3 * sm(home, home + 2, f) * (1 - bodyT), 0.02],
      lids: 0, iris: 0.7, brow: 0.2 + 0.8 * horror, mouth: horror > 0.4 ? "horror" : "smile", sweat: horror, lean: -0.06 * horror, nod: -0.04 * horror, blink: 0,
      handL: mixV([0.27, 0.86, 0.06], [0.2, 1.8, 0.02], hands), handR: mixV([-0.27, 0.86, 0.06], [-0.2, 1.8, 0.02], hands),
      palmL: [-1, -0.1, 0.1], palmR: [1, -0.1, 0.1], fingersL: [-0.3, 1, -0.1], fingersR: [0.3, 1, -0.1], elbowL: [1, 0.2, 0.2], elbowR: [-1, 0.2, 0.2],
      poseL: "open", poseR: "open", gripL: 0.25, gripR: 0.25,
    };
  }

  // ---- Ray: driving in, then at the driver's door over the roof, then with Dave on the lawn
  const RP: V3 = add(PD, [-0.44 - 0.42 * sm(says, says + 10, f), 0.2 * lift, 0]);
  const capFix = sm(says + 2, says + 14, f);
  let ray: Omit<FigureProps, "who"> | null;
  if (f < land + 10) {
    ray = null;   // in the car (drawn in the car group below)
  } else if (f < hugs) {
    ray = { f, at: carW(car, [-1.45, 0, -0.1]), yaw: Math.PI, lids: 0.35, mouth: "halfSmile", look: [0.15, 0], turn: 0.25, blink: 9 };
  } else {
    const askew = 0.22 * sm(hugs + 4, hugs + 8, f) * (1 - capFix);
    const talk = f > driving - 18 && f < home + 4 ? 0.8 : 0;
    const offer = sm(driving - 4, driving + 4, f);
    ray = {
      f, at: RP, yaw: Math.PI / 2, tilt: askew, lids: lift > 0.5 ? 0.05 : 0.4, brow: lift > 0.5 ? 0.9 : 0.1,
      mouth: lift > 0.5 ? "open" : talk ? "pray" : "halfSmile", talk, look: [0, lift > 0.5 ? 0.2 : 0.08], blink: 9,
      ...(f >= says && f < driving - 4
        ? { handR: mixV([-0.24, 0.8, 0.05], [-0.1, 1.72, 0.12], sm(says, says + 6, f) * (1 - sm(says + 16, says + 24, f))), poseR: "pinch" as const }
        : {}),
      ...(offer > 0 ? { handR: mixV([-0.24, 0.8, 0.05], [-0.06, 1.28, 0.44], offer), palmR: [0, -1, 0.1] as V3, fingersR: [-0.2, 0, 1] as V3, poseR: "pinch" as const } : {}),
    };
  }
  const keysAt = ray && f >= driving - 4 ? bodyPoint({ who: "ray", ...ray }, "pinchR") : null;
  const jingle = f >= driving ? 0.35 * Math.exp(-(f - driving) / 16) * Math.sin((f - driving) * 0.7) + 0.05 * Math.sin(f * 0.3) : 0.05;

  // ---- the camera: wide on the shore, then cuts on the words; the bridge behind them in every shot
  const daveEye = bodyPoint({ who: "dave", ...dave }, "eyes");
  const far = (q: V3, dx = 0): V3 => [q[0] + dx, q[1], q[2] + 30];
  const keyAt = keysAt ?? add(PD, [-0.5, 1.0, 0]);
  const pose = camC(f, [
    { at: 0, pos: add(lawnAt(-1.6, 44), [0, 3.4, 0]), look: add(PD, [1.6, 0.6, 26]), fov: 34 },
    { at: breathes, pos: add(PD, [0.05, 1.42, -3.7]), look: far(add(PD, [0.1, 1.5, 0]), 0.25), fov: 30, glide: 0 },
    { at: hugs, pos: add(PD, [-0.45, 1.35, -4.3]), look: far(add(PD, [-0.35, 1.45, 0]), 0.5), fov: 30, glide: 0 },
    { at: says, pos: add(PD, [-0.62, 1.35, -4.4]), look: far(add(PD, [-0.55, 1.45, 0]), 0.5), fov: 30, glide: 12 },
    { at: driving, pos: add(keyAt, [0.2, 0.1, -1.7]), look: add(keyAt, [0.2, 0.1, 0]), fov: 40, glide: 0 },
    { at: home, pos: add(PD, [0.02, 1.6, -2.4]), look: far(add(PD, [0.05, 1.62, 0]), 1.3), fov: 24, glide: 8 },
  ], 0.012, 60, 0.004);
  void daveEye;
  const wide = f < breathes;

  return (
    <WorldC t={t} mood="late" sun={SUN} look={PD} near={0.1} shadowAt={add(PD, [0, 0, 1.5])} shadowBox={wide ? 14 : 5} exposure={1.4}
      bridge={{ span: "all" }} cover={0.42}>
      <CamC pose={pose} near={0.1} far={30000} />
      <Shore side={-1} t={t} wind={0.5} overlook={LAWN_X} grass={0} />
      <LawnC t={t} wind={0.55} count={wide ? 22000 : 26000} />
      <group position={car} rotation={[SLOPE, 0, 0]}>
        <group rotation-y={Math.PI / 2} position={[0, rock, 0]}>
          <TealCar wheelSpin={rolled / TC.tyreR} speed={0.25 * (1 - u)} doorR={doorR} winR={0.2} lights={0} frame={p.beat.from + f} />
          {f < land + 10 && (
            <Ray f={f} at={SEAT_R} yaw={Math.PI} sit={1} space="world" handL={CARPT.wheel.gripL} handR={CARPT.wheel.gripR} poseL="grip" poseR="grip" lids={0.35} mouth="halfSmile" blink={9} />
          )}
        </group>
      </group>
      <Dave {...dave} hit={[land, home]} />
      {ray && <Ray {...ray} hit={[hugs]} />}
      {keysAt && <Keys at={keysAt} swing={jingle} spin={0.5 + 0.3 * Math.sin(f * 0.5)} />}
      <Freighter x={-900} z={-1900} t={t} yaw={2.1} speed={4} />
      <SmallBoat x={-380} z={-3600} t={t} yaw={1.2} speed={3} />
      <Gulls at={add(PD, [8, 18, 60])} t={t} count={4} radius={14} size={1.2} />
    </WorldC>
  );
};
export default Home;
