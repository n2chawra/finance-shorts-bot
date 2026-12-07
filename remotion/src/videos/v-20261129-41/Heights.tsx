// Heights: "It was meant to pass {fact3} above the planet. It came in at about {fact6}."
// Close beside the orbiter falling toward the limb, a height tape on its left: the PLANNED marker lands with the
// planned height ("pass"), the limb rises under it ("planet"), the tape scrolls down fast as it sinks ("came"),
// the REAL marker stamps on amber at the lower height ("about").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Focus, Orbiter } from "../../three/index";
import { AMBER, ANTON, CREAM, MarsScene, MONO, onReal, PathTube, REAL, Shot3D } from "./World";

type Params = { fig?: { planned?: string; actual?: string } };
const num = (s?: string) => parseFloat((s ?? "").replace(/[^0-9.]/g, "")) || 0;
const GY0 = 520, GY1 = 1280;   // the gauge's top (a little above the planned height) and the surface

const Heights: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const hi = num(fig.planned), lo = num(fig.actual);
  const meant = m.at("meant", 4), pass = m.at("pass", 14), planet = m.at("up", 40), came = m.at("came", 55), about = m.at("about", 70);
  const u = 0.52 + m.lerp([0, m.end], [0, 0.12]);
  const pos = onReal(u);
  const value = hi + (lo - hi) * m.lerp([came, about + 4], [0, 1]);
  const yOf = (v: number) => GY1 - (GY1 - GY0) * (v / Math.max(1, hi * 1.08));
  const keys = direct({}, [
    { at: 0, move: "push", look: [pos[0] - 0.5, pos[1] + 0.3, pos[2]], dir: [0.3, 0.1, 1], from: 6.2, to: 5.4, dur: Math.max(10, planet), fov: 40 },
    { at: planet, move: "pullback", look: [pos[0] - 0.4, pos[1] - 0.5, pos[2]], dir: [0.3, 0.05, 1], from: 5.6, to: 7.5, dur: Math.max(10, came - planet) },
    { at: came, move: "push", look: [pos[0] - 0.5, pos[1] + 0.2, pos[2]], dir: [0.3, 0.12, 1], from: 7, to: 5.6, dur: 20 },
  ]);
  const plannedK = m.pop(pass, 12, 180), realK = m.pop(about, 10, 220);
  return (
    <Shot3D f={f}
      overlay={
        <>
          <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <g opacity={m.lerp([meant, meant + 8], [0, 1])} transform={`translate(${m.lerp([meant, meant + 10], [-220, 0])} 0)`}>
              {/* the height gauge: the surface at the bottom, the planned height near the top, both marked */}
              <rect x={70} y={GY0 - 20} width={130} height={GY1 - GY0 + 40} rx={14} fill="rgba(8,8,10,0.8)" stroke={CREAM} strokeWidth={4} />
              <rect x={70} y={GY1} width={130} height={20} fill="#a04a24" />
              {Array.from({ length: 13 }, (_, i) => <line key={i} x1={160} x2={200} y1={GY0 + ((GY1 - GY0) * i) / 12} y2={GY0 + ((GY1 - GY0) * i) / 12} stroke={CREAM} strokeWidth={i % 3 === 0 ? 5 : 2} opacity={0.7} />)}
              <rect x={78} y={yOf(value)} width={70} height={GY1 - yOf(value)} fill={AMBER} opacity={0.35} />
              <g transform={`translate(0 ${yOf(hi)})`} opacity={plannedK > 0 ? 1 : 0.4}><path d="M 200,0 L 236,-18 L 236,18 Z" fill={CREAM} /><line x1={70} x2={200} y1={0} y2={0} stroke={CREAM} strokeWidth={5} strokeDasharray="12 8" /></g>
              {realK > 0 ? <g transform={`translate(0 ${yOf(lo)})`}><path d="M 200,0 L 236,-18 L 236,18 Z" fill={AMBER} /><line x1={70} x2={200} y1={0} y2={0} stroke={AMBER} strokeWidth={7} /></g> : null}
              <circle cx={135} cy={yOf(value)} r={16} fill={AMBER} />
            </g>
          </svg>
          <div style={{ position: "absolute", left: 50, top: GY1 + 28, fontFamily: MONO, fontWeight: 700, fontSize: 44, color: CREAM, opacity: m.lerp([meant, meant + 8], [0, 1]) }}>SURFACE</div>
          {plannedK > 0 ? (
            <div style={{ position: "absolute", left: 260, top: yOf(hi) - 70, opacity: Math.min(1, plannedK * 1.5) }}>
              <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 46, letterSpacing: 4, color: CREAM, background: "rgba(8,8,10,0.76)", padding: "6px 18px", display: "inline-block" }}>PLANNED</div>
              <div style={{ fontFamily: ANTON, fontSize: 130, color: CREAM, lineHeight: 1.05, textShadow: "0 6px 24px rgba(0,0,0,0.8)" }}>{fig.planned}</div>
            </div>
          ) : null}
          {realK > 0 ? (
            <div style={{ position: "absolute", left: 260, top: yOf(lo) - 140, opacity: Math.min(1, realK * 1.5), transform: `scale(${1.4 - 0.4 * Math.min(1, realK)})`, transformOrigin: "0 50%" }}>
              <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 46, letterSpacing: 4, color: AMBER, background: "rgba(8,8,10,0.76)", padding: "6px 18px", display: "inline-block" }}>REAL</div>
              <div style={{ fontFamily: ANTON, fontSize: 150, color: AMBER, lineHeight: 1.05, textShadow: "0 6px 24px rgba(0,0,0,0.8)" }}>{fig.actual}</div>
            </div>
          ) : null}
        </>
      }>
      <Camera3D keys={keys} seed="mco-heights" drift={0.012} />
      <Focus at={pos} range={1.6} />
      <MarsScene t={f + 90} haze={0.6} />
      <PathTube pts={REAL} k={u} color="#ffb23e" r={0.03} />
      <group position={pos} rotation={[0.25, -0.6, -0.2 - m.lerp([came, m.end], [0, 0.15])]}>
        <Orbiter engine={0.2} wingTurn={0.25} />
      </group>
    </Shot3D>
  );
};
export default Heights;
