// Slice: the sea cable cut open on a dark workbench, its layers stepped back like a telescope (the outer ones shorter,
// so each shows): plastic jacket, armour wires, copper sleeve, steel strands, the protective tube, and the glass fibres
// fanned out beyond it. Each beat opens one layer further. Actions: cable, cut, open, jacket, label, drops, coast,
// anchor, net, armour, shine, slide, copper, current, glow, arrow, strands, twist, pull, ship, lower, sink, tube, dim,
// glint, fibres, count, pairs, pick, east, eastb, west, westb, one, clear, hairin, match, leak, ask, long, far.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, glow, mat, TECH, type V3 } from "../../three/index";
import { Anchor as AnchorModel, Trawl } from "./sea";
import { Ask, Beam, FloorGrid, grainTexture, q, Shot, STEEL, useBeat, Words, type Anchor } from "./kit";

const Y = 0.9; // the cable's axis height above the bench
const L = { jacket: 0, armour: 0.9, copper: 1.8, steel: 2.7, tube: 3.6, fibres: 5.2 };
const STAGE: Record<string, number> = { c_cut: 1, c_armour: 2, c_copper: 3, c_steel: 4, c_tube: 5, c_pairs: 5, c_hair: 5, tease2: 5 };
const ORANGE = "#ff9a3a";
const NF = 16;

const Slice: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const stage = STAGE[p.beat.id] ?? 5;
  const slide = has("slide") ? k("slide", 20) : has("open") ? k("open", 24) : 1;
  const open = Math.min(5, stage - 1 + slide); // 0..5 layers open
  const lay = (i: number) => Math.max(0, Math.min(1, open - (i - 1))); // how far layer i has slid out
  const ext = (len: number, i: number) => len * lay(i);
  const hot = (name: string) => (has(name) ? k(name, 14) : 0);
  const anchors: Record<string, Anchor> = {
    all: { look: [0.8, Y, 0], dir: [0.35, 0.45, 1], d: 10.88 },
    end: { look: [1.5, Y, 0], dir: [0.55, 0.4, 1], d: 6.96 },
    jacket: { look: [-0.4, Y, 0], dir: [0.4, 0.4, 1], d: 5.22 },
    armour: { look: [0.5, Y, 0], dir: [0.3, 0.45, 1], d: 4.93 },
    copper: { look: [1.4, Y, 0], dir: [0.3, 0.45, 1], d: 4.93 },
    strands: { look: [2.3, Y, 0], dir: [0.3, 0.45, 1], d: 4.93 },
    core: { look: [3.2, Y, 0], dir: [0.3, 0.45, 1], d: 4.64 },
    fibres: { look: [4.7, Y, 0.2], dir: [0.25, 0.6, 1], d: 4.93 },
    hair: { look: [5, Y + 0.6, 0.9], dir: [0.1, 0.25, 1], d: 3.48 },
  };
  const pos = (on: string): V3 => ({ jacket: [-0.6, Y + 0.75, 0.3], armour: [0.4, Y + 0.7, 0.3], copper: [1.3, Y + 0.6, 0.3], strands: [2.2, Y + 0.55, 0.3], fibres: [4.6, Y + 0.7, 0.4], hair: [5.2, Y + 1.1, 0.9], core: [3.2, Y + 0.5, 0.3] } as Record<string, V3>)[on] ?? [0, Y + 1, 0];
  // the fibres: fanned out in a row past the tube; one pair lifts forward on "pick"; one fibre on "one"
  const fan = Math.max(hot("fibres"), stage >= 5 && !has("fibres") ? 1 : 0, hot("pairs"));
  const pick = hot("pick"), one = hot("one");
  const longK = hot("long");
  const fibreAt = (i: number): [V3, V3] => {
    const z = (i - (NF - 1) / 2) * 0.09 * fan;
    const yy = Y + (i % 2 ? 0.02 : -0.02);
    const lift = (i === 6 || i === 7) ? 0.45 * pick : 0;
    const lift1 = i === 7 ? 0.6 * one : 0;
    const x1 = L.fibres + (i === 7 ? 0.4 * one : 0) + 30 * longK * (i === 7 ? 1 : 0);
    return [[L.tube, Y, z * 0.2], [x1, yy + lift + lift1, z + (i === 7 ? 0.9 * one : 0)]];
  };
  const pairLit = (i: number) => {
    if (!has("pairs") || f < at("pairs")) return 0.35;
    const pair = Math.floor(i / 2);
    return f >= at("pairs") + pair * 4 ? 1 : 0.35;
  };
  const flashOn = (dir: 1 | -1, t0: number) => (x: number) => {
    if (f < t0) return 0;
    const u = (((dir * (x * 1.2 - (f - t0) * 0.12)) % 1) + 1) % 1;
    return u < 0.35 ? 1 : 0;
  };
  return (
    <Shot p={p} b={b} anchors={anchors} seed="slice" backdrop={STEEL} floor="reflect" bloom={1.1} light={0.95}
      dust={{ c: [1, 2, 0], r0: 4, r1: 12, size: 0.08, color: "#bcd6ff" }} fog={{ color: "#05070a", near: 14, far: 40 }}>
      {/* the workbench */}
      <Block size={[14, 0.3, 4]} radius={0.05} material={mat("clay", "#2a2d33", { roughness: 0.8 })} position={[0, 0.15, 0]} />
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.01, 0]}><planeGeometry args={[60, 40]} /><meshStandardMaterial map={grainTexture("shop", "#1b1f26", 34, 8000, "rgba(150,170,200,0.3)", 1024, 1024, 0.5, 1.2, 8)} roughness={0.9} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.302, 0]}><planeGeometry args={[14, 4]} /><meshStandardMaterial map={grainTexture("bench", "#3a3f48", 50, 6000, "rgba(20,24,30,0.6)", 1024, 1024, 0.5, 1.2, 8)} roughness={0.85} /></mesh>
      <FloorGrid x0={-6.8} x1={6.8} z0={-1.9} z1={1.9} y={0.31} step={0.5} color="#3a4352" o={0.5} />
      {/* the uncut cable behind the cut */}
      <mesh position={[-5, Y, 0]} rotation-z={Math.PI / 2} material={mat("glossy", "#111318", { roughness: 0.35 })} castShadow><cylinderGeometry args={[0.5, 0.5, 10, 48]} /></mesh>
      {/* the blade */}
      {has("cut") && <mesh position={[0, Y + 1.4 - 0.9 * k("cut", 10) + 0.9 * k("open", 16), 0]} material={mat("brushed", "#d9dee6")}><boxGeometry args={[0.04, 1, 1.4]} /></mesh>}
      {/* layer 1: armour wires (spiral strands) */}
      {Array.from({ length: 22 }, (_, i) => {
        const a = (i / 22) * Math.PI * 2 + hot("twist") * 0.3;
        const len = Math.max(0.01, ext(L.armour, 1));
        return <mesh key={`a${i}`} position={[len / 2, Y + Math.sin(a) * 0.46, Math.cos(a) * 0.46]} rotation-z={Math.PI / 2}
          material={hot("armour") > 0.05 || hot("shine") > 0.05 ? mat("brushed", "#9aa1ab", { emissive: "#ffffff", emissiveIntensity: q(0.12 * Math.max(hot("armour"), hot("shine")), 10) }) : mat("brushed", "#6f767f")}>
          <cylinderGeometry args={[0.04, 0.04, len, 8]} /></mesh>;
      })}
      {/* layer 2: the copper sleeve */}
      <mesh position={[ext(L.copper, 2) / 2, Y, 0]} rotation-z={Math.PI / 2}
        material={mat("copper", undefined, { emissive: ORANGE, emissiveIntensity: q(0.8 * Math.max(hot("current"), hot("glow")) * (has("current") ? 0.6 + 0.4 * Math.sin(f * 0.3) : 1), 10) })}>
        <cylinderGeometry args={[0.38, 0.38, Math.max(0.01, ext(L.copper, 2)), 40]} />
      </mesh>
      {/* layer 3: steel strands */}
      {Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2 + hot("twist") * 0.5;
        const len = Math.max(0.01, ext(L.steel, 3) * (1 + 0.05 * hot("pull")));
        return <mesh key={`s${i}`} position={[len / 2, Y + Math.sin(a) * 0.27, Math.cos(a) * 0.27]} rotation-z={Math.PI / 2}
          material={mat("brushed", "#7d8590", { emissive: "#ffffff", emissiveIntensity: q(0.15 * hot("strands"), 10) })}><cylinderGeometry args={[0.05, 0.05, len, 10]} /></mesh>;
      })}
      {/* layer 4: the protective tube */}
      <mesh position={[ext(L.tube, 4) / 2, Y, 0]} rotation-z={Math.PI / 2} material={mat("brushed", "#a8b0ba", { emissive: TECH.cyan, emissiveIntensity: q(0.4 * hot("tube"), 10) })}>
        <cylinderGeometry args={[0.14, 0.14, Math.max(0.01, ext(L.tube, 4)), 28, 1, true]} />
      </mesh>
      {/* the jacket's cut face */}
      <mesh position={[0.002, Y, 0]} rotation-y={Math.PI / 2} material={mat("glossy", "#111318", { emissive: "#7fb4ff", emissiveIntensity: q(0.3 * hot("jacket"), 10) })}><ringGeometry args={[0.47, 0.5, 48]} /></mesh>
      {/* the fibres */}
      {lay(5) > 0.05 && Array.from({ length: NF }, (_, i) => {
        const [a, c] = fibreAt(i);
        const e = [a[0] + (c[0] - a[0]) * lay(5), a[1] + (c[1] - a[1]) * lay(5), a[2] + (c[2] - a[2]) * lay(5)] as V3;
        const lit = Math.max(pairLit(i), hot("glow") * 0.8, hot("fibres"));
        return (
          <group key={i}>
            <Beam a={a} b={e} r={0.014} color={i === 7 && has("clear") && f >= at("clear") ? "#dff6ff" : (i % 2 ? "#7fe0ff" : "#38e1ff")} o={q(0.2 + 0.45 * lit, 10)} />
            <mesh position={e} material={glow("#e8fbff", q(0.3 + 0.5 * lit, 10))}><sphereGeometry args={[0.025, 10, 8]} /></mesh>
          </group>
        );
      })}
      {/* flashes in the picked pair: east in one fibre, west in its partner */}
      {has("east") && Array.from({ length: 10 }, (_, j) => {
        const [a, c] = fibreAt(6);
        const x = a[0] + (c[0] - a[0]) * (j / 10);
        return flashOn(1, at("east"))(j / 10) ? <mesh key={`e${j}`} position={[x, a[1] + (c[1] - a[1]) * (j / 10), a[2] + (c[2] - a[2]) * (j / 10)]} material={glow("#ffffff", 1)}><sphereGeometry args={[0.04, 8, 6]} /></mesh> : null;
      })}
      {has("west") && Array.from({ length: 10 }, (_, j) => {
        const [a, c] = fibreAt(7);
        const x = a[0] + (c[0] - a[0]) * (j / 10);
        return flashOn(-1, at("west"))(j / 10) ? <mesh key={`w${j}`} position={[x, a[1] + (c[1] - a[1]) * (j / 10), a[2] + (c[2] - a[2]) * (j / 10)]} material={glow(TECH.amber, 1)}><sphereGeometry args={[0.04, 8, 6]} /></mesh> : null;
      })}
      {/* a human hair beside the lifted fibre */}
      {has("hairin") && f >= at("hairin") && (
        <mesh position={[5.0 + 2 * (1 - k("hairin", 20)), Y + 0.6 * one + 0.02 + 0.06 * (1 - k("match", 14)), 0.9 * one + 0.09]} rotation-z={Math.PI / 2} material={mat("glossy", "#6a4428", { roughness: 0.45 })}>
          <cylinderGeometry args={[0.02, 0.02, 2.2, 10]} />
        </mesh>
      )}
      {/* light leaking out of the side of a fibre (tease2) */}
      {has("leak") && f >= at("leak") && [0, 1, 2].map((i) => <mesh key={i} position={[4.4 + i * 0.3, Y + 0.6 * one + 0.15 + 0.3 * k("leak", 20), 0.9 * one]} material={glow("#7fe0ff", q(0.6 * (1 - k("leak", 30)), 10))}><sphereGeometry args={[0.05, 8, 6]} /></mesh>)}
      <Ask b={b} at={[5.2, Y + 1.5, 0.9]} px={140} />
      {/* water beading off the jacket */}
      {has("drops") && f >= at("drops") && [0, 1, 2, 3].map((i) => {
        const u = Math.min(1, ((f - at("drops")) / 30 + i * 0.2) % 1);
        return <mesh key={i} position={[-1.5 - i * 0.6, Y + 0.5 - 0.6 * u, 0.3 * Math.sin(i) + 0.4 * u]} material={mat("glass", "#bfe6ff")}><sphereGeometry args={[0.05, 10, 8]} /></mesh>;
      })}
      {/* the coast behind the bench, an anchor and a net dragging across */}
      {has("coast") && <mesh position={[0, 1.2, -6]} material={glow("#3a6d8a", q(0.5 * k("coast", 20), 10))}><boxGeometry args={[30, 0.08, 0.1]} /></mesh>}
      {has("anchor") && f >= at("anchor") && <AnchorModel position={[-1.5, Y + 3.6 - 2.2 * k("anchor", 24), -1.2]} rotation-z={0.3 * Math.sin(f * 0.05)} scale={0.6} links={5} dark />}
      {has("net") && f >= at("net") && <Trawl position={[-3 + 2 * k("net", 40), 0.3, 0]} scale={0.5} />}
      {/* the cable ship's stern behind the bench, the cable paying out and sinking */}
      {has("ship") && f >= at("ship") && (
        <group position={[2, -1 + 1.6 * k("ship", 20), -6]}>
          <mesh position={[0, 2, 0]} material={mat("clay", "#28313f")}><boxGeometry args={[8, 3, 3]} /></mesh>
          <mesh position={[0, 3.6, 0.9]} rotation-x={Math.PI / 2} material={mat("brushed", "#d58a2a")}><torusGeometry args={[0.6, 0.1, 8, 28]} /></mesh>
        </group>
      )}
      {has("lower") && f >= at("lower") && <Beam a={[2, 3.3, -5]} b={[2, 3.3 - 4 * k("lower", 30) - 3 * k("sink", 30), -4.8]} r={0.08} color="#15171c" o={1} />}
      <Words b={b} pos={pos} px={46} />
    </Shot>
  );
};
export default Slice;
