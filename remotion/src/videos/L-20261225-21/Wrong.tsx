// Wrong: a hardware store's key wall at night: a pegboard of hanging keys beside the clear cut-open lock on its stand,
// a red warning lamp. A red-handled key from another door (lock.tsx WRONG: one cut too shallow at chamber 1, one too
// deep at chamber 3) goes in; its stacks stop off the shear line, so the plug jams. A neighbour's key differs by one cut.
// Actions besides the lock's own (acts.tsx): pick, fly, door, front, slot, bob, cutlit, sa, saup, sared, saring, saclear,
// cutlitb, sc, scdown, scred, scring, follow, lamp, thud, stuckb, wallsweep, cutsmorph, swap, sz, ladder, ladderlit,
// shuffle, newkey, pair, overlay, match, odd, boltghost, sand, fade, ask.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Focus, glow, mat, TECH, type V3 } from "../../three/index";
import { BevelGeometry } from "../../three/Bevel";
import { Grain, Hit, hitFrames, q, qs, Shot, SignBoard, useBeat, Words, VIOLET, type Anchor } from "./kit";
import { Ask, bump, GhostBar, lockState, RedRing } from "./acts";
import { chamberX, Key, keyPinLen, PinLock, R, RIGHT, stack, TOWER, WRONG } from "./lock";

const NEIGH = [2, 4, 1, 4, 2]; // the neighbour's key: only chamber 3 differs (one step deeper)
const SHUF = [[2, 4, 1, 3, 2], [3, 1, 4, 2, 0], [1, 3, 0, 4, 2], [4, 2, 3, 1, 3]];
const WALL: V3 = [7.5, 2.2, -2.5];

const Wrong: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const id = p.beat.id;
  // which key is in the lock this beat
  let cuts: number[] = WRONG;
  if (id === "w_lines") cuts = has("slidein") && f >= at("slidein") ? NEIGH : NEIGH;
  if (id === "w_stuck" && has("saclear") && f >= at("saclear")) cuts = k("saclear", 10) > 0.5 ? NEIGH : WRONG;
  if (id === "tease4") cuts = RIGHT;
  // shuffling cuts (several lengths, every new mix)
  let bitting = RIGHT;
  if (has("shuffle") && f >= at("shuffle")) { const n = Math.min(3, Math.floor((f - at("shuffle")) / 18)); bitting = SHUF[n]!; cuts = bitting; }
  else if (has("cutsmorph") && f >= at("cutsmorph")) { const n = Math.min(3, Math.floor((f - at("cutsmorph")) / 14)); cuts = SHUF[n]!; }
  const L = lockState(b, { cuts, bitting, ins: id === "w_open" ? 0 : id === "w_lines" ? 0 : 1 });
  const ins = L.ins!;
  // the key's flight from its hook to the lock (w_open)
  const pick = has("pick") ? k("pick", 18) : 1;
  const fly = has("fly") ? k("fly", 24) : 1;
  const keyOff: [number, number] = [has("pick") ? 3.0 * (1 - fly) + 0.6 * (1 - pick) : 0, has("pick") ? -2.5 * (1 - fly) : 0];
  const keyX = has("pick") ? 6.5 * (1 - fly) : 0;
  const hl: Record<number, { c: string; o: number }> = {};
  const red = "#ff4a3d";
  const st = (i: number) => stack(i, ins, bitting, cuts);
  const saRed = Math.max(k("sared", 12), id === "w_stuck" ? 1 - k("saclear", 10) : 0);
  if (saRed > 0.02 && !st(1).ok) hl[1] = { c: red, o: saRed };
  if (k("scred", 12) > 0.02 && !st(3).ok) hl[3] = { c: red, o: k("scred", 12) };
  if (bump(b, "sa", 24) > 0.02) hl[1] = { c: TECH.amber, o: bump(b, "sa", 24) };
  if (bump(b, "sc", 24) > 0.02 && !hl[3]) hl[3] = { c: TECH.amber, o: bump(b, "sc", 24) };
  const lamp = Math.max(k("lamp", 12), id === "w_stuck" || id === "w_lines" ? 0 : 0);
  const sweep = has("wallsweep") ? Math.min(1, Math.max(0, (f - at("wallsweep")) / 40)) : -1;
  const ladder = k("ladder", 20), ladderLit = has("ladderlit") ? Math.min(1, Math.max(0, (f - at("ladderlit")) / 40)) : -1;
  const pair = k("pair", 16), overlay = k("overlay", 22), odd = k("odd", 12);
  const newKey = k("newkey", 18);
  const sand = k("sand", 30), fade = k("fade", 30);
  const anchors: Record<string, Anchor> = {
    lock: { look: [-1.8, 1.2, 0], dir: [0.3, 0.15, 1], d: 16 },
    pins: { look: [-2.9, 1.3, 0], dir: [0.12, 0.08, 1], d: 15 },
    sa: { look: [chamberX(1), R, 0], dir: [0.12, 0.05, 1], d: 8 },
    sc: { look: [chamberX(3), R, 0], dir: [0.12, 0.05, 1], d: 8 },
    wall: { look: [3.5, 2.2, -1], dir: [0.1, 0.1, 1], d: 18 },
    keys: { look: [WALL[0], WALL[1] - 1, WALL[2] + 0.6], dir: [0, 0.05, 1], d: 9 },
  };
  const pos = (n: string): V3 => anchors[n]?.look ?? [0, 1, 0];
  const signP: V3 = [-3, 5.4, -2.4];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="wrong" backdrop={VIOLET} bloom={1.2} fov={36}
      dust={{ c: [0, 2, 0], r0: 7, r1: 22, size: 0.07, color: "#e0c8ff" }}>
      <Focus at={anchors.pins!.look} range={5} />
      <directionalLight position={[-5, 10, 9]} intensity={1.0} />
      <pointLight position={[2, 6, 6]} intensity={1.2} distance={22} color="#efe6ff" />
      <pointLight position={[-7, 4, 2]} intensity={q(lamp) * 14 + 0.01} distance={14} color="#ff3a2a" />
      {sand > 0.02 && <pointLight position={[0, 8, 6]} intensity={q(sand) * 10} distance={30} color="#ffc070" />}
      <mesh position={[0, -1.9, 0]}><BevelGeometry args={[30, 0.4, 9]} /><Grain k="shopcounter" c="#3a3040" /></mesh>
      {/* the pegboard wall with rows of hanging keys */}
      <mesh position={[3, 2.5, -3.2]}><BevelGeometry args={[24, 12, 0.2]} /><Grain k="keywall" c={fade > 0.02 ? "#3b3346" : "#4a4058"} /></mesh>
      {Array.from({ length: 28 }, (_, i) => {
        const x = WALL[0] - 5 + (i % 7) * 1.7, y = WALL[1] + 3 - Math.floor(i / 7) * 2.2;
        const lit = sweep >= 0 ? Math.max(0, 1 - Math.abs(sweep * 7 - (i % 7)) ) : 0;
        const isPicked = i === 9 && has("pick");
        if (isPicked && f >= at("pick")) return null;
        return (
          <group key={i} position={[x, y, -3.0]}>
            <mesh position={[0, 0.25, 0.1]} rotation-x={Math.PI / 2} material={mat("white", "#9aa1ad")}><cylinderGeometry args={[0.05, 0.05, 0.4, 8]} /></mesh>
            <group rotation-z={-Math.PI / 2 + 0.04 * Math.sin(f * 0.05 + i)} scale={0.32} position={[0, -0.2, 0.3]}>
              <Key cuts={SHUF[i % 4]!} tint={i % 3 === 0 ? "#c9a24a" : i % 3 === 1 ? "#c3c8d0" : "#b8bec8"} glowK={0.5 * lit} />
            </group>
          </group>
        );
      })}
      {newKey > 0.02 && <group position={[WALL[0] + 4, WALL[1] + 3 - 2 * newKey, -2.6]} rotation-z={-Math.PI / 2} scale={0.32}><Key cuts={[0, 3, 2, 4, 1]} tint="#7ad1ff" glowK={0.4} /></group>}
      {/* the two nearly matching keys (w_lines) */}
      {pair > 0.02 && id === "w_lines" && (
        <group position={[WALL[0], WALL[1] - 1, WALL[2] + 1.2]} scale={0.6 * qs(pair)}>
          <group position={[0, 1.2 * (1 - overlay), 0]}><Key cuts={RIGHT} tint="#c3c8d0" /></group>
          <group position={[0, -1.2 * (1 - overlay), 0.2]}><Key cuts={NEIGH} tint="#e0584a" /></group>
          {odd > 0.02 && <RedRing k={odd} at={[chamberX(3), 0.2, 0.5]} r={0.6} />}
        </group>
      )}
      <Hit f={f} hit={hitFrames(b)} amp={0.007}>
        <group>
          <PinLock {...L} f={f} hl={hl} keyOff={keyOff} keyTint={cuts === RIGHT ? undefined : "#e0584a"} keyGlow={bump(b, "cutlit", 30) + bump(b, "cutlitb", 30)} position={[0, 0, 0]} />
          {/* red rings round the crossings */}
          <RedRing k={k("saring", 12) * (id === "w_stuck" ? 1 - k("saclear", 10) : 1)} at={[chamberX(1), R, 0.3]} r={0.34} />
          <RedRing k={Math.max(k("scring", 12), k("scred", 12) * 0.5)} at={[chamberX(3), R, 0.3]} r={0.34} />
          {/* the slot's outline, the key's door tag */}
          {k("slot", 14) > 0.02 && <mesh position={[0.25, -0.04, 0]} rotation-y={Math.PI / 2} material={glow(TECH.cyan, q(0.8 * k("slot", 14)))}><ringGeometry args={[0.5, 0.56, 4, 1, Math.PI / 4]} /></mesh>}
          {has("door") && <group position={[8.2 - 0.4 * keyX - 6.4 * (1 - Math.min(1, ins)), -1.1 + 0.15 * Math.sin((f - at("door")) * 0.2) * bump(b, "door", 40), 0.2]}><mesh material={mat("glossy", "#e0584a")}><BevelGeometry args={[0.9, 0.6, 0.06]} /></mesh></group>}
          {/* the ladder of tumbler lengths */}
          {ladder > 0.02 && Array.from({ length: 5 }, (_, d) => (
            <mesh key={d} position={[1.6 + d * 0.45, TOWER + 0.4 + keyPinLen(d) / 2, 0.6]} scale={[1, qs(ladder), 1]} material={glow(TECH.amber, q(ladderLit >= 0 ? 0.25 + 0.6 * Math.max(0, Math.min(1, ladderLit * 5 - d)) : 0.4))}>
              <cylinderGeometry args={[0.15, 0.15, keyPinLen(d), 16]} />
            </mesh>
          ))}
          <GhostBar k={k("boltghost", 20)} />
        </group>
      </Hit>
      {/* the red warning lamp on the wall */}
      <group position={[-7, 4.2, -2.9]}>
        <mesh material={mat("glossy", "#2a1010")}><BevelGeometry args={[0.9, 0.9, 0.3]} /></mesh>
        <mesh position={[0, 0, 0.2]} material={glow("#ff3a2a", q(0.15 + 0.85 * lamp))}><sphereGeometry args={[0.32, 16, 12]} /></mesh>
      </group>
      <Ask k={k("ask", 12)} at={[-2.6, TOWER + 1.0, 0.6]} />
      <SignBoard b={b} at={signP} w={4.2} h={0.95} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.44} />
    </Shot>
  );
};
export default Wrong;
