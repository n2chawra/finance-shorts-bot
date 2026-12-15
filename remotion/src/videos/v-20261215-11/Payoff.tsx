// "And even together, the two biggest countries in the Americas leave red land bare." It opens where Canada landed:
// both outlines lying on the red land, the camera leaning in. "together": a gold loop draws round the two of them;
// "biggest": a gold crown drops onto them and wobbles; "Americas": the camera eases back to the whole red country;
// "red": every patch of red still uncovered starts to throb bright; "bare": BARE stamps slam onto the uncovered land in
// Central Asia and the far east.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Ring, Stage, Stamp, View, motion } from "../../flat/kit";
import { DropOn } from "../../flat/momentsMore";
import { CA_FILL, NAMES, On, PMap, SEA, Soviet, US, US_FILL, WHOLE } from "./props";
import { Union } from "../../flat/union";
import { US_TO } from "./Usa";
import { CA_TO } from "./Slide";
import { CrownShape } from "./Crown";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const to = m.at("together", 27), bi = m.at("biggest", 52), am = m.at("americas", 86), re = m.at("red", 103), ba = m.at("bare", 120);
  const cam = WHOLE;
  const lean = 0.05 * (1 - m.lerp([am - 4, am + 20], [0, 1]));
  const glow = m.lerp([re, re + 6], [0, 1]) * (0.55 + 0.45 * Math.sin((m.t - re) / 3.5));
  const fall = m.lerp([bi, bi + 12], [0, 1], (x) => x * x);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + lean + m.wave(90, 0.006)}>
        <PMap cam={cam}>
          <Soviet red={1} />
          {glow > 0 ? <Union names={NAMES} fill="#ff8a5c" k={1} opacity={glow} trace={1} traceColor="#ffe08a" /> : null}
          <DropOn name={US} to={US_TO} k={1} fill={US_FILL} t={m.t} label="USA" labelSize={52} />
          <DropOn name="Canada" to={CA_TO} k={1} fill={CA_FILL} t={m.t} label="CANADA" labelSize={52} />
          <On at={[88, 60]} draw={(x, y) => <>
            <Ring x={x} y={y} r={330} ry={200} k={m.lerp([to, to + 18], [0, 1])} hit={bi + 12} out={am + 6} />
            {m.t >= bi ? <Alive x={x} y={y - 250} k={1} hit={bi + 12} idle={0.8} out={am + 10} seed="crown2">
              <CrownShape x={x} y={y - 250 - 900 * (1 - fall)} s={0.9} t={m.t} />
            </Alive> : null}
          </>} />
          <On at={[66, 42]} draw={(x, y) => <Stamp x={x} y={y} text="BARE" size={74} color="#c8282e" k={m.pop(ba)} />} />
          <On at={[160, 66]} draw={(x, y) => <Stamp x={x} y={y} text="BARE" size={74} color="#c8282e" rot={8} k={m.pop(ba + 5)} />} />
        </PMap>
      </View>
    </Stage>
  );
};
export default Payoff;
