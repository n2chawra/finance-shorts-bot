// Caledonia: "And New Caledonia flies in from the Pacific: Caledonia is Scotland's old Latin name. Scotland gets a tropical
// island." A whip into the South Pacific, close on the long island: on "Caledonia" it traces and lifts off the sea, ripples
// spreading from where it sat, and starts flying north-west; on "Pacific" the camera whips west to Scotland, where the
// island comes flying in on an arc and splashes down in the North Sea beside Nova Scotia, the Saltire pouring over it;
// on "Latin" a carved stone tablet CALEDONIA slams down by Scotland; on "tropical" the camera pushes in and palm trees
// sprout and sway on the island; on "island" a ring draws round it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, Txt, View, motion } from "../../flat/kit";
import { MapLabel, Slide } from "../../flat/map";
import { Alive, ImpactRing, Ring } from "../../flat/life";
import { MapWhip } from "../../flat/whip";
import { SlideRing, ringAt } from "../../flat/slidering";
import { Arc, HOME, Lifted, NOVA_SCOTIA, On, PinFlag, SEA, TO, Wipe, World, type Frame, mixF } from "./props";

const HOME_NC: [number, number][] = [[165, -21], [166.2, -21], [166.2, -22], [165, -22]];

const Palm: React.FC<{ x: number; y: number; k: number; t: number; s?: number; ph?: number }> = ({ x, y, k, t, s = 1, ph = 0 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k), h = 150 * s * q, sw = Math.sin(t / 10 + ph) * 8 * s;
  return (
    <g>
      <ellipse cx={x} cy={y + 4} rx={46 * s * q} ry={10 * s} fill={INK} opacity={0.25} />
      <path d={`M${x},${y} Q${x + 16 * s},${y - h * 0.5} ${x + sw},${y - h}`} fill="none" stroke={INK} strokeWidth={20 * s} strokeLinecap="round" />
      <path d={`M${x},${y} Q${x + 16 * s},${y - h * 0.5} ${x + sw},${y - h}`} fill="none" stroke="#9a6234" strokeWidth={13 * s} strokeLinecap="round" />
      {[-160, -120, -60, -20, 30].map((a, i) => {
        const r = (a * Math.PI) / 180, L = 95 * s * q, flap = Math.sin(t / 8 + i + ph) * 6;
        const ex = Math.cos(r) * L, ey = Math.sin(r) * L * 0.45 + 34 * s + flap;
        return (
          <g key={i}>
            <path d={`M${x + sw},${y - h} q${ex * 0.5},${-38 * s} ${ex},${ey}`} fill="none" stroke={INK} strokeWidth={22 * s} strokeLinecap="round" />
            <path d={`M${x + sw},${y - h} q${ex * 0.5},${-38 * s} ${ex},${ey}`} fill="none" stroke="#2e9e57" strokeWidth={15 * s} strokeLinecap="round" />
          </g>
        );
      })}
      <circle cx={x + sw - 8 * s} cy={y - h + 10 * s} r={10 * s} fill="#7a4a24" stroke={INK} strokeWidth={3} />
      <circle cx={x + sw + 8 * s} cy={y - h + 12 * s} r={10 * s} fill="#7a4a24" stroke={INK} strokeWidth={3} />
    </g>
  );
};

const PACIFIC: Frame = { center: [165.4, -21.2], scale: 7600 };
const SCOT: Frame = { center: [-2.2, 57.4], scale: 3500 };
const CLOSE: Frame = { center: [0.8, 58.0], scale: 5600 };

const Caledonia: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ca = m.at("caledonia", 29), pa = m.at("pacific", 78), la = m.at("latin", 127), tr = m.at("tropical", 176), is = m.at("island", 186);
  const land = la - 6;
  // part 1: lifting and setting off; part 2 (after the whip): arriving and landing beside Scotland
  const before = m.t < pa;
  const kFly = before ? m.lerp([ca + 14, pa + 8], [0, 0.03], (q) => q * q) : m.lerp([pa, land], [0.97, 1], (q) => 1 - (1 - q) * (1 - q));
  const up = before ? 70 * m.lerp([ca - 4, ca + 12], [0, 1]) + 6 * Math.sin(m.t / 7) : 90 * (1 - m.lerp([pa + 6, land], [0, 1], (q) => q * q));
  const here = ringAt(HOME_NC, TO.newCaledonia, kFly);
  const scot = m.t < tr - 6 ? SCOT : mixF(SCOT, CLOSE, m.lerp([tr - 6, tr + 18], [0, 1], (q) => q));
  const flag = m.lerp([land, land + 12], [0, 1]);
  const splash = m.lerp([land, land + 18], [0, 1], (q) => q);
  const tab = m.pop(la, 10, 190);
  const place = (k: number) => (k < 0.5 ? (
    <World f={{ center: [PACIFIC.center[0] - 1.2 * m.lerp([ca + 14, pa], [0, 1]), PACIFIC.center[1] + 0.8 * m.lerp([ca + 14, pa], [0, 1])], scale: PACIFIC.scale }}>
      <On at={[165.6, -21.3]} draw={(x, y) => (
        <g data-probe="skip">
          {[0, 1, 2].map((i) => {
            const r = ((m.t - ca + i * 18) % 54) / 54;
            return m.t > ca ? <ellipse key={i} cx={x} cy={y} rx={180 + r * 380} ry={(180 + r * 380) * 0.55} fill="none" stroke="#e8f4f2" strokeWidth={7} opacity={0.5 * (1 - r)} transform={`rotate(-38 ${x} ${y})`} /> : null;
          })}
        </g>
      )} />
      <Slide name="New Caledonia" to={TO.newCaledonia} k={0} fill="#bfe6dc" ghost={m.lerp([ca + 6, ca + 14], [0, 1])} opacity={0} />
      <Lifted up={up}>
        <Slide name="New Caledonia" to={TO.newCaledonia} k={kFly} fill="#3f9a5b" />
      </Lifted>
      <MapLabel at={[here[0], here[1] + 1.25]} text="NEW CALEDONIA" size={60} hit={ca} />
      <MapLabel at={[167.0, -23.4]} text="PACIFIC" size={66} hit={pa} enter={pa - 30} />
    </World>
  ) : (
    <World f={scot}>
      <SlideRing ring={NOVA_SCOTIA} to={TO.novaScotia} k={1} lift={0.5} fill="#005eb8" flag="Scotland" />
      <MapLabel at={HOME.scotland} text="SCOTLAND" size={54} hit={la} />
      <PinFlag at={[-4.6, 57.6]} flag="Scotland" k={m.pop(la + 2)} t={m.t} w={110} />
      <Arc a={[40, 40]} b={here} k={m.t < land + 10 ? 1 : 1 - m.lerp([land + 10, land + 24], [0, 1])} bow={200} />
      <On at={TO.newCaledonia} draw={(x, y) => (
        <g>
          <ImpactRing x={x} y={y} r={150} p={splash} color="#ffffff" flat={0.5} width={9} />
          <ImpactRing x={x} y={y} r={90} p={m.lerp([land + 4, land + 22], [0, 1], (q) => q)} color="#e8f4f2" flat={0.5} />
        </g>
      )} />
      <Lifted up={up}>
        <Slide name="New Caledonia" to={TO.newCaledonia} k={kFly} fill="#3f9a5b" />
      </Lifted>
      <On at={here} draw={(x, y) => (
        <Wipe x={x} y={y} r={260} k={flag}>
          <Slide name="New Caledonia" to={TO.newCaledonia} k={kFly} fill="#005eb8" flag="Scotland" />
        </Wipe>
      )} />
      <On at={TO.newCaledonia} draw={(x, y) => (
        <g>
          <Palm x={x - 70} y={y - 6} k={m.lerp([tr, tr + 12], [0, 1])} t={m.t} s={1.3} />
          <Palm x={x + 10} y={y - 24} k={m.lerp([tr + 4, tr + 16], [0, 1])} t={m.t} s={1.6} ph={1.5} />
          <Palm x={x + 90} y={y - 46} k={m.lerp([tr + 8, tr + 20], [0, 1])} t={m.t} s={1.2} ph={3} />
          <Ring x={x + 10} y={y - 40} r={230} ry={150} k={m.lerp([is, is + 12], [0, 1])} rot={-20} />
        </g>
      )} />
      <MapLabel at={[TO.newCaledonia[0] + 0.6, TO.newCaledonia[1] - 1.3]} text="NEW CALEDONIA" size={50} k={m.lerp([land, land + 8], [0, 1])} />
    </World>
  ));
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008) + 0.03 * m.pulse(land + 2, 6)}>
        <MapWhip at={pa} dur={8} dir={-1} cut zoomOn="map">{(k) => place(k)}</MapWhip>
      </View>
      {tab > 0 ? (
        <Alive x={300} y={640} k={tab} hit={la} ring="#ffffff" ringR={120} shadow={300}>
          <g transform={`translate(300 ${560 + (1 - Math.min(1, tab)) * -500}) rotate(-5)`}>
            <rect x={-215} y={-100} width={430} height={200} rx={12} fill="#9e9686" stroke={INK} strokeWidth={7} />
            <rect x={-195} y={-80} width={390} height={160} rx={8} fill="#c9c1ae" />
            <path d="M-195,-30 l40,10 l30,-14 M120,60 l40,-18 l35,8" fill="none" stroke="#8a8272" strokeWidth={4} />
            <Txt x={0} y={22} size={64} fill="#4a4338" deco={false}>CALEDONIA</Txt>
          </g>
        </Alive>
      ) : null}
    </Stage>
  );
};
export default Caledonia;
