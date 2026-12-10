// Falls (3D, payoff): the drained lake bed at the edge where the canal meets it. The canal's water turns round
// on "canal", runs the wrong way into the hole on "backwards", tips over the lip on "hole" and pours down the mud wall
// as a waterfall on "waterfall" (spray at its foot, the height plate counting), the crater starting to fill;
// NO ONE KILLED types on the plate on "died" as the camera pulls back wide.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Camera3D, cue, DisasterStage, Focus, LAKE, LakeBed, Shore, Waterfall, Whirlpool, type CamKey, type V3 } from "../../three/index";
import { Chip, figOf, GREEN, ICE, moments, Over, Readout, StampHtml } from "./ui";

type Pose = { pos: V3; look: V3; fov: number };
const DROP = 4.2;
const LIP_X = -LAKE.R + 0.35;
const WIDE: Pose = { pos: [-4, 2.4, 8.5], look: [-15.5, -1.2, 0], fov: 46 };
const MED: Pose = { pos: [-6.5, -0.8, 4.5], look: [-15.7, -2.0, 0], fov: 46 };
const CLOSE: Pose = { pos: [-9.5, -1.6, 2.6], look: [-15.7, -2.2, 0], fov: 46 };
const k = (a: Pose, f: number): CamKey => ({ f, pos: a.pos, look: a.look, fov: a.fov });

const Falls: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);
  const flow = 0.5 + 0.5 * cue(t, e("canal"), 14);
  const over = cue(t, e("hole"), 16);
  const fall = cue(t, e("hole"), 16);
  const fill = cue(t, e("waterfall"), Math.max(30, end - e("waterfall")), (x) => x);
  const mc = Math.min(e("canal"), 40);
  const keys = [k(WIDE, 0), k(WIDE, mc - 3), k(WIDE, e("hole") - 3), k(MED, e("hole") + 12), k(MED, e("waterfall") - 3), k(CLOSE, e("waterfall") + 12), k(CLOSE, e("And") - 3), k(WIDE, e("And") + 18), k(WIDE, end + 10)];
  const fig = (n: string) => figOf(p, n);
  return (
    <DisasterStage look="crossSection" floor={false} dof={0.4} shadowBox={18} light={1}
      backdrop={{ top: "#61788f", bottom: "#d8c69c" }} fog={{ color: "#cbbf9e", near: 24, far: 75 }} vignette={0.35} bloom={0.4}
      overlay={
        <Over t={t}>
          <Chip t={t} at={e("backwards")} text="CANAL · RUNNING BACKWARDS" top={300} size={44} color={ICE} border={ICE} />
          <Readout x={70} y={400} label="WATERFALL · FEET" k={cue(t, e("hole"), 8)} value={countText(fig("falls"), cue(t, e("hole") + 4, Math.max(8, m.at("a", e("waterfall") - 14) + 8 - e("hole") - 4), (x) => x))} color={ICE} t={t} hit={e("waterfall")} />
          {t >= e("And") && <StampHtml t={t} at={e("And")} text="NO ONE KILLED" x={120} y={680} size={76} color={GREEN} rot={-5} />}
        </Over>
      }>
      <Camera3D keys={keys} frame={t} drift={0.02} />
      <Focus at={[LIP_X, -1.5, 0]} range={14} />
      <directionalLight position={[8, 14, 6]} intensity={1.2} color="#fff1d6" castShadow />
      <ambientLight intensity={0.7} color="#c8cdd2" />
      <hemisphereLight args={["#bcd2e6", "#5a4a36", 0.35]} />
      <Shore seed="peigneur-falls" trees={60} />
      {/* the mine's lift headframe on the shore, its cage up and empty: the miners already out */}
      <group position={[LIP_X - 3, 0.15, -4]}>
        {[-0.6, 0.6].map((x, i) => <mesh key={i} position={[x, 1.6, 0]} rotation-z={x > 0 ? 0.12 : -0.12} castShadow><boxGeometry args={[0.18, 3.3, 0.18]} /><meshStandardMaterial color="#5a5f66" roughness={0.6} metalness={0.5} /></mesh>)}
        <mesh position={[0, 3.3, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[0.45, 0.07, 8, 24]} /><meshStandardMaterial color="#c9a23a" metalness={0.5} roughness={0.4} /></mesh>
        <mesh position={[0, 0.6, 0]}><boxGeometry args={[0.8, 1.1, 0.8]} /><meshStandardMaterial color="#c9a23a" wireframe /></mesh>
      </group>
      {/* the drained bed far below the old shore, and its mud wall */}
      <LakeBed crater={1} y={-DROP + 0.4} />
      <mesh position={[0, -DROP / 2 + 0.1, 0]}>
        <cylinderGeometry args={[LAKE.R - 0.1, LAKE.R - 0.1, DROP, 96, 6, true]} />
        <meshStandardMaterial color="#6a563c" roughness={1} side={2} />
      </mesh>
      {/* the water starting to fill the crater */}
      <Whirlpool frame={t} funnel={0} swirl={0.15} y={-DROP + 0.2 + 1.2 * fill} radius={LAKE.R - 1.0} color="#7a7152" />
      {/* the canal across the shore, its water running toward the lake */}
      <mesh position={[LIP_X - 9, 0.14, 0]}><boxGeometry args={[18, 0.06, 2.2]} /><meshStandardMaterial color="#4a5a3c" roughness={1} /></mesh>
      <mesh position={[LIP_X - 9, 0.19, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[18, 1.8]} />
        <meshStandardMaterial color="#7d8a7a" roughness={0.25} metalness={0.1} />
      </mesh>
      {/* flow streaks on the canal: they slide toward the lip once it runs backwards */}
      {Array.from({ length: 12 }, (_, i) => {
        const u = ((i / 12 + t * 0.012 * flow) % 1);
        return (
          <mesh key={i} position={[LIP_X - 17 + u * 17, 0.2, ((i * 37) % 7) / 7 * 1.4 - 0.7]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[0.9, 0.06]} />
            <meshBasicMaterial color="#eef0e6" transparent opacity={0.7 * flow} />
          </mesh>
        );
      })}
      <Waterfall frame={t} at={[LIP_X, 0.18, 0]} height={DROP * fall + 0.01} width={1.7 * (0.4 + 0.6 * over)} k={over > 0.05 ? 1 : 0} rotY={Math.PI / 2} />
    </DisasterStage>
  );
};
export default Falls;
