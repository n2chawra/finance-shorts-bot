// HOOK: driver's view, hands crushing the wheel, terrified eyes in the mirror
import * as P from '../people.js';
import {RoundedBoxGeometry} from '../people.js';
export default c=>{const {V,THREE,mat,mesh}=c;
 // ---- face for the mirror
 const fs=c.world({mood:'day',sun:V(.5,.55,.8)});const f=P.head('dave',{lid:1,low:1,gaze:[0,.02],iris:.72,mouth:'grimace',sweat:5,brow:[[.1,.74],[.32,.72],[.6,.56]]});fs.add(f);
 const back=mesh(new THREE.PlaneGeometry(14,8),mat('#77706a',.9),0,0,-5,fs);const rw=mesh(new THREE.PlaneGeometry(6.4,1.7),new THREE.MeshBasicMaterial({color:'#bfe0f2'}),0,1.0,-4.9,fs);
 mesh(new RoundedBoxGeometry(2.2,2.6,.6,6,.25),mat('#3c3a40',.85),0,-.9,-1.6,fs);c.sunLight(fs,V(0,0,0),3,2048);
 const fc=new THREE.PerspectiveCamera(14.5,2.55,.1,60);fc.position.set(0,.36,5.4);fc.lookAt(0,.34,0);const rt=new THREE.WebGLRenderTarget(1530,600,{type:THREE.HalfFloatType,samples:4});
 c.renderer.setRenderTarget(rt);c.renderer.render(fs,fc);c.renderer.setRenderTarget(null);
 // ---- outside
 const scene=c.world({mood:'day',sun:V(-.5,.55,.42)});c.water(scene);scene.add(c.bridge());c.shore(scene,-3900);
 const ez=579+290,eye=V(2.25,c.deckY(ez)+1.32,ez),C=new THREE.Group();C.position.copy(eye);scene.add(C);
 // ---- cabin (eye = origin, forward -z)
 const dash=mat('#4a4d55',.78),dark=mat('#2a2d34',.7),trim=mat('#8b9096',.3,.7);
 const d1=mesh(new RoundedBoxGeometry(2.4,.3,.75,8,.09),dash,.2,-.4,-1.12,C);d1.rotation.x=.06;
 const hood=mesh(new RoundedBoxGeometry(.44,.17,.3,8,.06),dark,0,-.225,-.93,C);
 const gauge=c.tex(1024,300,(g,w,h)=>{g.fillStyle='#07090c';g.fillRect(0,0,w,h);for(const [x,t,a] of [[512,'MPH',-2.2],[130,'',-1.9],[894,'',-2.4]]){g.strokeStyle='#dfe6ea';g.lineWidth=8;g.beginPath();g.arc(x,170,120,2.5,6.9);g.stroke();for(let i=0;i<=10;i++){const q=2.5+i*.44;g.lineWidth=5;g.beginPath();g.moveTo(x+Math.cos(q)*118,170+Math.sin(q)*118);g.lineTo(x+Math.cos(q)*94,170+Math.sin(q)*94);g.stroke()}g.strokeStyle='#ff4a2e';g.lineWidth=9;g.beginPath();g.moveTo(x,170);g.lineTo(x+Math.cos(a-.6)*100,170+Math.sin(a-.6)*100);g.stroke();g.fillStyle='#dfe6ea';g.font='700 30px sans-serif';g.textAlign='center';g.fillText(t,x,240)}});
 const gp=mesh(new THREE.PlaneGeometry(.37,.108),new THREE.MeshBasicMaterial({map:gauge}),0,-.222,-.777,C);gp.rotation.x=-.05;
 const hd=mesh(new RoundedBoxGeometry(1.9,.2,1.5,8,.09),new THREE.MeshPhysicalMaterial({color:'#12606b',roughness:.35,metalness:.35,clearcoat:1,clearcoatRoughness:.05}),.35,-.6,-2.5,C);hd.rotation.x=-.03;
 // windshield frame
 const fr=mat('#33363d',.8);P.taper([V(-.56,-.3,-1.45),V(-.4,.16,-1.05),V(-.3,.46,-.7)],[.045,.045,.05],fr,C);P.taper([V(1.5,-.3,-1.4),V(1.1,.5,-.7)],[.05,.05],fr,C);
 const roof=mesh(new RoundedBoxGeometry(2.4,.06,.9,6,.03),mat('#cfc8bb',.95,0,{emissive:'#8f887c',emissiveIntensity:.45}),.2,.447,-.42,C);roof.rotation.x=-.05;
 // mirror
 const M=new THREE.Group();M.position.set(.02,.263,-.6);M.rotation.set(.16,-.04,.02);C.add(M);const mw=.272,mh=.107;mesh(new RoundedBoxGeometry(mw+.02,mh+.02,.026,8,.012),dark,0,0,-.014,M);
 const mt=new THREE.MeshBasicMaterial({map:rt.texture});const mp=mesh(new THREE.PlaneGeometry(mw,mh),mt,0,0,.0005,M);mp.castShadow=false;P.taper([V(0,.04,-.03),V(0,.13,-.08),V(0,.2,-.1)],[.011,.011,.014],dark,M);
 // wheel
 const S=new THREE.Group();S.position.set(0,-.262,-.66);S.rotation.x=-.42;C.add(S);const R=.2,leather=mat('#332c29',.5);mesh(new THREE.TorusGeometry(R,.0165,24,120),leather,0,0,0,S);mesh(new RoundedBoxGeometry(.15,.11,.04,8,.018),leather,0,-.01,-.02,S);
 for(const [x,y] of [[-.19,-.02],[.19,-.02],[0,-.19]])P.taper([V(x*.3,y*.3,-.02),V(x,y,0)],[.022,.014],dark,S);const em=mesh(new THREE.TorusGeometry(.019,.0035,12,40),trim,0,-.005,.003,S);em.scale.x=1.25;
 // hands: fingers over the rim, backs to us
 const plaid=P.plaid();for(const s of [-1,1]){const a=Math.PI/2-s*.74,rim=V(Math.cos(a)*R,Math.sin(a)*R,0),out=rim.clone().normalize(),fw=V(0,0,-1);
  const h=P.hand(s>0?1:-1,'grip',{pale:1,k:1.2,thumb:[[.046,.055,.012],[.062,.082,.026],[.068,.1,.05]]});const fing=out.clone().multiplyScalar(.55).add(V(-s*.12,.6,-.08)),f=fing.normalize();const wrist=rim.clone().addScaledVector(f,-.128).add(V(0,0,.05));P.aim(h,wrist,f,fw.clone().add(V(0,0,0)));S.add(h);
  const c0=wrist.clone().addScaledVector(f,-.03);P.taper([c0,c0.clone().add(V(s*.055,-.1,.07)),c0.clone().add(V(s*.17,-.28,.2))],[.05,.062,.078],plaid,S,{uv:5});P.taper([c0.clone().addScaledVector(f,-.012),c0.clone().addScaledVector(f,.014)],[.053,.053],plaid,S,{seg:4,uv:5})}
 c.sunLight(scene,eye.clone().add(V(0,0,-.7)),1.4,4096);const fill=new THREE.PointLight('#ffdcb8',1.1,3);fill.position.copy(eye).add(V(.05,.12,.05));scene.add(fill);
 return{scene,camera:c.cam(eye,eye.clone().add(V(0,0,-1)),62,.15,30000),caption:['Some people are so scared','of this bridge…'],vignette:.3}}
