// "भारत में {fact1} हाई कोर्ट हैं, पर गोवा का हाई कोर्ट है, बॉम्बे हाई कोर्ट।" A court count board stamps on the sea
// beside Goa on "भारत" and pulses on "हैं"; the camera drifts up the coast on "पर"; Goa pulses and a dashed line starts
// from it on "गोवा"; on "बॉम्बे" a big court with its sign rises at Mumbai as the line reaches it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { StateTag, type StateFx } from "../../flat/india";
import { AT, CountBoard, Court, Dash, F, GOA, GOA_C, MapView, OnMap, lerpFrame } from "./props";

type Params = { fig?: { courts?: string } };

const Bombay: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const bh = m.at("bharat", 2), hn = m.at("hain", 26), pr = m.at("par", 34), go = m.at("goa", 42), bo = m.at("bombay", 62);
  const frame = lerpFrame(F.goa, F.konkan, m.lerp([pr, bo + 10], [0, 1]));
  const states: Record<string, StateFx> = { [GOA]: { fill: GOA_C, lift: 0.4 + 0.4 * m.pulse(go + 2, 12) } };
  return (
    <Stage p={p} bg="#17324a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <OnMap at={AT.goa!}>{(gx, gy) => (
            <OnMap at={AT.mumbai!}>{(mx, my) => <Dash x1={gx} y1={gy} x2={mx} y2={my + 20} k={m.lerp([go, bo + 4], [0, 1])} />}</OnMap>
          )}</OnMap>
          <OnMap at={AT.mumbai!}>{(x, y) => <Court x={Math.max(x + 60, 300)} y={y + 30} k={m.pop(bo, 14)} s={0.95} lit={m.lerp([bo + 8, bo + 16], [0, 1])} sign="बॉम्बे हाई कोर्ट" />}</OnMap>
          <StateTag state={GOA} at={AT.goa} k={1} size={56} dy={-80} bg={GOA_C} />
        </MapView>
      </View>
      <CountBoard x={720} y={1150} k={m.pop(bh, 12) * (1 + 0.1 * m.pulse(hn, 10))} label="हाई कोर्ट" value={fg?.courts ?? ""} fill="#1f3a5a" />
      <SourceLine p={p} />
    </Stage>
  );
};

export default Bombay;
