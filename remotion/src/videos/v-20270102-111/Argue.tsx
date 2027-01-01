// argue: "Everyone who's crossed this bridge has a lane. And they think the other one is insane."
// From the top of the ivory south tower, looking north down on the deck: a long line of cars pouring toward us.
// "Everyone": the stream runs on down the middle; "crossed": it splits, car after car, half swinging to the rail lane,
// half onto the grating; "lane": the long lens closes in on the split stream and each lane lights along under its cars,
// warm by the rail, cool on the grid. "think": cut down to the road in front of two of them side by side, a driver in
// each windscreen, turning to look at the other. "other": close on the rail-side driver, staring in horror at the
// grating car. "insane": back to the two: the grating driver stares back the same way; both shake their heads.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { deckY, Gulls, MK, TrafficCar, Traffic } from "../../three/daylight/mackinac";
import { motion, secs, Straits, lerp } from "./props";
import { Cam, camAt, kIn, LaneLight, STRANGERS, StrangerCar, StrangerDriver, type Key, type Pose } from "./setB";
import type { V3 } from "../../three/daylight/stage";

const N = 26, GAP = 9, V = 12 / 30, ZS = -410;
const COLS = ["#c9c9c4", "#20252d", "#8c2f2a", "#33415a", "#e8e6e0", "#5f6a70", "#2f5d46", "#b7782f"];
const PAIR = 8; // cars PAIR (rail) and PAIR + 1 (grating) drive side by side

/** the railing along the north edge of the walkway on the south tower's top strut, in the foreground of the tower-top shot */
const TowerRail: React.FC = () => {
  const y = 168.6, z = -MK.tower + 2.6;
  const xs = Array.from({ length: 12 }, (_, i) => 0.5 + i * 0.9);
  return (
    <group>
      {xs.map((x) => <mesh key={x} position={[x, y + 0.55, z]} castShadow><boxGeometry args={[0.06, 1.1, 0.06]} /><meshStandardMaterial color="#efe8d6" roughness={0.6} /></mesh>)}
      {[0.55, 1.08].map((h) => <mesh key={h} position={[5.45, y + h, z]} castShadow><boxGeometry args={[10, 0.06, 0.06]} /><meshStandardMaterial color="#efe8d6" roughness={0.6} /></mesh>)}
    </group>
  );
};

const Argue: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = secs(p.beat.from, f, p.fps);
  const everyone = m.at("everyone", 11), crossed = Math.max(m.at("crossed", 30), everyone + 8), lane = Math.max(m.at("lane", 62), crossed + 16);
  const think = Math.max(m.at("think", 89), lane + 12), other = Math.max(m.at("other", 99), think + 6), insane = Math.max(m.at("insane", 112), other + 6);

  // the stream: one line down the lane line until "crossed", then each car swings to its lane in turn
  const zOf = (i: number) => ZS + (i === PAIR + 1 ? PAIR : i) * GAP + (i > PAIR + 1 ? GAP : 0) - V * f;
  const xOf = (i: number) => {
    const to = i % 2 === 0 ? MK.lane.southOuter : MK.lane.southInner;
    return lerp(4.1, to, kIn(f, crossed + i * 1.4, 16));
  };
  const pairZ = zOf(PAIR);

  let pose: Pose;
  const ground = f >= think;
  if (!ground) {
    const top: V3 = [6.5, 172.6, -MK.tower - 0.5];
    const keys: Key[] = [
      { at: 0, pos: top, look: [4, 60, -250], fov: 21 },
      { at: everyone, pos: [top[0] - 0.3, top[1] + 0.2, top[2] + 0.6], look: [4, 59, -262], fov: 20, glide: 40 },
      { at: lane, pos: top, look: [4.1, deckY(pairZ), pairZ + 18], fov: 16, glide: 18 },
    ];
    pose = camAt(f, keys, 18, 0.02);
  } else {
    // in front of the pair, riding with them
    const y = deckY(pairZ);
    const keys: Key[] = [
      { at: think, pos: [3.72, y + 1.9, pairZ - 7], look: [3.72, y + 1.25, pairZ + 0.3], fov: 48, glide: 0 },
      { at: other, pos: [5.05, y + 1.42, pairZ - 1.9], look: [5.57, y + 1.28, pairZ + 0.3], fov: 38, glide: 7 },
      { at: insane, pos: [3.72, y + 1.9, pairZ - 7.4], look: [3.72, y + 1.25, pairZ + 0.3], fov: 48, glide: 9 },
    ];
    pose = camAt(f, keys, 10, 0.004);
  }

  // the drivers: eyes first, then heads, toward each other on "think"; horror on "other" / "insane"; heads shake
  const eyes = kIn(f, think, 4), heads = kIn(f, think + 3, 10);
  const railH = kIn(f, other, 6), grateH = kIn(f, insane, 6);
  const shakeR = f > insane + 6 ? Math.sin((f - insane - 6) * 0.55) * 0.22 * (1 - kIn(f, insane + 26, 10)) : 0;
  const shakeG = f > insane + 9 ? Math.sin((f - insane - 9) * 0.55) * 0.22 * (1 - kIn(f, insane + 29, 10)) : 0;

  return (
    <Straits t={t} look={ground ? [3.7, deckY(pairZ), pairZ] : [3.5, 60, -400]} shadowAt={ground ? [3.7, deckY(pairZ), pairZ] : [4, 60, -380]} shadowBox={ground ? 8 : 90}
      span={[-800, 60]} near={ground ? 0.1 : 1}>
      <Cam pose={pose} />
      {Array.from({ length: N }, (_, i) => {
        if (i === PAIR || i === PAIR + 1) return null;
        const z = zOf(i), x = xOf(i), x2 = lerp(4.1, i % 2 === 0 ? MK.lane.southOuter : MK.lane.southInner, kIn(f + 1, crossed + i * 1.4, 16));
        const yaw = Math.atan2(-(x2 - x), V);
        return <TrafficCar key={i} at={[x, deckY(z) + 0.02, z]} yaw={yaw} color={COLS[(i * 5) % COLS.length]} />;
      })}
      {([PAIR, PAIR + 1] as const).map((i) => {
        const z = zOf(i), x = xOf(i), rail = i === PAIR;
        return (
          <group key={i} position={[x, deckY(z), z]}>
            <StrangerCar color={rail ? "#e8e6e0" : "#8c2f2a"} wheelSpin={(V * f) / 0.33}>
              {rail ? (
                <StrangerDriver f={f} hit={[other]} who={STRANGERS.rail} turn={0.85 * heads + shakeR} look={[0.45 * eyes, 0]} brow={lerp(0.2, 1, railH)} open={0.7 * railH} lean={-0.05 * railH} />
              ) : (
                <StrangerDriver f={f} hit={[insane]} who={STRANGERS.grate} turn={-0.85 * heads + shakeG} look={[-0.45 * eyes, 0]} brow={lerp(0.1, 1, grateH)} open={0.7 * grateH} lean={-0.05 * grateH} />
              )}
            </StrangerCar>
          </group>
        );
      })}
      <LaneLight x={MK.lane.southOuter} z0={-560} z1={-140} k={kIn(f, lane, 24)} color="#ffb347" opacity={ground ? 0.16 : 0.42} />
      <LaneLight x={MK.lane.southInner} z0={-560} z1={-140} k={kIn(f, lane + 3, 24)} color="#6fd3ff" opacity={ground ? 0.16 : 0.42} />
      <Traffic lane={MK.lane.northInner} t={t} count={8} z0={-800} z1={60} seed={41} speed={15} />
      <Traffic lane={MK.lane.northOuter} t={t} count={8} z0={-800} z1={60} seed={42} speed={17} />
      {f < lane + 4 && <TowerRail />}
      <Gulls at={[30, MK.top - 20, -520]} t={t} count={5} radius={28} size={1.6} seed={9} />
    </Straits>
  );
};
export default Argue;
