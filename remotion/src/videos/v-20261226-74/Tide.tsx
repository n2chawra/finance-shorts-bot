// Tide: "इसे दौड़ाते ही तब हैं, जब खाड़ी का पानी किनारे तक चढ़ा हो,"
// The Alang mud flat from high above at the month's highest tide, the hero ship waiting off its plot. Frame 0: wide
// over the brown flat, the gulf's edge part way up it. "दौड़ाते": the camera drops to a medium low over the hero plot
// looking up the beach, and the waterline races up the mud, filling the channels and swallowing the puddles.
// "खाड़ी": the gulf rolls in across the flat behind it. "पानी": the sea tops the kit's high-water line and foam
// wavelets rush up between the yard plots. "किनारे": the camera lifts back to a wide from the sea side: the water has
// reached the yard walls at the top of the beach. "चढ़ा": the sea climbs and slaps along the beached hulls.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AlangBeach } from "../../three/daylight/alangbeach";
import { AlangWorld, FunnelSmoke, PropWash, HeroShip, HIGH, KEEL_L, RUN, SHIP_AT, TideGauge, heroPoint, heroPose, RUN_LEVEL , TideBoat } from "./beachset";
import { BEACHED, HighWater, HullWash, TIDE_DRIFT, TIDE_END, TideMarks, camRun, drift, levelAt, SURGE, tideFor } from "./tideset";

const Tide: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  // the words in the order they are spoken (each lands after the one before)
  const daud = m.at("दौड़ाते", Math.round(end * 0.08));
  const khadi = Math.max(m.at("खाड़ी", Math.round(end * 0.36)), daud + 10);
  const pani = Math.max(m.at("पानी", Math.round(end * 0.5)), khadi + 8);
  const kinare = Math.max(m.at("किनारे", Math.round(end * 0.58)), pani + 6);
  const chadha = Math.max(m.at("चढ़ा", Math.round(end * 0.76)), kinare + 8);

  // the tide: creeping in, racing up the flat on "दौड़ाते", the gulf rolling in on "खाड़ी", over the high-water line on
  // "पानी", at the walls on "किनारे", climbing the hulls to the top on "चढ़ा"
  // (it opens a little under the run-in tide the ship came in on, and climbs on from there)
  const L0 = RUN_LEVEL - 0.7;
  const level = levelAt(f, [[0, L0], [daud, L0 + 0.25], [khadi, RUN_LEVEL + 0.45], [pani, HIGH], [kinare + 14, SURGE - 0.14], [Math.max(chadha + 22, kinare + 30), SURGE]]);
  const rising = 0.35 + 0.65 * Math.min(1, Math.max(0, (level - L0) / (SURGE - L0)));
  const rush = Math.min(1, Math.max(0, (f - pani + 2) / 10)) * (1 - Math.min(1, Math.max(0, (f - pani - 34) / 30)));

  // the hero ship waits off its plot, lifting a little as the water comes up under its stern; engines ticking over
  const pose = heroPose(RUN.day, level, 0, p.beat.from + f);
  const stern = heroPoint(SHIP_AT.stern, pose), funnel = heroPoint(SHIP_AT.funnelTop, pose);

  const cam = camRun(f, [
    { at: 0, pose: { pos: [-60 + 0.1 * f, 300 - 0.2 * f, 330 - 0.2 * f], look: [0, 0, -90], fov: 46 } },
    // "दौड़ाते": down low over the hero plot, up the beach toward the wall, the waterline racing away from us
    // "दौड़ाते": down to a medium high over the sea side of the hero plot, looking up the flat to the wall: the waterline
    // racing away from us up the mud, the waiting ship in the lower frame
    { at: daud, glide: 40, pose: { pos: [92, 70, 150], look: [26, 0, -120], fov: 44 } },
    { at: daud + 40, glide: Math.max(20, kinare - daud - 40), pose: { pos: [84, 64, 128], look: [24, 0, -130], fov: 44 } },
    // "किनारे": lifting back over the sea side, the whole shore to the walls
    { at: kinare, glide: 34, pose: (ff) => drift(TIDE_END, TIDE_DRIFT, ff, end) },
  ], end, 0, p.beat.from + f);

  return (
    <AlangWorld f={f} pose={cam}>
      <AlangBeach t={p.beat.from + f} tide={tideFor(level)} />
      <HighWater level={level} t={p.beat.from + f} rush={rush} />
      <TideMarks t={p.beat.from + f} level={level} />
      <HullWash t={p.beat.from + f} level={level} k={rising} hit={chadha}
        hulls={[...BEACHED, { x: 0, z0: pose.stem[2], z1: pose.stem[2] + KEEL_L, half: 16 }]} />
      <HeroShip pose={pose} prop={(p.beat.from + f) * 0.06} />
      <FunnelSmoke at={funnel} t={p.beat.from + f} k={0.3} />
      <TideGauge t={p.beat.from + f} lit={0.5} query={1} mark={level} />
      {/* the stern's churn as it holds station against the flood */}
      <PropWash at={[stern[0], level, stern[2] + 5]} t={p.beat.from + f} k={0.25} />
      {/* Koli boats left on the flat between the plots: tilted on the mud at low water, lifted upright and rocking
          as the tide comes over them */}
      <TideBoat x={46} z={-38} level={level} t={p.beat.from + f} yaw={1.45} seed="tb1" />
      <TideBoat x={54} z={8} level={level} t={p.beat.from + f} yaw={1.7} seed="tb2" hull="#2f8a6a" />
      <TideBoat x={-46} z={-14} level={level} t={p.beat.from + f} yaw={1.3} seed="tb3" hull="#b8442e" />
    </AlangWorld>
  );
};
export default Tide;
