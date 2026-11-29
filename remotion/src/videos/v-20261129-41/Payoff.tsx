// Payoff: "A {fact2} spacecraft, lost to pounds and newtons. Lockheed or NASA: who should have caught it?"
// In the haze at the edge of Mars, the orbiter glowing amber-red as it skims in, its price on screen
// ("spacecraft"); silence, then it slides into the glow behind the limb and SIGNAL LOST types on ("lost"); cut to
// the investigation board's report page, the root-cause sentence highlighted ("pounds"); LOCKHEED and NASA tags
// pin to either side ("Lockheed"); a red question mark lands between them ("caught").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Focus, Orbiter } from "../../three/index";
import { ANTON, CREAM, Flat, MarsScene, MONO, onReal, PathTube, REAL, RED, Readout, Shot3D, Tag } from "./World";

type Params = { fig?: { cost?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const sc = m.at("spacecraft", 8), lost = m.at("lost", 26), pounds = m.at("pounds", 40), lockheed = m.at("lockheed", 70), caught = m.at("caught", 95);
  if (f < pounds) {
    const u = 0.86 + m.lerp([0, pounds], [0, 0.06]) + m.lerp([lost, pounds], [0, 0.08]);
    const pos = onReal(u);
    const keys = direct({}, [
      { at: 0, move: "push", look: [pos[0], pos[1] + 0.1, pos[2]], dir: [0.5, 0.2, 1], from: 6.5, to: 5.6, dur: Math.max(10, lost), fov: 40 },
      { at: lost, move: "pullback", look: onReal(0.95), dir: [0.3, 0.25, 1], from: 7, to: 11, dur: Math.max(8, pounds - lost) },
    ]);
    return (
      <Shot3D f={f}
        overlay={
          <>
            <Readout value={fig.cost ?? ""} caption="THE SPACECRAFT" top={330} k={m.lerp([sc, sc + 8], [0, 1]) * (1 - m.lerp([lost, lost + 8], [0, 1]))} color={CREAM} />
            <Tag t={f} at={lost + 6} text="SIGNAL LOST" x={540} y={520} align="center" color={RED} size={60} />
          </>
        }>
        <Camera3D keys={keys} seed="mco-payoff" drift={0.012} />
        <Focus at={pos} range={2} />
        <MarsScene t={f + 340} haze={0.95} />
        <PathTube pts={REAL} k={u} color="#ff3b30" r={0.04} />
        <group position={pos} rotation={[0.3, -0.5, -0.5]} scale={1 - 0.5 * m.lerp([lost, pounds], [0, 1])}>
          <Orbiter heat={0.55 + m.lerp([0, lost], [0, 0.3])} engine={0} wingTurn={0.3} />
        </group>
        {f >= lost ? <pointLight position={[pos[0], pos[1] + 0.3, pos[2] + 0.5]} intensity={3 * (1 - m.lerp([lost, lost + 14], [0, 1]))} distance={4} color="#ff7a3a" /> : null}
      </Shot3D>
    );
  }
  const tagK = m.pop(lockheed, 11, 190), qk = m.pop(caught, 9, 200);
  return (
    <Flat t={f} tag="as reported">
      {/* the investigation board's report page, its root-cause sentence highlighted (drawn; the report's own words, cut only at the ellipsis) */}
      <div style={{ position: "absolute", left: 50, top: 300, width: 860, transform: `rotate(-1.5deg) scale(${1 + 0.05 * m.lerp([pounds, m.end], [0, 1])})`, transformOrigin: "400px 400px",
        background: "#efe6d2", boxShadow: "0 18px 50px rgba(0,0,0,0.55)", padding: "50px 50px 50px", fontFamily: "Georgia, serif", color: "#2b2418" }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 46, letterSpacing: 3 }}>NASA · MISHAP BOARD</div>
        <div style={{ fontFamily: MONO, fontSize: 34, letterSpacing: 2, marginTop: 6, opacity: 0.75 }}>Mars Climate Orbiter, Phase I</div>
        <div style={{ height: 4, background: "#2b2418", margin: "18px 0 24px", opacity: 0.7 }} />
        <div style={{ fontSize: 54, lineHeight: 1.3 }}>
          …the root cause for the loss of the MCO spacecraft was{" "}
          <span style={{ position: "relative", fontWeight: 700 }}>
            <span style={{ position: "absolute", left: -6, top: 4, bottom: 0, width: `calc(${m.lerp([pounds + 6, pounds + 22], [0, 100])}% + 12px)`, background: "#ffd84a", opacity: 0.85, zIndex: 0 }} />
            <span style={{ position: "relative" }}>the failure to use metric units</span>
          </span>{" "}
          in the coding of a ground software file, “Small Forces,” used in trajectory models.
        </div>
      </div>
      {tagK > 0 ? (
        <>
          <div style={{ position: "absolute", left: 60, top: 1180, opacity: Math.min(1, tagK * 1.5), transform: `translateX(${(1 - Math.min(1, tagK)) * -120}px)` }}>
            <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 54, letterSpacing: 4, color: CREAM, background: "rgba(20,16,10,0.88)", padding: "10px 24px", borderLeft: `8px solid ${RED}` }}>LOCKHEED</span>
          </div>
          <div style={{ position: "absolute", right: 170, top: 1180, opacity: Math.min(1, tagK * 1.5), transform: `translateX(${(1 - Math.min(1, tagK)) * 120}px)` }}>
            <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 54, letterSpacing: 4, color: CREAM, background: "rgba(20,16,10,0.88)", padding: "10px 24px", borderRight: `8px solid ${RED}` }}>NASA</span>
          </div>
        </>
      ) : null}
      {qk > 0 ? (
        <div style={{ position: "absolute", left: 395, top: 1090, width: 170, height: 170, borderRadius: 85, background: RED, opacity: Math.min(1, qk * 1.5),
          transform: `scale(${1.6 - 0.6 * Math.min(1, qk)})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ANTON, fontSize: 130, color: CREAM }}>?</div>
      ) : null}
    </Flat>
  );
};
export default Payoff;
