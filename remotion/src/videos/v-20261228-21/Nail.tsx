// Nail: "But a nail through a cable floods it with current at once,"
// A bedroom wall at night (10 cm units), a framed picture waiting on the bed's headboard. "nail": a hand swings a
// hammer and drives a picture nail into the plaster. "cable": close on the nail as the plaster round it opens: its
// point has gone through the cable stapled across the stud behind, touching both wires inside. "floods": a white-hot
// flash where the wires touch and a bright surge races back along the cable toward the panel. "once": the camera pulls
// back as the whole cable floods with light in one go.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, mat, plastic, type CamAnchor, type V3, type WordCam } from "../../three/index";
import { BevelGeometry } from "../../three/Bevel";
import { Hammer, Hand3D, HouseCable, Nail as NailPin } from "../../three/HomeWiring";
import { Sparks3D } from "../../three/Motor";
import { camKeys, Flash, IllTag, k01, pulse, RoomStage } from "./props";

const AT: V3 = [1, 11, 0];
/** the cable from the nail toward the panel (u = 0 at the nail, so the surge leaves from it), and its stub the other way */
const CABLE: V3[] = [[AT[0], 11, -0.45], [-3, 11, -0.45], [-8, 11, -0.45], [-13, 11.6, -0.45], [-19, 13.5, -0.45]];
const STUB: V3[] = [[9, 11, -0.45], [5, 11, -0.45], [AT[0], 11, -0.45]];
const A: Record<string, CamAnchor> = {
  /** the wall from the side, so the hammer's swing reads in profile and the nail goes into the plaster */
  side: { look: [AT[0] + 0.8, AT[1] - 1.2, 1.6], dir: [1, 0.16, 0.22], d: 11 },
  /** close and from above right into the opened plaster: the nail's shank through the jacket, between and into both wires */
  pierce: { look: [AT[0] - 0.15, AT[1], -0.35], dir: [0.62, 0.42, 1], d: 3.6 },
  /** the same size, panned along the cable toward the panel as the surge runs */
  run: { look: [AT[0] - 2.6, AT[1] + 0.05, -0.45], dir: [0.62, 0.42, 1], d: 3.6 },
  /** the wall, the cable running off toward the panel */
  wall: { look: [-2, 10.5, 0], dir: [0.4, 0.15, 1], d: 15 },
};
/** in profile on the swing; a cut on "cable" close into the opened plaster (the nail through the cable); a pan at the
 * same size along the cable on "floods" with the surge; back out to the whole cable on "once" */
const CAMS: WordCam[] = [{ sec: 0, size: "medium", on: "side" }, { at: "cable", size: "medium", on: "pierce", move: "cut" }, { at: "floods", size: "medium", on: "run" }, { at: "once", size: "wide", on: "wall" }];

const Nail: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const nail = m.at("nail", 3);
  const cable = m.at("cable", 20);
  const floods = m.at("floods", 45);
  const once = m.at("once", 75);
  // three blows: the last one on "nail" drives it home
  const blows = [nail - 16, nail - 7, nail + 2];
  const swing = Math.max(0, ...blows.map((b) => (f < b ? 1 - k01(f, b - 7, 7, (t) => t * t) : k01(f, b, 6))));
  const depth = blows.filter((b) => f >= b).length / 3;
  const gone = k01(f, nail + 8, 14);
  const cut = k01(f, cable - 2, 12);
  const surge = f < floods ? -1 : 0.02 + 0.98 * k01(f, floods, 26, (t) => t);
  const flood = k01(f, once - 2, 8);
  const zap = pulse(f, floods + 1, 6);
  return (
    <RoomStage f={f} wall="#c9b9a0" hole={[-2.4, 9.2, 4.4, 12.8]} cut={cut} lamp={0.9} overlay={<><IllTag /><Flash k={0.55 * zap} /></>}>
      <Camera3D keys={camKeys(p, A, CAMS)} seed="v2821-nail" />
      <Focus at={f < cable ? AT : f < floods + 6 ? A.pierce!.look : f < once ? A.run!.look : A.wall!.look} range={f < cable ? 3.5 : f < once ? 1.4 : 10} />
      {/* the bed's headboard under the wall, a framed picture leaning on it */}
      <mesh position={[-2, 3, 1.2]} material={plastic("#4a3426")} castShadow receiveShadow><BevelGeometry args={[16, 6, 0.8]} radius={0.2} /></mesh>
      <group position={[-5, 6.8, 1.4]} rotation-x={-0.12}>
        <mesh material={plastic("#2b2420")} castShadow><BevelGeometry args={[4.4, 3.4, 0.3]} radius={0.1} /></mesh>
        <mesh position={[0, 0, 0.17]} material={mat("clay", "#d9cdb5")}><planeGeometry args={[3.6, 2.6]} /></mesh>
        <mesh position={[-0.6, -0.3, 0.18]} material={mat("clay", "#6f8b9c")}><circleGeometry args={[0.8, 24]} /></mesh>
      </group>
      <group position={AT} scale={[2.6, 2.6, 1]}>
        <NailPin len={0.62} out={0.62 - 0.52 * depth} lit={k01(f, floods - 2, 4) * (1 - k01(f, once + 20, 20))} f={f} hit={[nail, floods]} />
      </group>
      {gone < 1 && <group position={[AT[0] + 4 * gone, AT[1] - 2 * gone, 0.62 - 0.52 * depth + 0.02 + 6 * gone]} scale={4}>
        <Hammer swing={f > nail + 4 ? Math.min(1, k01(f, nail + 4, 8)) : swing} rotation-z={0.2 + 0.5 * gone}>
          <Hand3D grip={1} scale={0.36} rotation-x={Math.PI / 2} rotation-z={Math.PI} sleeve="#3b3a36" />
        </Hammer>
      </group>}
      <HouseCable pts={CABLE} r={0.2} cut={cut * 0.9} surge={surge} trail={f >= floods ? 1 : 0} wiresLit={k01(f, floods, 4)} flood={0.55 * flood} f={f} hit={[cable, floods, once]} />
      <HouseCable pts={STUB} r={0.2} cut={cut * 0.9} wiresLit={0.6 * k01(f, floods, 4)} flood={0.55 * flood} f={f} />
      {/* the short: sparks thrown out where the nail's shank joins the two wires, a small white-hot core */}
      <Sparks3D at={[AT[0], AT[1], -0.3]} dir={[0.2, 0.5, 1]} k={k01(f, floods - 1, 3) * (1 - k01(f, floods + 18, 10))} f={f} seed="v2821-nail" n={22} reach={0.9} />
      {zap > 0.02 && <mesh position={[AT[0], AT[1], -0.36]} material={glow("#fff6d8", Math.round(zap * 10) / 10)} userData={{ noClip: true }}><sphereGeometry args={[0.07 + 0.08 * zap, 16, 12]} /></mesh>}
    </RoomStage>
  );
};
export default Nail;
