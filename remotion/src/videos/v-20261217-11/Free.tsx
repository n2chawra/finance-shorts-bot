// Build: "How do you tell them apart? Guinea, the only colony to say no to France in {fact2}, kept the plain name."
// The three GUINEA stamps wobble side by side, a question mark drops between them; the camera pushes in on Guinea's
// coast at Conakry, a ballot slip drops into a box and NO slams on it; the French flag slides down the pole and
// Guinea's own flag runs up, the year on a sign beside it; GUINEA writes on, plain.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { Sign, Stamp } from "../../flat/life";
import { MapLabel, useAt } from "../../flat/map";
import { FlagFill } from "../../flat/studied2";
import { BallotBox, COAST_WIDE, CONAKRY, FR_BLUE, GB, GB_C, GN, GN_C, GQ, GQ_C, GUINEA_CLOSE, Map, On, Planted, QMark, SEA, flagFill, mix } from "./props";

type Params = { fig?: { year?: string } };

/** The three GUINEA stamps from the last beat play a shell game on "tell ... apart": each hops along an arc to the
 * next one's place, three hops, and they end where they started; nobody can tell which is which. */
const Shuffle: React.FC<{ s: number; k: number; hit: number }> = ({ s, k, hit }) => {
  const at = useAt();
  const a = at(GB_C), b = at(GN_C), c = at(GQ_C);
  if (!a || !b || !c || k <= 0) return null;
  const P: [number, number][] = [[a[0] + 90, a[1] - 250], [b[0] + 120, b[1] + 120], [c[0] - 120, c[1] + 140]];
  const hop = Math.min(2.999, s * 3), n = Math.floor(hop), u0 = hop - n;
  const u = u0 * u0 * (3 - 2 * u0);
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const p0 = P[(i + n) % 3]!, p1 = P[(i + n + 1) % 3]!;
        const moving = s > 0 && s < 1;
        const x = moving ? p0[0] + (p1[0] - p0[0]) * u : P[i]![0];
        const y = moving ? p0[1] + (p1[1] - p0[1]) * u - Math.sin(Math.PI * u) * 120 : P[i]![1];
        return <Stamp key={i} x={x} y={y} text="GUINEA" size={56} k={k} hit={hit + i * 3} />;
      })}
    </g>
  );
};

const Free: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const year = (p.beat.params as Params).fig?.year ?? "";
  const te = m.at("tell", 4), ap = m.at("apart", 12), gu = m.at("guinea", 26), no = m.at("no", 50), fr = m.at("france", 62), ke = m.at("kept", 80), pl = m.at("plain", 90);
  const close = m.lerp([gu - 2, gu + 22], [0, 1]);
  const f = mix(COAST_WIDE, GUINEA_CLOSE, close);
  const down = m.lerp([fr, fr + 14], [0, 1]), up = m.lerp([ke, ke + 14], [0, 1]);
  const swap = up;
  const colors = {
    [GN]: swap > 0 ? flagFill(GN, { k: swap, trace: 1 }) : { fill: FR_BLUE, k: 1, trace: 1 },
    [GB]: { fill: "#1f7a3a", k: 1 - close },
    [GQ]: { fill: "#c8312b", k: 1 - close },
  };
  const away = 1 - close;
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.0 + 0.2 * close - 0.12 * m.lerp([pl, pl + 16], [0, 1]) + m.wave(70, 0.008)}>
        <Map f={f} t={m.t} colors={colors} detail="50m">
          <FlagFill name={GN} flag="France" start={-14} out={ke + 8} />
          <FlagFill name={GB} flag="Portugal" start={-14} out={gu + 12} />
          <FlagFill name={GQ} flag="Spain" start={-14} out={gu + 12} />
          <FlagFill name={GN} flag="Guinea" start={ke} />
          <Shuffle s={m.lerp([te - 4, ap + 16], [0, 1], (x) => x)} k={away} hit={te} />
          <On at={GN_C} draw={(x, y) => <QMark x={x + 240} y={y - 60} k={m.pop(ap) * away} t={m.t} size={190} />} />
          <On at={CONAKRY} draw={(x, y) => (
            <g>
              <Planted x={x + 70} y={y - 20} k={close} size={1.3} rise={up > 0 ? up : 1 - down} t={m.t}>{(fx, fy, w, h) => <FlagArt name={up > 0 ? "Guinea" : "France"} x={fx} y={fy} w={w} h={h} />}</Planted>
              <BallotBox x={x + 330} y={y + 60} k={m.pop(no - 8) * (1 - m.lerp([pl - 2, pl + 8], [0, 1]))} slip={m.lerp([no - 6, no + 6], [0, 1])} />
              <Stamp x={x + 330} y={y - 30} text="NO" size={78} k={m.pop(no + 4)} hit={fr} out={pl} />
              <Sign x={x + 330} y={y - 120} text={year} h={110} pole={220} k={m.pop(fr + 10)} hit={pl} />
            </g>
          )} />
          <MapLabel at={[-10.4, 8.3]} text="GUINEA" size={74} k={m.pop(pl)} hit={pl + 8} />
        </Map>
      </View>
      <SourceLine p={p} />
    </Stage>
  );
};
export default Free;
