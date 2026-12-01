// Column: a transmission electron microscope, its tall column cut open down its length: the gun on top, the pump on the
// side, copper lens coils, the sample holder, more coils, the detector at the foot. Actions: cut, electron, gun, drop,
// pump, empty, lens, bend, sample, through, detector, hit, hits, image, glowimg, counter, pulse, dim, lamp, stack, spread.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, glow, mat, TECH, type V3 } from "../../three/index";
import { Beam, Coil, Counter, Dots, EBLUE, FloorGrid, LAB, q, Shot, streamPts, useBeat, Words, r01, type Anchor } from "./kit";

const GUN_Y = 8.4, SAMPLE_Y = 4.4, DET_Y = 0.9, R = 1.15;
const COILS = [6.6, 5.8, 3.7, 2.9, 2.1];

const Column: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const cut = has("cut") ? k("cut", 24) : 1;
  const dim = has("dim") ? 1 - 0.5 * k("dim", 14) : 1;
  const lensK = k("lens", 14);
  const stack = has("stack") ? (f - at("stack")) / 7 : -1;
  const coilLit = (i: number) => Math.max(lensK * (i < 2 ? 1 : 0.6), stack >= i ? 1 : 0, k("bend", 14) * 0.7) * dim;
  const gunK = k("gun", 12);
  const pump = has("pump") ? f - at("pump") : 0;
  const det = Math.max(k("detector", 12), k("hits", 10), k("image", 10)) * dim;
  const beamOn = Math.max(k("drop", 10), k("bend", 10), k("through", 10), k("hits", 10), k("electron", 10) * 0.5);
  const pinch = k("bend", 20);
  const spread = Math.max(k("spread", 20), pinch);
  const anchors: Record<string, Anchor> = {
    all: { look: [0, 4.6, 0], dir: [0.55, 0.12, 1], d: 7.5 },
    gun: { look: [0, GUN_Y - 0.2, 0], dir: [0.5, 0.25, 1], d: 3.6 },
    vacuum: { look: [0.8, 6.3, 0], dir: [0.6, 0.2, 1], d: 4.2 },
    lens: { look: [0, 5.6, 0], dir: [0.45, 0.2, 1], d: 3.6 },
    sample: { look: [0, SAMPLE_Y, 0], dir: [0.5, 0.25, 1], d: 3.4 },
    detector: { look: [0, DET_Y + 0.1, 0], dir: [0.3, 0.8, 1], d: 3.4 },
  };
  const pos = (on: string): V3 => on === "gun" ? [0.9, GUN_Y + 0.3, 0.6] : on === "vacuum" ? [2.4, 6.6, 0.3] : on === "lens" ? [1.4, 6.2, 0.6]
    : on === "sample" ? [1.6, SAMPLE_Y + 0.2, 0.5] : [1.2, DET_Y + 0.6, 0.8];
  // the beam's path: wide from the gun, pinched by the top coils onto the sample, spread by the lower coils onto the detector
  const wTop = 0.22 - 0.16 * pinch, wBot = 0.1 + 0.9 * spread;
  const e = has("electron") ? at("electron") : -1;
  const drop = has("drop") ? Math.min(1, (f - at("drop")) / 40) : 0;
  const eY = e >= 0 && f >= e ? (drop > 0 ? GUN_Y - 0.4 - (GUN_Y - DET_Y) * drop : GUN_Y - 0.4) : -99;
  const hitsN = has("hits") ? Math.min(160, Math.max(0, Math.round((f - at("hits")) * 2.2))) : has("hit") && f >= at("hit") ? 1 : 0;
  const img = k("image", 40);
  const spots: V3[] = Array.from({ length: hitsN }, (_, i) => {
    const gx = Math.floor(r01("cx", i) * 7), gz = Math.floor(r01("cz", i) * 7);
    const sx = (gx - 3) * 0.22, sz = (gz - 3) * 0.22;
    const jx = (r01("jx", i) - 0.5) * 0.4 * (1 - img), jz = (r01("jz", i) - 0.5) * 0.4 * (1 - img);
    return [sx + jx, DET_Y + 0.12, sz + jz];
  });
  return (
    <Shot p={p} b={b} anchors={anchors} seed="col" backdrop={LAB} floor="reflect" bloom={1.1} light={0.9}
      dust={{ c: [0, 4, 0], r0: 5, r1: 14, size: 0.14, color: "#8fe8ff" }} fog={{ color: "#020609", near: 14, far: 36 }}>
      <FloorGrid x0={-6} x1={6} z0={-4} z1={4} y={0.0} step={0.6} color="#18303a" o={0.7} />
      {/* base cabinet and the viewing chamber */}
      <Block size={[3.2, 0.5, 2.6]} radius={0.05} material={mat("white", "#cfd6de")} position={[0, 0.25, 0]} />
      <mesh position={[0, DET_Y, 0]} material={mat("glossy", "#10141c")}><boxGeometry args={[1.7, 0.2, 1.7]} /></mesh>
      <mesh position={[0, DET_Y + 0.105, 0]} rotation-x={-Math.PI / 2} material={glow("#3ab8ff", q(0.1 + 0.35 * det))}><planeGeometry args={[1.6, 1.6]} /></mesh>
      <Dots pts={spots} color={k("glowimg", 10) > 0.5 ? TECH.white : "#bfe8ff"} size={img > 0.5 ? 0.17 : 0.1} />
      <Counter fig={b.fig.mag} at={[0, DET_Y - 0.05, 0.9]} start={at("counter", 1e9)} h={0.3} />
      {/* the column: the back half always, the front half slides away */}
      <mesh position={[0, 4.7, 0]} material={mat("white", "#dfe4ea", { side: 2 })} rotation-y={Math.PI}><cylinderGeometry args={[R, R, 7.4, 40, 1, true, 0, Math.PI]} /></mesh>
      {cut < 0.98 && <mesh position={[0, 4.7, 2.2 * cut]} material={mat("white", "#dfe4ea", { side: 2, transparent: cut > 0.02, opacity: q(1 - cut) })}><cylinderGeometry args={[R, R, 7.4, 40, 1, true, 0, Math.PI]} /></mesh>}
      {[1.15, 4.0, 8.3].map((y, i) => <mesh key={i} position={[0, y, 0]} rotation-x={Math.PI / 2} material={mat("brushed", "#9aa3ad")}><torusGeometry args={[R + 0.02, 0.06, 8, 40]} /></mesh>)}
      {/* the gun: a high-voltage tank on top and a tip inside */}
      <mesh position={[0, GUN_Y + 0.9, 0]} material={mat("white", "#e6eaef")}><cylinderGeometry args={[0.8, 1.0, 1.4, 32]} /></mesh>
      <mesh position={[0, GUN_Y - 0.1, 0]} rotation-x={Math.PI} material={mat("brushed", "#c0c6cf")}><coneGeometry args={[0.12, 0.6, 16]} /></mesh>
      {gunK > 0.02 && <mesh position={[0, GUN_Y - 0.45, 0]} material={glow(EBLUE, q(0.5 + 0.5 * gunK))}><sphereGeometry args={[0.1, 12, 8]} /></mesh>}
      {/* the lens coils and the sample holder */}
      {COILS.map((y, i) => <Coil key={i} position={[0, y, 0]} r={0.75} h={0.42} turns={6} cut={1} lit={coilLit(i)} />)}
      <mesh position={[-1.6, SAMPLE_Y, 0]} rotation-z={Math.PI / 2} material={mat("brushed", "#b9bfca")}><cylinderGeometry args={[0.07, 0.07, 3.2, 12]} /></mesh>
      <mesh position={[0, SAMPLE_Y, 0]} rotation-x={-Math.PI / 2} material={glow(TECH.amber, q(0.25 + 0.6 * k("sample", 12) * dim))}><circleGeometry args={[0.22, 24]} /></mesh>
      {/* the pump on the side */}
      <group position={[R + 0.7, 6.3, 0]}>
        <mesh rotation-z={Math.PI / 2} material={mat("brushed", "#7d8794")}><cylinderGeometry args={[0.5, 0.5, 1.0, 24]} /></mesh>
        <group position={[0.52, 0, 0]} rotation-x={pump * 0.35}>
          {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} rotation-x={(i * Math.PI) / 3} position={[0, 0.2, 0]} material={mat("brushed", "#d5dbe3")}><boxGeometry args={[0.04, 0.4, 0.12]} /></mesh>)}
        </group>
        <mesh position={[-0.55, 0, 0]} rotation-z={Math.PI / 2} material={mat("brushed", "#7d8794")}><cylinderGeometry args={[0.18, 0.18, 0.4, 12]} /></mesh>
        {has("pump") && <mesh position={[0, 0.6, 0]} material={glow(TECH.lime, q(0.5 + 0.4 * Math.sin(f * 0.3)))}><sphereGeometry args={[0.06, 10, 8]} /></mesh>}
      </group>
      {has("empty") && f >= at("empty") && <mesh position={[0, 6.2, 0.05]} material={glow("#7fd0ff", q(0.12 * k("empty", 20)))}><cylinderGeometry args={[R * 0.9, R * 0.9, 2.6, 24, 1, true]} /></mesh>}
      {/* the beam */}
      {beamOn > 0.02 && (
        <group>
          <Beam a={[0, GUN_Y - 0.45, 0]} b={[0, 6.0, 0]} r={wTop} color={EBLUE} o={0.35 * beamOn * dim} />
          <Beam a={[0, 6.0, 0]} b={[0, SAMPLE_Y, 0]} r={Math.max(0.03, wTop * 0.4)} color={EBLUE} o={0.5 * beamOn * dim} />
          <Beam a={[0, SAMPLE_Y, 0]} b={[0, 2.4, 0]} r={0.05 + 0.25 * spread} color={EBLUE} o={0.3 * beamOn * dim} />
          <Beam a={[0, 2.4, 0]} b={[0, DET_Y + 0.12, 0]} r={wBot * 0.75} color={EBLUE} o={0.25 * beamOn * dim} />
          <Dots pts={streamPts([0, GUN_Y - 0.45, 0], [0, DET_Y + 0.12, 0], f, 26, 0.012, 0.15, "cb")} color={EBLUE} size={0.12} />
        </group>
      )}
      {eY > -50 && <mesh position={[0, eY, 0.05]} material={glow(TECH.white, 1)}><sphereGeometry args={[0.13, 14, 10]} /></mesh>}
      {/* a desk lamp beside the column: light, the other way of looking */}
      {has("lamp") && (
        <group position={[-3.2, 0, 1]}>
          <mesh position={[0, 1, 0]} material={mat("brushed", "#3a3f48")}><cylinderGeometry args={[0.05, 0.05, 2, 10]} /></mesh>
          <mesh position={[0, 0.05, 0]} material={mat("brushed", "#3a3f48")}><cylinderGeometry args={[0.4, 0.45, 0.1, 20]} /></mesh>
          <mesh position={[0.2, 2.05, 0]} rotation-z={-0.6} material={mat("brushed", "#c9a24a")}><coneGeometry args={[0.35, 0.5, 20, 1, true]} /></mesh>
          <mesh position={[0.3, 1.9, 0]} material={glow("#ffd36b", q(0.3 + 0.7 * k("lamp", 8)))}><sphereGeometry args={[0.13, 12, 10]} /></mesh>
          {k("lamp", 8) > 0.1 && <pointLight position={[0.4, 1.7, 0.2]} intensity={6 * k("lamp", 8)} distance={7} color="#ffcf7a" />}
        </group>
      )}
      {(has("pulse") && f >= at("pulse")) && <mesh position={[0, DET_Y - 0.05, 0.93]} material={glow(TECH.amber, q(0.4 * Math.max(0, 1 - (f - at("pulse")) / 16)))}><planeGeometry args={[1.4, 0.4]} /></mesh>}
      <Words b={b} pos={pos} px={46} />
    </Shot>
  );
};
export default Column;
