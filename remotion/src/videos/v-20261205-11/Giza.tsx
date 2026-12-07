// "How sharp is that edge? Even the pyramids of Giza stand right where the green ends and the sand begins." Close on the
// valley's west edge at Giza: the camera glides along the line where green meets sand; three pyramids rise out of the
// sand; GIZA writes on; the fields beside them glow; a bright line draws along the edge; the sand flashes; a camel
// walks off into the desert.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, Limb, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Camel, Dunes, EG_FILL, GIZA, Green, Map, On, Pyramid, River, Sea, SEA, VALLEY } from "./props";

const Giza: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sh = m.at("sharp", 2), py = m.at("pyramids", 30), gz = m.at("giza", 44), gr = m.at("green", 62), en = m.at("ends", 74), sa = m.at("sand", 92), be = m.at("begins", 104);
  const f = { center: [31.0 + m.lerp([sh, py], [0.25, 0]), 29.9 + m.lerp([sh, py], [-0.5, 0])] as [number, number], scale: 46000 * (m.t > en ? Math.pow(36000 / 46000, m.lerp([en, en + 20], [0, 1])) : 1) };
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={{ Egypt: { fill: EG_FILL, k: 1 } }}>
          <Sea />
          <Dunes t={m.t} />
          <Green k={1} d={1} w={260} glow={0.7 * m.pulse(gr, 18)} />
          <River path={VALLEY} k={1} w={26} t={m.t} />
          <On at={GIZA} draw={(x, y) => (
            <g transform={`translate(${x - 260},${y + 60})`}>
              <Pyramid x={-330} y={0} s={220} k={m.lerp([py, py + 12], [0, 1])} />
              <Pyramid x={-120} y={-30} s={300} k={m.lerp([py + 5, py + 17], [0, 1])} />
              <Pyramid x={50} y={40} s={180} k={m.lerp([py + 10, py + 22], [0, 1])} />
              <Limb a={[218, -420]} b={[218, 420]} w={14 * m.lerp([en, en + 10], [0, 1])} color="#ffe066" sw={0} />
              <Camel x={-250 - m.lerp([be, m.end], [0, 200])} y={200} s={130} t={m.t} dir={-1} />
            </g>
          )} />
          <MapLabel at={[GIZA[0] - 0.12, GIZA[1] + 0.12]} text="GIZA" size={60} k={m.pop(gz)} hit={gz} />
        </Map>
      </View>
      <Flash k={m.pulse(sa + 2, 8) * 0.18} color="#ffe6a0" />
    </Stage>
  );
};
export default Giza;
