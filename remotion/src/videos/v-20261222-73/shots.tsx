// Shared views and sign spots for v-20261222-73 (the hook's first view is also the loop's last).
import type { V3 } from "../../three/daylight/stage";

/** close on the high side pipe: petrol running down it past the sight glass, the sign beside it */
export const HOOK_VIEW = { pos: [12.6, 44.2, 9.6] as V3, look: [4.9, 42.2, 0.4] as V3, fov: 40 };
export const PET_TAG = { at: [7.0, 42.3, 0.9] as V3, w: 2.4, ry: 0.55 };
export const TAR_TAG = { at: [18.8, 3.0, 5.5] as V3, w: 2.6, ry: 0.55 };
export const ROAD_TAG = { at: [19.6, 2.7, 7.8] as V3, w: 2.6, ry: 2.27 };
export default {};
