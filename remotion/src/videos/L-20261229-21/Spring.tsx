// Spring: down inside the movement, at the barrel. The mainspring barrel stands huge on the movement's plate (the plate
// running away like a floor, the jewelled pivots of the train glinting behind), its lid lifted, the ratchet wheel and
// the click on top, the crown wheel and the crown at the left. Shared actions from acts.tsx (wind, release, unwind, run,
// the parts by name); this place's own: open (the barrel's lid lifts off), close (the lid comes back down), push (the
// coils press out on the drum wall, arrows on them), tape (a tape measure's coil beside the barrel, the same shape),
// strip (a straight steel strip bends into a coil), ask (a question mark), drive (the drum's teeth push the centre
// pinion, a pulse running from rim to pinion).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Focus, glow, mat, TECH, type V3 } from "../../three/index";
import { BevelGeometry } from "../../three/Bevel";
import { Beam, Grain, Hit, hitFrames, q, qs, Shot, SignBoard, STEEL, useBeat, Words, type Anchor } from "./kit";
import { Ask, Ping, watchState } from "./acts";
import { Barrel, Click, Crown, escapement, Jewel, P, STEELC, train, Wheel } from "./watch";

const S = 2.4; // the barrel group's scale

const Spring: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, has, at } = b;
  const s = watchState(b, { coil: 0.3 });
  const { esc } = escapement(s.run, 1.2, 30);
  const tr = train(esc);
  const arbor = -s.wind * 0.22 + (b.has("release") ? 7 * k("release", 40) : 0);
  const open = has("open") ? k("open", 26) * (1 - k("close", 26)) : has("close") ? 1 - k("close", 26) : 1;
  const push = k("push", 16), tape = k("tape", 22), ask = k("ask", 12), drive = has("drive") ? ((f - at("drive")) / 30) % 1 : -1;
  const strip = k("strip", 40);
  const bx = 0, by = 2.2;
  const anchors: Record<string, Anchor> = {
    barrel: { look: [bx, by + 0.3, 0.6], dir: [0.15, 0.55, 1], d: 10 },
    spring: { look: [bx, by, 0.4], dir: [0.05, 0.25, 1], d: 15 },
    ratchet: { look: [bx, by + 0.6, 1.4], dir: [-0.3, 0.8, 0.7], d: 9 },
    click: { look: [bx + 2.3, by + 2.2, 1.4], dir: [0.4, 0.5, 1], d: 4.5 },
    crown: { look: [-4.6, by + 0.6, 0.8], dir: [-0.2, 0.25, 1], d: 9 },
    rim: { look: [bx + 2.6, by - 1.2, 0.3], dir: [0.6, 0.2, 1], d: 5.5 },
    floor: { look: [2, 0.4, -1], dir: [0.4, 0.45, 1], d: 15 },
    tape: { look: [-4.8, 1.2, 2.6], dir: [-0.1, 0.3, 1], d: 6 },
  };
  const pos = (n: string): V3 => {
    const a = anchors[n]?.look ?? [0, 2, 0];
    return [a[0] + 0.6, a[1] + 1.1, a[2] + 0.6];
  };
  const signP: V3 = [5.4, 6.6, -3.5];
  const rimP: V3 = [bx + P.barrelR * S * 0.96, by - 0.2, 0.3];
  const pinP: V3 = [bx + P.barrelR * S + 0.5, by - 1.6, 0.3];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="spring" backdrop={STEEL} bloom={1.2} fov={38}
      dust={{ c: [0, 2, 0], r0: 6, r1: 18, size: 0.05, color: "#cfe3ff" }}>
      <Focus at={anchors.spring!.look} range={5} />
      <directionalLight position={[-5, 10, 9]} intensity={1.3} />
      <pointLight position={[4, 7, 6]} intensity={2.2} distance={24} color="#e8f0ff" />
      <pointLight position={[-6, 3, 4]} intensity={1.2} distance={18} color="#ffd9a0" />
      {/* the movement's plate as a floor, with its circular grain and far pivots */}
      <mesh position={[0, -0.3, -2]}><BevelGeometry args={[34, 0.6, 22]} /><Grain k="plate" c="#8a909c" amp={40} rough={0.45} metal={0.7} /></mesh>
      {Array.from({ length: 40 }, (_, i) => {
        const a = i * 2.39996, r = 1.5 * Math.sqrt(i + 3);
        return <mesh key={i} position={[Math.cos(a) * r, 0.02, Math.sin(a) * r - 3]} rotation-x={-Math.PI / 2} material={mat("brushed", "#9aa0ab")}><ringGeometry args={[0.5, 0.8, 24]} /></mesh>;
      })}
      {[[7, -6], [10, -2], [-8, -7], [-11, -3], [4, -10]].map(([x, z], i) => <Jewel key={i} at={[x!, 0.05, z!]} r={0.35} />)}
      {/* far wheels of the train, standing in the distance */}
      <Wheel n={60} r={2.6} angle={tr.centre} position={[8, 2.6, -8]} rotation-y={-0.4} depth={0.2} />
      <Wheel n={60} r={1.8} angle={tr.third} position={[12, 1.8, -5]} rotation-y={-0.7} depth={0.18} />
      <Hit f={f} hit={hitFrames(b)} amp={0.006}>
        {/* the barrel stands on edge facing us, scaled up */}
        <group position={[bx, by, 0]} scale={S}>
          <Barrel coil={s.coil} angle={tr.barrel} arbor={arbor} k={s.hl?.barrel} kSpring={Math.max(s.hl?.spring ?? 0, push * 0.6)} open={open} />
          <Wheel n={40} r={P.ratchetR} angle={arbor} k={s.hl?.ratchet} kind="ratchet" holes={5} color={STEELC} position={[0, 0, 0.32 + 0.6 * (1 - open)]} o={open > 0.5 ? 0.35 : 1} />
          <Click up={s.clickUp ?? 0} tick={(Math.abs(arbor) * 6.4) % 1} k={s.hl?.click} position={[P.click[0] - P.barrel[0], P.click[1] - P.barrel[1], 0.33 + 0.6 * (1 - open)]} />
          <Wheel n={24} r={P.crownWheelR} angle={s.wind * 0.6} k={s.hl?.crownWheel} kind="ratchet" holes={0} color={STEELC} position={[P.crownWheel[0] - P.barrel[0], P.crownWheel[1] - P.barrel[1], 0.55]} />
          <Crown angle={s.wind} k={s.hl?.crown} position={[P.crown[0] - P.barrel[0], P.crown[1] - P.barrel[1], 0.3]} />
          {/* the coils pressing out: arrows on the spring toward the wall */}
          {push > 0.02 && Array.from({ length: 6 }, (_, i) => {
            const a = (i / 6) * Math.PI * 2 + 0.3, r0 = 0.55, r1 = 0.55 + 0.35 * push;
            return <Beam key={i} a={[Math.cos(a) * r0, Math.sin(a) * r0, 0.25]} b={[Math.cos(a) * r1, Math.sin(a) * r1, 0.25]} r={0.03} color={TECH.amber} o={push} />;
          })}
        </group>
      </Hit>
      {/* the drum's teeth driving the centre pinion */}
      <group position={pinP}>
        <Wheel n={12} r={0.42} angle={tr.centre * 3} depth={0.4} holes={0} color={STEELC} k={s.hl?.centre} pinion={0.1} />
      </group>
      {drive >= 0 && <mesh position={[rimP[0] + (pinP[0] - rimP[0]) * drive, rimP[1] + (pinP[1] - rimP[1]) * drive, 0.9]} material={glow(TECH.amber, 0.95)}><sphereGeometry args={[0.16, 12, 8]} /></mesh>}
      {has("drive") && <Ping f={f} start={at("drive") + 10} at={[pinP[0], pinP[1], 0.8]} r={0.7} />}
      {/* a tape measure's coil and a straight steel strip, for comparison */}
      {tape > 0.02 && (
        <group position={[-4.8, 1.2, 2.6]} scale={qs(tape)} rotation-y={0.3}>
          <mesh material={mat("white", "#f2c230")}><BevelGeometry args={[2.2, 2.2, 0.9]} /></mesh>
          <mesh position={[0, 0, 0.47]} material={mat("blackPlastic")}><cylinderGeometry args={[0.5, 0.5, 0.04, 24]} /></mesh>
          <mesh position={[1.1 + 0.9 * tape, -0.95, 0]} material={mat("brushed", "#e8d48a")}><BevelGeometry args={[1.8 * tape, 0.06, 0.5]} /></mesh>
        </group>
      )}
      {strip > 0.02 && (
        <group position={[5.5, 1.4, 2.2]}>
          {Array.from({ length: 24 }, (_, i) => {
            const t = i / 23, th = t * strip * Math.PI * 4, r = 1.3 * (1 - 0.55 * t);
            const cx = Math.sin(th) * r, cy = r - Math.cos(th) * r;
            const x = cx * strip, y = t * 3.0 * (1 - strip) + cy * strip;
            return <mesh key={i} position={[x, y, 0]} rotation-z={-th * strip} material={mat("brushed", "#9aa3b3", { metalness: 1, roughness: 0.25 })}><boxGeometry args={[0.06, 0.2, 0.3]} /></mesh>;
          })}
        </group>
      )}
      <Ask k={ask} at={[3.8, by + 3.3, 1.2]} />
      <mesh position={[0, -0.4, 0]} material={glow(TECH.white, q(0.02))}><sphereGeometry args={[0.01, 4, 4]} /></mesh>
      <SignBoard b={b} at={signP} w={4.8} h={1.0} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.46} />
    </Shot>
  );
};
export default Spring;
