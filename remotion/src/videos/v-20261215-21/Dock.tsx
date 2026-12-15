// Dock: "It took off from a dock on the side of a store, and cruised over the roofs at {fact4} miles an hour."
// A dock arm off a store's back wall, the drone parked on its cradle (medium on "dock"). "took": rotors spin up and it
// lifts off; "dock": the cradle's ring lights; "store": the loading hatch lights; "cruised": the pusher propeller spins
// up and it tips forward into flight; "roofs" (close on the drone in flight): the speed sign beside it counts up;
// "hour" (medium): the camera pulls back with roofs streaming below.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, Stage3D, Suburb, TECH, ZIP_DOCK, ZIP_SKY, ZipDock, ZipDrone, type CamAnchor, type V3 } from "../../three/index";
import { camKeys, IllTag, k01, pulse } from "./props";

type Params = { fig?: { speed?: string } };

const Dock: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const took = m.at("took", 2);
  const dock = m.at("dock", 14);
  const store = m.at("store", 30);
  const side = m.at("side", 24);
  const cruised = m.at("cruising", 44);
  const roofs = m.at("roofs", 64);
  const hour = m.at("hour", 90);
  // lifts off the cradle on "took", eased, and climbs clear of the arm by "side"; then on "cruising" it tips its
  // nose down and its pusher prop drives it forward, gathering speed (VMAX a frame) over a second
  const rise = 4.0 * k01(f, took, Math.max(30, side - took + 8), Easing.inOut(Easing.cubic));
  const VMAX = 0.35;
  const xAt = (g: number) => (g <= 0 ? 0 : VMAX * (g < 30 ? (g * g) / 60 : g - 15));
  // the camera tracks the drone 8 frames behind it once it flies: the world slides back under a calm frame
  const shift = xAt(f - cruised - 8);
  const x = ZIP_DOCK.park[0] + xAt(f - cruised) - shift;
  const y = ZIP_DOCK.park[1] + rise + 0.12 * Math.sin(f / 23) * k01(f, took, 30);
  const at: V3 = [x, y, 0];
  const A: Record<string, CamAnchor> = {
    dock: { look: [2.8, 6.6, 0], dir: [0.7, 0.3, 1], d: 15 },
    fly: { look: [4.7, 7.6, 0], dir: [0.45, 0.45, 1], d: 22 },
    flyWide: { look: [4.7, 6.8, 0], dir: [0.4, 0.55, 1], d: 18 },
  };
  const tip = -0.16 * k01(f, cruised, 14);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={ZIP_SKY} floor={false} bloom={0.5} dof={0.18} blur={1.2} light={1.05} threshold={0.95} fog={{ color: "#c9b6a8", near: 40, far: 170 }} overlay={<><IllTag top={300} /><SourceLine p={p} /></>}>
        <Camera3D keys={camKeys(p, m.at, A)} seed="v1521-dock" />
        <Focus at={at} range={7} />
        <directionalLight position={[-14, 22, 18]} intensity={1.7} color="#ffe2bf" castShadow />
        <hemisphereLight args={["#bcd3ff", "#4a5a3a", 0.5]} />
        <group position={[-shift, 0, 0]}>
          <group position={[30, -0.02, -12]}><Suburb seed="zip-dock" lights={0.7} n={7} /></group>
          <ZipDock f={f} hit={dock} lit={k01(f, dock, 6) * (1 - k01(f, cruised, 12))} charge={1 - k01(f, took, 30)} />
          <mesh position={[0.06, 3.9, 0]} rotation-y={Math.PI / 2}>
            <planeGeometry args={[1.0, 0.9]} />
            <meshBasicMaterial color="#ffc56a" transparent opacity={0.85 * pulse(f, store + 8, 18)} depthWrite={false} />
          </mesh>
        </group>
        <group position={at} rotation-z={tip}><ZipDrone f={f} hit={[took, side, cruised]} lift={1} lit={pulse(f, side + 4, 12)} push={k01(f, cruised, 10)} docked={1} /></group>
        {fig.speed && <FigLabel3D fig={fig.speed} caption="miles an hour" at={[at[0] + 0.3, at[1] - 1.6, 0.8]} start={roofs - 4} count={16} end={hour + 40} px={104} color={TECH.cyan} />}
      </Stage3D>
    </Freeze>
  );
};
export default Dock;
