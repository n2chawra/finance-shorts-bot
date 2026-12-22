// "It's Côte d'Ivoire, its stripes modelled on France's."
// The flipped flag's ? hangs over the unnamed West African coast: on "Côte" it pops off and flies up, Côte d'Ivoire
// traces round and fills with its flag, its name stamping on. On "stripes" its flag rises big into the sky above the
// map on a card, its three upright stripes lighting one after another; on "modelled" France's flag slides in beside it
// at the same size with a little anticipation back first, and on "France's" the stripes light in pairs across the two,
// yellow dividers flashing on both and an = popping between them, while the camera eases in on the pair.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { FlagArt } from "../../flat/flags";
import { At, CI, INKC, NightMap, Q, SEA, WEST_AFRICA, camMix } from "./props";

const Ivory: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const co = m.at("côte", 4), st = m.at("stripes", 34), mo = m.at("modelled", 46), fr = m.at("frances", 60);
  const cam = camMix({ center: [-4, 16], scale: 1500 }, WEST_AFRICA, m.lerp([0, co + 14], [0, 1]));
  const W = 400, H = 267;
  const rise = m.pop(st - 4, 12, 140);
  const lit = (i: number, c: number) => m.pulse(c + i * 5, 6);
  // France: back a little (anticipation), then in from the right with a settle
  const fk = m.t < mo ? 0 : m.pop(mo, 10, 140);
  const side = m.pop(fr + 4, 12, 150);   // laid on top of it on "modelled", stripe on stripe; beside it on "France's"
  const fx = 1200 - 1100 * Math.min(1, fk) + 20 * m.pulse(mo + 1, 2) + 480 * side;
  const fy = 300 - 30 * Math.min(1, fk) + 30 * Math.min(1, side);
  const pair = Math.max(m.pulse(mo + 12, 12), m.pulse(fr + 14, 12));
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.04 + m.lerp([fr - 4, fr + 14], [0, 0.08])} cy={m.lerp([fr - 4, fr + 14], [960, 760])}>
        <NightMap w={p.tl.width} h={p.tl.height} cam={cam} colors={{ [CI]: { fill: "#ff8f1c", flag: "Côte d'Ivoire", trace: m.lerp([co - 2, co + 22], [0, 1]), k: m.lerp([co, co + 10], [0, 1]) } }}>
          <MapLabel at={[-5.5, 10.6]} text="CÔTE D'IVOIRE" size={62} k={m.pop(co + 6)} hit={fr} />
          <At at={[-5.5, 7.6]}>{(x, y) => {
            const off = m.lerp([co, co + 14], [0, 1], (u) => u * u);
            return <Q x={x + 160 * off} y={y - 60 - 900 * off} s={190} spin={360 * off + 8 * Math.sin(m.t / 4)} k={1 - m.lerp([co + 8, co + 14], [0, 1])} />;
          }}</At>
        </NightMap>
        {rise > 0 ? (
          <g transform={`translate(${100} ${300 + 500 * (1 - Math.min(1, rise))})`} opacity={Math.min(1, rise * 2)}>
            <Alive x={W / 2} y={H / 2} hit={st} idle={0.3} seed="cicard">
              <rect x={-8} y={-8} width={W + 16} height={H + 16} rx={8} fill={INKC} /><FlagArt name={CI} x={0} y={0} w={W} h={H} />
              {[0, 1, 2].map((i) => <rect key={i} x={(i * W) / 3} y={0} width={W / 3} height={H} fill="#ffffff" opacity={0.55 * Math.max(lit(i, st + 2), lit(i, fr))} />)}
              {[1, 2].map((i) => <line key={i} x1={(i * W) / 3} y1={-30} x2={(i * W) / 3} y2={H + 30} stroke="#ffd84a" strokeWidth={10} strokeLinecap="round" opacity={pair} />)}
            </Alive>
          </g>
        ) : null}
        {fk > 0 ? (
          <g transform={`translate(${fx} ${fy}) rotate(${3 * (1 - Math.min(1, fk))})`} opacity={side > 0.05 || fk < 0.6 ? 1 : 0.82}>
            <Alive x={W / 2} y={H / 2} hit={fr} idle={0.3} seed="frcard">
              <rect x={-8} y={-8} width={W + 16} height={H + 16} rx={8} fill={INKC} /><FlagArt name="France" x={0} y={0} w={W} h={H} />
              {[0, 1, 2].map((i) => <rect key={i} x={(i * W) / 3} y={0} width={W / 3} height={H} fill="#ffffff" opacity={0.55 * lit(i, fr)} />)}
              {[1, 2].map((i) => <line key={i} x1={(i * W) / 3} y1={-30} x2={(i * W) / 3} y2={H + 30} stroke="#ffd84a" strokeWidth={10} strokeLinecap="round" opacity={pair} />)}
            </Alive>
          </g>
        ) : null}
        <Alive x={540} y={433} k={m.pop(fr + 12)} hit={fr + 12} idle={0.4} seed="eq">
          <g>
            <rect x={485} y={378} width={110} height={110} rx={55} fill="#ffd84a" stroke={INK} strokeWidth={6} />
            <text x={540} y={466} fontFamily="Poppins" fontWeight={900} fontSize={96} textAnchor="middle" fill={INK}>=</text>
          </g>
        </Alive>
      </View>
    </Stage>
  );
};
export default Ivory;
