// Thrusters: "On the way, small thrusters fired again and again to keep it steady."
// Deep space, months earlier: the orbiter cruises through the stars with Mars a small disc ahead ("way"); push in on a
// thruster cluster ("small"); it fires a bright puff and the craft nudges ("fired"); more puffs as a FIRINGS tally
// clicks up ("again"); the craft settles, its dish toward Earth ("steady").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Focus, Orbiter, ORBITER_THRUSTERS, Planet, Starfield } from "../../three/index";
import { AMBER, CREAM, MONO, Shot3D, Tag } from "./World";

const Thrusters: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const small = m.at("small", 20), fired = m.at("fired", 30), again = m.at("again", 45), steady = again + 30;
  const puffs = [fired, again, again + 9, again + 18];
  const fire = ORBITER_THRUSTERS.map((_, i) => Math.max(0, 1 - Math.abs(f - (puffs[i] ?? 9999) - 3) / 5));
  const n = puffs.filter((x) => f >= x).length;
  const nudge = puffs.reduce((s, x, i) => s + (f >= x ? (i % 2 ? -0.03 : 0.04) * Math.min(1, (f - x) / 8) : 0), 0);
  const th = ORBITER_THRUSTERS[0]!.at;
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.8, 0, 0], dir: [0.3, 0.35, 1], from: 7, to: 6, dur: Math.max(10, small), fov: 40 },
    { at: small, move: "push", look: [th[0], th[1], th[2]], dir: [0.6, 0.1, 1], from: 4.6, to: 3.2, dur: 18 },
    { at: steady, move: "pullback", look: [0.6, 0.1, 0], dir: [0.4, 0.3, 1], from: 3, to: 5, dur: Math.max(10, m.end - steady) },
  ]);
  return (
    <Shot3D f={f}
      overlay={
        <>
          <Tag t={f} at={0} text="MONTHS BEFORE ARRIVAL" x={540} y={300} align="center" color={CREAM} size={46} w={900} />
          {n > 0 ? (
            <div style={{ position: "absolute", left: 0, right: 150, top: 1120, textAlign: "center" }}>
              <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 52, letterSpacing: 4, color: AMBER, background: "rgba(8,8,10,0.76)", padding: "8px 22px" }}>
                {"THRUSTER FIRINGS " + "▮".repeat(n)}
              </span>
            </div>
          ) : null}
        </>
      }>
      <Camera3D keys={keys} seed="mco-thr" drift={0.012} />
      <Focus at={f < small ? [0.8, 0, 0] : th} range={f < small ? 3 : 0.8} />
      <Starfield t={f} seed="mco-stars2" />
      <Planet at={[26, -3, -60]} radius={9} seed="mco-mars" />
      <group rotation={[0.15 + nudge, -0.5 + nudge * 2, 0.05]}>
        <Orbiter fire={fire} wingTurn={0.15 + nudge} />
      </group>
    </Shot3D>
  );
};
export default Thrusters;
