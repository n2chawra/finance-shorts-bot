// Build: "Portugal's added its capital, Bissau. Spain's, near the equator, became Equatorial Guinea." Close on
// Guinea-Bissau, big: it traces round and fills with its whole flag, a capital pin drops on Bissau and the word BISSAU
// is bolted onto its GUINEA sign; on "Spain's" the camera flies down the coast to Equatorial Guinea, close, which
// fills with its flag; the equator draws across just below it and its sign becomes EQUATORIAL GUINEA.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { MapPin, useAt } from "../../flat/map";
import { FlagFill } from "../../flat/studied2";
import { BISSAU, Dotted, GB, GB_C, GQ, GQ_C, Map, On, SEA, flagFill, fly, type Frame } from "./props";

/** The word BISSAU leaves the capital's pin and flies up onto the GUINEA sign (k 0 → 1), on an arc. */
const Bolt: React.FC<{ k: number; signH: number; pole: number }> = ({ k, signH, pole }) => {
  const at = useAt();
  const a = at(BISSAU), b = at(GB_C);
  if (!a || !b || k <= 0 || k >= 1) return null;
  const u = k * k * (3 - 2 * k);
  const tx = b[0] + 60, ty = b[1] - 20 - pole - signH / 2;
  const x = a[0] + (tx - a[0]) * u, y = a[1] - 40 + (ty - a[1] + 40) * u - Math.sin(Math.PI * u) * 160;
  return (
    <g transform={`translate(${x} ${y}) rotate(${-12 * Math.sin(Math.PI * u)})`}>
      <rect x={-130} y={-36} width={260} height={72} rx={10} fill="#f4e9cf" stroke="#1b1b2a" strokeWidth={6} />
      <text x={0} y={2} fontFamily="Poppins" fontWeight={800} fontSize={46} fill="#1b1b2a" textAnchor="middle" dominantBaseline="central">BISSAU</text>
    </g>
  );
};

const GB_BIG: Frame = { center: [-15.0, 12.2], scale: 7600 };
const GQ_BIG: Frame = { center: [10.1, 2.3], scale: 7200 };

const Names: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const po = m.at("portuguese", 10), ca = m.at("capital", 37), bi = m.at("bissau", 52), es = m.at("spanish", 75), eq = m.at("equator", 96), ql = m.at("equatorial", 120);
  const f = fly(GB_BIG, GQ_BIG, m.lerp([es - 3, es + 25], [0, 1], (x) => x), 2.6);
  const colors = {
    [GB]: flagFill(GB, { flag: "Guinea-Bissau", trace: m.lerp([po - 6, po + 14], [0, 1]), k: 1, lift: 0.3 }),
    [GQ]: flagFill(GQ, { flag: "Eq. Guinea", trace: m.lerp([es + 18, es + 36], [0, 1]), k: 1, lift: 0.3 * m.lerp([es, es + 20], [0, 1]) }),
  };
  const grown = m.t >= bi + 3;
  const grownQ = m.t >= ql + 3;
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1 + m.lerp([bi - 4, bi + 12], [0, 0.05]) - m.lerp([es - 3, es + 6], [0, 0.05]) + m.wave(80, 0.006)}>
        <Map f={f} t={m.t} colors={colors} detail="50m">
          <FlagFill name={GB} flag="Guinea-Bissau" start={-14} out={es + 14} lift={6 + 10 * m.pulse(po + 4, 8)} />
          <MapPin at={BISSAU} k={m.pop(ca)} hit={bi} r={34} />
          <On at={GB_C} draw={(x, y) => <Sign x={x + 60} y={y - 20} text={grown ? "GUINEA-BISSAU" : "GUINEA"} h={120} pole={360} k={1} hit={bi + 2} out={es - 4} seed="gb" />} />
          <Bolt k={m.lerp([bi - 10, bi + 3], [0, 1])} signH={120} pole={360} />
          <Dotted a={[4, 0]} b={[16, 0]} k={m.lerp([eq, eq + 20], [0, 1])} bend={0} color="#ffffff" width={12} />
          <On at={[12.4, -0.1]} draw={(x, y) => <text x={x} y={y + 80} fontFamily="Poppins" fontWeight={800} fontSize={56} fill="#ffffff" stroke="#1b1b2a" strokeWidth={7} paintOrder="stroke" textAnchor="middle" opacity={m.lerp([eq + 8, eq + 18], [0, 1])}>EQUATOR</text>} />
          <On at={GQ_C} draw={(x, y) => <Sign x={x - 40} y={y - 30} text={grownQ ? "EQUATORIAL GUINEA" : "GUINEA"} h={110} pole={330} k={m.pop(es + 24)} hit={ql + 2} seed="gq" />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Names;
