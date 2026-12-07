/**
 * Kaise Chalta Hai's avatar (800×800) and banner (2560×1440; text inside YouTube's 1546×423 safe area).
 * Colours from the hand-pump sample: the painted pump blue, the valve yellow, the section red, water blue.
 * The avatar is a flat mark (reads at 48 px); the banner is generic (owner 2026-11-29): meshing gears and a cut-open
 * pipe in daylight 3D, the channel's idea of machines seen from inside, not any one video.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT } from "../design/fonts";
import * as THREE from "three";
import { CutTube } from "../three/daylight/models";
import { DayStage, ShotCamera } from "../three/daylight/stage";

const BLUE = "#1f4f66";
const BLUE_DEEP = "#0f2c3b";
const YELLOW = "#f0b429";
const RED = "#c94a32";
const WATER = "#3aa4e6";

/** a gear outline path: n teeth around radius r (tooth depth d) */
function gearPath(cx: number, cy: number, r: number, d: number, n: number): string {
  const pts: string[] = [];
  for (let i = 0; i < n * 4; i++) {
    const a = (i / (n * 4)) * Math.PI * 2;
    const rr = i % 4 === 1 || i % 4 === 2 ? r + d : r;
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
}

export const KchAvatar: React.FC = () => (
  <AbsoluteFill style={{ background: BLUE_DEEP }}>
    <svg width={800} height={800} viewBox="0 0 800 800">
      <defs>
        <radialGradient id="kchBg" cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#2c6f8e" />
          <stop offset="100%" stopColor={BLUE_DEEP} />
        </radialGradient>
        <linearGradient id="kchDrop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8fd3ff" />
          <stop offset="100%" stopColor={WATER} />
        </linearGradient>
      </defs>
      <rect width={800} height={800} fill="url(#kchBg)" />
      {/* the gear, with a section-red rim like the cut-aways */}
      <path d={gearPath(400, 400, 250, 46, 12)} fill={RED} />
      <path d={gearPath(400, 400, 236, 40, 12)} fill={YELLOW} />
      <circle cx={400} cy={400} r={168} fill={BLUE} />
      <circle cx={400} cy={400} r={168} fill="none" stroke="#123a4d" strokeWidth={10} />
      {/* the water drop in the hub */}
      <path d="M400 268 C 440 330, 482 372, 482 420 A 82 82 0 0 1 318 420 C 318 372, 360 330, 400 268 Z" fill="url(#kchDrop)" />
      <ellipse cx={372} cy={408} rx={16} ry={30} fill="#ffffff" opacity={0.55} transform="rotate(-18 372 408)" />
    </svg>
  </AbsoluteFill>
);

/** an extruded gear: n teeth, pitch radius r, thickness t, a bored hub */
const Gear3D: React.FC<{ at: [number, number, number]; r: number; n: number; t: number; color: string; metal?: number; spin: number }> = ({ at, r, n, t, color, metal = 0.55, spin }) => {
  const geo = React.useMemo(() => {
    const sh = new THREE.Shape();
    const d = r * 0.14;
    for (let i = 0; i <= n * 4; i++) {
      const a = (i / (n * 4)) * Math.PI * 2;
      const rr = i % 4 === 1 || i % 4 === 2 ? r + d : r - d * 0.4;
      const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
      if (i === 0) sh.moveTo(x, y); else sh.lineTo(x, y);
    }
    const hole = new THREE.Path();
    hole.absarc(0, 0, r * 0.22, 0, Math.PI * 2, true);
    sh.holes.push(hole);
    for (let k = 0; k < 5; k++) { // lightening holes
      const a = (k / 5) * Math.PI * 2, c = r * 0.58;
      const h = new THREE.Path();
      h.absarc(Math.cos(a) * c, Math.sin(a) * c, r * 0.17, 0, Math.PI * 2, true);
      sh.holes.push(h);
    }
    const g = new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: true, bevelSize: r * 0.02, bevelThickness: r * 0.02, bevelSegments: 2, curveSegments: 24 });
    g.translate(0, 0, -t / 2);
    return g;
  }, [r, n, t]);
  return (
    <mesh geometry={geo} position={at} rotation-z={spin} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={0.42} metalness={metal} />
    </mesh>
  );
};

const BannerScene: React.FC = () => {
  // three meshing gears (their teeth interlock: each turned by its partner's tooth ratio), a shaft, and a
  // cut-open pipe with water and the yellow valve: the channel's whole idea, machines seen from inside
  const r1 = 1.1, r2 = 0.66, r3 = 0.82;
  return (
    <DayStage shadowBox={5} shadowAt={[-1.2, 0, 0]} fog={{ near: 30, far: 110 }} ao={0.9}>
      <ShotCamera frame={0} shots={[{ from: 0, to: 10, pos: [[0.6, 0.35, 7.4], [0.6, 0.35, 7.4]], look: [[0.6, 0.15, 0], [0.6, 0.15, 0]], fov: [34, 34] }]} />
      {/* a pale workshop wall behind, catching the gears' shadows */}
      <mesh position={[0, 0, -0.6]} receiveShadow><planeGeometry args={[40, 20]} /><meshStandardMaterial color="#dfe6ea" roughness={0.9} /></mesh>
      <group position={[-1.9, 0.2, 0]}>
        <Gear3D at={[0, 0, 0]} r={r1} n={16} t={0.28} color="#2f5d73" spin={0.08} />
        <Gear3D at={[r1 + r2 + 0.06, 0.55, 0.05]} r={r2} n={10} t={0.24} color="#f0b429" metal={0.25} spin={-0.21} />
        <Gear3D at={[-0.35, -(r1 + r3) + 0.12, 0.1]} r={r3} n={12} t={0.24} color="#b8893e" metal={0.85} spin={0.31} />
        {[[0, 0, 0], [r1 + r2 + 0.06, 0.55, 0.05], [-0.35, -(r1 + r3) + 0.12, 0.1]].map((p, i) => (
          <mesh key={i} position={[p[0]!, p[1]!, 0.1]} rotation-x={Math.PI / 2} castShadow><cylinderGeometry args={[0.1, 0.1, 0.7, 24]} /><meshStandardMaterial color="#9aa1a6" metalness={0.9} roughness={0.3} /></mesh>
        ))}
        {/* a cut pipe with water and the yellow valve, to the right of the gears */}
        <group position={[2.2, -0.75, 0.15]} rotation-z={-0.08}>
          <CutTube y0={-0.9} y1={1.3} r={0.26} t={0.03} mat={new THREE.MeshStandardMaterial({ color: "#b8893e", metalness: 0.85, roughness: 0.32, side: THREE.DoubleSide })} />
          <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.225, 0.225, 2.15, 32, 1, false, Math.PI / 2, Math.PI]} /><meshPhysicalMaterial color="#3aa4e6" emissive="#0d5a94" emissiveIntensity={0.5} transparent opacity={0.85} /></mesh>
          <group position={[-0.2, -0.35, -0.05]} rotation-z={0.6}>
            <mesh position={[0.2, 0, 0]}><cylinderGeometry args={[0.2, 0.2, 0.03, 32, 1, false, Math.PI / 2, Math.PI]} /><meshStandardMaterial color="#f0b429" emissive="#6b4300" emissiveIntensity={0.3} /></mesh>
          </group>
        </group>
      </group>
    </DayStage>
  );
};

export const KchBanner: React.FC = () => (
  <AbsoluteFill style={{ background: "#9cc3e6" }}>
    <BannerScene />
    {/* a soft shade behind the words so they read on the sky */}
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(15,44,59,0) 44%, rgba(15,44,59,0.82) 56%, rgba(15,44,59,0.92) 100%)" }} />
    <div style={{ position: "absolute", left: 1290, top: 520, width: 760, fontFamily: FONT, color: "#fff", textShadow: "0 4px 18px rgba(0,0,0,0.5)" }}>
      <div style={{ fontSize: 118, fontWeight: 800, lineHeight: 1.05 }}>कैसे चलता है</div>
      <div style={{ fontSize: 64, fontWeight: 700, color: YELLOW, marginTop: 6 }}>Kaise Chalta Hai</div>
      <div style={{ fontSize: 40, fontWeight: 600, marginTop: 18, opacity: 0.95 }}>रोज़ की मशीनें, अंदर से · हर शाम 7 बजे</div>
    </div>
  </AbsoluteFill>
);
