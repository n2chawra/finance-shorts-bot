// Atal Tunnel cut across inside the Pir Panjal: the horseshoe single tube with its two-lane road, cars and a
// lorry, and under the road, inside the same tube, the lit emergency escape passage with a person walking out.
// The snowy mountain rises over the cut; the words sit low, on the rock.
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Callout, Foot, Headline, Line, SIZE, Slide, type SocialItem } from "../kit";
import { AT, AtalWorld, Car, Lorry, Person, StillCam, toScreen, type Pose } from "./art-20261221-kch";

const brand = BRANDS["kaise-chalta-hai"];
const POSE: Pose = { pos: [4.2, 5.0, 31.5], look: [0.3, 3.3, -6], fov: 42 };
const { w: W, h: H } = SIZE.post;
const at = (p: V3) => toScreen(p, POSE, W, H);

const Art: React.FC = () => (
  <DayStage sun={[-18, 26, 16]} shadowAt={[0, 8, -10]} shadowBox={40} fog={{ near: 90, far: 520 }} fogColor="#dfe7ef" exposure={1.3}>
    <StillCam pose={POSE} />
    <AtalWorld>
      <Lorry x={-1.9} z={-30} dir={-1} />
      <Car x={-1.9} z={-9} dir={-1} color="#b9262b" />
      <Car x={1.9} z={-16} dir={1} color="#e9e9e6" />
      <Car x={1.9} z={-48} dir={1} color="#2d4f7c" />
      <Person at={[0.35, AT.esc.y0 + 0.04, -1.6]} yaw={-Math.PI / 2} shirt="#f2a71b" pants="#2b3445" stride={0.6} bag="#2f4a6b" />
      <Person at={[-0.7, AT.esc.y0 + 0.04, -7]} yaw={-Math.PI / 2} shirt="#3f6f9e" pants="#3a3530" stride={-0.5} s={0.95} />
    </AtalWorld>
  </DayStage>
);

const Picture: React.FC = () => {
  const esc = at([1.1, AT.esc.y0 + 1.2, 0]);
  const road = at([2.6, 0.3, -2]);
  return (
    <Slide kind="post" art={<Art />}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 420, background: "linear-gradient(rgba(14,20,26,0), rgba(14,20,26,.6) 40%, rgba(14,20,26,.85))" }} />
      <Line kind="post" y={70} size={42} bg="rgba(15,44,59,.88)">एक ही सुरंग, <span style={{ color: brand.accent }}>9.02 किमी</span> लंबी</Line>
      <Callout kind="post" brand={brand} at={road} x={road[0] + 230} y={road[1] - 150} text="दो लेन की सड़क" size={38} />
      <Callout kind="post" brand={brand} at={esc} x={esc[0] + 330} y={esc[1] - 10} text="आपातकालीन सुरंग" size={38} />
      <Headline kind="post" bottom={112} size={70} accent={brand.accent}>अटल सुरंग: सड़क के <b>नीचे</b> है बचने का रास्ता</Headline>
      <Foot kind="post" brand={brand} source="स्रोत: PIB" />
    </Slide>
  );
};

const item: SocialItem = { channel: "kaise-chalta-hai", kind: "post", slides: [Picture] };
export default item;
