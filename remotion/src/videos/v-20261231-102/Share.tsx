// Share: "Whoever in your family grips the armrest on landing never pictures this: a glider pilot steering an airliner down sideways."
// Inside an airliner cabin on a bright approach, seen from the aisle a row ahead: a passenger in the window seat, the
// window open beside him onto the wing and the sky. On "family" he looks out at the wing; on "armrest" close on his hand
// tightening on the armrest; on "pictures" he turns from the window and shuts his eyes; on "glider" outside, far off, a
// white glider soars past; on "airliner" (medium, past his shoulder through the window) the wing outside dips as the
// airliner turns in.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Stage3D, type CamAnchor } from "../../three/index";
import { aim, bump, camKeys, IllTag, k01 } from "./props";

/** a group that jolts on its words (the cabin's bump on the approach) */
const Jolt: React.FC<{ f: number; hit: number[]; children: React.ReactNode }> = ({ f, hit, children }) => (
  <group position={[0, 0.01 * bump(f, hit), 0]} rotation-z={0.008 * bump(f, hit)}>{children}</group>
);

// the window in the wall at z = -2: its centre and size (m)
const WY = 1.2, WW = 0.42, WH = 0.6;

const S: Record<string, CamAnchor> = {
  // from the aisle a row ahead: the passenger's face and the window beside him
  cabin: aim([1.55, 1.5, 0.55], [0, 1.18, -1.6], 1),
  // close on the hand on the armrest, from above and in front
  hand: aim([0.78, 1.02, -0.95], [0.16, 0.68, -1.5], 0.5),
  // past his face, out through the window: the wing below, the sky and the glider beyond
  window: aim([0.85, 1.5, -0.45], [-0.3, 0.98, -2.0], 1),
};

const Seat: React.FC<{ color: string }> = ({ color }) => (
  <group>
    <mesh position={[0, 0.45, 0]} castShadow><boxGeometry args={[0.5, 0.12, 0.5]} /><meshStandardMaterial color={color} roughness={0.85} /></mesh>
    <mesh position={[-0.28, 0.9, 0]} rotation-z={0.12} castShadow><boxGeometry args={[0.1, 0.85, 0.5]} /><meshStandardMaterial color={color} roughness={0.85} /></mesh>
    <mesh position={[-0.3, 1.36, 0]} rotation-z={0.12}><boxGeometry args={[0.12, 0.12, 0.5]} /><meshStandardMaterial color="#e9edf1" roughness={0.8} /></mesh>
    <mesh position={[0, 0.64, -0.29]} castShadow><boxGeometry args={[0.45, 0.05, 0.07]} /><meshStandardMaterial color="#8a8f95" roughness={0.5} metalness={0.3} /></mesh>
  </group>
);

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const family = m.at("family", 6);
  const armrest = m.at("armrest", 20);
  const glider = m.at("glider", 52);
  const pictures = m.at("pictures", 40);
  const airliner = m.at("airliner", 80);
  const grip = k01(f, armrest, 10);
  // the head turns to the window on "family", away from it on "pictures"
  const look = 0.95 * k01(f, family, 16) - 1.45 * k01(f, pictures, 16);
  const shut = k01(f, pictures + 6, 8);
  const blink = f < pictures && (f % 70) > 64 ? 1 : 0;
  const dip = 0.22 * k01(f, airliner, 30);
  const gx = -66 + (f - glider) * 0.22;
  const wall = "#e9e6df";
  const skin = "#e2b590";
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={{ top: "#4f86c6", bottom: "#e6eef5", glow: "rgba(255,230,190,0.12)" }} floor={false} bloom={0.35} dof={0.1} blur={0.5} light={0.5}
        threshold={0.95} fog={{ color: "#e6eef5", near: 400, far: 5000 }} shadowBox={6} overlay={<IllTag />}>
        <directionalLight position={[-6, 8, -10]} intensity={1.2} color="#fff0d8" castShadow />
        <hemisphereLight args={["#cfe0f2", "#6a6258", 0.75]} />
        <pointLight position={[0.6, 2.2, -0.6]} intensity={0.6} distance={4} color="#fff4e6" />
        <Camera3D keys={camKeys(p, S)} seed="v102-share" />
        <Focus at={f < airliner ? [0.05, 1.0, -1.3] : [-6, 0, -14]} range={f < airliner ? 2 : 40} />
        {/* the cabin wall with a real opening for the window (so the outside shows), its frame and the shade slid up */}
        <group position={[0, 0, -2]}>
          <mesh position={[-1.6 - WW / 2, 1.2, 0]} receiveShadow><boxGeometry args={[3.2, 2.6, 0.12]} /><meshStandardMaterial color={wall} roughness={0.7} /></mesh>
          <mesh position={[1.6 + WW / 2, 1.2, 0]} receiveShadow><boxGeometry args={[3.2, 2.6, 0.12]} /><meshStandardMaterial color={wall} roughness={0.7} /></mesh>
          <mesh position={[0, (WY - WH / 2 - 0.1) / 2, 0]} receiveShadow><boxGeometry args={[WW, WY - WH / 2 + 0.1, 0.12]} /><meshStandardMaterial color={wall} roughness={0.7} /></mesh>
          <mesh position={[0, (WY + WH / 2 + 2.5) / 2, 0]} receiveShadow><boxGeometry args={[WW, 2.5 - WY - WH / 2, 0.12]} /><meshStandardMaterial color={wall} roughness={0.7} /></mesh>
          {/* the rounded frame round the opening and the shade, slid up */}
          {[[0, WY + WH / 2, WW + 0.08, 0.05], [0, WY - WH / 2, WW + 0.08, 0.05], [-WW / 2, WY, 0.05, WH + 0.08], [WW / 2, WY, 0.05, WH + 0.08]].map(([x, y, w, h], i) => (
            <mesh key={i} position={[x!, y!, 0.07]}><boxGeometry args={[w!, h!, 0.04]} /><meshStandardMaterial color="#d3d0c8" roughness={0.5} /></mesh>
          ))}
          <mesh position={[0, WY + WH / 2 - 0.05, 0.08]}><boxGeometry args={[WW - 0.04, 0.08, 0.02]} /><meshStandardMaterial color="#cfcabe" roughness={0.6} /></mesh>
        </group>
        <mesh position={[0, 0, -0.5]} rotation-x={-Math.PI / 2}><planeGeometry args={[6, 4]} /><meshStandardMaterial color="#4a5568" roughness={0.9} /></mesh>
        {/* his seat and the row behind (the seats face +x) */}
        <group position={[0, 0, -1.2]}><Seat color="#2c4a7a" /></group>
        <group position={[-0.85, 0, -1.2]}><Seat color="#2c4a7a" /></group>
        <group position={[-0.85, 0, -0.62]}><Seat color="#2c4a7a" /></group>
        <Jolt f={f} hit={[family, armrest, pictures]}>
          {/* the passenger in the window seat: legs, torso, shoulders, a head with a face that turns and shuts its eyes */}
          <group position={[0, 0.5, -1.2]} rotation-y={Math.PI / 2}>
            <mesh position={[0, 0.06, 0.25]} rotation-x={Math.PI / 2}><capsuleGeometry args={[0.07, 0.35, 4, 10]} /><meshStandardMaterial color="#2c3645" roughness={0.9} /></mesh>
            <mesh position={[0.1, 0.06, 0.25]} rotation-x={Math.PI / 2}><capsuleGeometry args={[0.07, 0.35, 4, 10]} /><meshStandardMaterial color="#2c3645" roughness={0.9} /></mesh>
            <mesh position={[0.05, 0.38, -0.02]} castShadow><capsuleGeometry args={[0.16, 0.3, 6, 14]} /><meshStandardMaterial color="#b8483a" roughness={0.85} /></mesh>
            <mesh position={[0.05, 0.58, -0.02]} rotation-z={Math.PI / 2}><capsuleGeometry args={[0.08, 0.3, 4, 10]} /><meshStandardMaterial color="#b8483a" roughness={0.85} /></mesh>
            <mesh position={[0.05, 0.68, -0.02]}><cylinderGeometry args={[0.045, 0.05, 0.08, 12]} /><meshStandardMaterial color={skin} roughness={0.7} /></mesh>
            <group position={[0.05, 0.82, -0.02]} rotation-y={0.9 * look} rotation-x={0.12 * shut}>
              <mesh castShadow scale={[1, 1.12, 1]}><sphereGeometry args={[0.105, 24, 18]} /><meshStandardMaterial color={skin} roughness={0.7} /></mesh>
              {/* hair over the top and back */}
              <mesh position={[0, 0.03, -0.012]} scale={[1.05, 1.1, 1.08]}><sphereGeometry args={[0.105, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.52]} /><meshStandardMaterial color="#3a2a20" roughness={0.9} /></mesh>
              {/* ears, nose, brows, eyes and lids */}
              {[-1, 1].map((s) => <mesh key={`e${s}`} position={[s * 0.104, 0, -0.005]} scale={[0.4, 1, 0.7]}><sphereGeometry args={[0.03, 10, 8]} /><meshStandardMaterial color={skin} roughness={0.7} /></mesh>)}
              <mesh position={[0, -0.015, 0.105]} rotation-x={0.3}><coneGeometry args={[0.018, 0.045, 8]} /><meshStandardMaterial color="#d9a47f" roughness={0.7} /></mesh>
              {[-1, 1].map((s) => (
                <group key={`y${s}`} position={[s * 0.038, 0.022, 0.092]}>
                  <group scale={[1, Math.max(0.04, 1 - Math.max(shut, blink)), 1]}>
                    <mesh><sphereGeometry args={[0.014, 10, 8]} /><meshStandardMaterial color="#f5f2ec" roughness={0.3} /></mesh>
                    <mesh position={[0, 0, 0.009]}><sphereGeometry args={[0.008, 8, 6]} /><meshStandardMaterial color="#2a1d14" roughness={0.3} /></mesh>
                  </group>
                  {/* the lid: the eye closes to a dark lash line */}
                  {Math.max(shut, blink) > 0.5 && <mesh position={[0, -0.002, 0.012]}><boxGeometry args={[0.03, 0.005, 0.006]} /><meshStandardMaterial color="#3a2a20" roughness={0.9} /></mesh>}
                  <mesh position={[0, 0.03 - 0.008 * shut, 0.004]} rotation-z={s * 0.15 * shut}><boxGeometry args={[0.03, 0.006, 0.01]} /><meshStandardMaterial color="#3a2a20" roughness={0.9} /></mesh>
                </group>
              ))}
              <mesh position={[0, -0.055, 0.094]} rotation-z={Math.PI / 2}><capsuleGeometry args={[0.004, 0.028 - 0.012 * shut, 3, 6]} /><meshStandardMaterial color="#9c5b4a" roughness={0.6} /></mesh>
            </group>
            {/* the window-side arm down to the armrest, the hand gripping its front end, fingers curling over the edge */}
            <mesh position={[0.25, 0.43, -0.02]} rotation-z={0.3} castShadow><capsuleGeometry args={[0.05, 0.2, 4, 8]} /><meshStandardMaterial color="#b8483a" roughness={0.85} /></mesh>
            <mesh position={[0.3, 0.24, 0.08]} rotation-x={1.25} castShadow><capsuleGeometry args={[0.04, 0.2, 4, 8]} /><meshStandardMaterial color={skin} roughness={0.7} /></mesh>
            <group position={[0.3, 0.19 + 0.006 * grip, 0.2]}>
              <mesh castShadow scale={[0.85, 0.42, 1]}><sphereGeometry args={[0.05, 14, 10]} /><meshStandardMaterial color={skin} roughness={0.7} /></mesh>
              {/* four fingers out over the armrest's end, bending down round it as he grips */}
              {[-0.033, -0.011, 0.011, 0.033].map((x, i) => (
                <group key={i} position={[x, 0.004, 0.045]} rotation-x={0.35 + 0.9 * grip}>
                  <mesh position={[0, 0, 0.022]} rotation-x={Math.PI / 2}><capsuleGeometry args={[0.0105, 0.03 - (i === 0 || i === 3 ? 0.006 : 0), 4, 8]} /><meshStandardMaterial color={skin} roughness={0.7} /></mesh>
                  <group position={[0, 0, 0.044]} rotation-x={0.4 + 0.9 * grip}>
                    <mesh position={[0, 0, 0.014]} rotation-x={Math.PI / 2}><capsuleGeometry args={[0.0098, 0.018, 4, 8]} /><meshStandardMaterial color={skin} roughness={0.7} /></mesh>
                  </group>
                </group>
              ))}
              <mesh position={[-0.05, -0.005, 0.02]} rotation-z={0.6} rotation-x={1.2}><capsuleGeometry args={[0.011, 0.03, 4, 6]} /><meshStandardMaterial color={skin} roughness={0.7} /></mesh>
            </group>
            {/* the aisle-side arm resting on his lap */}
            <mesh position={[-0.2, 0.43, -0.02]} rotation-z={-0.3} castShadow><capsuleGeometry args={[0.05, 0.2, 4, 8]} /><meshStandardMaterial color="#b8483a" roughness={0.85} /></mesh>
            <mesh position={[-0.14, 0.24, 0.1]} rotation-x={1.35} rotation-z={0.3} castShadow><capsuleGeometry args={[0.04, 0.2, 4, 8]} /><meshStandardMaterial color={skin} roughness={0.7} /></mesh>
            <mesh position={[-0.06, 0.22, 0.24]} scale={[0.85, 0.42, 1]}><sphereGeometry args={[0.05, 14, 10]} /><meshStandardMaterial color={skin} roughness={0.7} /></mesh>
          </group>
        </Jolt>
        {/* outside: the airliner's own wing reaching out and back below the window (it dips on "airliner"), the engine
         * under it, and far off the white glider */}
        <group position={[-2.5, -1.7, -3.0]} rotation-x={0.1 - 0.5 * dip}>
          {/* swept back (toward -x, the airliner flies +x) so the outer wing sits in the window's view */}
          <group rotation-y={0.55}>
            <mesh position={[0, 0, -11.5]} castShadow><boxGeometry args={[6.4, 0.3, 23]} /><meshStandardMaterial color="#8e979f" roughness={0.6} metalness={0.15} /></mesh>
            <mesh position={[3.0, 0.03, -11.5]}><boxGeometry args={[0.6, 0.34, 23]} /><meshStandardMaterial color="#6f7880" roughness={0.4} metalness={0.4} /></mesh>
            <mesh position={[-3.0, 0.17, -11]}><boxGeometry args={[0.12, 0.02, 20]} /><meshStandardMaterial color="#5b636a" roughness={0.5} /></mesh>
            <mesh position={[0.5, 0.3, -23]}><sphereGeometry args={[0.12, 8, 6]} /><meshStandardMaterial color="#ff2020" emissive="#ff2020" emissiveIntensity={2} /></mesh>
          </group>
          <mesh position={[-3.6, -2.0, -7.2]} rotation-z={Math.PI / 2}><cylinderGeometry args={[1.2, 1.05, 4.4, 24]} /><meshStandardMaterial color="#c7cbcf" roughness={0.35} metalness={0.5} /></mesh>
        </group>
        {/* farm fields far below: the horizon tips in the window as the airliner banks and turns in */}
        <group rotation-z={-0.9 * dip}>
          <mesh position={[0, -260, -700]} rotation-x={-Math.PI / 2}><planeGeometry args={[6000, 3000]} /><meshStandardMaterial color="#8fa95a" roughness={1} /></mesh>
        </group>
        {f >= glider - 10 && (
          <group position={[gx, -4.2 + 0.5 * Math.sin((f - glider) / 18), -80]} rotation-z={0.1 * Math.sin(f / 22)} rotation-y={0.25}>
            <mesh><boxGeometry args={[1.2, 0.15, 18]} /><meshStandardMaterial color="#ffffff" roughness={0.4} /></mesh>
            <mesh position={[-2.4, -0.25, 0]} rotation-z={Math.PI / 2}><capsuleGeometry args={[0.35, 6, 6, 10]} /><meshStandardMaterial color="#ffffff" roughness={0.4} /></mesh>
            <mesh position={[-5.6, 0.8, 0]}><boxGeometry args={[0.8, 1.5, 0.1]} /><meshStandardMaterial color="#ffffff" roughness={0.4} /></mesh>
            <mesh position={[-5.8, 1.5, 0]}><boxGeometry args={[0.6, 0.08, 3.2]} /><meshStandardMaterial color="#ffffff" roughness={0.4} /></mesh>
          </group>
        )}
      </Stage3D>
    </Freeze>
  );
};
export default Share;
