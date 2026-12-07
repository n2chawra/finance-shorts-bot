// Hook: "Half a million people live in Iquitos, and you can't drive there." Iquitos lit alone in the green Amazon
// of northern Peru, its rivers shimmering; Peru's border traces and its flag goes up; the population sign drops in; a
// crowd fills the streets; a car rolls up the road from the south-west and brakes at a red barrier at the jungle's edge.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion , SourceLine } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { AMAZON, Barrier, Car, City, Crowd, IQUITOS, ITAYA, MARANON, Map, NANAY, On, Pole, River, Signpost, Trees, mix, on, type Frame } from "./props";

export const HOOK_WIDE: Frame = on(IQUITOS, 9000, 180);
const HOOK_NEAR: Frame = on(IQUITOS, 12500, 180);
type Params = { fig?: { pop?: string } };

/** the hook's picture, also the loop's last frame */
export const HookMap: React.FC<{ t: number; f: Frame; peru: number; lights: number; name: number; crowd: number; car: number; stop: number; blink: number; flag: number; children?: React.ReactNode }> = ({ t, f, peru, lights, name, crowd, car, stop, blink, flag, children }) => (
  <Map f={f} colors={{ Peru: { fill: "#d91023", k: 0.12 * peru, trace: peru } }}>
    <River pts={AMAZON} t={t} width={16} />
    <River pts={MARANON} t={t} width={12} />
    <River pts={NANAY} t={t} width={9} />
    <River pts={ITAYA} t={t} width={7} />
    <Trees box={[[-74.4, -5.2], [-72.2, -2.6]]} n={70} s={34} t={t} seed="hook" avoid={(x, y) => Math.hypot(x - 540, y - 780) < 230 || y > 1330} />
    <On at={IQUITOS} draw={(x, y) => (
      <g>
        <City x={x} y={y} s={150} lights={lights} t={t} />
        <Crowd x={x} y={y + 20} w={200} s={46} n={14} k={crowd} t={t} />
        <Pole x={x + 190} y={y - 10} flag="Peru" k={flag} t={t} w={130} />
        <Barrier x={x - 250} y={y + 300} s={150} k={1} blink={blink} />
        <Car x={x - 250 - 420 * (1 - car) - 110 - 18 * stop} y={y + 330} s={140} roll={car * 3} rock={Math.sin(stop * Math.PI * 3) * (1 - stop)} />
      </g>
    )} />
    <MapLabel at={[IQUITOS[0], IQUITOS[1] + 0.38]} text="IQUITOS" size={70} k={name} type={name} />
    {children}
  </Map>
);

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const ho = m.at("half", 0), pp = m.at("people", 12), iq = m.at("iquitos", 22), pe = m.at("iquitos", 22) + 6, dr = m.at("drive", 50), th = m.at("there", 60);
  const f = mix(HOOK_WIDE, HOOK_NEAR, m.lerp([pp - 4, pp + 18], [0, 1]) * (1 - m.lerp([dr, dr + 16], [0, 0.85])));
  return (
    <>
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(90, 0.01)} cy={960 + m.wave(120, 6)}>
        <HookMap t={m.t} f={f} peru={m.lerp([pe, pe + 26], [0.25, 1])} lights={m.lerp([iq - 6, iq + 10], [0.5, 1])} name={1}
          crowd={m.lerp([pp - 6, pp + 16], [0, 1])} car={m.lerp([dr - 22, dr + 6], [0, 1])} stop={m.lerp([dr + 4, th + 10], [0, 1])}
          blink={m.t >= dr ? (Math.floor((m.t - dr) / 7) % 2 === 0 ? 1 : 0) : 0} flag={1} />
      </View>
      <Signpost x={690} y={560} w={420} label="POPULATION" text={fig.pop ?? ""} size={64} k={Math.max(0.0001, m.pop(ho - 2, 11))} pulse={m.pulse(pp + 4, 8)} />
    </Stage>
    <SourceLine p={p} />
    </>
  );
};
export default Hook;
