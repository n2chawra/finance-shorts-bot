// DeckTruss (2026-12-08, for v-20261208-42 I-35W): a steel deck-truss highway bridge over a river, the river banks and a
// far skyline. Units about 10 m. The bridge runs along x, centred; the river along z under the main span.
//   - DeckTrussBridge: two Warren trusses with verticals (planes at z = ±DECK_TRUSS.TZ) under a concrete deck with eight
//     lanes, a median barrier and lane lines; gusset plates at every node (`hotNode` x lights one node's plates along the
//     ramp, `bow` bends them, `tear` opens a red crack and drops them); cars moving in the lanes (`cars`, by `f`); grey
//     gravel piles, a loader and cones in two closed lanes near `pilesAt` (`piles` 0..1); `drop` 0..1 lowers the main
//     span (between the piers at ±DECK_TRUSS.PIER) into the river, tipping it; `splash` throws spray where it lands;
//   - RiverBanks: the river (gently rippling), its banks and bluffs, trees and a far skyline of towers;
//   - GussetJoint: one truss joint close up: chord, diagonals and vertical meeting between two riveted gusset plates;
//     `hot` walks the plates along the ramp, `bow` buckles them outward, `tear` opens a crack and parts the members,
//     `load` draws downward load arrows on the top chord.
// Pure functions of the frame; no figures. Illustrations, not to scale.
import React, { useMemo } from "react";
import { random } from "remotion";
import { rnd, type V3 } from "../core";
import { glow } from "../Proc";
import { rampColor, useDLook } from "./look";

export const DECK_TRUSS = { L: 15, P: 1, H: 3.4, D: 1.3, TZ: 1.1, DW: 1.85, PIER: 7 } as const;
const { L, P, H, D, TZ, DW, PIER } = DECK_TRUSS;
const cl = (x: number) => Math.min(1, Math.max(0, x));
const sm = (x: number) => { const c = cl(x); return c * c * (3 - 2 * c); };
const q = (x: number, n = 20) => Math.round(cl(x) * n) / n;

/** A box member from a to b (square section t). */
const Beam: React.FC<{ a: V3; b: V3; t: number; material: React.ComponentProps<"mesh">["material"] }> = ({ a, b, t, material }) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  const len = Math.hypot(dx, dy, dz);
  const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const rz = Math.atan2(dy, dx), ry = -Math.atan2(dz, Math.hypot(dx, dy));
  return <mesh position={mid} rotation={[0, ry, rz]} material={material} castShadow receiveShadow><boxGeometry args={[len, t, t]} /></mesh>;
};

type Seg = { a: V3; b: V3; t: number };
/** Truss members between x0 and x1 (both planes) plus bottom lateral bracing. */
function trussSegs(x0: number, x1: number): Seg[] {
  const out: Seg[] = [];
  const top = H - 0.08, bot = H - D;
  for (const z of [-TZ, TZ]) {
    out.push({ a: [x0, top, z], b: [x1, top, z], t: 0.12 });
    out.push({ a: [x0, bot, z], b: [x1, bot, z], t: 0.14 });
    for (let x = x0; x <= x1 + 1e-6; x += P) {
      out.push({ a: [x, bot, z], b: [x, top, z], t: 0.07 });
      if (x + P <= x1 + 1e-6) {
        const up = Math.round((x - x0) / P) % 2 === 0;
        out.push({ a: [x, up ? bot : top, z], b: [x + P, up ? top : bot, z], t: 0.08 });
      }
    }
  }
  for (let x = x0; x + P <= x1 + 1e-6; x += P) out.push({ a: [x, H - D, -TZ], b: [x + P, H - D, TZ], t: 0.05 });
  for (let x = x0; x <= x1 + 1e-6; x += P) out.push({ a: [x, H - D, -TZ], b: [x, H - D, TZ], t: 0.05 });
  return out;
}

const CAR_COLORS = ["#c9ccd1", "#2a2d33", "#8c1d1d", "#e8e6df", "#3a5a8a", "#6b6f75", "#b7a37a", "#1f4a3a"];
/** A small car (nose +x), seeded colour. */
const Car: React.FC<{ at: V3; dir: 1 | -1; seed: string }> = ({ at, dir, seed }) => {
  const { paint } = useDLook();
  const c = CAR_COLORS[Math.floor(random(seed) * CAR_COLORS.length)]!;
  const big = random(`${seed}b`) > 0.8;
  return (
    <group position={at} rotation-y={dir === 1 ? 0 : Math.PI}>
      <mesh position={[0, 0.07, 0]} material={paint("body", c)} castShadow><boxGeometry args={[big ? 0.62 : 0.42, big ? 0.2 : 0.1, 0.18]} /></mesh>
      {big ? null : <mesh position={[-0.03, 0.15, 0]} material={paint("glass", "#20262e")}><boxGeometry args={[0.22, 0.07, 0.16]} /></mesh>}
    </group>
  );
};

/** Lanes: z centres of the eight lanes (south side z < 0, north z > 0). */
export const DECK_LANES = [-1.6, -1.18, -0.76, -0.34, 0.34, 0.76, 1.18, 1.6];

export type DeckTrussProps = {
  f?: number; hotNode?: number; hot?: number; bow?: number; tear?: number; drop?: number; splash?: number;
  piles?: number; pilesAt?: number; cars?: boolean; carsStop?: number;
};

export const DeckTrussBridge: React.FC<DeckTrussProps> = ({ f = 0, hotNode = -3, hot = 0, bow = 0, tear = 0, drop = 0, splash = 0, piles = 0, pilesAt = -3, cars = true, carsStop = 0 }) => {
  const { paint } = useDLook();
  const steel = paint("steel", "#6f8a80");
  const plateM = paint("steel", "#8aa39a");
  const deck = paint("concrete", "#a9a59c");
  const asphalt = paint("dark", "#3a3c40");
  const line = paint("body", "#e9e7df");
  const pier = paint("concrete", "#b7b2a8");
  const gravel = paint("ground", "#7d776c");
  const cone = paint("accent", "#ff7a1a");
  const yellow = paint("accent", "#f2b705");
  const left = useMemo(() => trussSegs(-L, -PIER), []);
  const right = useMemo(() => trussSegs(PIER, L), []);
  const mid = useMemo(() => trussSegs(-PIER, PIER), []);
  const hc = rampColor(0.3 + 0.7 * hot).getHexString();
  const hotMat = hot > 0.02 ? glow(`#${hc}`, q(0.5 + 0.5 * hot)) : plateM;
  const dropY = -(H - 0.35) * sm(drop), tip = 0.05 * sm(drop);

  const plates = (x0: number, x1: number) => {
    const out: React.ReactNode[] = [];
    for (let x = x0; x <= x1 + 1e-6; x += P) for (const z of [-TZ, TZ]) for (const y of [H - 0.08, H - D]) {
      const isHot = Math.abs(x - hotNode) < 0.01 && y > H - 0.5;
      const b = isHot ? bow : 0;
      const off = isHot ? tear * 0.25 : 0;
      out.push(
        <mesh key={`${x}${z}${y}`} position={[x, y - off, z + Math.sign(z) * (0.075 + 0.08 * b)]} rotation-x={Math.sign(z) * 0.5 * b} material={isHot ? hotMat : plateM}>
          <boxGeometry args={[0.42, 0.34, 0.02]} />
        </mesh>,
      );
    }
    return out;
  };

  const deckPart = (x0: number, x1: number) => (
    <group>
      <mesh position={[(x0 + x1) / 2, H + 0.05, 0]} material={deck} castShadow receiveShadow><boxGeometry args={[x1 - x0, 0.14, DW * 2]} /></mesh>
      <mesh position={[(x0 + x1) / 2, H + 0.125, 0]} material={asphalt} receiveShadow><boxGeometry args={[x1 - x0, 0.01, DW * 2 - 0.1]} /></mesh>
      <mesh position={[(x0 + x1) / 2, H + 0.19, 0]} material={pier}><boxGeometry args={[x1 - x0, 0.12, 0.1]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[(x0 + x1) / 2, H + 0.18, s * (DW - 0.03)]} material={pier}><boxGeometry args={[x1 - x0, 0.1, 0.05]} /></mesh>)}
      {[-1.39, -0.97, -0.55, 0.55, 0.97, 1.39].map((z) => Array.from({ length: Math.floor((x1 - x0) / 0.6) }, (_, i) => (
        <mesh key={`${z}-${i}`} position={[x0 + 0.3 + i * 0.6, H + 0.132, z]} material={line}><boxGeometry args={[0.25, 0.004, 0.02]} /></mesh>
      )))}
    </group>
  );

  // cars: seeded per lane, moving; on the main span they ride down with it
  const carList = useMemo(() => {
    const out: { lane: number; x0: number; v: number; seed: string }[] = [];
    DECK_LANES.forEach((z, li) => {
      if (li === 2 || li === 3) return; // the two closed inside southbound lanes
      for (let i = 0; i < 9; i++) out.push({ lane: z, x0: -L + i * 3.4 + random(`car${li}-${i}`) * 2.2, v: 0.012 + random(`v${li}`) * 0.006, seed: `car${li}-${i}` });
    });
    return out;
  }, []);
  const carAt = (c: { lane: number; x0: number; v: number }) => {
    const dir = c.lane < 0 ? -1 : 1;
    const run = f * c.v * (1 - 0.85 * carsStop);
    const span = 2 * L;
    const x = ((((c.x0 + dir * run + L) % span) + span) % span) - L;
    return x;
  };
  const onMain = (x: number) => x > -PIER && x < PIER;

  const pileNodes = (
    <group>
      {[-0.76, -0.34].map((z, k) => Array.from({ length: 4 }, (_, i) => (
        <mesh key={`p${k}${i}`} position={[pilesAt - 1.1 + i * 0.75 + k * 0.2, H + 0.13, z]} scale={[1, 0.5 * sm(piles * 1.2 - i * 0.1), 1]} material={gravel} castShadow>
          <sphereGeometry args={[0.28, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
      )))}
      {piles > 0.3 ? (
        <group position={[pilesAt + 2.1, H + 0.13, -0.55]}>
          <mesh position={[0, 0.12, 0]} material={yellow} castShadow><boxGeometry args={[0.5, 0.2, 0.26]} /></mesh>
          <mesh position={[0.05, 0.28, 0]} material={paint("glass", "#20262e")}><boxGeometry args={[0.18, 0.14, 0.2]} /></mesh>
          <mesh position={[-0.32, 0.1, 0]} rotation-z={0.3} material={yellow}><boxGeometry args={[0.14, 0.06, 0.3]} /></mesh>
        </group>
      ) : null}
      {piles > 0.1 ? Array.from({ length: 14 }, (_, i) => (
        <mesh key={`c${i}`} position={[pilesAt - 2.6 + i * 0.42, H + 0.17, -0.13]} material={cone}><coneGeometry args={[0.03, 0.09, 8]} /></mesh>
      )) : null}
    </group>
  );

  return (
    <group>
      {/* piers and abutments */}
      {[-PIER, PIER].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, (H - D) / 2 - 0.3, 0]} material={pier} castShadow><boxGeometry args={[0.6, H - D + 0.6, 2.6]} /></mesh>
          <mesh position={[0, -0.25, 0]} material={pier}><boxGeometry args={[0.9, 0.3, 3]} /></mesh>
        </group>
      ))}
      {[-11, 11].map((x) => <mesh key={x} position={[x, (H - D) / 2 + 0.3, 0]} material={pier} castShadow><boxGeometry args={[0.4, H - D - 0.4, 2.4]} /></mesh>)}
      {/* the side spans: fixed */}
      {left.map((s, i) => <Beam key={`l${i}`} {...s} material={steel} />)}
      {right.map((s, i) => <Beam key={`r${i}`} {...s} material={steel} />)}
      {plates(-L, -PIER)}
      {plates(PIER, L)}
      {deckPart(-L - 0.5, -PIER)}
      {deckPart(PIER, L + 0.5)}
      {/* the main span: drops on `drop` */}
      <group position={[0, dropY, 0]} rotation-z={tip} rotation-x={0.02 * sm(drop)}>
        {mid.map((s, i) => <Beam key={`m${i}`} {...s} material={steel} />)}
        {plates(-PIER, PIER)}
        {deckPart(-PIER, PIER)}
        {piles > 0 ? pileNodes : null}
        {tear > 0.02 ? (
          <mesh position={[hotNode, H - 0.08, -TZ - 0.1]} material={glow("#ff3b30", q(0.6 + 0.4 * tear))}><boxGeometry args={[0.04, 0.34 * tear, 0.02]} /></mesh>
        ) : null}
        {cars ? carList.filter((c) => onMain(carAt(c))).map((c, i) => <Car key={`mc${i}`} at={[carAt(c), H + 0.13, c.lane]} dir={c.lane < 0 ? -1 : 1} seed={c.seed} />) : null}
      </group>
      {cars ? carList.filter((c) => !onMain(carAt(c))).map((c, i) => <Car key={`sc${i}`} at={[carAt(c), H + 0.13, c.lane]} dir={c.lane < 0 ? -1 : 1} seed={c.seed} />) : null}
      {splash > 0.01 && splash < 1.5 ? Array.from({ length: 40 }, (_, i) => {
        const x = -PIER + 0.5 + rnd("spl", i) * (2 * PIER - 1), z = (rnd("splz", i) - 0.5) * 4;
        const up = Math.sin(Math.min(1, splash) * Math.PI) * (0.6 + rnd("sph", i) * 1.6);
        return <mesh key={`s${i}`} position={[x, up, z]} scale={[1, 1.6, 1]}><sphereGeometry args={[0.12 + rnd("spr", i) * 0.2, 8, 6]} /><meshStandardMaterial color="#eef3f4" transparent opacity={0.8 * (1 - cl(splash - 0.5))} roughness={1} /></mesh>;
      }) : null}
    </group>
  );
};

/** The river, its banks and bluffs, trees and a far skyline. */
export const RiverBanks: React.FC<{ f?: number; city?: boolean }> = ({ f = 0, city = true }) => {
  const { paint } = useDLook();
  const water = paint("water", "#3d6577");
  const grass = paint("ground", "#5d7a46");
  const bluff = paint("concrete", "#9b8f7a");
  const tower = paint("glass", "#5a6f86");
  const tower2 = paint("concrete", "#c9c3b6");
  const trees = useMemo(() => Array.from({ length: 60 }, (_, i) => ({ x: (rnd("tx", i) > 0.5 ? 1 : -1) * (9 + rnd("tx2", i) * 9), z: (rnd("tz", i) - 0.5) * 40, s: 0.4 + rnd("ts", i) * 0.5 })), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02 * Math.sin(f / 30), 0]} material={water} receiveShadow><planeGeometry args={[18.5, 140, 1, 1]} /></mesh>
      {Array.from({ length: 24 }, (_, i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[-8 + rnd("rip", i) * 16, 0.03, -30 + (((rnd("rz", i) * 60) + f * 0.02) % 60)]} material={glow("#9fc3d0", 0.35)}><planeGeometry args={[0.8 + rnd("rl", i), 0.04]} /></mesh>
      ))}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 13.5, 0.3, 0]} material={grass} receiveShadow><boxGeometry args={[9, 0.6, 140]} /></mesh>
          <mesh position={[s * 17.5, 1.6, 0]} material={bluff} receiveShadow castShadow><boxGeometry args={[6, 3.2, 140]} /></mesh>
          <mesh position={[s * 25, 3.0, 0]} material={grass} receiveShadow><boxGeometry args={[12, 0.4, 140]} /></mesh>
        </group>
      ))}
      {trees.map((t, i) => (
        <mesh key={i} position={[t.x, Math.abs(t.x) > 14.5 ? 3.4 + t.s * 0.5 : 0.6 + t.s * 0.5, t.z]} scale={t.s} material={paint("ground", "#3f5f34")} castShadow><icosahedronGeometry args={[0.8, 0]} /></mesh>
      ))}
      {city ? Array.from({ length: 16 }, (_, i) => {
        const h = 4 + rnd("bh", i) * 10, x = 10 + rnd("bx", i) * 14, z = -36 - rnd("bz", i) * 14;
        return (
          <group key={`b${i}`} position={[x, 3.2 + h / 2, z]}>
            <mesh material={i % 3 ? tower : tower2} castShadow><boxGeometry args={[1.4 + rnd("bw", i) * 1.6, h, 1.6]} /></mesh>
            {Array.from({ length: Math.floor(h / 0.8) }, (_, k) => <mesh key={k} position={[0, -h / 2 + 0.5 + k * 0.8, 0.81]} material={glow("#ffe3b0", 0.25)}><boxGeometry args={[1.1, 0.12, 0.01]} /></mesh>)}
          </group>
        );
      }) : null}
    </group>
  );
};

/** One truss joint close up (centred at the origin, plates in the x-y plane facing +z). */
export const GussetJoint: React.FC<{ hot?: number; bow?: number; tear?: number; load?: number; f?: number }> = ({ hot = 0, bow = 0, tear = 0, load = 0, f = 0 }) => {
  const { paint } = useDLook();
  const steel = paint("steel", "#6f8a80");
  const plateM = paint("steel", "#8aa39a");
  const rivet = paint("metal", "#c7d0cc");
  const hc = rampColor(0.25 + 0.75 * hot).getHexString();
  const pm = hot > 0.02 ? glow(`#${hc}`, q(0.55 + 0.45 * hot)) : plateM;
  const part = 0.35 * sm(tear);
  const members: { a: V3; b: V3; t: number }[] = [
    { a: [-4, 0, 0], b: [-0.2, 0, 0], t: 0.55 },
    { a: [0.2 + part, -part * 0.5, 0], b: [4, -part, 0], t: 0.55 },
    { a: [0, -0.2, 0], b: [0, -3.5, 0], t: 0.4 },
    { a: [0.2, -0.2, 0], b: [2.6, -3.2, 0], t: 0.42 },
    { a: [-0.2, -0.2, 0], b: [-2.6, -3.2, 0], t: 0.42 },
  ];
  return (
    <group>
      {members.map((m, i) => <Beam key={i} {...m} material={steel} />)}
      {[1, -1].map((s) => (
        <group key={s} position={[0, -0.4, s * (0.3 + 0.25 * bow)]} rotation-x={s * 0.35 * bow}>
          <mesh material={pm} castShadow><boxGeometry args={[2.6, 2.0, 0.05]} /></mesh>
          {Array.from({ length: 7 }, (_, i) => Array.from({ length: 5 }, (_, j) => (
            <mesh key={`${i}${j}`} position={[-1.05 + i * 0.35, -0.75 + j * 0.37, s * 0.04]} rotation-x={Math.PI / 2} material={rivet}><cylinderGeometry args={[0.05, 0.05, 0.04, 8]} /></mesh>
          )))}
        </group>
      ))}
      {tear > 0.02 ? <mesh position={[0.15, -0.4, 0.34 + 0.25 * bow]} rotation-z={0.4} material={glow("#ff3b30", q(0.7 + 0.3 * tear))}><boxGeometry args={[0.05, 1.9 * tear, 0.02]} /></mesh> : null}
      {load > 0.01 ? [-2.4, -1.2, 1.2, 2.4].map((x, i) => {
        const bob = 0.08 * Math.sin(f / 6 + i);
        return (
          <group key={i} position={[x, 1.7 + bob, 0.6]}>
            <mesh position={[0, 0.5, 0]} material={glow("#ff9a3c", q(load))}><boxGeometry args={[0.1, 1.0 * load, 0.1]} /></mesh>
            <mesh position={[0, -0.05, 0]} rotation-z={Math.PI} material={glow("#ff9a3c", q(load))}><coneGeometry args={[0.22, 0.4, 10]} /></mesh>
          </group>
        );
      }) : null}
    </group>
  );
};
