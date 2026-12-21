// Count: "और ऐसी रियासतें, पूरे उपमहाद्वीप में लगभग {fact1} थीं!" One slow eased pull-back from Rajasthan's patchwork to all
// of India's official map; on "रियासतें" crowns start dropping onto the rest of India, west to east, each landing with a
// bounce; on "पूरे" they rain over the whole map and a counter board drops in; on "उपमहाद्वीप" the sheet yellows into an
// old map; on "लगभग" the board lands on the count (params.fig) and punches; on "थीं" every crown hops. (Crowns picture
// "many", never the count.)
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { At, Board, C, CROWN_S, Crown, Crowns, MapBeat, Patchwork, RIYASAT, figOf, mix, raj } from "./props";

const Count: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = figOf(p);
  const a = m.at("aur", 9), r = m.at("riyasat", 29), po = m.at("poore", 57), up = m.at("upm", 67), lg = m.at("thi", 93), en = m.at("end", 138);
  const zoom = m.lerp([a - 3, a + 70], [0, 1]);
  return (
    <MapBeat p={p} source sheet={mix("#efe5cf", "#e3cd9a", m.lerp([up, up + 24], [0, 1]))} keys={[[0, { c: [74.2, 26.1], ppd: 118 }], ["aur", C.full, 70]]}
      states={() => ({ Rajasthan: raj({ lift: 0.2 }) })}
      over={() => <Board x={540} y={430} label="रियासतें" value={m.t >= lg ? (fig.n ?? "") : m.t >= po + 4 ? countText(fig.n ?? "", 0.92 * m.lerp([po + 4, lg], [0, 1])) : ""} k={m.pop(po)} hit={lg + 2} w={560} />}>
      {() => (
        <g>
          <Patchwork dy={-0.2 * 16} fx={() => ({ edge: 1 - 0.5 * zoom })} />
          {RIYASAT.map((rs, i) => (
            <At key={rs.n} at={rs.at}>{(x, y) => <Crown x={x} y={y - 3} s={CROWN_S[i]! * (1.45 - 0.95 * zoom)} k={1} seed={i} hop={en + (i % 6)} />}</At>
          ))}
          <Crowns state="India" cell={[150, 150]} s={0.78} k={(i, n) => m.pop(r + (i / n) * (up + 14 - r), 9, 150)} drop={90}
            hit={(i) => (i % 2 ? en + (i % 6) : lg + (i % 10))} skip={(pt) => pt[0] > 69 && pt[0] < 78.4 && pt[1] > 23 && pt[1] < 30.2} />
        </g>
      )}
    </MapBeat>
  );
};
export default Count;
