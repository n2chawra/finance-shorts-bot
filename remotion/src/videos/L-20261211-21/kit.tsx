// kit: what this video's beats share (SpaceX's Super Heavy booster: the pad, the tanks, one Raptor, the rings, the way home). Every beat reads its own params (the script's `moments`,
// `camera`, `labels`, `sign`, `fig`): a moment's `do` names an action of the place, which starts on its word and
// eases in; the camera's keys go to named anchors of the place at the shot size on each word; labels and
// figures land on anchors. All procedural; no figures in here (they come from params.fig).
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion, SourceLine } from "../../flat/kit";
import { Block, Camera3D, canvasTexture, cue, Dots3D, useFontReady, FigLabel3D, glow, glowTexture, Label3D, mat, rnd, Stage3D, TECH, wordCamera, type CamKey, type V3, type WordCam } from "../../three/index";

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
  /** a swell (0..1..0 over `dur` frames) on every occurrence of an action: re-triggerable flares, pulses, bursts */
  const swell = (name: string, dur = 20) => {
    let v = 0;
    for (const s of acts[name] ?? []) { const u = (f - s) / dur; if (u >= 0 && u <= 1) v = Math.max(v, Math.sin(Math.PI * u)); }
    return v;
  };
  /** how many of an action's occurrences have started (0..n, eased): steps that build one after another */
  const steps = (name: string, dur = 12) => (acts[name] ?? []).reduce((a, s) => a + (s <= 2 ? 1 : k01(f, s, dur)), 0);
  return { m, f, prm, ev, fr, k, at, has, swell, steps, end: Math.max(m.end, 1), fig: prm.fig ?? {}, fps: p.fps };
}
export type BeatCtx = ReturnType<typeof useBeat>;

/** The camera keys from params.camera: the shared parked camera (`wordCamera`): it moves on its word, lands within
 * about 0.8 s and holds still until the next one. */
export function camKeys(b: BeatCtx, anchors: Record<string, Anchor>, fov = 38): CamKey[] {
  return wordCamera(b.ev, (b.prm.camera ?? []) as WordCam[], anchors, b.fps, fov);
}

/** Labels, figures and the chapter sign from params, placed on the place's anchors. */
export const Words: React.FC<{ b: BeatCtx; pos: (on: string) => V3; signAt?: (on: string) => V3; px?: number; off?: V3; signH?: number; figH?: number; face?: "front" | "camera"; figs2d?: boolean }> = ({ b, pos, signAt, px = 50, off = [0.6, 0.6, 0], signH = 0.5, figH = 0.3, face = "front", figs2d = false }) => (
  <group>
    {(b.prm.labels ?? []).map((l, i) => {
      const s = b.fr(l.at, l.sec);
      const at = pos(l.on);
      if (l.fig && b.fig[l.fig]) {
        if (figs2d) return null;
        // painted on the thing at its anchor (never a screen-clamped chip that can pile up at the frame's edge)
        return <FigLabel3D key={i} fig={b.fig[l.fig]!} caption={l.text} at={at} start={s} count={18} face={face} height={figH} />;
      }
      return <Label3D key={i} at={at} offset={off} text={l.text} start={s} end={s + 48} px={px} color={i % 2 ? TECH.amber : TECH.cyan} align="left" />;
    })}
    {b.prm.sign && signAt && (
      <FigLabel3D fig={b.prm.sign.text} at={signAt(b.prm.sign.on)} start={b.fr(b.prm.sign.at)} count={0} face={face} height={signH} color={TECH.white} />
    )}
  </group>
);

/** A beat's figures as flat readouts on the dark left of the frame (opaque, so no flame glow or bloom washes them out):
 * each lands on its word, counts up, and stacks under the one before. */
export const FigPanels: React.FC<{ b: BeatCtx; x?: number; y?: number }> = ({ b, x = 90, y = 250 }) => {
  const figs = (b.prm.labels ?? []).filter((l) => l.fig && b.fig[l.fig]);
  return (
    <>
      {figs.map((l, i) => {
        const s = b.fr(l.at, l.sec);
        if (b.f < s) return null;
        const k = Math.min(1, (b.f - s) / 18), pop = Math.min(1, (b.f - s) / 8);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y + i * 190, padding: "14px 26px 16px", borderRadius: 12, background: "rgba(6,8,16,0.94)",
            borderLeft: `6px solid ${TECH.amber}`, opacity: pop, transform: `scale(${0.9 + 0.1 * pop})`, transformOrigin: "left center", fontFamily: "Poppins, sans-serif" }}>
            <div style={{ fontSize: 92, fontWeight: 800, color: TECH.amber, lineHeight: 1.0 }}>{countText(b.fig[l.fig!]!, k)}</div>
            <div style={{ fontSize: 34, fontWeight: 600, color: "#eef2fa", letterSpacing: 2, marginTop: 6 }}>{l.text}</div>
          </div>
        );
      })}
    </>
  );
};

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
  fog?: { color?: string; near: number; far: number }; bloom?: number; fov?: number; seed: string; shadowBox?: number; light?: number; dust?: DustSpec; extra?: React.ReactNode }> = ({ p, b, anchors, children, backdrop = BACK, floor = "reflect", fog, bloom = 1.1, fov = 38, seed, shadowBox = 10, light, dust, extra }) => {
  // hold the shot until the label fonts are loaded, so painted words show from a render tab's first frame
  const f6 = useFontReady(600), f7 = useFontReady(700), f8 = useFontReady(800);
  if (!(f6 && f7 && f8)) return null;
  return (
  <Freeze frame={b.f}>
    <Stage3D backdrop={backdrop} floor={floor} bloom={bloom} dof={0} blur={0.6} shadowBox={shadowBox} fog={fog} light={light}
      overlay={<>{b.prm.tag ? <HonestTag kind={b.prm.tag} /> : null}<SourceLine p={p} y={120} />{extra}</>}>
      <Camera3D keys={camKeys(b, anchors, fov)} seed={`L1121-${seed}-${p.beat.id}`} />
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
  const on = [...cams].reverse().find((c) => c.f <= b.f)?.on ?? cams[0]?.on;
  const a = (on && anchors[on]) || Object.values(anchors)[0]!;
  const d = a.d * 0.35, l = Math.hypot(a.dir[0], a.dir[1], a.dir[2]) || 1;
  const at: V3 = [a.look[0] + (a.dir[0] / l) * d, a.look[1] + (a.dir[1] / l) * d, a.look[2] + (a.dir[2] / l) * d];
  let k = 0, u = -1;
  for (const mo of b.prm.moments ?? []) {
    if (mo.do !== "accent") continue;
    const v = (b.f - b.fr(mo.at)) / 16;
    if (v >= 0 && v <= 1 && Math.sin(Math.PI * v) > k) { k = Math.sin(Math.PI * v); u = v; }
  }
  // one light that is always there (a light appearing and vanishing makes three.js rebuild every shader)
  return (
    <group>
      <pointLight position={at} intensity={q(k, 10) * 4} distance={a.d * 1.4} color="#ffe6c0" />
      {u >= 0 && <mesh position={a.look} rotation-x={-Math.PI / 2} material={glow("#bfe6ff", q(0.35 * (1 - u), 10))}><ringGeometry args={[a.d * (0.05 + 0.12 * u), a.d * (0.055 + 0.12 * u), 48]} /></mesh>}
    </group>
  );
};

/** A seeded value-noise canvas: soft blotches (`amp` 0..255 around `base`) plus fine specks, for skies, water and
 * floors, so no wide area of a frame is a flat colour. Cached per key. */
export function grainTexture(key: string, base: string, amp = 26, specks = 1400, specColor = "rgba(220,235,255,0.75)", w = 1024, h = 512, r0 = 0.6, r1 = 1.6, rep = 1, blot: [number, number] = [6, 30]) {
  const t = canvasTexture(`L1121-grain-${key}`, w, h, (g) => {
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


/** Beads streaming a→b in a loop (`t` frames since start), `n` of them, spread sideways by `spread`. */
export function beadPts(a: V3, b: V3, t: number, n: number, speed = 0.02, spread = 0, seed = "bd"): V3[] {
  const out: V3[] = [];
  for (let i = 0; i < n; i++) {
    const u = (((t * speed) + i / n) % 1 + 1) % 1;
    const o = spread ? (rnd(seed, i) - 0.5) * spread : 0;
    const o2 = spread ? (rnd(seed, i + 99) - 0.5) * spread : 0;
    out.push([a[0] + (b[0] - a[0]) * u + o2, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + o]);
  }
  return out;
}

/** A thin glowing outline of a box (its 12 edges), `k` 0..1 brightness. */
export const Outline: React.FC<{ c: V3; s: V3; k: number; color?: string; r?: number }> = ({ c, s, k, color = TECH.cyan, r = 0.02 }) => {
  if (k <= 0.02) return null;
  const [x, y, z] = [s[0] / 2, s[1] / 2, s[2] / 2];
  const P = (a: number, b2: number, d: number): V3 => [c[0] + a * x, c[1] + b2 * y, c[2] + d * z];
  const E: [V3, V3][] = [];
  for (const a of [-1, 1]) for (const b2 of [-1, 1]) {
    E.push([P(-1, a, b2), P(1, a, b2)]); E.push([P(a, -1, b2), P(a, 1, b2)]); E.push([P(a, b2, -1), P(a, b2, 1)]);
  }
  return <group>{E.map(([a, b2], i) => <Beam key={i} a={a} b={b2} r={r} color={color} o={k} />)}</group>;
};

/** The chapter sign's board: a dark brushed plate on a post in the place, its title painted on by Words (signAt). */
export const SignBoard: React.FC<{ b: BeatCtx; at: V3; w?: number; h?: number; ry?: number }> = ({ b, at, w = 3.2, h = 0.9, ry = 0 }) => (!b.prm.sign ? null : (
  <group position={at} rotation-y={ry}>
    <mesh material={mat("brushed", "#1d222b")} position={[0, 0, -0.06]}><boxGeometry args={[w, h, 0.08]} /></mesh>
    <mesh position={[0, -h / 2 - 0.02, -0.06]} material={glow("#ff8a3d", 0.9)}><boxGeometry args={[w * 0.96, 0.03, 0.02]} /></mesh>
  </group>
));

/** The frames of a beat's real moments (not the opening one, not an accent): what `Hit` reacts on. */
export function hitFrames(b: BeatCtx): number[] {
  return (b.prm.moments ?? []).filter((x) => x.at !== "start" && x.do !== "accent").map((x) => b.fr(x.at)).filter((t) => t > 2);
}
/** A small punch of scale on each moment's word, so the thing the line is about answers it. */
export const Hit: React.FC<Group & { f: number; hit: number | number[]; amp?: number; children?: React.ReactNode }> = ({ f, hit, amp = 0.025, children, ...g }) => {
  const hs = Array.isArray(hit) ? hit : [hit];
  let s = 1;
  for (const h of hs) { const u = (f - h) / 12; if (u >= 0 && u <= 1) s = Math.max(s, 1 + amp * Math.sin(Math.PI * u) * (1 - 0.5 * u)); }
  return <group {...g} scale={Math.round(s * 400) / 400}>{children}</group>;
};
