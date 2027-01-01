// HANDOFF: keys from Dave to Ray
import * as P from '../people.js';
import {RoundedBoxGeometry} from '../people.js';
import {car} from '../car.js';
export default c=>{const {V,THREE,mat,mesh}=c,scene=c.world({mood:'day',sun:V(-.35,.6,.62)});c.water(scene);scene.add(c.bridge());c.shore(scene,-3900);
 const z0=930,y0=c.deckY(z0)+.15,G=new THREE.Group();G.position.set(-6,y0,z0);scene.add(G);
 const asp=mat('#6b6e72',.95);mesh(new THREE.BoxGeometry(70,.3,160),asp,6,-.15,-20,G);
 for(const x of [-3.2,9])for(let i=0;i<12;i++)mesh(new THREE.BoxGeometry(.14,.02,3),mat('#f4f1e4',.8),x,.01,-4-i*8,G);
 // toll booth behind, left
 const B=new THREE.Group();B.position.set(-4.3,0,-9);G.add(B);mesh(new RoundedBoxGeometry(1.8,1.1,2.4,4,.05),mat('#2f6b57',.6),0,.55,0,B);mesh(new THREE.BoxGeometry(1.7,1.1,2.3),new THREE.MeshPhysicalMaterial({color:'#9cc4d2',roughness:.1,metalness:.2}),0,1.65,0,B);mesh(new RoundedBoxGeometry(2.6,.28,3.2,4,.08),mat(c.IVORY,.6),0,2.34,0,B);for(const x of [-.86,.86])for(const z of [-1.15,0,1.15])mesh(new THREE.BoxGeometry(.08,1.1,.08),mat(c.IVORY,.6),x,1.65,z,B);
 const C=car();C.scale.setScalar(1.12);C.position.set(.98,0,-.42);C.rotation.y=.9;G.add(C);
 const dp=V(.5,1.42,.1),dr=[.42,-.95,0];
 const dave=P.person('dave',{hk:.165,headAt:V(0,.235,.1),headYaw:.34,headPitch:-.3,headRoll:.07,expr:{lid:1,low:1,iris:.78,gaze:[-.34,-.1],mouth:'grimace',sweat:4,brow:[[.1,.73],[.32,.71],[.6,.55]]},arms:P.localArms(dp,dr,{R:{elbow:V(.27,1.2,.3),wrist:V(.1,1.385,.4),fingers:V(-1,.12,.08),palm:V(.05,-.75,.6),pose:'pinch',pale:.6,k:1.3},L:{elbow:V(.68,1.3,.5),wrist:V(.5,1.235,.52),fingers:V(-.9,-.1,-.1),palm:V(0,-1,-.1),pose:'relax',pale:.5,k:1.25}})});
 dave.position.copy(dp);dave.rotation.set(...dr,'YXZ');G.add(dave);
 const k=P.keys(1.75);dave.updateMatrixWorld(true);G.updateMatrixWorld(true);const h=dave.userData.handR;const tip=G.worldToLocal(h.localToWorld(V(.018,.118,.064)));k.position.copy(tip);k.rotation.y=.4;G.add(k);
 const rp=V(-.52,1.4,.0),rr=[0,.95,0];
 const ray=P.person('ray',{hk:.155,headAt:V(0,.25,.04),headYaw:-.42,headPitch:.1,expr:{lid:.66,low:.8,gaze:[.28,-.1],mouth:'smile',brow:[[.14,.53],[.34,.6],[.58,.52]]},arms:P.localArms(rp,rr,{L:{elbow:V(-.42,1.07,.3),wrist:V(-.22,1.06,.42),fingers:V(1,.02,-.02),palm:V(0,1,.25),pose:'open',k:1.25},R:{elbow:V(-.72,1.12,.1),wrist:V(-.68,.9,.2),fingers:V(.1,-1,.1),palm:V(1,0,0),pose:'relax'}})});
 ray.position.copy(rp);ray.rotation.set(...rr,'YXZ');G.add(ray);
 const at=V(-.12,1.34,0).add(G.position);c.sunLight(scene,at,4,4096);
 return{scene,camera:c.cam(V(-.09,1.5,2.62).add(G.position),V(-.05,1.27,0).add(G.position),45,.3,30000),caption:['…someone else drives','their car across.'],ao:.12,vignette:.3}}
