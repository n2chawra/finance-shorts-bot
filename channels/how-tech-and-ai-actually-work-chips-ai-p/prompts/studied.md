# Studied: rules from videos the owner picked

Written by `workers/study.ts` from the dashboard's Study page and `study/rules.json`; never edit by hand.
Each rule is a technique Gemini saw in a video the owner chose, mapped onto our kit. Use the
technique in your own words, cast and pictures: never their words, characters, art or story beat
for beat. A lesson in `lessons.md`, the recipe or a hard rule wins over anything here.

The director uses a rule with `Our kit` on every beat whose line matches its `when` and records
`params.studied: "<rule id>"`; a rule with only `Build first` waits for the improver to build the piece.

## Rules (most-seen first)

- **R-exploded-3d-assembly** (3d, seen in 2 studies): when When script names internal hardware components: Animate individual 3D mesh components sliding outwards along primary axial grid over 0.5s synced to voice nouns.. Our kit: ExplodedStack3D, ExplodedView
- **R-mechanical-flaw-demonstration** (3d, seen in 1 study): when When describing physical limitations or hazards: Animate dramatic physics impact showing structural failure with dust SFX and text callout.. Our kit: HeapCollapse
- **R-solution-green-highlight** (3d, seen in 1 study): when When explaining new mechanical components or fixes: Apply a semi-transparent bright green shader to 3D components for 1.5 seconds to draw visual focus.. Build first: A 3d piece in remotion/src/three/ that does "Green Solution Overlay": Apply a semi-transparent bright green shader to 3D components for 1.5 seconds to draw visual focus.
- **R-callout-dimension-pop** (figure, seen in 1 study): when when precise physical dimensions are mentioned: Pop arrow lines and bold text directly onto 3D surfaces.. Build first: A figure piece in remotion/src/three/ that does "3D Measurement Callout Pop": Pop arrow lines and bold text directly onto 3D surfaces.
- **R-cross-section-pan-zoom** (camera, seen in 1 study): when when transitioning focus from surface to deep underground: Smoothly push camera past soil cross-section cutaway aligned with narration.. Build first: A camera piece in remotion/src/three/ that does "3D Cross Section Depth Zoom": Smoothly push camera past soil cross-section cutaway aligned with narration.
- **R-problem-solution-escalation** (hook, seen in 1 study): when when scripting sequential upgrades or engineering history: Alternate lines between tactical threat and structural upgrade every 3 seconds.. Build first: A hook piece in remotion/src/three/ that does "Escalating Problem Solution Loop": Alternate lines between tactical threat and structural upgrade every 3 seconds.
- **R-color-glowing-focus** (3d, seen in 1 study): when when narrating a specific key component: Fade in emissive blue or yellow material on target mesh over 0.3s with pointer line.. Our kit: AccentCallout, transition fade
- **R-smooth-glide-pan** (camera, seen in 1 study): when when moving visual context across long assemblies: Translate camera smoothly along Y axis with linear ease over 1.5 seconds.. Build first: A camera piece in remotion/src/three/ that does "Linear Smooth Pan": Translate camera smoothly along Y axis with linear ease over 1.5 seconds.
- **R-x-ray-opacity-reveal** (3d, seen in 1 study): when when explaining interior mechanical parts: Animate outer shell opacity from 100% to 15% over 0.5s while starting interior motion.. Our kit: CutawayReveal
- **R-directional-particle-flow** (3d, seen in 1 study): when When script describes cooling or air movement: Emit small colored point particles traveling vertically along internal ducts matching narration tempo.. Build first: A 3d piece in remotion/src/three/ that does "Thermal Flow Particle Stream": Emit small colored point particles traveling vertically along internal ducts matching narration tempo.
- **R-internal-cutaway-reveal** (3d, seen in 1 study): when When script explains hidden internal mechanics: Hinge or slice top mesh face open over 0.4s to showcase internal liquid or particle visualizers beneath.. Our kit: CutawayReveal
- **R-problem-solution-cadence** (pacing, seen in 1 study): when Introducing each new mechanical component: Show simple state fail, articulate problem, morph model to fix problem, text label appears.. Our kit: FaultHighlight
- **R-tactile-foley-sync** (sound, seen in 1 study): when When 3D parts move, transform, slide, or attach: Pair realistic mechanical sound effect sample directly on keyframe movement start to create tangible physical feedback.. Our kit: sfx on a named event, music bed ducking
- **R-internal-cutaway-animation** (3d, seen in 1 study): when when explaining hidden fluid or thermal mechanics: Slice outer metal mesh, insert fluid particle emitters inside chamber cavity sync with vapor steam particles.. Our kit: CutawayReveal, ProcessSim
- **R-slow-drift-camera** (camera, seen in 1 study): when when holding narrator voiceover on technical objects: Apply subtle constant camera movement on 3D anchor point to avoid visual stillness.. Our kit: LevelLine
- **R-hardware-data-plaque** (text, seen in 1 study): when when presenting monetary statistics or lawsuit fines: Snap a embossed metallic label onto the 3D model drive bay upon audio mention.. Our kit: DataPlaque
- **R-physical-string-metaphor** (3d, seen in 1 study): when when describing financial exclusivity payments between companies: Animate a realistic 3D string attaching a CPU component to PC chassis with elastic bounce physics.. Our kit: StringTie
- **R-literal-process-simulation** (3d, seen in 1 study): when when narrating functional states like boiling or voltage transmission: Animate particle emitters and surface displacement maps synced precisely to audio timestamps.. Our kit: ProcessSim
- **R-procedural-exploded-view** (3d, seen in 1 study): when when describing internal hardware components: Animate outer components translating along axes away from origin over 1.5s with linear easing to reveal sub-assemblies.. Our kit: ExplodedView
- **R-sub-nanometer-zoom-through** (camera, seen in 1 study): when when zooming into silicon scale from full board: Seamless camera push-in through geometric shells while cross-fading level-of-detail models.. Our kit: ScaleZoom, camera push, camera zoom punch, transition zoom-through

## Owner asked / Gemini answered

### Why Train Cars Don't Just Use Chains (owner asked: Script , animation)
- Clean 3D mechanical breakdown video showcasing historical evolution of train couplings using green highlight overlays and callouts.

### How a Normal Basement Becomes the President's Bunker #usa (owner asked: How to animate , script , zooming.)
- Scripting: Use escalating cycles (Problem -> Vulnerability -> Upgrade -> New Threat).
- Animation: Keep visual focus clear by animating objects dropping along camera path.
- Zooming: Pan down cross-section layers synchronously with voice prompts.

### Yamaha Patented An Engine That Makes Zero Power (owner asked: How moving things are animated sp that it looks eye pleasing. Not zig zag camera moves but a nice transitions)
- Animations look pleasing by using smooth X-ray opacity transitions instead of sudden cuts.
- Continuous camera gliding combined with color-coded component highlights guides viewer attention cleanly without disorienting movement.
