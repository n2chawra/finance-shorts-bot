// Hall: "पर बाहर हॉल में, एक साथ {fact4} लोग बैठे हैं,"  A plain cut to the langar's dining hall (the source line
// prints here, the first beat with a fact). "बाहर": long rows of people sit cross-legged on the jute mats, steel thalis in
// front of them, eating. "हॉल": medium on the aisle: sevadars walk the rows with buckets of dal and baskets of rotis, and
// the basket in front is nearly empty (turn). "बैठे": the camera pulls back and up down the hall: the rows go on past the
// marble pillars, and a board on a pillar drops into place showing how many sit at once (params.fig.seated).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion, SourceLine } from "../../flat/kit";
import { Board, LangarWorld, LG, Pour, Sevadar, hallRows, k01, rowSeats } from "./langarset";
import { SunWorld } from "./plusset";
import { A, Hall as HallPlace, SEATS_PILLAR, onPillar, poseOf, shot } from "./shots";

type Params = { fig?: { seated?: string } };
const ROWS = hallRows();
// the thali the ladle pours into on "साथ": the front row's seat nearest x = 3.7
const SEAT = rowSeats(ROWS[0]!).reduce((a, b) => (Math.abs(b - 3.7) < Math.abs(a - 3.7) ? b : a), 0);

/** the arriving view is lit from behind the camera (the gold in the sun); the rest is the langar's own light */
const World: React.FC<React.ComponentProps<typeof SunWorld>> = ({ sun, ...q }) => (sun ? <SunWorld sun={sun} {...q} /> : <LangarWorld {...q} />);

const Hall: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = 30 + f / 30;
  const fig = (p.beat.params as Params).fig ?? {};
  const hall = m.at("हॉल", 24);
  const saath = Math.max(m.at("साथ", 46), hall + 8);
  const baithe = Math.max(m.at("बैठे", 70), saath + 8);
  // arriving (to "हॉल"): down the aisle between the rows and out through the open arcade to the Harmandir Sahib on its
  // sarovar, the camera easing forward; then the hall's own shots
  const arrive = poseOf(A.temple!, 1 - 0.0004 * Math.min(f, hall));
  const pose = f < hall ? { ...arrive, pos: [arrive.pos[0], arrive.pos[1], arrive.pos[2]] as typeof arrive.pos } : shot(p, f, ["hallIn", "sevadar", "hallLong"]);
  const board = onPillar(SEATS_PILLAR);
  return (
    <World f={f} pose={pose} focus={f >= hall && f < baithe ? A.sevadar!.look : null} sun={f < hall ? [40, 26, 12] : undefined} overlay={<SourceLine p={p} y={1290} />}>
      <HallPlace t={t} rows={ROWS}>
        {/* the sevadar with the nearly empty basket, walking the pillar aisle */}
        <Sevadar feet={[3.3 + 0.02 * f, 0, LG.pillarZ(0)]} yaw={0} carry="basket" fill={0.12} walk={f / 15} shirt="#f4f1e8" cover="#e8891c" />
        <Sevadar feet={[6.8 - 0.018 * f, 0, (LG.rowZ(0) + LG.backZ - LG.wallT) / 2 + 0.2]} yaw={Math.PI} carry="bucket" fill={0.6} walk={f / 15 + 0.4} shirt="#2c4fa3" cover="#f4f1e8" />
        <Sevadar feet={[1.2 + 0.016 * f, 0, LG.pillarZ(1)]} yaw={0} carry="basket" fill={0.8} walk={f / 16 + 0.2} shirt="#e9e2cf" cover="#d8507a" dupatta />
        <Sevadar feet={[5.6 - 0.012 * f, 0, LG.pillarZ(2) - 0.1]} yaw={Math.PI} carry="bucket" fill={0.5} walk={f / 17 + 0.7} shirt="#7a2a3a" cover="#e8c21c" />
        {/* "साथ": a sevadar bends over the front row and pours dal from his ladle into a thali */}
        <Sevadar feet={[SEAT + 0.05, 0, LG.rowZ(0) + 1.0]} yaw={Math.PI / 2} carry="bucket" fill={0.7} lean={0.3} f={f} hit={saath} shirt="#f4f1e8" cover="#3f7a3c" />
        <Pour from={[SEAT + 0.02, 0.62, LG.rowZ(0) + 0.6]} to={[SEAT - 0.07, 0.035, LG.rowZ(0) + 0.39]} f={f} hit={saath} len={26} />
        <Board at={board} label="एक साथ" value={countText(fig.seated ?? "", k01(f, saath, 30))} sub="लोग" w={1.1} tilt={0.3} k={k01(f, saath - 6, 14)} f={f} hit={saath + 30} />
      </HallPlace>
    </World>
  );
};
export default Hall;
