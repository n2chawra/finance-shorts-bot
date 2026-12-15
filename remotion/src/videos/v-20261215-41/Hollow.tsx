// Hollow (3D): Dam No. 3 above Buffalo Creek, the morning of 26 February 1972. Modes (params.mode):
//   hook    the black coal-waste dam across the hollow in the rain, its foot already amber in the grey sludge (lesson 7);
//           the date types on "Buffalo"; close on the loose black face on "coal", BUILT OF COAL WASTE;
//   slide   from the sludge flat: the face cracks amber on "front", sags on "slumped", slides out shoving sludge on "slid",
//           the crest dips red on "sludge";
//   rain    over the crest: rain thickens, rings on the pond, the water climbs the staff post to just under the crest;
//   fail    silence, the crest sags, the dam bursts on "gave" (sub-boom), the gallons and feet plates, wide down the hollow;
//   valley  the black wave reaches the coal-town houses along the creek, people hurrying up the hillside, the lives and
//           homes plates, houses lifted off their footings (no one reached on screen);
//   pipe    the payoff: close on the one thin overflow pipe in the crest, its mouth lit, the INCHES tag, then wide over the
//           whole pond with the pipe circled;
//   loop    the dam whole again, the pond at the crest, the foot amber: back to the hook's framing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Camera3D, cue, Focus, HollowLand, Label3D, OverflowPipe, RefuseDam, refuseFaceX, SludgeFlat, type CamKey, type V3 } from "../../three/index";
import { AMBER, Chip, figOf, INK, moments, Readout, RED } from "./ui";
import { BREACH_Z, Climbers, DH, FaceCrack, FaceRubble, FootGlow, CrestLine, HollowStage, MouthTape, PostWaterline, PipeTrickle, PIPE_Z, Pond, type Pose, StaffPost, Torrent, Town, WaveFront } from "./world";

type Params = { mode?: string };
// hook: from the sludge flat downstream, the whole black dam across the hollow with the pond brimming over its crest
const HOOK: Pose = { pos: [13.5, 8.2, -5.6], look: [-0.6, 1.1, 0.3], fov: 50 };
const HOOK_B: Pose = { pos: [12.6, 7.4, -4.6], look: [-0.2, 1.1, 0.5], fov: 50 };
const FACE: Pose = { pos: [7.8, 2.3, -2.4], look: [2.4, 1.15, 1.0], fov: 46 };
// slide: low on the flat, three-quarter on the lower face so its profile shows as it bulges out
const FLAT: Pose = { pos: [9.5, 2.6, 7.5], look: [3.4, 0.8, 0.6], fov: 50 };
const FLAT_IN: Pose = { pos: [9.0, 2.4, 7.0], look: [3.6, 0.8, 0.6], fov: 48 };
// along the face from beside the breach: the lower face's profile bulging out to the right of frame
const FLAT_CLOSE: Pose = { pos: [6.4, 1.5, 6.3], look: [3.6, 0.85, -0.6], fov: 50 };
// rain: over the crest from the downstream side, the pond and the white staff post (z 3.5) on the upstream face
const CREST_WIDE: Pose = { pos: [7.5, 8.2, 5.2], look: [-7, 2, 0.5], fov: 50 };
const CREST_MED: Pose = { pos: [2.8, 4.8, 6.0], look: [-4.5, 2.6, 2.4], fov: 46 };
const POST: Pose = { pos: [0.7, 3.7, 6.0], look: [-2.2, 2.85, 3.5], fov: 40 };
// fail: from the hillside downstream, the breach and the pond behind it in one frame, then high over the dam down the hollow
const FAIL_MED: Pose = { pos: [11, 5.2, -6.2], look: [1.0, 1.6, 1.3], fov: 50 };
const FAIL_PUSH: Pose = { pos: [9.2, 4.4, -4.9], look: [1.2, 1.5, 1.6], fov: 47 };
const FAIL_WIDE: Pose = { pos: [-3.5, 11.5, -8.5], look: [24, -3, 0.5], fov: 50 };
// valley: across the creek from the far bank, the town in a row with the wave coming in from the hollow (screen right)
const VAL_WIDE: Pose = { pos: [63, 0.6, -17], look: [61, -5.6, 0], fov: 54 };
const VAL_MED: Pose = { pos: [60, 1.2, -14.5], look: [63, -5.6, 0.5], fov: 44 };
const VAL_END: Pose = { pos: [64, 1.2, -18], look: [63, -5.6, 0], fov: 54 };
// payoff: on the crest at the pond's edge, then down beside the pipe's downstream mouth, then high over the whole pond
const PIPE_EDGE: Pose = { pos: [2.2, 4.1, PIPE_Z - 2.2], look: [-1.6, 2.8, PIPE_Z + 0.3], fov: 46 };
const PIPE_CLOSE: Pose = { pos: [3.4, 3.05, PIPE_Z - 1.7], look: [0.9, 2.6, PIPE_Z], fov: 42 };
const PIPE_WIDE: Pose = { pos: [11, 10.5, PIPE_Z - 7], look: [-7, 2.2, -0.5], fov: 54 };
const LOOP_A: Pose = { pos: [10.2, 5.0, -4.4], look: [0.8, 1.3, 0.4], fov: 48 };

/** The lower downstream face as one block that breaks away and slides out over the sludge: `k` 0..1 (0.15 already moving). */
const SlideBlock: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  if (k <= 0.01) return null;
  const ang = Math.atan2(DH, 4.2 - 0.5);            // the face's slope from horizontal
  const y0 = 0.75, x0 = refuseFaceX(y0);
  const nx = Math.sin(ang), ny = Math.cos(ang);      // outward normal of the face
  const cx = x0 - 0.28 * nx + 1.9 * k, cy = y0 - 0.28 * ny - 0.35 * k;
  const jit = k > 0.2 && k < 0.98 ? 0.02 * Math.sin(t * 2.3) : 0;
  return (
    <group position={[cx + jit, cy, 1.2]} rotation-z={-ang - 0.22 * k}>
      <mesh castShadow receiveShadow><boxGeometry args={[2.1, 0.62, 7.4]} /><meshStandardMaterial color="#1f1d1b" roughness={0.85} envMapIntensity={0.3} /></mesh>
      {Array.from({ length: 70 }, (_, i) => (
        <mesh key={i} position={[(((i * 37) % 70) / 70 - 0.5) * 2, 0.33, (((i * 53) % 70) / 70 - 0.5) * 7.2]}>
          <dodecahedronGeometry args={[0.05 + 0.04 * ((i * 17) % 5) / 5, 0]} />
          <meshStandardMaterial color="#2d2a26" roughness={0.6} />
        </mesh>
      ))}
      {/* the scarp it leaves behind, raw and red */}
      <mesh position={[-1.06, 0.05, 0]}><boxGeometry args={[0.04, 0.72, 7.3]} /><meshStandardMaterial color="#ff3b30" emissive="#ff3b30" emissiveIntensity={0.6 * Math.min(1, k * 1.5)} /></mesh>
    </group>
  );
};

const Hollow: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "hook";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => ev[n] ?? 1e9;
  const end = Math.max(m.end, 30);
  const fig = (n: string) => figOf(p, n);
  /** a camera move that starts `lead` frames before its word and lands 14 frames after */
  const k = (a: Pose, f: number): CamKey => ({ f, pos: a.pos, look: a.look, fov: a.fov });
  const move = (from: Pose, to: Pose, at: number, len = 30): CamKey[] => [k(from, Math.max(0, at - 3)), k(to, at + len)];

  // the dam and the water in each mode
  let breach = 0, slump = 0, hot = 0, fail = 0, heave = 0, level = 0.9, rain = 1, torrent = 0, front = 4, dark = 0;
  let valleyFront = 50, water = 0;
  let crack = 0, crackRed = 0;
  if (mode === "hook") { hot = 0.55 + 0.45 * cue(t, e("waste"), 14); slump = 0; }
  if (mode === "slide") {
    // the failure is already creeping on the beat's first frame: the foot oozing out, the sludge heaving
    hot = 0.7 + 0.3 * cue(t, e("foot"), 10); fail = cue(t, e("slid") + 6, 12);
    slump = 0.08 + 0.12 * cue(t, 0, Math.max(20, e("slumped") - 4)) + 0.3 * cue(t, e("slumped"), 18) + 0.35 * cue(t, e("slid"), 24);
    heave = 0.45 + 0.1 * cue(t, 0, Math.max(20, e("front"))) + 0.15 * cue(t, e("slumped"), 14) + 0.55 * cue(t, e("slid"), 24);
    crack = cue(t, e("front"), 16); crackRed = cue(t, e("slid"), 4);
  }
  if (mode === "rain") {
    slump = 0.85; heave = 1; hot = 0.6; crack = 1; crackRed = 1; rain = 1 + 0.6 * cue(t, e("Days"), 14);
    // the pond fills the whole time it rains, then climbs the last marks on "nearly" to just under the crest on "top"
    level = 0.6 + 0.24 * cue(t, 0, Math.max(20, e("nearly")), (x) => x) + 0.13 * cue(t, e("nearly"), Math.max(10, e("top") - e("nearly")));
  }
  if (mode === "fail") {
    slump = 0.85; heave = 1; hot = 0.8 * (1 - cue(t, e("gave"), 20)); level = 0.98 - 0.4 * cue(t, e("gave"), 50);
    fail = cue(t, e("it"), 10); crack = 1; crackRed = 1;
    breach = 0.08 * cue(t, e("it"), 12) + 0.85 * cue(t, e("gave"), 14);
    torrent = cue(t, e("gave"), 12);
    front = 4 + 50 * cue(t, e("gave"), Math.max(30, e("hollow") + 20 - e("gave")));
    rain = 0.6;
  }
  if (mode === "valley") {
    breach = 1; level = 0.3; torrent = 1; front = 54; rain = 0.4;
    // the wave front is already rolling into the valley on the first frame, reaches the houses on "towns"
    valleyFront = 50 + 6 * cue(t, 0, Math.max(20, e("towns") - 4), (x) => x) + 22 * cue(t, e("towns") - 4, Math.max(30, e("homes") - e("towns")));
    water = 0.45 + 0.55 * cue(t, e("least"), 60);
    dark = 0.15 * cue(t, e("least"), 40);
  }
  if (mode === "pipe") { slump = 0.5; heave = 0.6; hot = 0.3; level = 0.95 + 0.012 * Math.sin(t / 7); rain = 0.8; }
  if (mode === "loop") { slump = 0; hot = 0.3 + 0.25 * cue(t, e("sludge"), 14); level = 0.93 + 0.05 * cue(t, e("above"), 20) + 0.01 * Math.sin(t / 6); }

  const keys: CamKey[] =
    mode === "hook" ? [k(HOOK, 0), k(HOOK_B, e("built")), k(FACE, e("coal") + 14), k(FACE, end + 10)] :
    mode === "slide" ? [k(FLAT, 0), k(FLAT_IN, e("front") - 2), k(FLAT_CLOSE, e("slumped") + 8), ...move(FLAT_CLOSE, FLAT, e("slid"), 26), k(FLAT, end + 10)] :
    mode === "rain" ? [k(CREST_WIDE, 0), ...move(CREST_WIDE, CREST_MED, e("pond")), ...move(CREST_MED, POST, e("top")), k(POST, end + 10)] :
    mode === "fail" ? [k(FAIL_MED, 0), k(FAIL_MED, e("gave") - 2), k(FAIL_PUSH, e("gave") + 30), k(FAIL_PUSH, e("fell") - 2), k(FAIL_WIDE, e("hollow") + 8), k(FAIL_WIDE, end + 10)] :
    mode === "valley" ? [k(VAL_WIDE, 0), ...move(VAL_WIDE, VAL_MED, e("towns") - 6, 48), ...move(VAL_MED, VAL_END, e("lost"), 44), k(VAL_END, end + 10)] :
    mode === "pipe" ? [k(PIPE_EDGE, 0), k(PIPE_EDGE, e("instead") - 4), k(PIPE_CLOSE, e("instead") + 26), k(PIPE_CLOSE, e("wide") - 4), k(PIPE_WIDE, e("wide") + 30), k(PIPE_WIDE, end + 10)] :
    [k(LOOP_A, 0), k(HOOK, Math.min(end - 6, e("Buffalo") + 24)), k(HOOK, end + 10)];

  const shake = mode === "fail" && t > e("Then") && t < e("gave") + 16 ? (t < e("gave") ? 0.025 : 0.07) * Math.sin(t * 3) : 0;
  const focus: V3 =
    mode === "rain" ? [-2.2, 2.8, 3.5] : mode === "valley" ? [62, -5.5, 0] : mode === "pipe" ? (t > e("wide") ? [-4, 2.5, -1] : [1.2, 2.65, PIPE_Z]) : mode === "fail" ? (t > e("fell") ? [16, -1, 1] : [1.4, 1.8, BREACH_Z]) : [3.6, 0.6, 1.4];

  return (
    <HollowStage t={t} rain={rain} dark={dark} far={mode === "valley" ? 2.2 : mode === "fail" ? 1.5 : 1}
      overlay={
        <>
          {mode === "hook" && <Chip t={t} at={e("Buffalo")} text="FEB 1972 · BUFFALO CREEK, WV" top={300} size={46} color="#ffd84a" border="rgba(255,216,74,0.6)" />}
          {mode === "hook" && <Chip t={t} at={e("coal")} text="BUILT OF COAL WASTE" top={390} size={56} color={INK} border={INK} />}
          {mode === "slide" && t < e("slumped") && <Chip t={t} at={e("sludge")} text="FOOT ON SLUDGE" top={330} size={54} color={AMBER} border={AMBER} />}
          {mode === "slide" && t >= e("slumped") && t < e("slid") && <Chip t={t} at={e("slumped")} text="FACE SLUMPING" top={330} size={56} color={AMBER} border={AMBER} />}
          {mode === "slide" && <Chip t={t} at={e("slid")} text="SLIDING" top={330} size={64} color={RED} border={RED} />}
          {mode === "rain" && <Chip t={t} at={e("rain")} text="DAYS OF RAIN" top={330} size={52} color={INK} border={INK} />}
          {mode === "rain" && <Chip t={t} at={e("top")} text="NEAR THE TOP" top={430} size={56} color={RED} border={RED} />}
          {mode === "fail" && <Readout x={60} y={320} label="WATER · GALLONS" value={countText(fig("gallons"), cue(t, e("gallons") - 18, 18))} k={cue(t, e("gallons") - 20, 8)} color={RED} t={t} hit={e("gallons")} />}
          {mode === "fail" && <Readout x={60} y={600} label="FELL · FEET" value={countText(fig("feet"), cue(t, e("fell") - 4, 14))} k={cue(t, e("fell") - 6, 8)} color={AMBER} t={t} hit={e("fell") + 10} />}
          {mode === "valley" && <Readout x={60} y={320} label="LIVES LOST · AT LEAST" value={countText(fig("lives"), cue(t, e("least"), 12))} k={cue(t, e("least") - 6, 8)} color={RED} t={t} hit={e("died")} />}
          {mode === "valley" && <Readout x={60} y={600} label="LEFT HOMELESS" value={countText(fig("homes"), cue(t, e("lost"), 12))} k={cue(t, e("lost") - 4, 8)} color={AMBER} t={t} hit={e("homes")} />}
          {mode === "pipe" && <Chip t={t} at={e("One")} text="THE ONLY SPILLWAY" top={330} size={52} color={AMBER} border={AMBER} />}
          {mode === "pipe" && <Readout x={60} y={440} label="PIPE · INCHES" value={fig("inches")} k={cue(t, e("pipe") + 12, 6)} color={RED} t={t} hit={e("pipe") + 16} />}
          {mode === "fail" && t >= e("gave") && t < e("gave") + 12 ? <div style={{ position: "absolute", inset: 0, background: `rgba(255,246,232,${0.45 * (1 - (t - e("gave")) / 12)})` }} /> : null}
          {mode === "loop" && <Chip t={t} at={e("sludge")} text="COAL WASTE ON SLUDGE" top={330} size={52} color={AMBER} border={AMBER} />}
        </>
      }>
      <Camera3D keys={keys} frame={t} drift={0.03} />
      <Focus at={focus} range={mode === "valley" ? 22 : mode === "fail" && t > e("fell") ? 30 : 12} />
      <HollowLand />
      <group position={[0, shake, 0]}>
        <RefuseDam breach={breach} slump={slump} hot={hot} fail={fail} />
        <FootGlow hot={hot} slump={slump} t={t} />
        {breach < 0.3 ? <FaceCrack k={crack} red={crackRed} /> : null}
        {mode === "slide" ? <FaceRubble since={t - e("slumped")} /> : null}
        {mode === "slide" ? <SlideBlock t={t} k={0.15 + 0.15 * cue(t, 0, Math.max(20, e("slumped"))) + 0.3 * cue(t, e("slumped"), 16) + 0.4 * cue(t, e("slid"), 22)} /> : null}
        <OverflowPipe z={PIPE_Z} r={0.16} t={t} trickle={0} lit={mode === "pipe" ? cue(t, e("One"), 8) : 0} />
        {breach < 0.5 ? <PipeTrickle x={refuseFaceX(DH - 0.32) + 0.25} y={DH - 0.32} z={PIPE_Z} t={t} k={mode === "pipe" ? 0.5 + 0.5 * cue(t, e("instead"), 10) : 0.5} /> : null}
        {mode === "pipe" ? <MouthTape x={refuseFaceX(DH - 0.32) + 0.27} y={DH - 0.32} z={PIPE_Z} r={0.16} k={cue(t, e("pipe"), 8) * (1 - cue(t, e("wide") + 10, 10))} /> : null}
      </group>
      <SludgeFlat t={t} heave={heave} />
      <Pond level={level} t={t} rain={rain} />
      {mode === "rain" ? <StaffPost top={cue(t, e("top"), 8)} /> : null}
      {mode === "rain" ? <PostWaterline level={level} t={t} /> : null}
      {mode === "rain" ? <CrestLine k={cue(t, e("top"), 20)} /> : null}
      <Torrent k={torrent} t={t} front={front} pond={level} since={mode === "fail" && t >= e("gave") ? t - e("gave") : -1} />
      {mode === "valley" ? <WaveFront x={valleyFront} t={t} k={1 - cue(t, e("homes"), 24)} /> : null}
      {mode === "valley" ? <Town t={t} front={valleyFront} water={water} since={e("wave")} /> : null}
      {mode === "valley" ? <Climbers at={e("wave")} /> : null}
      {mode === "pipe" && t >= e("wide") ? (
        <group>
          <mesh position={[refuseFaceX(DH - 0.32) + 0.3, DH - 0.32, PIPE_Z]} rotation-y={Math.PI / 2}>
            <ringGeometry args={[0.8, 1.0, 40, 1, 0, Math.PI * 2 * cue(t, e("wide") + 8, 16)]} />
            <meshBasicMaterial color={RED} toneMapped={false} side={2} />
          </mesh>
          <Label3D at={[-10, DH * 0.97, -1]} offset={[0, 1.6, 0]} text="THE WHOLE POND" start={e("wide") + 6} color={INK} px={52} />
        </group>
      ) : null}
    </HollowStage>
  );
};

export default Hollow;
