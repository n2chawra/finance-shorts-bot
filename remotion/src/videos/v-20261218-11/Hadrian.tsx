// Build: "Every other old wall comes back too, Hadrian's across England, Berlin's round West Berlin, but none cuts as deep
// as this one." Three places on their words with map whips: Britain (the UK traces in its flag, Hadrian's Wall draws
// coast to coast, the land north of it lifts), Berlin close (a red ring closes round West Berlin, wall blocks stand on
// it), then northern China wide with the Great Wall's red line glowing, far longer than either.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin, useAt } from "../../flat/map";
import { MapWhip } from "../../flat/whip";
import { BERLIN, BERLIN_RING, CN_RED, HADRIAN, Line, Map, SEA, WALL, WallOn, flagged, mix, useLine, type Frame } from "./props";

/** East Berlin's TV tower beside the ring (a thin shaft, its ball and spire), rising with `k`, its light blinking. */
const TvTower: React.FC<{ at: [number, number]; k: number; t: number }> = ({ at, k, t }) => {
  const xy = useAt()(at);
  if (!xy || k <= 0) return null;
  const [x, y] = xy;
  const q = Math.min(1.06, k);
  return (
    <g transform={`translate(${x} ${y}) scale(1 ${q})`}>
      <ellipse cx={0} cy={4} rx={50} ry={10} fill="#1d1a2b" opacity={0.25} />
      <path d="M-16,0 L-7,-300 L7,-300 L16,0 Z" fill="#e8e6e0" stroke="#1d1a2b" strokeWidth={5} />
      <circle cx={0} cy={-330} r={40} fill="#c9ccd2" stroke="#1d1a2b" strokeWidth={5} />
      <rect x={-34} y={-340} width={68} height={10} fill="#5a6a7a" />
      <line x1={0} y1={-370} x2={0} y2={-470} stroke="#1d1a2b" strokeWidth={9} />
      <line x1={0} y1={-370} x2={0} y2={-470} stroke="#e8453c" strokeWidth={4} strokeDasharray="14 10" />
      <circle cx={0} cy={-474} r={7} fill={Math.sin(t / 6) > 0 ? "#ff5a4a" : "#7a2a24"} />
    </g>
  );
};

/** West Berlin's land inside the ring, painting in pale gold with drifting hatching. */
const WestBerlin: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  const L = useLine(BERLIN_RING);
  if (k <= 0 || !L.d) return null;
  return <path d={L.d + " Z"} fill="#f4d58a" stroke="none" opacity={0.85 * Math.min(1, k)} />;
};

const UK: Frame = { center: [-2.4, 54.6], scale: 5200 };
const HW: Frame = { center: [-2.35, 54.8], scale: 16000 };
const BER: Frame = { center: [13.29, 52.5], scale: 26000 };
const DE: Frame = { center: [11.6, 51.6], scale: 5200 };
const CN: Frame = { center: [109.5, 39.8], scale: 2900 };

const Hadrian: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ev = m.at("every", 2), wa = m.at("wall", 12), ha = m.at("hadrian's", 26), en = m.at("england", 40), be = m.at("berlin's", 58), de = m.at("deep", 110), we = m.at("west", 66), cu = m.at("cuts", 90);
  const scene = m.t < be ? 0 : m.t < de ? 1 : 2;
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <MapWhip at={ev + 4} dir={-1} zoomOn="map">
        <MapWhip at={be} cut dir={1} zoomOn="map">
          <MapWhip at={de} cut dir={1} zoomOn="map">
            <View zoom={1.02 + m.wave(70, 0.012)}>
              {scene === 0 ? (
                <Map f={mix(UK, HW, m.lerp([ha - 10, ha + 22], [0, 1]))} colors={{ "United Kingdom": { fill: "#1f3d7a", k: 0.9, trace: m.lerp([wa, wa + 24], [0, 1]), lift: 0.25 * m.lerp([en, en + 14], [0, 1]) } }}>
                  <Line via={HADRIAN} k={m.lerp([ha, ha + 22], [0, 1])} width={10} glow={m.pulse(en, 14)} head />
                  {m.t >= ha ? <WallOn via={HADRIAN} bare sc={1.35} amp={0} k={m.lerp([ha + 2, ha + 24], [0, 1])} red={m.lerp([en - 2, en + 14], [0, 1])} redGlow={m.pulse(en + 6, 14)} t={m.t} seed="hadrian" towerEvery={7} stone="#bfa98a" /> : null}
                  <MapLabel at={[-2.35, 55.2]} text="HADRIAN'S WALL" size={62} type={m.lerp([ha, ha + 16], [0, 1])} hit={en} />
                  <MapLabel at={[-2.2, 54.5]} text="ENGLAND" size={64} k={m.pop(en - 2)} />
                </Map>
              ) : scene === 1 ? (
                <Map f={mix(DE, BER, m.lerp([be + 2, we + 4], [0, 1]))} colors={{ ...flagged("Germany", "#dd0000", { k: 0.8, trace: m.lerp([be, be + 16], [0, 1]) }), Poland: { fill: "#e8e2d0", k: 0.9 } }} marks={0}>
                  <MapLabel at={[10.2, 51.0]} text="GERMANY" size={64} k={1 - m.lerp([we - 6, we + 4], [0, 1])} />
                  <MapLabel at={[14.9, 52.2]} text="POLAND" size={50} k={1} />
                  <MapLabel at={[13.62, 52.43]} text="EAST BERLIN" size={44} k={m.lerp([we + 4, we + 16], [0, 1])} />
                  <WestBerlin k={m.lerp([we - 2, we + 14], [0, 1])} t={m.t} />
                  <TvTower at={[13.48, 52.5]} k={m.lerp([be + 6, be + 22], [0, 1])} t={m.t} />
                  <Line via={BERLIN_RING} k={m.lerp([be, be + 26], [0, 1])} width={12} glow={0.5} head />
                  <WallOn via={BERLIN_RING} bare sc={0.85} amp={0} k={m.lerp([be + 4, be + 30], [0, 1])} lit={m.lerp([we, we + 16], [0, 1])} red={m.lerp([cu - 2, cu + 14], [0, 1])} redGlow={m.pulse(cu + 6, 14)} t={m.t} seed="berlin" towerEvery={11} stone="#d6d3cc" />
                  <MapPin at={BERLIN} k={m.pop(be)} r={28} hit={be + 26} />
                  <MapLabel at={[13.28, 52.7]} text="WEST BERLIN" size={56} type={m.lerp([we, we + 14], [0, 1])} hit={cu} />
                </Map>
              ) : (
                <Map f={CN} colors={{ China: { fill: CN_RED, k: 0.85 } }}>
                  <WallOn via={WALL} sc={0.45} amp={90} k={1} lit={1} red={m.lerp([de - 2, de + 24], [0.2, 1])} redGlow={1 + m.pulse(de + 6, 14)} t={m.t} seed="cnwide" towerEvery={10} />
                  <MapLabel at={[109, 42.2]} text="GREAT WALL" size={64} k={m.pop(de + 2)} hit={de + 14} />
                </Map>
              )}
            </View>
          </MapWhip>
        </MapWhip>
      </MapWhip>
    </Stage>
  );
};
export default Hadrian;
