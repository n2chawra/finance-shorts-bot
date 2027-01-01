// Twist: "But those holes he hates? They let the wind blow straight through. They keep the whole bridge steady."
// "But": the storm clears (the last rain thins away, the water calms) and we are under the deck edge, looking up into
// the open steel grating with the sky showing through it; "holes": the camera tips up into the light and the grid's
// holes catch it, a checkerboard of sky; "hates": a shake of grit falls from the grid; "wind": white streaks sweep in
// from the side and pour up through the holes, the camera easing back to take in the lane; "straight": they run right
// through the deck. "through": out to the span from the side, the wind streaming through the open lanes all along it;
// "keep": the deck settles level; "whole": the camera rises to take in the bridge tower to tower; "steady": in to the
// north tower and its cables, holding still in the light.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, secs } from "./props";
import { camC, CamC, WorldC, Grit } from "./setC";
import { MK, deckY, throughDeck, WindStreaks, Traffic, Freighter, Gulls, SmallBoat, BridgeShadows } from "../../three/daylight/mackinac";
import type { V3 } from "../../three/daylight/stage";

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (a: number, b: number, x: number) => { const t = cl((x - a) / Math.max(1e-6, b - a)); return t * t * (3 - 2 * t); };

const GZ = 6;

const Twist: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = secs(p.beat.from, f, p.fps);
  const but = m.at("but", 4), holes = Math.max(m.at("holes", 17), but + 6), hates = Math.max(m.at("hates", 29), holes + 6);
  const wind = Math.max(m.at("wind", 57), hates + 10), straight = Math.max(m.at("straight", 74), wind + 6);
  const through = Math.max(m.at("through", 83), straight + 4), keep = Math.max(m.at("keep", 102), through + 8);
  const whole = Math.max(m.at("whole", 110), keep + 4), steady = Math.max(m.at("steady", 125), whole + 8);
  const clear = 1 - sm(0, but + 16, f);            // the storm's last rain and chop going
  const gust = sm(wind, wind + 10, f);
  const flow = gust * (1 + 0.5 * sm(straight, straight + 6, f));

  if (f < through) {
    // under the deck: the grating overhead between the stringers, the sky through it
    const y = deckY(GZ);
    const pose = camC(f, [
      { at: 0, pos: [3.6, y - 3.2, GZ - 7.5], look: [1.6, y + 0.2, GZ + 2.5], fov: 44 },
      { at: holes, pos: [3.4, y - 2.9, GZ - 6.5], look: [2.0, y + 1.0, GZ + 0.5], fov: 42, glide: 14 },
      { at: wind, pos: [5.4, y - 4.6, GZ - 10], look: [1.4, y + 0.4, GZ + 3], fov: 52, glide: 18 },
    ], 0.02, 80, 0.004);
    return (
      <WorldC t={t} mood="day" look={[2, y, GZ]} storm={0.6 * clear} rain={clear} near={0.1} shadowAt={[2, y, GZ]} shadowBox={14}
        bridge={{ span: [GZ - 300, GZ + 300], grate: { z: GZ, len: 40 } }}>
        <CamC pose={pose} near={0.1} />
        <Grit at={[2.2, y - 0.15, GZ + 1]} f={f} hit={hates} count={90} spread={2.0} />
        {gust > 0.001 && [-6, -1, 4, 9, 14].map((z, i) => (
          <WindStreaks key={z} path={throughDeck(GZ + z)} t={t} k={flow} count={150} width={6} speed={24 + 12 * sm(straight, straight + 6, f)} len={9} thick={0.07} seed={11 + i} />
        ))}
        <SmallBoat x={24} z={GZ + 60} t={t} yaw={0.7} />
      </WorldC>
    );
  }

  // the span from the side: the wind through every lane, the deck holding steady
  const settle = 1.4 * (1 - sm(through, keep + 8, f)) * Math.sin(f * 0.15);
  const pose = camC(f, [
    { at: through, pos: [-105, 92, 105], look: [2, 58, -20], fov: 38, glide: 0 },
    { at: whole, pos: [-360, 215, 1120], look: [0, 72, -120], fov: 40, glide: 14 },
    { at: steady, pos: [-190, 150, 350], look: [0, 118, MK.tower], fov: 34, glide: 18 },
  ], 0.01, 80, 0.12);
  return (
    <WorldC t={t} mood="day" look={[0, 60, 0]} near={1} shadowAt={[0, 60, 0]} shadowBox={30}
      bridge={{ span: "main", sway: settle }}>
      <CamC pose={pose} near={1} far={30000} />
      <BridgeShadows at={[0, 60, 0]} box={1250} />
      {[-300, -160, -60, 20, 100, 220, 380].map((z, i) => (
        <WindStreaks key={z} path={throughDeck(z, settle)} t={t} k={Math.max(flow, 0.9) * (1 - sm(whole, whole + 10, f))} count={80} width={26} speed={30} len={18} thick={0.06} seed={21 + i} />
      ))}
      <Traffic lane={MK.lane.southOuter} t={t} count={4} z0={-MK.anchor} z1={MK.anchor} seed={1} sway={settle} />
      <Traffic lane={MK.lane.northOuter} t={t} count={4} z0={-MK.anchor} z1={MK.anchor} seed={2} sway={settle} />
      <Traffic lane={MK.lane.northInner} t={t} count={2} z0={-MK.anchor} z1={MK.anchor} seed={3} sway={settle} />
      <Freighter x={-190} z={-260} t={t} yaw={2.5} />
      <Gulls at={[-60, 95, 280] as V3} t={t} count={5} radius={30} size={1.8} />
    </WorldC>
  );
};
export default Twist;
