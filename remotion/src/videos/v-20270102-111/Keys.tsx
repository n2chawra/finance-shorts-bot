// Keys: "So Dave hands his keys to Ray. That's a real service. In one year, {fact1} drivers used it. Now Dave can't pick
// the lane."
// The St. Ignace toll plaza on land, the bridge ahead over the water. "So": Dave, in the driver's seat of his teal car,
// swings his plaid arm out of the window, the keys dangling; Ray stands at the door in his hi-vis vest and navy cap.
// "keys": close: Dave's fingers hesitate over Ray's open palm, then let go, and the keys drop in. "Ray": Ray closes his
// hand, half smile, a tip of his cap. "real": he taps the badge on his vest. "service": on the driver-assistance kiosk
// beside the lane the roof sign lights up. "year": the board under it flips over; "drivers": close on it, the count
// (params.fig.drivers) settling, the amber lamp blinking. "lane": inside the car, Ray now at the wheel, Dave in the
// passenger seat of his own car staring at the wheel he just gave away, the bridge ahead through the windscreen.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Dave, Keys as KeyRing, Ray, bodyPoint, type FigureProps } from "../../three/daylight/folks";
import { MK, TollPlaza, Traffic } from "../../three/daylight/mackinac";
import { CARPT, TealCar } from "../../three/daylight/tealcar";
import { motion, secs, Straits, type V3 } from "./props";
import { add, CamNow, camPath, daveSeat, gripAt, KIOSK, Kiosk, KS, raySeat, ramp } from "./setA";

type Params = { fig?: { drivers?: string } };
const lerpV = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/** the car on the plaza pad, past the booths, nose toward the bridge */
const C: V3 = [3.0, MK.landY + 0.06, 4296];
const W = (p: V3): V3 => add(C, p);
/** the kiosk beside the lane, ahead and to the left */
const KIOSK_AT: V3 = [-2.2, MK.landY + 0.06, 4286.5];

const KeysBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const s = secs(p.beat.from, f, p.fps);
  const drivers = (p.beat.params as Params).fig?.drivers ?? "";
  const so = m.at("so", 5);
  const keysF = Math.max(m.at("keys", 29), so + 12);
  const rayF = Math.max(m.at("ray", 41), keysF + 8);
  const real = Math.max(m.at("real", 67), rayF + 14);
  const service = Math.max(m.at("service", 75), real + 4);
  const year = Math.max(m.at("year", 107), service + 14);
  const driversF = Math.max(m.at("drivers", 149), year + 14);
  const nowF = Math.max(m.at("now", 190), driversF + 14);
  const lane = Math.max(m.at("lane", 214), nowF + 6);

  const kiosk = (
    <Kiosk at={KIOSK_AT} sign="DRIVER ASSISTANCE" big={drivers} small="DRIVERS IN ONE YEAR" lit={ramp(f, service, 6)}
      flip={ramp(f, year, 12)} settle={ramp(f, driversF, 14)} blink={f >= driversF && Math.floor((f - driversF) / 6) % 2 === 0 ? 1 : 0} />
  );
  const world = (children: React.ReactNode, look: V3) => (
    <Straits t={s} look={look} span="all" shadowAt={look} shadowBox={7}>
      <TollPlaza t={s} gate={1} />
      <Traffic lane={MK.lane.southOuter} t={s} count={3} z0={2600} z1={4100} seed={31} speed={14} />
      <Traffic lane={MK.lane.northOuter} t={s} count={4} z0={2600} z1={4200} seed={32} speed={14} />
      {kiosk}
      {children}
    </Straits>
  );

  if (f >= nowF) {
    // inside: Ray at the wheel, Dave in the passenger seat staring at it
    const ray = raySeat({ f, handL: gripAt("L", 0), handR: gripAt("R", 0), poseL: "grip", poseR: "grip", mouth: "halfSmile", look: [0, -0.05], lids: 0.3, blink: 9 });
    const stare = ramp(f, lane, 6);   // the cut inside lands on "Now"; he stares on "lane"
    const dave = daveSeat({ f, turn: 0.45 * ramp(f, lane + 4, 10), nod: 0.12, look: [0.4 * stare, -0.3 * stare], lids: 0, iris: 0.72, brow: 0.9, mouth: "clench", sweat: 0.6,
      handL: [0.27, 0.62, 0.02], handR: [0.5, 0.62, 0.02], gripL: 0.9, gripR: 0.9, paleL: 0.6, blink: 4 });
    const pose = camPath(f, [KS(nowF, [0.02, 1.14, -0.5], [0.0, 1.06, 0.42], 82), KS(nowF + 1, [0.02, 1.14, -0.48], [0.0, 1.06, 0.42], 80, 20)], 12, 0, p.beat.frames);
    return world(
      <>
        <CamNow pose={{ pos: W(pose.pos), look: W(pose.look), fov: pose.fov }} />
        <group position={C}>
          <TealCar frame={f} winL={0.2} />
          <Ray {...ray} hit={[rayF]} />
          <Dave {...dave} hit={[keysF]} />
        </group>
      </>,
      W([0, 1, 0]),
    );
  }

  // outside at the driver's door: Dave leans out of the window, Ray takes the keys
  const out = ramp(f, so, 10);
  const shake = f < keysF ? 0.008 * Math.sin(f * 1.7) * ramp(f, so + 10, 6) : 0;
  const handOut: V3 = [-1.1, 1.0 + shake, -0.26];
  const dave: Omit<FigureProps, "who"> = daveSeat({
    at: [-0.5, 0.17, 0.16], yaw: -Math.PI / 2 + 0.25, lean: 0.38, sway: 0.0, f,
    handR: lerpV([-0.55, 0.95, -0.2], handOut, out), poseR: "pinch", gripR: f < keysF ? 0.6 : 0.2,
    handL: [-0.86, 1.0, 0.25], poseL: "grip", gripL: 0.8,
    turn: 0.55, nod: 0.1, look: [0.28, -0.12], lids: 0, iris: 0.75, brow: 0.9, mouth: "clench", sweat: 0.5, blink: 4,
  });
  const palm: V3 = [-1.12, 0.86, -0.27];
  const closeH = ramp(f, rayF, 6);
  const tip = ramp(f, rayF + 4, 8) * (1 - ramp(f, rayF + 16, 8));
  const tapN = f >= real && f < real + 16 ? Math.abs(Math.sin(((f - real) / 16) * Math.PI * 2)) : 0;
  const badge = ramp(f, real - 4, 5) * (1 - ramp(f, real + 16, 8));
  const rayBase: Omit<FigureProps, "who"> = { at: [-1.52, 0, -0.34], yaw: Math.PI / 2 - 0.55, f };
  const rEyes = bodyPoint({ who: "ray", ...rayBase }, "eyes");
  const rChest = bodyPoint({ who: "ray", ...rayBase }, "chest");
  let handR: V3 = [-1.62, 0.72, -0.12];
  handR = lerpV(handR, add(rEyes, [0.08, 0.2, 0.05]), tip);
  handR = lerpV(handR, add(rChest, [0.06 + 0.02 * tapN, 0.02, 0.12 + 0.04 * tapN]), badge);
  const ray: Omit<FigureProps, "who"> = {
    ...rayBase, space: "world", handL: palm, palmL: [0, 1, 0], fingersL: [0.85, 0, -0.5], poseL: closeH > 0.5 ? "grip" : "open", gripL: 0.1 + 0.75 * closeH,
    handR, poseR: badge > 0.5 ? "point" : "open", armR: "down",
    turn: f < rayF ? 0.15 : -0.1, nod: f < keysF ? 0.22 : 0.05 + 0.1 * tip, look: f < keysF ? [0, -0.3] : [-0.1, -0.05], lids: 0.34, brow: 0.1, mouth: f >= rayF ? "halfSmile" : "neutral", blink: 9,
  };
  // the keys: on Dave's pinch, dropped on "keys", then in Ray's hand
  const pinch = bodyPoint({ who: "dave", ...dave }, "pinchR");
  const inPalm = add(bodyPoint({ who: "ray", ...ray }, "palmL"), [0, 0.02, 0]);
  const fall = Math.min(1, Math.max(0, (f - keysF) / 6));
  const keysAt = f < keysF ? pinch : lerpV(pinch, inPalm, fall * fall);
  const swing = f < keysF ? 0.35 * Math.sin(f * 0.32) * Math.exp(-(f - so) / 40) : 0.25 * Math.sin((f - keysF) * 0.9) * Math.exp(-(f - keysF) / 6);

  const cams = [
    KS(0, W([-1.02, 1.45, 3.9]), W([-1.08, 1.18, -0.3]), 30),
    KS(keysF - 3, W([-0.95, 1.22, 1.75]), W([-1.12, 0.95, -0.25]), 30, 8),
    KS(rayF, W([-1.2, 1.55, 2.5]), W([-1.45, 1.36, -0.32]), 30, 10),
    KS(service, [2.2, MK.landY + 1.75, 4302.5], [-1.7, MK.landY + 2.1, 4286.5], 40, 14),
    KS(driversF, add(KIOSK_AT, [0.35, KIOSK.plate[1] + 0.75, KIOSK.plate[2] + 7.2]), add(KIOSK_AT, [0, KIOSK.plate[1] + 0.62, KIOSK.plate[2]]), 44, 12),
  ];
  const pose = camPath(f, cams, 12, 0, nowF);
  return world(
    <>
      <CamNow pose={pose} />
      <group position={C}>
        <TealCar frame={f} winL={1} />
        <Dave {...dave} hit={[keysF]} />
        <Ray {...ray} hit={[rayF]} />
        <KeyRing at={keysAt} swing={swing} spin={0.6} k={1.6} />
      </group>
    </>,
    f < service ? W([-1, 1, 0]) : add(KIOSK_AT, [1, 2, 2]),
  );
};
export default KeysBeat;
