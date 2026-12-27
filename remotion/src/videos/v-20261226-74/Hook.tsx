// Hook: "जहाज़ डूब नहीं रहा, इसे जान-बूझकर अलंग की रेत पर दौड़ाया है।"
// Frame 0 is the cut beat's moment (story.json first_ten.frame0): low on the bare mud at low tide beside the beached
// hero's starboard bow, gas torches flaring orange on its plating, sparks spraying onto the mud; past the bow the flat
// runs out empty to a sea far away, and in that gap the tide gauge post stands with its upper half a dark board and a
// yellow '?' painted on it. To the end of "जहाज़": cut (a flash) to the hook's own shot at the run-in tide: the whole
// ship racing at the camera across the gulf, its bow wave high. "डूब": the camera skims along its starboard side
// toward the bow, the hull upright, the funnel clean, the screw churning brown water. "अलंग": high behind it, the
// beach ahead with its row of half-cut ships. "रेत": cut to the gauge on the mud, a long lens on the bow as it reaches
// the shallows, brown mud boiling up round it. "दौड़ाया": the lens widens: the bow rides up onto the bottom, the whole
// ship heaving up, mud thrown ahead of it, the gauge (lower lamps lit, '?' on the dark upper half) in front.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import type { V3 } from "../../three/daylight/stage";
import { AlangBeach, beachY, CutSparks, tideLevel, Worker } from "../../three/daylight/alangbeach";
import { AS, stemX } from "../../three/daylight/alangship";
import {
  aimBetween, AlangWorld, BK, BOW_VIEW, shipCam, BowSpray, camPath, FunnelSmoke, GAUGE, GAUGE_CAM, heroPoint, heroPose, HeroShip, hullPoint,
  MudPlough, MudBoil, KoliBoat, Buoy, PropWash, RUN, RUN_LEVEL, RUN_TIDE, SHIP_AT, TideGauge, type HeroPose,
} from "./beachset";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/** the cutters at the hero's starboard bow in the flash: ship x, torch height above the keel */
const CUTS: { x: number; y: number; shirt: string; helmet: string }[] = [
  { x: 77.5, y: 2.7, shirt: "#3f5f8a", helmet: "#f1c21b" },
  { x: 73.0, y: 2.3, shirt: "#8a3b2a", helmet: "#ece9e0" },
  { x: 81.0, y: 3.0, shirt: "#4a6b4a", helmet: "#e8691f" },
];

/** a torch cut climbing the plating: a burnt slit with its white-hot top (ship x, from y0 up to y1) */
const Kerf: React.FC<{ pose: HeroPose; x: number; y0: number; y1: number }> = ({ pose, x, y0, y1 }) => {
  const n = 8;
  const pts = Array.from({ length: n + 1 }, (_, i) => hullPoint(x, y0 + ((y1 - y0) * i) / n, -1, pose, 0.03));
  return (
    <group>
      {pts.slice(1).map((b, i) => {
        const a = pts[i]!;
        const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const hot = i >= n - 2;
        return (
          <mesh key={i} position={mid}>
            <boxGeometry args={[0.07, len + 0.02, 0.07]} />
            <meshStandardMaterial color={hot ? "#ffd59a" : "#1a1410"} emissive={hot ? "#ff8a2a" : "#000000"} emissiveIntensity={hot ? 4 : 0} roughness={0.6} />
          </mesh>
        );
      })}
    </group>
  );
};

/** the run (metres seaward of the final spot) through the hook's own shot */
function runAt(f: number, cut: number, ret: number, end: number) {
  if (f <= ret) return RUN.hook0 + (430 - RUN.hook0) * clamp01((f - cut) / Math.max(1, ret - cut));
  return 430 + (RUN.hookEnd - 430) * clamp01((f - ret) / Math.max(1, end - ret));
}

/** the hook's last view (and the climb's first): low behind the gauge, framing the gauge and the bow */
export function gaugeView(pose: HeroPose, w = 0.55, fov = 30) {
  const bow = heroPoint([stemX(AS.wl), AS.wl, 0], pose);
  return { pos: GAUGE_CAM, look: aimBetween(GAUGE_CAM, [GAUGE[0], GAUGE[1] + 7.5, GAUGE[2]], bow, w), fov };
}

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const jahaz = m.at("जहाज़", 2);
  const cut = Math.max(jahaz + 14, 20);
  const doob = Math.max(m.at("डूब", 18), cut + 4);
  const alang = Math.max(m.at("अलंग", 62), doob + 14);
  const ret = Math.max(m.at("रेत", 78), alang + 10);
  const daud = Math.max(m.at("दौड़ाया", 96), ret + 8);

  if (f < cut) {
    // frame 0: the beached ship being cut on bare mud at low tide, the sea far off, the gauge's '?' in the gap
    const pose = heroPose(0, tideLevel(0.06));
    const cam = camPath(f, [
      BK(0, [-14.6, 5.7, -139], [-14.8, 8.6, -86], 46),
      BK(1, [-13.3, 5.9, -132.5], [-14.6, 8.8, -86], 43, Math.max(8, cut - 1)),
    ], 18, 0, cut);
    return (
      <AlangWorld f={f} pose={cam} shadowBox={9} focus={null}>
        <AlangBeach t={f + 420} tide={0.06} cutting={1} pull={0} />
        <HeroShip pose={pose} rust={0.7} />
        <TideGauge t={f + 300} lit={0.5} query={1} hit={2} />
        {CUTS.map((c, i) => {
          const rise = c.y + 0.035 * f + 0.25 * Math.sin(f * 0.3 + i);
          const tip = hullPoint(c.x, rise, -1, pose, 0.02);
          const out = hullPoint(c.x, rise, -1, pose, 1);
          const nx = out[0] - tip[0], nz = out[2] - tip[2], nl = Math.hypot(nx, nz) || 1;
          const nrm: V3 = [nx / nl, 0, nz / nl];
          const fx = tip[0] + nrm[0] * 0.95, fz = tip[2] + nrm[2] * 0.95 + (i - 1) * 0.15;
          const ground = beachY(fx, fz);
          return (
            <group key={i}>
              <Worker feet={[fx, ground, fz]} pose="cut" tip={tip} shirt={c.shirt} helmet={c.helmet} t={f} phase={i} />
              <CutSparks tip={tip} normal={nrm} ground={beachY(tip[0], tip[2])} t={f * 1.2 + i * 9} on={1} seed={`hk${i}`} n={60} />
              <Kerf pose={pose} x={c.x} y0={c.y - 1.1} y1={rise} />
            </group>
          );
        })}
        {/* the hoses and cylinders behind the gang */}
        <Worker feet={[-19, beachY(-19, -112), -112]} yaw={0.4} pose="stand" shirt="#6b6f72" helmet="#2f6fc0" t={f} />
      </AlangWorld>
    );
  }

  // the hook's own shot: the run-in at RUN_TIDE
  const run = runAt(f, cut, ret, end);
  const base = heroPose(run, RUN_LEVEL, 0, f);
  // the moment the forefoot takes the ground: the whole ship heaves up and its bow lifts, then settles on the mud
  const touchF = ret + (daud - ret) * 0.4;
  // (a bump that settles back to the climb's own pose by the end, so the climb matches on)
  const heave = f < touchF ? 0 : Math.sin(clamp01((f - touchF) / Math.max(12, end - touchF - 4)) * Math.PI) * (1 - 0.3 * clamp01((f - touchF) / 30));
  const pose: HeroPose = { ...base, stem: [base.stem[0], base.stem[1] + 0.9 * heave, base.stem[2]], pitch: base.pitch + (0.55 * Math.PI / 180) * heave };
  const rel = (l: V3) => heroPoint(l, pose);
  const level = RUN_LEVEL;
  // the bow wave and wake only while the light waterline is in the water
  const wlGap = level - (pose.stem[1] + AS.wl);
  const wake = smooth(-1.6, -0.2, wlGap);
  const bowW = rel([stemX(AS.wl) - 1, AS.wl, 0]);
  const nose = rel(SHIP_AT.nose);
  const stern = rel([AS.stern - 5, 0, 0]);

  // one move per idea, cuts only on words (owner: calm camera): the whole ship racing in at a three-quarter front view
  // ("जहाज़" to "अलंग"), a cut high behind it with the beach of half-cut ships ahead ("अलंग"), a cut low off the bow as
  // it reaches the shallows and rides up ("रेत", "दौड़ाया", ending on the climb's first view)
  let cam;
  if (f < ret) {
    // a camera standing on the water ahead of the run: the bow and its bow wave bear down and grow on us (the ship
    // closes about 90 m), the hull and its cranes stacking up behind it
    const pRet = heroPose(runAt(ret, cut, ret, end), RUN_LEVEL);
    const relR = (l: V3) => heroPoint(l, pRet);
    cam = camPath(f, [
      // a long lens from the shallows off the hero plot (the beach behind the camera): the ship compressed and huge,
      // bearing down on us with its bow wave and smoke
      BK(cut, [-6, RUN_LEVEL + 5, 40], relR([40, 17, 0]), 9),
      BK(cut + 1, [-6, RUN_LEVEL + 4.6, 42], relR([48, 15, 0]), 10.5, Math.max(10, ret - cut - 1)),
    ], 22, 0, end);
  } else {
    cam = camPath(f, [
      BK(ret, shipCam([178, 12, -88], pose), rel([60, 8, 0]), 46),
      BK(ret + 1, shipCam(BOW_VIEW.pos, pose), rel(BOW_VIEW.look), BOW_VIEW.fov, Math.max(12, end - ret - 2)),
    ], 22, 0, end);
  }
  const flash = f < cut + 4 ? 1 - (f - cut) / 4 : f >= ret && f < ret + 4 ? 1 - (f - ret) / 4 : 0;
  const grounded = 1 - base.afloat;
  const plough = grounded * smooth(touchF - 4, touchF + 8, f);
  const boil = smooth(ret - 6, ret + 6, f);
  return (
    <AlangWorld f={f} pose={cam} exposure={1.32 * (1 + 0.6 * flash)} shadowBox={cam.pos[1] > 3 ? 40 : 18}>
      <AlangBeach t={f} tide={RUN_TIDE} cutting={0.6} pull={0} />
      <HeroShip pose={pose} wake={wake} prop={f * 0.55} rust={0.55} />
      <TideGauge t={f} lit={0.5} query={1} hit={daud} />
      <BowSpray at={[bowW[0], level, bowW[2]]} t={f} k={wake * (0.9 + 0.3 * Math.sin(f * 0.21))} w={7} />
      <PropWash at={[stern[0], level, stern[2]]} t={f} k={0.9} />
      {/* "रेत": brown water boiling up round the bow in the shallows; then the mud it ploughs */}
      <PropWash at={[nose[0], level, nose[2] - 4]} t={f + 13} k={boil * 0.8} back={[0, 1]} seed="hb" />
      <MudPlough at={[nose[0], Math.max(beachY(nose[0], nose[2] - 4), level - 0.7), nose[2] - 4]} t={f} k={plough} w={8} />
      <FunnelSmoke at={rel(SHIP_AT.funnelTop)} t={f} k={0.12} />
      {/* "रेत": the bow ploughing into the drowned flat: thick brown boil and mud heaving up ahead of the stem */}
      <MudBoil at={[nose[0] - 4, level, nose[2] - 4]} t={f} k={boil} r={24} />
      {/* the brown wash it throws out along its starboard side toward the camera */}
      <MudBoil at={(() => { const q = rel([128, 0, -30]); return [q[0], level, q[2]] as V3; })()} t={f + 40} k={0.8 * boil} r={22} seed="mb2" lumps={false} />
      {/* the anchorage off the beach: Koli boats and buoys rocking in the foreground, the ship bearing down past them */}
      <KoliBoat at={[-14, level, 150]} yaw={0.45} t={f} seed="k1" />
      <KoliBoat at={[7, level, 212]} yaw={-0.7} t={f} seed="k2" hull="#2f8a6a" />
      <Buoy at={[-2.5, level, 104]} t={f} seed="b1" />
      <Buoy at={[8, level, 132]} t={f} seed="b2" />
      {/* in the long lens's foreground (the same boat and buoy end Share, for the loop) */}
      <KoliBoat at={[-3, level, 170]} yaw={0.25} t={f} seed="k3" hull="#c25a2a" />
      <Buoy at={[0, level, 135]} t={f} seed="b3" />
    </AlangWorld>
  );
};
export default Hook;
