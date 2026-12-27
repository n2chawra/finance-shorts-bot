// Float: "तो जहाज़ उसी पानी पर तैरकर, रेत पर सबसे ऊपर तक पहुँचता है।"
// The flooded beach at the top of the tide, opening on the Tide beat's last framing. "जहाज़": the ship's engines
// come up (smoke, churn at the stern) and it moves in over the flooded flat. "पानी": the deep spring-tide water carries
// it, a bow wave and spray rolling off its stem, the hull riding clear above the mud. "तैरकर": the camera drops in
// beside its starboard bow and travels with it as it glides past the painted tide stakes of the lower plots, each
// rocking in its bow wave. "ऊपर": the camera lifts back to a wide from the starboard quarter: the ship slows, its
// bow shoves into the mud near the top of the beach with a brown boil, lifts a touch and settles, close under the
// yard wall.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AlangBeach, beachY } from "../../three/daylight/alangbeach";
import { MudBoil, AlangWorld, BowSpray, FunnelSmoke, HeroShip, KEEL_L, MudPlough, PropWash, RUN, SHIP_AT, TideGauge, heroPoint, heroPose , TideBoat } from "./beachset";
import { BEACHED, HighWater, HullWash, SURGE, TideMarks, camRun, tideFor } from "./tideset";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

const Float: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const g = p.beat.from + f;
  const end = p.beat.frames;
  const jahaz = m.at("जहाज़", Math.round(end * 0.04));
  const pani = Math.max(m.at("पानी", Math.round(end * 0.22)), jahaz + 6);
  const tair = Math.max(m.at("तैरकर", Math.round(end * 0.32)), pani + 4);
  const upar = Math.max(m.at("ऊपर", Math.round(end * 0.72)), tair + 14);

  // the run in: from where the Day beat held it to its plot, gathering way on "जहाज़", stopping just after "ऊपर"
  const start = Math.max(0, jahaz - 4), stop = upar + 8;
  const u = clamp01((f - start) / Math.max(1, stop - start));
  const run = RUN.day * (1 - u * u * (3 - 2 * u));
  const speed = 6 * u * (1 - u); // 0..1.5, the ease's slope
  const way = clamp01(speed / 1.2);
  // the shove at the end: the forefoot drives into the mud, the bow lifts a touch and settles
  const shove = smooth(stop - 14, stop - 2, f) * (1 - smooth(stop + 4, stop + 34, f));
  const level = SURGE;
  const pose = heroPose(run, level, 0.7 * shove, g);
  const stem = pose.stem;
  const stern = heroPoint(SHIP_AT.stern, pose), funnel = heroPoint(SHIP_AT.funnelTop, pose);
  const engines = 0.35 + 0.6 * smooth(jahaz - 2, jahaz + 10, f) * (1 - 0.6 * smooth(stop, stop + 30, f));

  // one move: from the Tide beat's framing, a slow glide (from "तैरकर" to the stop) down to the starboard quarter,
  // keeping the whole ship in frame as it floats in to the top of the beach
  // the camera moving with the ship over the flood (a medium from high off its starboard bow, the stakes and the beached
  // hulls sliding by below), then easing back to the Ebb beat's framing as it stops under the wall
  const track = (ff: number) => {
    const uu = clamp01((ff - start) / Math.max(1, stop - start));
    const z0 = heroPose(RUN.day, level).stem[2];
    const zs = heroPose(RUN.day * (1 - uu * uu * (3 - 2 * uu)), level).stem[2];
    // the camera follows the ship only half way, so it is seen to glide on up the flooded beach toward the wall
    const z = z0 + 0.45 * (zs - z0);
    return { pos: [-44, 78, z + 180] as [number, number, number], look: [0, 4, z + 10] as [number, number, number], fov: 42 };
  };
  const cam = camRun(f, [
    // a cut on the beat (a new scale): straight onto the ship, travelling with it
    { at: 0, pose: track },
  ], end, 0, g);

  return (
    <AlangWorld f={f} pose={cam}>
      <AlangBeach t={g} tide={tideFor(level)} />
      <HighWater level={level} t={g} rush={0.15} />
      <TideMarks t={g} level={level} bowZ={stem[2]} bowX={stem[0]} />
      <HullWash t={g} level={level} k={0.6} hit={pani} hulls={[...BEACHED, { x: 0, z0: stem[2] + 6, z1: stem[2] + KEEL_L, half: 16 }]} />
      <HeroShip pose={pose} prop={g * (0.06 + 0.3 * engines)} />
      <FunnelSmoke at={funnel} t={g} k={engines} />
      <PropWash at={[stern[0], level, stern[2] + 5]} t={g} k={0.25 + 0.75 * way * engines} />
      {/* "पानी": the bow wave off the stem at the water */}
      <BowSpray at={[stem[0], level, stem[2] - 1]} t={g} k={Math.max(way, 0.25 * smooth(pani - 2, pani + 6, f)) * (1 - smooth(stop, stop + 12, f))} w={7} />
      {/* "ऊपर": the brown boil and mud thrown up where the forefoot drives in */}
      <MudPlough at={[stem[0], Math.max(beachY(stem[0], stem[2] - 3), level - 0.6), stem[2] - 3]} t={g} k={0.8 * shove} w={9} />
      <TideGauge t={g} lit={0.5} query={1} mark={level} />
      {/* Koli boats left on the flat between the plots: tilted on the mud at low water, lifted upright and rocking
          as the tide comes over them */}
      <TideBoat x={46} z={-38} level={level} t={g} yaw={1.45} seed="tb1" />
      <TideBoat x={54} z={8} level={level} t={g} yaw={1.7} seed="tb2" hull="#2f8a6a" />
      <TideBoat x={-46} z={-14} level={level} t={g} yaw={1.3} seed="tb3" hull="#b8442e" />
      {/* "ऊपर": the bow drives into the mud at the top of the beach in a brown boil */}
      <MudBoil at={[stem[0] - 2, level, stem[2] - 4]} t={g} k={Math.max(shove, 0.35 * way)} r={20} />
    </AlangWorld>
  );
};
export default Float;
