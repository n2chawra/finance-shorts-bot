// Hulls: "बीच में स्टील की मोटी, बंद नली है, जहाँ लोग रहते हैं,"
// Under the surface beside the floating boat. "बीच": the near half of the hull slides away from the middle out to both
// ends. "स्टील": close on the thick round steel wall in red section and its ring frames. "बंद": along the tube to its
// dished forward bulkhead, closing it off from the bow. "लोग": the lights come up: dry decks, bunks, sailors at the
// consoles.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AirLine, boatPt, camPath, Crew, k01, Kalvari, SeaWorld, SK, type BoatPose } from "./seaset";

const Hulls: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = f / 30;
  const beech = m.at("बीच", 9);
  const steel = Math.max(m.at("स्टील", 25), beech + 10);
  const band = Math.max(m.at("बंद", 49), steel + 12);
  const log = Math.max(m.at("लोग", 81), band + 12);
  // a cutaway just under the surface, the tanks still full of air (the diagram before the dive)
  const boat: BoatPose = { dive: 1, deep: 1 };
  const P = (q: [number, number, number]) => boatPt(q, boat);
  const wall = P([5.5, 0.9, 0]), dish = P([21.6, 3.1, 0]), room = P([6, 3.0, -0.6]);
  const cam = camPath(f, [
    SK(0, [19, -9.5, 15], [6, -6.5, 0], 40),
    SK(steel, [wall[0] + 7, wall[1] + 3.4, 10.5], [wall[0] - 0.5, wall[1] + 1.6, 0], 38, 14),
    SK(band, [dish[0] - 7.5, dish[1] + 1.6, 11], [dish[0] - 0.5, dish[1] - 0.2, 0], 40, 18),
    SK(log, [room[0] + 2.5, room[1] + 1.6, 11.5], room, 40, 18),
  ], 20, 0, m.end);
  const cut = k01(f, beech, 22);
  const light = 0.2 + 0.8 * k01(f, log, 10);
  return (
    <SeaWorld f={f} pose={cam} depth={8}>
      <Kalvari pose={boat} f={f} hit={band} cut={cut} light={light} t={t}>
        {light > 0.3 && <Crew t={t} walk={k01(f, log, m.end - log)} />}
        {/* "स्टील": warm light runs along the thick steel wall's cut edges, top and bottom, from the middle out to both
            bulkheads, so the closed tube reads as one piece; it fades as the lights come up inside */}
        {[[3.1 + 2.98, 1], [3.1 - 2.98, 1], [3.1 + 2.98, -1], [3.1 - 2.98, -1]].map(([y, dir], i) => (
          <AirLine key={i} pts={dir! > 0 ? [[4, y!, 0.06], [21.4, y!, 0.06]] : [[4, y!, 0.06], [-13.9, y!, 0.06]]} t={(f - steel) / 30} k={k01(f, steel - 2, 8) * (1 - k01(f, log, 14))}
            n={34} speed={11} size={0.26} seed={90 + i} color="#ff8a4c" />
        ))}
      </Kalvari>
    </SeaWorld>
  );
};
export default Hulls;
