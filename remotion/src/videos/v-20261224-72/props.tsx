// Shared set for v-20261224-72: the borewell rig and its compressor (three/daylight/borerig.tsx), the DTH hammer at the
// hole bottom (dthhammer.tsx), the field, the ground in section and the small pieces (boreset.tsx), the camera path and
// the frame-true camera from the Jamnagar set, spray from the Tehri set.
export { BoreRig, CompressorTruck, RIG, rigHeadWorldY, rigHole } from "../../three/daylight/borerig";
export { DthHammer, DthBottom, BoreSection, DTH, DTH_SCALE, pistonY, stringR } from "../../three/daylight/dthhammer";
export {
  AirPath, AnnulusChips, BoreWorld, camFront, WellWater, FaceSeep, ChipBurst, ChipHeap, PathChips, Channel, ChipRain, Cracks, CutFlash, DeepWorld, DustCloud, EarthCut, faceYaw, Field, Fountain,
  GhostBucket, HOLE, HX, K, k01, PackedGrit, PumpHead, QFace, RedX, RockFace, rigAirPts, annulusPts, Shaft, Slate, SOIL_ROCK, Villagers,
} from "../../three/daylight/boreset";
export type { Layer } from "../../three/daylight/boreset";
export { CamNow, camPath, Plume } from "../../three/daylight/jamnagar";
export { Spray } from "../../three/daylight/tehriset";
export { Person } from "../../three/daylight/models";
export { motion, SourceLine } from "../../flat/kit";
export default {};
