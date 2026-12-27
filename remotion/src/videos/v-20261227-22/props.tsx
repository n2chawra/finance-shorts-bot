// Shared bits for v-20261227-22 (how IBM's Selectric types with one ball instead of typebars): the dark office desk at
// night under a warm lamp (the Selectric at the origin on a felt pad), the typing helper that aims the ball at each
// character (the kit's `ballAim`) and strikes it on its frame, a finger that presses a key, the ghost fan of typebars
// the Selectric doesn't have, the "?" over the gap between the key and the ball, the camera anchors on the machine's
// named points and the word camera. Geometry only: no figures here; every figure comes from params.fig.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import {
  BevelGeometry, chrome, cue, glow, Label3D, mat, Motes, paintedMetal, plastic, Stage3D, steel, TECH, wordCamera, xray,
  type CamAnchor, type CamKey, type V3, type WordCam,
} from "../../three/index";
import { ballAim, ballSpot, charCarrierX, SELECTRIC, selectricPoint } from "../../three/Selectric";

type Mat = ReturnType<typeof mat>;

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const c01 = (x: number) => Math.min(1, Math.max(0, x));

/** The character the hook types (and the loop's last frame), and where the line stands. */
export const LINE0 = 30;

// ---- typing ----------------------------------------------------------------------------------------------------

/** One strike: the character and the frame the ball hits the ribbon. */
export type Hit = { f: number; ch: string };

/** The ball's pose at frame f for a run of strikes: before each strike it tilts and turns (the shortest way) to the
 * character over `aim` frames, strikes on its frame, the carrier steps one space after. `printed` counts the strikes
 * done; `carrierX` steps with them from character `at`. */
export function typing(f: number, hits: Hit[], o: { at?: number; tilt?: number; rotate?: number; aim?: number } = {}) {
  const at = o.at ?? LINE0, aim = o.aim ?? 7;
  let tilt = o.tilt ?? 0, rotate = o.rotate ?? 0, strike = 0, n = 0, step = 0;
  let targetRot = rotate;
  let lit: [number, number] | null = null;
  for (const h of hits) {
    const a = ballAim(h.ch, targetRot);
    if (!a) continue;
    targetRot = a.rotate;
    const k = k01(f, h.f - aim - 2, aim, Easing.out(Easing.cubic));
    tilt = lerp(tilt, a.tilt, k);
    rotate = lerp(rotate, a.rotate, k);
    strike = Math.max(strike, pulse(f, h.f, 3));
    if (f >= h.f) n++;
    step += k01(f, h.f + 2, 4);
    if (f >= h.f - aim - 2 && f < h.f + 4) lit = null;
  }
  return { tilt, rotate, strike, printed: at + n, carrierX: charCarrierX(at + step), lit };
}

/** The ball's x (world) at a carrierX. */
export const ballX = (carrierX: number) => selectricPoint("ball", { carrierX })[0];

// ---- camera ----------------------------------------------------------------------------------------------------

/** Camera anchors on the Selectric at the origin with its carrier at `cx` (0..1). */
export function anchors(cx: number = charCarrierX(LINE0)): Record<string, CamAnchor> {
  const b = selectricPoint("ball", { carrierX: cx });
  const s = selectricPoint("strike", { carrierX: cx });
  return {
    /** the ball, three-quarters from the front right and above (close = the ball fills about half the width) */
    ball: { look: [b[0], b[1] - 0.06, b[2]], dir: [-0.35, 0.5, 1], d: 2.5 },
    /** the ball with the keys in front of it, from above the keyboard */
    front: { look: [b[0] + 0.05, 1.2, 0.1], dir: [-0.25, 0.9, 1], d: 3.8 },
    /** the whole machine */
    machine: { look: [0.1, 0.95, 0.1], dir: [0.4, 0.62, 1], d: 10.5 },
    /** the paper at the print point, the ribbon and the ball's face */
    paper: { look: [s[0] - 0.05, s[1] + 0.12, s[2] - 0.05], dir: [-0.25, 1.1, 0.55], d: 3.0 },
    /** the ball side-on from the right (the tilt) */
    side: { look: [b[0], b[1] - 0.05, b[2] + 0.02], dir: [1, 0.3, 0.32], d: 2.6 },
    /** the ball from straight above (the turn), the paper beyond */
    top: { look: [b[0], b[1], b[2] - 0.12], dir: [0.12, 1, 0.42], d: 2.6 },
    /** from above and behind the ball, looking down onto the keyboard */
    behind: { look: [b[0] * 0.4, 1.02, 0.55], dir: [0.12, 0.95, -0.55], d: 3.5 },
    /** the carrier along its rail from above (the ride) */
    carrier: { look: [b[0], 1.4, -0.45], dir: [0.15, 1, 0.75], d: 4.2 },
    /** the whole line of paper and the rail from above */
    line: { look: [0, 1.45, -0.55], dir: [0.12, 1, 0.75], d: 7.4 },
  };
}

/** params.camera → Camera3D keys: the kit's word camera (moves on the word, lands, parks). Moves glide over up to `glide` (34)
 * frames, never past 3 frames before the next word's move; the last lands inside the beat. */
export function camKeys(p: SceneProps, A: Record<string, CamAnchor>, cams?: WordCam[], fov = 38, glide = 34): CamKey[] {
  const list = cams ?? (((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[]);
  const keys = wordCamera(p.beat.events, list, A, 30, fov);
  for (let i = 2; i < keys.length; i += 2) {
    const start = keys[i - 1]!, land = keys[i]!;
    if (land.cut || start.f >= land.f) continue;
    const next = keys[i + 1]?.f;
    land.f = Math.max(land.f, Math.min(start.f + glide, next !== undefined ? next - 3 : start.f + glide));
    if (next === undefined) land.f = Math.max(start.f + 6, Math.min(land.f, p.beat.frames - 3));
  }
  return keys;
}

// ---- the desk ----------------------------------------------------------------------------------------------------

const WARM_BACK = { top: "#271d15", bottom: "#090706", glow: "rgba(255,190,120,0.10)" };

/** A bevelled box. */
export const Box: React.FC<{ args: V3; position?: V3; rotation?: V3; material: Mat; radius?: number; cast?: boolean }> = ({ args, position, rotation, material, radius = 0.02, cast = true }) => (
  <mesh position={position} rotation={rotation} material={material} castShadow={cast} receiveShadow>
    <BevelGeometry args={args} radius={radius} />
  </mesh>
);

/** The office desk at night: a walnut top with plank seams (top at y = 0), a green felt pad under the machine, a stack
 * of paper and a pencil cup on the left, a brass lamp behind on the left, and far behind a window with lit blinds. */
export const Desk: React.FC<{ f: number; lamp?: number; pad?: boolean; window?: boolean }> = ({ f, lamp = 1, pad = true, window = true }) => {
  const wood = plastic("#4a2f1e");
  const seam = mat("white", "#1d120b", { roughness: 1 });
  const felt = mat("clay", "#294536", { roughness: 1 });
  const paper = mat("clay", "#efe9dc", { roughness: 0.9 });
  const brass = chrome("#c9a060");
  const flick = 0.97 + 0.03 * Math.sin(f / 9) * Math.sin(f / 23);
  return (
    <group>
      <Box args={[16, 0.5, 9]} position={[0, -0.25, -0.6]} material={wood} radius={0.06} />
      {[-4.8, -2.4, 2.4, 4.8].map((x) => <mesh key={x} position={[x, 0.002, -0.6]} rotation-x={-Math.PI / 2} material={seam}><planeGeometry args={[0.025, 9]} /></mesh>)}
      {pad && <Box args={[5.4, 0.05, 4.8]} position={[0.1, 0.025, -0.1]} material={felt} radius={0.02} cast={false} />}
      {/* the paper stack and a pencil cup, on the left */}
      <group position={[-3.6, 0, 0.9]} rotation-y={0.18}>
        {Array.from({ length: 7 }, (_, i) => <Box key={i} args={[2.16, 0.03, 2.79]} position={[0.02 * Math.sin(i * 2.1), 0.02 + i * 0.035, 0.02 * Math.cos(i * 1.7)]} rotation={[0, 0.03 * Math.sin(i * 3.3), 0]} material={paper} radius={0.005} />)}
      </group>
      <group position={[-3.0, 0, -1.6]}>
        <mesh position={[0, 0.45, 0]} material={paintedMetal("#2a2e35")} castShadow><cylinderGeometry args={[0.32, 0.28, 0.9, 24, 1, true]} /></mesh>
        {[[0.08, 0.12, "#c9a24a"], [-0.1, 0.05, "#d8d3c4"], [0.02, -0.1, "#b8322a"]].map(([x, z, c], i) => (
          <mesh key={i} position={[x as number, 1.05, z as number]} rotation={[0.12 * (i - 1), 0, 0.15 * (i - 1)]} material={plastic(c as string)} castShadow><cylinderGeometry args={[0.035, 0.035, 1.4, 6]} /></mesh>
        ))}
      </group>
      {/* the lamp: a round base, a stem, a green-glass shade over a warm bulb */}
      <group position={[-4.6, 0, -3.0]}>
        <mesh position={[0, 0.08, 0]} material={brass} castShadow><cylinderGeometry args={[0.7, 0.8, 0.16, 32]} /></mesh>
        <mesh position={[0, 1.6, 0]} material={brass} castShadow><cylinderGeometry args={[0.06, 0.06, 3.0, 12]} /></mesh>
        <group position={[0.9, 3.1, 0.6]} rotation={[0.35, 0, -0.25]}>
          <mesh material={mat("glossy", "#1f5a3c")} castShadow><cylinderGeometry args={[0.25, 1.0, 0.7, 32, 1, true]} /></mesh>
          <mesh position={[0, -0.2, 0]} material={glow("#ffd9a0", 0.95)}><sphereGeometry args={[0.28, 20, 14]} /></mesh>
        </group>
        <pointLight position={[1.1, 2.6, 1.0]} intensity={26 * lamp * flick} distance={14} color="#ffcf98" castShadow />
      </group>
      {/* far behind: a window with blinds, the city's cool night through them */}
      {window && (
        <group position={[2.5, 3.5, -9.5]}>
          <Box args={[7.2, 5.2, 0.2]} material={paintedMetal("#1a1714")} radius={0.04} />
          <mesh position={[0, 0, 0.12]} material={glow("#3d5f8f", 0.55)}><planeGeometry args={[6.6, 4.6]} /></mesh>
          {Array.from({ length: 16 }, (_, i) => <mesh key={i} position={[0, -2.2 + i * 0.29, 0.2]} rotation-x={0.5} material={paintedMetal("#2a2622")}><boxGeometry args={[6.6, 0.16, 0.02]} /></mesh>)}
        </group>
      )}
    </group>
  );
};

/** The desk stage: the warm backdrop, a soft key and a cool rim, dust in the lamp light, the desk, then the children. */
export const DeskStage: React.FC<{ f: number; overlay?: React.ReactNode; children: React.ReactNode; dof?: number; light?: number; lamp?: number; shadow?: number; motes?: V3 }> = ({
  f, overlay, children, dof = 0.35, light = 0.9, lamp = 1, shadow = 5, motes = [0, 1.6, -0.4],
}) => (
  <Freeze frame={f}>
    <Stage3D backdrop={WARM_BACK} floor={false} shadowBox={shadow} bloom={0.6} dof={dof} blur={0.6} light={light} keyFrom={[-3, 7, 4]} rim="#8fc4ff" overlay={overlay} threshold={0.92}
      fog={{ color: "#120d0a", near: 9, far: 30 }}>
      <hemisphereLight args={["#ffe6c8", "#1e1712", 0.45]} />
      <pointLight position={[4, 4, 5]} intensity={10} distance={16} color="#a8ccff" />
      <Motes f={f} spec={{ c: motes, r0: 0.8, r1: 4.5, size: 0.012, n: 160, color: "#ffd9a8", seed: "sel-dust" }} />
      <Desk f={f} lamp={lamp} />
      {children}
    </Stage3D>
  </Freeze>
);

// ---- small pieces ------------------------------------------------------------------------------------------------

const SKIN = "#d7a989";

/** One phalanx of the Finger: a capsule from its joint along +y (`first`: its tip at the joint), a crease ring at the
 * joint, the next segment at its end. */
const Seg: React.FC<{ r: number; len: number; rx: number; skin: Mat; shade: Mat; first?: boolean; children?: React.ReactNode }> = ({ r, len, rx, skin, shade, first, children }) => (
  <group rotation-x={rx}>
    <mesh position={[0, len / 2 + (first ? r : 0), 0]} material={skin} castShadow><capsuleGeometry args={[r, len, 6, 16]} /></mesh>
    {!first && <mesh rotation-x={Math.PI / 2} material={shade}><torusGeometry args={[r * 1.01, r * 0.08, 6, 18, Math.PI]} /></mesh>}
    <group position={[0, len + (first ? r : 0), 0]}>{children}</group>
  </group>
);

/** A right hand pressing a key with its index finger: the fingertip on `at` when `press` is 1, lifted `lift` above at
 * 0. The index finger (three jointed phalanges, a nail, knuckle creases) comes down from the hand, which hovers above
 * and toward +z: a broad palm with its knuckle ridge, the middle, ring and little fingers curled under it, the thumb
 * tucked along the side, the wrist and a shirt cuff going back. The finger straightens a little as it presses
 * (anticipation: it curls up first). World units (a fingertip about 1.2 cm across). `ghost` fades it. */
export const Finger: React.FC<{ at: V3; press: number; lift?: number; yaw?: number; ghost?: number }> = ({ at, press, lift = 0.28, yaw = 0.75, ghost = 0 }) => {
  const skin = ghost > 0 ? mat("white", SKIN, { transparent: true, opacity: Math.max(0.05, 1 - ghost), depthWrite: false, roughness: 0.7 }) : mat("clay", SKIN, { roughness: 0.55 });
  const shade = ghost > 0 ? skin : mat("clay", "#c4917a", { roughness: 0.6 });
  const nail = ghost > 0 ? skin : mat("glossy", "#f3d9c9");
  const cuff = ghost > 0 ? skin : mat("clay", "#e9ecef", { roughness: 0.85 });
  const sleeve = ghost > 0 ? skin : mat("clay", "#2a3550", { roughness: 0.9 });
  const pr = c01(press);
  const y = at[1] + lift * (1 - pr);
  // the finger bends more while lifted (ready to strike) and straightens onto the key
  const bend = 0.12 * (1 - pr);
  const curled = (x: number, r: number, l: number, i: number) => (
    <group key={i} position={[x, 0.02, -0.02]}>
      {/* knuckle, then the finger folding down under the palm and back toward it */}
      <mesh material={skin} castShadow><sphereGeometry args={[r * 1.1, 14, 10]} /></mesh>
      <group rotation-x={-1.9}>
        <mesh position={[0, l / 2, 0]} material={skin} castShadow><capsuleGeometry args={[r, l, 5, 12]} /></mesh>
        <group position={[0, l, 0]} rotation-x={-1.5}>
          <mesh position={[0, l * 0.4, 0]} material={skin} castShadow><capsuleGeometry args={[r * 0.95, l * 0.8, 5, 12]} /></mesh>
        </group>
      </group>
    </group>
  );
  return (
    <group position={[at[0], y, at[2]]} rotation-y={yaw}>
      <Seg r={0.052} len={0.1} rx={0.3 - bend} skin={skin} shade={shade} first>
        <mesh position={[0, -0.04, 0.045]} rotation-x={-0.2} scale={[0.8, 1.15, 0.32]} material={nail}><sphereGeometry args={[0.052, 14, 10]} /></mesh>
        <Seg r={0.056} len={0.13} rx={0.5 + bend} skin={skin} shade={shade}>
          <Seg r={0.06} len={0.17} rx={0.4 + bend} skin={skin} shade={shade}>
            {/* the hand: index knuckle here, the palm running on along +y, back of the hand facing +z */}
            <mesh material={skin} castShadow><sphereGeometry args={[0.068, 16, 12]} /></mesh>
            <group rotation-x={0.25}>
              <mesh position={[0.15, 0.2, -0.01]} scale={[0.25, 0.27, 0.085]} material={skin} castShadow><sphereGeometry args={[1, 24, 16]} /></mesh>
              {/* the knuckle ridge on the back of the hand */}
              <mesh position={[0.15, 0.01, 0.02]} rotation-z={Math.PI / 2} material={skin} castShadow><capsuleGeometry args={[0.06, 0.3, 5, 14]} /></mesh>
              {curled(0.12, 0.054, 0.12, 0)}
              {curled(0.23, 0.05, 0.11, 1)}
              {curled(0.32, 0.043, 0.09, 2)}
              {/* the thumb along the inner side, pointing down toward the keys */}
              <group position={[-0.06, 0.2, -0.07]} rotation-z={-0.5} rotation-x={-0.9}>
                <mesh position={[0, 0.1, 0]} material={skin} castShadow><capsuleGeometry args={[0.055, 0.14, 5, 12]} /></mesh>
                <mesh position={[0, 0.24, 0]} material={skin} castShadow><capsuleGeometry args={[0.05, 0.08, 5, 12]} /></mesh>
              </group>
              {/* wrist, cuff and sleeve going back */}
              <mesh position={[0.15, 0.48, -0.02]} scale={[1.3, 1, 0.8]} material={skin} castShadow><capsuleGeometry args={[0.13, 0.16, 6, 16]} /></mesh>
              <mesh position={[0.15, 0.66, -0.02]} scale={[1.25, 1, 0.85]} material={cuff} castShadow><cylinderGeometry args={[0.16, 0.16, 0.1, 22]} /></mesh>
              <mesh position={[0.15, 0.95, -0.02]} scale={[1.25, 1, 0.85]} material={sleeve} castShadow><cylinderGeometry args={[0.17, 0.19, 0.5, 22]} /></mesh>
            </group>
          </Seg>
        </Seg>
      </Seg>
    </group>
  );
};

/** Where the typebars would be: a ghost half-circle fan of `n` arms rising from a segment in front of the ball to its
 * print point, glowing as an outline (`k` 0..1 fades it in and out). */
export const GhostFan: React.FC<{ k: number; at: V3; r?: number; n?: number; color?: string; f?: number }> = ({ k, at, r = 0.62, n = 18, color = "#9fd0ff", f = 0 }) => {
  const kq = Math.round(c01(k) * 10) / 10;
  if (kq <= 0) return null;
  const m = xray(color, Math.round((0.4 + 0.9 * kq) * 10) / 10);
  const tip: V3 = [at[0], at[1], at[2]];
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const a = (-70 + (140 * i) / (n - 1)) * (Math.PI / 180);
        const wob = 0.02 * Math.sin(f / 5 + i * 1.3);
        const base: V3 = [at[0] + r * Math.sin(a), at[1] - 0.55 + wob, at[2] + 0.18 + r * Math.cos(a)];
        const dx = tip[0] - base[0], dy = tip[1] - 0.06 - base[1], dz = tip[2] + 0.22 - base[2];
        const len = Math.hypot(dx, dy, dz) * (0.55 + 0.45 * kq);
        const yaw = Math.atan2(dx, dz), pitch = Math.atan2(Math.hypot(dx, dz), dy);
        return (
          <group key={i} position={base} rotation={[0, yaw, 0]}>
            <group rotation-x={pitch}>
              <mesh position={[0, len / 2, 0]} material={m} userData={{ noClip: true }}><boxGeometry args={[0.025, len, 0.012]} /></mesh>
              <mesh position={[0, len, 0]} material={m} userData={{ noClip: true }}><boxGeometry args={[0.05, 0.07, 0.03]} /></mesh>
            </group>
          </group>
        );
      })}
      <mesh position={[at[0], at[1] - 0.55, at[2] + 0.18]} rotation-x={Math.PI / 2} material={m} userData={{ noClip: true }}>
        <torusGeometry args={[r, 0.012, 6, 64, Math.PI * 0.78]} />
      </mesh>
    </group>
  );
};

/** The big "?" over a point (a one-glyph label). */
export const Ask: React.FC<{ at: V3; start?: number; end?: number; px?: number; color?: string }> = ({ at, start = 0, end, px = 130, color = TECH.amber }) => (
  <Label3D at={at} offset={[0, 0.02, 0]} text="?" start={start} end={end} px={px} color={color} align="center" dot={0.001} />
);

/** A faint ring round the spinning ball: its letters' blur while it whirls (`k` 0..1). */
export const SpinBlur: React.FC<{ at: V3; k: number; r?: number }> = ({ at, k, r = 0.172 }) => {
  const kq = Math.round(c01(k) * 10) / 10;
  if (kq <= 0) return null;
  return (
    <group position={at}>
      {[0.05, 0.0, -0.05, -0.1].map((dy, i) => (
        <mesh key={i} position={[0, dy, 0]} rotation-x={Math.PI / 2} material={mat("white", "#dfe5ee", { transparent: true, opacity: 0.12 * kq, depthWrite: false, roughness: 0.4, metalness: 0.6 })}>
          <torusGeometry args={[r * Math.cos(Math.asin(Math.min(0.95, Math.abs(dy) / r))) + 0.004, 0.018, 6, 48]} />
        </mesh>
      ))}
    </group>
  );
};

/** A glowing track along the machine's tilt (lower) or rotate (upper) tape, from the right end to the carrier. */
export function tapePath(which: "tilt" | "rotate", carrierX: number): V3[] {
  const y = (which === "tilt" ? SELECTRIC.tapes.y[0] : SELECTRIC.tapes.y[1]) * SELECTRIC.S;
  const z = SELECTRIC.tapes.z * SELECTRIC.S + 0.012;
  const bx = ballX(carrierX) + 0.3;
  const pts: V3[] = [];
  for (let i = 0; i <= 12; i++) pts.push([1.69 + (bx - 1.69) * (i / 12), y, z]);
  return pts;
}

/** A pull travelling along a tape: a bright bead at `u` (0 the right end .. 1 the carrier). */
export const TapePulse: React.FC<{ path: V3[]; u: number; color?: string; size?: number }> = ({ path, u, color = TECH.amber, size = 0.035 }) => {
  if (u <= 0 || u >= 1.2) return null;
  const t = c01(u) * (path.length - 1);
  const i = Math.min(path.length - 2, Math.floor(t)), fr = t - i;
  const a = path[i]!, b = path[i + 1]!;
  return (
    <mesh position={[lerp(a[0], b[0], fr), lerp(a[1], b[1], fr), lerp(a[2], b[2], fr) + 0.01]} material={glow(color, 1)} userData={{ noClip: true }}>
      <sphereGeometry args={[size, 14, 10]} />
    </mesh>
  );
};

/** A small steel tag on a chain (for a figure painted on it by the beat). */
export const SteelTag: React.FC<{ at: V3; w?: number; h?: number; swing?: number; children?: React.ReactNode }> = ({ at, w = 0.5, h = 0.3, swing = 0, children }) => (
  <group position={at} rotation-z={swing}>
    <mesh position={[0, -0.06, 0]} material={steel("#aab0b7")}><cylinderGeometry args={[0.005, 0.005, 0.12, 6]} /></mesh>
    <group position={[0, -0.12 - h / 2, 0]}>
      <Box args={[w, h, 0.012]} material={steel("#c9cdd3")} radius={0.004} />
      {children}
    </group>
  </group>
);

/** The rotate tree's weights (R1, R2, R2A and R5, which subtracts five) and the tilt tree's (T1, T2). */
export const ROT_W = [1, 2, 2, -5];
export const TILT_W = [1, 2];
/** A character's two-part code: which tilt and rotate latches its key hooks (0/1 each), from its place on the ball
 * (the band for tilt, the column within its half (-5..+5 about the middle) for rotate; Shift turns the other half to the paper). */
export function codeOf(ch: string): { tilt: number[]; rotate: number[] } {
  const s = ballSpot(ch) ?? [0, 0];
  // rotate: the column within the half is the weighted sum + 5 (no latch = the middle column)
  const row = s[0], col = (s[1] % 11) - 5;
  const tilt = [row & 1, (row >> 1) & 1];
  let rotate = [0, 0, 0, 0];
  for (let mask = 0; mask < 16; mask++) {
    const bits = [0, 1, 2, 3].map((i) => (mask >> i) & 1);
    if (bits.reduce((a, b, i) => a + b * ROT_W[i]!, 0) === col) { rotate = bits; break; }
  }
  return { tilt, rotate };
}

export const steelM = steel("#a9aeb5");

export { SELECTRIC, selectricPoint, charCarrierX };
export default {};
