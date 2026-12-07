// kit: what this video's beats share (one key press on a keyboard, from the switch to the letter on screen). Every beat reads its own params (the script's `moments`,
// `camera`, `labels`, `sign`, `fig`): a moment's `do` names an action of the place, which starts on its word and
// eases in; the camera's keys go to named anchors of the place at the shot size on each word; labels and
// figures land on anchors. All procedural; no figures in here (they come from params.fig).
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Block, Camera3D, canvasTexture, cue, Dots3D, useFontReady, FigLabel3D, glow, glowTexture, Label3D, mat, rnd, Stage3D, TECH, type CamKey, type V3 } from "../../three/index";

type Group = React.JSX.IntrinsicElements["group"];

export const q = (x: number, n = 20) => Math.round(Math.max(0, Math.min(1, x)) * n) / n;
export const k01 = (f: number, a: number, d: number) => cue(f, a, Math.max(1, d), Easing.inOut(Easing.cubic));
export const BACK = { top: "#0d1428", bottom: "#03050b", glow: "rgba(90,150,255,0.10)" };
export const DUSK = { top: "#1d2552", bottom: "#c0603a", glow: "rgba(255,150,90,0.18)" };

type Moment = { at: string; do: string };
type CamP = { at?: string; sec?: number; size: "wide" | "medium" | "close" | "extreme"; on: string; move?: string };
type LabelP = { at?: string; sec?: number; text: string; on: string; fig?: string };
export type Params = {
  moments?: Moment[]; camera?: CamP[]; labels?: LabelP[]; fig?: Record<string, string>;
  sign?: { text: string; at: string; on: string }; tag?: "notToScale" | "illustration" | "recreation"; delay?: number | string;
};

/** A place's camera anchor: what it looks at, from which side, and the medium distance. */
export type Anchor = { look: V3; dir: V3; d: number };

export function useBeat(p: SceneProps) {
  const m = motion(p);
  const f = m.t;
  const prm = (p.beat.params ?? {}) as Params;
  const ev = p.beat.events;
  const fr = (a?: string, sec?: number) => (a && a in ev ? ev[a]! : Math.round((sec ?? 0) * p.fps));
  const acts: Record<string, number[]> = {};
  for (const mo of prm.moments ?? []) (acts[mo.do] ??= []).push(fr(mo.at));
  /** progress 0..1 of an action from its (first) word; 1 from frame 0 when it is a starting moment */
  const k = (name: string, dur = 14, dflt = 0, i = 0) => {
    const s = acts[name]?.[i];
    if (s === undefined) return dflt;
    if (s <= 2) return 1;
    return k01(f, s, dur);
  };
  const at = (name: string, dflt = Infinity, i = 0) => acts[name]?.[i] ?? dflt;
  const has = (name: string) => name in acts;
  return { m, f, prm, ev, fr, k, at, has, end: Math.max(m.end, 1), fig: prm.fig ?? {}, fps: p.fps };
}
export type BeatCtx = ReturnType<typeof useBeat>;

const along = (look: V3, dir: V3, d: number, yaw = 0): V3 => {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const dx = dir[0] * c + dir[2] * s, dz = -dir[0] * s + dir[2] * c;
  const l = Math.hypot(dx, dir[1], dz) || 1;
  return [look[0] + (dx / l) * d, look[1] + (dir[1] / l) * d, look[2] + (dz / l) * d];
};
const SIZE = { wide: 2.0, medium: 1.12, close: 0.62, extreme: 0.36 } as const;
const DIVE = Easing.bezier(0.7, 0, 0.2, 1);

/** The camera keys from params.camera: on each word it moves to its anchor at that shot size, then keeps
 * drifting in slowly until the next word, so it never parks. */
export function camKeys(b: BeatCtx, anchors: Record<string, Anchor>, fov = 38): CamKey[] {
  const cams = (b.prm.camera ?? []).map((c) => ({ ...c, f: b.fr(c.at, c.sec) })).sort((x, y) => x.f - y.f);
  if (!cams.length) cams.push({ size: "medium", on: Object.keys(anchors)[0]!, f: 0 });
  const keys: CamKey[] = [];
  // an orbit key turns on round the same anchor at the same size; any other key starts from the front again
  let turn = 0;
  const yaws = cams.map((c) => (turn = c.move === "orbit" ? turn + 0.08 : 0));
  const pose = (c: (typeof cams)[number], drift: number, i: number) => {
    const a = anchors[c.on] ?? Object.values(anchors)[0]!;
    return { pos: along(a.look, a.dir, a.d * SIZE[c.size] * (1 - 0.025 * drift), yaws[i]! + 0.02 * drift), look: a.look };
  };
  cams.forEach((c, i) => {
    const next = cams[i + 1]?.f ?? b.end + 10;
    if (i === 0) {
      const p0 = pose(c, -0.6, i);
      keys.push({ f: 0, pos: p0.pos, look: p0.look, fov });
    } else {
      const dur = c.move === "cut" ? 1 : c.move === "dive" ? 22 : Math.round(Math.max(14, Math.min(30, (next - c.f) * 0.6)));
      const p1 = pose(c, 0, i);
      keys.push({ f: c.f + dur, pos: p1.pos, look: p1.look, fov, ease: c.move === "dive" ? DIVE : Easing.inOut(Easing.cubic) });
    }
    const p2 = pose(c, 1, i);
    keys.push({ f: Math.max(next, (keys[keys.length - 1]!.f) + 2), pos: p2.pos, look: p2.look, fov, ease: Easing.linear });
  });
  // each move starts on its word: the camera is where the drift left it at that frame
  const out: CamKey[] = [];
  for (const kk of keys) out.push(kk);
  return out.sort((a, b2) => a.f - b2.f);
}

/** Labels, figures and the chapter sign from params, placed on the place's anchors. */
export const Words: React.FC<{ b: BeatCtx; pos: (on: string) => V3; signAt?: (on: string) => V3; px?: number; off?: V3; signH?: number }> = ({ b, pos, signAt, px = 50, off = [0.6, 0.6, 0], signH = 0.5 }) => (
  <group>
    {(b.prm.labels ?? []).map((l, i) => {
      const s = b.fr(l.at, l.sec);
      const at = pos(l.on);
      if (l.fig && b.fig[l.fig]) {
        // painted on the thing at its anchor (never a screen-clamped chip that can pile up at the frame's edge)
        return <FigLabel3D key={i} fig={b.fig[l.fig]!} caption={l.text} at={at} start={s} count={18} face="front" height={0.3} />;
      }
      return <Label3D key={i} at={at} offset={off} text={l.text} start={s} end={s + 48} px={px} color={i % 2 ? TECH.amber : TECH.cyan} align="left" />;
    })}
    {b.prm.sign && signAt && (
      <FigLabel3D fig={b.prm.sign.text} at={signAt(b.prm.sign.on)} start={b.fr(b.prm.sign.at)} count={0} face="front" height={signH} color={TECH.white} />
    )}
  </group>
);

/** The beat's frame: one stage, its camera, and the honesty tag when the place asks for one. */
const TAGS = { notToScale: "NOT TO SCALE", illustration: "ILLUSTRATION", recreation: "3D RECREATION" } as const;
/** The honesty tag, top left, at a size a long video's layout rule accepts. */
export const HonestTag: React.FC<{ kind: keyof typeof TAGS }> = ({ kind }) => (
  <div style={{ position: "absolute", right: 70, top: 44, padding: "8px 18px", borderRadius: 8, background: "rgba(8,11,22,0.6)",
    border: "1.5px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 34, fontWeight: 600, letterSpacing: 3, color: "#dfe5f2" }}>
    {TAGS[kind]}
  </div>
);

export type DustSpec = { c: V3; r0: number; r1: number; size: number; n?: number; color?: string };
/** Soft glowing motes all round the place (seeded), drifting slowly: the depth the dark stage needs. */
export const Dust: React.FC<{ f: number; spec: DustSpec }> = ({ f, spec }) => {
  const n = spec.n ?? 3600;
  const arr = React.useMemo(() => {
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = rnd("dust", i * 3), v = rnd("dust", i * 3 + 1), w = rnd("dust", i * 3 + 2);
      const th = u * Math.PI * 2, ph = Math.acos(2 * v - 1), r = spec.r0 + (spec.r1 - spec.r0) * Math.sqrt(w);
      a[i * 3] = spec.c[0] + r * Math.sin(ph) * Math.cos(th);
      a[i * 3 + 1] = spec.c[1] + r * Math.cos(ph);
      a[i * 3 + 2] = spec.c[2] + r * Math.sin(ph) * Math.sin(th);
    }
    return a;
  }, [n, spec.c, spec.r0, spec.r1]);
  return (
    <group position={spec.c} rotation-y={f * 0.0007}>
      <points position={[-spec.c[0], -spec.c[1], -spec.c[2]]} userData={{ noClip: true, noFade: true }}>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[arr, 3]} /></bufferGeometry>
        <pointsMaterial map={glowTexture()} size={spec.size} sizeAttenuation transparent opacity={0.95} depthWrite={false} blending={2} color={spec.color ?? "#8fc2ff"} toneMapped={false} />
      </points>
    </group>
  );
};

export const Shot: React.FC<{ p: SceneProps; b: BeatCtx; anchors: Record<string, Anchor>; children: React.ReactNode; backdrop?: typeof BACK; floor?: boolean | "reflect";
  fog?: { color?: string; near: number; far: number }; bloom?: number; fov?: number; seed: string; shadowBox?: number; light?: number; dust?: DustSpec }> = ({ p, b, anchors, children, backdrop = BACK, floor = "reflect", fog, bloom = 1.1, fov = 38, seed, shadowBox = 10, light, dust }) => {
  // hold the shot until the label fonts are loaded, so painted words show from a render tab's first frame
  const f6 = useFontReady(600), f7 = useFontReady(700), f8 = useFontReady(800);
  if (!(f6 && f7 && f8)) return null;
  return (
  <Freeze frame={b.f}>
    <Stage3D backdrop={backdrop} floor={floor} bloom={bloom} dof={0} blur={0.6} shadowBox={shadowBox} fog={fog} light={light}
      overlay={<>{b.prm.tag ? <HonestTag kind={b.prm.tag} /> : null}<SourceLine p={p} y={120} /></>}>
      <Camera3D keys={camKeys(b, anchors, fov)} seed={`L0621-${seed}-${p.beat.id}`} />
      {dust && <Dust f={b.f} spec={{ ...dust, size: dust.size * 2.2, r0: dust.r0 * 0.8, r1: dust.r1 * 2.2, n: 9000 }} />}
      <SkyDome tint={backdrop.top} key2={seed} spin={b.f * 0.0004} />
      <Accents b={b} anchors={anchors} />
      {children}
    </Stage3D>
  </Freeze>
  );
};

/** The "accent" moments: on its word, a soft glint sweeps over the thing the camera is on (a warm light that swells
 * and fades over half a second, and a ring of light that opens round it), so the picture answers every word. */
const Accents: React.FC<{ b: BeatCtx; anchors: Record<string, Anchor> }> = ({ b, anchors }) => {
  const cams = (b.prm.camera ?? []).map((c) => ({ on: c.on, f: b.fr(c.at, c.sec) })).sort((x, y) => x.f - y.f);
  const out: React.ReactNode[] = [];
  (b.prm.moments ?? []).forEach((mo, i) => {
    if (mo.do !== "accent") return;
    const s = b.fr(mo.at);
    const u = (b.f - s) / 16;
    if (u < 0 || u > 1) return;
    const on = [...cams].reverse().find((c) => c.f <= b.f)?.on ?? cams[0]?.on;
    const a = (on && anchors[on]) || Object.values(anchors)[0]!;
    const k = Math.sin(Math.PI * u);
    const d = a.d * 0.35, l = Math.hypot(a.dir[0], a.dir[1], a.dir[2]) || 1;
    const at: V3 = [a.look[0] + (a.dir[0] / l) * d, a.look[1] + (a.dir[1] / l) * d, a.look[2] + (a.dir[2] / l) * d];
    out.push(
      <group key={i}>
        <pointLight position={at} intensity={q(k, 10) * 4} distance={a.d * 1.4} color="#ffe6c0" />
        <mesh position={a.look} rotation-x={-Math.PI / 2} material={glow("#bfe6ff", q(0.35 * (1 - u), 10))}><ringGeometry args={[a.d * (0.05 + 0.12 * u), a.d * (0.055 + 0.12 * u), 48]} /></mesh>
      </group>,
    );
  });
  return <>{out}</>;
};

/** A seeded value-noise canvas: soft blotches (`amp` 0..255 around `base`) plus fine specks, for skies, water and
 * floors, so no wide area of a frame is a flat colour. Cached per key. */
export function grainTexture(key: string, base: string, amp = 26, specks = 1400, specColor = "rgba(220,235,255,0.75)", w = 1024, h = 512, r0 = 0.6, r1 = 1.6, rep = 1, blot: [number, number] = [6, 30]) {
  const t = canvasTexture(`L0621-grain-${key}`, w, h, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const n = Math.round((w * h) / 600);
    for (let i = 0; i < n; i++) {
      const x = rnd(key, i) * w, y = rnd(key, i + 300000) * h, r = blot[0] + rnd(key, i + 600000) * (blot[1] - blot[0]);
      const v = rnd(key, i + 900000) - 0.5;
      g.fillStyle = v > 0 ? `rgba(255,255,255,${(v * amp) / 255})` : `rgba(0,0,0,${(-v * amp * 1.4) / 255})`;
      g.beginPath(); g.ellipse(x, y, r, r * (0.5 + rnd(key, i + 1200000)), rnd(key, i + 1500000) * 3, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = specColor;
    for (let i = 0; i < specks; i++) { const x = rnd(key, i + 12000) * w, y = rnd(key, i + 15000) * h, r = r0 + rnd(key, i + 18000) * r1; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  });
  if (rep !== 1) { t.wrapS = t.wrapT = 1000; t.repeat.set(rep, rep); t.needsUpdate = true; }
  return t;
}

/** A textured dome round the whole place (inside of a big sphere), tinted like the backdrop: soft clouds and
 * specks, unaffected by fog, so the background is never a flat gradient. */
export const SkyDome: React.FC<{ tint: string; key2: string; o?: number; r?: number; specks?: number; spin?: number }> = ({ tint, key2, o = 1, r = 90, specks = 2600, spin = 0 }) => {
  const tex = React.useMemo(() => grainTexture(`dome-${key2}`, tint, 46, specks, "rgba(200,220,255,0.6)", 2048, 1024, 0.4, 1.0, 1, [3, 14]), [tint, key2, specks]);
  return (
    <mesh rotation-y={spin} userData={{ noClip: true, noFade: true }}>
      <sphereGeometry args={[r, 48, 24]} />
      <meshBasicMaterial map={tex} side={1} fog={false} toneMapped={false} transparent={o < 1} opacity={o} depthWrite={false} />
    </mesh>
  );
};

// ------------------------------------------------------------------ light things
/** A glowing rod from a to b. */
export const Beam: React.FC<{ a: V3; b: V3; r?: number; color?: string; o?: number }> = ({ a, b, r = 0.04, color = TECH.cyan, o = 1 }) => {
  const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = Math.hypot(d[0], d[1], d[2]);
  if (L < 1e-4 || o <= 0.01) return null;
  const th = Math.acos(Math.max(-1, Math.min(1, d[1] / L)));
  const ph = Math.atan2(d[0], d[2]);
  return (
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} rotation={[th, ph, 0, "YXZ"]} material={glow(color, q(o))}>
      <cylinderGeometry args={[r, r, L, 8, 1, true]} />
    </mesh>
  );
};
/** A cone of light from a (narrow) to b (wide): a radio beam. */
export const Cone: React.FC<{ a: V3; b: V3; r?: number; color?: string; o?: number }> = ({ a, b, r = 0.5, color = TECH.cyan, o = 0.3 }) => {
  const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = Math.hypot(d[0], d[1], d[2]);
  if (L < 1e-4 || o <= 0.01) return null;
  const th = Math.acos(Math.max(-1, Math.min(1, d[1] / L)));
  const ph = Math.atan2(d[0], d[2]);
  return (
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} rotation={[th, ph, 0, "YXZ"]} material={glow(color, q(o))}>
      <cylinderGeometry args={[r, 0.02, L, 20, 1, true]} />
    </mesh>
  );
};
export const lerpV = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** A glowing ball travelling a→b over progress t (0..1), hidden outside it. */
export const Pulse: React.FC<{ a: V3; b: V3; t: number; r?: number; color?: string }> = ({ a, b, t, r = 0.12, color = TECH.white }) =>
  t <= 0 || t >= 1 ? null : <mesh position={lerpV(a, b, t)} material={glow(color, 1)}><sphereGeometry args={[r, 12, 8]} /></mesh>;
/** Rings spreading from a point (flat on the ground, or upright with `upright`), repeating. */
export const Ripples: React.FC<Group & { f: number; start: number; n?: number; reach?: number; period?: number; color?: string; upright?: boolean; o?: number }> = ({ f, start, n = 3, reach = 2, period = 24, color = TECH.cyan, upright = false, o = 1, ...g }) => {
  if (f < start || o <= 0) return null;
  return (
    <group {...g} rotation={upright ? [0, 0, 0] : [-Math.PI / 2, 0, 0]}>
      {Array.from({ length: n }, (_, i) => {
        const u = (((f - start) / period + i / n) % 1);
        return (
          <mesh key={i} material={glow(color, q((1 - u) * 0.8 * o))}><torusGeometry args={[0.05 + u * reach, 0.012 + 0.01 * reach * 0.1, 6, 48]} /></mesh>
        );
      })}
    </group>
  );
};
/** A ring that pulses once around a point (a lock, a "nothing moves"). */
export const PulseRing: React.FC<{ f: number; start: number; at: V3; r?: number; color?: string; flat?: boolean }> = ({ f, start, at, r = 0.8, color = TECH.amber, flat = true }) => {
  if (f < start) return null;
  const u = ((f - start) % 30) / 30;
  return <mesh position={at} rotation={flat ? [-Math.PI / 2, 0, 0] : [0, 0, 0]} material={glow(color, q(0.9 * (1 - u)))}><torusGeometry args={[r * (0.7 + 0.5 * u), 0.03, 6, 40]} /></mesh>;
};
/** Stars on a far dome (seeded). */
export const Stars: React.FC<{ n?: number; r?: number; bright?: number; seed?: string; f?: number; spin?: number }> = ({ n = 140, r = 60, bright = 0.6, seed = "stars", f = 0, spin = 0 }) => (
  <group rotation-y={f * spin}>
    {Array.from({ length: n }, (_, i) => {
      const u = rnd(seed, i * 3), v = rnd(seed, i * 3 + 1);
      const th = u * Math.PI * 2, ph = Math.acos(0.15 + 0.85 * v);
      return (
        <mesh key={i} position={[r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)]} material={glow("#dfe8ff", q(bright * (0.4 + 0.6 * rnd(seed, i * 3 + 2))))}>
          <sphereGeometry args={[0.09 + 0.08 * rnd(seed, i), 6, 4]} />
        </mesh>
      );
    })}
  </group>
);

export default Shot;

/** A flat grid of small dots on a wall (pegboard holes, rivets), in one draw call. `w`×`h` in the
 * x-y plane at `z`, `gap` apart. */
export const DotGrid: React.FC<{ x0: number; x1: number; y0: number; y1: number; z: number; gap: number; size?: number; color?: string; glowing?: boolean }> = ({ x0, x1, y0, y1, z, gap, size = 0.06, color = "#05070b", glowing = false }) => {
  const arr = React.useMemo(() => {
    const pts: number[] = [];
    for (let x = x0; x <= x1; x += gap) for (let y = y0; y <= y1; y += gap) pts.push(x, y, z);
    return new Float32Array(pts);
  }, [x0, x1, y0, y1, z, gap]);
  return (
    <points userData={{ noClip: true, noFade: true }}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[arr, 3]} /></bufferGeometry>
      <pointsMaterial size={size} sizeAttenuation color={color} transparent={glowing} opacity={glowing ? 0.6 : 1} blending={glowing ? 2 : 1} toneMapped={!glowing} depthWrite={!glowing} map={glowing ? glowTexture() : null} />
    </points>
  );
};
/** Thin lines across a wall: panelling, tiles, a measuring grid. */
export const Lines: React.FC<{ from: number; to: number; step: number; along: "x" | "y"; span: [number, number]; z: number; color?: string; o?: number; r?: number }> = ({ from, to, step, along, span, z, color = "#0a0d14", o = 1, r = 0.012 }) => (
  <group>
    {Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => {
      const v = from + i * step;
      return along === "x"
        ? <mesh key={i} position={[v, (span[0] + span[1]) / 2, z]} material={mat("clay", color, { transparent: o < 1, opacity: o })}><boxGeometry args={[r * 2, span[1] - span[0], r]} /></mesh>
        : <mesh key={i} position={[(span[0] + span[1]) / 2, v, z]} material={mat("clay", color, { transparent: o < 1, opacity: o })}><boxGeometry args={[span[1] - span[0], r * 2, r]} /></mesh>;
    })}
  </group>
);


// ------------------------------------------------------------------ shared colours and small things
export const NIGHT = { top: "#0e1834", bottom: "#03050c", glow: "rgba(80,140,255,0.14)" };
export const LAB = { top: "#0c1c26", bottom: "#020609", glow: "rgba(70,200,255,0.12)" };
export const WARM = { top: "#2a1c10", bottom: "#070403", glow: "rgba(255,170,80,0.14)" };
export const VIOLET = { top: "#1e1438", bottom: "#05030c", glow: "rgba(150,110,255,0.16)" };
export const STEEL = { top: "#18202a", bottom: "#05070a", glow: "rgba(160,190,220,0.10)" };
/** electron blue, light red */
export const EBLUE = "#4fc3ff";
export const LRED = "#ff5a4a";

/** A grid of fine lines on the floor (y = `y`): floor tiles, a cutting mat; gives a dark floor texture. */
export const FloorGrid: React.FC<{ x0: number; x1: number; z0: number; z1: number; y?: number; step?: number; color?: string; o?: number }> = ({ x0, x1, z0, z1, y = 0.005, step = 0.5, color = "#2a3550", o = 0.8 }) => (
  <group>
    {Array.from({ length: Math.floor((x1 - x0) / step) + 1 }, (_, i) => <mesh key={`x${i}`} position={[x0 + i * step, y, (z0 + z1) / 2]} material={glow(color, o)}><boxGeometry args={[0.015, 0.002, z1 - z0]} /></mesh>)}
    {Array.from({ length: Math.floor((z1 - z0) / step) + 1 }, (_, i) => <mesh key={`z${i}`} position={[(x0 + x1) / 2, y, z0 + i * step]} material={glow(color, o)}><boxGeometry args={[x1 - x0, 0.002, 0.015]} /></mesh>)}
  </group>
);

/** Round glowing dots at points (electrons, wave beads). */
export const Dots: React.FC<{ pts: V3[]; color?: string; size?: number; o?: number }> = ({ pts, color = EBLUE, size = 0.12, o = 1 }) => {
  if (!pts.length || o <= 0.02) return null;
  return <Dots3D points={pts} color={color} size={size} opacity={o} bright={1.6} />;
};

/** Points along a sine wave travelling along `axis` from `a` (start) by length `len`: amplitude `amp` across, wavelength `wl`,
 * `phase` (frames × speed), `k` 0..1 how much of it is drawn. Dense enough to read as a glowing line. */
export function wavePts(a: V3, len: number, amp: number, wl: number, phase: number, k = 1, n = 220, axis: "x" | "y" = "x", across: "y" | "z" | "x" = "y"): V3[] {
  const m = Math.max(0, Math.round(n * Math.max(0, Math.min(1, k))));
  const out: V3[] = [];
  for (let i = 0; i < m; i++) {
    const s = (i / n) * len;
    const w = amp * Math.sin((2 * Math.PI * s) / wl - phase);
    const p: V3 = [a[0], a[1], a[2]];
    if (axis === "x") p[0] += s; else p[1] -= s;
    if (across === "y") p[1] += w; else if (across === "z") p[2] += w; else p[0] += w;
    out.push(p);
  }
  return out;
}

/** Atoms as spheres: `pts` centres, `r` radius, per-atom glow by `tone(i)` (0 grey .. 1 lit, quantised). */
const ATOM_TONES = ["#9aa3b2", "#a7b7c8", "#b5cbdd", "#c2def0", "#d0f0ff", "#e0f8ff"];
export const Atoms: React.FC<{ pts: V3[]; r?: number; tone?: (i: number) => number; o?: number; seg?: number }> = ({ pts, r = 0.22, tone, o = 1, seg = 16 }) => {
  if (!pts.length || o <= 0.02) return null;
  return (
    <group>
      {pts.map((p, i) => {
        const t = tone ? Math.max(0, Math.min(1, tone(i))) : 0;
        const ti = Math.round(t * 5);
        const m = mat("glossy", ATOM_TONES[ti], { roughness: 0.3, emissive: "#8fd8ff", emissiveIntensity: ti * 0.35, transparent: o < 1, opacity: q(o, 10) });
        return <mesh key={i} position={p} scale={r * (1 + 0.04 * ti)} material={m} castShadow><sphereGeometry args={[1, seg, Math.round(seg * 0.75)]} /></mesh>;
      })}
    </group>
  );
};

/** A crystal of atoms: `nx` × `ny` × `nz` at spacing `d`, centred on the origin, bottom layer at y = 0. */
export function latticePts(nx: number, ny: number, nz: number, d: number, jig = 0, t = 0): V3[] {
  const out: V3[] = [];
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const n = out.length;
    const jx = jig * Math.sin(t * 0.35 + rnd("jx", n) * 6.28), jy = jig * Math.sin(t * 0.31 + rnd("jy", n) * 6.28), jz = jig * Math.sin(t * 0.29 + rnd("jz", n) * 6.28);
    out.push([(i - (nx - 1) / 2) * d + jx, j * d + jy, (k - (nz - 1) / 2) * d + jz]);
  }
  return out;
}

/** A magnetic lens: copper windings round the y axis inside an iron casing; `cut` opens the front half away. */
export const Coil: React.FC<Group & { r?: number; h?: number; lit?: number; cut?: number; turns?: number }> = ({ r = 1, h = 0.8, lit = 0, cut = 0, turns = 9, ...g }) => (
  <group {...g}>
    {Array.from({ length: turns }, (_, i) => (
      <mesh key={i} position={[0, -h / 2 + (i + 0.5) * (h / turns), 0]} rotation-x={Math.PI / 2}
        material={mat("copper", undefined, { emissive: "#ff8a3a", emissiveIntensity: q(lit * (0.6 + 0.4 * ((i % 2) ? 1 : 0.7))) })}>
        <torusGeometry args={[r, h / turns / 2.1, 8, 48]} />
      </mesh>
    ))}
    {/* the iron casing: a back half always, the front half slides off with `cut` */}
    <mesh rotation-y={Math.PI} material={mat("brushed", "#59616d", { side: 2 })}>
      <cylinderGeometry args={[r * 1.35, r * 1.35, h * 1.25, 40, 1, true, 0, Math.PI]} />
    </mesh>
    {cut < 0.98 && (
      <mesh position={[0, 0, 1.2 * cut]} material={mat("brushed", "#59616d", { side: 2, transparent: cut > 0, opacity: q(1 - cut) })}>
        <cylinderGeometry args={[r * 1.35, r * 1.35, h * 1.25, 40, 1, true, 0, Math.PI]} />
      </mesh>
    )}
    {[-1, 1].map((s) => (
      <mesh key={s} position={[0, s * h * 0.62, 0]} rotation-x={Math.PI / 2} material={mat("brushed", "#4b525c")}>
        <ringGeometry args={[r * 0.45, r * 1.35, 40]} />
      </mesh>
    ))}
  </group>
);

/** A figure counting up, painted on a small dark plate on a thing. */
export const Counter: React.FC<{ fig?: string; at: V3; start: number; h?: number; color?: string; caption?: string }> = ({ fig, at, start, h = 0.45, color = TECH.amber, caption }) =>
  fig ? <FigLabel3D fig={fig} caption={caption} at={at} start={start} count={24} face="front" height={h} color={color} /> : null;

/** A question mark that rises on its word. */
export const Ask: React.FC<{ b: BeatCtx; name?: string; at: V3; px?: number }> = ({ b, name = "ask", at, px = 140 }) =>
  b.has(name) ? <FigLabel3D fig="?" at={[at[0], at[1] + 0.3 * b.k(name, 12), at[2]]} start={b.at(name)} count={0} px={px} color={TECH.amber} plate={false} /> : null;

/** Electrons falling from `a` to `b` in a stream: n dots, `t` frames running, `speed` share per frame, `spread` sideways jitter. */
export function streamPts(a: V3, b: V3, t: number, n = 20, speed = 0.02, spread = 0.05, seed = "st"): V3[] {
  const out: V3[] = [];
  for (let i = 0; i < n; i++) {
    const u = ((t * speed + i / n) % 1 + 1) % 1;
    const j = (rnd(seed, i) - 0.5) * spread, l = (rnd(seed, i + 77) - 0.5) * spread;
    out.push([a[0] + (b[0] - a[0]) * u + j, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + l]);
  }
  return out;
}

/** Seeded 0..1 noise per index (deterministic). */
export const r01 = (seed: string, i: number) => rnd(seed, i);

// ------------------------------------------------------------------ this video's small things
export const SEA_BACK = { top: "#06233a", bottom: "#010810", glow: "rgba(60,170,255,0.12)" };
export const DUSK_BACK = { top: "#27305c", bottom: "#c76b3f", glow: "rgba(255,160,100,0.18)" };
export const DAWN_BACK = { top: "#3a5a8c", bottom: "#f0a46a", glow: "rgba(255,200,140,0.20)" };
export const MSG = "#4fa3ff";

/** A chat bubble (white, three dots that pulse with `typing`), facing +z, about 1.2 wide at scale 1. */
export const Bubble: React.FC<Group & { f?: number; typing?: number; color?: string }> = ({ f = 0, typing = 0, color = MSG, ...g }) => (
  <group {...g}>
    <Block size={[1.2, 0.62, 0.12]} radius={0.12} material={mat("glossy", color, { roughness: 0.3 })} />
    <mesh position={[-0.42, -0.36, 0]} rotation-z={0.6} material={mat("glossy", color, { roughness: 0.3 })}><coneGeometry args={[0.1, 0.22, 3]} /></mesh>
    {[-0.3, 0, 0.3].map((x, i) => (
      <mesh key={i} position={[x, 0, 0.08]} material={glow("#ffffff", q(0.55 + 0.45 * typing * Math.max(0, Math.sin(f * 0.25 - i * 1.2)), 10))}>
        <sphereGeometry args={[0.07, 12, 8]} />
      </mesh>
    ))}
  </group>
);

/** A small communications satellite: a gold box, two blue solar wings, a dish. About 2 across. */
export const Satellite: React.FC<Group & { o?: number }> = ({ o = 1, ...g }) => {
  const t = o < 1 ? { transparent: true, opacity: q(o, 10) } : {};
  return (
    <group {...g}>
      <mesh material={mat("gold", "#c9a44a", t)}><boxGeometry args={[0.5, 0.5, 0.5]} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.55, 0, 0]} material={mat("brushed", "#9aa3ad", t)}><boxGeometry args={[0.3, 0.04, 0.04]} /></mesh>
          <mesh position={[s * 1.05, 0, 0]} material={mat("glossy", "#1d3f8c", { roughness: 0.2, ...t })}><boxGeometry args={[0.8, 0.02, 0.42]} /></mesh>
        </group>
      ))}
      <mesh position={[0, -0.35, 0.1]} rotation-x={Math.PI} material={mat("white", "#e8ecf2", t)}><coneGeometry args={[0.22, 0.14, 24, 1, true]} /></mesh>
    </group>
  );
};

/** A red cross (two glowing bars) facing +z, `s` across. */
export const Cross: React.FC<Group & { s?: number; k?: number; color?: string }> = ({ s = 0.6, k = 1, color = LRED, ...g }) =>
  k <= 0.02 ? null : (
    <group {...g} scale={k}>
      <mesh rotation-z={Math.PI / 4} material={glow(color, 1)}><boxGeometry args={[s * 1.3, s * 0.16, 0.04]} /></mesh>
      <mesh rotation-z={-Math.PI / 4} material={glow(color, 1)}><boxGeometry args={[s * 1.3, s * 0.16, 0.04]} /></mesh>
    </group>
  );

/** A deep-sea fish: a pale body, a tail that flicks, swimming toward +x. */
export const Fish: React.FC<Group & { f: number; s?: number; color?: string }> = ({ f, s = 0.3, color = "#7f9fb3", ...g }) => (
  <group {...g} scale={s}>
    <mesh scale={[1, 0.45, 0.3]} material={mat("glossy", color, { roughness: 0.4 })}><sphereGeometry args={[0.8, 16, 12]} /></mesh>
    <mesh position={[-0.9, 0, 0]} rotation-z={Math.PI / 2} rotation-x={0.4 * Math.sin(f * 0.3)} scale={[0.5, 1, 0.15]} material={mat("glossy", color, { roughness: 0.4 })}><coneGeometry args={[0.4, 0.6, 8]} /></mesh>
    <mesh position={[0.45, 0.1, 0.2]} material={glow("#c8f0ff", 1)}><sphereGeometry args={[0.07, 8, 6]} /></mesh>
  </group>
);

/** A little house: walls, a pitched roof, a window lit by `lit` 0..1. Base at y = 0, about 1 wide. */
export const House: React.FC<Group & { lit?: number; wall?: string; roof?: string }> = ({ lit = 0, wall = "#3b4352", roof = "#6b3a2e", ...g }) => (
  <group {...g}>
    <mesh position={[0, 0.35, 0]} material={mat("clay", wall)} castShadow><boxGeometry args={[1, 0.7, 0.8]} /></mesh>
    <mesh position={[0, 0.88, 0]} rotation-y={Math.PI / 4} scale={[1, 0.55, 1]} material={mat("clay", roof)} castShadow><coneGeometry args={[0.82, 0.7, 4]} /></mesh>
    <mesh position={[0.2, 0.38, 0.405]} material={lit > 0.05 ? glow("#ffd27a", q(0.3 + 0.7 * lit, 10)) : mat("clay", "#151a22")}><planeGeometry args={[0.26, 0.24]} /></mesh>
    <mesh position={[-0.22, 0.24, 0.405]} material={mat("clay", "#241a14")}><planeGeometry args={[0.2, 0.48]} /></mesh>
  </group>
);

/** A flat flag on a pole: the United States (stripes and a blue canton) or Spain (red, yellow, red); `rise` 0..1 runs it up. */
export const Flag: React.FC<Group & { flag: "Spain" | "United States of America"; rise?: number; f?: number; w?: number }> = ({ flag, rise = 1, f = 0, w = 0.9, ...g }) => {
  const kind = flag === "Spain" ? "es" : "us";
  const h = w * (kind === "us" ? 0.53 : 0.667);
  const tex = React.useMemo(() => canvasTexture(`L0621-flag-${kind}`, 380, 200, (c) => {
    if (kind === "es") {
      c.fillStyle = "#aa151b"; c.fillRect(0, 0, 380, 200);
      c.fillStyle = "#f1bf00"; c.fillRect(0, 50, 380, 100);
    } else {
      for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? "#ffffff" : "#b22234"; c.fillRect(0, (i * 200) / 13, 380, 200 / 13 + 1); }
      c.fillStyle = "#3c3b6e"; c.fillRect(0, 0, 152, 108);
      c.fillStyle = "#ffffff";
      for (let r = 0; r < 9; r++) for (let k = 0; k < (r % 2 ? 5 : 6); k++) { c.beginPath(); c.arc(13 + k * 25 + (r % 2 ? 12 : 0), 7 + r * 11.5, 3, 0, Math.PI * 2); c.fill(); }
    }
  }), [kind]);
  const top = 1.6;
  return (
    <group {...g}>
      <mesh position={[0, top / 2, 0]} material={mat("brushed", "#c7ccd6")}><cylinderGeometry args={[0.025, 0.025, top, 8]} /></mesh>
      <mesh position={[w / 2 + 0.03, top * (0.3 + 0.68 * rise) - h / 2, 0]} rotation-y={0.12 * Math.sin(f * 0.08)}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={tex} side={2} roughness={0.8} />
      </mesh>
    </group>
  );
};
