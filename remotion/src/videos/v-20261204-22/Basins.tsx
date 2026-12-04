// Basins: "So the newer, wider locks catch it: side basins beside each chamber save {fact4} percent to use again."
// A newer, wider chamber with three terraced basins along its side (wide). "newer": it slides into view; "wider": its
// width brackets out; "catch": as it drains, water runs into the pipes; "basins" (medium): the basins fill one after
// another; "chamber": its level drops; "save": a gauge counts up to the figure; "again" (close): the basins pour back.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, FigLabel3D, Label3D, LOCK, LockFlight, SaveBasins, Stage3D, TECH } from "../../three/index";
import { DAWN, FOG, k01, Ship } from "./props";

type Params = { fig?: { reuse?: string } };
const WIDE = 1.7; // the newer chamber drawn this much wider

const Basins: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const newer = m.at("newer", 4);
  const wider = m.at("wider", 10);
  const catchW = m.at("catch", 24);
  const basins = m.at("basins", 40);
  const chamber = m.at("chamber", 56);
  const save = m.at("save", 66);
  const waterW = m.at("water", 80);
  const useW = m.at("use", 88);
  const again = m.at("again", 96);
  const end = Math.max(m.end, again + 24);
  const slide = 1 - k01(f, newer - 6, 16);
  const fill = (k: number) => k01(f, basins + k * 8, 14) * (1 - k01(f, again + k * 4, 16));
  const back = k01(f, again, 20);
  const level = 1 - 0.6 * k01(f, catchW, Math.max(20, chamber + 10 - catchW)) + 0.6 * back;
  const pipe = (k: number) => Math.max(k01(f, catchW + k * 6, 8) * (1 - k01(f, save, 10)), back > 0.05 && back < 0.95 ? 1 : 0);
  const keys = direct({}, [
    { at: 0, move: "push", look: [4.5, 0.6, -2.4], dir: [0.25, 0.75, 0.6], from: 20, to: 18, dur: Math.max(10, basins), fov: 42 },
    { at: basins, move: "push", look: [4.5, 0.6, -3.6], dir: [0.3, 0.6, 0.74], to: 14, dur: Math.max(10, again - basins) },
    { at: again, move: "push", look: [4.5, 0.4, -1.6], dir: [0.35, 0.5, 0.79], to: 10, dur: Math.max(12, end - again) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DAWN} floor={false} bloom={1.1} dof={0} blur={1} shadowBox={30} fog={FOG}>
        <Camera3D keys={keys} seed="v120422-basins" />
        <group position={[slide * 12, 0, 0]}>
          <group scale={[1, 1, WIDE]}>
            <LockFlight n={1} levels={[level]} gates={[0, 0]} f={f} reach={6} culvert={[pipe(0)]} trees={false} />
          </group>
          <Ship x={4.6} level={level * LOCK.H} f={f} hit={[basins, waterW, useW, again]} seed="neo" />
          <SaveBasins x0={0.8} x1={8.2} z={-(LOCK.W / 2 + LOCK.wall) * WIDE} base={LOCK.H + LOCK.top + 0.05} levels={[0, 1, 2].map(fill)} flow={[0, 1, 2].map(pipe)} f={f} back={f >= again} />
        </group>
        <Label3D at={[4.5, LOCK.H + 0.4, (LOCK.W / 2) * WIDE]} offset={[0.2, 1.0, 0.6]} text="wider lock" start={wider} end={basins} px={58} color={TECH.white} align="center" />
        <Label3D at={[4.5, 1.2, -6]} offset={[0.3, 1.4, 0]} text="side basins" start={basins + 2} end={save} px={58} color={TECH.cyan} align="center" />
        {f >= save && <FigLabel3D fig={fig.reuse ?? ""} caption="of the water saved" at={[4.5, 2.6, -5]} start={save} count={16} px={100} />}
      </Stage3D>
    </Freeze>
  );
};
export default Basins;
