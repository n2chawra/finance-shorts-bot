// lanes: "Ray does. The outside lane runs along the edge. The inside lane is full of holes, and that's the water,
// {fact3} feet down."
// Above and behind Dave's teal car as it rolls along the main span, four lanes ahead and the south tower far off.
// "Ray": the indicator blinks; "does": the car drifts between the lanes, undecided. "outside": the camera slides out over
// the walkway to the outside lane, the green rail and the drop beside it; "runs": it tracks low along the rail, posts
// streaming past; "edge": the car edges toward the rail and a gust rocks it, the flag on the rail snapping. "inside": the
// camera slides back over the grating lane as the car swings onto it; "full": it moves down over the steel grid.
// "holes": cut straight down past the front tyre through the real grating: the water far below between the bars.
// "water": the car rolls on and the camera sinks to the bars, looking through one hole; the view drops away to the water.
// "down": a small boat crawls by far below, and the mooring buoy beside it, painted with the height (params.fig.down),
// lifts on a wave.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { deckY, Freighter, Gulls, MK, RailFlag, SmallBoat, Traffic } from "../../three/daylight/mackinac";
import { CARPT } from "../../three/daylight/tealcar";
import { motion, secs, Straits, lerp } from "./props";
import { Cam, camAt, carToWorld, CarWithPair, kIn, mixV, MooringBuoy, RAY_WHEEL, type CarOnDeck, type Key, type Pose } from "./setB";
import type { V3 } from "../../three/daylight/stage";

type Params = { fig?: { down?: string } };

/** exactly one grating cell (0.15 m) a frame, so the real bars hold still under a camera that rides with the car */
const SPEED = MK.cell[1];
const Z0 = 230;
const GRATE = { z: 200, len: 32 };
const GZ0 = GRATE.z - GRATE.len / 2;
const HOLE_X = MK.gridIn + 22.5 * MK.cell[0]; // a hole's centre just outboard of the right front tyre (3.3125)

const Lanes: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = secs(p.beat.from, f, p.fps);
  const down = (p.beat.params as Params).fig?.down ?? "";
  const ray = m.at("ray", 10), does = Math.max(m.at("does", 17), ray + 4), outside = Math.max(m.at("outside", 39), does + 10);
  const runs = Math.max(m.at("runs", 60), outside + 10), edge = Math.max(m.at("edge", 80), runs + 10), inside = Math.max(m.at("inside", 103), edge + 10);
  const full = Math.max(m.at("full", 129), inside + 10), holes = Math.max(m.at("holes", 136), full + 4);
  const water = Math.max(m.at("water", 166), holes + 12), dn = Math.max(m.at("down", 217), water + 20);

  // ---- the car's lane: outside, undecided on "does", back out on "outside", toward the rail on "edge", in on "inside"
  const xAt = (ff: number) => {
    const O = MK.lane.southOuter, I = MK.lane.southInner;
    let x: number = O;
    const und = kIn(ff, does, 10) * (1 - kIn(ff, outside, 14));
    x = lerp(x, 4.1 + 0.35 * Math.sin((ff - does) * 0.16), und);
    x = lerp(x, 6.45, kIn(ff, edge, 14) * (1 - kIn(ff, inside, 4)));
    x = lerp(x, I, kIn(ff, inside, 20));
    return x;
  };
  const x = xAt(f), dx = (xAt(f + 1) - xAt(f - 1)) / 2;
  const gust = Math.max(0, f - edge) < 40 && f >= edge ? Math.sin(((f - edge) / 40) * Math.PI * 3) * Math.exp(-(f - edge) / 16) : 0;
  const c: CarOnDeck = { x, z: Z0 - SPEED * f, yaw: Math.atan2(-dx, SPEED) + gust * 0.01, roll: gust * 0.03 };
  const carAt = (o: V3): V3 => carToWorld({ ...c, yaw: 0, roll: 0 }, o);
  const dy = deckY(c.z);

  let pose: Pose;
  if (f < holes) {
    // car-relative keys (the camera rides along, slides out and back)
    const keys: Key[] = [
      { at: 0, pos: [-2.4, 10.5, 25], look: [-0.6, 0, -40], fov: 48 },
      { at: outside, pos: [4.9, 5.6, 11.5], look: [-0.4, -2.6, -10], fov: 48, glide: 18 },
      { at: inside, pos: [0.4, 3.1, 7.2], look: [0.2, -0.2, -9.5], fov: 50, glide: 18 },
      { at: full, pos: [1.15, 1.9, 2.6], look: [0.9, -0.6, -6.5], fov: 52, glide: 16 },
    ];
    const cp = camAt(f, keys, 18, 0.01);
    // the rail shot's x is held off the rail, not the car
    const railK = kIn(f, outside, 18) * (1 - kIn(f, inside, 18));
    const px = lerp(x + cp.pos[0], 6.0 + cp.pos[0], railK), lx = lerp(x + cp.look[0], 6.0 + cp.look[0], railK);
    pose = { pos: [px, dy + cp.pos[1], c.z + cp.pos[2]], look: [lx, dy + cp.look[1], c.z + cp.look[2]], fov: cp.fov };
  } else {
    // straight down past the front tyre, riding with the car; on "water" the camera stops over one hole and sinks to it
    const ride = (ff: number): Pose => {
      const cz = Z0 - SPEED * ff;
      return { pos: [3.55, deckY(cz) + 1.6, cz - 0.48], look: [0.3, 0, cz - 25], fov: 56 };
    };
    // the hole under the camera when it stops: its centre on the grid, the view's axis through it
    const stopZ = Z0 - SPEED * (water + 16) - 1.4;
    const H = GZ0 + MK.cell[1] * Math.round((stopZ - GZ0) / MK.cell[1]);
    const tilt = 0.16, hgt = 1.3;
    const fin: Pose = { pos: [HOLE_X, deckY(H) + hgt, H + hgt * tilt], look: [HOLE_X - 0.35, 0, H - deckY(H) * tilt], fov: 40 };
    const k = kIn(f, water, 30);
    const r = ride(f);
    pose = { pos: mixV(r.pos, fin.pos, k), look: mixV(r.look, fin.look, kIn(f, water, 22)), fov: lerp(r.fov, fin.fov, kIn(f, water + 4, 28)) };
  }

  // the boat and the buoy far below, under where the camera stops
  const stopLookZ = Z0 - SPEED * (water + 16) - 1.4 - 9.8;
  // the boat's centre passes just above the middle of the hole on "down" (it sails -z at 1.2 m/s from "water")
  const boatZ0 = stopLookZ - 1.5 + 1.2 * ((dn + 5 - water) / p.fps);

  return (
    <Straits t={t} look={f < holes ? carAt([0, 0, -6]) : [pose.look[0], 0, pose.look[2]]} shadowAt={carAt([0, 1, 0])} shadowBox={f < holes ? 10 : 4}
      span={[-700, 330]} grate={GRATE} near={f < holes ? 0.3 : 0.05}>
      <Cam pose={pose} />
      <CarWithPair c={c} f={f}
        car={{ wheelSpin: (SPEED * f) / 0.335, steer: c.yaw! * 9, speed: 0.2, indicator: f >= ray && f < edge ? 1 : 0, blinkSide: f < outside ? "left" : "right", sway: Math.sin(f * 0.12) * 0.15 + gust * 0.4, winL: 0.3 }}
        ray={{ ...RAY_WHEEL, mouth: "halfSmile", lids: 0.3, turn: 0.1 * Math.sin(f * 0.03), blink: 9 }}
        dave={{ pray: 0, mouth: "clench", brow: 0.9, iris: 0.75, sweat: 0.8, pale: 0.6, lids: 0, blink: 4, handR: CARPT.doorHandleR, space: "world", poseR: "grip", gripR: 1 }} />
      <RailFlag z={Z0 - SPEED * edge - 9} side={1} t={t} wind={0.55 + 0.45 * Math.min(1, Math.abs(gust) * 2 + (f > edge ? 0.3 : 0))} />
      <Traffic lane={MK.lane.northInner} t={t} count={5} z0={-700} z1={330} seed={21} speed={15} />
      <Traffic lane={MK.lane.northOuter} t={t} count={5} z0={-700} z1={330} seed={22} speed={17} />
      <Traffic lane={MK.lane.southInner} t={t} count={2} z0={-700} z1={120} seed={23} speed={9} />
      <Freighter x={420} z={-260} t={t} yaw={0.6} />
      <Gulls at={[16, dy + 6, Z0 - 40]} t={t} count={4} radius={14} size={1.3} seed={5} />
      <SmallBoat x={HOLE_X - 2.2} z={boatZ0} t={t - secs(p.beat.from, water, p.fps)} yaw={0.05} speed={1.2} scale={1} />
      {down && <MooringBuoy at={[HOLE_X + 2.5, stopLookZ - 3]} t={t} f={f} hit={dn} text={`${down} FT`} r={1.65} />}
    </Straits>
  );
};
export default Lanes;
