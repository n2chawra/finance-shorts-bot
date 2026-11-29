// "How the Bicycle Was Actually Invented" (Kaise Chalta Hai, made by hand 2026-11-29).
// The story is an invention, so the device is one object evolving: a single bicycle rides down a country lane at
// morning and turns into each next version on the line that names it (running machine 1817 → boneshaker 1860s →
// penny-farthing 1870s → chain-driven safety bicycle 1885 → air tyres 1888 → today's, the first frame). The years
// stand on roadside milestones it passes. The camera rides alongside and flows (no whips; it moves in close to
// the chain where the story goes to that scale). The mechanism the story turns on: pedals on the wheel make
// one wheel turn per pedal turn; a big front gear and a small rear gear make the wheel turn many times.
import { RoundedBox } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, Audio, random, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { dirtMap, dirtRough, leafMap } from "../../three/daylight/materials";
import { Tree } from "../../three/daylight/models";
import { DayStage, type V3 } from "../../three/daylight/stage";
import timing from "./timing.json";

type Line = { id: string; from: number; frames: number };
const LINES = timing.lines as Line[];
const L = Object.fromEntries(LINES.map((l) => [l.id, l])) as Record<string, Line>;
const MORPH = timing.morph as unknown as Record<string, [number, number, number, number]>;
const SPEED = timing.speed as number[];
const TOTAL = timing.total;
const at = (id: string, u: number) => L[id]!.from + u * L[id]!.frames;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (t: number) => { const x = clamp01(t); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export const BICYCLE_INVENTION = { fps: 30, durationInFrames: TOTAL, width: 1080, height: 1920 } as const;

/** the bicycle's version at frame f (0 running machine … 4 today), as the audio builder computes it */
function stageAt(f: number): number {
  for (const l of LINES) {
    if (f < l.from + l.frames || l === LINES[LINES.length - 1]) {
      const [a, b, u0, u1] = MORPH[l.id]!;
      return a + (b - a) * smooth(((f - l.from) / l.frames - u0) / Math.max(1e-6, u1 - u0));
    }
  }
  return 4;
}
const speedOf = (s: number) => { const i = Math.min(3, Math.floor(s)); return lerp(SPEED[i]!, SPEED[i + 1]!, s - i); };

// ---- the versions: key points of each frame shape (x forward, y up, metres) ---------------------------
type Spec = { rf: number; rr: number; RH: V3; FH: V3; SC: V3; HT: V3; BB: V3; tyre: number; teethF: number; teethR: number };
const P = (x: number, y: number): V3 => [x, y, 0];
const SPECS: Spec[] = [
  { rf: 0.4, rr: 0.4, RH: P(-0.52, 0.4), FH: P(0.52, 0.4), SC: P(-0.05, 0.7), HT: P(0.4, 0.82), BB: P(0.0, 0.42), tyre: 0.018, teethF: 32, teethR: 12 },
  { rf: 0.46, rr: 0.38, RH: P(-0.5, 0.38), FH: P(0.55, 0.46), SC: P(-0.05, 0.76), HT: P(0.45, 0.92), BB: P(0.0, 0.42), tyre: 0.018, teethF: 32, teethR: 12 },
  { rf: 0.76, rr: 0.21, RH: P(-0.66, 0.21), FH: P(0.32, 0.76), SC: P(0.1, 1.5), HT: P(0.27, 1.6), BB: P(0.0, 0.6), tyre: 0.024, teethF: 32, teethR: 12 },
  { rf: 0.35, rr: 0.35, RH: P(-0.52, 0.35), FH: P(0.53, 0.35), SC: P(-0.2, 0.86), HT: P(0.4, 0.9), BB: P(-0.02, 0.3), tyre: 0.024, teethF: 32, teethR: 12 },
  { rf: 0.35, rr: 0.35, RH: P(-0.52, 0.35), FH: P(0.53, 0.35), SC: P(-0.2, 0.9), HT: P(0.42, 0.94), BB: P(-0.02, 0.3), tyre: 0.045, teethF: 32, teethR: 12 },
];
function specAt(s: number): Spec {
  const i = Math.min(3, Math.floor(s)), t = s - i, a = SPECS[i]!, b = SPECS[i + 1]!;
  return { rf: lerp(a.rf, b.rf, t), rr: lerp(a.rr, b.rr, t), RH: lerp3(a.RH, b.RH, t), FH: lerp3(a.FH, b.FH, t), SC: lerp3(a.SC, b.SC, t),
    HT: lerp3(a.HT, b.HT, t), BB: lerp3(a.BB, b.BB, t), tyre: lerp(a.tyre, b.tyre, t), teethF: 32, teethR: 12 };
}

// ---- motion, integrated once: distance along the lane, wheel and crank angles ---------------------------
const MOTION = (() => {
  const x = [0], af = [0], ar = [0], crank = [0];
  for (let f = 1; f <= TOTAL; f++) {
    const s = stageAt(f), sp = specAt(s), v = speedOf(s) / 30;
    const pitch = pitchAt(f);
    const vv = v * (1 - pitch * 1.4);
    x.push(x[f - 1]! + vv);
    af.push(af[f - 1]! + vv / sp.rf);
    ar.push(ar[f - 1]! + vv / sp.rr);
    // pedals on the front hub turn with the front wheel; on the chain they turn rear × teethR/teethF
    const chain = clamp01((s - 2.3) / 0.6);
    crank.push(crank[f - 1]! + lerp(vv / sp.rf, (vv / sp.rr) * (12 / 32), chain) * (s < 0.6 ? s / 0.6 : 1));
  }
  return { x, af, ar, crank };
})();
/** the penny-farthing pitching forward over its front wheel (radians), on "सीधा आगे गिरता" */
function pitchAt(f: number): number {
  const u = (f - L.penny!.from) / L.penny!.frames;
  if (u < 0.56 || u > 0.97) return 0;
  return u < 0.7 ? 0.42 * smooth((u - 0.56) / 0.14) : 0.42 * (1 - smooth((u - 0.7) / 0.27));
}

// ---- materials -------------------------------------------------------------------------------------------
const M = {
  wood: new THREE.MeshStandardMaterial({ color: "#8b5a2b", roughness: 0.7 }),
  paint: new THREE.MeshStandardMaterial({ color: "#1f4f66", roughness: 0.35, metalness: 0.5 }),
  steel: new THREE.MeshStandardMaterial({ color: "#b9bec2", roughness: 0.3, metalness: 0.9 }),
  dark: new THREE.MeshStandardMaterial({ color: "#1d1f22", roughness: 0.6, metalness: 0.4 }),
  rubber: new THREE.MeshStandardMaterial({ color: "#161616", roughness: 0.85 }),
  iron: new THREE.MeshStandardMaterial({ color: "#3b3b3b", roughness: 0.5, metalness: 0.7 }),
  leather: new THREE.MeshStandardMaterial({ color: "#5a3420", roughness: 0.7 }),
  gold: new THREE.MeshStandardMaterial({ color: "#d4a84a", roughness: 0.3, metalness: 0.9 }),
  skin: new THREE.MeshStandardMaterial({ color: "#8a5a3e", roughness: 0.6 }),
  shirt: new THREE.MeshStandardMaterial({ color: "#e9edf1", roughness: 0.85 }),
  pants: new THREE.MeshStandardMaterial({ color: "#3b4656", roughness: 0.85 }),
  hair: new THREE.MeshStandardMaterial({ color: "#16110d", roughness: 0.7 }),
  shoe: new THREE.MeshStandardMaterial({ color: "#3a2a20", roughness: 0.7 }),
};
const CYL = new THREE.CylinderGeometry(1, 1, 1, 14);
const CAP = new THREE.CapsuleGeometry(1, 1, 4, 10);
const SPH = new THREE.SphereGeometry(1, 16, 12);

/** a tube between two points (unit cylinder, scaled: nothing allocated per frame) */
const Tube: React.FC<{ a: V3; b: V3; r: number; mat: THREE.Material; k?: number }> = ({ a, b, r, mat, k = 1 }) => {
  if (k <= 0.01) return null;
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return <mesh position={A.add(B).multiplyScalar(0.5)} quaternion={q} scale={[r * k, len, r * k]} geometry={CYL} material={mat} castShadow />;
};
const Limb: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; r: number; mat: THREE.Material }> = ({ a, b, r, mat }) => {
  const d = b.clone().sub(a), len = Math.max(0.001, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return <mesh position={a.clone().add(b).multiplyScalar(0.5)} quaternion={q} scale={[r, len / 2, r]} geometry={CAP} material={mat} castShadow />;
};
function ik(s: THREE.Vector3, t: THREE.Vector3, l1: number, l2: number, pole: THREE.Vector3): [THREE.Vector3, THREE.Vector3] {
  const dv = t.clone().sub(s), d = Math.min(dv.length(), l1 + l2 - 0.002), dir = dv.normalize();
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const bend = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
  return [s.clone().add(dir.clone().multiplyScalar(a)).add(bend.multiplyScalar(h)), s.clone().add(dir.multiplyScalar(d))];
}

// ---- the parts -------------------------------------------------------------------------------------------
/** a wheel: tyre, rim, spokes (wooden and few on the first machine, wire and many later), hub */
const Wheel: React.FC<{ at: V3; r: number; tyre: number; angle: number; s: number }> = ({ at, r, tyre, angle, s }) => {
  const woodK = clamp01(1.6 - s);
  const n = Math.round(lerp(10, 32, clamp01(s / 2)));
  const spokeR = lerp(0.004, 0.018, woodK);
  return (
    <group position={at} rotation-z={-angle}>
      <mesh material={woodK > 0.5 ? M.iron : M.rubber} castShadow><torusGeometry args={[r - tyre, tyre, 12, 72]} /></mesh>
      <mesh material={woodK > 0.5 ? M.wood : M.steel}><torusGeometry args={[r - tyre * 2 - 0.012, 0.012 + woodK * 0.02, 8, 64]} /></mesh>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2, rr = r - tyre * 2 - 0.02;
        return <mesh key={i} position={[Math.cos(a) * rr * 0.5, Math.sin(a) * rr * 0.5, (i % 2 ? 1 : -1) * 0.01]} rotation-z={a - Math.PI / 2}
          scale={[spokeR, rr, spokeR]} geometry={CYL} material={woodK > 0.5 ? M.wood : M.steel} />;
      })}
      <mesh rotation-x={Math.PI / 2} scale={[0.035, 0.12, 0.035]} geometry={CYL} material={M.steel} />
    </group>
  );
};

/** an extruded sprocket of n teeth (radius from the tooth count), spun by `angle` */
const Sprocket: React.FC<{ at: V3; n: number; angle: number; k: number }> = ({ at, n, angle, k }) => {
  const geo = useMemo(() => {
    const r = n * 0.0032, sh = new THREE.Shape();
    for (let i = 0; i <= n * 4; i++) {
      const a = (i / (n * 4)) * Math.PI * 2, rr = i % 4 === 1 || i % 4 === 2 ? r + 0.006 : r - 0.002;
      if (i === 0) sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); else sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    if (n > 20) for (let j = 0; j < 5; j++) { const a = (j / 5) * Math.PI * 2, h = new THREE.Path(); h.absarc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.22, 0, Math.PI * 2, true); sh.holes.push(h); }
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: false, curveSegments: 12 });
    g.translate(0, 0, -0.003);
    return g;
  }, [n]);
  if (k < 0.01) return null;
  return <mesh geometry={geo} position={at} rotation-z={-angle} scale={k} material={n > 20 ? M.gold : M.steel} castShadow />;
};

/** the chain: links travelling round the two sprockets at the crank's pace */
const Chain: React.FC<{ a: V3; ra: number; b: V3; rb: number; travel: number; k: number }> = ({ a, ra, b, rb, travel, k }) => {
  if (k < 0.01) return null;
  const top = [a[0], a[1] + ra], topB = [b[0], b[1] + rb], botA = [a[0], a[1] - ra], botB = [b[0], b[1] - rb];
  const span = Math.hypot(top[0]! - topB[0]!, top[1]! - topB[1]!);
  const L = span * 2 + Math.PI * (ra + rb), step = 0.0127, n = Math.floor(L / step);
  const pt = (s: number): [number, number] => {
    s = ((s % L) + L) % L;
    if (s < span) { const t = s / span; return [lerp(top[0]!, topB[0]!, t), lerp(top[1]!, topB[1]!, t)]; }
    s -= span;
    if (s < Math.PI * rb) { const t = s / rb; return [b[0] - Math.sin(t) * rb, b[1] + Math.cos(t) * rb]; }
    s -= Math.PI * rb;
    if (s < span) { const t = s / span; return [lerp(botB[0]!, botA[0]!, t), lerp(botB[1]!, botA[1]!, t)]; }
    s -= span;
    const t = s / ra;
    return [a[0] + Math.sin(t) * ra, a[1] - Math.cos(t) * ra];
  };
  return (
    <group>
      <Tube a={[top[0]!, top[1]!, 0.01]} b={[topB[0]!, topB[1]!, 0.01]} r={0.0028} mat={M.dark} k={k} />
      <Tube a={[botA[0]!, botA[1]!, 0.01]} b={[botB[0]!, botB[1]!, 0.01]} r={0.0028} mat={M.dark} k={k} />
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = pt(i * step + travel);
        const [x2, y2] = pt(i * step + travel + 0.004);
        return <mesh key={i} position={[x, y, 0.012]} rotation-z={Math.atan2(y2 - y, x2 - x)} scale={[0.0085, 0.0042, 0.007 * k]} geometry={SPH} material={i % 2 ? M.dark : M.steel} />;
      })}
    </group>
  );
};

/** a crank with two pedals at `c`, turned by `angle` */
const Crank: React.FC<{ c: V3; len: number; angle: number; k: number }> = ({ c, len, angle, k }) => {
  if (k < 0.01) return null;
  return (
    <group position={c} scale={k}>
      {[0, Math.PI].map((o, i) => {
        const a = -angle + o, z = i ? -0.07 : 0.07;
        return (
          <group key={i}>
            <mesh position={[Math.cos(a) * len / 2, Math.sin(a) * len / 2, z]} rotation-z={a - Math.PI / 2} scale={[0.012, len, 0.012]} geometry={CYL} material={M.steel} />
            <RoundedBox args={[0.09, 0.02, 0.07]} radius={0.006} position={[Math.cos(a) * len, Math.sin(a) * len, z * 1.5]} material={M.dark} />
          </group>
        );
      })}
    </group>
  );
};

/** the pedal points (world, in the bike's frame) for the rider's feet */
function pedals(c: V3, len: number, angle: number): [V3, V3] {
  return [0, Math.PI].map((o, i) => [c[0] + Math.cos(-angle + o) * len, c[1] + Math.sin(-angle + o) * len, i ? -0.1 : 0.1] as V3) as [V3, V3];
}

// ---- the rider ---------------------------------------------------------------------------------------------
const Rider: React.FC<{ hip: V3; bar: V3; feet: [V3, V3]; lean: number }> = ({ hip, bar, feet, lean }) => {
  const H = new THREE.Vector3(...hip);
  const toBar = new THREE.Vector3(bar[0] - hip[0], bar[1] - hip[1] + 0.35, 0).normalize();
  const up = new THREE.Vector3(0, 1, 0).lerp(toBar, 0.55 + lean).normalize();
  const chest = H.clone().add(up.clone().multiplyScalar(0.5));
  const head = chest.clone().add(up.clone().multiplyScalar(0.2)).add(new THREE.Vector3(0.03, 0.02, 0));
  const legs = [-1, 1].map((s, i) => {
    const h = H.clone().add(new THREE.Vector3(0, -0.02, s * 0.1));
    const [knee, foot] = ik(h, new THREE.Vector3(...feet[i === 0 ? 1 : 0]).setZ(s * 0.11), 0.45, 0.45, new THREE.Vector3(1, 0.3, 0));
    return { h, knee, foot };
  });
  const arms = [-1, 1].map((s) => {
    const sh = chest.clone().add(new THREE.Vector3(0, -0.04, s * 0.19));
    const [el, hand] = ik(sh, new THREE.Vector3(bar[0], bar[1], s * 0.23), 0.3, 0.3, new THREE.Vector3(-0.3, -1, s * 0.6));
    return { sh, el, hand };
  });
  const torsoQ = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), up);
  return (
    <group>
      {legs.map((l, i) => (
        <group key={i}>
          <Limb a={l.h} b={l.knee} r={0.065} mat={M.pants} />
          <Limb a={l.knee} b={l.foot} r={0.055} mat={M.pants} />
          <mesh position={[l.foot.x + 0.04, l.foot.y - 0.01, l.foot.z]} scale={[0.12, 0.05, 0.06]} geometry={SPH} material={M.shoe} castShadow />
        </group>
      ))}
      <mesh position={H.clone().add(up.clone().multiplyScalar(0.26))} quaternion={torsoQ} scale={[0.15, 0.2, 0.13]} geometry={CAP} material={M.shirt} castShadow />
      {arms.map((a, i) => (
        <group key={i}>
          <Limb a={a.sh} b={a.el} r={0.055} mat={M.shirt} />
          <Limb a={a.el} b={a.hand} r={0.042} mat={M.skin} />
          <mesh position={a.hand} scale={0.048} geometry={SPH} material={M.skin} />
        </group>
      ))}
      <Limb a={chest} b={chest.clone().add(up.clone().multiplyScalar(0.11))} r={0.045} mat={M.skin} />
      <group position={head}>
        <mesh scale={[0.11, 0.125, 0.105]} geometry={SPH} material={M.skin} castShadow />
        <mesh position={[-0.015, 0.035, 0]} scale={[0.115, 0.09, 0.11]} geometry={SPH} material={M.hair} />
        <mesh position={[0.1, 0.0, 0.035]} scale={0.012} geometry={SPH} material={M.hair} />
        <mesh position={[0.1, 0.0, -0.035]} scale={0.012} geometry={SPH} material={M.hair} />
      </group>
    </group>
  );
};

// ---- the bicycle at frame f ------------------------------------------------------------------------------
const Bicycle: React.FC<{ f: number }> = ({ f }) => {
  const s = stageAt(f), sp = specAt(s);
  const wood = clamp01(1.6 - s);
  const diamond = smooth((s - 2.3) / 0.6), backbone = 1 - diamond;
  const pedalK = smooth(s / 0.6);
  const crankC: V3 = lerp3(sp.FH, sp.BB, diamond);
  const crankLen = lerp(0.12, 0.17, diamond);
  const crankA = MOTION.crank[Math.min(TOTAL, f)]!;
  const frame = wood > 0.5 ? M.wood : M.paint;
  const rf = 0.0032 * 32, rr = 0.0032 * 12;
  const ped = pedals(crankC, crankLen, crankA);
  // the running machine's rider walks: feet push the ground in turn
  const run = MOTION.x[Math.min(TOTAL, f)]! / 0.95 * Math.PI;
  const walk: [V3, V3] = [0, Math.PI].map((o, i) => [sp.SC[0] + 0.32 * Math.cos(run + o), 0.07 + Math.max(0, 0.16 * Math.sin(run + o)) - sp.RH[1] * 0 , i ? -0.1 : 0.1] as V3) as [V3, V3];
  const feet: [V3, V3] = pedalK > 0.5 ? ped : walk;
  const hip: V3 = [sp.SC[0] - 0.02, sp.SC[1] + 0.09, 0];
  const bar: V3 = [sp.HT[0] - 0.02, sp.HT[1] + 0.08, 0];
  const pitch = pitchAt(f);
  return (
    <group position={[sp.FH[0], 0, 0]} rotation-z={-pitch}>
      <group position={[-sp.FH[0], 0, 0]}>
        <Wheel at={sp.RH} r={sp.rr} tyre={sp.tyre} angle={MOTION.ar[Math.min(TOTAL, f)]!} s={s} />
        <Wheel at={sp.FH} r={sp.rf} tyre={sp.tyre} angle={MOTION.af[Math.min(TOTAL, f)]!} s={s} />
        {/* the frame: a beam (running machine, boneshaker, penny-farthing) turning into the diamond */}
        <Tube a={sp.RH} b={sp.SC} r={lerp(0.022, 0.016, 1 - wood) * 1.4} mat={frame} k={backbone} />
        <Tube a={sp.SC} b={sp.HT} r={0.024 + wood * 0.012} mat={frame} />
        {[-1, 1].map((z) => <Tube key={z} a={[sp.HT[0], sp.HT[1], z * 0.04]} b={[sp.FH[0], sp.FH[1], z * 0.045]} r={0.013} mat={frame} />)}
        <Tube a={sp.BB} b={sp.SC} r={0.016} mat={frame} k={diamond} />
        <Tube a={sp.BB} b={sp.HT} r={0.018} mat={frame} k={diamond} />
        {[-1, 1].map((z) => <Tube key={z} a={[sp.BB[0], sp.BB[1], z * 0.03]} b={[sp.RH[0], sp.RH[1], z * 0.05]} r={0.009} mat={frame} k={diamond} />)}
        {[-1, 1].map((z) => <Tube key={z} a={[sp.SC[0], sp.SC[1], z * 0.03]} b={[sp.RH[0], sp.RH[1], z * 0.05]} r={0.008} mat={frame} k={diamond} />)}
        {/* saddle, handlebar */}
        <RoundedBox args={[0.24, 0.05, 0.13]} radius={0.02} position={[sp.SC[0], sp.SC[1] + 0.05, 0]} material={M.leather} castShadow />
        <Tube a={[sp.HT[0], sp.HT[1], 0]} b={[sp.HT[0] - 0.02, sp.HT[1] + 0.08, 0]} r={0.013} mat={M.steel} />
        <Tube a={[bar[0], bar[1], -0.27]} b={[bar[0], bar[1], 0.27]} r={0.012} mat={wood > 0.5 ? M.wood : M.steel} />
        {/* the drive: pedals on the front hub, then a crank, sprockets and chain at the bottom bracket */}
        <Crank c={crankC} len={crankLen} angle={crankA} k={pedalK} />
        <group position={[0, 0, 0.012]}>
          <Sprocket at={sp.BB} n={32} angle={crankA} k={diamond} />
          <Sprocket at={sp.RH} n={12} angle={MOTION.ar[Math.min(TOTAL, f)]!} k={diamond} />
          <Chain a={sp.BB} ra={rf} b={sp.RH} rb={rr} travel={-crankA * rf} k={diamond} />
        </group>
      </group>
      <group position={[-sp.FH[0], 0, 0]}>
        <Rider hip={hip} bar={bar} feet={feet} lean={lerp(0.05, -0.15, clamp01((s - 1.5) / 0.6)) * (1 - diamond) + diamond * 0.05} />
      </group>
    </group>
  );
};

// ---- the lane at morning ----------------------------------------------------------------------------------
const MILESTONES: { x: number; text: string; sub: string }[] = [];
function milestoneAt(id: string, u: number, text: string, sub: string) {
  const f = Math.round(at(id, u));
  MILESTONES.push({ x: MOTION.x[f]! + 1.8, text, sub });
}
milestoneAt("drais", 0.15, "1817", "Drais");
milestoneAt("bone", 0.2, "1860s", "Velocipede");
milestoneAt("penny", 0.25, "1870s", "Penny-farthing");
milestoneAt("chain", 0.25, "1885", "Rover");
milestoneAt("tyre", 0.15, "1888", "Dunlop");

/** an Indian roadside milestone: white stone, yellow rounded top, the year painted on its face */
const Milestone: React.FC<{ x: number; text: string; sub: string }> = ({ x, text, sub }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 320;
    const g = c.getContext("2d")!;
    g.fillStyle = "#f4f1ea"; g.fillRect(0, 0, 256, 320);
    g.fillStyle = "#e9b525"; g.fillRect(0, 0, 256, 110);
    g.fillStyle = "#1d1d1d"; g.textAlign = "center";
    g.font = "800 86px Poppins"; g.fillText(text, 128, 215);
    g.font = "600 34px Poppins"; g.fillText(sub, 128, 275);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [text, sub]);
  return (
    <group position={[x, 0, 1.45]} rotation-y={-0.35}>
      <mesh position={[0, 0.32, 0]} castShadow receiveShadow><boxGeometry args={[0.42, 0.64, 0.2]} /><meshStandardMaterial color="#f4f1ea" roughness={0.8} /></mesh>
      <mesh position={[0, 0.64, 0]} rotation-x={Math.PI / 2} castShadow><cylinderGeometry args={[0.21, 0.21, 0.2, 24, 1, false, 0, Math.PI]} /><meshStandardMaterial color="#e9b525" roughness={0.6} /></mesh>
      <mesh position={[0, 0.4, 0.101]}><planeGeometry args={[0.42, 0.525]} /><meshStandardMaterial map={tex} roughness={0.8} /></mesh>
    </group>
  );
};

const Lane: React.FC<{ x0: number }> = ({ x0 }) => {
  const fields = useMemo(() => new THREE.MeshStandardMaterial({ map: dirtMap([60, 12]), roughnessMap: dirtRough([60, 12]), color: "#a6b874", roughness: 1 }), []);
  const road = useMemo(() => new THREE.MeshStandardMaterial({ map: dirtMap([80, 2]), color: "#e8d3ad", roughness: 1 }), []);
  const crop = useMemo(() => new THREE.MeshStandardMaterial({ map: leafMap(), color: "#b8c96e", roughness: 0.9 }), []);
  // trees, crop rows and posts every so often along the lane, seeded by their index
  const base = Math.floor(x0 / 7) - 6;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[x0, 0, 0]} receiveShadow material={fields}><planeGeometry args={[400, 120]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[x0, 0.004, 0]} receiveShadow material={road}><planeGeometry args={[400, 2.6]} /></mesh>
      {Array.from({ length: 30 }, (_, k) => {
        const i = base + k, x = i * 7 + random(`tx${i}`) * 3;
        const far = random(`tz${i}`) > 0.5;
        return <Tree key={i} at={[x, 0, far ? -6 - random(`tf${i}`) * 4 : 5.5 + random(`tf${i}`) * 4]} seed={`lane${i}`} s={0.8 + random(`ts${i}`) * 0.5} />;
      })}
      {Array.from({ length: 40 }, (_, k) => {
        const i = base * 2 + k, x = i * 3.5;
        return <mesh key={`c${i}`} position={[x, 0.18, -2.6 - (i % 3) * 0.9]} scale={[1.4, 0.36, 0.5]} castShadow receiveShadow material={crop}><sphereGeometry args={[1, 10, 6]} /></mesh>;
      })}
      {MILESTONES.map((m, i) => <Milestone key={i} {...m} />)}
    </group>
  );
};

// ---- the camera rides alongside (offsets from the bike), one continuous path --------------------------------
type Key = { f: number; pos: V3; look: V3; fov: number };
const HOOK: Omit<Key, "f"> = { pos: [3.4, 0.75, 4.2], look: [0.05, 0.85, 0], fov: 36 };
const KEYS: Key[] = [
  { f: 0, ...HOOK },
  { f: at("hook", 0.7), pos: [1.2, 1.0, 4.8], look: [0, 0.85, 0], fov: 38 },
  { f: at("drais", 0.45), pos: [-2.4, 0.95, 4.2], look: [-0.1, 0.7, 0], fov: 38 },
  { f: at("drais", 1), pos: [0.4, 0.95, 4.6], look: [0.05, 0.75, 0], fov: 38 },
  { f: at("bone", 0.55), pos: [1.5, 0.7, 2.5], look: [0.45, 0.6, 0], fov: 36 },
  { f: at("bone", 1), pos: [1.7, 0.95, 3.6], look: [0.3, 0.75, 0], fov: 38 },
  { f: at("penny", 0.4), pos: [1.6, 1.4, 5.6], look: [0.0, 1.05, 0], fov: 40 },
  { f: at("penny", 0.75), pos: [3.0, 1.1, 5.0], look: [0.3, 0.95, 0], fov: 40 },
  { f: at("penny", 1), pos: [0.8, 0.95, 4.8], look: [0.0, 0.8, 0], fov: 38 },
  { f: at("chain", 0.55), pos: [0.3, 0.6, 2.9], look: [-0.2, 0.45, 0], fov: 36 },
  { f: at("chain", 1), pos: [-0.12, 0.4, 1.95], look: [-0.27, 0.33, 0], fov: 34 },
  { f: at("gears", 0.5), pos: [-0.5, 0.45, 1.85], look: [-0.27, 0.33, 0], fov: 34 },
  { f: at("gears", 1), pos: [-0.9, 0.55, 2.3], look: [-0.4, 0.36, 0], fov: 36 },
  { f: at("tyre", 0.5), pos: [-1.3, 0.5, 2.3], look: [-0.52, 0.36, 0], fov: 36 },
  { f: at("tyre", 1), pos: [-0.5, 0.95, 4.4], look: [0, 0.8, 0], fov: 38 },
  { f: at("payoff", 0.55), pos: [2.0, 0.85, 4.6], look: [0.05, 0.85, 0], fov: 37 },
  { f: TOTAL, ...HOOK },
];
const cr = (p0: number, p1: number, p2: number, p3: number, t: number) =>
  0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
function camAt(f: number): { pos: V3; look: V3; fov: number } {
  let i = KEYS.findIndex((k, j) => j < KEYS.length - 1 && f >= k.f && f < KEYS[j + 1]!.f);
  if (i < 0) i = KEYS.length - 2;
  const k0 = KEYS[Math.max(0, i - 1)]!, k1 = KEYS[i]!, k2 = KEYS[i + 1]!, k3 = KEYS[Math.min(KEYS.length - 1, i + 2)]!;
  const t = clamp01((f - k1.f) / Math.max(1, k2.f - k1.f));
  const v = (g: (k: Key) => V3): V3 => [0, 1, 2].map((c) => cr(g(k0)[c]!, g(k1)[c]!, g(k2)[c]!, g(k3)[c]!, t)) as V3;
  return { pos: v((k) => k.pos), look: v((k) => k.look), fov: lerp(k1.fov, k2.fov, smooth(t)) };
}
const RideCamera: React.FC<{ x: number; f: number }> = ({ x, f }) => {
  const camera = useThree((st) => st.camera) as THREE.PerspectiveCamera;
  const p = camAt(f);
  useLayoutEffect(() => {
    camera.position.set(p.pos[0] + x, p.pos[1], p.pos[2]);
    camera.lookAt(p.look[0] + x, p.look[1], p.look[2]);
    if (camera.fov !== p.fov) { camera.fov = p.fov; camera.updateProjectionMatrix(); }
    camera.updateMatrixWorld();
  });
  return null;
};

export const BicycleInvention: React.FC = () => {
  const f = useCurrentFrame();
  const x = MOTION.x[Math.min(TOTAL, f)]!;
  return (
    <AbsoluteFill style={{ background: "#a8c8e4" }}>
      {/* morning: a low warm sun from ahead-left, long shadows across the lane */}
      <DayStage shadowBox={4} shadowAt={[x, 0, 0]} sun={[18, 13, 16]} fog={{ near: 25, far: 110 }}>
        <RideCamera x={x} f={f} />
        <Lane x0={x} />
        <group position={[x, 0, 0]}><Bicycle f={f} /></group>
      </DayStage>
      <Audio src={staticFile("labs/bicycle/audio.wav")} />
    </AbsoluteFill>
  );
};
