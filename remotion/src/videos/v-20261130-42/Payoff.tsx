// Payoff: "{fact2} minutes later, the river took a second pier. After it, inspectors had to check what the water hides."
// The broken bridge from the bank, a rescue truck's lights on the shore: the clock board by the truck reads the minutes
// from the beat's first frame, before the figure is spoken; the flood pushes on the next pier ("river"); pier two leans and falls with another span,
// rescuers' lamps on the bank ("second"). Cut to an inspection boat beside a pier with a sonar screen ("After"); the
// sonar sweeps and draws the bed round the pier ("inspectors"); SCOUR CHECK ticks green ("hides").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, View } from "../../flat/kit";
import { MonoLabel } from "../../disaster/index";
import { Camera3D, direct, FigLabel3D, Focus, glow, mat, Rescuers } from "../../three/index";
import { AMBER, Banks, Bridge, CREAM, DECK, Flat, Flood, MUD, P2, RainFall, Shot3D } from "./World";

type Params = { fig?: { minutes?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const minutes = m.at("minutes", 2), second = m.at("second", 40), after = m.at("after", 70), inspectors = m.at("inspectors", 85), hides = m.at("hides", 115);
  if (f < after) {
    const lean = m.lerp([m.at("river", 50), second], [0, 1]), fall = m.lerp([second, second + 14], [0, 1]);
    const keys = direct({}, [
      { at: 0, move: "push", look: [-4.0, 1.4, 0], dir: [0.25, 0.22, 1], from: 15, to: 14, dur: Math.max(10, second), fov: 44 },
      { at: second, move: "push", look: [-4.0, 1.4, 0], dir: [0.2, 0.18, 1], from: 14.8, to: 14.2, dur: Math.max(10, after - second) },
    ]);
    const blink = Math.floor(f / 8) % 2;
    return (
      <Shot3D f={f}>
        <Camera3D keys={keys} seed="sch-pay" drift={0.012} />
        <Focus at={[P2, 1, 0]} range={9} />
        <Banks />
        <Flood f={f} />
        <Bridge
          piers={{ 3: { drop: 1, tilt: -0.35 }, 2: { hot: 0.6 + 0.4 * Math.max(lean, fall), drop: fall, tilt: 0.08 * lean + 0.3 * fall } }}
          spans={{ 2: { gone: true }, 3: { fold: 1, hinge: "right" }, 1: { fold: fall, hinge: "left", hot: fall > 0 ? 0.3 : 0 } }} />
        {/* the rescue truck on the west bank, its light bar and the clock board */}
        <group position={[-6.0, DECK + 0.06, -0.55]} scale={0.6}>
          <mesh position={[0, 0.28, 0]} material={mat("glossy", "#b8241c", { roughness: 0.35 })} castShadow><boxGeometry args={[1.4, 0.45, 0.6]} /></mesh>
          <mesh position={[0.55, 0.6, 0]} material={mat("glossy", "#b8241c", { roughness: 0.35 })}><boxGeometry args={[0.35, 0.25, 0.58]} /></mesh>
          <mesh position={[0.55, 0.76, -0.15]} material={glow(blink ? "#ff3b30" : "#5a1410")}><boxGeometry args={[0.12, 0.06, 0.12]} /></mesh>
          <mesh position={[0.55, 0.76, 0.15]} material={glow(blink ? "#3a1010" : "#ff9d2e")}><boxGeometry args={[0.12, 0.06, 0.12]} /></mesh>
          <pointLight position={[0.6, 1, 0.4]} intensity={blink ? 2 : 0.6} distance={6} color="#ff5a3a" />
        </group>
        <Rescuers spots={[[-5.2, DECK + 0.06, 0.2], [-5.0, DECK + 0.06, -0.3], [-5.5, DECK + 0.06, 0.0]]} height={0.42} enterAt={4} />
        {/* the clock board on the truck's roof */}
        <group position={[-5.4, DECK + 0.85, 0.9]} rotation-y={0.2}>
          <mesh material={mat("blackPlastic", "#14181c")}><boxGeometry args={[2.3, 0.9, 0.05]} /></mesh>
          <mesh position={[0, 0, -0.01]} material={mat("white", "#f2f2f2")}><boxGeometry args={[2.37, 0.97, 0.02]} /></mesh>
          {[-0.7, 0.7].map((x) => <mesh key={x} position={[x, -0.6, 0]} material={mat("brushed", "#8a9097")}><boxGeometry args={[0.05, 0.4, 0.05]} /></mesh>)}
        </group>
        <FigLabel3D fig={fig.minutes ?? ""} caption="MINUTES LATER" at={[-5.4, DECK + 0.85, 1.0]} start={0} count={8} px={110} height={0.55} plate={false} />
        <RainFall f={f} />
      </Shot3D>
    );
  }
  // the inspection boat beside a pier, its sonar screen drawing the bed
  const t = f - after;
  const sweep = m.lerp([after + 3, hides], [0, 1]);
  const tick = f >= hides ? m.pop(hides) : 0;
  return (
    <Flat t={f} tag="general principle">
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <View zoom={1.02 + 0.06 * m.lerp([after, m.end], [0, 1])} cx={540} cy={900}>
          {/* the bridge deck and girders over the pier, the far bank with trees */}
          <path d="M -200,700 Q 200,600 520,690 T 1280,660 L 1280,770 L -200,770 Z" fill="#3f4a35" />
          {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M ${-120 + i * 100},${700 - (i % 3) * 14} l 34,-110 l 34,110 Z`} fill="#22301f" />)}
          <rect x={-200} y={130} width={1480} height={60} fill="#8e8f8b" stroke="#1a1d20" strokeWidth={6} />
          <rect x={-200} y={190} width={1480} height={50} fill="#4f6a7d" stroke="#1a1d20" strokeWidth={5} />
          {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-180 + i * 100} y={100} width={10} height={30} fill="#4f6a7d" />)}
          {Array.from({ length: 30 }, (_, i) => <line key={`r${i}`} x1={(i * 97 + t * 9) % 1300 - 100} y1={(i * 211 + t * 30) % 900} x2={(i * 97 + t * 9) % 1300 - 112} y2={(i * 211 + t * 30) % 900 + 50} stroke="#dfe8f2" strokeWidth={3} opacity={0.35} />)}
          {/* river and pier */}
          <rect x={-200} y={760} width={1480} height={900} fill="#5b4630" opacity={0.8} />
          <rect x={-200} y={1380} width={1480} height={400} fill={MUD} />
          <rect x={700} y={240} width={180} height={1090} fill="#a7a59c" stroke="#1a1d20" strokeWidth={6} />
          <rect x={620} y={1330} width={340} height={60} fill="#c0bdb3" stroke="#1a1d20" strokeWidth={6} />
          {/* the sonar fan under the boat */}
          <path d={`M 330,790 L ${330 - 300 * sweep},1370 L ${330 + 420 * sweep},1370 Z`} fill="#3fd0ff" opacity={0.18} />
          {Array.from({ length: 22 }, (_, i) => {
            const x = 40 + i * 30;
            const on = sweep * 22 > i;
            const y = 1370 + (x > 560 ? -40 + (x - 560) * 0.4 : 0);
            return on ? <circle key={i} cx={x} cy={y} r={9} fill="#3fd0ff" /> : null;
          })}
          {/* the boat */}
          <g transform={`translate(330 ${760 + 6 * Math.sin(t * 0.12)})`}>
            <path d="M -220,0 L 220,0 L 180,70 L -190,70 Z" fill="#e7e2d4" stroke="#1a1d20" strokeWidth={6} />
            <rect x={-80} y={-110} width={150} height={110} fill="#d8d2c0" stroke="#1a1d20" strokeWidth={6} />
            <rect x={-60} y={-90} width={110} height={50} fill="#1d2a33" />
          </g>
          {/* the sonar screen on the boat's console, big */}
          <g transform="translate(60 280) scale(1.12)">
            <rect x={0} y={0} width={560} height={360} rx={24} fill="#0c1418" stroke={CREAM} strokeWidth={6} />
            <MonoLabel t={f} at={after} x={280} y={62} text="SONAR · PIER" size={44} color="#3fd0ff" anchor="middle" />
            <path d={`M 40,260 ${Array.from({ length: 12 }, (_, i) => `L ${40 + i * 44 * sweep},${260 + (i > 6 ? -30 : 0) + 10 * Math.sin(i)}`).join(" ")}`} fill="none" stroke="#3fd0ff" strokeWidth={6} />
            <rect x={60} y={292} width={44} height={44} rx={6} fill="none" stroke={tick > 0 ? "#3ddc84" : CREAM} strokeWidth={5} />
            {tick > 0 ? <path d="M 68,314 L 82,328 L 100,298" fill="none" stroke="#3ddc84" strokeWidth={7} strokeLinecap="round" /> : null}
            <text x={124} y={328} fontFamily="'Courier Prime', monospace" fontWeight={700} fontSize={44} fill={tick > 0 ? "#3ddc84" : CREAM}>SCOUR CHECK</text>
          </g>
          <MonoLabel t={f} at={after - 30} x={470} y={1190} text="BELOW THE WATER" size={44} color={AMBER} anchor="middle" box />
        </View>
      </svg>
    </Flat>
  );
};
export default Payoff;
