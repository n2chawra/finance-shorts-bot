// Link: the seam between Blackwell's two dies, seen close: two lit silicon plateaus either side of a narrow gap, the
// package glowing faintly under them. Fine lanes of wiring light across the gap and pulses stream over them; an NVLink
// cable leads off the far die with slower pulses; a pulse on the seam races one on the cable; a data packet crosses
// into the memory stack beside the far die; a green outline closes round both dies as one GPU.
// Actions: dies, gap, lanes, glow, bridge, under, flow, fig, rush, pulse, cable, slow, figb, race, ratio, share, fade,
// packet, cross, mem, tint, one, code, dive, grid, city, glint.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Die, glow, InstancedField, mat, TECH, type V3 } from "../../three/index";
import { GREEN, HBMStack } from "./chip";
import { Beam, BoardFloor, q, Hit, Shot, useBeat, VIOLET, Words, type Anchor } from "./kit";

const DW = 3.0, DD = 4.0, GAP = 0.22, H = 0.6; // die size, gap, the dies' top height
const LX = -(DW / 2 + GAP / 2), RX = DW / 2 + GAP / 2;
const LANES = 22;
const CABLE: V3[] = [[RX + DW / 2, H - 0.05, -0.6], [RX + DW / 2 + 1.6, H - 0.05, -0.6], [RX + DW / 2 + 3.4, H - 0.05, 0.6], [RX + DW / 2 + 6.5, H - 0.05, 1.2]];
const along = (u: number): V3 => {
  const n = CABLE.length - 1, s = Math.max(0, Math.min(0.9999, u)) * n, i = Math.floor(s), t = s - i;
  const a = CABLE[i]!, c = CABLE[i + 1]!;
  return [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t];
};

const Link: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const hot = (n: string, d = 14) => (has(n) ? k(n, d) : 0);
  const lanes = Math.max(hot("lanes"), p.beat.id === "l_gap" ? 0 : 0.7);
  const flow = Math.max(hot("flow"), hot("rush") * 1.0, hot("share"));
  const glowK = Math.max(hot("glow"), hot("rush") * 0.6);
  const cable = Math.max(hot("cable"), p.beat.id === "l_ratio" ? 1 : 0);
  const slow = Math.max(hot("slow"), p.beat.id === "l_ratio" ? 1 : 0);
  const one = hot("one", 18), tint = hot("tint"), fade = hot("fade", 30);
  const gapLit = hot("gap") * (1 - fade);
  const city = Math.max(hot("grid"), hot("city"));
  const lit = 0.45 + 0.4 * hot("dies") + 0.25 * glowK;
  const anchors: Record<string, Anchor> = {
    both: { look: [0.6, H, 0], dir: [0.15, 0.9, 1], d: 8.4 },
    seam: { look: [0, H, 0], dir: [0.35, 0.7, 1], d: 6.2 },
    left: { look: [LX, H, 0], dir: [0.1, 1.1, 0.7], d: 6.4 },
    cable: { look: [RX + 2.2, H, 0.2], dir: [0.2, 0.85, 1], d: 8.4 },
    mem: { look: [RX + 0.8, H, -1.4], dir: [0.15, 0.9, 1], d: 8.4 },
  };
  const pos = (on: string): V3 => ({
    seam: [0.2, H + 0.5, 1.6], both: [0.4, H + 1.4, 1.2], cable: [RX + DW / 2 + 2.6, H + 0.4, 0.4], mem: [RX + DW / 2 - 0.2, H + 1.6, -2.4],
  } as Record<string, V3>)[on] ?? [0, 2, 0];
  // pulses across the seam: left→right (and both ways when sharing)
  const seamPulses = flow > 0.02 ? Array.from({ length: LANES }, (_, i) => {
    const sp = 0.06 + 0.02 * (i % 3);
    const dir = has("share") && i % 2 ? -1 : 1;
    const u = (((f * sp + i * 0.37) % 1) + 1) % 1;
    const x = dir * (-1.4 + 2.8 * u);
    return <mesh key={i} position={[x, H + 0.03, -DD / 2 + 0.2 + (i * (DD - 0.4)) / (LANES - 1)]} material={glow(i % 4 ? TECH.cyan : TECH.white, q(flow * (1 - Math.abs(x) / 1.6), 10))}><sphereGeometry args={[0.05, 8, 6]} /></mesh>;
  }) : null;
  // the slow NVLink pulses on the cable
  const cablePulses = slow > 0.02 ? Array.from({ length: 4 }, (_, i) => {
    const u = ((f * 0.006 + i / 4) % 1);
    return <mesh key={i} position={along(u)} material={glow("#ffb340", q(slow, 10))}><sphereGeometry args={[0.09, 10, 8]} /></mesh>;
  }) : null;
  // the race: one pulse bounces across the seam many times while the cable's crawls
  const race = has("race") && f >= at("race") ? (f - at("race")) : -1;
  const packet = has("packet") ? Math.max(0, Math.min(1, (f - at("cross")) / 24)) : 0;
  const packetPos: V3 = has("packet") ? (f < at("cross") ? [LX + 0.4, H + 0.1, -0.8] : packet < 1 ? [LX + 0.4 + (RX + 0.9 - LX - 0.4) * packet, H + 0.1 + 0.6 * Math.sin(packet * Math.PI) * 0.3, -0.8 - 1.4 * packet] : [RX + 0.9, H + 0.1 - 0.4 * hot("mem", 10), -2.4]) : [0, 0, 0];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="link" backdrop={VIOLET} floor="reflect" bloom={1.2} light={0.95}
      dust={{ c: [0, 1.5, 0], r0: 3, r1: 10, size: 0.05, color: "#c9b8ff" }} fog={{ color: "#05030c", near: 12, far: 36 }}>
      <BoardFloor seed="link" tint="#1c1430" y={-0.01} rep={6} />
      {/* the package underneath: a dark slab with amber wiring */}
      <mesh position={[0.8, 0.12, 0]} material={mat("ceramic", "#3b3528", { emissive: "#ffb340", emissiveIntensity: q(0.08 + 0.4 * hot("under") + 0.3 * hot("bridge"), 10) })} receiveShadow><boxGeometry args={[12, 0.24, 8]} /></mesh>
      {/* the two dies */}
      <Hit f={f} hit={b.hit0} amp={0.02}>
      <Die size={1} seed="bw--1" cores={[3, 4]} lit={q(lit * (tint > 0.1 ? 1 : 1))} thick={0.36} scale={[DW, 1, DD]} position={[LX, H - 0.18, 0]} />
      <Die size={1} seed="bw-1" cores={[3, 4]} lit={q(lit)} thick={0.36} scale={[DW, 1, DD]} position={[RX, H - 0.18, 0]} />
      </Hit>
      {tint > 0.02 && [LX, RX].map((x) => <mesh key={x} position={[x, H + 0.012, 0]} rotation-x={-Math.PI / 2} material={glow(GREEN, q(0.18 * tint, 10))}><planeGeometry args={[DW, DD]} /></mesh>)}
      {/* the gap's edges */}
      {[-1, 1].map((s) => <mesh key={s} position={[s * GAP / 2, H - 0.05, 0]} material={glow(TECH.white, q(0.1 + 0.6 * gapLit, 10))}><boxGeometry args={[0.02, 0.08, DD]} /></mesh>)}
      {/* the lanes of fine wiring across the gap */}
      {lanes > 0.02 && Array.from({ length: LANES }, (_, i) => (
        <mesh key={i} position={[0, H - 0.08, -DD / 2 + 0.2 + (i * (DD - 0.4)) / (LANES - 1)]} material={glow(glowK > 0.3 ? TECH.white : TECH.cyan, q(lanes * (0.35 + 0.5 * glowK) * (1 - 0.7 * fade), 10))}>
          <boxGeometry args={[GAP + 0.5, 0.015, 0.035]} />
        </mesh>
      ))}
      {seamPulses}
      {/* the memory stack beside the far die */}
      <HBMStack lit={q(Math.max(0.15, hot("mem")), 10)} position={[RX + 0.9, 0.24, -2.6]} scale={2.2} />
      {has("packet") && <mesh position={packetPos} material={glow(TECH.white, 1)}><boxGeometry args={[0.24, 0.1, 0.24]} /></mesh>}
      {/* the NVLink cable leading off the far die */}
      {cable > 0.02 && CABLE.slice(0, -1).map((a, i) => <Beam key={i} a={a} b={CABLE[i + 1]!} r={0.09} color="#ffb340" o={q(0.25 + 0.35 * cable, 10)} />)}
      {cable > 0.02 && <mesh position={CABLE[0]!} material={mat("brushed", "#9aa3ad")}><boxGeometry args={[0.3, 0.22, 0.4]} /></mesh>}
      {cablePulses}
      {race >= 0 && (() => {
        const u = (race * 0.07) % 2, x = u < 1 ? -1.3 + 2.6 * u : 1.3 - 2.6 * (u - 1);
        return (
          <group>
            <mesh position={[x, H + 0.1, 0.4]} material={glow(TECH.white, 1)}><sphereGeometry args={[0.11, 12, 8]} /></mesh>
            <mesh position={along(Math.min(1, race * 0.006))} material={glow("#ffd27a", 1)}><sphereGeometry args={[0.12, 12, 8]} /></mesh>
          </group>
        );
      })()}
      {/* one GPU: the green outline round both dies; code lines run across both as one */}
      {one > 0.02 && (
        <group position={[0, H + 0.04, 0]}>
          {[-1, 1].map((s) => <mesh key={`z${s}`} position={[0, 0, s * (DD / 2 + 0.15)]} material={glow(GREEN, q(one, 10))}><boxGeometry args={[(DW * 2 + GAP + 0.3) * one, 0.03, 0.05]} /></mesh>)}
          {[-1, 1].map((s) => <mesh key={`x${s}`} position={[s * (DW + GAP / 2 + 0.15), 0, 0]} material={glow(GREEN, q(one, 10))}><boxGeometry args={[0.05, 0.03, (DD + 0.3) * one]} /></mesh>)}
        </group>
      )}
      {has("code") && Array.from({ length: 6 }, (_, i) => {
        const u = Math.max(0, Math.min(1, (f - at("code") - i * 3) / 20));
        return <mesh key={i} position={[-DW + (DW * 2) * u / 2, H + 0.03, -1.5 + i * 0.6]} rotation-x={-Math.PI / 2} material={glow(i % 2 ? "#8fb8ff" : GREEN, q(0.8 * u, 10))}><planeGeometry args={[DW * 2 * u + 0.01, 0.08]} /></mesh>;
      })}
      {/* the die's surface turning into rows of tiny structures (going down) */}
      {city > 0.02 && <InstancedField cols={16} rows={22} spacing={0.17} shape="transistor" start={has("grid") ? at("grid") : 0} reveal={24} wave={10} position={[LX, H + 0.02, 0]} scale={0.6} seed="lcity" />}
      <Words b={b} pos={pos} signAt={() => [0.6, 2.8, -2.6]} px={44} off={[0.5, 0.5, 0]} signH={0.5} />
    </Shot>
  );
};
export default Link;
