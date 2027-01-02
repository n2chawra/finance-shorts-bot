// Push: "Follow that engine's steam from {fact6} coal furnaces, and it won't be finished when the engine is."
// The boiler fronts seen from between the engines: "Follow": the furnace doors flare; "steam": gold steam leaves along
// the main pipe; "from"/"furnaces": the count writes on over the boiler. "and" (flash, cut): the engine's first cylinder
// cut open as the steam fills it; "finished" (one pull-back): the piston, rod and crank below it drive round; "engine":
// the steam leaves along the receiver toward the next cylinder.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, TECH } from "../../three/index";
import { A, BOILERS_X, crankAt, Flash, IllTag, k01, poseAt, Room } from "./props";

type Params = { fig?: { furnaces?: string } };

const Push: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const follow = m.at("follow", 4);
  const steam = m.at("team", 30);
  const from = m.at("from", 52);
  const furnace = m.at("furnace", 50);
  const cutW = m.at("and", 110);
  const finished = m.at("finished", 130);
  const engine = m.at("engine", 120);
  const hpFill = k01(f, cutW + 2, 16);
  const onward = k01(f, engine - 4, 20);
  return (
    <Freeze frame={f}>
      <Room f={f} hit={[follow, steam, from, finished]} crank={crankAt(f, 0.07)} fire={0.45 + 0.35 * k01(f, follow, 10) + 0.2 * k01(f, from, 8)} main={f < steam ? 0 : 0.35 + 0.65 * k01(f, steam, 24)} mainTo={f < engine ? "hp" : "ip"}
        starboard={{ see: f < cutW ? 0 : 1, steam: [0, hpFill, 0.6 * onward, 0], lit: [0, 0.5 * k01(f, finished, 8) * (1 - onward), 0, 0], hit: [finished, engine] }}
        overlay={<><IllTag /><Flash f={f} at={cutW} /></>}>
        <Camera3D keys={[
          { f: 0, ...poseAt(A.boilersWide, 1.05), fov: 40 },
          { f: cutW - 1, ...poseAt(A.boilersWide, 0.85), fov: 40 },
          { f: cutW, ...poseAt(A.hp, 1), fov: 40, cut: true },
          { f: Math.max(cutW + 4, finished - 2), ...poseAt(A.hp, 0.95), fov: 40 },
          { f: Math.min(m.end - 2, finished + 30), ...poseAt(A.hpWhole, 1), fov: 40, ease: Easing.inOut(Easing.sin) },
        ]} seed="v0221-push" />
        <Focus at={f < cutW ? A.boilersWide.look : f < finished ? A.hp.look : A.hpWhole.look} range={16} />
        {fig.furnaces && f < cutW && <FigLabel3D fig={fig.furnaces} caption="COAL FURNACES" at={[BOILERS_X - 2.6, 5.9, 0]} start={Math.min(furnace, from)} count={16} px={96} color={TECH.amber} />}
      </Room>
    </Freeze>
  );
};
export default Push;
