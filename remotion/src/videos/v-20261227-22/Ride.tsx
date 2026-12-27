// Ride: "And the paper? It never slides sideways: the ball rides past it, at {fact2} words a minute."
// Top-down over the machine, the carrier gliding along its rail in front of the still paper. "paper": the sheet stands
// still, a line half typed; "never": a ghost of an old sliding carriage shoots sideways and fades; "slides": the
// paper's edge holds against a glowing mark on the scale; "sideways": the carrier glides right, typing; "ball":
// letters print behind it; "rides": close, riding along with it; "past": a speed dial on the cover climbs; "words":
// back out to the line and the dial; "minute": the dial reaches its plate's figure (params.fig.wpm) and the paper
// rolls up one line while the carrier returns left.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, GDial, glow, mat, TECH, type CamAnchor, type V3, type WordCam } from "../../three/index";
import { charCarrierX, Selectric } from "../../three/Selectric";
import { anchors, camKeys, DeskStage, k01, lerp, selectricPoint } from "./props";

type Params = { fig?: { wpm?: string } };

/** The camera (mirrored in script.json params.camera): the still sheet and the line, then from "sideways" one slow
 * glide in that rides along with the carrier to the end (the close push and the pull back each landed as a jump). */
const CAMS: WordCam[] = [{ sec: 0, size: "medium", on: "line" }, { at: "sideways", size: "medium", on: "carrier" }];

const Ride: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const never = m.at("never", 34);
  const slides = m.at("slides", 42);
  const sideways = m.at("sideways", 53);
  const past = m.at("past", 104);
  const minute = m.at("minute", 162);
  const wpm = (p.beat.params as Params).fig?.wpm ?? "";
  const ret = k01(f, minute - 2, 14, Easing.inOut(Easing.cubic));
  const typed = 10 + 50 * k01(f, sideways - 4, minute - sideways, (t) => t);
  const n = Math.floor(typed);
  const cx = lerp(charCarrierX(typed), charCarrierX(0), ret);
  const frac = typed - n;
  const strike = f < minute ? Math.max(0, 1 - Math.abs(frac - 0.5) * 4) : 0;
  const roll = 3 + ret;
  const A: Record<string, CamAnchor> = {
    ...anchors(cx),
    line: { look: [-0.1, 1.3, -0.2], dir: [0.06, 1, 0.28], d: 5.4 },
    // riding along with the carrier (the anchor follows it every frame), the dial on the cover in frame at the end
    carrier: (() => { const b = selectricPoint("ball", { carrierX: cx }); return { look: [b[0] * 0.7 + 0.27, 1.3, -0.25], dir: [0.06, 1, 0.3], d: 4.0 }; })(),
  };
  // the ghost of a sliding carriage: the sheet shoots sideways and fades
  const gK = k01(f, never - 2, 30, Easing.inOut(Easing.cubic));
  const gO = (f >= never - 2 ? 1 : 0) * (1 - k01(f, slides + 14, 12));
  const sheetL = selectricPoint("paper");
  const D: V3 = [1.25, 1.2, 0.2];
  const dial = 0.05 + 0.9 * k01(f, past - 4, minute - past + 4, Easing.inOut(Easing.cubic));
  const edge: V3 = [-1.08, 1.27, -0.745];
  return (
    <DeskStage f={f} overlay={<SourceLine p={p} y={230} />}>
      <Camera3D keys={camKeys(p, A, CAMS, 38, 60)} seed="v2722-ride" />
      <Focus at={A.line!.look} range={3} />
      <Selectric f={f} see={0.35} printed={ret > 0.5 ? 0 : n} lines={ret > 0.5 ? 4 : 3} paperRoll={roll} carrierX={cx} tilt={(n * 7) % 4} rotate={n * 1.9} strike={strike} hit={[sideways, minute]} />
      {gO > 0.02 && (
        <mesh position={[sheetL[0] + 1.2 * gK, sheetL[1] + 0.25, sheetL[2] - 0.15]} rotation-x={-0.5}
          material={mat("white", "#ff8a5c", { transparent: true, opacity: 0.6 * gO, emissive: "#ff8a5c", emissiveIntensity: 0.9, depthWrite: false })}>
          <planeGeometry args={[2.16, 1.0]} />
        </mesh>
      )}
      {f >= slides - 2 && <mesh position={edge} material={glow(TECH.cyan, 1)} userData={{ noClip: true }}><sphereGeometry args={[0.03, 14, 10]} /></mesh>}
      <GDial position={D} rotation-x={-1.0} r={0.24} k={dial} f={f} hit={[past, minute]} color={TECH.amber} />
      <FigLabel3D fig={wpm} caption="WORDS A MINUTE" at={[D[0], D[1] + 0.12, D[2] + 0.32]} start={minute - 10} count={10} px={92} />
    </DeskStage>
  );
};
export default Ride;
