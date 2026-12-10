// Check: "फिर स्टाफ़ केस जाँचता है, और आरटीओ मंज़ूरी देता है।"
// "कंट्रोल": the camera moves along the room to an operator at a desk; "स्टाफ़": the operator leans in as the car still and
// the read plate come up on the monitor; "जाँचता": a green CHECKED stamp lands on the case; "मंज़ूरी": the case slides
// to the RTO officer's screen and an APPROVED stamp lands on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Person } from "../../three/daylight/models";
import { challanTexture, Panel, recordsTexture, stampTexture, stillTexture } from "../../three/daylight/expressway";
import { BIG, Cam, camAt, k01, Room, SIDE } from "./props";

const Check: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ctrl = m.at("स्टाफ़", 2);
  const staff = ctrl + 6;
  const rto = m.at("आरटीओ", 58);
  const check = m.at("जाँचता", 44);
  const ok = m.at("मंज़ूरी", 72);
  const pose = camAt(f, [
    { at: 0, pos: [-0.8, 1.9, 2.9], look: [-1.9, 1.05, 0.0], fov: 46 },
    { at: ctrl, pos: [-0.6, 1.7, 2.4], look: [-2.1, 1.0, 0.0], fov: 44 },
    { at: check, pos: [-1.9, 1.35, 1.25], look: [-2.2, 1.05, 0.0], fov: 42 },
    { at: rto, pos: [1.3, 1.5, 2.2], look: [1.0, 1.05, 0.0], fov: 44 },
  ], 18);
  const lean = 0.15 + 0.2 * k01(f, staff, 12);
  const stampA = k01(f, check, 5);
  const stampB = k01(f, ok, 5);
  return (
    <Room f={f} look={pose.look}>
      <Cam pose={pose} />
      <Panel at={BIG.at} w={BIG.w} h={BIG.h} tex={stillTexture(1, 1, 1, 1)} k={0.8} />
      <Panel at={SIDE.at} w={SIDE.w} h={SIDE.h} tex={recordsTexture(40, 1, 1)} k={0.8} />
      {/* the operator at the left desk, the officer at the right desk */}
      <Person feet={[-2.85, 0, 0.75]} yaw={Math.PI / 2 + 0.5} hands={[[-2.75, 0.8, 0.4], [-2.55, 0.8, 0.35]]} lean={lean} shirt="#3b6ea8" />
      <Person feet={[0.3, 0, 0.75]} yaw={Math.PI / 2 + 0.5} hands={[[0.4, 0.8, 0.4], [0.6, 0.8, 0.35]]} lean={0.2 + 0.15 * k01(f, ok, 10)} shirt="#e8e2d2" />
      <Panel at={[-2.2, 1.05, 0.026]} w={0.58} h={0.34} tex={stillTexture(1, 1, k01(f, staff, 10), 1)} k={0.5 + 0.5 * k01(f, staff, 8)} />
      {stampA > 0.02 && (
        <Punch f={f} hit={check} at={[-2.2, 1.05, 0.04]} amt={0.15}>
          <mesh position={[-2.2, 1.05, 0.05]} scale={1.6 - 0.6 * stampA}><planeGeometry args={[0.36, 0.135]} /><meshBasicMaterial map={stampTexture("CHECKED", "#1f9e57")} transparent toneMapped={false} opacity={stampA} depthWrite={false} /></mesh>
        </Punch>
      )}
      <Panel at={[1.0, 1.05, 0.026]} w={0.58} h={0.34} tex={challanTexture(k01(f, rto, 16))} k={0.5 + 0.5 * k01(f, rto, 8)} />
      {stampB > 0.02 && (
        <Punch f={f} hit={ok} at={[1.0, 1.05, 0.04]} amt={0.15}>
          <mesh position={[1.0, 1.05, 0.05]} rotation-z={0.12} scale={1.6 - 0.6 * stampB}><planeGeometry args={[0.4, 0.15]} /><meshBasicMaterial map={stampTexture("RTO APPROVED", "#c8303a")} transparent toneMapped={false} opacity={stampB} depthWrite={false} /></mesh>
        </Punch>
      )}
    </Room>
  );
};
export default Check;
