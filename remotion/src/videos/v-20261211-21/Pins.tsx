// Pins: "A steel part, set on a welding fixture. It had to land within {fact6} millimetres of its spot."
// Close on the fixture plate. "steel": the part levels, light running along it; "part": its outline lights;
// "welding": the target outline draws on; "land" (medium): the part sinks toward it; "within": the outline tightens
// and the margin tag swings in with the figure; "spot": the thin margin glows.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, Stage3D, TECH } from "../../three/index";
import { Cell, glide, HOVER_Y, k01, Loader, Punch, S, SEAT_Y, WeldFixture, RecTag } from "./props";

const Pins: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as { fig?: { tol?: string } }).fig ?? {};
  const steelW = m.at("on", 1);
  const lineW = m.at("line", 16);
  const bmw = m.at("bmw", 10);
  const part = m.at("part", 10);
  const welding = m.at("welding", 22);
  const land = m.at("went", 50);
  const within = m.at("within", 60);
  const spot = m.at("spot", 90);
  const y = HOVER_Y - (HOVER_Y - SEAT_Y - 0.04) * k01(f, land, 30);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor={false} bloom={1} dof={1} blur={1} light={0.7} overlay={<><RecTag /><SourceLine p={p} /></>}>
        {/* keeps the hook's last shot on the plate, eases back on "BMW" to show the line behind, then pushes in again
            on "within" to read the margin; it holds still while each part of the line is said */}
        <Camera3D keys={glide([
          { at: 0, look: [0, 0.99, 0.12], dir: [0.22, 0.85, -1], d: 3.5 },
          { at: bmw - 2, look: [0, 1.3, 1.1], dir: [0.3, 0.32, -1], d: 6.2, dur: 42 },
          { at: within - 4, look: [0, 1.02, 0.1], dir: [0.22, 0.85, -1], d: 3.7, dur: 36 },
        ])} seed="v1121-pins" />
        <Focus at={f >= within ? [0, 0.95, 0.1] : [0, 1.1, 0.6]} range={2.2} />
        <Cell f={f} cellLight={0.5 + 0.5 * k01(f, lineW, 8)} lineZ={3.6} lineShift={2.2 + 2.6 * k01(f, bmw, 50, (x) => 1 - Math.pow(1 - x, 3))} />
        <Punch f={f} hit={[welding, within, spot]} at={[0, 0.92, 0]} amount={0.04}><WeldFixture showPins={false} showClamps={false} target={1} tighten={1} targetWidth={0.03} targetColor={f >= spot ? TECH.cyan : TECH.amber} /></Punch>
        <Loader c={[0, y, S[2]]} visor={0.8} look={0.45} crouch={0.6 + 0.4 * k01(f, land, 20)} />
        {f >= part && <mesh position={[0, y + 0.02, 0]} rotation-x={-Math.PI / 2}><planeGeometry args={[1.0, 0.5]} /><meshBasicMaterial color={TECH.amber} transparent opacity={0.18 * k01(f, part, 8) * (1 - k01(f, land, 20))} depthWrite={false} /></mesh>}
        {f >= steelW && f < steelW + 30 && <mesh position={[-0.5 + (f - steelW) / 30, y + 0.02, 0.24]}><boxGeometry args={[0.12, 0.01, 0.01]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>}
        {fig.tol && <FigLabel3D fig={fig.tol} caption="mm margin" at={[0, 1.34, 0.05]} start={within + 6} count={14} px={150} color={TECH.amber} />}
      </Stage3D>
    </Freeze>
  );
};
export default Pins;
