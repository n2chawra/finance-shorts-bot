/**
 * S-20261227-nb-4 (Story, fact): the road over Mig La in Ladakh (19,400 ft) beside Everest's Nepal base camp (17,598 ft)
 * on one height scale. Two separate blocks of land with a gap between them; the height bar in the gap carries both
 * levels, and the road's level runs on over the camp so the eye sees which is higher.
 */
import React from "react";

import { DayStage, type V3 } from "../../three/daylight/stage";
import { mat, Motorcycle, Rod } from "../../three/daylight/bike";
import { BRANDS, Foot, Headline, Line, SIZE, Slide, type SocialItem } from "../kit";
import { StillCam, toScreen, type Pose } from "./art-20261222-kch";
import { CAMP_Y, campGround, Climber, Dome, GAP, Khumbu, Ladakh, Marker, Mess, onRoad, PASS_Y, passGround, Pole, PrayerFlags, Sky, Tipper } from "./art-20261227-nb-4";

const brand = BRANDS["india-maps"];
const KIND = "story" as const;
const { w: W, h: H } = SIZE.story;
const CX = 0, CY = 6.2, D = 62, PITCH = (14 * Math.PI) / 180;
const POSE: Pose = { pos: [CX, CY + D * Math.sin(PITCH), D * Math.cos(PITCH)], look: [CX, CY, 0], fov: 29 };
const at = (p: V3) => toScreen(p, POSE, W, H);

const MARK = { x: 6.0, z: -1.8, w: 5.4, h: 2.5, lift: 1.15 };
const markAt: V3 = [MARK.x, passGround(MARK.x, MARK.z), MARK.z];
const [mx, my] = at([MARK.x, markAt[1] + MARK.lift + MARK.h / 2, MARK.z + 0.2]);
const [gx, yRoad] = at([(GAP.l + GAP.r) / 2, PASS_Y, 0]);
const yCamp = at([-4, CAMP_Y, 0])[1];
const bike = onRoad(0.872), truck = onRoad(0.665);

const Art: React.FC = () => (
  <DayStage sun={[-46, 62, 44]} shadowAt={[0, 2, 2]} shadowBox={24} fog={{ near: 74, far: 190 }} fogColor="#c4dcf0" exposure={1.22} softShadows={6} ao={0.8}>
    <StillCam pose={POSE} />
    <Sky />
    <Ladakh />
    <Khumbu />
    <Marker at={markAt} w={MARK.w} h={MARK.h} lift={MARK.lift} />
    <group position={bike.p} scale={1.35}><Motorcycle at={[0, 0.05, 0]} yaw={bike.yaw} f={0} roll={0.4} />
      {/* full sleeves and gloves over the kit rider's bare forearms */}
      <group position={[0, 0.05, 0]} rotation-y={bike.yaw}>{[-1, 1].map((q) => <React.Fragment key={q}>
        <Rod a={[0.17, 1.182, q * 0.238]} b={[0.4, 1.12, q * 0.293]} r={0.052} m={mat("nb4sleeve", "#2f6fb0", 0.8)} />
        <mesh position={[0.43, 1.11, q * 0.3]} scale={[1.25, 0.95, 1.1]} castShadow material={mat("nb4glove", "#1d1f24", 0.8)}><sphereGeometry args={[0.062, 16, 12]} /></mesh>
      </React.Fragment>)}</group></group>
    <Tipper at={[truck.p[0], truck.p[1] + 0.06, truck.p[2]]} yaw={truck.yaw} pitch={truck.pitch} s={0.72} />
    <Dome x={-7.2} z={1.6} yaw={0.35} s={1.25} />
    <Dome x={-4.1} z={2.6} yaw={-0.3} s={1.2} color="#f0641e" top="#f7b500" />
    <Dome x={-5.6} z={5.2} yaw={0.1} s={1.2} color="#f7b500" />
    <Dome x={-8.4} z={5.0} yaw={0.5} s={1.1} color="#f0641e" top="#f7b500" />
    <Dome x={-8.6} z={-1.4} yaw={0.3} s={0.95} color="#f0641e" top="#f7b500" />
    <Dome x={-3.6} z={-0.9} yaw={-0.2} s={0.9} />
    <Mess x={-5.9} z={-1.6} yaw={0.12} s={0.95} />
    <Climber at={[-5.6, campGround(-5.6, 2.3), 2.3]} yaw={0.6} color="#d3262b" />
    <Climber at={[-6.3, campGround(-6.3, 3.4), 3.4]} yaw={-0.5} color="#2b6fd1" />
    <Pole at={[-5.4, campGround(-5.4, 0.2), 0.2]} h={2.3} />
    <PrayerFlags a={[-5.4, campGround(-5.4, 0.2) + 2.25, 0.2]} b={[-9.6, 1.0, 1.2]} n={15} size={0.32} sag={0.4} />
    <PrayerFlags a={[-5.4, campGround(-5.4, 0.2) + 2.25, 0.2]} b={[-2.6, 0.7, 1.4]} n={10} size={0.32} sag={0.3} />
  </DayStage>
);

const TICKS = Array.from({ length: 23 }, (_, i) => at([0, CAMP_Y - 1.4 + i * (PASS_Y / 9), 0])[1]).filter((y) => y > yRoad - 60 && y < yCamp + 130);

const Story: React.FC = () => (
  <Slide kind={KIND} art={<Art />} bg="#7fb2e0">
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 660, background: "linear-gradient(rgba(9,45,92,.8), rgba(9,45,92,.62) 64%, rgba(9,45,92,0))" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 500, background: "linear-gradient(rgba(14,18,28,0), rgba(14,18,28,.8) 26%, rgba(14,18,28,.9))" }} />
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {/* the height bar in the gap between the two places */}
      <rect x={gx - 15} y={yRoad - 66} width={30} height={yCamp - yRoad + 200} rx={8} fill={brand.paper} stroke={brand.ink} strokeWidth={4} />
      {TICKS.map((y, i) => <line key={i} x1={gx - 13} x2={gx + (i % 2 ? -1 : 6)} y1={y} y2={y} stroke={brand.ink} strokeWidth={3} />)}
      {/* the road's level, carried over the camp */}
      <line x1={0} x2={gx + 70} y1={yRoad} y2={yRoad} stroke={brand.ink} strokeWidth={14} opacity={0.45} />
      <line x1={0} x2={gx + 70} y1={yRoad} y2={yRoad} stroke={brand.accent} strokeWidth={7} strokeDasharray="26 13" />
      <path d={`M${gx} ${yCamp} V${yRoad + 30}`} stroke="#d8321f" strokeWidth={13} />
      <path d={`M${gx - 27} ${yRoad + 42} L${gx} ${yRoad + 2} L${gx + 27} ${yRoad + 42} Z`} fill="#d8321f" stroke="#ffffff" strokeWidth={3} />
      <line x1={gx - 46} x2={gx + 46} y1={yCamp} y2={yCamp} stroke={brand.ink} strokeWidth={16} />
      <line x1={gx - 43} x2={gx + 43} y1={yCamp} y2={yCamp} stroke={brand.accent} strokeWidth={9} />
    </svg>
    <Headline kind={KIND} y={246} size={86} accent={brand.accent}><span style={{ lineHeight: 1.34 }}>एवरेस्ट बेस कैंप से भी<br /><b>ऊँची भारत की सड़क</b></span></Headline>
    <Line kind={KIND} y={486} size={38}>लद्दाख में दुनिया की सबसे ऊँची मोटर सड़क</Line>
    <div style={{ position: "absolute", left: mx, top: my, transform: "translate(-50%,-50%)", textAlign: "center", color: "#17181c", whiteSpace: "nowrap", lineHeight: 1.18 }}>
      <div data-text style={{ fontSize: 46, fontWeight: 800 }}>मिग ला</div><div data-text style={{ fontSize: 50, fontWeight: 900 }}>19,400 फ़ीट</div>
    </div>
    <div style={{ position: "absolute", left: 24, top: yRoad + 50, width: 330, background: brand.paper, color: brand.ink, borderRadius: 16, padding: "12px 18px", lineHeight: 1.24, boxShadow: "0 8px 22px rgba(0,0,0,.35)", whiteSpace: "nowrap" }}>
      <div data-text style={{ fontSize: 37, fontWeight: 700 }}>एवरेस्ट बेस कैंप,</div><div data-text style={{ fontSize: 37, fontWeight: 700 }}>नेपाल</div><div data-text style={{ fontSize: 48, fontWeight: 900 }}>17,598 फ़ीट</div>
    </div>
    <Foot kind={KIND} brand={brand} source="स्रोत: BRO, आकाशवाणी समाचार, NBM&CW" />
  </Slide>
);

const item: SocialItem = { channel: "india-maps", kind: KIND, slides: [Story] };
export default item;
