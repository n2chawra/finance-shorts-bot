// The desert goes back: the US-Mexico border close, arriving on a whip from the far north. On "Next" a gold line runs
// round the Gadsden strip south of Tucson; on "Mexico" Mexico fills with its flag, a Mexican flag pops up on the border
// and the counter calls MEXICO; on "desert" the strip lights sand-gold and the cactus on it sway; on "Arizona" the
// ARIZONA tag shakes as the strip lifts off; on "sold" it slides south into Mexico in Mexico's flag, its price swinging
// on a sign, a dark gap left under Tucson.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Tag, motion } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { MapLabel, MapPin } from "../../flat/map";
import { Realm } from "../../flat/history";
import { SlideRing, ringAt } from "../../flat/slidering";
import { FlagFill } from "../../flat/studied2";
import { MapStage, On, Track, ease, figOf, geoOf } from "./Atlas";
import { Cactus, FLAGS, LOOKS, Pole } from "./props";

const TO: [number, number] = [-110.9, 30.55];

const Gadsden: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const geo = geoOf(p);
  const price = figOf(p).price ?? "";
  const ring = geo.gadsden ?? [];
  const n = m.at("next", 2), mx = m.at("mexico", 14), de = m.at("desert", 36), az = m.at("arizona", 58), so = m.at("sold", 80);
  const lift = m.lerp([az, az + 10], [0, 1]);
  const slide = ease((m.t - so) / 22);
  const mid = ringAt(ring, TO, slide);
  return (
    <MapStage p={p} look={LOOKS.desert} whip={{ at: 8, lon: 1.6 }}>
      <FlagFill name={FLAGS.mexico!.flag!} start={mx} lift={6} />
      <MapLabel at={[-109.4, 29.6]} text="MEXICO" size={62} k={m.pop(mx + 4)} hit={so} />
      {ring.length ? <Track line={[...ring, ring[0]!]} k={m.lerp([n, n + 20], [0, 1], (x) => x)} color="#ffd84a" width={9} glow={0.6} /> : null}
      {ring.length && m.t >= az ? <Realm names={["United States of America"]} within={ring} fill="#5a4630" k={1} opacity={0.75 * lift} /> : null}
      {ring.length ? (
        m.t < az
          ? <Realm names={["United States of America"]} within={ring} fill="#e6b55a" k={m.lerp([de, de + 16], [0, 1])} from={[-106.6, 31.9]} opacity={0.9} hit={de + 14} />
          : <SlideRing ring={ring} to={TO} k={slide} lift={lift} fill="#e6b55a" flag={slide > 0.4 ? FLAGS.mexico!.flag! : undefined} ghost={lift} />
      ) : null}
      <MapPin at={[-110.97, 32.22]} k={m.pop(n + 6) * (1 - m.lerp([so - 4, so + 4], [0, 1]))} hit={az} />
      <MapLabel at={[-110.97, 32.9]} text="TUCSON" size={50} k={m.pop(n + 8)} out={so - 4} />
      <On ll={[-111.9, 34.1]} draw={(x, y) => <Tag x={x - 140} y={y - 44} w={280} h={88} text="ARIZONA" size={54} bg="#ffc43d" k={m.pop(0, 6)} hit={az} out={so + 2} rot={-4} />} />
      <On ll={[-108.8, 31.25]} draw={(x, y) => <Pole x={x} y={y} name="Mexico" k={m.pop(mx)} t={m.t} />} />
      {[[-112.6, 31.7], [-109.6, 31.55], [-111.3, 31.4]].map(([lo, la], i) => {
        const at: [number, number] = [lo! + (mid[0] - ringAt(ring, TO, 0)[0]) * 0, la! + (mid[1] - ringAt(ring, TO, 0)[1])];
        return (
          <On key={i} ll={at} draw={(x, y) => <g transform={`translate(0 ${-lift * 26})`}><Cactus x={x} y={y} s={0.9} t={m.t + i * 20} sway={m.pulse(de + 4 + i * 3, 10)} /></g>} />
        );
      })}
      <On ll={[mid[0] + 0.4, mid[1] - 0.1]} draw={(x, y) => (
        <Sign x={x} y={y - lift * 26} text={price} size={60} pole={130} color="#fff3c4" k={m.pop(so - 2)} hit={so + 18} seed="gprice" />
      )} />
    </MapStage>
  );
};
export default Gadsden;
