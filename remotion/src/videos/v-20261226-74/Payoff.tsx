// Payoff: "जो ज्वार इसे अंदर लाया, वही मुफ़्त क्रेन है, जिसने इसे ज़मीन पर रख दिया।"
// Evening over the Alang shore, low warm light from the gulf. Frame 0, medium, high over the empty plot at the end of
// the row: "ज्वार": the evening tide rolls back in across the brown flat, its foam line racing up the mud. "अंदर": a
// new ship rides in on it toward the free plot, a bow wave peeling off, the camera drifting with it. "क्रेन": the
// camera rises high and swings along the coast: ship after ship beached in a row, the hero ship with its bow cut off and
// its stem lying up the beach, torches glinting. "ज़मीन": back over the new ship, the water falls away fast, sliding
// down its hull, and its keel is left standing dry on the mud beside the others.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import type { V3 } from "../../three/daylight/stage";
import { AB, AlangBeach, BeachedShip, beachBase, beachY, tideLevel, type ShipSpec } from "../../three/daylight/alangbeach";
import { ALANG_EVENING, AlangWorld, BK, BowSpray, camPath, heroPose, HeroShip, RUN, TideGauge, TideBoat } from "./beachset";
import { BowChunk, CUT_FROM, easeIO, Settle, smooth } from "./cutset";

/** the new ship, its final spot the free plot between the last detailed yard and the far ones */
const NEW: ShipSpec = { x: 326, bowZ: -124, yaw: 0.012, L: 160, B: 24, D: 13.5, cut: 0, paint: "#5e2a24", deck: "#7a4a35", hatch: "#3c5a8a", band: "#e0e0d8", seed: "pnew", cranes: true, sup: true };
/** how far seaward the new ship starts */
const RUN_IN = 150;
/** points on the mud along the new ship's sides, where the settling keel squeezes mud out */
const SIDES: V3[] = [-1, 1].flatMap((s) => [-110, -80, -50, -20, 10].map((z): V3 => { const x = NEW.x + s * (NEW.B / 2 + 1.5); return [x, beachY(x, z), z]; }));

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const at = (w: string, frac: number) => m.at(w, Math.round(frac * end));
  const jwar = at("ज्वार", 0.07);
  const andar = Math.max(at("अंदर", 0.2), jwar + 8);
  const crane = Math.max(at("क्रेन", 0.42), andar + 14);
  const zameen = Math.max(at("ज़मीन", 0.7), crane + 12);

  // the tide, seen in a few seconds: in from the low flat, standing high as the ship arrives, then falling away
  const rise = smooth(jwar - 14, andar + 16, f);
  const fall = smooth(zameen - 6, Math.max(zameen + 20, end + 2), f);
  const tide = 0.2 + 0.8 * rise - 0.82 * fall;
  const level = tideLevel(tide);

  // the new ship rides in on the high water and stops at its plot; its keel follows the mud up the slope
  const u = easeIO((f - jwar + 6) / Math.max(30, crane + 6 - jwar));
  const dz = RUN_IN * (1 - u);
  const moving = 1 - smooth(crane - 4, crane + 8, f);
  const bob = 0.25 * Math.sin(f * 0.08) * moving;
  // the "crane": afloat on the high water it rides 2 m higher; as the tide falls it is lowered, level, onto the mud
  const afloatLift = 2.2 * rise * (1 - fall);
  const dy = -AB.slope * dz + bob + afloatLift;
  const bowAt: V3 = [NEW.x, Math.max(level, beachBase(NEW.bowZ + dz)), NEW.bowZ + dz];

  // the hero ship as the cut left it: bow off, its stem lying far up the beach
  const ship = heroPose(RUN.beached, level);

  // one held shot over the new ship (owner: a calm camera that holds while the line explains): the tide lifts it in and
  // sets it down, the row of beached ships along the shore behind it
  const pose = camPath(f, [
    // high astern of the new ship, between the plots: it rides in up the flood away from us, then the water drains
    BK(0, [338, 66, 36 + 0.45 * dz + 170], [326, 2, -124 + 0.45 * dz - 40], 42),
    // "ज़मीन": down to a medium off its port quarter, low: the water sliding away down the hull and the keel set down
    // on the mud, mud squeezing out along it
    BK(zameen - 16, [372, 16, 70], [330, 5, -40], 40, Math.max(30, end - zameen + 10)),
  ], 24, 0.01, end);

  return (
    <AlangWorld f={f} pose={pose} sun={ALANG_EVENING} exposure={1.22} haze={0.0021} hazeColor="#d8c2a3">
      <AlangBeach t={f + 1500} tide={tide} cutting={0.6} />
      <HeroShip pose={ship} rust={0.6} cutFrom={CUT_FROM} cutGlow={0} />
      <BowChunk pose={ship} s={{ slide: 1.4, tip: Math.PI / 2, drag: 30, side: 4.2 }} />
      <TideGauge t={f} lit={0.5} query={0.3} />
      {/* "ज़मीन": as the water leaves it, the keel takes the mud: the ship settles and mud squeezes out along its sides */}
      <Settle t={f} hit={zameen + 4} sink={0.45} along={SIDES}>
        <group position={[0, dy, dz]}>
          <BeachedShip sp={NEW} />
        </group>
      </Settle>
      <BowSpray at={bowAt} t={f} k={0.8 * moving * smooth(jwar - 6, jwar + 6, f)} w={5} dir={[0, -1]} seed="pnew" />
      {/* boats beside the free plot: lifted upright by the evening tide, laid back on the mud as it falls */}
      <TideBoat x={300} z={-30} level={level} t={f + 1500} yaw={1.5} seed="tp1" />
      <TideBoat x={352} z={-6} level={level} t={f + 1500} yaw={1.62} seed="tp2" hull="#2f8a6a" />
      <TideBoat x={298} z={40} level={level} t={f + 1500} yaw={1.4} seed="tp3" hull="#b8442e" />
    </AlangWorld>
  );
};
export default Payoff;
