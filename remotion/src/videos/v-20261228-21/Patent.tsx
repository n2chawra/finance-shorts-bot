// Patent: "Heinrich Schachtner, at Stotz's company, paired them in one switch in {fact2}."
// A wooden drafting table in a 1920s German workshop at night, a brass lamp over a patent sheet (10 cm units).
// "Heinrich": a hand with a pen inks the outline of a switch on the sheet. "Schachtner": a SCHACHTNER name card slides
// in at the sheet's corner. "Stotz's": a rubber stamp comes down and leaves a red STOTZ mark. "paired": close on the
// drawing as a coil and a bent two-metal strip ink in side by side inside the outline, one latch line joining them.
// "switch": the camera eases back as the drawn switch rises off the paper and becomes the 3D breaker, the year tag from
// params.fig landing on the sheet. The source line shows (the first beat that says the sourced fact).
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, glow, Label3D, mat, Motes, plastic, Stage3D, TECH, type CamAnchor, type V3 } from "../../three/index";
import { BevelGeometry } from "../../three/Bevel";
import { MCBreaker } from "../../three/Breaker";
import { CeilingLamp, Hand3D, PlasterWall } from "../../three/HomeWiring";
import { brushedAluminium, chrome } from "../../three/materials";
import { camKeys, IllTag, k01, lerp } from "./props";

type Params = { fig?: { year?: string } };

/** The sheet lies on the tilted board: sheet coordinates (u across, v up the sheet) → world. */
const TILT = -0.42;
const SHEET: V3 = [0, 8.2, 0];
const sheetPt = (u: number, v: number, lift = 0.02): V3 => [SHEET[0] + u, SHEET[1] + v * Math.cos(TILT) + lift * Math.sin(-TILT), SHEET[2] - v * Math.sin(-TILT) + lift * Math.cos(TILT)];

/** The drawing, in sheet coordinates: the switch's outline, then the coil (zigzag) and the strip (an arc), the latch line. */
const OUTLINE: [number, number][] = [[-1.6, -1.9], [1.2, -1.9], [1.2, -0.8], [1.7, -0.6], [1.7, 0.6], [1.2, 0.8], [1.2, 1.9], [-1.6, 1.9], [-1.6, -1.9]];
const COIL: [number, number][] = Array.from({ length: 13 }, (_, i) => [-0.75 + (i % 2 ? 0.32 : -0.32), 1.4 - i * 0.12]);
const STRIP: [number, number][] = Array.from({ length: 9 }, (_, i) => [0.5 + 0.18 * Math.pow(i / 8, 2), -1.5 + i * 0.16]);
const LATCH: [number, number][] = [[-0.75, -0.1], [0.62, -0.1], [0.62, -0.2]];

/** Ink lines along a polyline, drawn on by k (0..1, by segment). */
const Ink: React.FC<{ pts: [number, number][]; k: number; w?: number; color?: string }> = ({ pts, k, w = 0.045, color = "#1b2433" }) => {
  const n = pts.length - 1;
  const done = k * n;
  const m = mat("clay", color, { roughness: 0.6 });
  return (
    <group>
      {pts.slice(1).map((b, i) => {
        const part = Math.min(1, Math.max(0, done - i));
        if (part <= 0) return null;
        const a = pts[i]!;
        const e: [number, number] = [lerp(a[0], b[0], part), lerp(a[1], b[1], part)];
        const len = Math.hypot(e[0] - a[0], e[1] - a[1]);
        const pa = sheetPt((a[0] + e[0]) / 2, (a[1] + e[1]) / 2, 0.012);
        return (
          <group key={i} position={pa} rotation-x={TILT}>
            <mesh rotation-z={Math.atan2(e[1] - a[1], e[0] - a[0])} material={m}><boxGeometry args={[len + w * 0.6, w, 0.005]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

/** The pen tip's place for a drawing progress k along pts. */
function penAt(pts: [number, number][], k: number): [number, number] {
  const n = pts.length - 1, d = Math.min(n - 0.001, Math.max(0, k * n)), i = Math.floor(d), t = d - i;
  const a = pts[i]!, b = pts[i + 1]!;
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
}

const A: Record<string, CamAnchor> = {
  table: { look: [0.2, 7.6, 0.8], dir: [0.25, 0.75, 1], d: 15 },
  sheet: { look: [0, 8.2, 0.1], dir: [0.12, 0.95, 0.9], d: 10 },
};

const Patent: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const heinrich = m.at("Heinrich", 5);
  const schachtner = m.at("Schachtner", 20);
  const stotz = m.at("Stotz's", 50);
  const paired = m.at("paired", 75);
  const sw = m.at("switch", 110);
  const outlineK = k01(f, heinrich - 2, 40, (t) => t);
  const coilK = k01(f, paired - 2, 16, (t) => t);
  const stripK = k01(f, paired + 12, 14, (t) => t);
  const latchK = k01(f, paired + 24, 8, (t) => t);
  const pen = f < paired - 2 ? penAt(OUTLINE, outlineK) : f < paired + 12 ? penAt(COIL, coilK) : f < paired + 26 ? penAt(STRIP, stripK) : penAt(LATCH, latchK);
  const penLift = f < heinrich - 2 ? 1 : f > paired + 34 ? k01(f, paired + 34, 10) : f > heinrich + 38 && f < paired - 4 ? 0.6 : 0;
  const stampDown = Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - stotz + 6) / 16)) * Math.PI));
  const stamped = f >= stotz + 2;
  const rise = k01(f, sw, 24);
  const penW = sheetPt(pen[0], pen[1], 0.05 + 1.2 * penLift);
  const back = { top: "#2a1f16", bottom: "#0b0806", glow: "rgba(255,190,120,0.10)" };
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={back} floor={false} shadowBox={8} bloom={0.6} dof={0.35} blur={0.5} light={0.75} keyFrom={[-4, 14, 6]} rim="#8fc4ff" threshold={0.9}
        fog={{ color: "#120d0a", near: 25, far: 90 }} overlay={<><IllTag text="RECREATION" /><SourceLine p={p} y={230} /></>}>
        <hemisphereLight args={["#ffe6c8", "#1e1712", 0.4]} />
        {/* the workshop: a brick-red wall, a shelf of rolled drawings, the floor */}
        <group position={[0, 0, -6]}><PlasterWall w={40} h={26} color="#6b4a3a" base={false} /></group>
        <mesh position={[0, 0, 4]} rotation-x={-Math.PI / 2} material={mat("clay", "#3b2a1e", { roughness: 0.85 })} receiveShadow><planeGeometry args={[40, 30]} /></mesh>
        <group position={[-7, 13, -5.4]}>
          <mesh material={plastic("#4a3020")} castShadow receiveShadow><BevelGeometry args={[7, 0.3, 1.2]} radius={0.05} /></mesh>
          {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[-2.6 + i * 1.2, 0.45, 0]} rotation-x={Math.PI / 2} material={mat("clay", i % 2 ? "#e9dfc6" : "#d8cba9")} castShadow><cylinderGeometry args={[0.28, 0.28, 1.1, 16]} /></mesh>)}
        </group>
        {/* the drafting table: legs, the tilted board, the sheet, a T-square, an ink pot */}
        {[[-3.4, -1.4], [3.4, -1.4], [-3.4, 1.6], [3.4, 1.6]].map(([x, z], i) => <mesh key={i} position={[x!, 3.6, z!]} material={plastic("#5a3b26")} castShadow><BevelGeometry args={[0.4, 7.2, 0.4]} radius={0.05} /></mesh>)}
        <group position={[0, 7.9, 0]} rotation-x={TILT}>
          <mesh material={plastic("#7a5235")} castShadow receiveShadow><BevelGeometry args={[8, 5.6, 0.25]} radius={0.05} /></mesh>
          <mesh position={[0, 0.3, 0.135]} material={mat("clay", "#efe6cf", { roughness: 0.95 })} receiveShadow><planeGeometry args={[4.6, 5]} /></mesh>
          <mesh position={[0, -2.55, 0.2]} material={brushedAluminium("#c9b58a")} castShadow><boxGeometry args={[7.6, 0.25, 0.08]} /></mesh>
        </group>
        <mesh position={[3.2, 7.3, 1.6]} material={mat("glass", "#202a3a")} castShadow><cylinderGeometry args={[0.3, 0.35, 0.5, 18]} /></mesh>
        {/* the brass lamp */}
        <group position={[-4.4, 13.8, 0.5]}>
          <mesh position={[0, 0.8, 0]} material={chrome("#c9a060")}><cylinderGeometry args={[0.05, 0.05, 1.6, 8]} /></mesh>
          <group rotation-z={-0.4}><CeilingLamp on={1} power={60} color="#ffcf98" /></group>
        </group>
        {/* the drawing */}
        <Ink pts={OUTLINE} k={outlineK} />
        <Ink pts={COIL} k={coilK} w={0.05} color="#8a4a22" />
        <Ink pts={STRIP} k={stripK} w={0.07} color="#3a4658" />
        <Ink pts={LATCH} k={latchK} w={0.035} />
        {/* the pen in a hand */}
        <group position={[penW[0] + 5 * rise, penW[1] + 1.5 * rise, penW[2] + 3 * rise]} rotation-x={TILT - 0.5}>
          <mesh position={[0, 0.55, 0.15]} rotation-x={0.3} material={plastic("#1b1b1f", true)} castShadow><cylinderGeometry args={[0.06, 0.03, 1.2, 12]} /></mesh>
          <Hand3D position={[0.15, 0.75, 0.55]} rotation-x={-0.9} rotation-z={0.4} scale={0.7} point={0.6} grip={0.6} sleeve="#3b3a36" />
        </group>
        {/* the stamp coming down at the sheet's top right, its red mark after */}
        <group position={sheetPt(1.5, 2.0, 0.1 + 1.4 * (1 - stampDown))} rotation-x={TILT}>
          {(f > stotz - 10 && f < stotz + 22) && (
            <group>
              <mesh position={[0, 0, 0.2]} rotation-x={Math.PI / 2} material={plastic("#3a2a20")} castShadow><cylinderGeometry args={[0.32, 0.4, 0.4, 20]} /></mesh>
              <mesh position={[0, 0, 0.7]} rotation-x={Math.PI / 2} material={plastic("#6a4630")} castShadow><cylinderGeometry args={[0.16, 0.2, 0.7, 16]} /></mesh>
            </group>
          )}
        </group>
        {stamped && <group position={sheetPt(1.5, 2.0, 0.015)} rotation-x={TILT}><mesh material={mat("clay", "#b3261e", { transparent: true, opacity: 0.8 })}><ringGeometry args={[0.28, 0.38, 32]} /></mesh></group>}
        <Label3D at={sheetPt(1.5, 2.0, 0.02)} offset={[0.55, 0.6, 0.2]} text="STOTZ" start={stotz + 2} px={56} color="#ff5a4e" dot={0.02} />
        <Label3D at={sheetPt(-1.45, -1.1, 0.02)} offset={[0.05, 0.1, 0.25]} text="SCHACHTNER" sub="the inventor" start={schachtner} end={sw} px={54} color={TECH.white} dot={0.02} align="left" />
        {/* the drawn switch rises off the sheet as the real breaker */}
        {rise > 0.01 && (
          <group position={sheetPt(0, 0, 0.1 + 2.2 * rise)} rotation-x={TILT * (1 - rise)} rotation-y={-0.3 + 0.3 * rise} scale={0.55 * rise}>
            <MCBreaker open={1} lever={1} bend={0.3} coilLit={0.6} stripLit={0.6} current={0.3} rail={false} f={f} hit={sw + 20} />
            <mesh position={[0, 0, -0.4]} material={glow("#ffd9a0", Math.round((1 - rise) * 10) / 10 || 0.05)}><planeGeometry args={[3, 3.4]} /></mesh>
          </group>
        )}
        {fig.year && <FigLabel3D fig={fig.year} caption="German application" at={sheetPt(-0.9, -2.3, 0.3)} start={sw + 14} count={0} px={96} color={TECH.amber} />}
        <Motes f={f} spec={{ c: [0, 9, 0.5], r0: 1.5, r1: 7, size: 0.03, n: 130, color: "#ffd9a8", seed: "pat-dust" }} />
        <Camera3D keys={camKeys(p, A)} seed="v2821-patent" />
        <Focus at={f < paired ? A.table!.look : A.sheet!.look} range={4} />
      </Stage3D>
    </Freeze>
  );
};
export default Patent;
