// Payoff: "और रोज़ {fact2} से {fact3} लोगों में, एक थाली खाली नहीं रहती।"  A plain cut to the hall from high up: row after
// row eating. "रोज़": a board on a pillar drops into place with the day's range of people (params.fig.low, .high).
// "लोगों": medium: a sevadar walks down the front row with a basket, dropping a roti onto every thali as he passes.
// "थाली": close: a child holds up a steel thali, a puffed roti lands on it, and every plate along the row is full.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Board, FlyRoti, LG, LangarWorld, SeatedPerson, Sevadar, dinerLook, hallRows, k01, lerp, rowSeats, type V3 } from "./langarset";
import { A, DAY_PILLAR, Hall, onPillar, shot } from "./shots";

type Params = { fig?: { low?: string; high?: string } };
const KID_X = 0.3;
const KID = (() => { for (let i = 0; i < 300; i++) if (dinerLook(`kid${i}`).child) return `kid${i}`; return "kid0"; })();

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = 60 + f / 30;
  const fig = (p.beat.params as Params).fig ?? {};
  const roz = m.at("रोज़", 4);
  const log = Math.max(m.at("लोगों", 44), roz + 14);
  const thali = Math.max(m.at("थाली", 80), log + 14);
  const pose = shot(p, f, ["hallHigh", "serve", "child"]);
  // the serving sevadar walks along the front row's aisle from "लोगों" and reaches the child on "थाली"
  const sevX = lerp(-2.2, KID_X + 0.15, k01(f, log - 8, thali - log + 4));
  const full = f >= thali + 10;
  const rows = hallRows((i, r) => (i === 0 ? { ...r, rotis: 0, serveTo: full ? 99 : sevX - 0.05, skip: [[KID_X - 0.3, KID_X + 0.3]] } : r));
  const kidLook = dinerLook(KID);
  const kidPlate: V3 = [KID_X, 0.36 * kidLook.s + 0.02, LG.rowZ(0) + 0.34 * kidLook.s];
  const hand: V3 = [sevX + 0.15, 0.85, LG.rowZ(0) + 0.8];
  // the plate just ahead of him gets its roti in flight
  const next = rowSeats(rows[0]!).find((x) => x > sevX - 0.05);
  const flyK = next !== undefined ? 1 - Math.min(1, (next - sevX + 0.05) / 0.3) : 0;
  const lowV = countText(fig.low ?? "", k01(f, roz, 30)), highV = countText(fig.high ?? "", k01(f, roz, 30));
  return (
    <LangarWorld f={f} pose={pose} focus={f >= thali - 6 ? kidPlate : f >= log ? A.serve!.look : null}>
      <Hall t={t} rows={rows}>
        <Board at={onPillar(DAY_PILLAR)} label="रोज़" value={`${lowV} – ${highV}`} sub="लोग" w={1.15} tilt={0.35} k={k01(f, roz - 4, 14)} f={f} hit={roz + 30} />
        <Sevadar feet={[sevX, 0, LG.rowZ(0) + 0.95]} yaw={Math.PI / 2} carry="basket" fill={0.7} walk={f / 13} serve={0.75} serveAt={hand} shirt="#f4f1e8" cover="#e8891c" />
        {f >= log && f < thali - 10 && next !== undefined && <FlyRoti a={hand} b={[next, 0.05, LG.rowZ(0) + 0.43]} k={flyK} h={0.12} />}
        <SeatedPerson at={[KID_X, 0, LG.rowZ(0)]} seed={KID} hold={k01(f, log + 10, 20)} rotis={f >= thali + 8 ? 1 : 0} t={t} />
        <FlyRoti a={hand} b={kidPlate} k={f >= thali + 8 ? 0 : k01(f, thali - 4, 12)} h={0.18} puff={0.9} />
        {/* the rest of the aisle: a sevadar with a bucket further down */}
        <Sevadar feet={[5.5 - 0.015 * f, 0, LG.pillarZ(1)]} yaw={Math.PI} carry="bucket" fill={0.6} walk={f / 15} shirt="#2c4fa3" cover="#f4f1e8" />
      </Hall>
    </LangarWorld>
  );
};
export default Payoff;
