// Loop: "Crowded or empty: which is yours? Now spot the big one darker than India or China." The camera eases out from
// America over the whole coloured world: on "crowded" the darkest countries stay lit while the rest dims and rings draw
// round the most crowded; on "empty" the palest light instead, rings round them; on "yours" a FIND YOURS glass sweeps
// across the map; on "now" the camera flies back to South Asia; India and China trace round on their words, the
// question mark drops back over the dark country between them, and the camera settles on the hook's first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ring, Stage, View, motion } from "../../flat/kit";
import { BD, DMap, Glass, NEAR, On, QMark, SEA, WORLD, bdDark, camMix, dataOf, type LL, Himalaya } from "./props";

const DARK = ["Bangladesh", "Monaco", "Singapore", "Bahrain", "Malta", "Maldives", "India", "Netherlands", "Belgium", "South Korea", "Japan", "Philippines", "Rwanda", "Lebanon", "Israel", "Haiti", "Burundi", "Sri Lanka"];
const PALE = ["Mongolia", "Australia", "Canada", "Namibia", "Iceland", "Libya", "Russia", "Kazakhstan", "Botswana", "Mauritania", "Guyana", "Suriname"];
const DARK_RINGS: LL[] = [[90.3, 23.8], [127.8, 36.4], [5.3, 52.2], [121.8, 12.9]];
const PALE_RINGS: LL[] = [[103, 46.8], [134, -25.5], [-100, 58], [17.5, -22]];
const EARTH_END = { center: [-80, 33] as LL, scale: 560 };
const CLOSE = { center: [90.0, 24.6] as LL, scale: 3300 };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p);
  const cr = m.at("crowded", 9), em = m.at("empty", 27), yo = m.at("yours", 53), ag = m.at("again", 80), ind = m.at("india", 121), ch = m.at("china", 136);
  const c0 = camMix(EARTH_END, WORLD, m.lerp([0, cr + 14], [0, 1]));
  const c1 = camMix(c0, NEAR, m.lerp([ag - 6, ag + 30], [0, 1]));
  const cam = camMix(c1, CLOSE, m.lerp([ind, m.end], [0, 1]));
  const home = m.t >= ag;
  const focus = m.t < em ? DARK : m.t < ag ? PALE : ["India", "China", "Bangladesh"];
  const dim = m.t < cr ? 0 : m.t < ag ? 0.6 : 0;
  const sweep = m.lerp([yo, ag], [0, 1]);
  const flagged: Record<string, object> = home ? bdDark({ lift: 0.2 }) : {};
  if (m.t >= ind) flagged.India = { fill: "#7e1530", flag: undefined, trace: m.lerp([ind, ind + 14], [0, 1]), traceColor: "#ffffff", k: 1 };
  if (m.t >= ch) flagged.China = { fill: "#d2493a", flag: undefined, trace: m.lerp([ch, ch + 14], [0, 1]), traceColor: "#ffffff", k: 1 };
  const back = m.lerp([ind, m.end], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.04 + m.wave(90, 0.006)}>
        <DMap w={p.tl.width} h={p.tl.height} cam={cam} data={d} focus={focus} dim={dim} hit={m.t < em ? cr : m.t < ag ? em : ind} flagged={flagged}>
          <Himalaya t={m.t} s={0.6 * cam.scale / 3300} />
          {!home ? DARK_RINGS.map((at, i) => <On key={`d${i}`} at={at} draw={(x, y) => <Ring x={x} y={y} r={44} k={m.lerp([cr + i * 3, cr + 10 + i * 3], [0, 1])} out={em} seed={`dr${i}`} color="#ffffff" />} />) : null}
          {!home ? PALE_RINGS.map((at, i) => <On key={`p${i}`} at={at} draw={(x, y) => <Ring x={x} y={y} r={58} k={m.lerp([em + i * 3, em + 10 + i * 3], [0, 1])} out={yo} seed={`pr${i}`} />} />) : null}
          <On at={[-100 + 220 * sweep, 30 - 10 * Math.sin(sweep * Math.PI)]} draw={(x, y) => <Glass x={Math.min(Math.max(x, 200), 760)} y={Math.max(y, 560)} r={110} k={m.pop(yo) * (1 - m.lerp([ag, ag + 10], [0, 1]))} tag="FIND YOURS" />} />
          {home ? <On at={BD} draw={(x, y) => <QMark x={x + 10} y={y - 180 - 150 * back} size={180 + 50 * back} k={m.pop(ch)} t={m.t} />} /> : null}
        </DMap>
      </View>
    </Stage>
  );
};
export default Loop;
