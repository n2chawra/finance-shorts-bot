// NextRow: "और एक पंगत उठी नहीं, कि अगली बैठ गई: तो मशीन रुके कब?"  The same hall (match). "उठी": medium on the
// front row: one stretch of the row stands up and walks out along the aisle carrying their thalis. "अगली": at once the
// next people sit down in their places, and fresh thalis drop onto the mat in front of them. "रुके": a cut back through
// the doorway: the roti line in the kitchen still running, belts never stopping.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Diners, HallSet, LG, LangarWorld, Sevadar, dinerLook, hallRows, k01, lgeo, LM, rowSeats, type Row } from "./langarset";
import { A, Kitchen, poseOf, shot } from "./shots";

const GAP: [number, number] = [1.6, 5.2];

const NextRow: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = 34 + f / 30;
  const uthi = m.at("उठी", 20);
  const agli = Math.max(m.at("अगली", 44), uthi + 12);
  const ruke = Math.max(m.at("रुके", 84), agli + 16);

  if (f >= ruke) {
    // back through the doorway: the line still running
    const base = poseOf(A.door!, 1);
    const k = k01(f, ruke, Math.max(20, m.end - ruke));
    const pose = { pos: [base.pos[0], base.pos[1], base.pos[2] + 0.4 * k] as typeof base.pos, look: base.look, fov: 40 };
    return (
      <LangarWorld f={f} pose={pose}>
        <Kitchen t={t} lt={t + 30} rows={hallRows(undefined, -2.5, 9, 2)} line={{ cut: 0, puff: 1, fill: 0.85 }} />
      </LangarWorld>
    );
  }
  const pose = shot(p, f, ["hallIn2", "row0", "row0b"]);
  const stood = f >= uthi;
  const newSit = k01(f, agli - 2, 10);
  const row0 = (seed: string, extra: Partial<Row>): Row => ({ z: LG.rowZ(0), x0: LG.hall.x0 + 0.9, x1: LG.hall.x1 - 0.9, seed, ...extra });
  // the leaving people: the seats of row 0 inside GAP
  const base = row0("r0", {});
  const leavers = rowSeats(base).map((x, i) => ({ x, i })).filter(({ x }) => x > GAP[0] && x < GAP[1]);
  const rows: Row[] = [
    ...hallRows(undefined, LG.hall.x0 + 0.9, LG.hall.x1 - 0.9).slice(1),
    stood ? row0("r0", { skip: [GAP] }) : base,
    ...(f >= agli - 2 ? [row0("n0", { x0: GAP[0] + 0.05, x1: GAP[1] - 0.05, sit: newSit, plates: k01(f, agli + 6, 8), rotis: 0 })] : []),
  ];
  const g = lgeo();
  return (
    <LangarWorld f={f} pose={pose} focus={f >= uthi ? A.row0!.look : null}>
      <HallSet rows={rows} />
      <Diners rows={rows} t={t} />
      {stood && leavers.map(({ x, i }) => {
        const look = dinerLook(`r0:${i}`);
        const rise = k01(f, uthi, 10);
        const walk = Math.max(0, f - uthi - 8) * 0.03;
        const feet: [number, number, number] = [x + walk, 0, LG.rowZ(0) + 0.15 + 0.5 * k01(f, uthi + 4, 10)];
        // (facing +x, the right hand is on the +z side)
        const hands: [[number, number, number], [number, number, number]] = [[feet[0] + 0.32, 0.95 - 0.45 * (1 - rise), feet[2] + 0.12], [feet[0] + 0.32, 0.95 - 0.45 * (1 - rise), feet[2] - 0.12]];
        return (
          <group key={i}>
            <Sevadar feet={feet} yaw={0} crouch={1 - rise} lean={0.15 + 0.4 * (1 - rise)} hands={hands} walk={walk * 2.5} shirt={look.shirt} cover={look.coverCol} dupatta={look.cover === "dupatta"} />
            <mesh geometry={g.plate} material={LM.steel()} position={[hands[0][0] + 0.02, hands[0][1] + 0.01, feet[2]]} castShadow />
          </group>
        );
      })}
      {/* a sevadar setting the fresh thalis down */}
      <Sevadar feet={[GAP[0] + 0.4 + 0.035 * Math.max(0, f - agli), 0, LG.rowZ(0) + 0.95]} yaw={Math.PI / 2} lean={0.45} crouch={0.2} walk={f / 14} shirt="#2c4fa3" cover="#e8891c" f={f} hit={agli}
        hands={[[GAP[0] + 0.4 + 0.035 * Math.max(0, f - agli) + 0.15, 0.55, LG.rowZ(0) + 0.6], [GAP[0] + 0.4 + 0.035 * Math.max(0, f - agli) - 0.15, 0.55, LG.rowZ(0) + 0.6]]} />
    </LangarWorld>
  );
};
export default NextRow;
