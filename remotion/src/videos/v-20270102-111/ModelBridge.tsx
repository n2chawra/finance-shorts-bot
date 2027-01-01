// Turntable: the Mackinac Bridge over the Straits on a bright day (three/daylight/mackinac.tsx), the suspension bridge
// anchorage to anchorage with its ivory towers, green truss, cables and hangers, traffic, a freighter, a small boat and
// gulls. The bridge is turned so its length lies along the turntable's x. Close-ups: straight down through the open
// steel grating past where a tyre would be, with the water and a small boat 60 m below between the bars; then a main
// tower's portal openings, struts and plated legs.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { BridgeShadows, Freighter, Gulls, MackinacBridge, MK, SmallBoat, StraitsSky, StraitsWater, Traffic, deckY } from "../../three/daylight/mackinac";

// bridge coordinates (x across, z along) -> the turned world (the bridge's z is the world's x)
const W = (x: number, y: number, z: number): [number, number, number] => [z, y, -x];

const ModelBridge: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = 12 + f / fps;
  const gz = 6, dy = deckY(gz);
  return (
    <ModelTurntable size={[2 * MK.anchor + 140, MK.top + 6, 60]} at={[0, 0, 0]} ground="#0a4a5e"
      close={[
        { look: W(2.6, dy - 0.6, gz - 0.8), from: W(2.0, dy + 1.6, gz) },
        { look: W(0, 100, MK.tower), from: W(-34, 92, MK.tower + 95) },
      ]}>
      <StraitsSky mood="day" t={t} near={f < 4 ? 2 : 0.3} haze={{ near: 2500, far: 16000 }} />
      <StraitsWater t={t} centre={[0, 0]} bridgeYaw={Math.PI / 2} />
      <BridgeShadows at={[0, 60, 0]} box={1250} />
      <group rotation-y={Math.PI / 2}>
        <MackinacBridge span="main" grate={{ z: gz, len: 24 }} />
        <Traffic lane={MK.lane.southOuter} t={t} count={5} z0={-MK.anchor} z1={MK.anchor} seed={1} />
        <Traffic lane={MK.lane.northOuter} t={t} count={4} z0={-MK.anchor} z1={MK.anchor} seed={2} />
        <Traffic lane={MK.lane.southInner} t={t} count={2} z0={-MK.anchor} z1={MK.anchor} seed={3} skip={[gz - 40, gz + 40]} />
        <Freighter x={150} z={-80} t={t} yaw={0.55} />
        <SmallBoat x={18.8} z={-16.4} t={t} yaw={0.9} speed={0} scale={1.2} />
        <Gulls at={[40, 105, 620]} t={t} count={6} radius={35} size={1.8} />
      </group>
    </ModelTurntable>
  );
};
export default ModelBridge;
