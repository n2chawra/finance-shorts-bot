// Sky (3D, portrait, clay-studio look): the Air Midwest airliner at Charlotte on a grey January morning. Modes
// (params.mode): hook (rolling and lifting off, the elevator on the T-tail already amber, the nose climbing too steeply;
// UNDER LIMIT on the load sheet chip), heavy (on the ramp, the cabin wall fading to show the passengers, the bags in the
// rear hold glowing, the balance marker sliding back past the red limit; real weight and limit plates), climb (side-on
// climbing out, the pilots in the cockpit glass, the elevator dips and stops red, the nose keeps rising), payoff (silent
// roll and drop, then far above the airfield the glow at the hangar, fire engines and rescuers with lamps, the toll on
// the rescue board; on "After" the load sheet board with the FAA's rule), loop (the hook's first framing again).
// Figures only from params.fig.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Camera3D, CloudDeck, Crowd3D, cue, DisasterStage, Focus, glow, Rescuers, type CamKey, type V3 } from "../../three/index";
import { HonestyTag } from "../../disaster/index";
import { Airfield, Beech, FUS } from "./beech";
import Board from "./Board";
import { AMBER, Chip, figOf, GREEN, INK, kitClock, moments, Readout, RED, StampHtml } from "./ui";

type Params = { mode?: string };
const GROUND_Y = 0.52; // the airliner's origin above the runway with its gear down

/** A small attitude dial (HTML): the horizon tips as the nose rises. */
const Attitude: React.FC<{ pitch: number; k: number }> = ({ pitch, k }) => {
  if (k <= 0) return null;
  const off = Math.max(-90, Math.min(90, pitch * 160));
  return (
    <div style={{ position: "absolute", left: 70, top: 720, width: 240, height: 240, borderRadius: 120, overflow: "hidden", border: `6px solid ${INK}`, opacity: Math.min(1, k * 2), background: "#5a3b22" }}>
      <div style={{ position: "absolute", left: -60, top: -60 + 120 + off - 180, width: 360, height: 180, background: "#3d7ab8" }} />
      <div style={{ position: "absolute", left: 50, top: 116, width: 140, height: 8, background: AMBER }} />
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

  // the boarding and tail beats open on the ramp in 3D, then cut to their diagram
  if (mode === "boarding" && t >= e("averages") - 4) return <Board {...p} mode="sheet" from={e("averages") - 4} />;
  if (mode === "tail" && t >= e("maintenance")) return <Board {...p} mode="cable" from={e("maintenance")} />;
  // the payoff hands over to the load sheet board on "After"
  if (mode === "payoff" && t >= e("Afterwards")) return <Board {...p} mode="rule" />;

  const ground = mode === "payoff" && t >= e("hangar");
  let pitch = 0, roll = 0, alt = 0, roll0 = 0, elev = 0, tailHot = 0.45, stall = 0, see = 0, bags = 0, gear = 1;
  let keys: CamKey[];
  if (mode === "hook" || mode === "loop") {
    // rolling down the runway; the hook rotates and lifts off, the loop stays on the roll for the first frame
    roll0 = mode === "hook" ? t * 0.09 : -(end - t) * 0.09;
    if (mode === "hook") {
      pitch = 0.16 * cue(t, e("plane"), 14);
      alt = 0.5 * cue(t, e("limit"), 30);
    }
    keys = mode === "hook" ? [
      { f: 0, pos: [5.8, 2.1, 5.6], look: [0.2, 0.45, 0], fov: 46 },
      { f: end + 10, pos: [5.4, 2.0, 5.2], look: [0.1, 0.65, 0], fov: 46 },
    ] : [
      { f: 0, pos: [6.1, 2.1, 5.9], look: [0.2, 0.45, 0], fov: 46 },
      { f: end + 10, pos: [5.8, 2.1, 5.6], look: [0.2, 0.45, 0], fov: 46 },
    ];
  } else if (mode === "rise") {
    // the hook continued: off the runway, the nose climbing too steeply, the elevator amber
    roll0 = 4 + t * 0.09;
    pitch = 0.18 + 0.2 * cue(t, e("nose"), 24) + 0.12 * cue(t, e("down"), 24);
    alt = 0.6 + 1.6 * cue(t, 0, Math.max(30, end));
    tailHot = 0.5 + 0.25 * cue(t, e("nose"), 12);
    const n = e("nose"), r = e("down");
    keys = [
      { f: 0, pos: [3.0, 1.4, 5.8], look: [0, 1.3, 0], fov: 46 },
      { f: Math.max(1, n - 4), pos: [2.6, 1.5, 5.4], look: [-0.4, 1.5, 0], fov: 46 },
      { f: n + 16, pos: [-1.6, 2.6, 3.0], look: [-2.3, 2.2, 0], fov: 44 },
      { f: Math.max(n + 17, r - 2), pos: [-1.5, 2.8, 2.9], look: [-2.2, 2.5, 0], fov: 44 },
      { f: r + 18, pos: [3.4, 1.0, 7.4], look: [0, 2.0, 0], fov: 48 },
      { f: end + 10, pos: [3.3, 1.0, 7.5], look: [0, 2.2, 0], fov: 48 },
    ];
  } else if (mode === "boarding" || mode === "tail") {
    tailHot = mode === "tail" ? 0.3 + 0.4 * cue(t, e("second"), 10) : 0.15;
    bags = 0;
    keys = mode === "boarding" ? [
      { f: 0, pos: [4.2, 1.7, 6.2], look: [-0.4, 0.4, 0.8], fov: 46 },
      { f: Math.max(1, e("bags") - 4), pos: [3.9, 1.7, 5.9], look: [-0.5, 0.4, 0.8], fov: 46 },
      { f: e("bags") + 16, pos: [0.2, 1.3, 4.6], look: [-1.6, 0.3, 1.0], fov: 46 },
      { f: end + 10, pos: [0.1, 1.3, 4.5], look: [-1.65, 0.3, 1.0], fov: 46 },
    ] : [
      { f: 0, pos: [1.2, 1.6, 5.4], look: [-1.4, 1.2, 0], fov: 46 },
      { f: Math.max(1, e("second") - 4), pos: [0.6, 1.7, 4.6], look: [-1.8, 1.4, 0], fov: 46 },
      { f: e("second") + 16, pos: [-1.0, 2.2, 2.6], look: [-2.4, 1.85, 0], fov: 44 },
      { f: end + 10, pos: [-1.05, 2.25, 2.5], look: [-2.4, 1.9, 0], fov: 44 },
    ];
  } else if (mode === "heavy") {
    see = cue(t, e("really"), 14);
    bags = cue(t, e("limit"), 30);
    tailHot = 0.2;
    keys = [
      { f: 0, pos: [3.4, 2.8, 6.2], look: [-0.5, 0.35, 0], fov: 46 },
      { f: Math.max(1, e("tail") - 4), pos: [3.1, 2.7, 5.8], look: [-0.6, 0.35, 0], fov: 46 },
      { f: e("tail") + 18, pos: [-0.4, 1.1, 3.4], look: [-1.2, 0.5, 0], fov: 44 },
      { f: end + 10, pos: [-0.5, 1.1, 3.3], look: [-1.25, 0.5, 0], fov: 44 },
    ];
  } else if (mode === "climb") {
    gear = 1 - cue(t, 0, 40);
    alt = 4;
    pitch = 0.3 + 0.2 * cue(t, e("rose"), 20) + 0.12 * cue(t, e("kept"), 30);
    elev = 0.12 * cue(t, e("pushed"), 8);
    tailHot = 0.7 + 0.3 * cue(t, e("pushed"), 8);
    stall = 0.6 * cue(t, e("kept"), 24);
    const ck = Math.cos(0.5), sk = Math.sin(0.5);
    const nose: V3 = [1.8 * ck, GROUND_Y + 4 + 1.8 * sk + 0.05, 0];
    keys = [
      { f: 0, pos: [2.5, 7.4, 9.0], look: [0, 4.4, 0], fov: 48 },
      { f: Math.max(1, e("pilots") - 4), pos: [2.4, 7.2, 8.4], look: [0, 4.6, 0], fov: 48 },
      { f: e("pilots") + 16, pos: [nose[0] + 1.6, nose[1] + 0.2, 1.9], look: [nose[0] - 0.4, nose[1] - 0.2, 0], fov: 42 },
      { f: Math.max(e("pilots") + 17, e("kept") - 4), pos: [nose[0] + 1.65, nose[1] + 0.25, 1.85], look: [nose[0] - 0.4, nose[1] - 0.2, 0], fov: 42 },
      { f: e("kept") + 20, pos: [2.0, 7.0, 7.6], look: [0, 4.6, 0], fov: 48 },
      { f: end + 10, pos: [2.0, 7.0, 7.8], look: [0, 4.6, 0], fov: 48 },
    ];
  } else {
    // payoff: the silent roll and drop, then far above the airfield
    gear = 0; alt = 5; tailHot = 1; stall = 1;
    pitch = 0.62 - 0.9 * cue(t, e("stalled") + 6, 24);
    roll = 0.9 * cue(t, e("stalled"), 20);
    const hs = e("hangar"), ab = e("aboard");
    keys = [
      { f: 0, pos: [-3.5, 5.6, 8.5], look: [0, 5.0, 0], fov: 48 },
      { f: Math.max(1, hs - 1), pos: [-4.2, 5.8, 9.4], look: [0, 3.5, 0], fov: 48 },
      { f: hs, pos: [20, 16, 24], look: [40, 0, -14], fov: 48 },
      { f: Math.max(hs + 1, ab - 4), pos: [23, 13, 22], look: [40, 0, -14], fov: 48 },
      { f: ab + 20, pos: [36, 3.2, 2.5], look: [40, 1.2, -10], fov: 48 },
      { f: end + 10, pos: [36.5, 3.0, 2.0], look: [40, 1.2, -10], fov: 48 },
    ];
  }
  const fall = mode === "payoff" && !ground ? -2.5 * cue(t, e("stalled") + 8, 30, (x) => x * x) : 0;
  const glowK = ground ? cue(t, e("hangar"), 24) : 0;
  const rescueAt = ground ? e("aboard") : 1e9;
  const silent = mode === "payoff" && !ground ? 0.35 * cue(t, e("stalled"), 10) : 0;
  // the balance marker under the fuselage (heavy): from the wing to past the red limit
  const cg = mode === "heavy" ? 0.2 - 0.85 * cue(t, e("tail"), 20) : 0;
  return (
    <DisasterStage look="clay" floor={false} dof={0.6} shadowBox={30} light={0.85}
      backdrop={{ top: "#8d98a3", bottom: "#c9ced2" }} fog={{ color: "#aeb6bd", near: ground ? 30 : 14, far: ground ? 120 : 70 }} vignette={0.45} bloom={0.6}
      overlay={
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <HonestyTag t={t} tag="reconstruction" at={0} />
          {(mode === "hook" || mode === "loop") && <Chip t={t} at={-60} text="JANUARY · CHARLOTTE, NC" top={300} size={44} />}
          {(mode === "hook" || mode === "loop") && <Chip t={t} at={-80} text="LOAD SHEET: UNDER LIMIT ✓" top={390} size={44} color={GREEN} border={GREEN} />}
          {mode === "hook" && <Chip t={t} at={e("Air")} text="AIR MIDWEST" top={480} size={54} color={AMBER} border={AMBER} />}
          {mode === "rise" && <Chip t={t} at={-60} text="AIR MIDWEST · CHARLOTTE" top={300} size={44} color={AMBER} border={AMBER} />}
          {mode === "rise" && t >= e("down") && <StampHtml t={t} at={e("down")} text="NOSE UP" x={120} y={420} size={80} />}
          {mode === "heavy" && <Readout x={70} y={300} label="REAL WEIGHT · LB" k={cue(t, e("weighed") - 6, 6)} value={countText(fig("real"), cue(t, e("weighed") - 6, 12))} color={RED} />}
          {mode === "boarding" && <Chip t={t} at={e("Why")} text="WHY DID IT SAY FINE?" top={300} size={46} color={INK} border={AMBER} />}
          {mode === "boarding" && t >= e("weighed") && <StampHtml t={t} at={e("weighed")} text="NOT WEIGHED" x={110} y={420} size={70} />}
          {mode === "tail" && <Chip t={t} at={e("inside")} text="INSIDE THE TAIL" top={300} size={46} color={INK} border={AMBER} />}
          {mode === "tail" && t >= e("second") && <StampHtml t={t} at={e("second")} text="SECOND ERROR" x={110} y={420} size={70} />}
          {mode === "heavy" && t >= e("over") && <StampHtml t={t} at={e("over")} text="OVER THE LIMIT" x={110} y={560} size={70} />}
          {mode === "heavy" && <Chip t={t} at={e("tail")} text="TOO FAR BACK" top={780} size={52} color={RED} border={RED} />}
          {mode === "climb" && <Attitude pitch={pitch} k={cue(t, e("Both"), 8) * (1 - cue(t, e("pilots"), 6))} />}
          {mode === "climb" && <Chip t={t} at={e("met")} text="BOTH ERRORS MEET" top={300} size={46} color={RED} border={RED} />}
          {mode === "climb" && <Chip t={t} at={e("pilots")} text="PILOTS PUSH: NOSE DOWN" top={390} size={46} color={GREEN} border={GREEN} />}
          {mode === "climb" && t >= e("kept") && <StampHtml t={t} at={e("kept")} text="STILL RISING" x={340} y={520} size={70} />}
          {mode === "payoff" && !ground && <Chip t={t} at={e("stalled")} text="THE WING STALLS" top={300} size={56} color={RED} border={RED} />}
          {ground && <Chip t={t} at={e("hangar")} text="MAINTENANCE HANGAR" top={300} size={46} color={INK} border={AMBER} />}
          {ground && <Readout x={70} y={400} label="RESCUE BOARD · ABOARD KILLED" k={cue(t, e("aboard") - 8, 6)} value={countText(fig("toll"), 1)} />}
          {silent > 0 && <AbsoluteFill style={{ background: `rgba(0,0,0,${silent})` }} />}
        </AbsoluteFill>
      }>
      <Camera3D keys={keys} frame={t} drift={0.02} />
      <Focus at={ground ? [40, 1, -12] : mode === "heavy" ? [-0.6, 0.4, 0] : [0, alt + GROUND_Y, 0]} range={ground ? 40 : 6} />
      <directionalLight position={[10, 30, 12]} intensity={ground ? 0.5 : 0.9} color="#e8ecef" castShadow />
      <ambientLight intensity={0.55} color="#b8c2cc" />
      {!ground && <Beech position={[0, GROUND_Y + alt + fall, 0]} pitch={pitch} roll={roll} frame={t} prop={0.9} gear={gear} elev={elev} tailHot={tailHot} stall={stall} see={see} bags={bags} />}
      {!ground && <CloudDeck frame={t} y={GROUND_Y + alt + (mode === "climb" ? 5.5 : mode === "payoff" ? 3.0 : 4.2)} size={160} cover={0.88} puffs={60} wind={[-0.2, 0.02]} seed="overcast" />}
      {mode === "heavy" && (
        <group position={[0, GROUND_Y - FUS.R - 0.28, 0.35]}>
          <mesh position={[-0.2, 0, 0]} material={glow(RED, 1.2)}><boxGeometry args={[0.025, 0.22, 0.025]} /></mesh>
          <mesh position={[cg, 0, 0]} rotation-z={Math.PI} material={glow(cg < -0.2 ? RED : AMBER, 1.4)}><coneGeometry args={[0.07, 0.16, 3]} /></mesh>
        </group>
      )}
      {mode === "boarding" && (
        <group>
          <Crowd3D count={9} area={[2.4, 0.5]} height={0.3} seed="am-board" position={[1.6 - 1.0 * cue(t, e("passengers"), 60), 0.005, 1.5]} />
          <group position={[-1.9, 0, 1.0]}>
            <mesh position={[0, 0.16, 0]} material={glow(t >= e("bags") ? AMBER : "#5c656e", t >= e("bags") ? 0.6 : 0.2)}><boxGeometry args={[0.9, 0.06, 0.5]} /></mesh>
            {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-0.3 + (i % 3) * 0.3, 0.26 + Math.floor(i / 3) * 0.14, 0]} material={glow(t >= e("bags") + i * 2 ? AMBER : "#6b5640", t >= e("bags") + i * 2 ? 0.7 : 0.25)}><boxGeometry args={[0.22, 0.12, 0.3]} /></mesh>)}
          </group>
        </group>
      )}
      <group position={[ground ? 0 : -roll0, ground ? 0 : -alt * 0 + (mode === "climb" || mode === "payoff" ? -2 : 0), 0]}>
        <Airfield frame={t} glowK={glowK} engines={ground ? cue(t, rescueAt, 30) : 0} />
        {ground && <Rescuers position={[40, 0, -8.5]} spots={[[-1.4, 0, 0.2], [-0.5, 0, -0.3], [0.5, 0, 0.3], [1.4, 0, -0.1]]} height={0.42} enterAt={K(rescueAt)} enterFrom={-4} lamps />}
      </group>
    </DisasterStage>
  );
};
export default Sky;
