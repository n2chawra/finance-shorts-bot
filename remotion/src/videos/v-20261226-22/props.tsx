// Shared bits for v-20261226-22 (how the F-14 Tomcat's swing wings sweep themselves): the open sea seen from above with
// the jet flying over it (the sea streams back under it, the jet stays at the origin), a US carrier's flat deck with
// its angled landing lane, wires and island (the jet comes to it), the high sky above a cloud deck, a dark living room
// with a TV for the loop, the camera anchors on the jet's parts, the word camera and the overlay tag. Geometry only: no
// figures here; every figure comes from params.fig.
import React from "react";
import { Easing, Freeze, random } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import {
  BevelGeometry, cue, Dots3D, glow, mat, Motes, paintedMetal, PuffDeck, Stage3D, StarDome, steel, wordCamera,
  type CamAnchor, type CamKey, type V3, type WordCam,
} from "../../three/index";
import { Sea } from "../../three/daylight/carrier";
import { Tomcat, TOMCAT, tomcatPoint, type TomcatProps } from "../../three/Tomcat";

type Mat = ReturnType<typeof mat>;

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** The hook's frame 0 (the loop's last frame lands here too): the wings part-way back and still sliding. */
export const HOOK0 = { sweep: 27, rate: 0.12 } as const;

/** How far under the jet the sea lies in the open-sea shots (m). */
export const SEA_H = 70;

/** A bevelled box. */
export const Box: React.FC<{ args: V3; radius?: number; position?: V3; rotY?: number; rotX?: number; rotZ?: number; material: Mat; castShadow?: boolean; receiveShadow?: boolean }> = ({
  args, radius = 0.02, position, rotY = 0, rotX = 0, rotZ = 0, material, castShadow, receiveShadow,
}) => (
  <mesh position={position} rotation={[rotX, rotY, rotZ]} material={material} castShadow={castShadow} receiveShadow={receiveShadow}>
    <BevelGeometry args={args} radius={Math.max(0.008, radius)} />
  </mesh>
);

/** Camera anchors on the jet at the origin (world = jet frame). The top views look from a little behind, so the nose
 * points up the frame and the right wing is on the right; their look points sit aft of the jet's middle so the jet sits
 * in the upper part of the frame, clear of the captions. */
export const A: Record<string, CamAnchor> = {
  /** the hook's frame 0: close above the right glove, the canopy and the sliding wing (close = 0.5 d) */
  glove: { look: [0.2, 0.2, 2.6], dir: [-0.42, 1, 0.62], d: 66 },
  /** the hook's frame 0 (and the loop's last): the whole jet from above and behind the right side, the right wing and
   * its glove a little nearer the middle so the sliding wing is the biggest moving thing */
  hook0: { look: [-0.8, 0, 1.6], dir: [-0.38, 1, 0.42], d: 50 },
  /** the whole jet from above and behind the right side */
  jet: { look: [-2.4, 0, 0.6], dir: [-0.38, 1, 0.42], d: 52 },
  /** the right pivot from above, the glove and the panel root */
  pivot: { look: [-0.6, 0.1, 3.0], dir: [-0.3, 1, 0.75], d: 62 },
  /** straight above (wide = the whole spread jet) */
  top: { look: [-3.6, 0, 0], dir: [-0.22, 1, 0], d: 27 },
  /** straight above, closer: the swept jet fills the width */
  swept: { look: [-3, 0, 0], dir: [-0.22, 1, 0], d: 44 },
  /** the wing box, both actuators and the shaft through the x-rayed skin, from above */
  box: { look: [-2.4, 0, 0], dir: [-0.25, 1, 0.02], d: 23 },
  /** the right actuator close */
  actuator: { look: tomcatPoint("actuatorR", 40), dir: [-0.3, 1, 0.3], d: 13 },
  /** the shaft along the box */
  shaft: { look: [-1.4, 0, 0], dir: [-0.35, 1, 0.12], d: 18 },
  /** both wings from above, medium */
  wings: { look: [-2.8, 0, 0], dir: [-0.25, 1, 0.05], d: 40 },
  /** the cockpit and the computer behind it, from ahead and to the right */
  cockpit: { look: [3.6, 0.8, 0.2], dir: [0.8, 0.55, 0.85], d: 15 },
  cadc: { look: [3.55, 0.86, 0], dir: [0.8, 0.62, 0.85], d: 6 },
  /** the nose and its probe */
  nose: { look: [8.6, 0.1, 0.1], dir: [0.55, 0.45, 1], d: 10 },
  /** the canopy and the crew from above and to the left (the dart's '?') */
  canopy: { look: [3.2, 0.9, -0.6], dir: [-0.3, 1, -0.45], d: 46 },
  /** high in the sky beside the jet */
  high: { look: [-1.5, 0.2, 0.6], dir: [-0.6, 1, 0.55], d: 42 },
};

/** params.camera → Camera3D keys: the kit's word camera (moves on the word, lands, parks). Moves glide over up to 30
 * frames, never past 4 frames before the next word's move; the last lands inside the beat. */
export function camKeys(p: SceneProps, anchors: Record<string, CamAnchor> = A, cams?: WordCam[], fov = 38): CamKey[] {
  const list = cams ?? (((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[]);
  const keys = wordCamera(p.beat.events, list, anchors, 30, fov);
  for (let i = 2; i < keys.length; i += 2) {
    const start = keys[i - 1]!, land = keys[i]!;
    if (land.cut || start.f >= land.f) continue;
    const next = keys[i + 1]?.f;
    land.f = Math.max(land.f, Math.min(start.f + 30, next !== undefined ? next - 4 : start.f + 30));
    if (next === undefined) land.f = Math.max(start.f + 6, Math.min(land.f, p.beat.frames - 3));
  }
  return keys;
}

/** An angle that moves at `base` a frame, `fast` from frame `at` (ramping over `ramp` frames): the sea's travel. */
export function travel(f: number, base: number, fast = base, at = 1e9, ramp = 12): number {
  if (f <= at) return f * base;
  const d = f - at;
  const r = Math.min(d, ramp);
  return at * base + r * base + ((fast - base) * r * r) / (2 * ramp) + Math.max(0, d - ramp) * fast;
}

/** The "ILLUSTRATION" tag, top right under the corner logo's row. */
export const IllTag: React.FC = () => (
  <div style={{ position: "absolute", top: 150, right: 160, padding: "6px 18px", borderRadius: 10, background: "rgba(8,11,22,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 44, fontWeight: 600, letterSpacing: 3, color: "#dfe5f2" }}>
    ILLUSTRATION
  </div>
);

/** White caps on the sea (drifting back with the sea's travel `s`, metres), round the origin. */
const Caps: React.FC<{ s: number; y: number; n?: number; span?: number; seed?: string }> = ({ s, y, n = 45, span = 160, seed = "cap" }) => {
  const m = glow("#eef6fa", 0.35);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const x = ((((random(`${seed}x${i}`) * span - s) % span) + span) % span) - span / 2;
        const z = (random(`${seed}z${i}`) - 0.5) * span * 0.7;
        const l = 0.6 + 1.2 * random(`${seed}l${i}`);
        return <mesh key={i} position={[x, y, z]} rotation-x={-Math.PI / 2} material={m}><planeGeometry args={[l, 0.5]} /></mesh>;
      })}
    </group>
  );
};

/** The jet: the Tomcat at a pose (position, pitch in radians). */
export const Jet: React.FC<TomcatProps & { at?: V3; pitch?: number; yaw?: number; children?: React.ReactNode }> = ({ at = [0, 0, 0], pitch = 0, yaw = 0, children, ...t }) => (
  <group position={at} rotation={[0, yaw, pitch]}><Tomcat {...t} />{children}</group>
);

/** wraps x into a span round the origin (things drifting back with the sea's travel) */
const wrap = (x: number, span: number) => ((((x + span / 2) % span) + span) % span) - span / 2;

/** The sea's detail the eye (and the empty-frame gate) reads from altitude: swell crests and troughs in long broken
 * bands across the flight path, foam patches, an escort ship with its white wake, and scattered low clouds between
 * the jet and the sea with their shadows on the water. All drift back with the sea's travel `s` (metres); the clouds
 * a little slower (they are nearer). Sea frame: the water at y = 0, `h` the jet's height above it. */
const SeaDetail: React.FC<{ s: number; f: number; h: number }> = ({ s, f, h }) => {
  const crest = mat("white", "#9cc3d8", { transparent: true, opacity: 0.16, roughness: 0.9, depthWrite: false });
  const trough = mat("white", "#0d3550", { transparent: true, opacity: 0.2, roughness: 1, depthWrite: false });
  const foam = glow("#f4fbff", 0.7);
  const shadow = mat("white", "#062033", { transparent: true, opacity: 0.38, roughness: 1, depthWrite: false });
  const cloud = mat("clay", "#f6f8fb", { roughness: 1 });
  const cloudBase = mat("clay", "#c9d3de", { roughness: 1 });
  const hull = paintedMetal("#5e666e");
  const SPAN = 220;
  const rows = 44;
  const bands: React.ReactNode[] = [];
  // soft swell: broad, short, low-contrast ellipses, each row's pieces staggered so no long straight slash forms
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < 5; j++) {
      const x = wrap(i * (SPAN / rows) + (random(`bj${i}.${j}`) - 0.5) * 4 - s, SPAN);
      const z = -110 + j * 44 + (random(`bz${i}.${j}`) - 0.5) * 30;
      const len = 4 + 5 * random(`bl${i}.${j}`);
      const yaw = Math.PI * random(`by${i}.${j}`);
      const w = 2.2 + 2.2 * random(`bw${i}.${j}`);
      bands.push(<mesh key={`c${i}.${j}`} position={[x, 0.06, z]} rotation={[-Math.PI / 2, 0, yaw]} scale={[w, len, 1]} material={crest}><circleGeometry args={[0.5, 20]} /></mesh>);
      bands.push(<mesh key={`t${i}.${j}`} position={[x + 2.4, 0.04, z + 5]} rotation={[-Math.PI / 2, 0, yaw]} scale={[w * 1.6, len * 1.4, 1]} material={trough}><circleGeometry args={[0.5, 20]} /></mesh>);
    }
  }
  const patches = Array.from({ length: 70 }, (_, i) => {
    const x = wrap(random(`fx${i}`) * SPAN - s, SPAN), z = (random(`fz${i}`) - 0.5) * 200;
    const r = 0.5 + 1.2 * random(`fr${i}`);
    return <mesh key={`f${i}`} position={[x, 0.09, z]} rotation-x={-Math.PI / 2} scale={[1.8, 1, 1]} material={foam}><circleGeometry args={[r, 12]} /></mesh>;
  });
  // the escort, steaming the same way slower than the jet, its wake a long white V behind it
  const ex = wrap(70 - s * 0.85, 520), ez = -125;
  const ship = (
    <group position={[ex, 0, ez]}>
      <Box args={[120, 7, 15]} radius={0.5} position={[0, 2, 0]} material={hull} castShadow />
      <Box args={[26, 9, 10]} radius={0.3} position={[8, 9, 0]} material={paintedMetal("#79818a")} castShadow />
      <Box args={[8, 5, 6]} radius={0.2} position={[-24, 7.5, 0]} material={paintedMetal("#79818a")} />
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[-60 - 70, 0.12, sd * 14]} rotation={[-Math.PI / 2, 0, sd * 0.2]} material={foam}><planeGeometry args={[150, 2.2 + 0]} /></mesh>
      ))}
      <mesh position={[-60 - 80, 0.1, 0]} rotation-x={-Math.PI / 2} material={glow("#e6f3fa", 0.45)}><planeGeometry args={[170, 7]} /></mesh>
    </group>
  );
  // low clouds about two fifths of the way up, and their shadows on the water (the sun is high and a little ahead)
  const CS = 300;
  const clouds = Array.from({ length: 12 }, (_, i) => {
    const x = wrap(random(`cx${i}`) * CS - s * 0.9 - f * 0.02, CS), z = (random(`cz${i}`) - 0.5) * 220;
    const r = 2.6 + 3.2 * random(`cr${i}`);
    const y = h * (0.07 + 0.06 * random(`cy${i}`));
    const k = 4 + Math.floor(random(`ck${i}`) * 3);
    return (
      <group key={`cl${i}`}>
        <group position={[x, y, z]}>
          <mesh position={[0, -0.1 * r, 0]} scale={[r * 1.5, r * 0.22, r]} material={cloudBase}><sphereGeometry args={[1, 16, 10]} /></mesh>
          {Array.from({ length: k }, (_, j) => {
            const a = random(`ca${i}.${j}`) * Math.PI * 2, rr = r * (0.3 + 0.6 * random(`cd${i}.${j}`));
            const ps = r * (0.45 + 0.35 * random(`cp${i}.${j}`));
            return <mesh key={j} position={[Math.cos(a) * rr, ps * 0.25, Math.sin(a) * rr * 0.7]} scale={[ps * 1.1, ps * 0.6, ps]} material={cloud}><sphereGeometry args={[1, 16, 12]} /></mesh>;
          })}
        </group>
        <mesh position={[x - 0.35 * y, 0.11, z - 0.3 * y]} rotation-x={-Math.PI / 2} scale={[r * 1.5, r, 1]} material={shadow}><circleGeometry args={[1, 24]} /></mesh>
      </group>
    );
  });
  return <group>{bands}{patches}{ship}{clouds}</group>;
};

/** The open sea in daylight, the jet's world: sky gradient, sun, haze, the sea `h` below with its swell, foam, an
 * escort and low clouds streaming back by `s` metres. Children are drawn in the jet's frame. */
export const SeaStage: React.FC<{ f: number; s: number; h?: number; overlay?: React.ReactNode; children?: React.ReactNode; dof?: number; light?: number; caps?: boolean }> = ({
  f, s, h = SEA_H, overlay, children, dof = 0.12, light = 0.42, caps = true,
}) => (
  <Freeze frame={f}>
    <Stage3D backdrop={{ top: "#3b6fae", bottom: "#a9c6de", glow: "rgba(255,255,255,0.05)" }} floor={false} bloom={0.45} dof={dof} blur={0.7} light={light}
      threshold={0.97} fog={{ color: "#8fb2cc", near: 150, far: 390 }} overlay={overlay}>
      <directionalLight position={[16, 40, 14]} intensity={1.05} color="#fff1dc" castShadow />
      <hemisphereLight args={["#a9c8ea", "#1b3c55", 0.4]} />
      <group position={[0, -h, 0]}>
        <Sea t={s * 10} speed={1} />
        {caps && <Caps s={s} y={0.08} />}
        <SeaDetail s={s} f={f} h={h} />
      </group>
      {children}
    </Stage3D>
  </Freeze>
);

/** The high sky above a cloud deck (the jet's speed run, and the turn): deep blue over a bright cloud floor. */
export const SkyStage: React.FC<{ f: number; speed?: number; overlay?: React.ReactNode; children?: React.ReactNode; dof?: number; dusk?: boolean; light?: number }> = ({
  f, speed = 1.2, overlay, children, dof = 0.12, dusk = false, light = 0.45,
}) => (
  <Freeze frame={f}>
    <Stage3D backdrop={dusk ? { top: "#0d1430", bottom: "#c4805c", glow: "rgba(255,170,120,0.1)" } : { top: "#0b2350", bottom: "#7aa6d6", glow: "rgba(170,210,255,0.08)" }}
      floor={false} bloom={0.55} dof={dof} blur={0.8} light={light} threshold={0.96} fog={{ color: dusk ? "#9a6c62" : "#86a8cf", near: 80, far: 260 }} overlay={overlay}>
      <directionalLight position={[14, 22, 10]} intensity={1.1} color={dusk ? "#ffd2a8" : "#f2f5ff"} castShadow />
      <hemisphereLight args={[dusk ? "#8a8fb8" : "#9fbfea", "#3a4458", 0.55]} />
      <StarDome n={dusk ? 90 : 40} r={240} bright={dusk ? 0.5 : 0.2} f={f} />
      <PuffDeck f={f} speed={speed} y={-58} z0={-140} zSpan={280} span={360} n={170} size={1.3} opacity={1} stretch={1.5}
        tint={dusk ? "#e7b9a0" : "#f2f5fa"} shade={dusk ? "#8a5a5a" : "#9aaac2"} />
      {children}
    </Stage3D>
  </Freeze>
);

// ---- the carrier ---------------------------------------------------------------------------------------------------

/** A US carrier (deck top at y = 0 in its own frame, bow toward +x, starboard +z): about 300 m of flat deck, the
 * landing lane angled 9 degrees to port from the stern, four arresting wires across it, the island on the starboard
 * side with its mast and a board on its side. */
export const CARRIER = { L: 300, W: 74, stern: -150, angle: 9, wires: [-118, -106, -94, -82], island: [10, 26] as [number, number], laneHalf: 13 } as const;

/** A point on the landing lane's centre line `u` metres from the stern (carrier frame). */
export function lanePoint(u: number): V3 {
  const a = (CARRIER.angle * Math.PI) / 180;
  return [CARRIER.stern + 4 + u * Math.cos(a), 0, 4 - u * Math.sin(a)];
}

export const Carrier: React.FC<{ f: number; board?: React.ReactNode; wireDip?: number }> = ({ f, board, wireDip = 0 }) => {
  const hull = paintedMetal("#6b7279");
  const deck = paintedMetal("#4a4f55");
  const white = mat("white", "#e9ece8", { roughness: 0.7 });
  const yellow = mat("white", "#e8c23a", { roughness: 0.7 });
  const islandM = paintedMetal("#7a8188");
  const dark = paintedMetal("#2c3036");
  const a = (CARRIER.angle * Math.PI) / 180;
  const { L, W, stern } = CARRIER;
  const laneLen = 230;
  const mid = lanePoint(laneLen / 2);
  return (
    <group>
      {/* hull and flight deck */}
      <Box args={[L, 14, W * 0.82]} radius={0.6} position={[0, -7.4, 0]} material={hull} receiveShadow />
      <Box args={[L * 0.86, 0.6, W]} radius={0.1} position={[10, -0.3, -2]} material={deck} receiveShadow />
      <Box args={[L * 0.18, 0.6, W * 0.62]} radius={0.1} position={[stern + L * 0.09, -0.3, 2]} material={deck} receiveShadow />
      {/* the angled landing lane: edge lines and the dashed centre line */}
      <group position={[mid[0], 0.02, mid[2]]} rotation-y={a}>
        {[-1, 1].map((s) => <Box key={s} args={[laneLen, 0.04, 0.6]} radius={0.01} position={[0, 0, s * CARRIER.laneHalf]} material={white} />)}
        {Array.from({ length: 22 }, (_, i) => <Box key={i} args={[5, 0.04, 0.45]} radius={0.01} position={[-laneLen / 2 + 6 + i * 10.4, 0, 0]} material={white} />)}
      </group>
      {/* the bow catapult tracks and the yellow taxi line */}
      {[-14, 8].map((z) => <Box key={z} args={[90, 0.04, 0.35]} radius={0.01} position={[90, 0.02, z]} material={dark} />)}
      <Box args={[220, 0.04, 0.35]} radius={0.01} position={[20, 0.03, 20]} material={yellow} />
      {/* the arresting wires across the lane on their bow springs */}
      {CARRIER.wires.map((x, i) => {
        const p = lanePoint(x - stern);
        const dip = i === 2 ? wireDip : 0;
        return (
          <group key={x} position={[p[0], 0, p[2]]} rotation-y={a}>
            <mesh position={[-dip * 4, 0.35, 0]} rotation-x={Math.PI / 2} material={steel("#b8bec6")}><cylinderGeometry args={[0.12, 0.12, CARRIER.laneHalf * 2, 8]} /></mesh>
            {[-1, 1].map((s) => <Box key={s} args={[0.6, 0.5, 0.6]} radius={0.05} position={[0, 0.25, s * CARRIER.laneHalf]} material={dark} />)}
          </group>
        );
      })}
      {/* the island on the starboard side: the block, its bridge windows, the mast and radar */}
      <group position={[CARRIER.island[0], 0, CARRIER.island[1]]}>
        <Box args={[34, 16, 10]} radius={0.3} position={[0, 8, 0]} material={islandM} castShadow />
        <Box args={[20, 6, 8]} radius={0.3} position={[-3, 19, 0]} material={islandM} castShadow />
        <Box args={[20.2, 1.2, 8.2]} radius={0.1} position={[-3, 19.6, 0]} material={mat("glossy", "#1c2733", { roughness: 0.1 })} />
        <mesh position={[-3, 28, 0]} material={steel("#8a9097")}><cylinderGeometry args={[0.35, 0.6, 12, 10]} /></mesh>
        <mesh position={[-3, 31, 0]} rotation-y={f * 0.08} material={steel("#a7adb4")}><boxGeometry args={[0.4, 1.6, 7]} /></mesh>
        {board}
      </group>
      {/* Tomcats parked along the starboard bow, their wings overswept for the deck (the parking position) */}
      {[44, 62, 80, 98].map((x, i) => (
        <group key={`pk${x}`} position={[x, -TOMCAT.groundY, 28 - (i % 2) * 2]} rotation-y={2.45}>
          <Tomcat f={0} sweep={75} gear={1} burn={0} crew={false} />
        </group>
      ))}
      {/* small life on deck: tractors and parked deck carts */}
      {[[60, -26], [72, -24], [-20, 30]].map(([x, z], i) => <Box key={i} args={[4, 1.6, 2.4]} radius={0.15} position={[x!, 0.8, z!]} material={paintedMetal(i ? "#d9d4c4" : "#e3c43b")} castShadow />)}
    </group>
  );
};

/** The carrier's world: the sea at the carrier's waterline, sky and haze; the carrier placed at `at` (its deck's
 * height), pitching by `pitch` radians about its middle. Children are in world (jet) coordinates. */
export const DeckStage: React.FC<{ f: number; at: V3; pitch?: number; s?: number; overlay?: React.ReactNode; children?: React.ReactNode; dawn?: boolean; carrier?: React.ReactNode; dof?: number }> = ({
  f, at, pitch = 0, s = 0, overlay, children, dawn = false, carrier, dof = 0.08,
}) => (
  <Freeze frame={f}>
    <Stage3D backdrop={dawn ? { top: "#2c3d6e", bottom: "#f0b27a", glow: "rgba(255,190,130,0.15)" } : { top: "#3b6fae", bottom: "#b9d2e6", glow: "rgba(255,255,255,0.05)" }}
      floor={false} bloom={0.45} dof={dof} blur={0.6} light={0.45} threshold={0.97}
      fog={{ color: dawn ? "#c8a08c" : "#9dbbd2", near: 160, far: 395 }} overlay={overlay}>
      <directionalLight position={dawn ? [-30, 18, 20] : [20, 40, 18]} intensity={1.1} color={dawn ? "#ffc690" : "#fff1dc"} castShadow />
      <hemisphereLight args={[dawn ? "#9aa3cc" : "#a9c8ea", "#1b3c55", 0.55]} />
      <group position={[at[0], at[1] - 18, at[2]]}><Sea t={s * 10} speed={1} /></group>
      <group position={at} rotation-z={pitch}>{carrier}</group>
      {children}
    </Stage3D>
  </Freeze>
);

// ---- the living room -----------------------------------------------------------------------------------------------

/** A dark living room at night: the TV on its stand against the back wall (screen centre at TV, facing +z), a sofa
 * with a friend seen from behind, a lamp, a rug; the TV's glow lights the room. `screen` is drawn inside the TV. */
export const TV: V3 = [0, 1.45, -2.6];
export const TV_W = 1.9, TV_H = 1.07;
export const Room: React.FC<{ f: number; glowK: number; overlay?: React.ReactNode; children?: React.ReactNode; screen?: React.ReactNode; nod?: number }> = ({ f, glowK, overlay, children, screen, nod = 0 }) => {
  const wall = mat("clay", "#262b37", { roughness: 0.9 });
  const floorM = mat("clay", "#3a2e28", { roughness: 0.8 });
  const sofa = mat("clay", "#3c4a66", { roughness: 0.9 });
  const flick = 0.85 + 0.15 * Math.sin(f * 0.7) * Math.sin(f * 0.23);
  const g = Math.round(glowK * flick * 10) / 10;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={{ top: "#06080f", bottom: "#0b0f1a" }} floor={false} bloom={0.7} dof={0.25} blur={0.6} light={0.4} threshold={0.92} overlay={overlay}>
        <hemisphereLight args={["#5a6a92", "#2a201c", 0.45]} />
        {g > 0 && <pointLight position={[TV[0], TV[1], TV[2] + 1.4]} intensity={40 * g} distance={12} color="#9cc8ff" />}
        <pointLight position={[2.4, 1.7, -1.2]} intensity={14} distance={7} color="#ffb070" />
        <Motes f={f} spec={{ c: [0, 1.4, -0.8], r0: 1.2, r1: 3.2, size: 0.02, n: 40, color: "#9cc8ff" }} />
        {/* floor, back wall, side wall, rug */}
        <mesh rotation-x={-Math.PI / 2} material={floorM} receiveShadow><planeGeometry args={[12, 12]} /></mesh>
        <mesh position={[0, 2.5, -3]} material={wall} receiveShadow><planeGeometry args={[12, 5]} /></mesh>
        <mesh position={[-3.2, 2.5, 0]} rotation-y={Math.PI / 2} material={wall}><planeGeometry args={[12, 5]} /></mesh>
        <mesh position={[0, 0.01, -0.6]} rotation-x={-Math.PI / 2} material={mat("clay", "#5a3b34")}><planeGeometry args={[3.6, 2.4]} /></mesh>
        {/* the TV stand and the TV: bezel, the dark screen, the picture */}
        <Box args={[2.6, 0.5, 0.5]} radius={0.04} position={[0, 0.25, -2.7]} material={mat("clay", "#2a211c")} castShadow />
        <Box args={[TV_W + 0.08, TV_H + 0.08, 0.06]} radius={0.02} position={[TV[0], TV[1], TV[2] - 0.04]} material={mat("blackPlastic", "#0b0c0e")} />
        <mesh position={[TV[0], TV[1], TV[2] - 0.005]} material={glow("#18324f", 0.4 + 0.5 * g)}><planeGeometry args={[TV_W, TV_H]} /></mesh>
        {screen}
        {/* the TV's backlight on the wall, breathing with the picture */}
        <mesh position={[TV[0], TV[1], TV[2] - 0.09]} material={glow("#3d7fd6", 0.05 + 0.08 * g)}><planeGeometry args={[TV_W + 0.35, TV_H + 0.3]} /></mesh>
        {/* a floating shelf above the TV: a model Tomcat with its wings swept (the friend is a fan), books, a small plant */}
        <Box args={[2.3, 0.05, 0.28]} radius={0.01} position={[0, 2.38, -2.84]} material={mat("clay", "#5a4234")} castShadow />
        <group position={[0.35, 2.52, -2.8]} rotation={[0, 0.5, 0.08]} scale={0.032}><Tomcat f={0} sweep={68} gear={1} crew={false} /></group>
        <mesh position={[0.35, 2.45, -2.8]} material={steel("#8a9097")}><cylinderGeometry args={[0.01, 0.04, 0.1, 10]} /></mesh>
        {Array.from({ length: 5 }, (_, i) => (
          <Box key={`sb${i}`} args={[0.07, 0.22 + 0.08 * random(`sbk${i}`), 0.18]} radius={0.01} position={[-0.95 + i * 0.09, 2.53, -2.84]} material={mat("clay", ["#c79a3a", "#2f5d7c", "#8a3b32", "#d8d2c4", "#4b6b3f"][i]!)} />
        ))}
        <mesh position={[-0.35, 2.47, -2.82]} material={mat("clay", "#a8693e")}><cylinderGeometry args={[0.06, 0.05, 0.12, 12]} /></mesh>
        <mesh position={[-0.35, 2.6, -2.82]} scale={[1, 0.8, 1]} material={mat("clay", "#3f7a45")}><sphereGeometry args={[0.11, 12, 10]} /></mesh>
        {/* a soundbar under the screen, its light on */}
        <Box args={[1.1, 0.08, 0.12]} radius={0.02} position={[0, 0.56, -2.6]} material={mat("blackPlastic", "#111317")} />
        <mesh position={[0.45, 0.56, -2.535]} material={glow("#7dffb0", 0.6)}><circleGeometry args={[0.012, 10]} /></mesh>
        {/* a shelf with books left of the TV and a framed print on the right */}
        <Box args={[1.1, 0.05, 0.3]} radius={0.01} position={[-2.0, 1.9, -2.82]} material={mat("clay", "#5a4234")} />
        <Box args={[1.1, 0.05, 0.3]} radius={0.01} position={[-2.0, 1.3, -2.82]} material={mat("clay", "#5a4234")} />
        {Array.from({ length: 14 }, (_, i) => (
          <Box key={i} args={[0.06, 0.26 + 0.1 * random(`bk${i}`), 0.2]} radius={0.01} position={[-2.48 + (i % 7) * 0.14, (i < 7 ? 1.93 : 1.33) + 0.15, -2.82]}
            material={mat("clay", ["#8a3b32", "#2f5d7c", "#c79a3a", "#4b6b3f", "#d8d2c4"][i % 5]!)} />
        ))}
        <Box args={[0.9, 0.65, 0.04]} radius={0.01} position={[2.0, 2.0, -2.96]} material={mat("clay", "#c9b48a")} />
        <mesh position={[2.0, 2.0, -2.935]} material={mat("clay", "#35506e")}><planeGeometry args={[0.76, 0.51]} /></mesh>
        <mesh position={[1.9, 1.95, -2.93]} material={mat("clay", "#e1a35a")}><circleGeometry args={[0.12, 20]} /></mesh>
        {/* a lamp in the corner */}
        <mesh position={[2.6, 0.75, -1.8]} material={steel("#6b6f75")}><cylinderGeometry args={[0.03, 0.05, 1.5, 10]} /></mesh>
        <mesh position={[2.6, 1.6, -1.8]} material={glow("#ffcf8a", 0.7)}><coneGeometry args={[0.28, 0.4, 20, 1, true]} /></mesh>
        {/* the sofa and the friend on it, from behind */}
        <group position={[0, 0, 1.3]}>
          <Box args={[2.6, 0.45, 0.95]} radius={0.12} position={[0, 0.42, 0]} material={sofa} castShadow />
          <Box args={[2.6, 0.75, 0.25]} radius={0.1} position={[0, 0.85, 0.42]} material={sofa} castShadow />
          {[-1, 1].map((s) => <Box key={s} args={[0.25, 0.65, 0.95]} radius={0.1} position={[s * 1.3, 0.62, 0]} material={sofa} />)}
          {/* the friend from behind: shoulders and back in a hoodie, one arm along the sofa's back, short hair over
              the head, ears, a hand holding a bowl of popcorn on the far side */}
          <group position={[0.25, 0.62, 0.05]}>
            <mesh position={[0, 0.38, 0.02]} scale={[1.45, 1, 0.85]} material={mat("clay", "#3d5a44")}><capsuleGeometry args={[0.2, 0.36, 8, 18]} /></mesh>
            <mesh position={[0, 0.66, 0.04]} scale={[1, 0.55, 0.8]} material={mat("clay", "#3d5a44")}><sphereGeometry args={[0.3, 20, 14]} /></mesh>
            <mesh position={[0, 0.74, 0.08]} rotation-x={0.4} material={mat("clay", "#344d3a")}><torusGeometry args={[0.13, 0.05, 10, 20]} /></mesh>
            <mesh position={[0, 0.8, 0]} material={mat("clay", "#b07a5a")}><cylinderGeometry args={[0.065, 0.075, 0.14, 14]} /></mesh>
            <group position={[0, 0.98 + 0.02 * nod, -0.02 * nod]} rotation-x={-0.12 * nod}>
              <mesh material={mat("clay", "#b07a5a")}><sphereGeometry args={[0.15, 22, 18]} /></mesh>
              <mesh position={[0, 0.03, 0.02]} scale={[1.05, 0.95, 1.05]} material={mat("clay", "#2a1c16")}><sphereGeometry args={[0.152, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.62]} /></mesh>
              {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.15, -0.01, 0]} scale={[0.4, 1, 0.7]} material={mat("clay", "#a46f52")}><sphereGeometry args={[0.045, 12, 10]} /></mesh>)}
            </group>
            {/* the near arm along the sofa back, the hand hanging over it */}
            <mesh position={[-0.42, 0.6, 0.22]} rotation={[0.2, 0, 1.25]} material={mat("clay", "#3d5a44")}><capsuleGeometry args={[0.06, 0.4, 6, 12]} /></mesh>
            <mesh position={[-0.68, 0.66, 0.3]} material={mat("clay", "#b07a5a")}><sphereGeometry args={[0.06, 14, 12]} /></mesh>
            {/* the popcorn bowl in the far hand */}
            <group position={[0.36, 0.34, -0.12]}>
              <mesh material={mat("glossy", "#c0392b")}><cylinderGeometry args={[0.15, 0.09, 0.12, 20, 1, true]} /></mesh>
              {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[(random(`pc${i}`) - 0.5) * 0.2, 0.07, (random(`pz${i}`) - 0.5) * 0.2]} material={mat("clay", "#f3e3b5")}><sphereGeometry args={[0.035, 8, 6]} /></mesh>)}
            </group>
          </group>
        </group>
        {/* a low coffee table between the sofa and the TV: a mug, the remote, a magazine */}
        <group position={[0, 0, -0.2]}>
          <Box args={[1.5, 0.06, 0.7]} radius={0.02} position={[0, 0.42, 0]} material={mat("clay", "#6b4a35")} castShadow />
          {[[-0.66, -0.28], [0.66, -0.28], [-0.66, 0.28], [0.66, 0.28]].map(([x, z], i) => <Box key={i} args={[0.06, 0.4, 0.06]} radius={0.01} position={[x!, 0.2, z!]} material={mat("clay", "#4e3626")} />)}
          <mesh position={[-0.4, 0.51, 0.05]} material={mat("glossy", "#e8e2d6")}><cylinderGeometry args={[0.06, 0.055, 0.12, 18]} /></mesh>
          <Box args={[0.06, 0.03, 0.26]} radius={0.01} position={[0.2, 0.47, 0.1]} rotY={0.4} material={mat("blackPlastic", "#15171a")} />
          <Box args={[0.36, 0.01, 0.26]} radius={0.004} position={[0.45, 0.455, -0.12]} rotY={-0.2} material={mat("clay", "#c8513d")} />
        </group>
        {/* a window on the side wall: the night city through it, curtains either side */}
        <group position={[-3.18, 2.1, -0.9]} rotation-y={Math.PI / 2}>
          <mesh material={mat("clay", "#0b1430")}><planeGeometry args={[1.8, 1.3]} /></mesh>
          {Array.from({ length: 36 }, (_, i) => {
            const on = random(`win${i}`) > 0.45;
            return <mesh key={i} position={[-0.8 + (i % 9) * 0.2, -0.55 + Math.floor(i / 9) * 0.14 + 0.05 * random(`wy${i}`), 0.005]} material={on ? glow("#ffd28a", 0.6) : mat("clay", "#16213d")}><planeGeometry args={[0.08, 0.06]} /></mesh>;
          })}
          {[-1, 1].map((sd) => <Box key={sd} args={[0.4, 1.8, 0.06]} radius={0.02} position={[sd * 1.05, -0.1, 0.05]} material={mat("clay", "#5a3346")} />)}
        </group>
        {/* a plant in the right corner */}
        <group position={[2.5, 0, -2.3]}>
          <mesh position={[0, 0.2, 0]} material={mat("clay", "#a8693e")}><cylinderGeometry args={[0.18, 0.14, 0.4, 16]} /></mesh>
          {Array.from({ length: 9 }, (_, i) => {
            const a = (i / 9) * Math.PI * 2;
            return <mesh key={i} position={[Math.cos(a) * 0.16, 0.62 + 0.15 * random(`lf${i}`), Math.sin(a) * 0.16]} rotation={[Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6]} scale={[0.5, 1.6, 0.18]} material={mat("clay", "#3f7a45")}><sphereGeometry args={[0.16, 10, 8]} /></mesh>;
          })}
        </group>
        {children}
      </Stage3D>
    </Freeze>
  );
};

/** Air drawn as glowing dots streaming in -x past a point (`from` → `to`), `n` dots, moving with `f`. */
export const Airflow: React.FC<{ f: number; from: V3; to: V3; spread?: number; n?: number; k?: number; speed?: number; color?: string; seed?: string; size?: number }> = ({
  f, from, to, spread = 0.6, n = 60, k = 1, speed = 1 / 24, color = "#bfe8ff", seed = "air", size = 0.06,
}) => {
  if (k <= 0.02) return null;
  const pts: V3[] = [];
  const m = Math.round(n * Math.min(1, k));
  for (let i = 0; i < m; i++) {
    const u = (random(`${seed}u${i}`) + f * speed) % 1;
    const a = random(`${seed}a${i}`) * Math.PI * 2, r = spread * Math.sqrt(random(`${seed}r${i}`)) * (1 - 0.8 * u);
    pts.push([from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u + r * Math.sin(a), from[2] + (to[2] - from[2]) * u + r * Math.cos(a)]);
  }
  return <Dots3D points={pts} color={color} size={size} bright={1.3} />;
};

export { TOMCAT, tomcatPoint };
export default IllTag;
