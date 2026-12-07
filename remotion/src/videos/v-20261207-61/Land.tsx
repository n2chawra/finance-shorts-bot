// "ज़मीन में ऑस्ट्रेलिया, भारत से {arc_ratio} बड़ा है।" A square-km grid sweeps over Australia on "ज़मीन", its tag bobs on its
// name, the camera pulls back to take in India's smaller grid on "भारत", and the area signboard drops between them on "बड़ा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion } from "../../flat/kit";
import { StateUnion } from "../../flat/india";
import { FlagPin, AUS, Board, GridDefs, NightWorld, NIGHT, OnMap, SAFFRON, STATES, Tag, W } from "./props";

type Params = { fig?: { ratio?: string } };

const Land: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ratio = (p.beat.params as Params).fig?.ratio ?? "";
  const zm = m.at("zameen", 2), au = m.at("aus", 10), bh = m.at("bharat", 22), bd = m.at("bada", 30);
  const back = m.lerp([bh - 4, bh + 18], [0, 1]);
  const to = { center: [W.both.center[0] + 4, W.both.center[1] - 4], scale: W.both.scale * 1.05 };
  const center: [number, number] = [W.aus.center[0] + (to.center[0]! - W.aus.center[0]) * back, W.aus.center[1] + (to.center[1]! - W.aus.center[1]) * back];
  const scale = W.aus.scale + (to.scale - W.aus.scale) * back;
  const gridIn = m.lerp([zm, zm + 16], [0, 1]);
  return (
    <Stage p={p} bg={NIGHT} vignette={0.4} defs={<><GridDefs id="v61ga" color={AUS} line="#ffb59c" /><GridDefs id="v61gi" color={SAFFRON} line="#fff0c2" /></>}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.04 * m.pulse(bd + 2, 8)}>
        <NightWorld t={m.t} center={center} scale={scale}
          aus={{ fill: gridIn > 0.5 ? "url(#v61ga)" : AUS, lift: 0.2 + 0.5 * m.pulse(au + 3, 12), trace: gridIn }}>
          <StateUnion names={STATES} fill="url(#v61gi)" k={m.lerp([bh - 6, bh + 10], [0.35, 1])} lift={0.5 * m.pulse(bh + 4, 12)} />
          <OnMap at={[134, -22]}>{(x, y) => <Tag x={x} y={y - 30 + m.wave(50, 5)} k={1 + 0.25 * m.pulse(au + 3, 10)} text="ऑस्ट्रेलिया" size={56} />}</OnMap>
          <OnMap at={[146, -31]}>{(x, y) => <FlagPin name="Australia" x={x} y={y} k={m.pop(au, 10)} w={130} />}</OnMap>
          <OnMap at={[77, 13]}>{(x, y) => <FlagPin name="India" x={x} y={y} k={m.pop(bh, 10)} w={110} />}</OnMap>
          <OnMap at={[79, 23]}>{(x, y) => <Tag x={x} y={y - 40} k={m.pop(bh, 10)} text="भारत" size={56} bg={SAFFRON} />}</OnMap>
        </NightWorld>
      </View>
      <Alive x={540} y={330} hit={bd + 10}><Board x={540} y={330} k={m.pop(bd, 10)} label="ज़मीन" value={ratio} bg="#7a2a1d" w={560} pulse={m.pulse(bd + 8, 10)} /></Alive>
    </Stage>
  );
};

export default Land;
