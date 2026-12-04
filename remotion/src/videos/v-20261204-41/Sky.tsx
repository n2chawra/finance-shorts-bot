// Sky (3D, portrait, a hazy Georgia afternoon in the clay look): the twin turboprop and the hayfield. Modes
// (params.mode): hook (beside the climbing plane, push in to the left propeller, the amber blade tears away and
// tumbles clear, touching nothing), shake (behind the left wing: the unbalanced engine shakes and its housing bends
// down and out), drag (ahead of the wing: air streaks pile against the bent engine, a drag arrow, the lift arrow
// shrinks as the streaks over the wing break up), sink (behind and above as the plane sinks toward the farms),
// field (the plane low over the trees, then far off in the hayfield with smoke, fire engines and rescuers; the toll
// on the rescue board), loop (the hook's first framing, the whole propeller turning, one root amber).
// Figures only from params.fig.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Camera3D, cue, DisasterStage, Focus, Rescuers, glow, type CamKey, type V3 } from "../../three/index";
import { HonestyTag } from "../../disaster/index";
import { Airflow, Brasilia, Farmland, FireEngine, ForceArrow, Hayfield, LooseBlade, Sparks } from "./emb120";
import { AMBER, Chip, figOf, GREEN, INK, kitClock, moments, Readout, RED, StampHtml } from "./ui";

type Params = { mode?: string };
const HUB: V3 = [0.85, -0.02, -0.95];

/** An altitude tape with no numbers: ticks sliding up as the plane sinks, a red arrow pointing down. */
const SinkTape: React.FC<{ t: number; k: number; rate: number }> = ({ t, k, rate }) => {
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 70, top: 470, width: 200, height: 420, opacity: Math.min(1, k * 2), background: "rgba(8,12,18,0.86)", border: `4px solid ${AMBER}`, borderRadius: 8, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 14, top: 8, fontFamily: "'Courier Prime', monospace", fontWeight: 700, fontSize: 44, color: INK }}>ALT</div>
      {Array.from({ length: 12 }, (_, i) => {
        const y = ((i * 46 - t * rate) % 552 + 552) % 552 - 40;
        return <div key={i} style={{ position: "absolute", left: 20, top: 70 + y * 0.6, width: i % 2 ? 50 : 90, height: 6, background: INK, opacity: 0.8 }} />;
      })}
      <div style={{ position: "absolute", right: 18, top: 180, fontSize: 90, lineHeight: 1, color: RED, transform: `translateY(${(t % 20) * 1.5}px)` }}>▼</div>
    </div>
  );
};

const Sky: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const K = kitClock(p, useCurrentFrame());
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "hook";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);
  const fig = (n: string) => figOf(p, n);

  let pitch = 0.08, roll = 0, yaw = 0, lost = true, hot = 0, shake = 0, bent = 0, posY = 0;
  let keys: CamKey[] = [];
  let farmY = -9;
  const ground = mode === "field" && t >= e("field");
  if (mode === "hook" || mode === "loop") {
    lost = mode === "hook" && t >= e("blade");
    hot = mode === "hook" ? 0.45 + 0.45 * cue(t, e("lost"), 10) : 0.5 * cue(t, e("crack"), 12);
    if (mode === "hook") { pitch = 0.1; shake = 0.25 * cue(t, e("propeller"), 6) + 0.2 * cue(t, e("blade"), 6); }
    keys = mode === "hook" ? [
      { f: 0, pos: [3.4, 0.8, -4.6], look: [0, 0, -0.2], fov: 46 },
      { f: Math.max(1, e("lost") - 2), pos: [3.3, 0.78, -4.45], look: [0.1, 0, -0.3], fov: 46 },
      { f: e("lost") + 14, pos: [2.9, 0.55, -3.4], look: [0.75, 0.05, -1.05], fov: 44 },
      { f: end + 10, pos: [2.75, 0.55, -3.3], look: [0.6, 0.12, -1.1], fov: 44 },
    ] : [
      { f: 0, pos: [4.0, 0.9, -5.3], look: [0, 0, -0.2], fov: 46 },
      { f: Math.max(1, e("crack") - 2), pos: [3.8, 0.88, -5.0], look: [0, 0, -0.2], fov: 46 },
      { f: e("crack") + 14, pos: [2.8, 0.5, -3.6], look: [0.7, 0, -0.95], fov: 44 },
      { f: Math.max(e("crack") + 15, e("blade") - 2), pos: [2.7, 0.5, -3.5], look: [0.7, 0, -0.95], fov: 44 },
      { f: e("blade") + 12, pos: [3.4, 0.8, -4.6], look: [0, 0, -0.2], fov: 46 },
      { f: end + 10, pos: [3.4, 0.8, -4.6], look: [0, 0, -0.2], fov: 46 },
    ];
  } else if (mode === "shake") {
    shake = 0.35 + 0.65 * cue(t, e("shook"), 8);
    bent = cue(t, e("bent"), 16);
    keys = [
      { f: 0, pos: [-3.4, 1.4, -4.6], look: [0.2, 0, -0.9], fov: 46 },
      { f: Math.max(1, e("nothing")), pos: [-3.2, 1.35, -4.4], look: [0.2, 0, -0.9], fov: 46 },
      { f: e("nothing") + 18, pos: [2.0, 0.75, -4.0], look: [0.4, -0.05, -1.0], fov: 44 },
      { f: Math.max(e("nothing") + 19, e("bent") - 3), pos: [1.95, 0.74, -3.9], look: [0.4, -0.05, -1.0], fov: 44 },
      { f: e("bent") + 14, pos: [1.5, 0.6, -3.3], look: [0.4, -0.1, -1.0], fov: 44 },
      { f: end + 10, pos: [1.45, 0.6, -3.25], look: [0.4, -0.12, -1.0], fov: 44 },
    ];
  } else if (mode === "drag") {
    shake = 0.4; bent = 0.85;
    keys = [
      { f: 0, pos: [4.2, 0.9, -3.6], look: [0, 0, -1.0], fov: 46 },
      { f: Math.max(1, e("wind") - 2), pos: [4.0, 0.88, -3.5], look: [0, 0, -1.0], fov: 46 },
      { f: e("wind") + 16, pos: [2.4, 0.55, -2.4], look: [0.2, 0, -1.0], fov: 44 },
      { f: Math.max(e("wind") + 17, e("spoiled") - 2), pos: [2.3, 0.6, -2.35], look: [0.1, 0, -1.0], fov: 44 },
      { f: e("spoiled") + 16, pos: [1.3, 0.85, -2.0], look: [-0.3, 0, -1.3], fov: 42 },
      { f: end + 10, pos: [1.2, 0.85, -1.95], look: [-0.35, 0, -1.35], fov: 42 },
    ];
  } else if (mode === "sink") {
    shake = 0.3; bent = 0.85; yaw = 0.12; pitch = 0.02; roll = -0.08;
    posY = -2.6 * cue(t, e("hold"), 50, (x) => x);
    farmY = -16;
    keys = [
      { f: 0, pos: [-7, 3.2, -6], look: [0, 0, 0], fov: 48 },
      { f: Math.max(1, e("hold") - 2), pos: [-6.6, 3.0, -5.6], look: [0, 0, -0.2], fov: 48 },
      { f: e("hold") + 16, pos: [-3.6, 1.4, -3.2], look: [0.2, 0, -0.6], fov: 46 },
      { f: Math.max(e("hold") + 17, e("height") - 2), pos: [-3.4, 1.0, -3.0], look: [0.2, -1.2, -0.6], fov: 46 },
      { f: e("height") + 18, pos: [-12, 5, -12], look: [2, -10, 2], fov: 50 },
      { f: end + 10, pos: [-12.5, 5, -12.5], look: [2, -10.5, 2], fov: 50 },
    ];
  } else {
    // field: the plane low over the trees, then cut to the hayfield with the plane far off
    bent = 0.85; pitch = 0.12;
    keys = ground ? [
      { f: e("field"), pos: [-2, 1.5, 10], look: [12, 0.6, -10], fov: 46 },
      { f: Math.max(e("field") + 1, e("died") - 2), pos: [-1.2, 1.45, 9], look: [12, 0.6, -10], fov: 46 },
      { f: e("died") + 14, pos: [2.5, 1.6, 4.5], look: [12, 0.6, -10], fov: 44 },
      { f: end + 10, pos: [2.7, 1.6, 4.3], look: [12, 0.6, -10], fov: 44 },
    ] : [
      { f: 0, pos: [-1.5, 1.4, 0.5], look: [-2, 2.2, -7], fov: 48 },
      { f: end + 10, pos: [-1.2, 1.4, 0.3], look: [-0.5, 2.0, -7], fov: 48 },
    ];
  }
  const air = !(mode === "field" && ground);
  const fieldPlane: V3 = [-3.5 + 0.05 * t, 2.6 - 0.02 * t, -7];
  const fly = mode !== "field";
  const silentDip = mode === "hook" ? 0.25 * (cue(t, e("blade") - 8, 6) - cue(t, e("blade") + 2, 4)) : 0;
  return (
    <DisasterStage look="clay" floor={false} dof={0.7} shadowBox={30} light={0.95}
      backdrop={{ top: "#7fa6c8", bottom: "#e9dfc8" }} fog={{ color: "#d9d3c2", near: 30, far: 220 }} vignette={0.4} bloom={0.6}
      overlay={
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <HonestyTag t={t} tag="reconstruction" at={0} />
          {(mode === "hook" || mode === "loop") && <Chip t={t} at={-60} text="AUGUST · OVER WEST GEORGIA" top={300} size={44} />}
          {mode === "hook" && <Readout x={70} y={400} label="CLIMBING · FEET" k={1} value={countText(fig("alt"), 1)} color={AMBER} size={90} t={t} hit={e("blade")} />}
          {mode === "hook" && <Chip t={t} at={e("Atlantic")} text="ATLANTIC SOUTHEAST" top={620} size={50} color={AMBER} border={AMBER} hit={e("Atlantic")} />}
          {mode === "shake" && <Chip t={t} at={e("nothing")} text="HIT NOTHING" top={560} size={48} color={RED} border={RED} />}
          {mode === "loop" && <Chip t={t} at={e("crack")} text="ONE HIDDEN CRACK" top={400} size={50} color={AMBER} border={AMBER} hit={e("blade")} />}
          {mode === "shake" && <Readout x={70} y={300} label="ALTIMETER · FEET" k={1} value={countText(fig("alt"), 1)} color={AMBER} size={90} t={t} hit={e("feet")} />}
          {mode === "shake" && <Chip t={t} at={e("engine")} text="OUT OF BALANCE" top={650} hit={e("shook")} size={48} color={AMBER} border={AMBER} />}
          {mode === "shake" && t >= e("housing") && <StampHtml t={t} at={e("housing")} text="HOUSING BENT" x={110} y={760} size={76} />}
          {mode === "drag" && <Chip t={t} at={e("wall")} text="A WALL IN THE WIND" top={300} size={48} color={AMBER} border={AMBER} />}
          {mode === "drag" && <Chip t={t} at={e("wall")} text="DRAG" top={390} size={52} color={RED} border={RED} />}
          {mode === "drag" && <Chip t={t} at={e("wing")} text="LIFT LOST" top={480} size={52} color={GREEN} border={GREEN} hit={e("wing")} />}
          {mode === "sink" && <Chip t={t} at={e("hold")} text="CAN'T HOLD HEIGHT" top={300} size={48} color={RED} border={RED} hit={e("height")} />}
          {mode === "sink" && <SinkTape t={t} k={cue(t, e("plane"), 8)} rate={3} />}
          {mode === "sink" && <Chip t={t} at={e("height")} text="WEST GEORGIA" top={930} size={48} hit={e("height")} />}
          {ground && <Chip t={t} at={e("field")} text="A FIELD NEAR CARROLLTON" top={300} size={46} />}
          {ground && <Readout x={70} y={400} label="RESCUE BOARD · ABOARD" k={cue(t, e("Of") - 4, 6)} value={countText(fig("aboard"), 1)} color={AMBER} size={90} t={t} hit={e("aboard")} />}
          {ground && <Readout x={70} y={640} label="DIED" k={cue(t, e("died") - 6, 6)} value={countText(fig("died"), 1)} color={RED} size={90} t={t} hit={e("died")} />}
          {silentDip > 0 && <AbsoluteFill style={{ background: `rgba(0,0,0,${silentDip})` }} />}
        </AbsoluteFill>
      }>
      <Camera3D keys={keys} frame={t} drift={0.02} />
      <Focus at={ground ? [12, 0.5, -10] : mode === "field" ? fieldPlane : mode === "sink" ? [0, posY, 0] : [0.4, 0, -0.9]} range={ground ? 30 : 8} />
      <directionalLight position={[10, 30, -8]} intensity={1.1} color="#fff2dc" castShadow />
      <ambientLight intensity={0.55} color="#cfd8e2" />
      {fly && <Brasilia position={[0, posY, 0]} pitch={pitch} roll={roll} yaw={yaw} frame={t} lost={lost} hot={hot} shake={shake} bent={bent} />}
      {fly && <group position={[-0.08 * t, 0, 0]}><Farmland y={farmY} /></group>}
      {mode === "hook" && <LooseBlade from={[HUB[0], HUB[1] + 0.25, HUB[2] - 0.05]} u={t - e("blade")} dir={[-0.035, 0.03, -0.025]} />}
      {mode === "shake" && t < e("engine") && <LooseBlade from={[-1.2, 0.9, -2.6]} u={t + 30} dir={[-0.06, 0.02, -0.05]} />}
      {mode === "hook" && <Sparks frame={t} at={e("blade")} pos={HUB} />}
      {mode === "drag" && <Airflow frame={t} k={cue(t, e("wind"), 8)} spoil={cue(t, e("spoiled"), 10)} />}
      {mode === "drag" && <ForceArrow at={[-0.2, 0.05, -0.95]} rot={[0, 0, Math.PI / 2]} len={1.3 * cue(t, e("wall"), 12)} color="#ff3b30" />}
      {mode === "drag" && <ForceArrow at={[0.1, 0.05, -1.7]} rot={[0, 0, 0]} len={(0.7 - 0.55 * cue(t, e("wing"), 14)) * cue(t, e("spoiled") - 10, 8)} color="#3dff9a" />}
      {(mode === "sink" || mode === "drag" || mode === "shake") && Array.from({ length: 10 }, (_, i) => {
        const life = ((t * 0.6 + i * 12) % 120) / 120;
        return <mesh key={i} position={[0.1 - life * 4, posY - 0.05 + life * 0.3, -0.95]} material={glow("#7d7f84", 0.25 * (1 - life))}><sphereGeometry args={[0.08 + life * 0.3, 8, 6]} /></mesh>;
      })}
      {mode === "field" && !ground && <Brasilia position={fieldPlane} pitch={pitch} frame={t} lost bent={bent} />}
      {mode === "field" && <Hayfield frame={t} smoke={ground ? 1 : 0} />}
      {ground && [[8, -6, 0.6], [10, -3, 0.2], [6, -2, -0.3]].map(([x, z, r], i) => (
        <FireEngine key={i} position={[x! - 6 * (1 - cue(t, e("field") + i * 6, 40)), 0, z!]} rot={r} frame={t} phase={i * 5} />
      ))}
      {ground && <Rescuers position={[4, 0, 0]} spots={[[-1.2, 0, 0.2], [-0.4, 0, -0.3], [0.5, 0, 0.3], [1.3, 0, -0.1]]} height={0.42} enterAt={K(e("Of") - 6)} enterFrom={-4} lamps />}
    </DisasterStage>
  );
};
export default Sky;
