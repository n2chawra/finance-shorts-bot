// Sheets: "Thin sheets of ice are growing under it, flat as window glass,"
// One slab of frozen silt under the step, close and lit cold blue. "sheets" clear flat lenses slide out through the grey
// grains; "growing" each thickens and the grains above ride up; "glass" the camera pushes into one, clear as glass.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, motion } from "../../flat/kit";
import { LensClose } from "../../flat/home/frost";
import { Wash } from "../../flat/home/light";
import { cam, Shot } from "./props";

const Sheets: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sh = m.at("sheets", 8), gr = m.at("growing", 30), gl = m.at("window", 95);
  const k = m.lerp([sh - 4, sh + 14], [0, 0.25]) + m.lerp([gr, gr + 30], [0, 0.55]);
  const c = cam(m, [{ f: 0, z: 1.0, cx: 540, cy: 960 }, { f: gr, z: 1.12, cx: 540, cy: 900 }, { f: gl - 2, z: 1.6, cx: 600, cy: 880 }], 22);
  return (
    <Stage p={p} bg="#7f8a98">
      <Shot c={{ zoom: c.zoom, cx: c.cx, cy: c.cy }}>
        <Alive x={540} y={900} hit={gl}>
          <LensClose t={f} k={k} glint={m.lerp([gl, gl + 10], [0, 1])} />
        </Alive>
      </Shot>
      <Wash color="#6fa7e8" o={0.18} from="top" />
    </Stage>
  );
};
export default Sheets;
