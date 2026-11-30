// "नहीं। बांग्लादेश के पार ये फिर भारत में आती है, {fact2} और स्टेट्स में: त्रिपुरा और मिज़ोरम।" The finish flag snaps down on
// "नहीं"; the line runs on east out of Bangladesh on "पार"; India's border flashes as it comes back on "भारत"; a count tag
// pops on "स्टेट्स"; Tripura and Mizoram paint on their names (the line still dips through Bangladesh between them).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { CG, CountBoard, EndFlag, F, GJ, JH, LAT, MP, MZ, MapView, OnMap, RJ, TR, Tags, TropicLine, WB, lerpFrame, paint } from "./props";

type Params = { fig?: { east?: string } };

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const east = (p.beat.params as Params).fig?.east ?? "";
  const nh = m.at("nahin", 2), pr = m.at("paar", 12), bh = m.at("bharat", 24), st = m.at("states", 36), tr = m.at("tripura", 50), mz = m.at("mizoram", 62);
  const head = 90.5 + 0.8 * m.lerp([pr, bh + 6], [0, 1]) + 2.2 * m.lerp([tr - 4, mz + 14], [0, 1]);
  const frame = lerpFrame(F.border, F.ne, m.lerp([pr, pr + 30], [0, 1]));
  const on = [GJ, RJ, MP, CG, JH, WB, ...(m.t >= tr ? [TR] : []), ...(m.t >= mz ? [MZ] : [])];
  const s = paint(on, { [TR]: { paint: m.lerp([tr, tr + 12], [0, 1]), from: [91.4, LAT], lift: 0.45 }, [MZ]: { paint: m.lerp([mz, mz + 12], [0, 1]), from: [92.6, LAT], lift: 0.45 } });
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(bh + 2, 7) + 0.02 * m.pulse(mz + 2, 7)}>
        <MapView frame={frame} states={s} bd={1} bdLift={0.2}>
          <TropicLine head={head} t={m.t} />
          <OnMap at={[91.0, LAT]}>{(x, y) => <EndFlag x={Math.min(x, 860)} y={y} up={1 - m.lerp([nh, nh + 8], [0, 1])} wob={-30 * m.lerp([nh, nh + 8], [0, 1])} />}</OnMap>
          <Tags ks={{ [TR]: m.pop(tr + 2, 12), [MZ]: m.pop(mz + 2, 12) }} size={54} />
        </MapView>
      </View>
      <CountBoard x={700} y={300} k={m.pop(st, 10)} label="और स्टेट" value={east} color="#2f8f5a" pulse={m.pulse(mz + 4, 10)} />
    </Stage>
  );
};

export default Turn;
