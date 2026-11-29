// HandPumpSample: a ~40 s Hindi Short in a realistic daylight 3D look, made to judge a possible Hindi
// engineering-explainer niche (labs only; no channel uses it). Problem → old way → the pipe down to
// the water → push (piston up) → lift (the valves swap) → the water climbs → the gush, a new view every
// 2-3 s, whip pans with motion blur on every change, a camera that never stops, no captions.
//
// The voice sets the pace: channels/_labs/hindi-engineering-3d/build_audio.py speaks each line, makes
// each scene as long as its line and writes timing.json (scene lengths, whip frames) + the mixed audio.
// Each scene's choreography was written on a fixed frame range (`seg`); it is stretched to its line.
import { PerspectiveCamera, RenderTexture } from "@react-three/drei";
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { BARREL, Cutaway, DEPTH, HandPump, Pumper, pumping, PUMP, rodLift, Village, Well, Yard } from "../../three/daylight/models";
import { simulate } from "../../three/daylight/flow";
import { DayStage, flowPose, lensFocus, ShotCamera, SkyDome, type Shot } from "../../three/daylight/stage";
import timing from "./timing.json";

type SceneTiming = { id: string; from: number; frames: number; seg: [number, number]; cuts: number[] };
const SCENES = timing.scenes as unknown as SceneTiming[];

export const HANDPUMP_SAMPLE = { fps: 30, durationInFrames: timing.total, width: 1080, height: 1920 } as const;

/** this scene's choreography frame: its Sequence frame stretched onto its `seg` */
const useT = (s: SceneTiming) => {
  const f = useCurrentFrame();
  return s.seg[0] + (f * (s.seg[1] - s.seg[0])) / s.frames;
};

// ---- A: the pump working in the village ----------------------------------------------------------

const shotsA: Shot[] = [
  { from: 0, to: 60, pos: [[3.4, 0.55, 4.3], [2.5, 0.7, 3.1]], look: [[-0.6, 0.95, 0], [-0.4, 1.0, 0.2]], fov: [40, 38] },
  { from: 60, to: 120, pos: [[1.0, 1.05, 1.5], [-0.45, 0.95, 1.55]], look: [[0, 0.62, 0.5], [0, 0.55, 0.5]], fov: [34, 32], dof: true },
  { from: 120, to: 180, pos: [[1.6, 4.6, 2.6], [0.45, 2.3, 0.95]], look: [[0, 0.3, 0], [0, -0.4, 0]], fov: [42, 46] },
];
const SceneA: React.FC<{ s: SceneTiming }> = ({ s }) => {
  const t = useT(s);
  const { a } = pumping(t, 34);
  return (
    <DayStage shadowBox={5} focus={lensFocus(shotsA, t, true)}>
      <ShotCamera shots={shotsA} frame={t} flow />
      <Village />
      <HandPump a={a} flow={1} f={t} bucket={Math.min(0.85, 0.25 + t / 400)} />
      <Pumper a={a} />
    </DayStage>
  );
};

// ---- B: the old way ------------------------------------------------------------------------------

const shotsB: Shot[] = [
  { from: 0, to: 75, pos: [[3.6, 1.7, 3.7], [2.7, 1.5, 2.9]], look: [[-0.5, 1.05, 0], [-0.3, 1.0, 0]], fov: [40, 38] },
  { from: 75, to: 150, pos: [[0.35, 3.1, 0.45], [0.22, 2.3, 0.28]], look: [[0.1, -6, 0], [0.12, -7, 0]], fov: [50, 42] },
];
const SceneB: React.FC<{ s: SceneTiming }> = ({ s }) => {
  const t = useT(s);
  return (
    <DayStage shadowBox={5} fog={t >= 75 ? { near: 2.6, far: 10 } : { near: 25, far: 90 }} fogColor={t >= 75 ? "#17120e" : undefined}>
      <ShotCamera shots={shotsB} frame={t} flow />
      <Village hole={0.84} />
      <Well f={t} />
    </DayStage>
  );
};

// ---- C + D: the ground cut open ------------------------------------------------------------------

/** the handle in the cutaway: real pumping, a stroke about every 2 s on screen through D1 and D2
 * (choreography period 30, stretched to the lines), then faster strokes in D3 */
function handleD(f: number): number {
  return f < 180 ? pumping(f, 30).a : pumping(f - 180, 28).a;
}
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** the water climbed so far: every upward rod movement, weighted low while the valves are explained
 * (D1, D2) so the column still starts low when D3 rides up the pipe; tabulated once */
const CLIMB: number[] = (() => {
  const out = [0];
  for (let i = 1; i <= 360; i++) out.push(out[i - 1]! + Math.max(0, rodLift(handleD(i)) - rodLift(handleD(i - 1))) * (i < 180 ? 0.25 : 1));
  return out;
})();
const climbed = (f: number) => {
  const i = Math.max(0, Math.min(359, Math.floor(f)));
  return CLIMB[i]! + (CLIMB[i + 1]! - CLIMB[i]!) * Math.min(1, Math.max(0, f - i));
};
const CLIMB_TOTAL = CLIMB[345]!;
const SURFACE_LEVEL = DEPTH - 0.6; // water level (from the barrel bottom) that reaches y = 0
const levelRel = (t: number) => 1.9 + (climbed(t) / CLIMB_TOTAL) * (SURFACE_LEVEL + 1.1 - 1.9);
const pistonWorld = (t: number) => BARREL.bottom + 0.45 + (rodLift(handleD(t)) / 0.2) * 0.75;
const levelWorld = (t: number) => BARREL.bottom + Math.min(levelRel(t), SURFACE_LEVEL + 0.15);

/** The man at the handle in a round window, in step with the cut-away: cause next to effect. Drawn
 * inside the same 3D scene (the surface rendered to a texture on a disc held in front of the camera),
 * so there is one WebGL context. Its centre and radius are in pixels of the 1080x1920 frame. */
/** the inset's own camera (makeDefault inside the RenderTexture's portal, never the main camera) */
const InsetCam: React.FC = () => (
  <PerspectiveCamera makeDefault manual aspect={1} fov={38} position={[0.95, 1.38, 2.35]}
    ref={(c: THREE.PerspectiveCamera | null) => { if (c) { c.lookAt(-0.95, 1.08, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(); } }} />
);
const InsetScreen: React.FC<{ shots: Shot[]; t: number; a: number; at?: [number, number]; radius?: number }> = ({ shots, t, a, at = [270, 360], radius = 235 }) => {
  const pose = flowPose(shots, t);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(...pose.pos), new THREE.Vector3(...pose.look), new THREE.Vector3(0, 1, 0)));
  const d = 0.3;
  const halfH = d * Math.tan((pose.fov * Math.PI) / 360);
  const halfW = (halfH * 1080) / 1920;
  const local = new THREE.Vector3(((at[0] / 1080) * 2 - 1) * halfW, (1 - (at[1] / 1920) * 2) * halfH, -d).applyQuaternion(q).add(new THREE.Vector3(...pose.pos));
  const r = (radius / 1920) * 2 * halfH;
  return (
    <group position={local} quaternion={q}>
      <mesh renderOrder={20}>
        <circleGeometry args={[r * 1.035, 64]} />
        <meshBasicMaterial color="#f2f2f2" transparent depthTest={false} depthWrite={false} toneMapped={false} fog={false} />
      </mesh>
      <mesh renderOrder={21}>
        <circleGeometry args={[r, 64]} />
        <meshBasicMaterial transparent depthTest={false} depthWrite={false} toneMapped={false} fog={false}>
          <RenderTexture attach="map" width={512} height={512} anisotropy={4}>
            <InsetCam />
            <SkyDome />
            <hemisphereLight args={["#cfe3ff", "#8a6f4e", 0.9]} />
            <ambientLight intensity={0.35} />
            <directionalLight position={[-9, 9, 4]} intensity={2.6} color="#fff1d8" />
            <Yard />
            <HandPump a={a} f={t} />
            <Pumper a={a} />
          </RenderTexture>
        </meshBasicMaterial>
      </mesh>
    </group>
  );
};

const shotsC: Shot[] = [
  { from: 0, to: 80, pos: [[1.2, 1.6, 4.4], [0.6, -1.6, 6.2]], look: [[0, 0.6, 0], [0, -3.2, 0]], fov: [40, 44] },
  { from: 80, to: 180, pos: [[1.4, -3.2, 4.2], [0.9, -11.2, 3.0]], look: [[0, -3.6, 0], [0, -12.6, 0]], fov: [42, 40] },
];
const SceneC: React.FC<{ s: SceneTiming }> = ({ s }) => {
  const t = useT(s);
  const { a } = pumping(t, 40);
  return (
    <DayStage shadowBox={8} shadowAt={[0, -4, 0]} fog={{ near: 30, far: 120 }} ao={0.8}>
      <ShotCamera shots={shotsC} frame={t} flow />
      <Cutaway f={t} level={1.9} pistonY={0.3 + (rodLift(a) / 0.2) * 0.8} foot={0} pv={0} flowUp={0.3} />
      <group position={[0, -PUMP.slabTop + 0.001, 0]}>
        <HandPump a={a} f={t} cut slab />
        <Pumper a={a} />
      </group>
    </DayStage>
  );
};

const PB = BARREL.bottom;
const shotsD: Shot[] = [
  // D1 push: the whole barrel, then in on the foot valve opening
  { from: 0, to: 45, pos: [[0.9, -11.2, 3.0], [0.9, PB + 1.4, 2.8]], look: [[0, -12.6, 0], [0, PB + 0.8, 0]], fov: [40, 39], dof: true },
  { from: 45, to: 90, pos: [[0.75, PB + 0.55, 1.5], [0.5, PB + 0.4, 1.15]], look: [[0, PB + 0.15, 0], [0, PB + 0.12, 0]], fov: [38, 36], dof: true },
  // D2 lift: in on the piston's flaps, then the other side, wider
  { from: 90, to: 135, pos: [[-0.6, PB + 1.25, 1.4], [-0.42, PB + 1.05, 1.1]], look: [[0, PB + 0.75, 0], [0, PB + 0.6, 0]], fov: [38, 36], dof: true },
  { from: 135, to: 180, pos: [[-1.1, PB + 2.0, 2.8], [-0.8, PB + 1.6, 2.4]], look: [[0, PB + 1.0, 0], [0, PB + 0.9, 0]], fov: [40, 38], dof: true },
  // D3: ride up the pipe with the water, then the head at the surface filling
  { from: 180, to: 270, pos: [[1.0, -11.2, 2.6], [0.8, -3.4, 2.8]], look: [[0, -11.4, 0], [0, -3.5, 0]], fov: [42, 42] },
  { from: 270, to: 360, pos: [[1.5, -1.0, 3.0], [1.1, 1.2, 2.6]], look: [[0, -0.5, 0], [0, 0.9, 0]], fov: [40, 38] },
];
const SceneD: React.FC<{ s: SceneTiming }> = ({ s }) => {
  const t = useT(s);
  const a = handleD(t);
  const flow = simulate(t, pistonWorld, levelWorld, { yb: BARREL.bottom + 0.03, top: BARREL.top + 0.16 });
  const level = levelRel(t);
  const inHead = clamp01((level - SURFACE_LEVEL - 0.15) / 0.9);
  return (
    <DayStage shadowBox={6} shadowAt={[0, -6, 0]} fog={{ near: 30, far: 120 }} ao={0.8} focus={t < 180 ? null : lensFocus(shotsD, t, true)}>
      <ShotCamera shots={shotsD} frame={t} flow />
      {t < 180 && <InsetScreen shots={shotsD} t={t} a={a} />}
      <Cutaway f={t} level={Math.min(level, SURFACE_LEVEL + 0.15)} pistonY={flow.pistonY - BARREL.bottom} foot={flow.foot} pv={flow.pv} flowUp={0} flow={flow} />
      <group position={[0, -PUMP.slabTop + 0.001, 0]}>
        <HandPump a={a} f={t} cut slab waterIn={inHead} flow={inHead > 0.95 ? 1 : 0} />
        <Pumper a={a} />
      </group>
    </DayStage>
  );
};

// ---- E: the payoff, ending on the first frame's view ---------------------------------------------

const shotsE: Shot[] = [
  { from: 0, to: 75, pos: [[1.1, 0.85, 1.85], [0.75, 0.7, 1.35]], look: [[0, 0.56, 0.55], [0, 0.5, 0.56]], fov: [34, 32], dof: true },
  { from: 75, to: 150, pos: [[2.0, 0.9, 2.6], [3.4, 0.55, 4.3]], look: [[-0.3, 1.0, 0.1], [-0.6, 0.95, 0]], fov: [38, 40] },
];
const SceneE: React.FC<{ s: SceneTiming }> = ({ s }) => {
  const t = useT(s);
  const { a } = pumping(t, 34, 17);
  return (
    <DayStage shadowBox={5} focus={lensFocus(shotsE, t, true)}>
      <ShotCamera shots={shotsE} frame={t} flow />
      <Village />
      <HandPump a={a} flow={Math.min(1, t / 10)} f={t} bucket={Math.min(0.92, 0.05 + t / 160)} />
      <Pumper a={a} />
    </DayStage>
  );
};

const BY_ID: Record<string, React.FC<{ s: SceneTiming }>> = { A: SceneA, B: SceneB, C: SceneC, D1: SceneD, D2: SceneD, D3: SceneD, E: SceneE };

// ---- whip pans: the frame slides and smears sideways across every change --------------------------

/** every view change: scene starts (D2 and D3 continue the same view) and the cuts inside scenes */
// no whips (owner, 2026-11-29): the camera flows inside a place (ShotCamera flow) and the story cuts plainly,
// on a word, where it changes place (village → well → the pump cut open)
const WHIPS: number[] = [];
const HALF = 5; // frames each side of the change

function whipAt(f: number): { x: number; blur: number; scale: number } {
  const i = WHIPS.findIndex((w) => f >= w - HALF && f < w + HALF);
  if (i < 0) return { x: 0, blur: 0, scale: 1 };
  const w = WHIPS[i]!;
  const dir = i % 2 ? -1 : 1;
  const k = f - w; // -HALF..HALF-1; the change lands between k = -1 and 0
  const p = k < 0 ? interpolate(k, [-HALF, -1], [0, 1]) : interpolate(k, [0, HALF - 1], [1, 0]);
  const e = p * p;
  // the zoom always covers the slide plus the smear, so no edge ever shows
  const x = (k < 0 ? -1 : 1) * dir * e * 220;
  return { x, blur: e * 80, scale: 1 + (2 * Math.abs(x) + e * 120) / 1080 };
}

const Whip: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const w = whipAt(f);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="whipBlur" x="-20%" y="0" width="140%" height="100%">
          <feGaussianBlur stdDeviation={`${w.blur.toFixed(1)} 0`} edgeMode="duplicate" />
        </filter>
      </svg>
      <AbsoluteFill style={{ transform: `translateX(${w.x}px) scale(${w.scale})`, filter: w.blur > 0.5 ? "url(#whipBlur)" : undefined }}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const HandPumpSample: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Whip>
      {SCENES.map((s) => {
        const C = BY_ID[s.id]!;
        return <Sequence key={s.id} from={s.from} durationInFrames={s.frames}><C s={s} /></Sequence>;
      })}
    </Whip>
    <Audio src={staticFile("labs/handpump/audio.wav")} />
  </AbsoluteFill>
);
