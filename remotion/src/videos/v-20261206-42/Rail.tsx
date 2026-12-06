// Rail (3D, portrait, daylight over the north German fields): the ICE express. Modes (params.mode):
//   hook    medium beside the first coach's front wheels at speed, one wheel's rim already amber; push in close on it;
//   tyre    low beside that bogie: the rim goes red, snaps with sparks and unwinds, the broken tyre flapping;
//   switch  the line at Eschede: the loose tyre catches the switch, the distance board, the road bridge ahead, the
//           coaches swing off the track into the bridge's pier (sub-boom), dust, the bridge sags;
//   loop    beside the express again with solid steel wheels, ending on the hook's first framing.
// In hook, tyre and loop the train stands still and the world scrolls past (track, poles, trees); in switch the
// train runs into the static scene.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Camera3D, cue, Debris, DisasterStage, Focus, GirderBridge, glow, Rescuers, Smoke, Track, Train, type CamKey, type CarPose, type V3 } from "../../three/index";
import { HonestyTag } from "../../disaster/index";
import { AMBER, Chip, figOf, INK, kitClock, moments, Readout, RED, StampHtml } from "./ui";

type Params = { mode?: string };
const CARS = 6, CAR_LEN = 3.2, GAP = 0.16, TRAIN_Y = 0.08;
const LIVERY = { body: "#f3f4f2", stripe: "#d0202a", window: "#1c2530", roof: "#c9cdd1", nose: "#f3f4f2" };
// the first coach's front wheel on the +z side (train origin at the power car)
const WX = -(CAR_LEN + GAP) + CAR_LEN * 0.33 + 0.2, WY = 0.1 + TRAIN_Y, WZ = 0.226;
const BRIDGE_X = 6;

/** The wheel's tyre ring drawn over the kit's wheel: amber to red; `broken` opens it and swings the loose end. */
const Tyre: React.FC<{ at: V3; heat: number; broken: number; t: number; solid?: boolean; squash?: number }> = ({ at, heat, broken, t, solid, squash = 0 }) => {
  const col = solid ? "#b9c0c8" : heat > 0.7 ? RED : AMBER;
  const arc = Math.PI * 2 * (1 - 0.35 * broken);
  const spin = -t * 0.9;
  return (
    <group position={at} scale={[1 + 0.14 * squash, 1 - 0.22 * squash, 1]}>
      {squash > 0.2 && <mesh position={[0, -0.112, 0.02]} material={glow(RED, 2 * squash)}><boxGeometry args={[0.09, 0.012, 0.03]} /></mesh>}
      <mesh rotation-z={spin} material={glow(col, solid ? 0.05 : 0.4 + 1.2 * heat)}><torusGeometry args={[0.104, 0.014, 8, 40, arc]} /></mesh>
      {broken > 0 && (
        <mesh position={[0.05, -0.1, 0.01]} rotation-z={-0.4 + 0.5 * Math.sin(t / 2.5)} material={glow(RED, 1.2)}>
          <boxGeometry args={[0.32 * broken, 0.018, 0.02]} />
        </mesh>
      )}
    </group>
  );
};

/** Trees, catenary poles and fields that scroll past at `shift` (world units). */
const Country: React.FC<{ shift: number }> = ({ shift }) => {
  const wrap = (x: number, span: number) => ((((x - shift) % span) + span) % span) - span / 2;
  return (
    <group>
      <mesh position={[0, -0.01, 0]} rotation-x={-Math.PI / 2} material={glow("#3f6b2a", 0.02)}><planeGeometry args={[400, 400]} /></mesh>
      <mesh position={[0, 0.0, 0]} rotation-x={-Math.PI / 2} material={glow("#5b544c", 0.02)}><planeGeometry args={[400, 1.4]} /></mesh>
      {Array.from({ length: 14 }, (_, i) => {
        const x = wrap(i * 6, 84);
        return (
          <group key={`p${i}`} position={[x, 0, -1.05]}>
            <mesh position={[0, 1.2, 0]} material={glow("#6b7178", 0.05)}><cylinderGeometry args={[0.04, 0.05, 2.4, 8]} /></mesh>
            <mesh position={[0, 2.25, 0.5]} material={glow("#6b7178", 0.05)}><boxGeometry args={[0.05, 0.05, 1.1]} /></mesh>
          </group>
        );
      })}
      <mesh position={[0, 2.2, 0]} rotation-z={Math.PI / 2} material={glow("#2b2f33", 0.05)}><cylinderGeometry args={[0.008, 0.008, 400, 4]} /></mesh>
      {Array.from({ length: 40 }, (_, i) => {
        const side = i % 2 ? 1 : -1;
        const x = wrap(i * 4.1, 164);
        const z = side * (4 + (i % 5) * 2.2);
        const h = 1.2 + (i % 3) * 0.5;
        return (
          <group key={`t${i}`} position={[x, 0, z]}>
            <mesh position={[0, h * 0.25, 0]} material={glow("#5a3d26", 0.05)}><cylinderGeometry args={[0.06, 0.08, h * 0.5, 6]} /></mesh>
            <mesh position={[0, h * 0.75, 0]} material={glow(i % 4 ? "#2f6b2a" : "#3c7d32", 0.08)}><coneGeometry args={[0.5, h, 8]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

/** Each vehicle's pose as it leaves the line at the switch (k 0..1), swinging toward the pier side (+z). */
function derail(k: number, t: number): CarPose[] {
  return Array.from({ length: CARS + 1 }, (_, i) => {
    if (i === 0) return {};
    const ki = Math.max(0, Math.min(1, k * 1.4 - (i - 1) * 0.1));
    const e = ki * ki * (3 - 2 * ki);
    const sway = Math.sin(t / 5 + i) * 0.02 * ki;
    return { dz: e * (i === 1 ? 0.45 : 1.0 + 0.5 * (i % 2)), yaw: e * (i % 2 ? -0.7 : 0.6), roll: e * 0.25 + sway, dx: -e * 0.9 * (i - 1), dy: i > 2 ? -0.05 * e : 0 };
  });
}

const Rail: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const K = kitClock(p, useCurrentFrame());
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "hook";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);
  const fig = (n: string) => figOf(p, n);
  const wheel: V3 = [WX, WY, WZ];

  const FIRST = { pos: [WX + 1.6, 0.75, 2.6] as V3, look: [WX - 0.3, 0.35, 0] as V3 };
  let keys: CamKey[];
  let switchX = -1.5, squash = 0, heat = 0.45, broken = 0, trainX = 0, poses: CarPose[] = [], scroll = 0.16 * t, sag = 0, dust = 0, sparkAt = -1;
  const scene = mode === "switch";
  if (mode === "hook") {
    const w = e("wheels");
    heat = 0.5 + 0.15 * cue(t, e("rubber"), 10);
    keys = [
      { f: 0, ...FIRST, fov: 46 },
      { f: Math.max(1, w - 2), pos: [WX + 1.4, 0.68, 2.3], look: [WX - 0.2, 0.32, 0], fov: 46 },
      { f: w + 14, pos: [WX + 0.35, 0.25, 0.95], look: [WX, 0.1, WZ], fov: 44 },
      { f: end + 10, pos: [WX + 0.3, 0.24, 0.9], look: [WX, 0.1, WZ], fov: 44 },
    ];
  } else if (mode === "tyre") {
    const b = e("broke"), pe = e("peeled");
    heat = 0.6 + 0.4 * cue(t, e("steel"), 8);
    broken = cue(t, b, 12);
    sparkAt = b;
    keys = [
      { f: 0, pos: [WX + 1.0, 0.45, 1.6], look: [WX, 0.15, 0], fov: 46 },
      { f: Math.max(1, b - 2), pos: [WX + 0.95, 0.44, 1.55], look: [WX, 0.15, 0], fov: 46 },
      { f: b + 10, pos: [WX + 0.4, 0.22, 0.85], look: [WX, 0.1, WZ], fov: 44 },
      { f: Math.max(b + 11, pe - 2), pos: [WX + 0.38, 0.22, 0.82], look: [WX, 0.1, WZ], fov: 44 },
      { f: pe + 14, pos: [WX + 1.2, 0.5, 1.8], look: [WX, 0.15, 0], fov: 46 },
      { f: end + 10, pos: [WX + 1.25, 0.5, 1.85], look: [WX, 0.15, 0], fov: 46 },
    ];
  } else if (mode === "switch") {
    heat = 1; broken = 1; scroll = 0;
    const sw = e("switch"), br = e("bridge"), co = e("coaches"), sl = e("slammed");
    // the train runs in; coach 2 reaches the bridge on "slammed", then everything stops; the power car passes under
    const SPEED = 0.11;
    const xAt = (f: number) => BRIDGE_X + 2 * (CAR_LEN + GAP) - SPEED * (sl - Math.min(f, sl + 4));
    trainX = xAt(t);
    poses = derail(cue(t, co - 4, 14), t);
    sag = cue(t, sl + 2, 16);
    dust = cue(t, sl, 8);
    sparkAt = sw;
    switchX = xAt(sw) + WX;
    // the close shots ride with the wheel (keys rebuilt each frame around where it is now), then a still wide by the bridge
    const cw = trainX + WX;
    keys = [
      { f: 0, pos: [cw + 1.3, 0.55, 1.9], look: [cw - 0.2, 0.15, 0], fov: 46 },
      { f: Math.max(1, sw - 2), pos: [cw + 1.2, 0.5, 1.8], look: [cw, 0.12, 0], fov: 46 },
      { f: sw + 8, pos: [cw + 0.62, 0.3, 1.0], look: [cw, 0.08, 0.15], fov: 44 },
      { f: Math.max(sw + 9, br - 1), pos: [cw + 0.62, 0.3, 1.0], look: [cw, 0.08, 0.15], fov: 44 },
      { f: br, pos: [BRIDGE_X - 6.5, 3.0, 7.6], look: [BRIDGE_X - 1.2, 0.6, 0.6], fov: 48 },
      { f: Math.max(br + 1, sl - 2), pos: [BRIDGE_X - 6.2, 2.9, 7.3], look: [BRIDGE_X - 0.8, 0.6, 0.6], fov: 48 },
      { f: sl + 12, pos: [BRIDGE_X - 4.0, 2.2, 6.0], look: [BRIDGE_X - 0.4, 0.6, 1.2], fov: 46 },
      { f: end + 10, pos: [BRIDGE_X - 4.2, 2.3, 6.2], look: [BRIDGE_X - 0.4, 0.6, 1.2], fov: 46 },
    ];
  } else if (mode === "flex") {
    heat = 0.3 + 0.6 * cue(t, e("thin"), 8);
    squash = t >= e("flexed") ? 0.5 - 0.5 * Math.cos(((t - e("flexed")) / 14) * Math.PI * 2) : 0;
    keys = [
      { f: 0, pos: [WX + 1.3, 0.6, 2.0], look: [WX - 0.2, 0.3, 0], fov: 46 },
      { f: Math.max(1, e("hum") - 2), pos: [WX + 1.25, 0.58, 1.95], look: [WX - 0.2, 0.3, 0], fov: 46 },
      { f: e("hum") + 12, pos: [WX + 0.45, 0.22, 0.95], look: [WX, 0.05, WZ], fov: 44 },
      { f: Math.max(e("hum") + 13, e("flexed") - 2), pos: [WX + 0.42, 0.2, 0.92], look: [WX, 0.04, WZ], fov: 44 },
      { f: e("flexed") + 14, pos: [WX + 0.8, 0.3, 1.4], look: [WX, 0.08, WZ], fov: 44 },
      { f: end + 10, pos: [WX + 0.85, 0.32, 1.45], look: [WX, 0.08, WZ], fov: 44 },
    ];
  } else {
    // loop: solid steel wheels now; it ends on the hook's first framing
    heat = 0;
    keys = [
      { f: 0, pos: [WX + 1.5, 0.7, 2.4], look: [WX - 0.3, 0.33, 0], fov: 46 },
      { f: Math.max(1, e("solid") - 2), pos: [WX + 1.4, 0.68, 2.3], look: [WX - 0.2, 0.32, 0], fov: 46 },
      { f: e("solid") + 12, pos: [WX + 0.4, 0.26, 1.0], look: [WX, 0.1, WZ], fov: 44 },
      { f: Math.max(e("solid") + 13, e("rubber") - 2), pos: [WX + 0.42, 0.26, 1.02], look: [WX, 0.1, WZ], fov: 44 },
      { f: end, ...FIRST, fov: 46 },
      { f: end + 10, ...FIRST, fov: 46 },
    ];
  }
  const sparkK = sparkAt >= 0 && t >= sparkAt ? Math.min(1, (t - sparkAt) / 40) : 0;
  const coachX = trainX + WX;
  return (
    <DisasterStage look="nightGrid" floor={false} dof={0.5} shadowBox={20} light={1.0}
      backdrop={{ top: "#1f5c9e", bottom: "#9cc4e4" }} fog={{ color: "#9fc2dc", near: 16, far: 80 }} vignette={0.55} bloom={0.7}
      overlay={
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <HonestyTag t={t} tag="reconstruction" at={0} />
          {(mode === "hook" || mode === "loop") && <Chip t={t} at={-60} text="JUNE · NEAR ESCHEDE, GERMANY" top={300} size={44} />}
          {mode === "hook" && <Chip t={t} at={e("ICE")} text="ICE EXPRESS" top={390} size={54} color={AMBER} border={AMBER} />}
          {mode === "hook" && <Readout x={70} y={490} label="SPEED · KM/H" k={1} value={countText(fig("speed"), 1)} color={AMBER} t={t} hit={e("wheels")} />}
          {mode === "tyre" && <Readout x={70} y={300} label="SPEED · KM/H" k={1} value={countText(fig("speed"), 1)} color={AMBER} t={t} hit={e("At")} />}
          {mode === "tyre" && t >= e("broke") && <StampHtml t={t} at={e("broke")} text="TYRE BROKEN" x={110} y={560} size={76} />}
          {mode === "tyre" && <Chip t={t} at={e("peeled")} text="LOOSE STEEL TYRE" top={720} size={48} color={INK} border={RED} />}
          {mode === "switch" && <Chip t={t} at={e("loose")} text="ESCHEDE · THE SWITCH" top={300} size={46} color={INK} border={AMBER} />}
          {mode === "switch" && <Readout x={70} y={390} label="TO THE BRIDGE · M" k={cue(t, e("before") - 8, 6)} value={countText(fig("dist"), 1)} color={RED} t={t} hit={e("before")} />}
          {mode === "switch" && t >= e("slammed") && t < e("died") - 8 && <StampHtml t={t} at={e("slammed")} text="INTO THE PIER" x={110} y={640} size={72} />}
          {mode === "switch" && <Readout x={70} y={640} label="RESCUE BOARD · KILLED" k={cue(t, e("died") - 8, 6)} value={countText(fig("toll"), 1)} color={RED} t={t} hit={e("died")} />}
          {mode === "flex" && <Chip t={t} at={e("hum")} text="QUIET CABIN" top={300} size={46} color={INK} border={INK} />}
          {mode === "flex" && <Chip t={t} at={e("flexed")} text="TYRE FLEXES" top={390} size={50} color={AMBER} border={AMBER} />}
          {mode === "loop" && <Chip t={t} at={e("solid")} text="SOLID STEEL WHEELS" top={390} size={50} color={INK} border={INK} />}
        </AbsoluteFill>
      }>
      <Camera3D keys={keys} frame={t} drift={0.02} blur={0.3} />
      <Focus at={scene && t >= e("bridge") ? [BRIDGE_X, 1, 0.6] : [scene ? coachX : WX, 0.15, 0]} range={scene ? 12 : 3} />
      <directionalLight position={[9, 10, 12]} intensity={1.7} color="#ffe9c8" castShadow />
      <directionalLight position={[-6, 4, -8]} intensity={0.5} color="#8fb8ff" />
      <ambientLight intensity={0.32} color="#b8cce0" />
      <group position={[-(scroll % 0.32), 0, 0]}><Track length={200} /></group>
      <Country shift={scroll} />
      <Train cars={CARS} carLength={CAR_LEN} nose="highSpeed" livery={LIVERY} poses={poses} travelled={scene ? trainX : scroll} position={[trainX, TRAIN_Y, 0]} />
      {(!scene || t < e("coaches")) && <Tyre at={[coachX, WY, WZ]} heat={heat} broken={broken} t={t} solid={mode === "loop"} squash={squash} />}
      {sparkAt >= 0 && t >= sparkAt && <Debris at={scene ? [coachX, 0.08, 0.2] : wheel} spread={0.08} dir={[-1, 0.6, 0.3]} speed={1.8} size={0.02} count={24} progress={sparkK} seed={`ice-${mode}`} floor={0} />}
      {scene && (
        <group>
          {/* the switch: two blades curving off the line */}
          {[-1, 1].map((s) => <mesh key={s} position={[switchX + 1.2, 0.07, s * 0.16 + 0.1]} rotation-y={-0.08} material={glow(t >= e("switch") && t < e("switch") + 30 ? AMBER : "#c9ced4", t >= e("switch") && t < e("switch") + 30 ? 1.2 : 0.15)}><boxGeometry args={[2.8, 0.05, 0.035]} /></mesh>)}
          <group position={[BRIDGE_X, -1.5 * sag, 0.8]} rotation-x={0.32 * sag} rotation-z={0.12 * sag} rotation-y={Math.PI / 2}>
            <GirderBridge spans={2} spanLength={3.4} height={2.4} width={1.4} piers="columns" />
          </group>
          {t >= e("died") - 8 && [0, 1, 2, 3].map((i) => (
            <mesh key={i} position={[BRIDGE_X - 3 + i * 1.1, 0.35, 3.8 + (i % 2) * 0.5]} material={glow((Math.floor(t / 6) + i) % 2 ? "#ff3b30" : "#2f7de1", 2.2)}><sphereGeometry args={[0.09, 10, 8]} /></mesh>
          ))}
          {t >= e("died") - 10 && <Rescuers position={[BRIDGE_X - 2.0, 0, 3.4]} spots={[[-1.0, 0, 0.2], [-0.3, 0, -0.2], [0.4, 0, 0.3], [1.1, 0, 0]]} height={0.55} enterAt={K(e("died") - 14)} enterFrom={-1.2} lamps />}
          {dust > 0 && <Smoke frame={t} at={[BRIDGE_X - 0.5, 0.3, 1.2]} height={3.2} width={4} count={34} color="#b8b0a4" opacity={0.85 * dust} seed="es-dust" />}
        </group>
      )}
    </DisasterStage>
  );
};
export default Rail;
