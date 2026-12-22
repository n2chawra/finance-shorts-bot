// "British Columbia joined for a railway in {fact5}, the Arctic islands in {fact6}."
// On "British" the camera pans to the Pacific; British Columbia fills in red on "Columbia"; on "railway" a line of
// track draws itself from Montreal across the prairies to the Pacific, a locomotive riding its head; on "Arctic" the
// camera rises north and the knob slides on; on "islands" the Arctic islands fill one after another and a British flag
// on them turns over to the Canadian flag.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute } from "../../flat/map";
import { FlagPole, GrowMap, SEA, Track, U, camMix } from "./props";

type Params = { fig?: { year_bc?: string; year_arctic?: string } };

const Loco: React.FC<{ x: number; y: number; a: number; t: number }> = ({ x, y, a, t }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(1.6)`}>
    {/* steam puffs rising and drifting back off the stack */}
    {[0, 1, 2, 3].map((i) => { const u = ((t / 10 + i / 4) % 1); return <circle key={i} cx={-33 - 50 * u} cy={-50 - 40 * u} r={8 + 14 * u} fill="#ffffff" stroke={INK} strokeWidth={3} opacity={0.9 * (1 - u)} />; })}
    <rect x={-46} y={-26} width={70} height={40} rx={6} fill="#2a2a38" stroke={INK} strokeWidth={5} />
    <rect x={10} y={-44} width={30} height={58} rx={4} fill="#c8102e" stroke={INK} strokeWidth={5} />
    <rect x={-40} y={-44} width={14} height={20} fill="#2a2a38" stroke={INK} strokeWidth={4} />
    <circle cx={-26} cy={18} r={12} fill="#555" stroke={INK} strokeWidth={4} /><circle cx={14} cy={18} r={12} fill="#555" stroke={INK} strokeWidth={4} />
  </g>
);

const West: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = (p.beat.params as Params).fig ?? {};
  const br = m.at("british", 2), co = m.at("columbia", 12), ra = m.at("railway", 28), ar = m.at("arctic", 54), is = m.at("islands", 64);
  const cam = camMix(camMix({ center: [-100, 58], scale: 1250 }, { center: [-118, 53], scale: 1800 }, m.lerp([br - 2, br + 14], [0, 1])),
    { center: [-95, 70], scale: 1150 }, m.lerp([ar - 30, ar + 26], [0, 1], (u) => u * u * (3 - 2 * u)));
  return (
    <Stage p={p} bg={SEA} vignette={0.25}>
      <View zoom={1.04 + m.lerp([ra, ar - 30], [0, 0.06]) - m.lerp([ar - 30, ar + 26], [0, 0.06], (u) => u * u * (3 - 2 * u))}>
        <GrowMap w={p.tl.width} h={p.tl.height} cam={cam} held={{ rupert: 1, bc: m.lerp([co - 2, co + 14], [0, 1]), arctic: m.lerp([is - 2, is + 20], [0, 1]) }}
          glow={{ bc: m.pulse(co + 10, 12), arctic: m.pulse(is + 16, 12) }}>
          <MapRoute via={[[-73.6, 45.5], [-79.4, 43.7], [-89.2, 48.4], [-97.1, 49.9], [-104.6, 50.4], [-114.1, 51.0], [-116.5, 51.4], [-123.1, 49.3]]}
            k={m.lerp([ra - 2, ra + 26], [0, 1])} color="#2a2a38" width={14} dash={false} mover={(x, y, a) => <Loco x={x} y={y + 2 * Math.sin(m.t / 2)} a={a} t={m.t} />} />
          <MapLabel at={[-121, 54.5]} text="BRITISH COLUMBIA" size={44} k={m.pop(co)} hit={ra} out={ar - 8} />
          <FlagPole at={[-95, 74.5]} flag="United Kingdom" to="Canada" k={m.pop(ar)} swap={is + 8} t={m.t} s={1.15} />
        </GrowMap>
      </View>
      <Track u={m.t < ar ? m.lerp([br, br + 12], [U.sale, U.bc]) : m.lerp([ar, ar + 12], [U.bc, U.arctic])}
        steps={[{ at: br, value: f.year_bc ?? "" }, { at: ar, value: f.year_arctic ?? "" }]} hit={m.t < ar ? br + 12 : ar + 12} />
    </Stage>
  );
};
export default West;
