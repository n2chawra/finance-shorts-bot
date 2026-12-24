// Faults: "one that jammed on eraser crumbs, slid on formica and wore its brushes away,"
// The old mouse cut open on a formica desk, eraser crumbs on it. "jammed" (close on the crumbs): crumbs roll in under it
// and its ball stops dead. "crumbs": they pack round the bearings, a red stop ring on them. "slid" (medium, the whole
// mouse): it skids across the shiny formica, the ball not turning. "formica": skid streaks shine on the laminate behind
// it. "wore": inside, the brushes rubbing the disk shrink with each turn. "brushes" (close on them): worn to stubs, dust
// falling.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, EraserCrumbs, FormicaDesk, Focus, glow, Label3D, labPart, LabMouse, MOUSE, mousePt, TECH } from "../../three/index";
import { camKeys, FORM, DeskStage, k01, q, RecTag, Ring } from "./props";

const Faults: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const jammed = m.at("jammed", 12);
  const crumbs = m.at("crumbs", 42);
  const slid = m.at("slid", 62);
  const formica = m.at("formica", 74);
  const wore = m.at("wore", 97);
  const brushes = m.at("brushes", 108);
  const slide = k01(f, slid, 26) * 1.8;
  const ballTurn = f < jammed + 8 ? f * 0.12 : (jammed + 8) * 0.12;
  const wear = k01(f, wore, brushes - wore + 18);
  const diskAngle = f < jammed + 8 ? f * 0.1 : (jammed + 8) * 0.1 + Math.max(0, f - wore) * 0.12;
  const b = labPart("brushes"), bw = mousePt(b[0], b[1], b[2]);
  const ball = labPart("ball"), bb = mousePt(ball[0], ball[1], ball[2]);
  return (
    <DeskStage f={f} overlay={<RecTag />} light={0.66} bloom={0.5}>
      <Camera3D keys={camKeys(p, FORM)} seed="v2422-faults" drift={0.004} />
      <Focus at={f < slid ? [-0.2, 0.3, 0.6] : f < wore ? [0.6, 0.7, 0] : [bw[0] + slide, bw[1], bw[2]]} range={2} />
      <FormicaDesk size={[60, 40]} tint="#a8a196" />
      {/* the crumbs on the desk in front of it, more rolling in on "jammed" */}
      <EraserCrumbs k={0.35 + 0.65 * k01(f, jammed - 6, 26)} n={40} spread={[40, 22]} at={[-10, 0, 26]} seed="desk" />
      <group position={[slide, 0, 0]}>
        <LabMouse see={f < slid ? 0.3 : f < wore ? 0.15 : 0.55} wear={wear} angle={diskAngle} jam={k01(f, jammed, 24)} ballTurn={ballTurn} f={f} hit={[jammed, slid, brushes]} hiBrush={0.9 * k01(f, wore, 8)} />
        <Ring at={[bb[0], bb[1] - 0.25, bb[2]]} r={0.6} k={0.8 * k01(f, crumbs, 8) * (1 - k01(f, slid + 10, 10))} color="#ff3b30" />
      </group>
      {/* skid streaks on the laminate behind the sliding mouse */}
      {[-0.6, 0.6].map((z) => (
        <mesh key={z} position={[slide / 2 - 0.4, 0.004, z]} rotation-x={-Math.PI / 2} material={glow("#ffffff", q(0.45 * k01(f, formica, 8) * (1 - k01(f, wore + 10, 14))))} userData={{ noClip: true }}>
          <planeGeometry args={[Math.max(0.05, slide + 0.6), 0.06]} />
        </mesh>
      ))}
      <Label3D at={[bb[0] - 0.4, 0.2, 1.0]} offset={[-0.4, 0.5, 0.3]} text="ERASER CRUMBS" start={jammed} end={slid} px={58} color="#ff9fb0" />
      <Label3D at={[0.4 + slide, 0.05, 1.3]} offset={[0.1, 0.9, 0.3]} text="FORMICA" start={formica} end={wore} px={58} color={TECH.white} />
      <Label3D at={[bw[0] + slide, bw[1] + 0.1, bw[2]]} offset={[0.4, 0.5, 0.4]} text="BRUSHES" sub="worn away" start={brushes} px={58} color={MOUSE.colors.litA} />
    </DeskStage>
  );
};
export default Faults;
