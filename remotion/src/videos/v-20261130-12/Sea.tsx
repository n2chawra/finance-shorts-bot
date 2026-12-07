// "But the sea fought back. Waves chewed its soft ash cliffs, storm after storm, winter after winter." Grey storm clouds
// roll over the island; big waves rise and smash its south-west coast; chunks of cliff fall into the sea; another storm
// sweeps in with snow.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ball, Block, Stage, View, motion } from "../../flat/kit";
import { Isle, Map, On, SURTSEY, Waves, rngStorm } from "./storm";
import { Scenery } from "./props";

const Sea: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const se = m.at("sea", 4), fo = m.at("fought", 12), wa = m.at("waves", 24), cl = m.at("cliffs", 40), st = m.at("storm", 54), wi = m.at("winter", 76);
  const clouds = 0.6 + m.lerp([se, se + 14], [0, 0.4]);
  const snow = m.lerp([wi, wi + 10], [0, 1]);
  return (
    <Stage p={p} bg="#4f7f8e" vignette={0.45}>
      <View zoom={1.04 + m.lerp([cl - 4, cl + 12], [0, 0.12]) + m.wave(30, 0.006 + 0.01 * m.pulse(wa + 6, 10))}>
        <Map f={{ center: [-20.585, 63.305], scale: 95000 }}>
          <Scenery t={m.t} label={0} />
          <On at={SURTSEY} draw={(x, y) => (
            <g>
              <Isle x={x + 160} y={y} r={380 - 30 * m.lerp([cl, m.end], [0, 1])} t={m.t} />
              <Waves x={x - 300} y={y + 120} t={m.t * 1.6} n={9} gap={110} big={1 + m.lerp([fo, fo + 12], [0, 1.2])} />
              {m.t >= cl ? [0, 1, 2].map((i) => {
                const k = m.lerp([cl + i * 4, cl + i * 4 + 20], [0, 1]);
                return <Block key={i} x={x - 230 + i * 50} y={y - 40 + i * 70 + 160 * k} w={46} h={40} fill="#4a4248" r={6} sw={3} opacity={1 - k * 0.6} />;
              }) : null}
              {rngStorm(m.t).map((c, i) => (
                <Ball key={i} x={-120 + c.x + ((m.t * 3 + i * 40) % 200)} y={330 + c.y} r={c.r * clouds * (1 + 0.15 * m.pulse(st + 4, 12))} fill={i % 2 ? "#5a5e6a" : "#6e727e"} sw={4} shadow={false} />
              ))}
              {snow > 0 ? Array.from({ length: 24 }).map((_, i) => (
                <circle key={`s${i}`} cx={(i * 97 + m.t * 9) % 1080} cy={300 + ((i * 53 + m.t * 14) % 1000)} r={6} fill="#ffffff" opacity={0.8 * snow} />
              )) : null}
            </g>
          )} />
        </Map>
      </View>
    </Stage>
  );
};
export default Sea;
