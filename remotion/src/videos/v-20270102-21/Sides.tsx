// Sides: "That one spun fastest, while a giant steam engine turned each of the two beside it at {fact3} turns a minute."
// Holds the hook's last shot (the see-through stern, the gold middle shaft, the wing propeller turning slowly below)
// while the middle propeller blurs on "fastest". "giant" (flash, cut): the starboard engine cut open, pistons pumping;
// "steam": its valve chests puff; "beside": its crankshaft and wing shaft light gold; "count" (one glide, the cylinders
// still in frame): the brass counter's needle swings up and the figure counts beside it, landing on "minute".
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, RevDial3D, TECH, type CamKey } from "../../three/index";
import { A, AskChip, crankAt, Flash, IllTag, k01, poseAt, props, Room, Sea } from "./props";

type Params = { fig?: { rpm?: string } };

const Sides: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const one = m.at("one", 4);
  const fastest = m.at("fastest", 10);
  const giant = m.at("giant", 36);
  const steam = m.at("team", 44);
  const turnedW = m.at("turned", 90);
  const beside = m.at("beside", 70);
  const count = m.at("count", 96);
  const turns = m.at("turns", 104);
  const minute = m.at("minute", 110);
  const pr = props(f, 1);
  if (f < giant) {
    const near = poseAt(A.shaftRun, 1);
    const keys: CamKey[] = [
      { f: 0, ...near, fov: 40 },
      // holds on the gold shaft while the propeller blurs; the wing propeller turns slowly beside it
      { f: Math.max(2, giant - 1), pos: [near.pos[0] + 1.0, near.pos[1] + 0.3, near.pos[2] - 0.6], look: near.look, fov: 40, ease: Easing.inOut(Easing.sin) },
    ];
    return (
      <Freeze frame={f}>
        <Sea f={f} hit={[one, fastest]} stern={{ wing: pr.wing, mid: pr.mid, midBlur: 0.5 + 0.4 * k01(f, fastest, 10), midLit: 0.6 + 0.3 * k01(f, one, 6), wingLit: 0.15, midShaft: 1, ghost: 0.7, hit: fastest }} overlay={<><IllTag /><AskChip f={f} /></>}>
          <Camera3D keys={keys} seed="v0221-sides-a" />
          <Focus at={A.shaftRun.look} range={24} />
        </Sea>
      </Freeze>
    );
  }
  const dial = A.gauge.look;
  const eng = poseAt(A.engine, 1.05), gw = poseAt(A.gaugeWide, 1);
  const keys: CamKey[] = [
    { f: giant, ...eng, fov: 40 },
    { f: Math.max(giant + 4, count - 2), pos: [eng.pos[0] - 0.6, eng.pos[1] + 0.2, eng.pos[2] - 0.6], look: eng.look, fov: 40 },
    { f: Math.min(m.end - 4, count + 30), ...gw, fov: 40, ease: Easing.inOut(Easing.sin) },
  ];
  return (
    <Freeze frame={f}>
      <Room f={f} hit={[giant, steam, turnedW, beside, count, turns, minute]} crank={crankAt(f) + 0.8 * k01(f, turnedW, 16) + 0.6 * k01(f, turns, 14)} fire={0.4}
        starboard={{ see: 1, steam: [0.35, 0.8, 0.6, 0.35], puff: k01(f, steam, 8), shaftLit: k01(f, beside, 10), hit: [giant, beside] }}
        overlay={<><IllTag /><AskChip f={f} k={1 - k01(f, m.end - 8, 8)} /><Flash f={f} at={giant} /></>}>
        <Camera3D keys={keys} seed="v0221-sides-b" />
        <Focus at={f < count ? A.engine.look : A.gaugeWide.look} range={18} />
        <RevDial3D position={dial} k={0.55 * k01(f, count, Math.max(12, minute - count + 4))} lit={k01(f, count, 8)} r={1.1} />
        {fig.rpm && <FigLabel3D fig={fig.rpm} caption="TURNS A MINUTE" at={[dial[0] - 3.4, dial[1] + 0.2, dial[2]]} start={count} count={Math.max(12, minute - count)} px={110} color={TECH.amber} />}
      </Room>
    </Freeze>
  );
};
export default Sides;
