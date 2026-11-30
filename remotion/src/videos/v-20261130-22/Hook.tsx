// Hook: "Your socket's power began with Michael Faraday's copper disc."
// Frame 0: a living-room wall at night, a lamp lit, its plug in the glowing socket, current pulsing along the cord
// (medium). "power": the camera pushes toward the socket; "began" (close): it dives into the socket; "Michael": cut
// to Faraday's workbench, the copper disc spinning between the magnet's poles (medium), his portrait dropping in
// above; "Faraday's": his name writes on; "copper", "disc": the disc's rim flashes as the crank turns.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Photo } from "../../studio/photo";
import { Camera3D, direct, Stage3D } from "../../three/index";
import { Bench, camAt, CY, k01, OPEN_LOOK, OPEN_POS, SOCKET, WallSet, WARM } from "./Parts";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wall = m.at("power", 8);
  const started = m.at("began", 18);
  const michael = m.at("michael", 34);
  const copper = michael;
  const faraday = m.at("faradays", 44);
  const atBench = f >= copper;
  const c = atBench
    ? camAt(f, [
      { at: copper, pos: [3.2, CY + 1.4, 5.4], look: [0.5, CY - 0.2, 0], fov: 40 },
      { at: michael + 20, pos: [2.2, CY + 1.1, 5.6], look: [0.4, CY - 0.1, 0], fov: 40, blend: 40 },
    ])
    : camAt(f, [
      { at: 0, pos: OPEN_POS, look: OPEN_LOOK, fov: 40 },
      { at: wall, pos: [SOCKET[0] + 0.15, 1.05, 1.5], look: [SOCKET[0], 0.9, 0], fov: 40, blend: 12 },
      { at: started, pos: [SOCKET[0] + 0.05, 0.92, 0.4], look: [SOCKET[0], 0.9, 0], fov: 40, blend: 12 },
    ]);
  const keys = direct({}, [{ at: 0, move: "hold", pos: c.pos, look: c.look, fov: c.fov }]);
  const drop = k01(f, michael, 10);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={WARM} floor={false} bloom={1.1} dof={0} blur={1} shadowBox={5}
        overlay={atBench && f >= michael ? (
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0 }}>
            <g transform={`translate(540, ${520 - 120 * (1 - drop)})`} opacity={drop}><Photo name="faraday" s={460} t={f / 30} /></g>
            {f >= faraday && <text x={540} y={900} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={56} fill="#fff4e0" opacity={k01(f, faraday, 8)}>Michael Faraday</text>}
          </svg>
        ) : undefined}>
        <Camera3D keys={keys} seed="v3022-hook" />
        {!atBench && <WallSet lit={0.6 + 0.4 * Math.sin(f * 0.3) ** 2} f={f} />}
        {atBench && <Bench angle={(f - copper) * 0.12} rim={0.3} poles={0.5} contacts={0.3} f={f} />}
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
