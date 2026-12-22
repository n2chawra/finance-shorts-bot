// Split: inside one pellet at the scale of atoms (after the DOE's Nuclear 101: atoms split and release energy; the
// neutrons a split throws off are slowed by the water, the moderator, to keep the chain going; control rods absorb
// neutrons). A lattice of heavy grey uranium nuclei with a few lighter amber ones; a white neutron; a split into two
// halves that crash into neighbours (the heat); new neutrons; the chain; a control rod slab; water molecules.
// Not to scale: atoms are drawn far bigger and closer than they are.
// Actions: grains, dive, grainsB, lattice, heavy, jiggle, light, lightB, pick, neutron, ntag, spinN, nucleus, near, fly,
// hit, absorbs, swell, wobble, stretch, split, twoh, fast, crash, crashB, shake, shakeB, heat, heatB, pull, warm,
// spawn, spawnB, flyout, spread, track, hitb, swellb, chain, chainB, chainC, chainD, links, linksB, linksC, fastchain,
// reset, level, oneone, levelB, pass, steady, rod, rodB, absorb, absorbB, fewer, thin, slow, water, waterB, miss,
// missB, bounce, slowdown, catch, carry, carryB.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { glow, mat, rnd, TECH, type V3 } from "../../three/index";
import { Hit, hitFrames, q, Shot, SignBoard, useBeat, Words, WARM, lerpV, Beam, type Anchor } from "./kit";
import { HOT, Nucleus, Water, URAN } from "./reactor";

const SP = 1.6;
const P = (i: number, j: number): V3 => [i * SP, j * SP, 0];
const KEY: [number, number][] = [[0, 0], [2, 1], [-2, 1], [1, -2], [4, 2], [3, -1], [-4, 0], [-3, 2], [0, 3], [2, -3], [-1, -3], [5, 0], [-5, -2], [-6, 2], [6, -2], [4, -3]];
const GEN1 = [1, 2, 3], GEN2 = [4, 5, 6, 7, 8, 9], GEN3 = [10, 11, 12, 13, 14, 15];
const PARENT: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 1, 5: 1, 6: 2, 7: 2, 8: 2, 9: 3, 10: 3, 11: 5, 12: 6, 13: 7, 14: 9, 15: 9 };
const LEVEL = [-6, -4, -2, 0, 2, 4, 6].map((i) => [i, -1] as [number, number]);
const MISS: [number, number][] = [[-1, -2], [1, -2]];
const isKey = (i: number, j: number) => MISS.some(([a, c]) => a === i && c === j) || KEY.some(([a, c]) => a === i && c === j) || LEVEL.some(([a, c]) => a === i && c === j);
const WATERS: V3[] = Array.from({ length: 22 }, (_, n) => [(rnd("wa", n) - 0.5) * 18, (rnd("wa", n + 40) - 0.5) * 9, 0.4 + 0.6 * rnd("wa", n + 80)]);

/** A split at `at`, `t` frames since it went off: a burst, two halves flying apart along `ax`. */
const Burst: React.FC<{ at: V3; t: number; ax?: number; light?: boolean; spin?: number }> = ({ at, t, ax = 0.4, spin = 0 }) => {
  if (t < 0) return null;
  const u = Math.min(1, t / 22), fl = Math.max(0, 1 - t / 14);
  const d: V3 = [Math.cos(ax) * 1.1 * u, Math.sin(ax) * 1.1 * u, 0];
  return (
    <group position={at} rotation-z={spin * t * 0.05}>
      {fl > 0.02 && <mesh material={glow("#fff2c8", q(fl))}><sphereGeometry args={[0.55 + 0.9 * (1 - fl), 18, 12]} /></mesh>}
      <mesh position={d} material={mat("glossy", "#d99a3a", { emissive: HOT, emissiveIntensity: q(0.6 + 0.8 * fl) })}><sphereGeometry args={[0.3, 16, 12]} /></mesh>
      <mesh position={[-d[0], -d[1], 0]} material={mat("glossy", "#d99a3a", { emissive: HOT, emissiveIntensity: q(0.6 + 0.8 * fl) })}><sphereGeometry args={[0.28, 16, 12]} /></mesh>
    </group>
  );
};

const Neutron: React.FC<{ at: V3; spin?: number; o?: number }> = ({ at, spin = 0, o = 1 }) => (o <= 0.02 ? null : (
  <group position={at} rotation-z={spin}>
    <mesh material={glow("#ffffff", q(o))}><sphereGeometry args={[0.16, 14, 10]} /></mesh>
    <mesh position={[0.12, 0.05, 0]} material={mat("glossy", "#cfd6e6")}><sphereGeometry args={[0.09, 10, 8]} /></mesh>
  </group>
));

const Split: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const since = (n: string) => (on(n) ? f - at(n) : -1);
  // grains of the pellet (the zoom in and out)
  const grains = has("grains") ? 1 - 0.5 * k("dive", 24) - 0.5 * k("grainsB", 24) : Math.max(k("pull", 30), k("warm", 20));
  const latticeK = has("lattice") && !on("lattice") ? 0 : 1;
  const heavy = has("heavy") ? k("heavy", 16) : 1;
  const amber = has("light") ? k("light", 16) : 1;
  const bob = Math.max(k("lightB", 14), 0);
  const heat = Math.min(1, Math.max(k("heat", 30), k("heatB", 30), k("warm", 20)) - 0.6 * k("slow", 30) - 0.5 * Math.max(k("carry", 30), k("carryB", 30)));
  const jig = 0.03 + 0.06 * Math.max(k("jiggle", 10), 0) + 0.12 * Math.max(k("shake", 10), k("shakeB", 14), heat) + 0.15 * Math.max(k("crash", 8) * (1 - k("crash", 30)), k("crashB", 8) * (1 - k("crashB", 30)));
  const twoh = k("twoh", 20);
  const fan = Math.max(k("spread", 20), k("flyout", 14));
  const track = k("track", 20);
  const swellB = k("swellb", 14);
  const passK = Math.max(k("pass", 12), k("oneone", 12), k("levelB", 12));
  const missK = Math.max(k("miss", 12), k("missB", 12));
  const pick = k("pick", 16);
  // the first neutron in
  const nIn = Math.max(k("fly", 22) * (has("neutron") ? 1 : 0), k("near", 22) * 0.6, k("hit", 6));
  const nStart: V3 = [-8.5, 1.4, 0.4];
  const nPos = lerpV(nStart, [-0.4, 0.1, 0.3], has("fly") && has("neutron") ? Math.min(1, nIn) : k("near", 22) * 0.7);
  const nShow = has("neutron") ? k("neutron", 12) * (1 - k("absorbs", 10)) : 0;
  const swell = Math.max(k("absorbs", 14), k("swell", 14)) * (has("split") ? 1 - k("split", 4) : 1);
  const wob = has("wobble") && on("wobble") ? since("wobble") * 0.9 : 0;
  const stretch = k("stretch", 16) * (has("split") ? 1 - k("split", 3) : 1);
  // the first split (pick)
  const split0 = has("split") ? at("split") : Infinity;
  const pickGone = f >= split0;
  // a fast neutron's scripted trip (b_water): out of a split, past two atoms, bounce, slow, catch
  const fastT = since("fast");
  // generations of the chain
  const spawnT = since("spawn");
  const genAt = (idx: number): number => {
    if (GEN1.includes(idx)) return has("hitb") ? at("hitb") : has("chain") ? at("chain") : Infinity;
    if (GEN2.includes(idx)) return has("chainB") ? at("chainB") + (idx % 3) * 4 : has("chain") && !has("hitb") ? at("chain") + 20 : Infinity;
    if (GEN3.includes(idx)) return has("chainC") ? at("chainC") + (idx % 4) * 5 : has("chainD") ? at("chainD") : Infinity;
    return Infinity;
  };
  const reset = k("reset", 20);
  const fastchain = has("fastchain") && on("fastchain") ? f - at("fastchain") : -1;
  const level = has("level") ? at("level") : Infinity;
  const levelT = f - level;
  const steady = k("steady", 20);
  const links = Math.max(k("links", 20), k("linksB", 20), k("linksC", 20)) * (1 - reset) * (1 - k("thin", 20));
  // the control rod slab
  const rodK = has("rod") ? 0.6 * k("rod", 30) + 0.4 * k("rodB", 30) : 0;
  const absorbT = Math.max(since("absorb"), since("absorbB"));
  const fewer = has("fewer") || has("slow");
  // water molecules
  const water = has("water") ? k("water", 20) : 0;
  const tumble = has("waterB") || has("moderator") ? f * 0.05 : f * 0.02;
  const carry = has("carry") && on("carry") ? (f - at("carry")) * 0.03 : 0;
  const anchors: Record<string, Anchor> = {
    lattice: { look: [0, 0, 0], dir: [0.15, 0.12, 1], d: 17 },
    pick: { look: [0, 0, 0], dir: [0.2, 0.15, 1], d: 5.5 },
    light: { look: [-1.5, 1, 0], dir: [0.1, 0.1, 1], d: 8 },
    next: { look: [2.4, 1.2, 0], dir: [0.2, 0.15, 1], d: 6 },
    grain: { look: [0, 0, 0], dir: [0.1, 0.1, 1], d: 34 },
    rod: { look: [3.2, 0, 0], dir: [0.35, 0.1, 1], d: 9 },
    water: { look: [-1, -1, 0.5], dir: [0.15, 0.2, 1], d: 8 },
  };
  const pos = (n: string): V3 => n === "neutron" ? [nStart[0], nStart[1] + 0.6, nStart[2]] : n === "water" ? [-3, -2.6, 1] : anchors[n]?.look ?? [0, 0, 0];
  const signP: V3 = [-6.5, 5.6, 1];
  // atoms
  const atoms: React.ReactNode[] = [];
  for (let i = -6; i <= 6; i++) for (let j = -3; j <= 3; j++) {
    const ki = KEY.findIndex(([a, c]) => a === i && c === j);
    const li = LEVEL.findIndex(([a, c]) => a === i && c === j);
    const light = isKey(i, j);
    let gone = false;
    if (ki === 0 && pickGone) gone = true;
    if (ki > 0 && f >= genAt(ki) && reset < 0.5) gone = true;
    if (li >= 0 && f >= level + li * 16 && !(ki === 0 && pickGone) && li !== 3) gone = true;
    if (gone) continue;
    const base = P(i, j);
    const jx = jig * Math.sin(f * 0.7 + i * 1.3 + j * 2.1), jy = jig * Math.cos(f * 0.8 + i * 0.7 + j);
    const bz = light ? 0.4 * bob * Math.sin(f * 0.15 + i) + (ki === 0 ? 1.0 * pick : 0) : 0;
    const isPick = ki === 0;
    atoms.push(
      <group key={`${i}_${j}`} position={[base[0] + jx, base[1] + jy, bz]} scale={q(latticeK * (isPick ? 1 + 0.35 * swell : GEN1.includes(ki) ? 1 + 0.3 * swellB : 1), 40)}>
        <Nucleus r={light ? 0.42 : 0.46} light={light && amber > 0.5} lit={isPick ? Math.max(pick, swell) : light ? 0.3 * amber : heat * 0.6 * heavy}
          stretch={isPick ? stretch : 0} wob={isPick ? wob : 0} packed={isPick && has("nucleus") && on("nucleus")} />
      </group>,
    );
  }
  // bursts of the chain
  const bursts: React.ReactNode[] = [];
  if (pickGone) bursts.push(<Burst key="b0" at={P(0, 0)} t={f - split0} ax={0.3} spin={twoh} />);
  KEY.forEach(([i, j], idx) => { if (idx > 0) { const t0 = genAt(idx); if (f >= t0 && reset < 0.5) bursts.push(<Burst key={`b${idx}`} at={P(i, j)} t={f - t0} ax={idx * 0.9} />); } });
  if (fastchain >= 0 && reset < 0.5) for (let n = 0; n < 8; n++) { const t = (fastchain - n * 4) % 30; bursts.push(<Burst key={`fc${n}`} at={[(rnd("fc", n) - 0.5) * 18, (rnd("fc", n + 9) - 0.5) * 9, 0]} t={t} ax={n} />); }
  LEVEL.forEach(([i, j], li) => { const t0 = level + li * 16; if (f >= t0 && li !== 3) bursts.push(<Burst key={`l${li}`} at={P(i, j)} t={f - t0} ax={1.2} />); });
  // neutrons in flight: from a split toward its children
  const flights: React.ReactNode[] = [];
  const fly = (from: V3, to: V3, t: number, dur: number, key: string, o = 1) => { if (t >= 0 && t <= dur) flights.push(<Neutron key={key} at={lerpV(from, to, t / dur)} o={o} spin={t * 0.3} />); };
  if (spawnT >= 0) GEN1.forEach((c, n) => {
    if (!(n < 2 || has("spawnB") && on("spawnB"))) return;
    const to = P(KEY[c]![0], KEY[c]![1]);
    const mid: V3 = [to[0] * 0.5 + (n - 1) * 1.2 * fan, to[1] * 0.5 + 0.8 * fan, 0.3];
    const t = spawnT - (n === 2 && has("spawnB") ? at("spawnB") - at("spawn") : 0);
    if (t >= 0 && t <= 36) flights.push(<Neutron key={`s${c}`} at={t < 18 ? lerpV(P(0, 0), mid, t / 18) : lerpV(mid, to, (t - 18) / 18)} spin={t * 0.3} />);
  });
  if (track > 0.02) GEN1.forEach((c) => flights.push(<Beam key={`tr${c}`} a={P(0, 0)} b={lerpV(P(0, 0), P(KEY[c]![0], KEY[c]![1]), track)} r={0.025} color="#ffffff" o={0.45} />));
  KEY.forEach(([i, j], idx) => {
    const par = PARENT[idx];
    if (par === undefined || idx <= 3) return;
    const tPar = genAt(par);
    const tc = genAt(idx);
    if (Number.isFinite(tPar) && Number.isFinite(tc) && f >= tPar && f < tc && reset < 0.5) fly(P(KEY[par]![0], KEY[par]![1]), P(i, j), f - tPar, Math.max(1, tc - tPar), `c${idx}`);
  });
  LEVEL.forEach(([i, j], li) => { if (li < LEVEL.length - 1) { const t0 = level + li * 16; fly(P(i, j), P(LEVEL[li + 1]![0], LEVEL[li + 1]![1]), f - t0, 16, `lv${li}`); } });
  // the control rod swallowing neutrons
  if (rodK > 0.02) for (let n = 0; n < 6; n++) {
    const t = absorbT >= 0 ? (absorbT + n * 9) % 40 : -1;
    if (t >= 0) fly([-3 + (n % 3) * 1.6, -2 + n, 0.3], [3.2, -2 + n * 0.8, 0.3], t, 34, `ab${n}`, 1 - t / 40);
  }
  if (fewer && has("chain") && on("chain")) fly(P(-2, 1), P(-4, 0), (f - at("chain")) % 40, 40, "few");
  // the fast neutron's trip
  if (fastT >= 0) {
    const path: V3[] = [P(-5, -2), P(-1, -2.6), P(3, -2.9), [4.2, -1.2, 0.6], [3.2, 0.3, 0.6], [4.4, 1.2, 0.6], P(4, 2)];
    const tt = [0, 10, 20, has("bounce") ? at("bounce") - at("fast") : 40, (has("bounce") ? at("bounce") - at("fast") : 40) + 24, has("slowdown") ? at("slowdown") - at("fast") + 20 : 90, has("catch") ? at("catch") - at("fast") + 8 : 120];
    let s = 0; while (s < tt.length - 2 && fastT > tt[s + 1]!) s++;
    const u = Math.max(0, Math.min(1, (fastT - tt[s]!) / Math.max(1, tt[s + 1]! - tt[s]!)));
    const caught = has("catch") && f >= at("catch") + 8;
    if (!caught) {
      const pt = lerpV(path[s]!, path[s + 1]!, u);
      flights.push(<Neutron key="fast" at={pt} spin={fastT * 0.4} />);
      const tail = s < 3 ? 2.2 : has("slowdown") && f >= at("slowdown") ? 0.3 : 1.2;
      flights.push(<Beam key="tail" a={lerpV(path[s]!, path[s + 1]!, Math.max(0, u - 0.4))} b={pt} r={0.04 * tail} color="#ffffff" o={0.5} />);
    } else bursts.push(<Burst key="catch" at={P(4, 2)} t={f - at("catch") - 8} ax={0.7} />);
  }
  return (
    <Shot p={p} b={b} anchors={anchors} seed="split" backdrop={WARM} floor={false} bloom={1.3} fov={40}
      dust={{ c: [0, 0, 0], r0: 10, r1: 30, size: 0.06, color: "#ffd3a0" }}>
      <directionalLight position={[-6, 8, 10]} intensity={2} />
      <pointLight position={[0, 0, 6]} intensity={q(3 + 6 * heat, 10)} distance={22} color={heat > 0.3 ? "#ffb070" : "#ffe6c8"} />
      {/* the warm field behind the lattice */}
      <mesh position={[0, 0, -2]} material={glow(HOT, q(0.04 + 0.22 * heat))}><planeGeometry args={[30, 16]} /></mesh>
      <Hit f={f} hit={hitFrames(b)} amp={0.01}>
        <group>{atoms}</group>
        {bursts}
        {flights}
        {/* the first neutron */}
        {nShow > 0.02 && <Neutron at={nPos} spin={has("spinN") && on("spinN") ? (f - at("spinN")) * 0.3 : 0} o={nShow} />}
        {has("ntag") && k("ntag", 12) > 0.02 && <mesh position={nPos} material={glow(TECH.cyan, q(0.8 * k("ntag", 12)))}><torusGeometry args={[0.5, 0.03, 8, 32]} /></mesh>}
        {has("hit") && on("hit") && f - at("hit") < 14 && <mesh position={[0, 0, 0.3]} material={glow("#ffffff", q(1 - (f - at("hit")) / 14))}><sphereGeometry args={[0.8, 16, 12]} /></mesh>}
        {/* threads of the chain */}
        {links > 0.02 && KEY.map(([i, j], idx) => { const par = PARENT[idx]; if (par === undefined || !(f >= genAt(idx))) return null; return <Beam key={`ln${idx}`} a={P(KEY[par]![0], KEY[par]![1])} b={P(i, j)} r={0.04} color={TECH.amber} o={q(0.8 * links)} />; })}
        {/* the one neutron passing along the level chain */}
        {passK > 0.02 && Number.isFinite(level) && (() => { const li = Math.max(0, Math.min(LEVEL.length - 2, Math.floor((f - level) / 16))); const u = ((f - level) % 16) / 16; const pt = lerpV(P(LEVEL[li]![0], LEVEL[li]![1]), P(LEVEL[li + 1]![0], LEVEL[li + 1]![1]), u); return <mesh position={pt} material={glow(TECH.lime, q(0.9 * passK))}><torusGeometry args={[0.45, 0.04, 8, 28]} /></mesh>; })()}
        {/* the atoms the fast neutron misses ring red */}
        {missK > 0.02 && [P(-1, -2), P(1, -2)].map((pt, i) => <mesh key={`ms${i}`} position={[pt[0], pt[1], 0.2]} material={glow("#ff6a5a", q(0.6 * missK))}><torusGeometry args={[0.6, 0.03, 8, 28]} /></mesh>)}
        {/* the level bar */}
        {steady > 0.02 && Number.isFinite(level) && <mesh position={[0, -1 * SP - 0.9, 0.2]} scale={[q(steady), 1, 1]} material={glow(TECH.lime, 0.9)}><boxGeometry args={[19, 0.1, 0.06]} /></mesh>}
        {/* the control rod */}
        {rodK > 0.02 && <mesh position={[3.2, 9 - 9 * rodK, 0.3]} material={mat("glossy", "#262a33", { emissive: "#1b2b44", emissiveIntensity: 0.3 })}><boxGeometry args={[0.9, 9, 0.9]} /></mesh>}
        {/* water molecules */}
        {water > 0.02 && WATERS.map((w, n) => <Water key={n} s={0.34 * q(water)} lit={has("bounce") || has("moderator") ? 0.6 : 0.3} position={[w[0] + carry * (1 + (n % 3)), w[1], w[2]]} rotation={[tumble + n, tumble * 1.3 + n, 0]} />)}
        {/* the pellet's grains around (the zoom) */}
        {grains > 0.02 && Array.from({ length: 26 }, (_, n) => {
          const a = n * 2.39, r = 9 + (n % 5) * 2.6;
          return <mesh key={`g${n}`} position={[Math.cos(a) * r, Math.sin(a) * r * 0.55, -1 - (n % 3)]} scale={q(grains)} material={mat("ceramic", "#4a4038", { emissive: URAN, emissiveIntensity: q(0.15 + 1.2 * Math.max(heat, k("warm", 20))), transparent: true, opacity: q(0.9 * grains) })}><dodecahedronGeometry args={[2.2 + (n % 4) * 0.5, 0]} /></mesh>;
        })}
      </Hit>
      <SignBoard b={b} at={signP} w={3.4} h={0.9} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.42} />
    </Shot>
  );
};
export default Split;
