// Escape: a horologist's workshop at night. The escapement is built big on a workbench, three parts in a row: the
// club-tooth escape wheel at the left, the pallet fork with its two rubies in the middle, the balance wheel and its
// hairspring at the right; a pendulum clock ticks on the wall behind. The parts move from the run clock (acts.tsx: run,
// slow, crawl, stop, lock, the parts by name): every half swing of the balance its roller flicks the fork across, one
// ruby lets a tooth go, the wheel jumps half a tooth and the other ruby catches the next. This place's own actions:
// spark (a flash where a tooth slides off a ruby and kicks the fork), weak (the swing gets smaller as the spring runs
// down, its timing unchanged), strong (back to a full swing), twist (a hand turns the balance out and lets it go),
// pendulum (the wall clock's pendulum swings into view), ask (a question mark), ticks (a ring opens at the ruby on every
// lock).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Focus, glow, mat, TECH, type V3 } from "../../three/index";
import { BevelGeometry } from "../../three/Bevel";
import { Grain, Hit, hitFrames, LAB, q, Shot, SignBoard, useBeat, Words, type Anchor } from "./kit";
import { Ask, Ping, watchState } from "./acts";
import { Balance, escapement, Fork, GILT, GOLD, Jewel, STEELC, Wheel } from "./watch";

const S = 3;
const EX = -3.4, EY = 3.0;           // the escape wheel's centre
const PX = EX + 0.97 * S;            // the fork's pivot
const BX = EX + 1.73 * S;            // the balance's centre

const Escape: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, has, at } = b;
  const s = watchState(b, { coil: 0.8, speed: 0.35 });
  const weak = has("weak") ? k("weak", 40) * (1 - k("strong", 30)) : 0;
  const amp = 1.25 - 0.65 * weak;
  const twist = has("twist") ? k("twist", 20) : 1;
  const { bal, fork, esc, ticks } = escapement(s.run, amp, 30, s.lockFork);
  const balA = has("twist") && f < at("twist") + 20 ? 1.3 * twist : bal;
  const hl = s.hl ?? {};
  const spark = has("spark");
  const ask = k("ask", 12), pend = k("pendulum", 24);
  // the tick ring at the ruby that just caught a tooth
  const per = 30, run = s.run;
  const sinceTick = ((run / per) * 2 + 0.25) % 1;
  const tickRing = (has("ticks") && f >= at("ticks")) || spark ? sinceTick : -1;
  const ruby: V3 = [PX - 0.62 * S, EY + (ticks % 2 ? 0.33 : -0.33) * S, 0.5];
  const anchors: Record<string, Anchor> = {
    all: { look: [EX + 2.6, EY, 0], dir: [0.12, 0.2, 1], d: 13 },
    escape: { look: [EX, EY, 0.3], dir: [-0.2, 0.15, 1], d: 6.5 },
    pallet: { look: [PX - 0.6, EY, 0.3], dir: [0.05, 0.2, 1], d: 5.5 },
    ruby: { look: [PX - 0.62 * S, EY + 0.6, 0.3], dir: [0.1, 0.1, 1], d: 3.6 },
    balance: { look: [BX, EY, 0.3], dir: [0.25, 0.2, 1], d: 10 },
    hairspring: { look: [BX, EY, 0.1], dir: [0.1, 0.05, 1], d: 4.2 },
    roller: { look: [PX + 0.6 * S, EY, 0.3], dir: [0.3, 0.3, 1], d: 4 },
    clock: { look: [6.5, 6.2, -4.5], dir: [-0.2, 0.05, 1], d: 7 },
    top: { look: [EX + 2.6, EY, 0], dir: [0.05, 1, 0.35], d: 13 },
  };
  const pos = (n: string): V3 => {
    const a = anchors[n]?.look ?? [0, 3, 0];
    return n === "balance" ? [a[0] + 1.2, a[1] + 3.2, a[2] + 0.5] : n === "escape" ? [a[0] - 1.6, a[1] + 1.9, a[2] + 0.5] : [a[0] + 0.3, a[1] + 1.4, a[2] + 0.6];
  };
  const signP: V3 = [-7.5, 7.4, -3.5];
  const pendA = Math.sin(f * 0.09) * 0.16 * (0.4 + 0.6 * pend);
  return (
    <Shot p={p} b={b} anchors={anchors} seed="escape" backdrop={LAB} bloom={1.2} fov={36}
      dust={{ c: [0, 3, 0], r0: 6, r1: 20, size: 0.05, color: "#bfefff" }}>
      <Focus at={anchors.pallet!.look} range={6} />
      <directionalLight position={[-5, 11, 9]} intensity={1.2} />
      <pointLight position={[2, 7, 6]} intensity={2.4} distance={24} color="#fff2dc" />
      <pointLight position={[-7, 4, 5]} intensity={1.0} distance={18} color="#8fe0ff" />
      {/* the workbench and the wall */}
      <mesh position={[0, -0.3, 0]}><BevelGeometry args={[26, 0.6, 9]} /><Grain k="wbench" c="#3b3229" /></mesh>
      <mesh position={[0, 6, -5]}><BevelGeometry args={[30, 13, 0.3]} /><Grain k="wwall" c="#1a2a30" /></mesh>
      {/* the model's back board, brass pillars and jewels at the pivots */}
      <mesh position={[EX + 2.6, EY, -0.55]}><BevelGeometry args={[11.5, 5.6, 0.2]} /><Grain k="board" c="#24313a" amp={40} /></mesh>
      {[EX - 2.5, EX + 7.7].map((x, i) => <mesh key={i} position={[x, EY / 2 - 0.2, -0.4]} material={mat("brushed", GILT)}><cylinderGeometry args={[0.18, 0.22, EY + 0.2, 16]} /></mesh>)}
      <Hit f={f} hit={hitFrames(b)} amp={0.005}>
        <group position={[EX, EY, 0]}>
          <Wheel n={15} r={0.44 * S} depth={0.25} angle={esc} k={hl.escape} kind="club" holes={3} color={STEELC} pinion={0.2} />
        </group>
        <group position={[PX, EY, 0.12]} scale={S}>
          <Fork angle={fork} k={hl.pallet} toward={Math.PI} />
        </group>
        <group position={[BX, EY, 0.25]} scale={S * 0.95}>
          <Balance angle={balA} k={hl.balance} kSpring={hl.hairspring} amp={amp} />
        </group>
        {[[EX, EY], [PX, EY], [BX, EY]].map(([x, y], i) => <Jewel key={i} at={[x!, y!, -0.38]} r={0.18} k={hl.jewels} />)}
      </Hit>
      {tickRing >= 0 && tickRing < 0.6 && <mesh position={ruby} material={glow(spark ? TECH.amber : "#ff6b8a", q(0.9 * (1 - tickRing / 0.6)))}><torusGeometry args={[0.3 + 0.6 * tickRing, 0.03, 6, 30]} /></mesh>}
      {spark && tickRing >= 0 && tickRing < 0.25 && <mesh position={ruby} material={glow("#fff1c0", q(1 - tickRing * 4))}><sphereGeometry args={[0.22, 12, 8]} /></mesh>}
      {has("twist") && <Ping f={f} start={at("twist") + 20} at={[BX, EY, 0.6]} r={1.6} color={TECH.cyan} dur={24} />}
      {/* the pendulum clock on the wall */}
      <group position={[6.5, 6.2, -4.6]}>
        <mesh material={mat("white", "#3a2416")}><BevelGeometry args={[2.4, 6.4, 0.6]} /></mesh>
        <mesh position={[0, 2.1, 0.32]} material={mat("white", "#efe8d6")}><circleGeometry args={[0.95, 36]} /></mesh>
        <mesh position={[0, 2.1, 0.34]} rotation-z={-f * 0.004} material={mat("white", "#111")}><boxGeometry args={[0.06, 0.8, 0.02]} /></mesh>
        <group position={[0, 1.1, 0.35]} rotation-z={pendA}>
          <mesh position={[0, -1.6, 0]} material={mat("brushed", GOLD)}><boxGeometry args={[0.06, 3.2, 0.04]} /></mesh>
          <mesh position={[0, -3.2, 0]} material={pend > 0.05 ? glow(TECH.amber, q(0.5 + 0.4 * pend)) : mat("brushed", GOLD)}><cylinderGeometry args={[0.42, 0.42, 0.1, 28]} /></mesh>
        </group>
      </group>
      <Ask k={ask} at={[BX + 1.2, EY + 3.6, 1]} />
      <mesh position={[0, -0.4, 0]} material={glow(TECH.white, q(0.02))}><sphereGeometry args={[0.01, 4, 4]} /></mesh>
      <SignBoard b={b} at={signP} w={5.2} h={1.0} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.46} />
    </Shot>
  );
};
export default Escape;
