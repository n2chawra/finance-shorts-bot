// Shared bits for v-20261206-21 (Ducati's desmodromic valves): backdrop, fog, timing helpers and the camera's usual
// views of the cut-open head and of the bike. Geometry only: no figures here.
import { Easing } from "remotion";
import { cue, type V3 } from "../../three/index";

export const BACK = { top: "#1a1118", bottom: "#050307", glow: "rgba(255,80,60,0.10)" };
export const COLD = { top: "#101826", bottom: "#04060b", glow: "rgba(90,170,255,0.10)" };
export const DUSK = { top: "#3a2a22", bottom: "#0b0706", glow: "rgba(255,170,90,0.14)" };
export const FOG = { color: "#07050a", near: 14, far: 38 };
export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);

/** camshaft turn per frame at a calm idle and flat out */
export const CAM = 0.11;
export const CAM_FAST = 0.42;

/** the cut-open head: centre of the valve train, and a view slightly from the right and above */
export const HEAD: V3 = [-0.55, -0.35, 0];
export const HEAD_DIR: V3 = [0.22, 0.12, 0.97];
/** where to look so the head sits above the captions: aim a little below its middle */
export const HEAD_LOOK: V3 = [-0.5, -0.75, 0];
export const CAMS: V3 = [-1.2, 0.62, 0];
export const VALVE: V3 = [0, -0.6, 0];

/** the bike: a three-quarter front view */
export const BIKE_DIR: V3 = [0.72, 0.2, 0.66];
export const BIKE_LOOK: V3 = [0.0, 0.75, 0];
export default CAM;
