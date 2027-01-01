// Wind: "And nobody has told Dave about the wind. In a severe storm, the middle can move {fact2} feet to the side.
// Slowly. It's built to."
// A bright breezy day: close on Dave's face in the passenger window of his teal car on the grating lane, eyes shut in
// prayer; "And": one eye peeks open, a little hope; "nobody": Ray's eyes flick to the mirror and back; "told": Ray
// glances across at him and says nothing. "wind": cut to the flag on the rail snapping in a gust as the car comes on,
// Dave's eye snapping shut. "severe": cut to another day: the storm, rain streaking, long lens from the north tower
// along the deck, the lanes almost empty, headlights; "middle": the yellow dashed outline of the deck's normal place
// glows on; "move": the centre span slides sideways off it, slowly; "side": in to the gap, the bow at its true size
// with the figure on it; "Slowly": the bow creeps a last little, the towers still; "built": back out as the span
// eases home into its outline.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, secs } from "./props";
import { camC, CamC, WorldC, ShiftSign, add, SEAT_D, SEAT_R } from "./setC";
import { Dave, Ray, bodyPoint, type FigureProps } from "../../three/daylight/folks";
import { TealCar, CARPT, TC } from "../../three/daylight/tealcar";
import { MK, deckY, RailFlag, Traffic, Freighter, Gulls, swayAt } from "../../three/daylight/mackinac";
import type { V3 } from "../../three/daylight/stage";

type Params = { fig?: { shift?: string } };
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (a: number, b: number, x: number) => { const t = cl((x - a) / Math.max(1e-6, b - a)); return t * t * (3 - 2 * t); };
const ease = (t: number) => { const c = cl(t); return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2; };

const LANE = MK.lane.southInner;
const FLAG_Z = 56;
/** the car's z: driving south (-z) at 10 m/s */
const carZ = (f: number) => 80 - (10 * f) / 30;

const Wind: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = secs(p.beat.from, f, p.fps);
  const fig = (p.beat.params as Params).fig?.shift ?? "";
  const and = m.at("and", 4), nobody = Math.max(m.at("nobody", 8), and + 3), told = Math.max(m.at("told", 26), nobody + 10);
  const wind = Math.max(m.at("wind", 47), told + 10), severe = Math.max(m.at("severe", 71), wind + 12);
  const storm = Math.max(m.at("storm", 82), severe + 4), middle = Math.max(m.at("middle", 97), storm + 6);
  const move = Math.max(m.at("move", 106), middle + 4), side = Math.max(m.at("side", 142), move + 14);
  const slowly = Math.max(m.at("slowly", 167), side + 8), built = Math.max(m.at("built", 195), slowly + 10);

  if (f < severe) {
    // ---- the bright breezy day: the car on the grating lane
    const zc = carZ(f);
    const car: V3 = [LANE, deckY(zc), zc];
    const bounce = 0.004 * Math.sin(f * 2.3) + 0.003 * Math.sin(f * 3.7 + 1);
    // Dave: praying, eyes shut; one peeks open on "And", a little hope; shut tight again on "wind"
    const peek = sm(and, and + 6, f) * (1 - sm(wind + 2, wind + 5, f));
    const dave: Omit<FigureProps, "who"> = {
      f, at: add(SEAT_D, [0, -0.11, 0]), yaw: Math.PI, sit: 1, pray: 1, pale: 0.5,
      lids: 1 - 0.55 * peek, brow: 0.35 + 0.35 * peek + 0.4 * sm(wind, wind + 4, f), look: [-0.25 * peek, 0.08 * peek],
      turn: -0.12 * peek, nod: 0.08 - 0.06 * peek, lean: -0.08, mouth: peek > 0.5 ? "halfSmile" : f > wind ? "clench" : "pray",
      talk: f < and ? 0.6 : 0, sweat: 0.6, iris: 0.8, blink: 0,
    };
    // Ray: hands on the wheel; eyes to the mirror and back on "nobody"; a glance across at Dave on "told"
    const mir = sm(nobody, nobody + 3, f) * (1 - sm(nobody + 11, nobody + 14, f));
    const gl = sm(told, told + 6, f) * (1 - sm(told + 18, told + 24, f));
    const ray: Omit<FigureProps, "who"> = {
      f, at: SEAT_R, yaw: Math.PI, sit: 1, space: "world",
      handL: CARPT.wheel.gripL, handR: CARPT.wheel.gripR, poseL: "grip", poseR: "grip",
      look: [-0.35 * mir - 0.42 * gl, 0.32 * mir], turn: -0.5 * gl, tilt: 0.05 * gl, lids: 0.34, brow: 0.1 - 0.15 * gl, mouth: "halfSmile", blink: 9,
    };
    const eye = bodyPoint({ who: "dave", ...dave }, "eyes");
    const eyeW = add(car, eye);
    let pose;
    if (f < wind) {
      // close: just outside the open passenger window, a little ahead, Ray beyond him
      pose = camC(f, [{ at: 0, pos: add(eyeW, [1.15, 0.0, -0.9]), look: add(eyeW, [-0.15, -0.04, 0.02]), fov: 30 }], 0.03, 60, 0.004);
    } else {
      // medium on the flag on the rail, the car coming on behind it
      pose = camC(f - wind, [{ at: 0, pos: [5.8, deckY(FLAG_Z - 14) + 2.1, FLAG_Z - 14], look: [5.85, deckY(FLAG_Z + 6) + 1.6, FLAG_Z + 6], fov: 44 }], 0.02, 40, 0.006);
    }
    const gust = f < wind ? 0.55 + 0.1 * Math.sin(f * 0.3) : 0.6 + 0.4 * sm(wind, wind + 4, f);
    return (
      <WorldC t={t} mood="day" look={car} shadowAt={f < wind ? car : [6, deckY(FLAG_Z), FLAG_Z + 4]} shadowBox={f < wind ? 4 : 9} near={0.1}
        bridge={{ span: [-700, 700], grate: { z: zc - 2, len: 40 } }}>
        <CamC pose={pose} near={0.1} />
        <group position={car}>
          <TealCar wheelSpin={(carZ(0) - zc) / TC.tyreR} speed={0.32} bounce={bounce} winR={1} winL={0.2} sway={0.2 * Math.sin(f * 0.21)} frame={p.beat.from + f} />
          <Dave {...dave} />
          <Ray {...ray} />
        </group>
        <RailFlag z={FLAG_Z} side={1} t={t} wind={gust} toward={-0.3} />
        <RailFlag z={FLAG_Z - 96} side={1} t={t + 0.7} wind={gust * 0.9} toward={-0.3} />
        <Traffic lane={MK.lane.northOuter} t={t} count={4} z0={-579} z1={579} seed={4} />
        <Traffic lane={MK.lane.southOuter} t={t} count={2} z0={-579} z1={-100} seed={5} />
        <Freighter x={-260} z={-300} t={t} yaw={2.4} />
        <Gulls at={[30, 80, 20]} t={t} count={4} radius={26} size={1.5} />
      </WorldC>
    );
  }

  // ---- another day: the storm, long lens from the north tower along the deck
  const S = (parseFloat(fig) || 0) * 0.3048;   // the figure is in feet; the deck moves in metres, true scale
  const out = sm(move, side, f) * 0.92 + 0.08 * sm(slowly, built, f);
  const sway = S * out * (1 - 0.55 * ease((f - built) / 34));
  const ghost = sm(middle, middle + 10, f);
  const WIDE = { pos: [0, 158, 560] as V3, look: [3, 52, -200] as V3, fov: 24 };
  const MED = { pos: [16, 116, 262] as V3, look: [9, 60, 0] as V3, fov: 17 };
  const pose = camC(f, [
    { at: severe, pos: [-3, 162, 556], look: [2, 48, -260], fov: 26, glide: 0 },
    { at: storm, pos: WIDE.pos, look: WIDE.look, fov: WIDE.fov, glide: 14 },
    { at: side - 4, pos: MED.pos, look: MED.look, fov: MED.fov, glide: 24 },
    { at: built, pos: [1, 160, 560], look: [3, 54, -160], fov: 24, glide: 18 },
  ], 0.01, 200, 0.15);
  const y0 = deckY(0) + 0.6;
  const showSign = sm(side - 2, side + 6, f);
  return (
    <WorldC t={t} mood="storm" look={[0, 60, 0]} storm={1} near={1} fog={{ near: 500, far: 5200 }} shadowAt={[0, 60, 0]} shadowBox={600} exposure={1.2}
      bridge={{ span: "main", sway, ghost, ghostWidth: 0.5 }}>
      <CamC pose={pose} near={1} far={30000} />
      <Traffic lane={MK.lane.northOuter} t={t} count={2} speed={9} z0={-560} z1={560} seed={7} sway={sway} lights={1} colors={["#8c2f2a", "#c9c9c4"]} />
      <Traffic lane={MK.lane.southOuter} t={t} count={2} speed={9} z0={-560} z1={560} seed={8} sway={sway} lights={1} colors={["#33415a", "#e8e6e0"]} />
      <ShiftSign from={[8.6, y0, 0]} to={[8.6 + Math.max(0.3, swayAt(0, sway)), y0, 0]} text={`${fig} ft`} eye={pose.pos} k={showSign} h={6.5} hit={side} f={f} />
      <Freighter x={-420} z={-150} t={t} yaw={2.2} speed={3} />
    </WorldC>
  );
};
export default Wind;
