// Sky (3D, portrait, night-grid recipe's 3D in daylight): the Aloha Airlines Boeing over the Pacific. Modes (params.mode):
//   hook  wide on the jet above the clouds, push to the upper fuselage, close on the seam's rivet row glowing amber;
//   tear  the seam splits, the skin panel over the forward cabin peels up and whips away, the open cabin and its seats,
//         then pull back to the jet flying on with the gap in its roof;
//   fail  the seam red in cutaway, the cracks run together, pressure arrows push out, the panel blows off (sub-boom),
//         far wide, the toll on a plate;
//   loop  the jet whole, climbing to cruise, ending on the hook's first framing.
// The jet stays at the origin, unrotated, so SkinCut can cut the hole in its skin with world-space planes.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Camera3D, CloudDeck, cue, Debris, DisasterStage, Focus, glow, Jet, SkinCut, SkinPanel, type CamKey, type V3 } from "../../three/index";
import { HonestyTag } from "../../disaster/index";
import { AMBER, Chip, figOf, INK, moments, Readout, RED, StampHtml } from "./ui";

type Params = { mode?: string };
const L = 6, GIRTH = 0.115, R = (L * GIRTH) / 2;
const X0 = 0.45, X1 = 1.55; // the torn section, behind the cockpit and forward of the wing
const SEAM_TH = 0.95; // the seam's angle from the top, on the left side (-z)
const YC = R * Math.cos(SEAM_TH);

/** The seam along the left side: a rivet row and the crack line, amber to red. */
const SeamLine: React.FC<{ k: number; crack: number; t: number }> = ({ k, crack, t }) => {
  if (k <= 0) return null;
  const n = 22;
  const pulse = 0.85 + 0.15 * Math.sin(t / 5);
  const col = crack > 0.5 ? RED : AMBER;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const x = X0 + ((X1 - X0) * (i + 0.5)) / n;
        const th = -SEAM_TH;
        return <mesh key={i} position={[x, R * 1.01 * Math.cos(th), R * 1.01 * Math.sin(th)]} material={glow(col, 1.3 * k * pulse)}><sphereGeometry args={[0.018, 8, 6]} /></mesh>;
      })}
      {crack > 0 && (
        <mesh position={[X0 + ((X1 - X0) * crack) / 2, R * 1.012 * Math.cos(-SEAM_TH), R * 1.012 * Math.sin(-SEAM_TH)]} rotation-z={Math.PI / 2} material={glow(RED, 1.6 * pulse)}>
          <cylinderGeometry args={[0.011, 0.011, (X1 - X0) * crack, 6]} />
        </mesh>
      )}
    </group>
  );
};

/** The open cabin under the hole: a floor and rows of seats. */
const Cabin: React.FC = () => (
  <group>
    <mesh position={[(X0 + X1) / 2, -R * 0.32, 0]} material={glow("#2a2f38", 0.05)}><boxGeometry args={[X1 - X0, 0.02, R * 1.8]} /></mesh>
    {Array.from({ length: 8 }, (_, i) => [-1, 1].map((s) => (
      <group key={`${i}${s}`} position={[X0 + 0.08 + i * 0.13, -R * 0.32, s * R * 0.42]}>
        <mesh position={[0, 0.06, 0]} material={glow("#2f5fa8", 0.15)} castShadow><boxGeometry args={[0.07, 0.04, R * 0.62]} /></mesh>
        <mesh position={[-0.035, 0.12, 0]} material={glow("#3b6fc0", 0.15)} castShadow><boxGeometry args={[0.018, 0.13, R * 0.62]} /></mesh>
      </group>
    )))}
  </group>
);

/** Pressure arrows pushing out of the cabin through the seam. */
const Push: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  if (k <= 0) return null;
  return (
    <group>
      {Array.from({ length: 5 }, (_, i) => {
        const x = X0 + 0.12 + i * 0.22;
        const lift = 0.05 * Math.sin(t / 4 + i);
        return (
          <group key={i} position={[x, R + 0.12 + 0.2 * k + lift, -R * 0.3]}>
            <mesh material={glow(RED, 1.2 * k)}><cylinderGeometry args={[0.012, 0.012, 0.16, 6]} /></mesh>
            <mesh position={[0, 0.11, 0]} material={glow(RED, 1.4 * k)}><coneGeometry args={[0.035, 0.07, 10]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

const Sky: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "hook";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);
  const fig = (n: string) => figOf(p, n);

  let peel = 0, fly = 0, stress = 0.75, crack = mode === "hook" ? 0.45 : 0, push = 0, blow = -1, open = false, climb = 0;
  let keys: CamKey[];
  const FIRST: { pos: V3; look: V3 } = { pos: [3.1, 1.7, -4.1], look: [0.7, 0.05, 0] };
  if (mode === "hook") {
    const a = e("Aloha"), r = e("roof");
    keys = [
      { f: 0, ...FIRST, fov: 46 },
      { f: Math.max(1, a - 2), pos: [3.0, 1.65, -3.95], look: [0.72, 0.08, 0], fov: 46 },
      { f: Math.max(a - 1, r - 2), pos: [2.8, 1.5, -3.6], look: [0.75, 0.1, 0], fov: 46 },
      { f: r + 14, pos: [1.6, 0.95, -1.7], look: [1.0, 0.2, 0], fov: 44 },
      { f: end + 10, pos: [1.55, 0.95, -1.62], look: [1.0, 0.2, 0], fov: 44 },
    ];
  } else if (mode === "tear") {
    const u = e("upper"), tr = e("tore"), c = e("cabin"), s = e("sky");
    crack = cue(t, u, 10);
    stress = 0.6 + 0.4 * cue(t, u, 8);
    open = t >= tr;
    peel = cue(t, tr, 6);
    fly = cue(t, tr + 4, 22);
    blow = tr;
    keys = [
      { f: 0, pos: [2.4, 1.3, -2.9], look: [1.0, 0.15, 0], fov: 46 },
      { f: Math.max(1, tr - 2), pos: [2.3, 1.35, -2.8], look: [1.0, 0.18, 0], fov: 46 },
      { f: tr + 12, pos: [1.9, 1.55, -1.6], look: [0.9, 0.3, 0], fov: 44 },
      { f: Math.max(tr + 13, c - 2), pos: [1.85, 1.6, -1.55], look: [0.9, 0.3, 0], fov: 44 },
      { f: c + 14, pos: [1.6, 2.1, -0.9], look: [1.0, 0.0, 0], fov: 46 },
      { f: Math.max(c + 15, s - 2), pos: [1.55, 2.1, -0.85], look: [1.0, 0.0, 0], fov: 46 },
      { f: s + 16, pos: [4.6, 2.6, -5.4], look: [0.3, 0, 0], fov: 46 },
      { f: end + 10, pos: [4.8, 2.7, -5.6], look: [0.3, 0, 0], fov: 46 },
    ];
  } else if (mode === "fail") {
    const j = e("joined"), pr = e("pressure"), b = e("blew"), fl = e("flight");
    stress = 1;
    crack = 0.35 + 0.65 * cue(t, j, 14);
    push = cue(t, pr, 8) * (1 - cue(t, b + 4, 6));
    open = t >= b;
    peel = cue(t, b, 4);
    fly = cue(t, b + 3, 18);
    blow = b;
    keys = [
      { f: 0, pos: [3.4, 0.9, -1.3], look: [1.0, 0.2, 0], fov: 46 },
      { f: Math.max(1, j - 2), pos: [3.3, 0.95, -1.3], look: [1.0, 0.2, 0], fov: 46 },
      { f: j + 12, pos: [1.5, 0.75, -1.35], look: [1.0, 0.25, 0], fov: 44 },
      { f: Math.max(j + 13, b - 2), pos: [1.45, 0.8, -1.3], look: [1.0, 0.25, 0], fov: 44 },
      { f: b + 2, pos: [1.6, 1.2, -1.6], look: [0.9, 0.3, 0], fov: 46 },
      { f: Math.max(b + 3, fl - 2), pos: [1.7, 1.3, -1.8], look: [0.9, 0.3, 0], fov: 46 },
      { f: fl + 16, pos: [6.5, 3.2, -8.0], look: [0, 0, 0], fov: 46 },
      { f: end + 10, pos: [6.8, 3.3, -8.3], look: [0, 0, 0], fov: 46 },
    ];
  } else {
    // loop: the jet whole again, climbing to cruise; it ends on the hook's first framing
    stress = 0.35;
    climb = 1 - cue(t, e("cruise"), Math.max(12, end - e("cruise")));
    keys = [
      { f: 0, pos: [3.6, 1.6, -5.2], look: [0.3, 0, 0], fov: 46 },
      { f: Math.max(1, e("cruise") - 2), pos: [3.8, 1.8, -5.6], look: [0.2, 0, 0], fov: 46 },
      { f: end, ...FIRST, fov: 46 },
      { f: end + 10, ...FIRST, fov: 46 },
    ];
  }
  const debrisK = blow >= 0 ? Math.max(0, Math.min(1, (t - blow) / 50)) : 0;
  const silent = mode === "fail" ? 0.25 * cue(t, 0, 6) * (1 - cue(t, e("joined"), 10)) : 0;
  const altK = mode === "loop" ? cue(t, e("climbed"), 24) : 1;
  return (
    <DisasterStage look="nightGrid" floor={false} dof={0.5} shadowBox={8} light={1.0}
      backdrop={{ top: "#1d4f8c", bottom: "#8fc0ea" }} fog={{ color: "#9cc6ea", near: 14, far: 60 }} vignette={0.4} bloom={0.6}
      overlay={
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <HonestyTag t={t} tag="reconstruction" at={0} />
          {(mode === "hook" || mode === "loop") && <Chip t={t} at={-60} text="APRIL · HILO → HONOLULU" top={300} size={44} />}
          {mode === "hook" && <Chip t={t} at={e("Aloha")} text="ALOHA AIRLINES" top={390} size={54} color={AMBER} border={AMBER} />}
          {mode === "hook" && <Readout x={70} y={490} label="ALTITUDE · FT" k={1} value={countText(fig("alt"), altK)} color={AMBER} t={t} hit={e("roof")} />}
          {mode === "hook" && <Chip t={t} at={e("roof")} text="UPPER SKIN SEAM" top={720} size={46} color={AMBER} border={AMBER} />}
          {mode === "tear" && <Readout x={70} y={300} label="TORN AWAY · FT" k={1} value={countText(fig("len"), 1)} color={RED} t={t} hit={e("tore")} />}
          {mode === "tear" && t >= e("tore") && <StampHtml t={t} at={e("tore")} text="ROOF GONE" x={110} y={560} size={76} />}
          {mode === "tear" && <Chip t={t} at={e("cabin")} text="OPEN CABIN" top={720} size={50} color={INK} border={RED} />}
          {mode === "fail" && <Chip t={t} at={e("cruise")} text="CRACKS JOIN UP" top={300} size={48} color={RED} border={RED} />}
          {mode === "fail" && <Chip t={t} at={e("pressure")} text="CABIN PRESSURE" top={390} size={48} color={AMBER} border={AMBER} />}
          {mode === "fail" && <Readout x={70} y={500} label="FLIGHT ATTENDANT LOST" k={cue(t, e("flight") - 8, 6)} value={countText(fig("toll"), 1)} color={RED} t={t} hit={e("lost")} />}
          {silent > 0 && <AbsoluteFill style={{ background: `rgba(0,0,0,${silent})` }} />}
        </AbsoluteFill>
      }>
      <Camera3D keys={keys} frame={t} drift={0.02} />
      <Focus at={[1.0, 0.2, 0]} range={mode === "fail" || mode === "tear" ? 4 : 8} />
      <directionalLight position={[6, 12, -5]} intensity={1.1} color="#fff6e8" castShadow />
      <ambientLight intensity={0.6} color="#bcd4ec" />
      <group position={[0, -0.6 * climb, 0]}>
        <SkinCut box={{ x: [X0, X1], yAbove: YC }} open={open}>
          <Jet length={L} girth={GIRTH} sweep={25} engines="underWing" perWing={1} tail="conventional" windows={26}
            livery={{ body: "#f4f1ea", belly: "#c9ccd2", tail: "#e07a2b", stripe: "#d0463a", engine: "#dfe2e6" }} />
        </SkinCut>
        {open && <Cabin />}
        <SkinPanel x={[X0, X1]} r={R} half={SEAM_TH} peel={peel} fly={fly} stress={mode === "tear" || mode === "fail" ? stress : mode === "hook" ? 0.6 : 0} color="#f4f1ea" />
        <SeamLine k={mode === "tear" && open ? 0 : stress} crack={crack} t={t} />
        <Push k={push} t={t} />
        {blow >= 0 && t >= blow && <Debris at={[(X0 + X1) / 2, R, 0]} spread={0.3} dir={[-1, 0.7, -0.2]} speed={2.4} size={0.05} count={30} progress={debrisK} seed={`al-${mode}`} />}
      </group>
      <group position={[(-t * 0.05) % 40, 0, 0]}>
        <CloudDeck frame={t} y={-2.6} size={120} cover={0.55} puffs={50} wind={[-0.6, 0.02]} seed="aloha" color="#f7fbff" shade="#a9bfd6" />
      </group>
      <mesh position={[0, -7, 0]} rotation-x={-Math.PI / 2} material={glow("#1b5e8f", 0.15)}><planeGeometry args={[300, 300]} /></mesh>
    </DisasterStage>
  );
};
export default Sky;
