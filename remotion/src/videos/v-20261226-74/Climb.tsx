// Climb: "इंजन चलता रहता है, और इसकी नाक कीचड़ पर चढ़ती ही जाती है,"
// The same run-in, opening on the hook's last view (low on the mud behind the tide gauge, the bow coming at us beyond
// it). "इंजन": the funnel coughs out black smoke and the screw churns a wide brown boil at the stern. "चलता": the hull
// shudders and shoves on (the lens shakes with it). "नाक": the long lens closes on the bow as the bulbous forefoot
// comes up out of the water. "कीचड़": mud piles up in front of the bow like a ploughed wave, clods flying. "चढ़ती":
// the lens widens and the camera rises: the whole ship slides on up the slope, the waterline falling away below the
// bow, the gauge with its dark '?' half standing in front.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import type { V3 } from "../../three/daylight/stage";
import { AlangBeach, beachY } from "../../three/daylight/alangbeach";
import { AS } from "../../three/daylight/alangship";
import {
  AlangWorld, BK, BOW_VIEW, camPath, FunnelSmoke, heroPoint, shipCam, heroPose, HeroShip, MudPlough, MudBoil, PropWash, RUN, RUN_LEVEL,
  RUN_TIDE, SHIP_AT, TideGauge, type HeroPose,
} from "./beachset";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const kick = (f: number, at: number, len: number) => (f < at || f > at + len ? 0 : Math.sin(((f - at) / len) * Math.PI));

/** the speed the hook ends on (metres a frame) */
const V0 = 1.6;

const Climb: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const engine = m.at("इंजन", 2);
  const chalta = Math.max(m.at("चलता", 14), engine + 6);
  const naak = Math.max(m.at("नाक", 42), chalta + 10);
  const keechad = Math.max(m.at("कीचड़", 60), naak + 8);
  const chadh = Math.max(m.at("चढ़ती", 80), keechad + 8);

  // it slides on up the slope from where the hook left it, slowing as the mud takes it; a shove forward on "चलता"
  const u = clamp01(f / Math.max(1, end));
  const run = RUN.hookEnd - ((V0 * end) / 1.7) * (1 - Math.pow(1 - u, 1.7)) - 6 * smooth(chalta, chalta + 20, f);
  const base = heroPose(run, RUN_LEVEL, 0, f);
  const shudder = kick(f, chalta, 18) * Math.sin((f - chalta) * 2.1);
  // "नाक" ... "चढ़ती": the bow rides up the drowned slope: the stem lifts out of the water (the red antifouling and the
  // bulb showing more and more under it) while the stern stays down
  const climbUp = smooth(naak - 4, end, f);
  const pose: HeroPose = { ...base, stem: [base.stem[0] + 0.12 * shudder, base.stem[1] + 0.18 * shudder + 2.6 * climbUp, base.stem[2]], pitch: base.pitch + 0.0012 * shudder + 0.022 * climbUp };
  const rel = (l: V3) => heroPoint(l, pose);
  const level = RUN_LEVEL;
  const nose = rel(SHIP_AT.nose);
  const stern = rel([AS.stern - 5, 0, 0]);

  // the lens: the hook's last view, toward the ship and its smoke, then long on the bow, then wide and up
  const c = (l: V3) => shipCam(l, pose);
  // three framings, one size change each, on the words: the hook's last view; "इंजन": back and out to the whole ship
  // side-on (the smoke at the funnel, the churn at the stern and the bow riding up in one frame: cause and effect);
  // "नाक": in to the bow as the bulb comes out of the water and ploughs the mud, holding while it climbs on
  const cam0 = camPath(f, [
    BK(0, c(BOW_VIEW.pos), rel(BOW_VIEW.look), BOW_VIEW.fov),
    BK(engine, c([-128, 30, -56]), rel([22, 12, 0]), 32, 30),
    BK(naak, c([150, 17, -52]), rel([84, 3, 0]), 38, 32),
    BK(chadh, c([142, 19, -55]), rel([78, 4, 0]), 40, Math.max(20, end - chadh)),
  ], 20, 0, end);
  // the lens shakes with the hull on "चलता" (a long lens shows it most)
  const sh = 0.04 * shudder;
  const cam = { ...cam0, look: [cam0.look[0] + sh, cam0.look[1] + sh * 0.7, cam0.look[2]] as V3 };

  const smoke = 0.35 + 0.65 * smooth(engine - 2, engine + 6, f) * (1 - 0.3 * smooth(keechad, end, f));
  const churn = 0.8 + 0.4 * kick(f, engine, 30);
  const plough = 0.6 + 0.7 * smooth(keechad - 4, keechad + 8, f);
  const groundAhead = beachY(nose[0], nose[2] - 5);
  return (
    <AlangWorld f={f} pose={cam} shadowBox={cam.pos[1] > 1.2 ? 40 : 22}>
      <AlangBeach t={f + 140} tide={RUN_TIDE} cutting={0.6} pull={0} />
      <HeroShip pose={pose} prop={f * 0.6 + 80} rust={0.55} />
      <TideGauge t={f} lit={0.5} query={1} hit={chadh} />
      {/* "इंजन": the screw's brown boil at the stern and the funnel's black smoke */}
      <PropWash at={[stern[0], level, stern[2]]} t={f + 140} k={churn} />
      <FunnelSmoke at={rel(SHIP_AT.funnelTop)} t={f + 40} k={smoke} wind={[0.3, 0.4]} />
      {/* "कीचड़": the mud the bow ploughs up ahead of it (at the water where it is still under) */}
      <MudPlough at={[nose[0], Math.max(groundAhead, level + 0.25), nose[2] - 5]} t={f + 140} k={plough} w={9 + 5 * smooth(keechad, keechad + 12, f)} />
      <MudBoil at={[nose[0], level, nose[2] - 7]} t={f + 60} k={0.75 + 0.25 * climbUp} r={18 + 6 * climbUp} />
      <PropWash at={[nose[0], level, nose[2] - 2]} t={f + 151} k={0.7 + 0.6 * climbUp} back={[0, 1]} seed="cb" />
    </AlangWorld>
  );
};
export default Climb;
