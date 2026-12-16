// "A giant airport counts once, just like a grass strip." A big city airport on the left (a long glass terminal, a
// control tower, jets at the gates, a runway behind) and, past the fence on the right, a farm with a grass strip and
// a red barn. Jets roll in to the gates ("jets"), one pushes back ("push"), passengers stream into the terminal
// ("crowd"), a jet takes off from the runway ("takeoff"); the camera slides right along the fence ("pan"), the farm's
// barn and strip pop up ("farm"), a small plane comes in low ("approach") and lands on the grass ("land"); a chalk tally
// board under each place gets one tick: the airport's ("tick"), the strip's ("tickB"), or both as the plane lands.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Alive, Sign } from "../../flat/life";
import { Jet, Plane, Tick, Windsock, Bush, Dust, landing, acts } from "./props";

const Board: React.FC<{ x: number; y: number; k: number; tick: number; t: number }> = ({ x, y, k, tick, t }) => (
  <Alive x={x} y={y + 120} k={k} hit={tick} ring="#ffffff" ringR={70}>
    <line x1={x - 70} y1={y + 40} x2={x - 70} y2={y + 130} stroke={INK} strokeWidth={8} />
    <line x1={x + 70} y1={y + 40} x2={x + 70} y2={y + 130} stroke={INK} strokeWidth={8} />
    <rect x={x - 110} y={y - 100} width={220} height={150} rx={10} fill="#2f4a3a" stroke="#8a5a2a" strokeWidth={12} />
    <Tick x={x} y={y - 25} k={(t - tick) / 10} s={0.8} />
  </Alive>
);

const Terminal: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const when = acts(p, m.at);
  const jt = when("jets", 0), ps = when("push", 100000), cr = when("crowd", 100000), to = when("takeoff", 100000);
  const pn = when("pan", 100000), fm = when("farm", pn), ap = when("approach", fm + 10), ld = when("land", 100000);
  const tk = Math.min(when("tick", 100000), ld + 6), tkB = Math.min(when("tickB", 100000), ld + 14);
  const pan = m.lerp([pn, pn + 30], [0, 1]);
  const fly = landing(m.t, ap, Math.min(ld, ap + 60), Math.min(ld, ap + 60) + 50, [2200, 380], [2380, 800], 2900);
  const jetIn = (i: number) => m.lerp([jt + i * 6, jt + i * 6 + 24], [400, 0]);
  const push = m.lerp([ps, ps + 40], [0, 160]);
  const lift = m.lerp([to, to + 50], [0, 1]);
  return (
    <Stage p={p} bg="#a9dcf2">
      <View zoom={1.0 + m.lerp([pn, pn + 30], [0, 0.08]) + m.wave(120, 0.008)} cx={900 + 1450 * pan + m.wave(90, 10)} cy={560}>
        <rect x={-400} y={-200} width={4600} height={760} fill="#bfe6f7" />
        {/* the city behind */}
        {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-300 + i * 110} y={420 - ((i * 53) % 170)} width={90} height={200 + ((i * 53) % 170)} fill="#9db3c8" stroke="#7d93a8" strokeWidth={3} />)}
        <rect x={-400} y={600} width={4600} height={600} fill="#8fbf5a" />
        {/* the runway behind the terminal, a jet taking off from it */}
        <rect x={-400} y={610} width={2050} height={40} fill="#5d6168" stroke={INK} strokeWidth={4} />
        {to < 100000 ? <Jet x={200 + 1200 * lift} y={600 - 260 * lift * lift} s={0.42} pitch={12 * Math.min(1, lift * 3)} /> : null}
        {/* the control tower and the long terminal */}
        <rect x={1380} y={240} width={60} height={420} fill="#d8dde3" stroke={INK} strokeWidth={5} />
        <path d="M 1340 240 L 1480 240 L 1460 170 L 1360 170 Z" fill="#6fb6d8" stroke={INK} strokeWidth={5} />
        <rect x={-100} y={560} width={1500} height={190} fill="#d8dde3" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-80 + i * 104} y={580} width={88} height={70} fill={(Math.floor(m.t / 20) + i) % 7 === 0 ? "#ffe9a0" : "#7fc3df"} stroke={INK} strokeWidth={3} />)}
        <Sign x={650} y={545} text="TERMINAL" h={70} pole={10} size={36} k={1} hit={jt} />
        {/* jets at the gates */}
        {[0, 1, 2].map((i) => <Jet key={i} x={150 + i * 430 + jetIn(i) - (i === 1 ? push : 0)} y={840} s={0.62} tail={["#2a6fdb", "#d8323c", "#2f9a48"][i]} />)}
        {/* passengers streaming in */}
        {cr < 100000 ? Array.from({ length: 12 }, (_, i) => {
          const k = ((m.t - cr - i * 3) / 40) % 1;
          if (m.t - cr - i * 3 < 0) return null;
          return <Char key={i} x={1500 - 300 * k} y={760} s={26} top={["#d8323c", "#2a6fdb", "#f2b544", "#2f9a48"][i % 4]} armL={[20 + 20 * Math.sin(m.t / 4 + i), 10]} />;
        }) : null}
        <Board x={700} y={330} k={m.pop(Math.min(tk, pn) - 30)} tick={tk} t={m.t} />
        {/* the fence and, past it, the farm with its grass strip */}
        {Array.from({ length: 30 }, (_, i) => <line key={i} x1={1700 + i * 12} y1={560} x2={1700 + i * 12} y2={760} stroke="#888" strokeWidth={3} />)}
        <Alive x={2700} y={600} k={m.pop(fm)} hit={tkB} shadow={260}>
          <rect x={2580} y={430} width={240} height={170} fill="#c9463d" stroke={INK} strokeWidth={6} />
          <path d="M 2560 435 L 2700 330 L 2840 435 Z" fill="#8a2f2a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <rect x={2665} y={500} width={70} height={100} fill="#f4f1ea" stroke={INK} strokeWidth={4} />
        </Alive>
        <path d="M 2100 800 L 3300 800 L 3330 850 L 2070 850 Z" fill="#7fbf55" stroke={INK} strokeWidth={5} opacity={m.lerp([fm, fm + 10], [0, 1])} />
        <Windsock x={3150} y={790} t={m.t} gust={0.4} s={0.8} />
        {[0, 1, 2].map((i) => <Bush key={i} x={2000 + i * 500} y={620} h={150} t={m.t} seed={i} />)}
        <Board x={2500} y={330} k={m.pop(Math.min(tkB, fm + 6) - 4)} tick={tkB} t={m.t} />
        <Dust x={fly.x - 90} y={850} t={m.t} at={Math.min(ld, ap + 60)} col="#a7c97a" />
        {fly.seen ? <Plane x={fly.x} y={fly.y} s={0.9} pitch={fly.pitch} prop={m.t * 1.2} bump={fly.bump} /> : null}
      </View>
    </Stage>
  );
};
export default Terminal;
