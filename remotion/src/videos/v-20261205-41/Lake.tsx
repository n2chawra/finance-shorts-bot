// Lake (3D, the clay-studio look on the storm lake): the Edmund Fitzgerald in the November gale. Modes (params.mode):
//   hook    wide on the ore carrier in the seas, then along the deck onto the row of hatch covers; close on one cover
//           as its clamps swing down and lock, CLAMPED SHUT; a wave rolls over it; pull back to the ship on the lake;
//   seas    beside the bow at deck height: a sea rises against the hull while the height staff's marker climbs to the
//           figure, the crest breaks over the rail and green water sweeps across the covers;
//   fail    silence on the ship riding low, a huge sea comes down on one cover: it buckles red and drops into its
//           hold (sub-boom); the hull turns see-through and the holds fill; pull out as the bow dips under;
//   payoff  the stern slides under and foam spreads; a search ship's light sweeps the empty water; the radio
//           handset hangs silent, NO DISTRESS CALL; the toll on the search ship's board;
//   loop    the ship whole again, the covers clamped, ending on the hook's first framing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Camera3D, cue, Focus, Ship, type CamKey, type V3 } from "../../three/index";
import { BEAM, BLUE, Breaker, Shoal, BROKEN, Chip, coverX, figOf, GreenWater, INK, L, Lake as LakeWorld, LakerAt, LakeStage, MONO, moments, orbit, PANEL, punch, Readout, RED, Stamp, TOP } from "./world";

type Params = { mode?: string };
type Pose = { pos: V3; look: V3; fov: number };
const WIDE: Pose = { pos: [-9, 4.2, -13], look: [1, 0.3, 0], fov: 48 };
const DECK: Pose = { pos: [-3.6, 2.3, -4.4], look: [1.2, 0.6, 0], fov: 46 };
const COVER: Pose = { pos: [0.3, 1.9, -2.2], look: [0.24, 0.65, 0], fov: 44 };
const BOW: Pose = { pos: [5.2, 1.5, -4.8], look: [2.2, 0.8, 0], fov: 48 };
const BOW_IN: Pose = { pos: [3.6, 1.5, -2.9], look: [2.0, 0.9, 0], fov: 46 };
const ALONG: Pose = { pos: [5.0, 2.4, -2.6], look: [-1.5, 0.6, 0], fov: 48 };
const HATCH_MED: Pose = { pos: [-0.6, 2.6, -3.8], look: [1.7, 0.6, 0], fov: 46 };
const HATCH_IN: Pose = { pos: [0.7, 2.2, -2.9], look: [1.7, 0.5, 0], fov: 44 };
const XRAY: Pose = { pos: [0.5, 1.4, -6.2], look: [0.8, 0.0, 0], fov: 48 };
const FAR: Pose = { pos: [-9, 5, -12], look: [1, -0.2, 0], fov: 48 };
const EMPTY: Pose = { pos: [-6, 3.2, -10], look: [1, 0.2, 2], fov: 48 };
const SEARCH: Pose = { pos: [-3.5, 2.2, -6.5], look: [0.5, 0.3, 2], fov: 46 };

/** The search ship's radio set (HTML): a handset hanging on its cord, the transmit light dark. */
const Radio: React.FC<{ t: number; k: number; hit?: number }> = ({ t, k, hit }) => {
  if (k <= 0) return null;
  const o = Math.min(1, k * 1.6);
  const sway = 6 * Math.sin(t / 14);
  return (
    <div style={{ position: "absolute", left: 90, top: 560, opacity: o, transform: `translateY(${(1 - o) * 30}px) scale(${1 + 0.06 * punch(t, hit)})`, transformOrigin: "left top" }}>
      <svg width={560} height={420} viewBox="0 0 560 420">
        <rect x={10} y={10} width={360} height={200} rx={18} fill="#2b2e33" stroke="#9aa3ad" strokeWidth={6} />
        <rect x={40} y={40} width={200} height={70} rx={8} fill="#0f1a14" />
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={50 + i * 15} y={60 + 20 * Math.abs(Math.sin(i * 1.3))} width={8} height={30} fill="#1f3a2a" />)}
        <circle cx={300} cy={75} r={26} fill="#3a1414" stroke="#9aa3ad" strokeWidth={4} />
        {[0, 1, 2].map((i) => <circle key={i} cx={80 + i * 80} cy={160} r={22} fill="#4a4f56" stroke="#9aa3ad" strokeWidth={4} />)}
        <path d={`M 370 120 C 430 140 ${440 + sway} 230 ${430 + sway} 290`} fill="none" stroke="#1b1d20" strokeWidth={10} />
        <g transform={`translate(${430 + sway} 290) rotate(${sway * 2})`}>
          <rect x={-30} y={0} width={60} height={110} rx={22} fill="#1b1d20" stroke="#9aa3ad" strokeWidth={5} />
        </g>
      </svg>
    </div>
  );
};

/** The wave-height staff (HTML/SVG) on the bow: a marker climbs to the sea's height with the figure on it. */
const Staff: React.FC<{ t: number; k: number; value: string; hit?: number }> = ({ t, k, value, hit }) => {
  if (k <= 0) return null;
  const y0 = 1180, y1 = 470, yk = y0 + (y1 - y0) * k;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <rect x={86} y={y1 - 20} width={24} height={y0 - y1 + 40} fill="#e9e2d6" stroke="#14171a" strokeWidth={4} />
        {Array.from({ length: 15 }, (_, i) => <rect key={i} x={86} y={y1 + i * (y0 - y1) / 14 - 3} width={i % 2 ? 22 : 40} height={6} fill="#14171a" />)}
        <rect x={86} y={yk} width={24} height={y0 - yk} fill={BLUE} opacity={0.75} />
        <path d={`M 118 ${yk} l 30 -18 l 0 36 Z`} fill={RED} />
      </svg>
      <div style={{ position: "absolute", left: 160, top: yk - 70, transform: `scale(${1 + 0.1 * punch(t, hit)})`, transformOrigin: "left center", background: PANEL, border: `4px solid ${BLUE}`, borderRadius: 8, padding: "4px 22px", whiteSpace: "nowrap" }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 44, letterSpacing: 3, color: INK }}>WAVES · FEET</div>
        <div style={{ fontFamily: "Anton, Poppins, sans-serif", fontSize: 96, color: INK, lineHeight: 1.05 }}>{countText(value, k)}</div>
      </div>
    </div>
  );
};

const LakeBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "hook";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => ev[n] ?? 1e9;
  const end = Math.max(m.end, 30);
  const k = (a: Pose, f: number): CamKey => ({ f, pos: a.pos, look: a.look, fov: a.fov });
  const fig = (n: string) => figOf(p, n);

  let clamp = 1, broke = 0, xray = 0, flood = 0, sink = 0, dip = 0, wake = 1, green = 0, rise = 0, curl = 0, ship = true;
  let keys: CamKey[] = [];
  if (mode === "hook") {
    green = k01f((t - e("flood") + 4) / 36);
    keys = [k(WIDE, 0), k(WIDE, Math.max(1, Math.min(24, e("flood") - 6))), k(DECK, Math.min(42, e("flood") + 12)), k(DECK, e("Edmund") - 4), k(COVER, e("Edmund") + 12), k(COVER, end + 10)];
  } else if (mode === "seas") {
    rise = cue(t, e("Waves") - 4, 30);
    curl = cue(t, e("breaking") - 2, 14);
    green = k01f((t - e("right") + 4) / 34);
    keys = [k(BOW, 0), k(BOW, e("breaking") - 4), k(BOW_IN, e("breaking") + 12), k(BOW_IN, e("deck") - 4), k(ALONG, e("deck") + 16), k(ALONG, end + 10)];
  } else if (mode === "fail") {
    sink = 0.12;
    rise = cue(t, 0, 20) * (1 - cue(t, e("gave") + 6, 14));
    curl = cue(t, e("cover") - 6, 12);
    broke = cue(t, e("gave") - 2, 14);
    xray = t >= e("poured") - 2 ? 1 : 0;
    flood = cue(t, e("poured"), 50);
    dip = 0.12 * cue(t, e("hold") - 4, 40);
    green = k01f((t - e("gave") + 2) / 30);
    keys = [k(HATCH_MED, 0), k(HATCH_MED, e("gave") - 4), k(HATCH_IN, e("gave") + 10), k(HATCH_IN, e("poured") - 3), k(XRAY, e("poured")), k(XRAY, e("hold") - 3), k(FAR, e("hold") + 18), k(FAR, end + 10)];
  } else if (mode === "payoff") {
    sink = 0.12 + 2.4 * cue(t, -10, Math.max(30, e("fast")));
    dip = 0.25;
    wake = 0;
    ship = t < e("fast") + 10;
    keys = [k(EMPTY, 0), k(EMPTY, e("fast") - 4), k(SEARCH, e("fast") + 16), k(SEARCH, end + 10)];
  } else {
    keys = [k(DECK, 0), k(DECK, e("shoal") - 4), k(WIDE, e("shoal") + 18), k(WIDE, end + 10)];
  }
  const slam = mode === "fail" ? cue(t, e("gave") - 2, 4) * (1 - cue(t, e("gave") + 6, 16)) : 0;
  const shake = slam > 0 ? 0.05 * Math.sin(t * 3) * slam : 0;
  const sweep = Math.sin(t / 22) * 0.9;

  return (
    <LakeStage t={t} flash={slam * 0.6}
      overlay={
        <>
          {(mode === "hook" || mode === "loop") && <Chip t={t} at={-60} text="NOV 1975 · LAKE SUPERIOR" top={210} size={46} />}
          {mode === "hook" && <Chip t={t} at={e("Edmund")} text="EDMUND FITZGERALD" top={300} size={54} border={INK} hit={e("Edmund") + 12} />}
          {mode === "hook" && <Readout x={60} y={400} label="LENGTH · FEET" value={countText(fig("len"), 1)} k={1} color={INK} size={84} t={t} />}
          {mode === "seas" && <Staff t={t} k={cue(t, e("Waves") - 6, 10)} value={fig("wave")} hit={e("high")} />}
          {mode === "seas" && <Chip t={t} at={e("deck")} text="OVER THE DECK" top={300} left={300} size={50} border={BLUE} />}
          {mode === "fail" && <Chip t={t} at={e("NTSB")} text="NTSB FINDING" top={300} size={50} border={INK} hit={e("concluded")} />}
          {mode === "fail" && <Chip t={t} at={e("gave")} text="COVER GAVE WAY" top={390} size={54} color={RED} border={RED} />}
          {mode === "fail" && <Chip t={t} at={e("poured")} text="HOLD FLOODING" top={480} size={50} border={BLUE} />}
          {mode === "payoff" && <Radio t={t} k={cue(t, e("distress") - 6, 8) * (1 - cue(t, e("All") - 4, 8))} hit={e("call")} />}
          {mode === "payoff" && <Chip t={t} at={e("distress")} text="NO DISTRESS CALL" top={300} size={54} color={RED} border={RED} hit={e("call")} />}
          {mode === "payoff" && <Chip t={t} at={e("All")} text="SEARCH BOARD" top={400} size={46} border={INK} />}
          {mode === "payoff" && <Readout x={60} y={500} label="CREW LOST" value={countText(fig("lost"), cue(t, e("All"), 14))} k={cue(t, e("All") - 4, 6)} t={t} hit={e("lost")} size={110} />}
          {mode === "loop" && <Chip t={t} at={e("shipowners")} text="THE SHIPOWNERS:" top={300} size={50} border={INK} hit={e("blamed")} />}
          {mode === "loop" && <Chip t={t} at={e("shoal")} text="A SHOAL?" top={390} size={60} color="#e9d9a6" border="#e9d9a6" hit={e("instead")} />}
        </>
      }>
      <Camera3D keys={orbit(keys, 0.0022, mode === "seas" ? -1 : 1)} frame={t} drift={0.04} />
      <Focus at={mode === "hook" ? [0.2, 0.6, 0] : mode === "seas" ? [2.2, 0.8, 0] : mode === "fail" ? [1.7, 0.5, 0] : [0.5, 0.3, 1]} range={10} />
      <LakeWorld t={t} />
      {mode === "loop" && <Shoal k={cue(t, e("shoal") - 4, 14)} />}
      {ship ? (
        <group position={[0, shake, 0]}>
          <LakerAt t={t} sink={sink} dip={dip} clamp={clamp} broke={broke} xray={xray} flood={flood} wake={wake} />
        </group>
      ) : null}
      {(mode === "seas" || mode === "fail") && <Breaker k={rise} curl={curl} x={mode === "seas" ? L * 0.22 : coverX(BROKEN)} len={mode === "seas" ? L * 0.4 : L * 0.3} t={t} />}
      {green > 0 && green < 1 ? <GreenWater k={green} x0={mode === "seas" ? L * 0.05 : mode === "fail" ? coverX(BROKEN) - 1.2 : -L * 0.2} x1={mode === "seas" ? L * 0.4 : mode === "fail" ? coverX(BROKEN) + 1.2 : L * 0.25} t={t} /> : null}
      {/* foam spreading where the ship went down */}
      {mode === "payoff" ? Array.from({ length: 26 }, (_, i) => {
        const a = i * 2.4, r = (0.4 + (i % 5) * 0.8) * (0.4 + 0.6 * cue(t, 0, 50));
        return (
          <mesh key={`f${i}`} position={[Math.cos(a) * r * 2.2, 0.24, Math.sin(a) * r * 0.9]} rotation-x={-Math.PI / 2}>
            <circleGeometry args={[0.4 + 0.15 * (i % 3), 14]} />
            <meshBasicMaterial color="#e6eef2" transparent opacity={0.5 * (1 - 0.4 * cue(t, e("crew"), 40))} />
          </mesh>
        );
      }) : null}
      {/* the search ship astern with its searchlight sweeping the water */}
      {mode === "payoff" && t >= e("fast") - 12 ? (
        <group>
          <group position={[4.5, 0, 9]} rotation-y={2.6}>
            <Ship hull="cargo" length={6} decks={2} funnels={1} seed="search" livery={{ hull: "#3a3d42", deck: "#6d7378", window: "#ffcf87" }} wrap={{ cargo: () => null }} />
          </group>
          <spotLight position={[2.5, 3, 7.5]} angle={0.22} penumbra={0.6} intensity={80} distance={30} color="#fff2d6" target-position={[sweep * 3, 0, 1]} />
          <mesh position={[sweep * 3, 0.3, 1]} rotation-x={-Math.PI / 2} scale={[1.6, 1, 1]}>
            <circleGeometry args={[1.1, 24]} />
            <meshBasicMaterial color="#fff2d6" transparent opacity={0.28} depthWrite={false} />
          </mesh>
        </group>
      ) : null}
      <pointLight position={[L * 0.4, TOP + 0.7, -BEAM]} intensity={mode === "payoff" ? 0 : 2} distance={4} color="#ffd59a" />
    </LakeStage>
  );
};

function k01f(x: number) { return Math.max(0, Math.min(1, x)); }

export default LakeBeat;
