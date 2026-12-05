// Rig (3D, the instrument-panel look's night grid on the storm sea): the Ocean Ranger on the Grand Banks.
//   hook    wide on the rig in the storm, the wave height on a plate; push in on the forward port column's lit
//           portholes; a wave bursts against them; OCEAN RANGER; close on the glass with spray running down;
//   seas    beside the front legs at sea level: the height staff's marker climbs as a sea climbs the leg and bursts;
//   tilt    side-on: the rig's front dips, the tilt gauge swings; close on the crew holding the rails; NO TRAINING;
//   payoff  the rig rolls onto its side and slides under; a standby ship's light on the empty sea; the toll board;
//   loop    the rig whole again, the portholes glowing, ending on the hook's first framing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Camera3D, cue, Focus, Ship, type CamKey, type V3 } from "../../three/index";
import { AMBER, Chip, figOf, INK, MONO, moments, orbit, PANEL, punch, Readout, RED, RigAt, ROOM_COL, Sea, SeaStage, Spray, GREEN } from "./world";

type Params = { mode?: string };
type Pose = { pos: V3; look: V3; fov: number };
const WIDE: Pose = { pos: [-6, 3.6, -13.5], look: [0.3, 2.2, 0], fov: 50 };
const COL_MED: Pose = { pos: [0.6, 2.4, -7.4], look: [2.4, 1.6, -2.3], fov: 46 };
const PORT_CLOSE: Pose = { pos: [2.3, 1.6, -5.4], look: [2.7, 1.3, -2.64], fov: 44 };
const SEA_MED: Pose = { pos: [5.4, 1.0, -8.2], look: [2.0, 1.4, -2.0], fov: 48 };
const SEA_CLOSE: Pose = { pos: [3.9, 0.9, -5.6], look: [2.7, 1.1, -2.6], fov: 46 };
const SIDE_WIDE: Pose = { pos: [-1.5, 2.8, -12.5], look: [0.5, 1.8, 0], fov: 48 };
const SIDE_MED: Pose = { pos: [0.6, 3.2, -8.2], look: [1.2, 2.2, -1], fov: 46 };
const CREW: Pose = { pos: [2.2, 3.5, -5.2], look: [1.8, 2.7, -1.8], fov: 44 };
const EMPTY: Pose = { pos: [-6, 3.2, -11], look: [1, 0.4, 1], fov: 48 };
const SEARCH: Pose = { pos: [-3.5, 2.2, -7.5], look: [0.5, 0.4, 2], fov: 46 };

/** The wave-height staff (HTML/SVG) on the leg: a marker climbs with the figure on it. */
const Staff: React.FC<{ t: number; k: number; value: string; hit?: number }> = ({ t, k, value, hit }) => {
  if (k <= 0) return null;
  const y0 = 1180, y1 = 470, yk = y0 + (y1 - y0) * k;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <rect x={86} y={y1 - 20} width={24} height={y0 - y1 + 40} fill="#e9e2d6" stroke="#14171a" strokeWidth={4} />
        {Array.from({ length: 15 }, (_, i) => <rect key={i} x={86} y={y1 + i * (y0 - y1) / 14 - 3} width={i % 2 ? 22 : 40} height={6} fill="#14171a" />)}
        <rect x={86} y={yk} width={24} height={y0 - yk} fill="#4aa8ff" opacity={0.75} />
        <path d={`M 118 ${yk} l 30 -18 l 0 36 Z`} fill={AMBER} />
      </svg>
      <div style={{ position: "absolute", left: 160, top: yk - 70, transform: `scale(${1 + 0.1 * punch(t, hit)})`, transformOrigin: "left center", background: PANEL, border: `4px solid ${GREEN}`, borderRadius: 8, padding: "4px 22px", whiteSpace: "nowrap" }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 44, letterSpacing: 3, color: INK }}>WAVES · METRES</div>
        <div style={{ fontFamily: "Anton, Poppins, sans-serif", fontSize: 96, color: INK, lineHeight: 1.05 }}>{countText(value, k)}</div>
      </div>
    </div>
  );
};

/** The tilt gauge (HTML/SVG): a bubble dial whose needle swings with the rig's tilt (degrees, unlabelled). */
const TiltGauge: React.FC<{ t: number; k: number; deg: number; hit?: number }> = ({ t, k, deg, hit }) => {
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 640, top: 470, opacity: Math.min(1, k * 2), transform: `scale(${1 + 0.08 * punch(t, hit)})` }}>
      <svg width={300} height={240} viewBox="0 0 300 240">
        <rect x={4} y={4} width={292} height={232} rx={18} fill="rgba(4,8,6,0.88)" stroke={GREEN} strokeWidth={5} />
        <path d="M 40 190 A 110 110 0 0 1 260 190" fill="none" stroke="#2a3a30" strokeWidth={18} />
        <path d="M 196 92 A 110 110 0 0 1 260 190" fill="none" stroke={RED} strokeWidth={18} />
        <g transform={`translate(150 190) rotate(${deg * 6})`}><line x1={0} y1={0} x2={0} y2={-100} stroke={INK} strokeWidth={8} strokeLinecap="round" /></g>
        <circle cx={150} cy={190} r={12} fill={INK} />
      </svg>
      <div style={{ textAlign: "center", marginTop: 6 }}><span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 44, letterSpacing: 3, color: INK, background: PANEL, padding: "4px 14px" }}>TILT</span></div>
    </div>
  );
};

const RigBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "hook";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => ev[n] ?? 1e9;
  const end = Math.max(m.end, 30);
  const k = (a: Pose, f: number): CamKey => ({ f, pos: a.pos, look: a.look, fov: a.fov });
  const fig = (n: string) => figOf(p, n);
  const colTop: V3 = [ROOM_COL[0], 0.6, ROOM_COL[2] - 0.2];

  let tilt = 0, roll = 0, sink = 0, glowK = 0.6, crew = false, spray = 0, rig = true;
  let keys: CamKey[] = [];
  if (mode === "hook") {
    glowK = 0.5 + 0.4 * cue(t, e("window"), 8);
    spray = Math.max(0, Math.min(1, (t - e("sink") + 4) / 30));
    keys = [k(WIDE, 0), k(WIDE, Math.max(1, Math.min(24, e("window") - 6))), k(COL_MED, Math.min(42, e("window") + 12)), k(COL_MED, e("Ranger") - 4), k(PORT_CLOSE, e("Ranger") + 10), k(PORT_CLOSE, end + 10)];
  } else if (mode === "seas") {
    spray = Math.max(0, Math.min(1, (t - e("hitting") + 6) / 30));
    keys = [k(SEA_MED, 0), k(SEA_MED, e("waves") - 4), k(SEA_CLOSE, e("waves") + 12), k(SEA_CLOSE, e("hitting") - 4), k(SEA_MED, e("hitting") + 16), k(SEA_MED, end + 10)];
  } else if (mode === "tilt") {
    tilt = 0.05 + 0.13 * cue(t, e("tilt") - 4, 50) + 0.04 * cue(t, e("hand") - 4, 30);
    sink = 0.2 * cue(t, e("tilt"), 60);
    crew = true;
    keys = [k(SIDE_WIDE, 0), k(SIDE_WIDE, Math.min(30, e("tilt") - 6)), k(SIDE_MED, e("tilt") + 10), k(SIDE_MED, e("crew") - 4), k(CREW, e("crew") + 12), k(CREW, e("valves") - 4), k(SIDE_MED, e("hand") + 14), k(SIDE_MED, end + 10)];
  } else if (mode === "payoff") {
    tilt = 0.22;
    roll = 1.5 * cue(t, -6, Math.max(20, e("sank") - 2));
    sink = 0.4 + 4 * cue(t, e("sank") - 6, 40);
    rig = t < e("All") + 20;
    keys = [k(EMPTY, 0), k(EMPTY, e("All") - 4), k(SEARCH, e("All") + 16), k(SEARCH, end + 10)];
  } else {
    glowK = 0.5 + 0.4 * cue(t, e("window"), 8);
    keys = [k(COL_MED, 0), k(COL_MED, e("window") - 4), k(WIDE, e("window") + 18), k(WIDE, end + 10)];
  }
  const sweep = Math.sin(t / 22) * 0.9;

  return (
    <SeaStage t={t}
      overlay={
        <>
          {(mode === "hook" || mode === "loop") && <Chip t={t} at={-60} text="FEB 1982 · OFF NEWFOUNDLAND" top={210} size={44} border={GREEN} />}
          {mode === "hook" && <Readout x={60} y={300} label="WAVES · METRES" value={countText(fig("wave"), 1)} k={1} color={INK} size={84} t={t} />}
          {mode === "hook" && <Chip t={t} at={e("Ocean")} text="OCEAN RANGER" top={560} size={56} border={INK} hit={e("Ranger")} />}
          {mode === "hook" && <Chip t={t} at={e("window")} text="PORTHOLES" top={660} size={46} color={AMBER} border={AMBER} hit={e("sink")} />}
          {mode === "seas" && <Staff t={t} k={cue(t, e("waves") - 8, 10)} value={fig("wave")} hit={e("hitting")} />}
          {mode === "seas" && <Chip t={t} at={e("hitting")} text="THE STORM" top={300} left={420} size={50} border={GREEN} />}
          {mode === "tilt" && <TiltGauge t={t} k={cue(t, e("tilt") - 6, 8)} deg={(tilt * 180) / Math.PI} hit={e("tilt")} />}
          {mode === "tilt" && <Chip t={t} at={e("tilt")} text="TILTING" top={300} size={50} color={AMBER} border={AMBER} />}
          {mode === "tilt" && <Chip t={t} at={e("training")} text="NO TRAINING" top={390} size={56} color={RED} border={RED} hit={e("hand")} />}
          {mode === "payoff" && <Chip t={t} at={e("rolled")} text="CAPSIZED" top={300} size={56} color={RED} border={RED} hit={e("sank")} />}
          {mode === "payoff" && <Chip t={t} at={e("All")} text="STANDBY SHIP BOARD" top={400} size={44} border={INK} />}
          {mode === "payoff" && <Readout x={60} y={500} label="MEN LOST" value={countText(fig("lost"), 1)} k={cue(t, e("All") - 8, 6)} t={t} hit={e("lost")} size={110} />}
          {mode === "loop" && <Chip t={t} at={e("window")} text="ONE WINDOW" top={300} size={56} color={AMBER} border={AMBER} hit={e("window") + 10} />}
        </>
      }>
      <Camera3D keys={orbit(keys, 0.0022, mode === "seas" ? -1 : 1)} frame={t} drift={0.04} />
      <Focus at={mode === "hook" || mode === "loop" ? [2.6, 1.3, -2.6] : mode === "seas" ? [2.6, 1.0, -2.4] : mode === "tilt" ? [1.6, 2.4, -1.6] : [0.5, 0.3, 1]} range={10} />
      <Sea t={t} />
      {rig ? <RigAt t={t} tilt={tilt} roll={roll} sink={sink} glowK={glowK} crew={crew} /> : null}
      {(mode === "hook" || mode === "seas") && <Spray k={spray} at={colTop} t={t} />}
      {mode === "payoff" ? Array.from({ length: 26 }, (_, i) => {
        const a = i * 2.4, r = (0.4 + (i % 5) * 0.8) * (0.4 + 0.6 * cue(t, e("sank"), 50));
        return (
          <mesh key={`f${i}`} position={[Math.cos(a) * r * 2.2, 0.26, Math.sin(a) * r * 0.9]} rotation-x={-Math.PI / 2}>
            <circleGeometry args={[0.4 + 0.15 * (i % 3), 14]} />
            <meshBasicMaterial color="#e6eef2" transparent opacity={0.5 * cue(t, e("sank") - 6, 10)} />
          </mesh>
        );
      }) : null}
      {mode === "payoff" && t >= e("All") - 14 ? (
        <group>
          <group position={[4.5, 0, 9]} rotation-y={2.6}>
            <Ship hull="cargo" length={6} decks={2} funnels={1} seed="standby" livery={{ hull: "#b8452c", deck: "#6d7378", window: "#ffcf87" }} wrap={{ cargo: () => null }} />
          </group>
          <spotLight position={[2.5, 3, 7.5]} angle={0.22} penumbra={0.6} intensity={80} distance={30} color="#fff2d6" target-position={[sweep * 3, 0, 1]} />
        </group>
      ) : null}
    </SeaStage>
  );
};

export default RigBeat;
