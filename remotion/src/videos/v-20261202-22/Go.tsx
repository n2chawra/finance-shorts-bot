// Go: "Masahiro Hara, a Denso engineer, played Go. Black and white stones on a grid could carry far more than a line of bars."
// A Go board on a low table (medium), Masahiro Hara's photo head beside it, named on "Masahiro"; "engineer": his badge
// line writes on; "Go" (close): the first stone clicks down; "Black"/"white": stones drop; "grid" (medium): the camera
// rises over the filling grid; "line": a single barcode strip slides in beside it; "bars" (close): the grid glows,
// far bigger than the strip.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Photo } from "../../studio/photo";
import { Barcode3D, Block, Camera3D, direct, GoBoard, Label3D, Stage3D, TECH } from "../../three/index";
import { WARM, k01 } from "./props";

const Go: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const masahiro = m.at("masahiro", 2);
  const engineer = m.at("engineer", 16);
  const go = m.at("go", 34);
  const black = m.at("black", 42);
  const white = m.at("white", 50);
  const grid = m.at("grid", 66);
  const line = m.at("line", 84);
  const bars = m.at("bars", 96);
  const end = Math.max(m.end, bars + 16);
  const stones = 0.02 * k01(f, go, 4) + 0.98 * k01(f, black, Math.max(20, line - black), (t) => t);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 0.6, 0], dir: [0.3, 0.55, 0.78], from: 6.5, to: 6, dur: Math.max(10, go), fov: 40 },
    { at: go, move: "push", look: [0, 0.6, 0], dir: [0.2, 0.75, 0.6], to: 3.6, dur: Math.max(10, grid - go) },
    { at: grid, move: "orbit", center: [0, 0.6, 0], radius: 3.4, height: 3.3, from: 0.2, to: 0.42, dur: Math.max(10, bars - grid) },
    { at: bars, move: "push", look: [0.6, 0.6, 0.4], dir: [0.2, 0.85, 0.48], to: 3.4, dur: Math.max(10, end - bars) },
  ]);
  const head = k01(f, masahiro, 8) * (1 - k01(f, go, 10));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={WARM} floor="reflect" bloom={1} dof={0} blur={1} shadowBox={4} fog={{ color: "#07060a", near: 8, far: 20 }}
        overlay={head > 0 ? (
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: head }}>
            <g transform={`translate(300, ${560 - 20 * (1 - head)})`}><Photo name="hara" s={380} t={f / 30} /></g>
            <text x={300} y={660} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={60} fill="#ffffff">Masahiro Hara</text>
            {f >= engineer && <text x={300} y={725} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={48} fill={TECH.cyan} opacity={k01(f, engineer, 8)}>Denso engineer</text>}
          </svg>
        ) : null}>
        <Camera3D keys={keys} seed="v120222-go" />
        <Block size={[5, 0.3, 4]} preset="clay" color="#4a3424" position={[0, 0.15, 0]} />
        <GoBoard size={2.6} stones={stones} max={90} position={[0, 0.54, 0]} glowGrid={k01(f, bars, 8)} />
        {f >= line - 2 && <Barcode3D w={1.6} h={0.35} rotation-x={-Math.PI / 2} position={[2.6 - 0.9 * k01(f, line, 10), 0.32, 1.5]} seed="strip" />}
        <Label3D at={[0, 0.7, 0]} offset={[-0.9, 0.9, 0.3]} text="Go board" start={go + 2} end={line} px={60} color={TECH.white} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Go;
