// Spec: "but with none of those faults, for at most {fact2}. So how do you read a rolling ball with nothing rubbing on
// it?"
// Apple's brief as a blueprint pinned on a drafting board in the dark studio: three faults drawn big on it, each named
// (pink eraser crumbs, a skid streak with the old mouse at its end, a contact disk with its brushes). "none": a red cross
// strikes the first, then the second... "faults": the third. "most" (close on the tag): the price tag stamps onto the
// sheet with the figure. "So": the old mouse on the ledge is lifted away. "how": the answer box at the foot lights.
// "read" (medium on the box): a steel ball rolls across it under a "?". "rubbing": a pair of brushes reaches for the
// ball and is crossed out.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, chrome, ContactDisk, copper, EraserCrumbs, FigLabel3D, Focus, glow, LabMouse, Label3D, mat, TECH } from "../../three/index";
import { Ask, BOARD, camKeys, Cross, k01, keys, q, RecTag, SHEET, SHEET_AT, StudioStage } from "./props";

type Params = { fig?: { max?: string } };

const S = SHEET_AT;
const row = (i: number): [number, number, number] => [S[0] - 1.1, S[1] + 2.6 - i * 1.5, S[2] + 0.06];
const LINE = "#cfe3ff";

const Spec: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const none = m.at("none", 11);
  const faults = m.at("faults", 26);
  const most = m.at("most", 47);
  const so = m.at("so", 100);
  const how = m.at("how", 106);
  const read = m.at("read", 118);
  const rubbing = m.at("rubbing", 164);
  const crossAt = [none, Math.round((none + faults) / 2), faults];
  const box: [number, number, number] = [S[0], S[1] - 2.55, S[2] + 0.06];
  // the ball rolls in from the left, slows under the "?" and keeps turning
  const ballX = keys(f, [[read - 4, box[0] - 2.2], [read + 26, box[0] - 0.2], [rubbing + 24, box[0] + 0.5]], Easing.out(Easing.cubic));
  const reach = k01(f, rubbing - 8, 12);
  const oldOut = k01(f, so - 4, 18);
  const stamp = k01(f, most - 2, 7, Easing.out(Easing.back(2)));
  const slide = k01(f, 0, 30) * 1.2;
  const g = (o: number) => glow(LINE, q(o));
  return (
    <StudioStage f={f} overlay={<RecTag />} motes={[0, 4, 0]}>
      <Camera3D keys={camKeys(p, BOARD)} seed="v2422-spec" drift={0.004} />
      <Focus at={f < most ? S : f < read ? [S[0] + 1.5, S[1] - 1.0, S[2]] : box} range={4} />
      {/* the drafting board, its ledge, and the blueprint pinned on it */}
      <mesh position={[S[0], S[1], S[2] - 0.08]} material={mat("clay", "#3a3127", { roughness: 0.7 })} castShadow receiveShadow><boxGeometry args={[SHEET.w + 1.2, SHEET.h + 1.2, 0.12]} /></mesh>
      <mesh position={[S[0], S[1] - SHEET.h / 2 - 0.7, S[2] + 0.4]} material={mat("clay", "#6b4a30", { roughness: 0.6 })} castShadow receiveShadow><boxGeometry args={[SHEET.w + 1.2, 0.14, 0.9]} /></mesh>
      <mesh position={[S[0], S[1], S[2] + 0.01]} material={mat("clay", "#173a6e", { roughness: 0.85 })} receiveShadow><planeGeometry args={[SHEET.w, SHEET.h]} /></mesh>
      {/* the blueprint's border, title bar and faint grid */}
      {[[0, SHEET.h / 2 - 0.2, SHEET.w - 0.4, 0.03], [0, -SHEET.h / 2 + 0.2, SHEET.w - 0.4, 0.03], [0, SHEET.h / 2 - 0.75, SHEET.w - 0.4, 0.02]].map(([x, y, w, h], i) => (
        <mesh key={`h${i}`} position={[S[0] + x!, S[1] + y!, S[2] + 0.03]} material={g(0.7)} userData={{ noClip: true }}><planeGeometry args={[w!, h!]} /></mesh>
      ))}
      {[-1, 1].map((sd) => <mesh key={`v${sd}`} position={[S[0] + sd * (SHEET.w / 2 - 0.2), S[1], S[2] + 0.03]} material={g(0.7)} userData={{ noClip: true }}><planeGeometry args={[0.03, SHEET.h - 0.4]} /></mesh>)}
      {Array.from({ length: 9 }, (_, i) => <mesh key={`gx${i}`} position={[S[0] - SHEET.w / 2 + 0.6 * (i + 1) + 0.2, S[1], S[2] + 0.02]} material={g(0.12)} userData={{ noClip: true }}><planeGeometry args={[0.012, SHEET.h - 0.4]} /></mesh>)}
      <Label3D at={[S[0] - 2.4, S[1] + SHEET.h / 2 - 0.48, S[2] + 0.05]} offset={[0, 0, 0.05]} text="APPLE'S BRIEF" start={0} px={60} color={TECH.white} />
      {/* fault 1: a pile of pink eraser crumbs */}
      <group position={row(0)} rotation-x={Math.PI / 2}><EraserCrumbs k={1} n={18} spread={[22, 8]} at={[0, 0, 0]} seed="spec" scale={1.6} /></group>
      {/* fault 2: a skid streak with the old mouse at its end */}
      {[-0.12, 0.12].map((dy) => <mesh key={dy} position={[row(1)[0] - 0.5 + slide / 2, row(1)[1] + dy - 0.2, row(1)[2]]} material={g(0.75)} userData={{ noClip: true }}><planeGeometry args={[0.4 + slide, 0.05]} /></mesh>)}
      <LabMouse position={[row(1)[0] + 0.35 + slide, row(1)[1] - 0.45, row(1)[2] + 0.3]} rotation-x={0.5} rotation-y={-0.5} scale={0.3} see={0} />
      {/* fault 3: the old contact disk and its brushes */}
      <group position={row(2)} scale={0.05}><ContactDisk angle={f * 0.08} wear={k01(f, faults, 20)} seed="spec" /></group>
      <Label3D at={[row(0)[0] + 1.1, row(0)[1], row(0)[2]]} offset={[0.5, 0, 0.05]} text="JAMS" start={0} px={58} color="#ff9fb0" />
      <Label3D at={[row(1)[0] + 1.9, row(1)[1], row(1)[2]]} offset={[0.3, 0, 0.05]} text="SLIDES" start={0} px={58} color={TECH.white} />
      <Label3D at={[row(2)[0] + 1.1, row(2)[1], row(2)[2]]} offset={[0.5, 0, 0.05]} text="WEARS OUT" start={0} px={58} color="#ffc08a" />
      {[0, 1, 2].map((i) => <Cross key={i} at={[row(i)[0] + 0.5, row(i)[1], row(i)[2] + 0.12]} s={1.25} k={k01(f, crossAt[i]!, 8)} />)}
      {/* the price tag stamped on the sheet */}
      {stamp > 0.02 && (
        <group position={[S[0] + 1.5, S[1] - 1.25, S[2] + 0.07 + 0.6 * (1 - Math.min(1, stamp))]} rotation-z={-0.08} scale={Math.max(0.2, 1.25 - 0.25 * stamp)}>
          <mesh material={mat("clay", "#0d1424", { roughness: 0.7 })}><boxGeometry args={[2.3, 1.25, 0.03]} /></mesh>
          <mesh position={[0, 0, -0.005]} material={glow(TECH.amber, 0.9)} userData={{ noClip: true }}><boxGeometry args={[2.42, 1.37, 0.02]} /></mesh>
        </group>
      )}
      {fig.max && <FigLabel3D fig={fig.max} caption="at most" at={[S[0] + 1.5, S[1] - 1.2, S[2] + 0.22]} start={most} count={12} px={120} height={0.85} color={TECH.amber} />}
      {/* the empty box for the answer, a steel ball rolling across it, brushes reaching for it */}
      <mesh position={box} material={glow(TECH.cyan, q(0.25 + 0.7 * k01(f, how, 8)))} userData={{ noClip: true }}><ringGeometry args={[1.45, 1.52, 4, 1, Math.PI / 4]} /></mesh>
      {f >= read - 4 && <mesh position={[ballX, box[1] - 0.25, box[2] + 0.5]} rotation-z={-(ballX - box[0]) / 0.45} material={chrome("#c9ced5")} castShadow><sphereGeometry args={[0.45, 32, 20]} /></mesh>}
      {f >= rubbing - 10 && [-0.22, 0.22].map((x) => <mesh key={x} position={[ballX + x, box[1] + 0.95 - 0.5 * reach, box[2] + 0.5]} rotation-z={x * 0.6} material={copper("#e0a868")}><boxGeometry args={[0.12, 0.7, 0.05]} /></mesh>)}
      <Cross at={[ballX, box[1] + 0.6, box[2] + 0.6]} s={1} k={k01(f, rubbing + 8, 10)} />
      <Ask at={[box[0], box[1] + 0.95, box[2] + 0.4]} start={read} px={130} />
      {/* the old mouse on the ledge, lifted away on "So" */}
      {oldOut < 0.98 && <LabMouse position={[S[0] - 1.4, S[1] - SHEET.h / 2 - 0.63 + 5 * oldOut, S[2] + 0.5]} rotation-y={0.3} see={0.2} f={f} hit={[none, faults]} />}
    </StudioStage>
  );
};
export default Spec;
