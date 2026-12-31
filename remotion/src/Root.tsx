import React from "react";
import { Composition, Still } from "remotion";
import "./design/fonts";
import { calculateStoryMetadata, StoryVideo, type StoryProps } from "./compositions/StoryVideo";
import { ModelSheet } from "./compositions/ModelSheet";
import { calculateThumbnailMetadata, THUMB, Thumbnail } from "./compositions/Thumbnail";
import type { Timeline } from "./contract/timeline";
import sample from "./fixtures/sample-timeline.json";
import { ActingTest } from "./sheets/ActingTest";
import { CharacterSheet } from "./sheets/CharacterSheet";
import { Promo, type PromoProps } from "./promo/Promo";
import { PromoThumb } from "./promo/Thumb";
import { ChannelAvatar as GlobalAvatar, ChannelBanner as GlobalBanner } from "./promo/Channel";
import { MapSheet } from "./sheets/MapSheet";
import { IndiaSheet } from "./sheets/IndiaSheet";
import { FlagSheet } from "./sheets/FlagSheet";
import { NatureSheet } from "./sheets/NatureSheet";
import { WaterSheet } from "./sheets/WaterSheet";
import { MechanismSheet } from "./sheets/MechanismSheet";
import { StudyPiecesSheet } from "./sheets/StudyPiecesSheet";
import { StudyPiecesSheet2 } from "./sheets/StudyPiecesSheet2";
import { StudyPiecesSheet3 } from "./sheets/StudyPiecesSheet3";
import { StudyPiecesSheet4 } from "./sheets/StudyPiecesSheet4";
import { StudyPiecesSheet5 } from "./sheets/StudyPiecesSheet5";
import { StudyPiecesSheet6 } from "./sheets/StudyPiecesSheet6";
import { StudyPiecesSheet7 } from "./sheets/StudyPiecesSheet7";
import { StudyPiecesSheet8 } from "./sheets/StudyPiecesSheet8";
import { StudyPiecesSheet9 } from "./sheets/StudyPiecesSheet9";
import { StudyPiecesSheet10 } from "./sheets/StudyPiecesSheet10";
import { StudyPiecesSheet11 } from "./sheets/StudyPiecesSheet11";
import { StudyPiecesSheet12 } from "./sheets/StudyPiecesSheet12";
import { StudyPiecesSheet13 } from "./sheets/StudyPiecesSheet13";
import { StudyPiecesSheet14 } from "./sheets/StudyPiecesSheet14";
import { StudyPiecesSheet15 } from "./sheets/StudyPiecesSheet15";
import { HomeRoomsSheet } from "./sheets/HomeRoomsSheet";
import { SkyStageSheet } from "./sheets/SkyStageSheet";
import { CrewSheet } from "./sheets/CrewSheet";
import { DaylightNatureSheet } from "./sheets/DaylightNatureSheet";
import { PhysicsSheet } from "./sheets/PhysicsSheet";
import { ChoroplethSheet } from "./sheets/ChoroplethSheet";
import { ClaimsSheet } from "./sheets/ClaimsSheet";
import { MilitarySheet } from "./sheets/MilitarySheet";
import { UnionSheet } from "./sheets/UnionSheet";
import { ShapesSheet } from "./sheets/ShapesSheet";
import { FlagPlaySheet } from "./sheets/FlagPlaySheet";
import { LongKitSheet } from "./sheets/LongKitSheet";
import { EliminationSheet } from "./sheets/EliminationSheet";
import { SizedBySheet } from "./sheets/SizedBySheet";
import { HistorySheet } from "./sheets/HistorySheet";
import { GeoAvatar, GeoBanner } from "./sheets/GeoBrand";
import { TechFlatDemos } from "./flat/tech/Demo";
import { TechAvatar, TechBanner } from "./sheets/TechBrand";
import { TECH3D_DEMO, Tech3DDemo } from "./three/demo/Tech3DDemo";
import { TECH3D_DEMO2, Tech3DDemo2 } from "./three/demo/Tech3DDemo2";
import { DISASTER3D_DEMO, Disaster3DDemo } from "./three/demo/Disaster3DDemo";
import { OPERATION3D_DEMO, Operation3DDemo } from "./three/demo/Operation3DDemo";
import { STUDIED3D_DEMO, Studied3DDemo } from "./three/demo/Studied3DDemo";
import { ATMOS3D_DEMO, Atmos3DDemo } from "./three/demo/Atmos3DDemo";
import { FACE3D_DEMO, Face3DDemo } from "./three/demo/Face3DDemo";
import { calculateLongThumb3DMetadata, LONG_THUMB3D, LongThumb3D } from "./compositions/LongThumb3D";
import { Thumb3DDemos } from "./three/demo/Thumb3DDemos";
import { DocDemos } from "./doc/Demo";
import { StageDemos } from "./doc/demos/StageDemo";
import { DocCaptionDemo } from "./fx/chunkCaptions.demo";
import { KchAvatar, KchBanner } from "./sheets/KchBrand";
import { DisasterKitDemo } from "./disaster/Demo";
import { HANDPUMP_SAMPLE, HandPumpSample } from "./labs/handpump/HandPumpSample";
import { BICYCLE_INVENTION, BicycleInvention } from "./labs/bicycle/BicycleInvention";

export const Root: React.FC = () => (
  <>
    {/* the real compositions: a timeline from renderer/timeline/build.py comes in as --props */}
    <Composition id="Story" component={StoryVideo} calculateMetadata={calculateStoryMetadata}
      defaultProps={{ timeline: sample as unknown as Timeline } satisfies StoryProps}
      durationInFrames={300} fps={30} width={1920} height={1080} />
    <Still id="Thumbnail" component={Thumbnail} calculateMetadata={calculateThumbnailMetadata}
      defaultProps={{ timeline: sample as unknown as Timeline } satisfies StoryProps} width={THUMB.width} height={THUMB.height} />
    {/* a long video's 3D thumbnail (thumbnail.engine "3d"): its own Thumb3D.tsx in the thumb look, words on top */}
    <Still id="LongThumb3D" component={LongThumb3D} calculateMetadata={calculateLongThumb3DMetadata}
      defaultProps={{ timeline: sample as unknown as Timeline } satisfies StoryProps} {...LONG_THUMB3D} />
    {/* a 3D Short's model on its turntable, one view a frame (generator/models.py) */}
    <Composition id="ModelSheet" component={ModelSheet} defaultProps={{ video: "", component: "" }} durationInFrames={6} fps={30} width={720} height={720} />
    {/* approval sheets */}
    <Still id="CharacterSheet" component={CharacterSheet} width={1920} height={1080} />
    <Composition id="ActingTest" component={ActingTest} durationInFrames={300} fps={30} width={1920} height={1080} />
    <Composition id="MapSheet" component={MapSheet} durationInFrames={420} fps={30} width={1080} height={1920} />
    <Composition id="IndiaSheet" component={IndiaSheet} durationInFrames={240} fps={30} width={1080} height={1920} />
    <Composition id="FlagSheet" component={FlagSheet} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="NatureSheet" component={NatureSheet} durationInFrames={120} fps={30} width={1080} height={1920} />
    <Composition id="WaterSheet" component={WaterSheet} durationInFrames={120} fps={30} width={1080} height={1920} />
    <Composition id="MechanismSheet" component={MechanismSheet} durationInFrames={90} fps={30} width={1080} height={1920} />
    <Composition id="StudyPiecesSheet" component={StudyPiecesSheet} durationInFrames={90} fps={30} width={1080} height={1920} />
    <Composition id="StudyPiecesSheet2" component={StudyPiecesSheet2} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="StudyPiecesSheet3" component={StudyPiecesSheet3} durationInFrames={120} fps={30} width={1080} height={1920} />
    <Composition id="StudyPiecesSheet4" component={StudyPiecesSheet4} durationInFrames={90} fps={30} width={1080} height={1920} />
    <Composition id="StudyPiecesSheet5" component={StudyPiecesSheet5} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="StudyPiecesSheet6" component={StudyPiecesSheet6} durationInFrames={90} fps={30} width={1920} height={1080} />
    <Composition id="StudyPiecesSheet7" component={StudyPiecesSheet7} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="StudyPiecesSheet8" component={StudyPiecesSheet8} durationInFrames={90} fps={30} width={1080} height={1920} />
    <Composition id="StudyPiecesSheet9" component={StudyPiecesSheet9} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="StudyPiecesSheet10" component={StudyPiecesSheet10} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="StudyPiecesSheet11" component={StudyPiecesSheet11} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="StudyPiecesSheet12" component={StudyPiecesSheet12} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="StudyPiecesSheet13" component={StudyPiecesSheet13} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="StudyPiecesSheet14" component={StudyPiecesSheet14} durationInFrames={40} fps={30} width={1080} height={1920} />
    <Composition id="StudyPiecesSheet15" component={StudyPiecesSheet15} durationInFrames={120} fps={30} width={1080} height={1920} />
    <Composition id="HomeRoomsSheet" component={HomeRoomsSheet} durationInFrames={11} fps={30} width={1080} height={1920} />
    <Composition id="SkyStageSheet" component={SkyStageSheet} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="CrewSheet" component={CrewSheet} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="DaylightNatureSheet" component={DaylightNatureSheet} durationInFrames={90} fps={30} width={1080} height={1920} />
    <Composition id="PhysicsSheet" component={PhysicsSheet} durationInFrames={450} fps={30} width={1080} height={1920} />
    <Composition id="ChoroplethSheet" component={ChoroplethSheet} durationInFrames={420} fps={30} width={1080} height={1920} />
    <Composition id="ClaimsSheet" component={ClaimsSheet} durationInFrames={270} fps={30} width={1080} height={1920} />
    <Composition id="MilitarySheet" component={MilitarySheet} durationInFrames={240} fps={30} width={1080} height={1920} />
    <Composition id="UnionSheet" component={UnionSheet} durationInFrames={180} fps={30} width={1080} height={1920} />
    <Composition id="ShapesSheet" component={ShapesSheet} durationInFrames={240} fps={30} width={1080} height={1920} />
    <Composition id="FlagPlaySheet" component={FlagPlaySheet} durationInFrames={180} fps={30} width={1080} height={1920} />
    {/* the geography channel's long videos (1920 × 1080): the older map pieces checked at landscape size */}
    <Composition id="LongKitSheet" component={LongKitSheet} durationInFrames={870} fps={30} width={1920} height={1080} />
    <Composition id="EliminationSheet" component={EliminationSheet} durationInFrames={360} fps={30} width={1920} height={1080} />
    <Composition id="SizedBySheet" component={SizedBySheet} durationInFrames={240} fps={30} width={1920} height={1080} />
    <Composition id="HistorySheet" component={HistorySheet} durationInFrames={300} fps={30} width={1920} height={1080} />
    <Still id="GeoAvatar" component={GeoAvatar} width={800} height={800} />
    <Still id="GeoBanner" component={GeoBanner} width={2560} height={1440} />
    <TechFlatDemos />
    {/* the documentary editor (src/doc, business documentaries channel): a test reel in both formats */}
    <DocDemos />
    <StageDemos />
    <DocCaptionDemo />
    {/* the disasters channel 2D/doc kit (src/disaster): every piece in three looks */}
    <DisasterKitDemo />
    <Still id="KchAvatar" component={KchAvatar} width={800} height={800} />
    <Still id="KchBanner" component={KchBanner} width={2560} height={1440} />
    <Still id="TechAvatar" component={TechAvatar} width={800} height={800} />
    <Still id="TechBanner" component={TechBanner} width={2560} height={1440} />
    {/* the 3D kit (src/three, tech channel): one demo Short using every piece */}
    <Composition id="Tech3DDemo" component={Tech3DDemo} {...TECH3D_DEMO} />
    <Composition id="Tech3DDemo2" component={Tech3DDemo2} {...TECH3D_DEMO2} />
    {/* labs: a realistic daylight 3D sample for a possible Hindi engineering niche (no channel uses it) */}
    <Composition id="HandPumpSample" component={HandPumpSample} {...HANDPUMP_SAMPLE} />
    <Composition id="BicycleInvention" component={BicycleInvention} {...BICYCLE_INVENTION} />
    <Composition id="Disaster3DDemo" component={Disaster3DDemo} {...DISASTER3D_DEMO} />
    <Composition id="Operation3DDemo" component={Operation3DDemo} {...OPERATION3D_DEMO} />
    <Composition id="Studied3DDemo" component={Studied3DDemo} {...STUDIED3D_DEMO} />
    <Composition id="Atmos3DDemo" component={Atmos3DDemo} {...ATMOS3D_DEMO} />
    <Composition id="Face3DDemo" component={Face3DDemo} {...FACE3D_DEMO} />
    <Thumb3DDemos />
    {/* the owner's own explainer: how the channel's motion graphics are made with Claude + Remotion */}
    <Composition id="Promo" component={Promo} fps={30} width={1920} height={1080} durationInFrames={300}
      defaultProps={{ scenes: [], durationInFrames: 300 } satisfies PromoProps}
      calculateMetadata={({ props }) => ({ durationInFrames: props.durationInFrames || 300 })} />
    <Still id="PromoThumb" component={PromoThumb} width={1280} height={720} />
    <Still id="GlobalBanner" component={GlobalBanner} width={2560} height={1440} defaultProps={{ guides: false }} />
    <Still id="GlobalAvatar" component={GlobalAvatar} width={800} height={800} />
  </>
);
