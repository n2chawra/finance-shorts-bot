// Hook: "मेसी का अर्जेंटीना भारत पर, कितना ढकेगा?" Frame 0: Argentina in its flag is already rising out of the sea
// under India's official map at true scale (see-through, so India's states show under it), its north tip coming up over
// Keralam. It lifts on its shadow and sways on "मेसी", its name tag drops onto it on "अर्जेंटीना", India's border traces
// saffron on "भारत" as the camera opens to all of India, it drops onto the peninsula on "पर", and on "ढकेगा" it nudges
// up while the empty land tube's level sloshes and its "?" bounces. Messi's cue: a football drops onto Argentina on
// "मेसी" and bounces on it (squashing on each landing), then pops away as the camera opens on "भारत". On "ढकेगा" a dark
// Argentina-shaped shadow slides up over India from it, toward where it would lie, and fades: the question, drawn.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Ring } from "../../flat/life";
import { Lift } from "../../flat/map";
import { ARG_LON, Argentina, F, Football, IndiaView, KERALAM, LAT, Meter, OnMap, Rim, SKY, TUBE, Tag, lerpFrame } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const me = m.at("h0", 12), ar = m.at("h1", 28), bh = m.at("h2", 44), pr = m.at("h4", 55), dh = m.at("h3", 78);
  const frame = lerpFrame(F.hook, F.india, m.lerp([bh - 4, bh + 22], [0, 1]));
  // rising from frame 0 (overshoot on "मेसी"), a sway while it hangs, down onto the peninsula on "पर", nudged up on "ढकेगा"
  const rise = m.pop(0, 9, 90);
  const lat = LAT.hook - 3.2 + 3.2 * rise + 0.6 * Math.sin(m.t / 11) * (1 - m.lerp([pr - 2, pr + 6], [0, 1]))
    - 0.9 * m.lerp([pr - 2, pr + 6], [0, 1]) + 1.1 * m.pop(dh - 2, 9, 140);
  const lift = 0.5 + 0.5 * m.lerp([me - 2, me + 8], [0, 1]) - 0.85 * m.lerp([pr - 2, pr + 6], [0, 1]) + 0.4 * m.pulse(dh + 4, 10);
  const slosh = 0.12 * m.pop(dh - 2, 6, 120) * Math.max(0, 1 - (m.t - dh) / 30) * Math.abs(Math.sin((m.t - dh) / 3));
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.04 + m.wave(80, 0.01) + 0.03 * m.pulse(me + 2, 8) + 0.025 * m.pulse(pr + 2, 8)}>
        <IndiaView frame={frame} t={m.t}>
          <Rim k={m.lerp([bh, bh + 22], [0, 1])} />
          {(() => {
            const g = m.lerp([dh - 4, dh + 16], [0, 1]), fade = 1 - m.lerp([dh + 14, m.end], [0, 0.6]);
            return g > 0 ? (
              <g opacity={0.32 * fade}>
                <Lift name="Argentina" to={[ARG_LON, lat + (LAT.laid - 4 - lat) * g]} k={1} fill="#1b2733" sx={1.06} />
              </g>
            ) : null;
          })()}
          <Argentina lat={lat} lift={lift} o={1} hit={ar + 2} />
          {/* its shadow lands on Keralam on "पर" */}
          <OnMap at={KERALAM}>{(x, y) => <Ring x={x} y={y} r={60} ry={40} k={m.lerp([pr, pr + 3], [0, 1]) * (1 - m.lerp([pr + 10, pr + 22], [0, 1]))} color="#ffffff" width={8} glow={false} />}</OnMap>
          <OnMap at={[ARG_LON + 1.5, lat + 2]}>{(x, y) => {
            const since = m.t - (me - 8);
            if (since < 0) return null;
            const ph = since * 0.2, dec = Math.exp(-since * 0.045);
            const hgt = 300 * Math.abs(Math.cos(ph)) * dec;
            const near = Math.max(0, 1 - Math.abs(Math.sin(ph + Math.PI / 2)) * 6) * dec;
            const gone = m.lerp([bh + 6, bh + 14], [1, 0]);
            return <Football x={x + since * 1.2} y={y - 70 - hgt} r={52 * (0.4 + 0.6 * gone)} rot={since * 9} squash={near} o={gone} />;
          }}</OnMap>
          <OnMap at={[71.5, lat + 4]}>{(x, y) => <Tag x={x} y={y - (1 - Math.min(1, m.pop(ar, 10))) * 120} k={m.pop(ar, 10)} text="अर्जेंटीना" bg={SKY} size={60} />}</OnMap>
          <OnMap at={[79.5, 23]}>{(x, y) => <Tag x={x} y={y} k={m.pop(bh + 2, 10)} text="भारत" bg="#e0812f" fg="#ffffff" size={60} />}</OnMap>
        </IndiaView>
        <Meter id="land" x={TUBE.land} k={m.pop(0, 12, 120)} level={slosh} t={m.t} label="ज़मीन" q={1} hit={dh + 2} />
      </View>
    </Stage>
  );
};
export default Hook;
