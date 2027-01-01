// END: relief freezing into horror
import * as P from '../people.js';
export default c=>{const {V,THREE,mat,mesh}=c,scene=c.world({mood:{...c.MOODS.gold,top:'#2f6fc0',mid:'#8fb6d6',low:'#ffc98c',cloud:'#fff0dc',fog:'#e9c8a8',cover:.5,shade:'#b98a8a',sunI:3.6,env:.85},sun:V(-.75,.42,.35)});c.water(scene);scene.add(c.bridge());c.shore(scene,-3900);
 const o=V(-450,9,1450),G=new THREE.Group();G.position.copy(o);G.rotation.y=-.345;scene.add(G);G.updateMatrixWorld(true);const r=c.rng(6);
 // grassy overlook
 const g=new THREE.PlaneGeometry(120,70,60,40);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,Math.sin(x*.3)*.12+Math.cos(z*.4+x*.1)*.1-(z<-22?(-22-z)*.9:0))}g.computeVertexNormals();mesh(g,mat('#6f8f42',.95),0,0,-8,G);
 const gr=new THREE.InstancedMesh(new THREE.ConeGeometry(.005,.15,4),mat('#7fa048',.9),40000),q=new THREE.Object3D();for(let i=0;i<40000;i++){q.position.set((r()-.5)*16,.06,.5-r()*12);q.rotation.set((r()-.5)*.6,r()*6,(r()-.5)*.6);q.scale.setScalar(.6+r());q.updateMatrix();gr.setMatrixAt(i,q.matrix)}gr.castShadow=true;G.add(gr);
 for(let i=-6;i<7;i++){mesh(new THREE.BoxGeometry(.16,1,.16),mat('#8a6a48',.9),i*1.9,.5,-9,G)}for(const y of [.5,.85])mesh(new THREE.BoxGeometry(26,.1,.07),mat('#9a7852',.9),0,y,-8.95,G);
 const dave=P.person('dave',{hk:.172,headAt:V(0,.26,.05),headYaw:.05,headPitch:-.02,headRoll:-.06,expr:{lid:1,low:1,iris:.68,gaze:[.0,-.02],mouth:'halfsmile',sweat:2,brow:[[.1,.7],[.33,.74],[.6,.6]],browL:[[.1,.78],[.33,.8],[.6,.66]]},arms:{R:{elbow:V(-.34,-.32,.02),wrist:V(-.21,-.2,.26),fingers:V(.28,.95,.1),palm:V(.25,-.1,1),pose:'open',k:1.25},L:{elbow:V(.34,-.32,.02),wrist:V(.21,-.2,.26),fingers:V(-.28,.95,.1),palm:V(-.25,-.1,1),pose:'open',k:1.25}}});
 dave.position.set(.0,1.5,0);dave.rotation.y=.05;G.add(dave);
 const ray=P.person('ray',{headYaw:0,expr:{lid:.62,low:.55,mouth:'grin',gaze:[0,0]},arms:{L:{elbow:V(.34,.0,.05),wrist:V(.36,.3,.08),fingers:V(.06,1,0),palm:V(0,0,1),pose:'wave',k:1.35},R:{elbow:V(-.27,-.27,-.02),wrist:V(-.24,-.5,.1),fingers:V(.1,-1,.2),palm:V(1,0,0),pose:'relax'}}});ray.position.set(.73,1.42,-3.1);ray.rotation.y=-.2;G.add(ray);
 c.sunLight(scene,G.localToWorld(V(.2,1.3,-1.5)),5,4096);
 return{scene,camera:c.cam(G.localToWorld(V(.0,1.62,2.05)),G.localToWorld(V(.02,1.52,0)),44,.3,30000),caption:['Home is on','the other side.'],ao:.12,vignette:.3,dof:null}}
