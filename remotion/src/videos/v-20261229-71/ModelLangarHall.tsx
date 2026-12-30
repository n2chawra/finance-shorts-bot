// Turntable: the Golden Temple langar hall, its near-right wall cut away like a model: eight long pangat rows of people
// sitting cross-legged on jute mats (over 200, each with a sculpted face, a tied dastar, a patka, a dupatta over head and
// shoulders or a rumal, kurtas and salwars in many colours), steel thalis with katoris of dal and sabzi or kheer, rotis
// and tumblers, the right hands carrying bites to mouths; marble pillars in rows, a marble floor with joints, beams
// with ceiling fans and tube lights, arched daylit windows along the walls; sevadars walking the aisles with roti
// baskets and baltis of dal with ladles, one serving. In front, the kitchen's hand-rolling table (chaklas, belans,
// a parat of dough balls, flour) and the tawa on its ring burner with a roti puffing.
// Close-ups: a seated row with its thalis, then the hand-rolling table and the tawa.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { ArchWall, Diners, HallSet, Pillar, HandStation, LG, Sevadar, hallRows, type V3 } from "./langarset";

const X0 = -8.6, X1 = 8.6;
const ROWS = hallRows((i, r) => ({ ...r, rotis: i === 1 ? 0 : 1 }), X0 + 0.5, X1 - 0.5, 8);
const PILLARS = [-7.0, -4.2, -1.4, 1.4, 4.2, 7.0];
const Z1 = LG.rowZ(7) - 1.4;
const MID = LG.rowZ(4) - 0.95;
const FRONT = LG.backZ - LG.wallT - 0.25;
const STATION: V3 = [-0.9, 0, -3.1];
const aisle = (i: number) => LG.rowZ(i) + 0.95;

const ModelLangarHall: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = 3 + f / fps;
  const tw: V3 = [STATION[0] + LG.tawa[0] - LG.station.at[0], 0, STATION[2]];
  return (
    <ModelTurntable size={[17.6, 5.4, 18.6]} at={[0, 0, (Z1 + STATION[2] - 0.6) / 2]}
      close={[
        { look: [0.35, 0.5, LG.rowZ(0) - 0.3], from: [1.0, 1.62, LG.rowZ(0) + 1.95] },
        { look: [tw[0] - 0.75, 0.8, STATION[2] - 0.05], from: [tw[0] + 1.05, 1.32, STATION[2] + 1.35] },
      ]}>
      {/* the walls cut away like a model: full height (arched windows along both sides) over the far half, low over the near */}
      <HallSet rows={ROWS} x0={X0} x1={X1} z1={Z1} pillarsX={PILLARS} t={t} walls={false} slab={[LG.backZ - LG.wallT + 0.3, Z1 - 0.3]} />
      {/* the front row of pillars under the roof's open edge, and the beam they carry */}
      {PILLARS.map((x) => <Pillar key={x} at={[x, 0, FRONT]} />)}
      <mesh position={[0, 4.76, FRONT]} castShadow receiveShadow><boxGeometry args={[X1 - X0, 0.32, 0.36]} /><meshStandardMaterial color="#eee6d6" roughness={0.92} /></mesh>
      <ArchWall from={MID} to={Z1} at={X0} alongZ step={3.1} />
      <ArchWall from={MID} to={Z1} at={X1} alongZ flip step={3.1} />
      <ArchWall from={LG.backZ - LG.wallT} to={MID} at={X0} alongZ cut={0.9} />
      <ArchWall from={LG.backZ - LG.wallT} to={MID} at={X1} alongZ flip cut={0.9} />
      <ArchWall from={X0} to={X1} at={Z1} step={3.1} />
      <Diners rows={ROWS} t={t} />
      {/* in close-up 1, behind the front row: a sevadar walking along the second row with a basket, dropping a roti on
          a thali, and one with a balti and ladle */}
      <Sevadar feet={[0.75, 0, LG.pillarZ(0) + 0.1]} yaw={Math.PI} carry="basket" fill={0.75} serve={0.7} serveAt={[0.5, 0.25, LG.rowZ(1) + 0.42]} walk={0.3} shirt="#f4f1e8" cover="#e8891c" />
      <Sevadar feet={[0.05, 0, LG.pillarZ(0) + 0.05]} yaw={0} carry="bucket" fill={0.7} walk={t * 1.6 + 0.2} shirt="#2c4fa3" cover="#f2a11e" />
      {/* sevadars along the rows: baskets of rotis, baltis of dal with ladles, one bending to serve */}
      <Sevadar feet={[-5.5, 0, aisle(0)]} yaw={0} carry="basket" fill={0.8} walk={t * 1.6} shirt="#f4f1e8" cover="#e8891c" />
      <Sevadar feet={[3.2, 0, aisle(0) + 0.1]} yaw={Math.PI} carry="bucket" fill={0.7} walk={t * 1.6 + 0.5} shirt="#f4f1e8" cover="#2c4fa3" />
      <Sevadar feet={[-2.2, 0, aisle(0) + 0.25]} yaw={Math.PI / 2} carry="basket" fill={0.45} serve={0.85} serveAt={[-2.2, 0.32, LG.rowZ(0) + 0.42]} shirt="#e9e2cf" cover="#d8507a" dupatta />
      <Sevadar feet={[5.6, 0, aisle(1)]} yaw={Math.PI} carry="basket" fill={0.6} walk={t * 1.5 + 0.2} shirt="#f4f1e8" cover="#f2a11e" />
      <Sevadar feet={[-4.0, 0, aisle(2)]} yaw={0} carry="bucket" fill={0.5} walk={t * 1.5 + 0.7} shirt="#2c4fa3" cover="#f4f1e8" />
      <Sevadar feet={[0.6, 0, aisle(3)]} yaw={0} carry="basket" fill={0.3} walk={t * 1.4 + 0.3} shirt="#f4f1e8" cover="#3f7a3c" />
      <Sevadar feet={[-6.4, 0, aisle(4)]} yaw={Math.PI} carry="bucket" fill={0.6} walk={t * 1.6 + 0.9} shirt="#7a2a3a" cover="#e8c21c" />
      <Sevadar feet={[3.6, 0, aisle(5)]} yaw={0} carry="basket" fill={0.7} walk={t * 1.5 + 0.1} shirt="#f4f1e8" cover="#e8891c" />
      <HandStation t={t} at={STATION} />
    </ModelTurntable>
  );
};
export default ModelLangarHall;
