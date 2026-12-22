// Shared set for v-20261222-74 (the Samrat Yantra at Jantar Mantar, Jaipur): the instrument (three/daylight/samrat.tsx)
// in its courtyard (three/daylight/jaipur.tsx). The gnomon runs along z (south +z), the west scale (-x) holds the
// morning shadow; the sun is set from an hour angle so the real shadow falls on the scale and moves.
export * from "../../three/daylight/jaipur";
export { BrassSundial as GardenSundial } from "../../three/daylight/sundial";
export { SamratYantra, SY, edgeAt, scaleAt, sunAt, polar, eqDown } from "../../three/daylight/samrat";
export { motion } from "../../flat/kit";
export { Punch } from "../../three/daylight/howrah";
export default {};
