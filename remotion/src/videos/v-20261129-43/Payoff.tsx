// Payoff: "{fact2} people died. After it, ferries got a light on the bridge for the doors. The sleeping crewman or the
// missing light: which mattered more?"
// The capsized ferry on its side at night, seen from above: rescuers with head lamps stand along the hull; on the
// spoken number the toll is painted large on the hull's flat side between them, PEOPLE DIED under it, and holds; cut
// to a door-status panel of a ferry built after it ("After"): its camera screen shows the doors swinging shut and the
// BOW DOORS lamp goes from red OPEN to green CLOSED ("light"); then the two choices drawn either side of a red
// question mark: a bunk with a sleeper, a lamp struck through ("sleeping").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, FigLabel3D, Focus, glow, Rescuers, useDLook } from "../../three/index";
import { ANTON, CREAM, Ferry, GREEN, MONO, RED, Sea, Shot3D } from "./World";
import { capsized } from "./Roll";

type Params = { fig?: { toll?: string } };

// the hull's flat side, facing up once the ferry lies on it (see capsized(): roll −1.45, sunk 0.42)
const FLANK_Y = 0.36;

/** The door-status panel fitted after the disaster: two big lamps (OPEN red, CLOSED green) and a camera screen. */
const DoorPanel: React.FC<{ f: number; closed: number; at: number; hideTitle?: boolean }> = ({ f, closed, at, hideTitle = false }) => {
  const { paint } = useDLook();
  const door = 0.42 * (1 - closed);
  return (
    <group>
      <mesh position={[0, 1.2, -0.2]} material={paint("body", "#4a5560")} castShadow receiveShadow><boxGeometry args={[1.6, 1.5, 0.2]} /></mesh>
      <mesh position={[0, 1.2, -0.09]} material={paint("dark", "#262b33")}><boxGeometry args={[1.45, 1.35, 0.02]} /></mesh>
      {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[-0.65 + (i % 4) * 0.43, i < 4 ? 1.85 : 0.55, -0.07]} material={paint("metal", "#9aa1a8")}><sphereGeometry args={[0.02, 6, 6]} /></mesh>)}
      {/* the camera screen: the bow doors from inside, swinging shut */}
      <mesh position={[0, 1.55, -0.075]} material={glow("#1d3a4f", 0.9)}><planeGeometry args={[0.9, 0.4]} /></mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (0.2 + door * 0.3), 1.55, -0.07]} rotation-z={s * door * 0.6} material={glow("#c8e6ff", 0.8)}><planeGeometry args={[0.16, 0.3]} /></mesh>
      ))}
      {/* the two lamps */}
      <mesh position={[-0.35, 0.95, -0.06]} rotation-x={Math.PI / 2} material={closed < 0.5 ? glow(RED, 0.95) : paint("dark", "#3a1a1a")}><cylinderGeometry args={[0.16, 0.16, 0.05, 28]} /></mesh>
      <mesh position={[0.35, 0.95, -0.06]} rotation-x={Math.PI / 2} material={closed >= 0.5 ? glow(GREEN, 1) : paint("dark", "#1a3a24")}><cylinderGeometry args={[0.16, 0.16, 0.05, 28]} /></mesh>
      {closed >= 0.5 ? <pointLight position={[0.35, 0.95, 0.3]} intensity={1.4} distance={1.6} color={GREEN} /> : <pointLight position={[-0.35, 0.95, 0.3]} intensity={1.2} distance={1.6} color={RED} />}
      {hideTitle ? null : <FigLabel3D fig="BOW DOORS" at={[0, 1.86, -0.05]} face="camera" px={54} start={at} count={0} color={CREAM} />}
      <FigLabel3D fig={closed >= 0.5 ? "CLOSED" : "OPEN"} at={[closed >= 0.5 ? 0.35 : -0.35, 1.2, -0.05]} face="camera" px={46} start={at} count={0} color={closed >= 0.5 ? GREEN : RED} />
      <mesh position={[0, 0.25, 0.4]} material={paint("ground", "#3a3f47")} receiveShadow><boxGeometry args={[4, 0.04, 2]} /></mesh>
      <mesh position={[0, 1.2, -0.35]} material={paint("concrete", "#8d949c")} receiveShadow><boxGeometry args={[4, 3, 0.05]} /></mesh>
      <pointLight position={[0, 2.2, 1.2]} intensity={0.9 + 0.02 * Math.sin(f)} distance={4} color="#ffe2b8" />
    </group>
  );
};

/** The two choices as pictures: a bunk with a sleeper and a lamp with no light, a red question mark between. */
const Choices: React.FC<{ k: number }> = ({ k }) => (
  <div style={{ position: "absolute", left: 40, right: 170, top: 300, display: "flex", alignItems: "center", justifyContent: "space-between", opacity: Math.min(1, k * 1.5) }}>
    <svg width={260} height={220} viewBox="0 0 260 220" style={{ background: "rgba(8,10,14,0.82)", borderRadius: 16 }}>
      <rect x={30} y={120} width={200} height={40} rx={8} fill="#7a5a3c" />
      <rect x={36} y={100} width={188} height={26} rx={8} fill="#e8e3d8" />
      <circle cx={62} cy={92} r={20} fill="#d8b49a" />
      <ellipse cx={150} cy={98} rx={78} ry={24} fill="#3d5a80" />
      <text x={170} y={60} fontFamily={MONO} fontWeight={700} fontSize={44} fill={CREAM}>z z</text>
    </svg>
    <span style={{ width: 120, height: 120, borderRadius: 60, background: RED, transform: `scale(${1.5 - 0.5 * Math.min(1, k)})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ANTON, fontSize: 96, color: CREAM }}>?</span>
    <svg width={260} height={220} viewBox="0 0 260 220" style={{ background: "rgba(8,10,14,0.82)", borderRadius: 16 }}>
      <rect x={60} y={40} width={140} height={120} rx={14} fill="#4a5560" />
      <circle cx={130} cy={100} r={38} fill="#1a1d22" stroke="#9aa1a8" strokeWidth={6} />
      <line x1={70} y1={170} x2={190} y2={30} stroke={RED} strokeWidth={14} strokeLinecap="round" />
    </svg>
  </div>
);

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const after = m.at("after", 72), light = m.at("light", 124), sleeping = m.at("sleeping", 207);
  if (f < after) {
    const c = capsized(1);
    const keys = direct({}, [
      { at: 0, move: "push", look: [0, FLANK_Y, 0], dir: [0.15, 1.15, 1], from: 8.5, to: 7.4, dur: Math.max(10, after), fov: 40 },
    ]);
    return (
      <Shot3D f={f} tag="reconstruction">
        <Camera3D keys={keys} seed="hfe-payoff" drift={0.008} />
        <Focus at={[0, FLANK_Y, 0]} range={4} />
        <Sea f={f + 200} />
        <group position={[0, c.y, 0]} rotation-x={c.roll}><Ferry f={f} bowLight={0} /></group>
        <Rescuers position={[0, FLANK_Y, 0]} height={0.6} spots={[[-1.6, 0, 0.05], [-1.15, 0, -0.15], [1.15, 0, 0.05], [1.6, 0, -0.15]]} enterAt={0} enterFrom={-0.6} />
        {/* the toll painted on the hull's flat side, between the rescuers, on the spoken number */}
        {f >= 8 ? (
          <>
            <FigLabel3D fig={fig.toll ?? ""} at={[0, FLANK_Y + 0.01, -0.22]} face="up" height={0.5} start={8} count={0} color={CREAM} />
            <FigLabel3D fig="PEOPLE DIED" at={[0, FLANK_Y + 0.01, 0.28]} face="up" height={0.2} start={12} count={0} color={CREAM} />
          </>
        ) : null}
        <pointLight position={[-3, 3, 4]} intensity={2.5} distance={12} color="#cfe0ff" />
        <pointLight position={[3, 2, 5]} intensity={1.2 + 0.6 * Math.sin(f * 0.8)} distance={10} color="#ff5a4a" />
      </Shot3D>
    );
  }
  const keys = direct({}, [
    { at: 0, move: "hold", pos: [0.2, 1.3, 2.6], look: [0, 1.2, -0.1], fov: 44 },
    { at: after, move: "cut", pos: [0.2, 1.3, 2.6], look: [0, 1.2, -0.1], fov: 44 },
    { at: after + 1, move: "push", look: [0, 1.2, -0.1], dir: [0.08, 0.04, 1], from: 2.7, to: 2.2, dur: Math.max(10, sleeping - after) },
    { at: sleeping, move: "pullback", look: [0, 1.25, -0.1], dir: [0.05, 0.05, 1], from: 2.4, to: 3.1, dur: Math.max(10, m.end - sleeping) },
  ]);
  return (
    <Shot3D f={f} tag="general principle" overlay={f >= sleeping ? <Choices k={m.pop(sleeping + 4, 10, 190)} /> : null}>
      <Camera3D keys={keys} seed="hfe-after" drift={0.008} />
      <Focus at={[0, 1.2, -0.1]} range={1.5} />
      <DoorPanel f={f} closed={m.lerp([light, light + 14], [0, 1])} at={after} hideTitle={f >= sleeping} />
    </Shot3D>
  );
};
export default Payoff;
