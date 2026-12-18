// Build: "Badaling, the stretch most tourists climb, becomes its border post." Close on the wall itself: one big
// stretch climbing the frame from lower left to a tower at upper right over the ridges; on "Badaling" a signpost drops
// in beside it, on "stretch" the walkway lights gold from end to end, on "tourists" a group walks on, on "climb" they
// climb the walkway toward the tower, on "post" a striped barrier swings down across the walkway in front of them, a
// border hut thumps down and the walkway turns border red.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { Char } from "../../flat/cast";
import { BorderPost, CN_RED, Map, SEA, WallRange, wallTopAt, type Frame } from "./props";

const F: Frame = { center: [116.4, 40.12], scale: 8600 };
const PATH: [number, number][] = [[-60, 1400], [260, 1230], [560, 1090], [820, 930], [1180, 780]];
const SC = 2.5, AMP = 70, SEED = "badaling";

const Badaling: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ba = m.at("badaling", 2), st = m.at("stretch", 14), to = m.at("tourists", 26), cl = m.at("climb", 36), po = m.at("post", 56);
  const push = m.lerp([po - 4, po + 20], [0, 1]);
  const gold = m.lerp([st - 2, st + 18], [0, 1]);
  const redden = m.lerp([po + 2, po + 14], [0, 1]);
  const bar = m.lerp([po - 2, po + 10], [0, 1], (x) => { const u = x - 1; return 1 + 2.4 * u * u * u + 1.4 * u * u; });
  const walk = m.lerp([to - 4, to + 20], [0, 1]);
  const climb = m.lerp([cl - 2, po - 2], [0, 1]);
  const stop = m.t > po ? Math.max(0, 1 - (m.t - po) / 10) : 1;
  const outfits = ["#1fa39a", "#e0352b", "#3b6fb6", "#e8a23c"];
  const barQ = 0.68;
  const [bx, by] = wallTopAt(PATH, SC, AMP, SEED, barQ);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1 + 0.08 * push + m.wave(70, 0.008)} cx={540 + (bx - 540) * push * 0.5} cy={960 + (by - 960) * push * 0.5}>
        <Map f={F} colors={{ China: { fill: CN_RED, k: 0.85 } }} marks={0}>
          <WallRange xy={PATH} sc={SC} amp={AMP} seed={SEED} k={1} lit={m.lerp([st, st + 20], [0, 1])} t={m.t} towerEvery={14}
            red={redden > 0 ? 1 : gold} redColor={redden > 0.5 ? "#e8453c" : "#ffd84a"} redGlow={m.pulse(st + 10, 16) + m.pulse(po + 8, 14)} back="#b9c48f" />
          {outfits.map((c, i) => {
            const q = 0.05 + 0.3 * walk + 0.32 * climb - i * 0.07;
            const qq = Math.min(q, barQ - 0.03 - i * 0.05);
            if (qq < -0.02) return null;
            const [x, y] = wallTopAt(PATH, SC, AMP, SEED, Math.max(0, qq));
            const moving = q < barQ - 0.03 - i * 0.05 ? stop : 0;
            const step = Math.abs(Math.sin(m.t / 4 + i * 1.3)) * 10 * moving;
            const surprised = m.t > po + 4;
            return (
              <Char key={i} x={x} y={y - step} s={68} top={c} hair={i % 2 ? "cap" : "side"} hat={c} face={surprised ? "shock" : "happy"}
                tilt={moving * 6} look={[1, -0.2]}
                armL={surprised ? [160, 30] : [200 + Math.sin(m.t / 4 + i) * 25 * moving, -60]} armR={surprised ? [160, 30] : [-20 - Math.sin(m.t / 4 + i) * 25 * moving, -60]} />
            );
          })}
          <BorderPost x={bx + 10} y={by + 14} k={bar} hut={m.pop(po + 4)} s={1.25} />
          <Sign x={330} y={820} text="BADALING" size={60} h={124} pole={190} k={m.pop(ba - 2)} hit={st} />
        </Map>
      </View>
    </Stage>
  );
};
export default Badaling;
