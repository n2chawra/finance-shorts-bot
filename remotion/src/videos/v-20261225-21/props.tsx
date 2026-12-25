// Shared bits for v-20261225-21 (Union Pacific's Big Boy: a hinged frame; the front engine swings out under a boiler
// bolted to the rear frame; the steam pipe to it has a ball joint): the mountain line at golden hour and by moonlight
// (the locomotive held still while the land runs under it), the plains, the roundhouse stall, the level crossing, the
// camera anchors, the word camera, the route clock and the tags. Geometry only: no figures here.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { cue, glow, rnd, Label3D, mat, Motes, punch, Stage3D, StarDome, TECH, wordCamera, type CamAnchor, type CamKey, type V3, type WordCam } from "../../three/index";
import { BB, BigBoy, TRACK, type BigBoyPart, type BigBoyPlace } from "../../three/BigBoy";
import { bigBoyOnRoute, Follow, routePoint, RouteTrack, SteamPipe, type Route, type SteamPipeProps } from "../../three/BigBoyRoute";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const out3 = (x: number) => 1 - Math.pow(1 - x, 3);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);
export { punch, TECH };

/** Wraps a thing the line names: a quick punch of scale about `at` on each hit frame. */
export const Punch: React.FC<{ f: number; hit: number | number[]; at?: V3; amount?: number; children: React.ReactNode }> = ({ f, hit, at = [0, 0, 0], amount = 0.03, children }) => {
  const s = 1 + amount * punch(f, hit);
  return (
    <group position={at}>
      <group scale={[s, s, s]}>
        <group position={[-at[0], -at[1], -at[2]]}>{children}</group>
      </group>
    </group>
  );
};

/** Metres a frame the locomotive runs (about 15 km/h). */
export const V = 0.14;
/** Metres of run the front engine takes to swing over as it enters a curve (front driver set to rear driver set). */
export const KINK = 8.6;

/** The line used in every curve beat: a straight to s = 0, a right-hand curve of `l1` metres, a left-hand one, a
 * straight. Radius 34 m: tightened from Big Boy's real ~88 m so the swing reads (tagged on screen). */
export function route(l1: number): Route {
  return { start: -80, segs: [{ len: 80, R: 0 }, { len: Math.max(10, l1), R: 34, side: 1 }, { len: 60, R: 34, side: -1 }, { len: 160, R: 0 }] };
}

/** The locomotive's own props for a placement (the world moves, the locomotive stays at the origin). */
export function loco(pl: BigBoyPlace) {
  const { swing, lead, leadShift, trail, trailShift, tenderYaw, wheelTurn } = pl;
  return { swing, lead, leadShift, trail, trailShift, tenderYaw, wheelTurn };
}
export const place = (s: number, r: Route) => bigBoyOnRoute(s, r);

/** A front-engine point (front frame x, y, z) in the locomotive's frame for a swing. */
export function onFront(p: V3, swing: number): V3 {
  const c = Math.cos(swing), s = Math.sin(swing);
  return [BB.hinge + p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
}
/** The dark gap between the boiler's underside and the front engine's frame, under the smokebox. */
export const gapPoint = (swing: number): V3 => {
  const fr = onFront([7.0, 1.25, 0], swing);
  return [(fr[0] + 12.2) / 2, 1.6, fr[2] / 2];
};

// ---- the clock of the opening beats ----------------------------------------------------------------------------

/** The hook, the bend and the swing run on one clock, so the locomotive rolls on across the cuts: frames since the
 * hook began, for this beat's frame. */
export function openClock(p: SceneProps): { g: number; hookFrom: number; ev: (beat: string, word: string, d: number) => number } {
  const beats = p.tl.beats;
  const hook = beats.find((b) => b.id === "hook") ?? beats[0]!;
  const ev = (beat: string, word: string, d: number) => {
    const b = beats.find((x) => x.id === beat);
    return b ? b.from - hook.from + (b.events[word] ?? d) : d;
  };
  return { g: p.beat.from - hook.from + p.frame, hookFrom: hook.from, ev };
}
/** The opening run: the kink starts on the hook's "bends"; the reverse curve starts on the bend's "swing". */
export function openRun(p: SceneProps): { s: (g: number) => number; r: Route } {
  const { ev } = openClock(p);
  // the front engine starts into the curve just after the flash ("Pacific's") and is fully over by "middle", so the
  // kink is happening on "bends" (2026-12-25 animator: it used to start on "bends" and barely showed in the hook)
  const pacific = ev("hook", "pacific", 24);
  const middle = ev("hook", "middle", pacific + 60);
  const start = Math.max(pacific + 2, middle - Math.round(KINK / V));
  const swing = ev("bend", "swing", start + 160);
  const s = (g: number) => -KINK + V * (g - start);
  return { s, r: route(s(swing) + KINK) };
}

// ---- camera --------------------------------------------------------------------------------------------------------

/** params.camera → Camera3D keys: the kit's word camera (moves on the word, lands, parks), each glide up to 30 frames. */
export function camKeys(p: SceneProps, anchors: Record<string, CamAnchor>, fov = 38): CamKey[] {
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const keys = wordCamera(p.beat.events, cams, anchors, 30, fov);
  for (let i = 2; i < keys.length; i += 2) {
    const start = keys[i - 1]!, land = keys[i]!;
    if (land.cut || start.f >= land.f) continue;
    const next = keys[i + 1]?.f;
    land.f = Math.max(land.f, Math.min(start.f + 30, next !== undefined ? next - 4 : start.f + 30));
    if (next === undefined) land.f = Math.max(start.f + 6, Math.min(land.f, p.beat.frames - 3));
  }
  return keys;
}

/** Anchors on the locomotive from above and behind (screen up = the nose), for a swing. */
export function aerial(swing: number): Record<string, CamAnchor> {
  const fe = onFront([4.2, 1.2, 0], swing);
  return {
    // high, behind and a little to the right: the boiler's top and the right-hand side both read, the whole engine
    // big in frame (2026-12-25 animator: from straight above at 72 m it was a thin strip)
    hero: { look: [3, 1.5, 0.2], dir: [-0.55, 1, 0.34], d: 46 },
    middle: { look: [(fe[0] + 9) / 2, 1.4, fe[2] * 0.6], dir: [-0.45, 1, 0.32], d: 40 },
    boiler: { look: [6, 2.5, 0.2], dir: [-0.5, 1, 0.32], d: 40 },
    front: { look: [fe[0] + 1.5, 1.6, fe[2]], dir: [-0.45, 1, 0.32], d: 34 },
    smokebox: { look: [13, 2.4, fe[2] * 0.5], dir: [-0.4, 1, 0.32], d: 30 },
  };
}

// ---- the tags ------------------------------------------------------------------------------------------------------

const BigTag: React.FC<{ text: string; sub?: string; top?: number }> = ({ text, sub, top = 200 }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ padding: "8px 22px", borderRadius: 10, background: "rgba(8,11,22,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", textAlign: "center", color: "#dfe5f2" }}>
      <div style={{ fontSize: 46, fontWeight: 600, letterSpacing: 4 }}>{text}</div>
      {sub && <div style={{ fontSize: 44, fontWeight: 500, letterSpacing: 1, opacity: 0.85 }}>{sub}</div>}
    </div>
  </div>
);
/** The honesty tag: an illustration, the curve drawn tighter than the real line. */
export const IllTag: React.FC<{ curve?: boolean; top?: number }> = ({ curve = false, top }) => <BigTag text="ILLUSTRATION" sub={curve ? "curve drawn tighter" : undefined} top={top} />;

/** A big word written on in the upper third (a name or a spec word, never a figure). */
export const BigWord: React.FC<{ text: string; k: number; top?: number; color?: string; size?: number }> = ({ text, k, top = 360, color = "#ffffff", size = 84 }) => {
  if (k <= 0.01) return null;
  const n = Math.max(1, Math.round(text.length * Math.min(1, k * 1.4)));
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, k * 3) }}>
      <div style={{ padding: "10px 30px", borderRadius: 14, background: "rgba(8,11,22,0.55)", border: `3px solid ${TECH.amber}`, fontFamily: "Poppins, sans-serif", fontSize: size, fontWeight: 800, letterSpacing: 6, color, transform: `scale(${0.9 + 0.1 * Math.min(1, k * 2)})` }}>
        {text.slice(0, n)}
      </div>
    </div>
  );
};

/** The open question: a "?" on a leader to a point (it stays until the answer). */
export const Ask: React.FC<{ at: V3; start: number; end?: number; offset?: V3; color?: string; px?: number }> = ({ at, start, end, offset = [0.4, 2.2, 1.2], color = TECH.amber, px = 110 }) => (
  <Label3D at={at} offset={offset} text="?" start={start} end={end} px={px} color={color} align="center" />
);

// ---- the lands -----------------------------------------------------------------------------------------------------

export type Mood = "gold" | "night";
const LAND = {
  gold: { ground: "#8a7444", grass: "#6f7a3a", tree: "#2f4a2c", trunk: "#4a3526", rock: "#9a8b76", dirt: "#a68a5c" },
  night: { ground: "#2a3346", grass: "#26324a", tree: "#18222f", trunk: "#1f2430", rock: "#4a5468", dirt: "#33405a" },
} as const;

const rnd01 = rnd;

/** Mountain land along a route: a ground plane at the ballast's foot, pines, rocks, grass tufts and a rock cut on the
 * inside of the first curve, all seeded. World coordinates (put it inside <Follow>). */
export const MountainLand: React.FC<{ r: Route; mood: Mood; from?: number; to?: number }> = ({ r, mood, from = -70, to = 150 }) => {
  const c = LAND[mood];
  const groundM = mat("clay", c.ground, { roughness: 1 });
  const grassM = mat("clay", c.grass, { roughness: 1 });
  const treeM = mat("clay", c.tree, { roughness: 0.95 });
  const trunkM = mat("clay", c.trunk, { roughness: 1 });
  const rockM = mat("clay", c.rock, { roughness: 0.9 });
  const dirtM = mat("clay", c.dirt, { roughness: 1 });
  const items: React.ReactNode[] = [];
  let i = 0;
  for (let s = from; s < to; s += 2.2, i++) {
    for (const sd of [-1, 1]) {
      const a = rnd01(`bbl${sd}`, i), b = rnd01(`bbm${sd}`, i), e = rnd01(`bbn${sd}`, i);
      const lat = sd > 0 ? 17 + a * 22 : -(16 + a * 22); // the camera's side (+z) kept clear near the line
      const p = routePoint(s + b * 2, lat, TRACK.base, r);
      const key = `${i}${sd}`;
      if (e < 0.32) {
        const h = 5 + 7 * b;
        items.push(
          <group key={key} position={p}>
            <mesh position={[0, 0.9, 0]} material={trunkM} castShadow><cylinderGeometry args={[0.22, 0.3, 1.8, 6]} /></mesh>
            <mesh position={[0, 1.6 + h * 0.4, 0]} material={treeM} castShadow><coneGeometry args={[1.5 + b, h * 0.75, 8]} /></mesh>
            <mesh position={[0, 1.6 + h * 0.75, 0]} material={treeM} castShadow><coneGeometry args={[1.0 + b * 0.6, h * 0.5, 8]} /></mesh>
          </group>,
        );
      } else if (e < 0.55) {
        const sz = 0.6 + 1.6 * a * b;
        items.push(
          <mesh key={key} position={[p[0], p[1] + sz * 0.3, p[2]]} rotation={[a * 3, b * 3, e * 3]} scale={[sz * 1.3, sz * 0.7, sz]} material={rockM} castShadow receiveShadow>
            <dodecahedronGeometry args={[1, 0]} />
          </mesh>,
        );
      } else {
        items.push(
          <mesh key={key} position={[p[0], p[1] + 0.02, p[2]]} rotation-x={-Math.PI / 2} rotation-z={a * 6} scale={[2.2 + 3 * b, 1.2 + 2 * a, 1]} material={e < 0.8 ? grassM : dirtM} receiveShadow>
            <circleGeometry args={[1, 10]} />
          </mesh>,
        );
      }
    }
  }
  // the rock cut: boulders banked high on the outside (-z) of the line, away from the camera's side
  const cut: React.ReactNode[] = [];
  for (let j = 0; j < 18; j++) {
    const s = 2 + j * 2.4;
    const a = rnd01("bbcut", j), b = rnd01("bbcut2", j);
    const p = routePoint(s, -(16 + a * 3), TRACK.base, r);
    const sz = 2.2 + 2.5 * b;
    cut.push(
      <mesh key={j} position={[p[0], p[1] + sz * 0.45, p[2]]} rotation={[a * 2, b * 4, a * b * 3]} scale={[sz * 1.4, sz, sz * 1.2]} material={rockM} castShadow receiveShadow>
        <dodecahedronGeometry args={[1, 0]} />
      </mesh>,
    );
  }
  const mid = routePoint((from + to) / 2, 0, TRACK.base, r);
  return (
    <group>
      <mesh position={[mid[0], TRACK.base - 0.01, mid[2]]} rotation-x={-Math.PI / 2} material={groundM} receiveShadow>
        <planeGeometry args={[520, 520]} />
      </mesh>
      {items}
      {cut}
    </group>
  );
};

/** The curve stage: golden hour or moonlight, a long shadow box, fog in the land's colour, and the locomotive held at
 * the origin with the world (land, rails) moving under it. `children` ride in the locomotive's frame. */
export const CurveStage: React.FC<{
  f: number; pl: BigBoyPlace; r: Route; mood: Mood; overlay?: React.ReactNode; children?: React.ReactNode;
  loco?: Partial<React.ComponentProps<typeof BigBoy>>; glowSeg?: (i: number) => number; pipe?: Partial<SteamPipeProps> | false; dof?: number;
  /** the words the locomotive jolts on (a small punch about its middle) */
  hit?: number[];
}> = ({ f, pl, r, mood, overlay, children, loco: lp = {}, glowSeg, pipe = {}, dof = 0.3, hit = [] }) => {
  const gold = mood === "gold";
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={gold ? { top: "#f2b06a", bottom: "#7a5a43", glow: "rgba(255,190,120,0.25)" } : { top: "#0d1730", bottom: "#05070d", glow: "rgba(120,160,255,0.08)" }}
        floor={false} shadowBox={30} keyFrom={gold ? [-26, 20, 18] : [-14, 30, 20]} light={gold ? 0.85 : 0.45} bloom={gold ? 0.6 : 0.9} dof={dof} blur={0.6}
        fog={gold ? { color: "#d9a675", near: 70, far: 240 } : { color: "#0b1222", near: 50, far: 190 }} grade={gold ? "day" : "night"} overlay={overlay}>
        <directionalLight position={gold ? [-30, 14, 22] : [-10, 25, -18]} intensity={gold ? 2.6 : 1.1} color={gold ? "#ffb06a" : "#9fb8ff"} />
        <hemisphereLight args={[gold ? "#ffd9a6" : "#5a6c99", gold ? "#4a3a28" : "#0d1018", gold ? 0.7 : 0.45]} />
        {!gold && <StarDome n={160} r={150} bright={0.7} seed="bbstars" f={f} />}
        <Follow place={pl}>
          <MountainLand r={r} mood={mood} />
          <RouteTrack route={r} glowSeg={glowSeg} />
        </Follow>
        <Punch f={f} hit={hit} at={[6, 1.5, 0]} amount={0.02}>
          <BigBoy {...loco(pl)} f={f} smoke={0.9} steam={0.25} headlight={gold ? 0.5 : 1} {...lp} />
          {pipe && <SteamPipe swing={lp.swing ?? pl.swing} f={f} {...pipe} />}
        </Punch>
        {children}
      </Stage3D>
    </Freeze>
  );
};

// ---- the roundhouse stall ------------------------------------------------------------------------------------------

/** A dark roundhouse stall: concrete floor at rail level with the inspection pit between the rails, brick wall behind
 * (-z), the smoke jack, roof trusses, hanging lamps and dust in their light. Locomotive frame (it stands at the origin). */
export const Roundhouse: React.FC<{ f: number; lamps?: number }> = ({ f, lamps = 1 }) => {
  const conc = mat("clay", "#55575b", { roughness: 0.95 });
  const brick = mat("clay", "#6a3b2e", { roughness: 0.95 });
  const beam = mat("clay", "#2a2420", { roughness: 0.9 });
  const pit = mat("clay", "#121315", { roughness: 1 });
  const railM = mat("brushed", "#8d9096", { metalness: 0.9, roughness: 0.35 });
  return (
    <group>
      {/* floor in two slabs either side of the pit, the pit itself */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[-4, -0.25, s * 6.4]} material={conc} receiveShadow><boxGeometry args={[60, 0.3, 11.6]} /></mesh>
      ))}
      <mesh position={[-4, -1.2, 0]} material={pit} receiveShadow><boxGeometry args={[60, 0.2, 1.3]} /></mesh>
      {[-1, 1].map((s) => (
        <mesh key={`w${s}`} position={[-4, -0.75, s * 0.62]} material={conc}><boxGeometry args={[60, 1.1, 0.08]} /></mesh>
      ))}
      {/* the two rails on their pit walls */}
      {[-1, 1].map((s) => (
        <mesh key={`r${s}`} position={[-4, -0.08, s * TRACK.railZ]} material={railM} receiveShadow><boxGeometry args={[60, 0.17, 0.08]} /></mesh>
      ))}
      {/* the brick back wall with tall windows, glowing faintly */}
      <mesh position={[-4, 6, -8]} material={brick} receiveShadow><boxGeometry args={[60, 12.5, 0.5]} /></mesh>
      {[-22, -12, -2, 8].map((x) => (
        <mesh key={x} position={[x, 6.5, -7.7]} material={glow("#3d5a88", 0.55)}><planeGeometry args={[4, 6]} /></mesh>
      ))}
      {/* roof trusses */}
      {[-24, -16, -8, 0, 8, 16].map((x) => (
        <mesh key={`t${x}`} position={[x, 10.5, 0]} material={beam}><boxGeometry args={[0.4, 0.5, 18]} /></mesh>
      ))}
      {/* hanging lamps over the stall */}
      {[-14, -4, 6, 14].map((x) => (
        <group key={`l${x}`} position={[x, 8.6, 2.2]}>
          <mesh position={[0, 1, 0]} material={beam}><cylinderGeometry args={[0.02, 0.02, 2, 6]} /></mesh>
          <mesh material={mat("glossy", "#1c3a2c", { roughness: 0.5 })}><coneGeometry args={[0.6, 0.45, 18, 1, true]} /></mesh>
          <mesh position={[0, -0.15, 0]} material={glow("#ffd9a0", 1)}><sphereGeometry args={[0.16, 12, 8]} /></mesh>
          <pointLight position={[0, -0.4, 0]} intensity={60 * lamps} distance={18} decay={2} color="#ffd39a" />
        </group>
      ))}
      <Motes f={f} spec={{ c: [0, 5, 2], r0: 3, r1: 16, size: 0.06, n: 110, color: "#ffdcaa", seed: "bbdust" }} />
    </group>
  );
};

/** The roundhouse stage: the locomotive standing over the pit, the lamps, a little dust. */
export const StallStage: React.FC<{ f: number; overlay?: React.ReactNode; children?: React.ReactNode; loco?: Partial<React.ComponentProps<typeof BigBoy>>; dof?: number; turn?: number; hit?: number[] }> = ({ f, overlay, children, loco: lp = {}, dof = 0.35, turn = 0, hit = [] }) => (
  <Freeze frame={f}>
    <Stage3D backdrop={{ top: "#161a24", bottom: "#07080b", glow: "rgba(255,200,140,0.05)" }} floor={false} shadowBox={22} keyFrom={[8, 24, 16]} light={0.55} bloom={0.85} dof={dof} blur={0.6}
      fog={{ color: "#0a0c12", near: 30, far: 90 }} overlay={overlay}>
      <pointLight position={[2, 6, 10]} intensity={70} distance={30} color="#ffe2bc" />
      <pointLight position={[-10, 5, 9]} intensity={45} distance={26} color="#9fc4ff" />
      <Roundhouse f={f} />
      {/* `turn` yaws the whole locomotive about the hinge pin (the rear half's twitch) */}
      <group position={[BB.hinge, 0, 0]} rotation-y={turn}>
        <group position={[-BB.hinge, 0, 0]}>
          <Punch f={f} hit={hit} at={[3, 1.5, 0]} amount={0.02}>
            <BigBoy f={f} headlight={0.3} smoke={0} steam={0} {...lp} />
          </Punch>
        </group>
      </group>
      {children}
    </Stage3D>
  </Freeze>
);

/** Anchors in the stall, from the camera's side (+z), a little high. */
export function stall(swing = 0): Record<string, CamAnchor> {
  const fe = onFront([4.2, 1.2, 0], swing);
  return {
    hero: { look: [-1, 2.0, 0], dir: [0.85, 0.5, 1], d: 30 },
    frames: { look: [4.5, 1.2, 0], dir: [0.75, 0.62, 1], d: 22 },
    hinge: { look: [BB.hinge, 1.1, 0], dir: [0.55, 0.65, 1], d: 22 },
    rearFrame: { look: [-1.2, 1.8, 0], dir: [-0.6, 0.45, 1], d: 22 },
    firebox: { look: [-4, 2.8, 0.6], dir: [-0.55, 0.35, 1], d: 18 },
    frontEngine: { look: [fe[0] + 0.5, 1.4, fe[2]], dir: [0.9, 0.42, 1], d: 20 },
    cylinders: { look: onFront([BB.frontCylX, 1.0, 1.0], swing), dir: [0.85, 0.35, 1], d: 14 },
    above: { look: [4.5, 1.1, 0], dir: [0.02, 1, 0.22], d: 22 },
  };
}

/** The parts lit in the stall beats (amber). */
export type Parts = BigBoyPart[];

export default IllTag;
