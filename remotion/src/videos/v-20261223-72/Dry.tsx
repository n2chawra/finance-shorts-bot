// Dry: "तली सूख गई, और उस पर पत्थर-मिट्टी का {fact1} मीटर ऊँचा बांध उठा।"
// "तली": between the small dams the last water slides off the bed; "सूख": the gravel bed lies bare, boulders showing;
// "उस": the camera comes down as dump trucks drive onto the dry bed; "का": they tip their boulders, a brown clay strip
// laid down the middle; then the dam rises layer by layer, the camera pulling back and up as it climbs: rock
// shoulders either side of the clay, seen in section; "मीटर": its height on a board riding the rising crest.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, Cofferdam, DumpTruck, Gorge, K, k01, motion, Spray, Tag, TehriDam, TehriScale, TehriWorld, TH, Water, damDownX, damUpX } from "./props";
import { Portals, S } from "./shots";

type Params = { fig?: { height?: string } };

const Dry: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const height = (p.beat.params as Params).fig?.height ?? "";
  const tali = m.at("तली", 9);
  const us = m.at("उस", 38);
  const ka = m.at("का", 62);
  const meter = m.at("मीटर", 115);
  const end = p.beat.frames;
  // layer by layer: six lifts, each rising quickly as the trucks tip, then a pause while the next lift is spread
  const L = 6, span = Math.max(40, end - ka - 12), tt = Math.min(0.9999, Math.max(0, (f - (ka + 6)) / span));
  const lift = Math.floor(tt * L), fr = tt * L - lift;
  const k = 0.012 + 0.988 * Math.pow(Math.min(1, (lift + k01(fr * 100, 0, 62)) / L), 1.6);
  const reTip = lift >= 1 ? Math.sin(Math.PI * Math.min(1, Math.max(0, (fr - 0.35) / 0.6))) : 0;
  const top = TH.H * k;
  const pose = camPath(f, [
    K(0, [430, 60, 20], [0, 0, 0], 48),
    K(us - 8, [250, 28, 20], [40, 8, 0], 46, 26),
    K(ka + 10, [620, 390, 250], [0, 110, 0], 50, Math.max(50, end - ka - 14)),
  ], 22, 0, 156);
  const trucks: [number, number][] = [[120, -18], [50, 14], [-30, -6], [160, 16], [10, -26]];
  void damUpX; void damDownX;
  const yaw = Math.atan2(620, 250);
  return (
    <TehriWorld f={f} look={pose.look} shadowBox={pose.pos[1] > 120 ? 40 : 12} sun={[6, 16, 30]} exposure={1.1}>
      <CamNow pose={pose} />
      <TehriScale>
        <Gorge />
        <Cofferdam x={TH.cofUp} k={1} />
        <Cofferdam x={TH.cofDown} k={1} />
        <Portals />
        <Water f={f} x0={-1700} x1={TH.cofUp - 85} level={10} flow={0.02} />
        <Water f={f} x0={TH.cofUp + 85} x1={TH.cofDown - 85} level={0.5 - 3.5 * k01(f, tali - 4, 26)} k={1 - k01(f, tali + 14, 16)} flow={0.03} />
        <TehriDam k={k} cut={1} />
        {f >= us - 6 && trucks.map(([x, z], i) => {
          const drive = k01(f, us - 6 + i * 4, 22);
          return <DumpTruck key={i} at={[x + 90 * (1 - drive), top, z]} rot={Math.PI} roll={-(90 * (1 - drive)) / 1.6} tip={Math.max(k01(f, ka - 6 + i * 4, 12) * (1 - k01(f, ka + 18 + i * 4, 14)), 0.85 * reTip)} load={lift >= 1 ? 1 - 0.8 * reTip : 1 - k01(f, ka + 2 + i * 4, 10)} s={1.6} />;
        })}
        {trucks.map(([x, z], i) => <Spray key={`d${i}`} f={f} at={[x + 11, top + 1, z]} hit={ka + 2 + i * 4} s={1.4} len={36} color="#a8906e" />)}
      </TehriScale>
      <Tag at={S([0, top + 34, 0])} w={4} ry={yaw} text={`${height} मीटर`} bg="#7a4a2c" f={f} hit={meter} />
    </TehriWorld>
  );
};
export default Dry;
