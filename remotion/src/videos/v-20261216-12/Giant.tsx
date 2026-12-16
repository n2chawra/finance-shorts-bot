// "Brazil is the giant: {fact2}, against Mexico's {fact1}."
// The whole of Latin America: Brazil paints in from its middle in its flag as its area rolls up on a signpost planted
// in the Amazon ("giant": the painted land is the quantity the figure counts), then the camera slides north to Mexico,
// which paints in as its smaller area rolls up on its own signpost ("against").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion, SourceLine } from "../../flat/kit";
import { Ring, Sign } from "../../flat/life";
import { Lift } from "../../flat/map";
import { LatMap, useXY } from "./props";

type Params = { fig?: { brazil?: string; mexico?: string } };

const Signs: React.FC<{ m: ReturnType<typeof motion>; br: string; mx: string }> = ({ m, br, mx }) => {
  const gi = m.at("giant", 10), ag = m.at("against", 70);
  const b = useXY([-55, -8]), x = useXY([-102, 23.5]);
  return (
    <g>
      <Sign x={b[0]} y={b[1]} text={countText(br, m.lerp([gi, gi + 40], [0, 1]))} h={112} pole={130} k={m.pop(gi)} hit={ag - 6} />
      <Sign x={x[0]} y={x[1]} text={countText(mx, m.lerp([ag, ag + 30], [0, 1]))} h={112} pole={130} k={m.pop(ag)} />
    </g>
  );
};

/** Where Mexico's copy lands inside Brazil: a ring ripples out on the landing, then breathes. */
const LandRing: React.FC<{ at: number; m: ReturnType<typeof motion> }> = ({ at, m }) => {
  const [x, y] = useXY([-52, -12]);
  return <Ring x={x} y={y} r={150} k={m.pop(at)} hit={at} seed="land" />;
};

const Giant: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const gi = m.at("giant", 10), ag = m.at("against", 70);
  // Close on Brazil as it paints in ("giant"); on "against" one slow eased pull-out to both countries (no jump), then
  // a copy of Mexico's own outline slides down and lands inside Brazil, so the size gap is seen, not only read.
  const zoom = m.lerp([gi, gi + 16], [1.0, 1.16]) - m.lerp([ag - 4, ag + 28], [0, 0.18]);
  const cx = m.lerp([gi, gi + 16], [540, 680]) - m.lerp([ag - 4, ag + 28], [0, 170]);
  const cy = m.lerp([gi, gi + 16], [960, 1120]) - m.lerp([ag - 4, ag + 28], [0, 230]);
  const slide = m.lerp([ag + 34, ag + 62], [0, 1]);
  const land = ag + 62;
  return (
    <>
      <Stage p={p} bg="#7fc3df">
        <View zoom={(zoom) + m.wave(97, 0.025)} cx={(cx) + m.wave(64, 22)} cy={(cy) + m.wave(81, 18, 1)}>
          <LatMap center={[-75, 2]} scale={640} colors={{
            Brazil: { fill: "#2f9a48", flag: "Brazil", paint: m.lerp([gi, gi + 40], [0, 1]), trace: m.lerp([gi - 30, gi + 6], [0, 1]) },
            Mexico: { fill: "#3f9a5a", flag: "Mexico", paint: m.lerp([ag, ag + 30], [0, 1]), trace: m.lerp([ag, ag + 18], [0, 1]) },
          }}>
            <Signs m={m} br={fig.brazil ?? ""} mx={fig.mexico ?? ""} />
            {slide > 0 ? <Lift name="Mexico" to={[-52, -12]} k={slide} fill="#c9463d" /> : null}
            {slide > 0 ? <LandRing at={land} m={m} /> : null}
          </LatMap>
        </View>
      </Stage>
      <SourceLine p={p} />
    </>
  );
};
export default Giant;
