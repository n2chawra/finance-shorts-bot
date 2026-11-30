// Hook: "One pier of the Schoharie Creek Bridge stood on a hole."
// Frame 0: the long steel bridge over the brown spring flood in the rain, seen from the roadway, cars with their drivers
// crossing, pier three amber at the water line ("One"); a cut below the water: pier three's slab on the creek bed ("pier");
// the name and dated caption type on ("Schoharie"); the soil under it is gone, HOLE on the gap ("hole").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, direct, Focus, Label3D } from "../../three/index";
import { AMBER, Banks, BED, Bed, Bridge, Car, DateCaption, DECK, Flood, P3, PIER_X, Pier, RainFall, Shot3D, Silt, Stones } from "./World";

/** The road view shared with the loop: the camera at the west end of the roadway, cars crossing. */
export const RoadView: React.FC<{ f: number; carX: number; children?: React.ReactNode; overlay?: React.ReactNode; keys: ReturnType<typeof direct> }> = ({ f, carX, children, overlay, keys }) => (
  <Shot3D f={f} overlay={overlay}>
    <Camera3D keys={keys} seed="sch-road" drift={0.01} />
    <Focus at={[0, DECK, 0]} range={9} />
    <Banks />
    <Flood f={f} />
    <Bridge piers={{ 3: { hot: 0.45 } }} />
    <group position={[carX, DECK + 0.06, -0.45]}><Car /></group>
    <group position={[carX - 5, DECK + 0.06, -0.45]}><Car color="#c9b27a" /></group>
    <group position={[-carX + 2, DECK + 0.06, 0.45]} rotation-y={Math.PI}><Car color="#2c4a6b" /></group>
    <RainFall f={f} />
    {children}
  </Shot3D>
);

/** The hook's first framing (the loop ends on it). */
export const ROAD_LOOK: [number, number, number] = [0.5, DECK - 0.6, 0];
export const ROAD_DIR: [number, number, number] = [-0.55, 0.28, 0.8];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const nothing = m.at("pier", 8), dropped = m.at("hole", 50), sch = m.end + 1, name = m.at("schoharie", 20);
  const caption = (
    <>
      <DateCaption t={f} title="SCHOHARIE CREEK BRIDGE" titleAt={name - 4} line="APRIL 1987 · NEW YORK" lineAt={name + 8} top={330} />
      <SourceLine p={p} y={1290} />
    </>
  );
  if (f < nothing || f >= sch) {
    const keys = f < nothing
      ? direct({}, [{ at: 0, move: "push", look: ROAD_LOOK, dir: ROAD_DIR, from: 13, to: 11.5, dur: Math.max(10, nothing), fov: 42 }])
      : direct({}, [{ at: sch, move: "push", look: [P3 - 0.5, 1.2, 0], dir: [-0.4, 0.25, 0.88], from: 13, to: 9.5, dur: Math.max(10, m.end - sch), fov: 42 }]);
    return <RoadView f={f} carX={-7 + f * 0.04} keys={keys} overlay={caption} />;
  }
  // below the water line at pier three: the slab over a hollow
  const u = f - nothing;
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, BED + 0.6, -0.4], dir: [1, 0.2, 0.3], from: 7.5, to: 6.3, dur: Math.max(10, m.end - nothing), fov: 46 },
  ]);
  const sag = 0.06 * m.lerp([dropped, sch], [0, 1]);
  return (
    <Shot3D f={u} under overlay={caption}>
      <Camera3D keys={keys} seed="sch-under" drift={0.012} />
      <Focus at={[0, BED - 0.4, 0]} range={2.5} />
      <group position={[0, BED + 0.1, 0]}>
        <Bed scour={0.55 + 0.45 * m.lerp([nothing, dropped], [0, 1])} open />
        <Stones left={0.35} wash={1} />
      </group>
      <group position={[0, BED + 0.1 - sag, 0]} rotation-x={-sag * 0.6}><Pier hot={0.9} /></group>
      <group position={[-(P3 - PIER_X[2]!), BED + 0.1, 0]}><Pier /></group>
      <Flood f={f} under />
      <Silt f={u} swirl={0.4 + 0.5 * m.lerp([dropped, sch], [0, 1])} nose={[0, BED - 0.4, -1.6]} />
      {f >= dropped ? <Label3D at={[0, BED - 0.55, -0.6]} offset={[0.9, -0.5, 0.6]} text="HOLE" start={dropped - nothing} color={AMBER} px={56} /> : null}
    </Shot3D>
  );
};
export default Hook;
