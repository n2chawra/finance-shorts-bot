// "The world has {fact3} countries in the United Nations, but about {fact1} living languages. They overlap, so here each
// place joins its biggest one." The camera pulls back to the whole world; a UN sign drops in with the count of
// countries, then a languages sign; coloured patches overlap on the map, settle, and the biggest swallows its neighbours.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { Map, On, Sign, mix, type Frame } from "./props";

const WORLD: Frame = { center: [20, 2], scale: 172 };
const NGF: Frame = { center: [143.5, -9.5], scale: 3300 };
type Params = { fig?: { countries?: string; langs?: string } };
const PATCHES: [number, number, string][] = [[-100, 40, "#3f78c9"], [-60, -12, "#f08a3c"], [20, 8, "#d9a441"], [25, 52, "#8e44ad"], [80, 25, "#3aa35b"], [105, 33, "#d8463a"], [135, -25, "#1fa39a"], [-5, 40, "#f08a3c"]];

const Rule: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const wo = m.at("world", 0), co = m.at("countries", 12), un = m.at("united", 24), li = m.at("about", 50), jo = m.at("joins", 96), lg = m.at("languages", 60), ty = m.at("they", 70), ov = m.at("overlap", 76), pl = m.at("place", 90), bi = m.at("biggest", 100);
  const f = mix(NGF, WORLD, m.lerp([wo - 4, wo + 18], [0, 1]));
  return (
    <>
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={f}>
          {PATCHES.map(([lo, la, c], i) => <On key={i} at={[lo, la]} draw={(x, y) => {
            const k = i === 0 ? m.pop(ty, 12) : m.pop(ov + i * 2, 12);
            if (k <= 0) return null;
            const settle = m.lerp([pl, pl + 12], [0, 1]);
            const grow = i === 0 ? m.lerp([bi, bi + 14], [1, 1.5]) : 1 - 0.25 * m.lerp([jo, jo + 10], [0, 1]);
            const r = (60 + 20 * Math.sin(i)) * Math.min(1, k) * grow;
            return <g opacity={0.55 + 0.25 * settle}>
              <circle cx={x + 30 * (1 - settle)} cy={y} r={r} fill={c} />
              <circle cx={x - 30 * (1 - settle)} cy={y + 10} r={r * 0.8} fill={PATCHES[(i + 3) % PATCHES.length]![2]} opacity={1 - settle} />
            </g>;
          }} />)}
        </Map>
      </View>
      <Sign x={330} y={760} w={380} label="UN COUNTRIES" text={fig.countries ?? ""} size={66} k={m.pop(co, 11)} pulse={m.pulse(un + 4, 8)} />
      <Sign x={735} y={760} w={370} label="LANGUAGES" text={fig.langs ?? ""} size={66} bg="#cfe3f5" k={m.pop(li, 11)} pulse={m.pulse(lg + 4, 8)} />
    </Stage>
    <SourceLine p={p} />
    </>
  );
};
export default Rule;
