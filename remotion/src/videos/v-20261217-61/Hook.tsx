// Hook: "दिल्ली मॉस्को पर, लद्दाख एक राजधानी से ऊपर!" Frame 0 is the loop's last frame: India's official map at home,
// pale paper, Delhi's pin on it, Russia pale to the north, the "काल्पनिक" tag on. "दिल्ली": India brushes saffron and
// lifts off its home with its shadow, Delhi's pin punches. "मॉस्को": Moscow's pin drops, Russia traces gold and flies its
// flag, a gold latitude ring runs east from Moscow over India's north, and a dashed arrow shoots straight up from Delhi
// to that line while India edges north toward it (its home left as a dashed ghost). "लद्दाख": the camera pushes in on
// India's top, a ring loops round Ladakh and its tag drops. "राजधानी": the camera eases back and a capital badge (?)
// drops high in the north. "ऊपर!": a gold arrow shoots from Ladakh up to the badge.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapPin } from "../../flat/map";
import { Alive, ImpactRing, Ring } from "../../flat/life";
import { LatRing } from "../../flat/polar";
import { Arctic, Badge, DELHI, F, GOLD, HOOK_K, Hypo, MOSCOW, Moved, OnMap, RUS, TIP, Tag, UpArrow, lerpFrame, moved } from "./props";

const smooth = (x: number) => x * x * (3 - 2 * x);

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const de = m.at("delhi", 12), mo = m.at("moscow", 26), ka = m.at("kashmir", 49), ra = m.at("rajdhani", 70), up = m.at("upar", 90);
  const push = m.lerp([ka - 4, ka + 16], [0, 1], smooth), back = m.lerp([ra - 2, up + 10], [0, 1], smooth);
  const frame = lerpFrame(lerpFrame(F.hook, F.hookLad, push), F.hookEnd, back);
  const paint = m.lerp([de, de + 10], [0, 1]);
  const lift = m.lerp([de + 2, de + 14], [0, 1]);
  const k = HOOK_K * m.lerp([mo + 6, ka], [0, 1], smooth);
  const ring = m.lerp([mo + 4, mo + 34], [0, 0.4]);
  const arrow = m.lerp([mo + 6, mo + 18], [0, 1], (x) => 1 - (1 - x) ** 3) * (1 - m.lerp([ra - 4, ra + 6], [0, 1]));
  return (
    <Stage p={p} bg="#2a5677" vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008) + 0.025 * m.pulse(up + 4, 10)}>
        <Arctic frame={frame} home={1} colors={{ Russia: { fill: RUS, k: m.lerp([mo, mo + 12], [0, 1]), trace: m.lerp([mo, mo + 26], [0, 1]), traceColor: GOLD } }}>
          <LatRing lat={55.75} from={37.62} k={ring} color={GOLD} width={11} />
          {paint > 0 ? <Moved k={k} lift={lift} o={paint} ghost={m.lerp([mo + 6, mo + 16], [0, 0.9])} edge={m.lerp([ka, ka + 10], [0, 0.8])} /> : null}
          <OnMap at={moved(DELHI, k)}>{(x, y) => (
            <OnMap at={[DELHI[0], 55.75]}>{(_x2, y2) => (
              <g>
                <UpArrow x={x} y0={y - 30} y1={y2 + 30} k={arrow} t={m.t} color="#ffffff" />
                {m.t >= mo + 16 && m.t < mo + 34 ? <ImpactRing x={x} y={y2} r={90} p={(m.t - mo - 16) / 18} color={GOLD} flat={0.5} width={8} /> : null}
              </g>
            )}</OnMap>
          )}</OnMap>
          <MapPin at={moved(DELHI, k)} k={1} hit={de} color="#e8453c" r={24} />
          <MapPin at={MOSCOW} k={m.pop(mo, 9)} hit={ka} color={GOLD} r={24} />
          <OnMap at={moved(DELHI, k)}>{(x, y) => <Alive x={x + 150} y={y + 70} k={1} hit={de} idle={0.6}><Tag x={x + 150} y={y + 70} k={1} text="दिल्ली" /></Alive>}</OnMap>
          <OnMap at={MOSCOW}>{(x, y) => <Alive x={x + 40} y={y - 90} k={m.pop(mo + 2, 9)} idle={0.6}><Tag x={x + 40} y={y - 90} k={1} text="मॉस्को" bg="#ffffff" size={58} /></Alive>}</OnMap>
          <OnMap at={moved(TIP, k)}>{(x, y) => (
            <g>
              <Ring x={x + 20} y={y + 30} r={120} ry={95} k={m.lerp([ka, ka + 12], [0, 1])} hit={up} color="#ffffff" width={9} />
              <Alive x={x - 250} y={y + 40} k={m.pop(ka + 2, 9)} hit={up} idle={0.6}><Tag x={x - 250} y={y + 40} k={1} text="लद्दाख" bg={GOLD} size={58} /></Alive>
              <UpArrow x={x + 20} y0={y - 70} y1={y - 520} k={m.lerp([up, up + 12], [0, 1], (q) => 1 - (1 - q) ** 3)} t={m.t} />
              <Alive x={x + 20} y={y - 640} k={m.pop(ra, 9)} hit={up} idle={0.8}><Badge x={x + 20} y={y - 640} k={1} t={m.t} mark="?" fill="#2a9d8f" /></Alive>
            </g>
          )}</OnMap>
        </Arctic>
      </View>
      <Hypo t={m.t} />
    </Stage>
  );
};

export default Hook;
