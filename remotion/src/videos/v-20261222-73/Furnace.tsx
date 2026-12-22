// Furnace: "भट्ठी में तपकर ज़्यादातर तेल भाप बन जाता है।"
// Cut to the fired heater beside the column, its front cut away: on "भट्ठी" the floor burners roar up under the tube
// rows; "तपकर": close, the crude in the tubes glows from dark to orange-hot; "भाप": the hot crude bursts into vapour
// and rushes out along the transfer line, glowing puffs racing to the column; "बन": the camera swings round to look
// down the line into the column, where the vapour bursts in and the column's lower part glows.
import React from "react";
import { Punch } from "../../three/daylight/howrah";
import type { SceneProps } from "../../scenes/kit";
import { Tag, CamNow, camPath, COL, CrudeColumn, FiredHeater, FlowLine, HeatCore, k01, motion, Plume, World } from "./props";

const Furnace: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bh = m.at("भट्ठी", 9);
  const tap = m.at("तपकर", 22);
  const bhap = m.at("भाप", 56);
  const ban = m.at("बन", 62);
  const pose = camPath(f, [
    { at: 0, pos: [-15.2, 7.8, 16], look: [-23.5, 5.2, 0], fov: 40 },
    { at: tap - 4, pos: [-20.6, 5.6, 8.4], look: [-24, 4.6, 0], fov: 38, glide: 26 },
    { at: bhap - 8, pos: [1.0, 11.5, 15.5], look: [-3.4, 9.4, 0], fov: 48, glide: 20 },
  ], 22, 0.04, 91);
  const fire = 0.2 + 0.8 * k01(f, bh, 8);
  const vap = k01(f, bhap - 6, 22);
  return (
    <World f={f} look={pose.look} shadowBox={30}>
      <CamNow pose={pose} />
      <Punch f={f} hit={bh} at={[-24, 5, 0]} amt={0.015}><FiredHeater t={f} cut={0.6} fire={fire} glow={k01(f, tap, 22)} /></Punch>
      <CrudeColumn t={f + 950} cut={0.55 * k01(f, bhap - 8, 16)} heat={0.9 * k01(f, ban - 4, 16)} inside={false} flows={{ feed: 0.012 }} />
      <HeatCore k={k01(f, ban - 2, 14)} upTo={0.3} />
      <FlowLine run="feed" fluid="feed" t={f} k={1} />
      <FlowLine run="feed" fluid="vapour" t={f * 1.6} k={vap} scale={1.22} id="feed-vap" glass={false} />
      {[[-18.5, 2.4, 0.3], [-13, 2.5, 0.3], [-9.4, 4.5, 0.3], [-9.4, 8.2, 0.3]].map((a, i) => (
        <Plume key={i} at={a as [number, number, number]} t={f + i * 9} k={k01(f, bhap - 4 + i * 5, 8)} col="#ffb25a" col2="#ffe6c2" n={8} rise={2.2} spread={0.6} size={1.6} rate={0.05} seed={i} opacity={0.9} />
      ))}
      <Plume at={[-2.4, COL.feedY, 0.6]} t={f} k={k01(f, ban - 2, 10)} col="#ffa040" col2="#ffe2bc" n={14} rise={5} spread={1.4} size={2.4} rate={0.04} opacity={0.9} />
      <Tag at={[-4.4, 12.9, 3.8]} w={1.9} ry={0.4} text="भाप" bg="#e0571c" f={f} hit={bhap} />
    </World>
  );
};
export default Furnace;
