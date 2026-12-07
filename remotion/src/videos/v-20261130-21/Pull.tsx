// Pull: "One row of wall coils flips north and south, over and over, so a magnetic wave runs ahead and
// pulls it along."
// Over the x-ray train, the far wall's row of square propulsion coils (medium); "row": the row lights;
// "flips": the coils flash one after another; "north" (close): one turns red, its label; "south": the next
// blue; "magnetic": field lines arc from coils to the train's
// magnet; "wave" (medium): a bright band of colour runs along the row; "ahead": it pulls ahead of the
// magnet; "pulls" (wide): the train follows it and slides forward; "along": it speeds away along the wall.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Label3D, MAGLEV, maglevBogies, Stage3D } from "../../three/index";
import { camAt, FieldLines, k01, NIGHT, Run } from "./Parts";

const Pull: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const row = m.at("row", 2);
  const flips = m.at("flips", 14);
  const north = m.at("north", 22);
  const south = m.at("south", 30);
  const magnetic = m.at("magnetic", 54);
  const wave = m.at("wave", 64);
  const ahead = m.at("ahead", 72);
  const pulls = m.at("pulls", 84);
  const along = m.at("along", 94);
  // the train creeps, then follows the wave once it pulls
  const tp = Math.max(0, f - pulls);
  const nx = 1 + 0.004 * f + 0.0025 * tp * tp;
  const bx = nx + maglevBogies(3)[0]!;
  const zi = -MAGLEV.inner / 2; // the far wall (z < 0) faces the camera
  const on = k01(f, row, 10);
  const flip = k01(f, flips, 12);
  const band = bx + 0.4 + 2.2 * k01(f, ahead, 14) + 0.06 * tp;
  const bandK = k01(f, wave, 10);
  const phase = f < flips ? 0 : (f - flips) * 0.18;
  const pole = (x: number) => {
    const s = Math.sin((x - bx) * Math.PI / MAGLEV.spacing + phase) >= 0 ? 1 : -1;
    const near = Math.exp(-(((x - band) / 0.9) ** 2));
    return s * (0.15 * on + 0.45 * flip * k01(f, south, 8) * 0.4 + 0.6) * (1 - bandK) + s * bandK * (0.2 + 0.8 * near);
  };
  const c = camAt(f, [
    { at: 0, pos: [bx + 0.6, 2.6, 1.8], look: [bx + 0.2, 0.5, zi], fov: 42 },
    { at: north, pos: [bx + 0.4, 1.35, 0.55], look: [bx + 0.35, 0.48, zi], fov: 40 },
    { at: wave, pos: [bx + 1.2, 2.6, 1.8], look: [bx + 1.0, 0.5, zi], fov: 42 },
    { at: pulls, pos: [bx + 2.5, 3.4, 2.4], look: [bx - 0.5, 0.4, zi * 0.6], fov: 40 },
  ]);
  const keys = direct({}, [{ at: 0, move: "hold", pos: c.pos, look: c.look, fov: c.fov }]);
  const cx = bx + 0.3;
  const coil = Math.round((cx + 30 - MAGLEV.spacing / 2) / MAGLEV.spacing) * MAGLEV.spacing - 30 + MAGLEV.spacing / 2;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor={false} bloom={1.2} dof={0} blur={0.8} shadowBox={6}>
        <Camera3D keys={keys} seed="v3021-pull" />
        <Run nx={nx} lift={1} gear={0} ghost={0.3} magnets={0.9} see={1} pole={pole} lev={() => 0.1} length={60} gap={0.5} />
        <FieldLines a={[bx, 0.64, zi + 0.18]} b={[bx + 0.42, MAGLEV.propY, zi - 0.05]} k={k01(f, magnetic, 12)} f={f} color="#ff8a8a" />
        <FieldLines a={[bx, 0.64, zi + 0.18]} b={[bx - 0.42, MAGLEV.propY, zi - 0.05]} k={k01(f, magnetic + 4, 12)} f={f} color="#8ab8ff" n={2} />
        {f >= north && f < wave && <Label3D at={[coil, MAGLEV.propY + 0.15, zi]} offset={[0, 0.3, 0.3]} text="north" start={north} px={52} color={MAGLEV.north} align="center" />}
        {f >= south && f < wave && <Label3D at={[coil + MAGLEV.spacing, MAGLEV.propY - 0.15, zi]} offset={[0.1, -0.3, 0.3]} text="south" start={south} px={52} color={MAGLEV.south} align="center" />}
        {f >= ahead && f < pulls + 6 && <Label3D at={[band, MAGLEV.propY + 0.2, zi]} offset={[0, 0.35, 0.3]} text="magnetic wave" start={ahead} px={50} color="#ffd36b" align="center" />}
      </Stage3D>
    </Freeze>
  );
};
export default Pull;
