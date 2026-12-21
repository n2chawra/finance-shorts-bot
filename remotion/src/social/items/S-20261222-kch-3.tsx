// Quiz Story: the whole of Howrah Bridge from downstream on the Hooghly at sunset: both towers, the cantilever
// arms and the suspended span, the low sun from the left, country boats and ferries on the water in front. The question over the sky,
// the three choices under it, over the sky; no answer marked.
import React from "react";
import { random } from "remotion";
import { DayStage } from "../../three/daylight/stage";
import { Banks, Ferry, HowrahBridge, River, Vehicle } from "../../three/daylight/howrah";
import { BRANDS, Choices, Foot, Headline, Scrim, Slide, type SocialItem } from "../kit";
import { CountryBoat, HOWRAH_SOURCE, OPTIONS, QUESTION, Sky, StillCam, type Pose } from "./art-20261222-kch";

const brand = BRANDS["kaise-chalta-hai"];
const POSE: Pose = { pos: [30, 6, 370], look: [2, 52, 0], fov: 62 };

const Art: React.FC = () => (
  <DayStage sun={[-50, 10, -12]} shadowAt={[0, 10, 30]} shadowBox={150} fog={{ near: 300, far: 1100 }} fogColor="#f2c99a" exposure={1.35} grade={{ base: "day", warmth: 0.28, saturation: 1.12, contrast: 0.38 }}>
    <StillCam pose={POSE} />
    <Sky stops={[[0, "#3f6aa6"], [0.5, "#8fa7c4"], [0.82, "#f0b77e"], [1, "#f7cf98"]]} sunDir={[-0.95, 0.12, -0.25]} sunGlow="#ffd08a" />
    <River f={0} tint="#e2b48a" />
    <Banks />
    <HowrahBridge />
    {[["bus", -60, -2.2, 1], ["taxi", -30, 2.2, -1], ["taxi", 10, -2.2, 1], ["lorry", 40, 2.2, -1], ["taxi", 70, -2.2, 1], ["bus", 95, 2.2, -1], ["taxi", -90, 2.2, -1]].map(([k, x, z, d], i) => (
      <Vehicle key={i} kind={k as "bus"} x={x as number} z={z as number} dir={d as number} />
    ))}
    <Ferry x={-30} z={120} f={0} yaw={1.5} />
    <Ferry x={-8} z={230} f={10} yaw={1.25} />
    <CountryBoat at={[12, 0.2, 310]} yaw={0.4} s={1.1} />
    <CountryBoat at={[22, 0.2, 336]} yaw={-0.5} s={1.0} />
    {/* a warm matte over the river, and the low sun's glitter path on it */}
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.06, 0]}><planeGeometry args={[1400, 1400]} /><meshStandardMaterial color="#b98a5c" roughness={0.7} transparent opacity={0.5} depthWrite={false} /></mesh>
    {Array.from({ length: 90 }, (_, i) => {
      const t = 30 + (i / 90) * 330, j = random(`gl${i}`);
      const x = 30 - t * 0.93 + (j - 0.5) * (6 + t * 0.12), z = 370 - t * 0.37 + (random(`gk${i}`) - 0.5) * 10;
      return <mesh key={i} rotation-x={-Math.PI / 2} position={[x, 0.1, z]} scale={[1.6 + j * 3, 0.25 + j * 0.3, 1]}><planeGeometry args={[1, 1]} /><meshBasicMaterial color="#ffd9a0" transparent opacity={0.55 + j * 0.4} toneMapped={false} depthWrite={false} /></mesh>;
    })}
    <CountryBoat at={[38, 0.2, 275]} yaw={2.3} />
    <CountryBoat at={[40, 0.2, 170]} yaw={0.9} />
    <CountryBoat at={[-24, 0.2, 190]} yaw={-0.6} />
  </DayStage>
);

const Picture: React.FC = () => (
  <Slide kind="story" art={<Art />}>
    <Scrim top={500} bottom={380} color="30,22,24" />
    <Headline kind="story" y={262} size={82} accent={brand.accent}>{QUESTION[0]} <b>{QUESTION[1]}</b> {QUESTION[2]}</Headline>
    <Choices kind="story" brand={brand} options={OPTIONS} y={520} size={54} />
    <Foot kind="story" brand={brand} source={HOWRAH_SOURCE} />
  </Slide>
);

const item: SocialItem = { channel: "kaise-chalta-hai", kind: "story", slides: [Picture] };
export default item;
