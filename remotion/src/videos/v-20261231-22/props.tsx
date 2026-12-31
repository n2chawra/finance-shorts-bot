// Shared bits for v-20261231-22 (USS Gerald R. Ford's EMALS: a magnetic wave in a trough of coils under the deck pulls
// the shuttle and the jet hooked to it, on energy stored in spinning generator rotors; the older carriers' steam
// catapult for the contrast). The stages: the Ford's bow at night (the jet held at the origin while the deck runs back
// under it, so camera anchors ride with the jet), the gallery under the deck along the trough, a passage below deck, the
// rotor room, the catapult control station, an older carrier's deck by day cut open over its steam catapult, a living
// room. The word camera, tags and small helpers. Geometry only: no figures here; every figure comes from params.fig.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import {
  BevelGeometry, Bust3D, cue, glow, mat, Motes, paintedMetal, punch, Stage3D, steel, wordCamera,
  type CamAnchor, type CamKey, type V3, type WordCam,
} from "../../three/index";
import { Hornet, Sea, type HornetProps } from "../../three/Carrier";
import {
  DropTank, EMALS, FordDeck, HatchDoor, HullCut, JunctionBox, launchX, LaunchBar, NightSea, NightSky, Passage, PowerCables,
  TinyCarrier, type FordDeckProps,
} from "../../three/Emals";

type Mat = ReturnType<typeof mat>;

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const c01 = (x: number) => Math.min(1, Math.max(0, x));

/** A bevelled box. */
export const Box: React.FC<{ args: V3; radius?: number; position?: V3; rotY?: number; rotX?: number; rotZ?: number; material: Mat; castShadow?: boolean }> = ({
  args, radius = 0.02, position, rotY = 0, rotX = 0, rotZ = 0, material, castShadow = true,
}) => (
  <mesh position={position} rotation={[rotX, rotY, rotZ]} material={material} castShadow={castShadow} receiveShadow>
    <BevelGeometry args={args} radius={Math.max(0.008, radius)} />
  </mesh>
);

/** params.camera → Camera3D keys: the kit's word camera (moves on the word, lands, parks). Moves glide over up to 30
 * frames, never into the next word's move; the last lands inside the beat. `cams` overrides params.camera. */
export function camKeys(p: SceneProps, anchors: Record<string, CamAnchor>, cams?: WordCam[], fov = 38): CamKey[] {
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

/** The "ILLUSTRATION" tag, top right under the corner logo's row. */
export const IllTag: React.FC<{ text?: string }> = ({ text = "ILLUSTRATION" }) => (
  <div style={{ position: "absolute", top: 150, right: 160, padding: "6px 18px", borderRadius: 10, background: "rgba(8,11,22,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 44, fontWeight: 600, letterSpacing: 3, color: "#dfe5f2" }}>
    {text}
  </div>
);

/** A white flash over the frame (a cut on a word). */
export const Flash: React.FC<{ k: number; color?: string }> = ({ k, color = "255,255,255" }) => (k > 0.01 ? <div style={{ position: "absolute", inset: 0, background: `rgba(${color},${Math.min(0.85, k)})` }} /> : null);

// ---- the jet and its run ---------------------------------------------------------------------------------------------

/** The jet's origin height over the deck (its wheels on the deck top). */
export const JET_Y = 2.0;
/** The jet's deck x at the catapult, its launch bar over the shuttle at the track's start. */
export const J0 = EMALS.x0 - EMALS.barX;
/** The shuttle's deck x for a jet at deck x `x`. */
export const shuttleAt = (x: number) => x + EMALS.barX;
/** Frames into the run at which the hook's first frame (the flash-forward) and the loop's last frame meet. */
export const G0 = 30;
/** The run's acceleration (metres a frame²): the jet crosses the 94 m track in about three and a half seconds (slowed
 * for the picture; the real launch takes two to three). */
export const RUN_A = 0.0167;
/** The jet's deck x `g` frames into its run. */
export const runX = (g: number, a = RUN_A) => J0 + launchX(g, a);

/** The Hornet at the origin over the deck: `x` along, `dy` squashes it onto its legs, `pitch` (radians, + nose up)
 * about the main wheels; `bar` its launch bar (0 raised .. 1 on the shuttle), `tanks` two drop tanks under the wings. */
export const Jet: React.FC<HornetProps & { x?: number; y?: number; dy?: number; pitch?: number; bar?: number; barLit?: number; tanks?: boolean; children?: React.ReactNode }> = ({
  x = 0, y = 0, dy = 0, pitch = 0, bar = 0, barLit = 0, tanks = false, children, ...h
}) => (
  <group position={[x - 1.5, JET_Y + y + dy - 1.6, 0]} rotation-z={pitch}>
    <group position={[1.5, 1.6, 0]}>
      <Hornet {...h} />
      <LaunchBar down={bar} lit={barLit} />
      {tanks && [-1, 1].map((s) => <DropTank key={s} at={[-0.8, -0.75, s * 3.0]} />)}
      {tanks && <DropTank at={[-0.5, -1.05, 0]} len={3.2} r={0.3} />}
      {children}
    </group>
  </group>
);

/** The deck's props with `hit` (frames of the words the coils act on) added to every track's own. */
export function withHit(deck: FordDeckProps, hit?: number[]): FordDeckProps {
  if (!hit?.length) return deck;
  return { ...deck, tracks: (deck.tracks ?? [{ z: 0 }]).map((t) => ({ ...t, hit: [...(t.hit ?? []), ...hit] })) };
}

// ---- the Ford's bow at night -----------------------------------------------------------------------------------------

/** Anchors round the jet at the origin (world), the deck running back under it. */
export const JET_A: Record<string, CamAnchor> = {
  /** the flash-forward: close beside the nose, high enough to see down through the clear deck at the coils */
  jet: { look: [2.5, 0.6, 0], dir: [0.42, 0.6, -0.68], d: 26 },
  /** the flash-forward, pulled back: high ahead of the jet and to port, the whole Hornet racing at the camera over
   * the lit coils under the clear deck ahead of its nose (the hook's frame 0 and the loop's last) */
  run: { look: [5, 0.2, 0], dir: [0.7, 0.55, -0.46], d: 58 },
  /** the bow ahead of the jet, the jet and the island behind it */
  bow: { look: [4, 2.2, 0], dir: [0.82, 0.32, -0.48], d: 34 },
  /** the slot just ahead of the nose wheel */
  slot: { look: [9, 0, 0], dir: [0.35, 0.55, -0.76], d: 14 },
};

/** The Ford's bow at night. `X` is the jet's deck x (the deck, sea and sky run back by it so the jet stays at the
 * origin); `deck` the deck's props; `under` is drawn in the deck's frame, children in the world (the jet's frame).
 * No bloom on the deck stage (a far Hornet with bloom blacked out the frame in v-20261227-21). */
export const NightDeck: React.FC<{
  f: number; X: number; deck?: FordDeckProps; under?: React.ReactNode; overlay?: React.ReactNode; children?: React.ReactNode;
  dof?: number; light?: number; flood?: number; hit?: number[];
}> = ({ f, X, deck = {}, under, overlay, children, dof = 0.08, light = 0.45, flood = 1, hit }) => (
  <Freeze frame={f}>
    <Stage3D backdrop={{ top: "#04070f", bottom: "#132034", glow: "rgba(120,160,255,0.05)" }} floor={false} bloom={0} dof={dof} blur={0.5}
      light={light} keyFrom={[30, 40, -20]} shadowBox={26} fog={{ color: "#0b1525", near: 140, far: 620 }} overlay={overlay}>
      <directionalLight position={[60, 80, -50]} intensity={0.35} color="#b8c8ff" />
      <hemisphereLight args={["#34476d", "#0a0d12", 0.4]} />
      <NightSky />
      <group position={[-X, 0, 0]}>
        <group position={[0, -20, 0]}><NightSea t={f} /></group>
        <FordDeck f={f} hullD={20} {...withHit(deck, hit)} />
        {/* deck floodlights along the catapults */}
        {flood > 0.02 && [-70, -40, -10, 20].map((x) => <pointLight key={x} position={[x, 12, -16]} intensity={110 * flood} distance={55} decay={1.4} color="#e8eeff" />)}
        {under}
      </group>
      {children}
    </Stage3D>
  </Freeze>
);

/** The flight-deck crew round the catapult (deck frame, the jet at its start J0): the shooter in yellow ahead and to
 * port, two catapult crew in green by the nose, a safety officer in white aft. */
export const CREW = {
  shooter: [J0 + 14, 0, -10] as V3,
  green1: [J0 + 7.5, 0, 3.2] as V3,
  green2: [J0 + 8.5, 0, -3.6] as V3,
  safety: [J0 - 4, 0, -9] as V3,
};

// ---- under the deck: the gallery along the trough -----------------------------------------------------------------

/** The gallery under the flight deck beside the catapult trough (deck frame, no world shift): dark, lit by the coils
 * and a few work lamps; the trough's near wall left out. */
export const GalleryStage: React.FC<{ f: number; deck?: FordDeckProps; overlay?: React.ReactNode; children?: React.ReactNode; dof?: number; lamps?: number; hit?: number[] }> = ({
  f, deck = {}, overlay, children, dof = 0.2, lamps = 1, hit,
}) => (
  <Freeze frame={f}>
    <Stage3D backdrop={{ top: "#0b0f16", bottom: "#030407", glow: "rgba(80,140,255,0.05)" }} floor={false} bloom={0.7} dof={dof} blur={0.5}
      light={0.35} keyFrom={[6, 10, 12]} shadowBox={14} threshold={0.9} fog={{ color: "#070a10", near: 14, far: 70 }} overlay={overlay}>
      <hemisphereLight args={["#5a6a80", "#121418", 0.4]} />
      {[-58, -48, -38, -28].map((x) => <pointLight key={x} position={[x, -1.4, 3.2]} intensity={10 * lamps} distance={12} decay={1.6} color="#ffe2b8" />)}
      <Motes f={f} spec={{ c: [-50, -1.6, 2], r0: 1, r1: 8, size: 0.015, n: 900, color: "#cfe3ff" }} opacity={0.5} />
      <FordDeck f={f} island={false} lights={0} hullD={20} {...withHit(deck, hit)} />
      {/* the gallery's floor and the far bulkhead behind the trough */}
      <mesh position={[-40, -EMALS.deckT - EMALS.troughD - 0.12, 2]} rotation-x={-Math.PI / 2} material={paintedMetal("#3c5246")} receiveShadow><planeGeometry args={[120, 8]} /></mesh>
      {children}
    </Stage3D>
  </Freeze>
);

// ---- the passage below deck to the machine room ------------------------------------------------------------------

/** The passage's door at its far (+x) end and the junction box the cables stop at. */
export const DOOR_X = 12;
export const JBOX: V3 = [6, 1.55, -1.32];
/** A below-deck passage (floor y = 0): cables along the ceiling into a junction box, the shut machine-room door at the
 * far end (`door` its props) and, behind it, `beyond` (drawn past x = DOOR_X). */
export const PassageStage: React.FC<{
  f: number; overlay?: React.ReactNode; children?: React.ReactNode; door?: React.ComponentProps<typeof HatchDoor>; cables?: React.ComponentProps<typeof PowerCables>;
  beyond?: React.ReactNode; dof?: number; lamps?: number; box?: number; hit?: number[];
}> = ({ f, overlay, children, door = {}, cables, beyond, dof = 0.25, lamps = 1, box = 0, hit }) => (
  <Freeze frame={f}>
    <Stage3D backdrop={{ top: "#121518", bottom: "#050607" }} floor={false} bloom={0.6} dof={dof} blur={0.5}
      light={0.4} keyFrom={[-6, 8, 10]} shadowBox={10} threshold={0.92} fog={{ color: "#0d1013", near: 10, far: 40 }} overlay={overlay}>
      <hemisphereLight args={["#c9d0d6", "#22201d", 0.35]} />
      <Motes f={f} spec={{ c: [0, 1.3, 0], r0: 1, r1: 7, size: 0.012, n: 700, color: "#ffe8c8" }} opacity={0.45} />
      <Passage x0={-16} x1={DOOR_X} lamps={lamps} />
      <PowerCables x0={-16} x1={JBOX[0] - 0.45} y={2.25} z={-0.9} {...cables} />
      <JunctionBox position={JBOX} lamp={box} />
      <group position={[DOOR_X, 0, 0]}><HatchDoor f={f} {...door} hit={[...(door.hit ?? []), ...(hit ?? [])]} /></group>
      {beyond}
      {children}
    </Stage3D>
  </Freeze>
);

// ---- the rotor room ------------------------------------------------------------------------------------------------

/** The generators' places in the rotor room (floor y = 0, back wall at z = -3.6) and the wall timer's face. */
export const GENS: V3[] = [[-6.2, 0, 0], [0, 0, 0], [6.2, 0, 0]];
export const TIMER: V3 = [5.2, 3.3, -3.45];
export const LAMP: V3 = [5.2, 4.35, -3.45];

/** The machine room: a long low room with a steel floor, the back bulkhead with frames and a painted band, cable runs
 * from the deckhead down into each generator, a timer panel and a lamp on the wall. The generators are children. */
export const RotorRoom: React.FC<{ f: number; overlay?: React.ReactNode; children?: React.ReactNode; dof?: number; lamps?: number; feed?: number; lampOn?: number; lampColor?: string; timer?: React.ReactNode }> = ({
  f, overlay, children, dof = 0.15, lamps = 1, feed = 0, lampOn = 0, lampColor = "#3dff7a", timer,
}) => {
  const wall = paintedMetal("#8b948f");
  const H = 5.4, BZ = -3.6;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={{ top: "#14181c", bottom: "#07090b" }} floor={false} bloom={0.6} dof={dof} blur={0.5}
        light={0.5} keyFrom={[6, 12, 10]} shadowBox={12} threshold={0.93} fog={{ color: "#101418", near: 16, far: 60 }} overlay={overlay}>
        <hemisphereLight args={["#c9d6e0", "#24221f", 0.45]} />
        {[-6, 0, 6].map((x) => <pointLight key={x} position={[x, H - 0.5, 1]} intensity={18 * lamps} distance={14} decay={1.5} color="#ffe6c4" />)}
        <Motes f={f} spec={{ c: [0, 2.5, 0], r0: 2, r1: 9, size: 0.018, n: 1000, color: "#ffe6c4" }} opacity={0.5} />
        <mesh position={[0, 0, 0]} rotation-x={-Math.PI / 2} material={steel("#4b5156")} receiveShadow><planeGeometry args={[30, 12]} /></mesh>
        <mesh position={[0, 0.01, 2.6]} rotation-x={-Math.PI / 2} material={paintedMetal("#d6b12a")}><planeGeometry args={[30, 0.14]} /></mesh>
        <mesh position={[0, H / 2, BZ]} material={wall} receiveShadow><planeGeometry args={[30, H]} /></mesh>
        <mesh position={[0, 0.9, BZ + 0.02]} material={paintedMetal("#4f6a5d")}><planeGeometry args={[30, 0.5]} /></mesh>
        {Array.from({ length: 21 }, (_, i) => <Box key={i} args={[0.14, H, 0.22]} position={[-15 + i * 1.5, H / 2, BZ + 0.11]} material={paintedMetal("#6f7d75")} />)}
        {/* cable runs from the deckhead into each generator's terminal box, glowing when power flows in */}
        {GENS.map((g, i) => (
          <group key={i}>
            {[-0.3, 0, 0.3].map((z) => (
              <mesh key={z} position={[g[0], 4.4 + 0.5, g[2] + z]} material={feed > 0.05 ? glow("#38e1ff", 0.4 + 0.6 * feed) : mat("clay", "#1d1f23")}>
                <cylinderGeometry args={[0.07, 0.07, 1.6, 10]} />
              </mesh>
            ))}
          </group>
        ))}
        <Box args={[30, 0.3, 1.2]} position={[0, H - 0.2, 0]} material={steel("#7d8489")} />
        {/* the timer panel and its lamp */}
        <Box args={[2.4, 1.3, 0.12]} position={[TIMER[0], TIMER[1], BZ + 0.06]} material={paintedMetal("#2a2f34")} />
        <mesh position={LAMP} material={lampOn > 0.05 ? glow(lampColor, 0.5 + 0.5 * lampOn) : mat("glossy", "#2c3a2f")}><sphereGeometry args={[0.18, 16, 12]} /></mesh>
        {timer}
        {children}
      </Stage3D>
    </Freeze>
  );
};

// ---- the older carrier by day ------------------------------------------------------------------------------------

/** An older carrier's bow by day, cut open below the deck along the catapult (deck frame, no world shift): the deck
 * (lighter, no lamps, no hull block), a cut-away hull with its side shell behind, the sea far below. `under` in the
 * deck's frame. */
export const DayDeck: React.FC<{ f: number; deck?: FordDeckProps; overlay?: React.ReactNode; children?: React.ReactNode; dof?: number; light?: number; cut?: boolean; grain?: number; hullTone?: string }> = ({
  f, deck = {}, overlay, children, dof = 0.08, light = 0.6, cut = true, grain, hullTone,
}) => (
  <Freeze frame={f}>
    <Stage3D backdrop={{ top: "#3d6ea8", bottom: "#b8d0e2", glow: "rgba(255,255,255,0.06)" }} floor={false} bloom={0} dof={dof} blur={0.5}
      light={light} keyFrom={[14, 26, 10]} shadowBox={24} threshold={0.97} fog={{ color: "#a3bfd3", near: 140, far: 420 }} overlay={overlay} grain={grain}>
      <directionalLight position={[30, 50, 20]} intensity={0.9} color="#fff1dc" />
      <directionalLight position={[-25, 30, -45]} intensity={0.6} color="#dfe9f5" />
      <hemisphereLight args={["#b1cdea", "#2a4256", 0.55]} />
      <group position={[0, -24, 0]}><Sea t={f * 10} speed={1} /></group>
      <FordDeck f={f} day hull={!cut} hullD={22} islandX={-112} {...deck} />
      {cut && <HullCut x0={EMALS.stern} x1={EMALS.bow - 6} depth={22} z={-7} tone={hullTone} />}
      {children}
    </Stage3D>
  </Freeze>
);

// ---- the living room -------------------------------------------------------------------------------------------

/** The TV's screen centre (it faces +x toward the sofa), its size. */
export const TV: V3 = [-1.9, 1.25, 0.2];
export const TV_W = 1.7, TV_H = 0.96;
/** The man's and the kid's head centres on the sofa (they face -x, toward the TV). */
export const MAN: V3 = [1.6, 1.22, 0.55];
export const KID: V3 = [1.62, 1.03, -0.3];

/** A seated person facing -x: a Bust3D head and shoulders (scaled to metres), a torso, thighs and shins; `arm` raises
 * the right forearm (a remote in the hand), `lean` tips them toward the TV. */
const Seated: React.FC<{ head: V3; s: number; shirt: string; trousers: string; hair: string; arm?: number; lean?: number; look?: [number, number]; lit?: number; tone?: string; remote?: boolean; nod?: number }> = ({
  head, s, shirt, trousers, hair, arm = 0, lean = 0, look = [0, 0], lit = 0, tone = "#d2ad92", remote = false, nod = 0,
}) => {
  const body = mat("clay", shirt);
  const legs = mat("clay", trousers);
  const k = s / 0.14;
  const seatY = 0.5;
  return (
    <group position={[head[0], seatY, head[2]]} rotation-z={0.25 * lean}>
      {/* torso up to the shoulders, thighs forward toward the TV, shins down */}
      <Box args={[0.28 * k, (head[1] - seatY - 0.2 * k), 0.42 * k]} position={[0.02, (head[1] - seatY - 0.2 * k) / 2, 0]} radius={0.08 * k} material={body} />
      {[-1, 1].map((z) => (
        <group key={z}>
          <Box args={[0.5 * k, 0.15 * k, 0.16 * k]} position={[-0.25 * k, 0.04, z * 0.1 * k]} radius={0.06 * k} material={legs} />
          <Box args={[0.14 * k, seatY, 0.14 * k]} position={[-0.5 * k, -seatY / 2 + 0.02, z * 0.1 * k]} radius={0.05 * k} material={legs} />
        </group>
      ))}
      {/* the right forearm with the remote, raised by `arm` toward the TV */}
      <group position={[0.02, (head[1] - seatY) - 0.42 * k, -0.2 * k]} rotation-z={-0.3 - 1.0 * arm}>
        <mesh position={[-0.15 * k, 0, 0]} rotation-z={Math.PI / 2} material={body}><capsuleGeometry args={[0.045 * k, 0.26 * k, 4, 8]} /></mesh>
        {remote && <Box args={[0.16, 0.03, 0.05]} position={[-0.34 * k, 0.02, 0]} radius={0.01} material={mat("blackPlastic", "#151619")} />}
      </group>
      <group position={[0, head[1] - seatY, 0]} rotation-y={-Math.PI / 2} rotation-x={nod} scale={s}>
        <Bust3D tone={tone} hair={hair} shirt={shirt} look={look} lit={lit} litColor="#9fc8ff" blink={`seat${head[2]}`} />
      </group>
    </group>
  );
};

/** A living room at night lit by the TV: the TV on a low cabinet against the wall (screen facing +x), the sofa facing
 * it with an older man (remote in hand) and a kid, a lamp, a rug, a window with blinds; `screen` draws on the TV. */
export const LivingRoom: React.FC<{ f: number; glowK: number; overlay?: React.ReactNode; screen?: React.ReactNode; arm?: number; lean?: number; look?: [number, number]; children?: React.ReactNode }> = ({
  f, glowK, overlay, screen, arm = 0, lean = 0, look = [0, 0], children,
}) => {
  const sofa = mat("clay", "#6b4a3a", { roughness: 0.9 });
  const wall = mat("clay", "#3c4352", { roughness: 0.95 });
  const g = c01(glowK);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={{ top: "#0b0d14", bottom: "#05060a" }} floor={false} bloom={0.5} dof={0.25} blur={0.4}
        light={0.25} keyFrom={[-3, 4, 2]} shadowBox={5} threshold={0.95} overlay={overlay}>
        <hemisphereLight args={["#46506a", "#121010", 0.3]} />
        {/* the TV's light on the sofa, flickering a little with the picture */}
        <pointLight position={[TV[0] + 0.6, TV[1], TV[2]]} intensity={(4 + 6 * g) * (1 + 0.08 * Math.sin(f / 3))} distance={6} decay={1.4} color="#a8c8ff" />
        <pointLight position={[2.6, 1.6, -2.0]} intensity={1.6} distance={4} decay={1.6} color="#ffc98a" />
        <mesh rotation-x={-Math.PI / 2} material={mat("clay", "#4a3b31", { roughness: 0.9 })} receiveShadow><planeGeometry args={[10, 8]} /></mesh>
        <mesh position={[0.2, 0.006, 0.1]} rotation-x={-Math.PI / 2} material={mat("clay", "#5c6a7c", { roughness: 1 })}><planeGeometry args={[3.0, 2.2]} /></mesh>
        <mesh position={[-2.3, 1.6, 0]} rotation-y={Math.PI / 2} material={wall} receiveShadow><planeGeometry args={[8, 3.2]} /></mesh>
        <mesh position={[0.5, 1.6, -2.6]} material={wall} receiveShadow><planeGeometry args={[6, 3.2]} /></mesh>
        {/* window with blinds on the back wall, moonlight through it */}
        <Box args={[1.3, 1.1, 0.05]} position={[0.9, 1.7, -2.57]} material={mat("glossy", "#1a2436")} />
        {Array.from({ length: 9 }, (_, i) => <Box key={i} args={[1.25, 0.04, 0.02]} position={[0.9, 1.25 + i * 0.11, -2.53]} material={mat("clay", "#9aa3ae")} castShadow={false} />)}
        {/* the TV and its cabinet */}
        <Box args={[0.5, 0.45, 1.9]} position={[-2.0, 0.23, TV[2]]} material={mat("clay", "#2b2622")} />
        <Box args={[0.06, TV_H + 0.06, TV_W + 0.06]} position={[TV[0] - 0.04, TV[1], TV[2]]} material={mat("blackPlastic", "#0c0d10")} />
        <mesh position={[TV[0] - 0.005, TV[1], TV[2]]} rotation-y={Math.PI / 2} material={mat("white", "#0a1020", { emissive: "#24406a", emissiveIntensity: 0.3 + 0.5 * g })}><planeGeometry args={[TV_W, TV_H]} /></mesh>
        {screen}
        {/* the sofa facing the TV */}
        <group position={[1.75, 0, 0.1]}>
          <Box args={[0.95, 0.45, 2.3]} position={[0, 0.27, 0]} radius={0.12} material={sofa} />
          <Box args={[0.25, 0.75, 2.3]} position={[0.42, 0.68, 0]} radius={0.1} material={sofa} />
          {[-1, 1].map((s) => <Box key={s} args={[0.95, 0.62, 0.22]} position={[0, 0.4, s * 1.15]} radius={0.1} material={sofa} />)}
          <Box args={[0.7, 0.14, 1.0]} position={[-0.05, 0.56, 0.55]} radius={0.06} material={mat("clay", "#7a5644")} />
          <Box args={[0.7, 0.14, 1.0]} position={[-0.05, 0.56, -0.5]} radius={0.06} material={mat("clay", "#7a5644")} />
        </group>
        <Seated head={MAN} s={0.15} shirt="#5b6f8a" trousers="#2f3540" hair="#8e8a86" tone="#d9b49a" arm={arm} lean={lean} look={look} lit={0.25 + 0.4 * g} remote />
        <Seated head={KID} s={0.115} shirt="#c8483c" trousers="#2d4a74" hair="#3b2a20" tone="#e2bc9e" lean={0.5 * lean} look={look} lit={0.25 + 0.4 * g} />
        {/* a floor lamp in the corner */}
        <group position={[2.6, 0, -2.0]}>
          <mesh position={[0, 0.8, 0]} material={steel("#8c8f93")}><cylinderGeometry args={[0.02, 0.02, 1.6, 8]} /></mesh>
          <mesh position={[0, 1.65, 0]} material={mat("clay", "#efe2c8", { emissive: "#ffc98a", emissiveIntensity: 0.6 })}><cylinderGeometry args={[0.16, 0.22, 0.28, 20, 1, true]} /></mesh>
        </group>
        {children}
      </Stage3D>
    </Freeze>
  );
};

/** The drawn carrier on the TV (in front of the screen, facing the sofa): our own drawing, small. */
export const TvPicture: React.FC<{ jetX: number; dry: number; f?: number; hit?: number[]; children?: React.ReactNode }> = ({ jetX, dry, f = 0, hit, children }) => (
  <group position={[TV[0] + 0.26, TV[1] - 0.16, TV[2]]} rotation-z={-0.45} scale={0.26 * (1 + 0.05 * punch(f, hit))}>
    <group rotation-y={Math.PI / 2}>
      <TinyCarrier jetX={jetX} dry={dry} />
      {children}
    </group>
  </group>
);

export { EMALS };
export default IllTag;
