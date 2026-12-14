// Rocket: "तभी सीट के नीचे रॉकेट जलता है, और उसे ऊपर ले जाता है।"
// Under the seat: "रॉकेट": close on the rocket pack's two nozzles; "जलता": they light with flame and smoke; "ऊपर": the
// seat climbs fast and the camera pulls back as the jet and the runway drop away below.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Plume } from "../../three/daylight/rocket";
import { EjectSeat, Fighter, Glow, Puff } from "../../three/daylight/ejection";
import { Base, camFlow, JET_AT, SEAT0, k01 } from "./props";
import type { V3 } from "../../three/daylight/stage";

const Rocket: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const rk = m.at("रॉकेट", 34);
  const burn = m.at("जलता", 42);
  const up = m.at("ऊपर", 70);
  const end = Math.max(up + 30, p.beat.frames ?? 115);
  // the rocket pack pushes the seat up, accelerating, to about the height where the chute beat picks it up
  const climbAt = (t: number) => (t > 0 ? 17 * Math.pow(Math.min(1.15, t / Math.max(30, end - burn)), 1.7) : 0);
  const climb = climbAt(f - burn);
  const y = SEAT0[1] + 2.6 + climb;
  const seat: V3 = [JET_AT[0] + SEAT0[0], y, JET_AT[2]];
  // the camera starts beside the hovering seat, low enough to see the pack under it (the whole seat and pilot in
  // frame), leans in to the nozzles on "रॉकेट", then on "ऊपर" pulls back and cranes up with the seat so the jet and the
  // runway drop away below
  const pose = camFlow(f, [
    { at: 0, pos: [seat[0] + 3.4, seat[1] - 0.6, seat[2] + 4.6], look: [seat[0], seat[1] + 0.1, seat[2]], fov: 42 },
    { at: rk, pos: [seat[0] + 2.8, seat[1] - 1.3, seat[2] + 3.6], look: [seat[0], seat[1] - 0.3, seat[2]], fov: 40 },
    { at: up, pos: [seat[0] + 8, seat[1] - 4.5, seat[2] + 14], look: [seat[0], seat[1] - 1.8, seat[2]], fov: 46 },
  ], 30, 0.1);
  const lit = k01(f, burn, 4);
  const flick = 0.85 + 0.15 * Math.sin(f * 2.1);
  return (
    <Base f={f} pose={pose}>
      <group position={JET_AT}><Fighter f={f} shatter={1} /></group>
      <group position={seat}>
        <Punch f={f} hit={burn} at={[0, -0.15, 0]} amt={0.1}><EjectSeat f={f} pull={1} rocket={lit} /></Punch>
        {/* the nozzles warm on "रॉकेट", then a long roaring flame under the pan once it lights */}
        {f > rk - 4 && f < burn + 2 && <Glow at={[-0.05, -0.24, 0]} s={0.5 + 0.3 * k01(f, rk - 4, 8)} color="#ff9a40" o={0.8} />}
        {[0.14, -0.14].map((z) => <group key={z} position={[-0.08, -0.25, z]} rotation-z={-0.1}><Plume f={f} k={lit} r={0.07} len={1.7} seed={`rp${z}`} /></group>)}
        {lit > 0.02 && <Glow at={[-0.12, -0.7, 0]} s={2.4 * lit * flick} color="#ffb050" o={0.9} />}
      </group>
      {[0, 4, 8, 12, 16, 20, 26, 32, 40, 48].map((d) => <Puff key={d} at={[seat[0] - 0.12, SEAT0[1] + 2.6 + climbAt(d) - 0.9, seat[2]]} k={f - burn - d} color="#e6e1d8" s={0.55 + d * 0.01} seed={`rk${d}`} />)}
    </Base>
  );
};
export default Rocket;
