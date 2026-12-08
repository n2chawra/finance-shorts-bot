// Orbit (3D over the EarthGlobe, then the ground analysis screen beside it): Columbia in orbit, nose forward, payload bay
// doors open, the blue curve of the EarthGlobe below. On "engineers" an analysis screen slides in with the wing's outline;
// the strike marker pulses on the left wing's edge, turns from amber to green on "judged", NO SAFETY ISSUE stamps on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, cue, DisasterStage, Focus, Starfield, type CamKey, type V3, EarthGlobe, ShuttleOrbiter } from "../../three/index";
import { AMBER, BLUE, Chip, INK, k01, MONO, moments, Over, PAPER, punch, sm, Stamp, orbit } from "./ui";

type Pose = { pos: V3; look: V3; fov: number };
const WIDE: Pose = { pos: [-6, 9, 30], look: [2, -2, 0], fov: 46 };
const MED: Pose = { pos: [-4, 6, 19], look: [1.5, 2.5, 0], fov: 44 };
const CLOSE: Pose = { pos: [-3, 4.5, 13], look: [0.8, 3.2, 0], fov: 42 };

const GREEN = "#2e8b57";

/** The analysis screen (HTML/SVG): the orbiter seen from above, the strike marker on the left wing's edge. */
const Screen: React.FC<{ t: number; k: number; mark: number; ok: number; hit?: number }> = ({ t, k, mark, ok, hit }) => {
  if (k <= 0) return null;
  const x = 60 + (1 - sm(k)) * -700;
  const col = ok > 0.5 ? GREEN : AMBER;
  const pulse = 1 + 0.25 * Math.sin(t * 0.35) * mark;
  return (
    <div style={{ position: "absolute", left: x, top: 720, width: 620, height: 520, background: PAPER, border: `5px solid ${INK}`, borderRadius: 6, boxShadow: "0 10px 30px rgba(0,0,0,0.5)", transform: `scale(${1 + 0.05 * punch(t, hit)})` }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 44, letterSpacing: 3, color: INK, padding: "10px 20px", borderBottom: `3px solid ${INK}` }}>STRIKE ANALYSIS</div>
      <svg width={620} height={430} viewBox="0 0 620 430">
        <g transform="translate(310 410) scale(1 -1)">
          {/* orbiter from above: fuselage and double-delta wings */}
          <path d="M 0 380 C 30 360 38 320 40 280 L 46 250 L 70 200 L 230 40 L 230 0 L -230 0 L -230 40 L -70 200 L -46 250 L -40 280 C -38 320 -30 360 0 380 Z" fill="none" stroke={INK} strokeWidth={5} />
          <path d="M -46 250 L -70 200 L -230 40" fill="none" stroke={BLUE} strokeWidth={12} strokeLinecap="round" />
          <circle cx={-120} cy={150} r={26 * pulse} fill="none" stroke={col} strokeWidth={8} opacity={k01(mark * 2)} />
          <circle cx={-120} cy={150} r={9} fill={col} opacity={k01(mark * 2)} />
        </g>
      </svg>
    </div>
  );
};

const Orbit: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => ev[n] ?? 1e9;
  const end = Math.max(m.end, 30);
  const k = (a: Pose, f: number): CamKey => ({ f, pos: a.pos, look: a.look, fov: a.fov });
  const keys = [k(WIDE, 0), k(WIDE, e("engineers") - 6), k(MED, e("engineers") + 14), k(MED, e("danger") - 6), k(CLOSE, e("danger") + 12), k(CLOSE, end + 10)];
  const screenK = cue(t, e("engineers") - 2, 14);
  const mark = cue(t, e("engineers") + 8, 8);
  const ok = cue(t, e("judged"), 6);
  const glide = t * 0.004;

  return (
    <DisasterStage look="nightGrid" floor={false} dof={0.6} shadowBox={20} light={0.9}
      backdrop={{ top: "#01030a", bottom: "#05112a", glow: "rgba(90,160,255,0.08)" }}
      overlay={
        <Over t={t}>
          <Chip t={t} at={-60} text="IN ORBIT · DAY 2" top={310} size={44} />
          <Chip t={t} at={e("orbit")} text="COLUMBIA" top={410} size={54} />
          <Screen t={t} k={screenK} mark={mark} ok={ok} hit={e("judged")} />
          <Stamp t={t} at={e("danger")} text="NO SAFETY ISSUE" x={90} y={1100} size={74} color={GREEN} rot={-6} />
        </Over>
      }>
      <ambientLight intensity={0.25} color="#9fb6d6" />
      <directionalLight position={[30, 20, 20]} intensity={2.6} color="#fffaf0" castShadow />
      <Camera3D keys={orbit(keys, 0.0024, -1)} frame={t} drift={0.09} />
      <Focus at={[1, 2.5, 0]} range={30} />
      <Starfield t={t} radius={300} n={3000} seed="cf-stars" />
      <EarthGlobe at={[0, -78, -10]} radius={70} spin={glide} />
      {/* the orbiter: nose along +x, top toward the camera, bay open */}
      <group position={[0, 2, 0]} rotation-z={-Math.PI / 2 + 0.06 * Math.sin(t / 50)}>
        <group position={[0, -8, 0]}>
          <ShuttleOrbiter bay={1} panelHot={(i) => (i === 8 ? 0.5 * mark : 0)} />
        </group>
      </group>
    </DisasterStage>
  );
};
export default Orbit;
