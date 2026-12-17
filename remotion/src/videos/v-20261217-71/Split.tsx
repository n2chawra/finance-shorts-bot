// Split: "भारी दूध दीवार की ओर, हल्की मलाई बीच में, पूरी निकल आती है।"
// The whole see-through bowl spinning, its stack of discs inside. "भारी": bluish skim beads fly outward between the discs;
// "दीवार": the camera eases in as they ride the bowl's wall; "हल्की"/"मलाई": yellow cream beads drift inward and gather into
// a glowing column at the middle; "बीच": the camera pulls back and up to the two pipes leaving the bowl, skim to the tank
// behind on the right and cream to the tank behind on the left; "पूरी": both tanks fill, the cream tank's glass gold.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { kick, Rod, SEP, Separator, SmallTank, mat } from "../../three/daylight/dairy";
import { camAt, HallWorld, k01 } from "./props";

const TX = 1.45, TZ = -1.15;

const Split: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const heavy = m.at("भारी", 9);
  const wall = m.at("दीवार", 24);
  const light = m.at("हल्की", 41);
  const mid = m.at("बीच", 58);
  const all = m.at("पूरी", 77);
  const pose = camAt(f, [
    { at: 0, pos: [0.35, 1.95, 2.9], look: [0, SEP.bowlY, 0], fov: 38 },
    { at: wall, pos: [0.3, 1.85, 2.5], look: [0, SEP.bowlY, 0], fov: 38 },
    { at: mid, pos: [0.2, 2.7, 7.4], look: [0, 1.45, -0.5], fov: 46 },
  ], 26);
  const split = 0.5 * k01(f, heavy, 20) + 0.5 * k01(f, light, 20);
  const steel = mat("st", "#d4d8dc", 0.22, 0.92);
  const cp = mat("cp", "#e8d8a8", 0.25, 0.7);
  return (
    <HallWorld f={f} pose={pose} focus={f < mid ? [0, SEP.bowlY, 0] : [0, 1.4, -0.4]}>
      <Separator f={f} spin={f * 1.05} see={1} split={split} feed={1} hit={wall} />
      <Rod a={[1.3, SEP.bowlY + 0.3, 0]} b={[TX, SEP.bowlY + 0.3, TZ]} r={0.045} m={steel} />
      <Rod a={[-1.3, SEP.bowlY + 0.36, 0]} b={[-TX, SEP.bowlY + 0.36, TZ]} r={0.035} m={cp} />
      <SmallTank at={[TX, 0, TZ]} word="स्किम" level={0.2 + 0.55 * k01(f, mid, 40)} color="#a9c6ea" r={0.5} h={1.3} hit={kick(f, all, 16)} />
      <SmallTank at={[-TX, 0, TZ]} word="मलाई" level={0.1 + 0.65 * k01(f, mid, 40)} color="#f2c94c" r={0.5} h={1.3} hit={kick(f, all, 16)} />
    </HallWorld>
  );
};
export default Split;
