// Shared world. Units are metres. The bridge runs along z (midspan z=0, towers z=+-579), driving direction is -z, right-hand lanes x>0.
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {BokehPass} from 'three/addons/postprocessing/BokehPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {Water} from 'three/addons/objects/Water.js';
export {THREE};
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const W=1080,H=1920;
export const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,logarithmicDepthBuffer:false});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
export function rng(s=1){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const mat=(color,rough=.6,metal=0,o={})=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal,...o});
export function tex(w,h,draw,{rx=1,ry=1,srgb=true}={}){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=16;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t}
export function mesh(g,m,x=0,y=0,z=0,parent){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;if(parent)parent.add(o);return o}

/* ---------- sky: gradient + lit clouds + sun; also lights the scene (env) ---------- */
export const MOODS={
 day:{top:'#1559b0',mid:'#5fabe4',low:'#f2dcb4',cloud:'#ffffff',shade:'#b4c6da',cover:.47,sun:'#fff0d2',sunI:3.4,env:.75,fog:'#a9cde4',water:'#06475c'},
 gold:{top:'#2c4f92',mid:'#e59a6a',low:'#ffd28a',cloud:'#ffd9b0',shade:'#8a5f7e',cover:.5,sun:'#ffc27a',sunI:3.8,env:.7,fog:'#f0b98c',water:'#123f58'},
 storm:{top:'#1d2733',mid:'#475866',low:'#9fb0ae',cloud:'#8b9aa3',shade:'#25303a',cover:.72,sun:'#d8e4e6',sunI:1.5,env:.6,fog:'#7e8f96',water:'#16343c'}};
export function world({mood='day',sun=V(-.55,.5,-.5),fogNear=900,fogFar=9000,env=true,clouds=1}={}){
 const M={...(typeof mood==='string'?MOODS[mood]:mood)},scene=new THREE.Scene(),s=sun.clone().normalize();
 const C=c=>new THREE.Color(c);
 const sm=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:C(M.top)},mid:{value:C(M.mid)},low:{value:C(M.low)},cl:{value:C(M.cloud)},sh:{value:C(M.shade)},sc:{value:C(M.sun)},s:{value:s},cover:{value:M.cover*clouds}},
 vertexShader:'varying vec3 d;void main(){d=normalize(position);vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
 fragmentShader:`varying vec3 d;uniform vec3 top,mid,low,cl,sh,sc,s;uniform float cover;
 float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+1.),f.x),f.y),f.z);}
 float fbm(vec3 p){float a=.5,r=0.;for(int i=0;i<6;i++){r+=a*n(p);p=p*2.03+7.1;a*=.5;}return r;}
 void main(){vec3 e=normalize(d);float y=max(e.y,0.);vec3 c=mix(low,mid,smoothstep(0.,.16,y));c=mix(c,top,smoothstep(.1,.75,y));
 float k=max(dot(e,s),0.);c+=sc*(pow(k,8.)*.18+pow(k,60.)*.35+smoothstep(.9994,.9998,k)*6.);
 vec3 p=vec3(e.x,e.y*2.6,e.z)*3.2+3.7;float f=fbm(p),g=fbm(p+s*.35);float m=smoothstep(1.-cover,1.-cover+.2,f+.06)*smoothstep(0.,.07,e.y);
 vec3 cc=mix(cl,sh,smoothstep(.35,.7,g))+sc*pow(k,10.)*.3;c=mix(c,cc,m*.94);gl_FragColor=vec4(c,1.);}`});
 const dome=new THREE.Mesh(new THREE.SphereGeometry(100,48,32),sm);dome.frustumCulled=false;dome.renderOrder=-1;scene.add(dome);
 if(env){const es=new THREE.Scene();es.add(new THREE.Mesh(dome.geometry,sm));const g=new THREE.Mesh(new THREE.CircleGeometry(90,32),new THREE.MeshBasicMaterial({color:C(M.water).multiplyScalar(1.3)}));g.rotation.x=-Math.PI/2;g.position.y=-4;es.add(g);const pm=new THREE.PMREMGenerator(renderer);renderer.toneMapping=THREE.NoToneMapping;scene.environment=pm.fromScene(es,0,.1,200).texture;renderer.toneMapping=THREE.ACESFilmicToneMapping;scene.environmentIntensity=M.env;}
 scene.fog=new THREE.Fog(C(M.fog),fogNear,fogFar);
 scene.userData={M,sun:s};return scene}
/** Sun with a tight shadow box round `at`; r = half size in metres. */
export function sunLight(scene,at=V(0,0,0),r=20,size=4096){const {M,sun}=scene.userData,l=new THREE.DirectionalLight(M.sun,M.sunI);l.position.copy(at).addScaledVector(sun,r*4);l.target.position.copy(at);l.castShadow=true;const c=l.shadow.camera;c.left=c.bottom=-r;c.right=c.top=r;c.near=.01;c.far=r*9;l.shadow.mapSize.set(size,size);l.shadow.bias=-.0003;l.shadow.normalBias=r*.0012;l.shadow.radius=4;scene.add(l,l.target);return l}
/* ---------- water (y=0) ---------- */
export function water(scene,{size=30000,chop=3.2,scale=.012,caps=.25,time=12.3,mirror=.55}={}){
 const M=scene.userData.M,blank=new THREE.DataTexture(new Uint8Array([127,127,255,255]),1,1);blank.needsUpdate=true;
 const w=new Water(new THREE.PlaneGeometry(size,size),{textureWidth:1024,textureHeight:1024,waterNormals:blank,sunDirection:scene.userData.sun.clone(),sunColor:M.sun,waterColor:M.water,distortionScale:chop,fog:true});
 const u=w.material.uniforms,C=c=>new THREE.Color(c);w.rotation.x=-Math.PI/2;u.size.value=scale*100;u.time.value=time;u.caps={value:caps};u.mirrorK={value:mirror};u.skyM={value:C(M.mid)};u.skyL={value:C(M.low)};u.skyT={value:C(M.top)};
 w.material.fragmentShader=`uniform sampler2D mirrorSampler;uniform float time,size,distortionScale,caps,mirrorK;uniform vec3 sunColor,sunDirection,eye,waterColor,skyM,skyL,skyT;varying vec4 mirrorCoord;varying vec4 worldPosition;
 #include <common>
 #include <packing>
 #include <bsdfs>
 #include <fog_pars_fragment>
 #include <logdepthbuf_pars_fragment>
 #include <lights_pars_begin>
 #include <shadowmap_pars_fragment>
 #include <shadowmask_pars_fragment>
 float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float nn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}
 float ridge(vec2 p){float n=nn(p);return 1.-abs(n*2.-1.);}
 float px;
 float wave(vec2 p){float h=0.,L=46.,a=1.5;vec2 wd=vec2(.35,.94);for(int i=0;i<7;i++){float k=smoothstep(.3,.12,px/L);vec2 q=vec2(dot(p,wd),dot(p,vec2(-wd.y,wd.x))*.42)/L;h+=a*k*ridge(q+float(i)*13.7+time*.1);wd=normalize(vec2(wd.x*.86-wd.y*.5,wd.x*.5+wd.y*.86)*vec2(i==2?-1.:1.,1.));L*=.5;a*=.52;}return h;}
 void main(){
 #include <logdepthbuf_fragment>
 vec2 p=worldPosition.xz;vec3 toE=eye-worldPosition.xyz;float D=length(toE);vec3 v=toE/D;px=max(length(dFdx(p)),length(dFdy(p)))*.6;
 float e=max(.12,px);float h=wave(p),hx=wave(p+vec2(e,0.)),hy=wave(p+vec2(0.,e));
 float ch=distortionScale/3.2;vec3 n=normalize(vec3(-(hx-h)/e*.8*ch,1.,-(hy-h)/e*.8*ch));
 float nv=max(dot(n,v),.03);float fr=.02+.98*pow(1.-nv,5.);fr=min(fr,.62);
 vec3 r=reflect(-v,n);r.y=abs(r.y);vec3 sky=mix(skyL,skyM,smoothstep(.0,.2,r.y));sky=mix(sky,skyT,smoothstep(.15,.8,r.y));
 vec2 o=n.xz*(.03+6./D)*ch;vec3 mir=texture2D(mirrorSampler,mirrorCoord.xy/mirrorCoord.w+o).rgb;
 vec3 refl=mix(sky,mir,mirrorK);
 float crest=smoothstep(1.3,2.7,h);vec3 body=waterColor*(.55+.5*max(dot(n,sunDirection),0.));body+=waterColor*vec3(.5,1.5,1.25)*crest*.55;
 body*=.85+.3*nn(p/420.)+.15*nn(p/90.);
 vec3 c=mix(body,refl,fr);
 float s=pow(max(dot(r,normalize(sunDirection)),0.),220.);c+=sunColor*s*3.2;c+=sunColor*pow(max(dot(r,normalize(sunDirection)),0.),18.)*.10;
 vec2 wq=vec2(dot(p,vec2(.94,-.35)),dot(p,vec2(.35,.94)));float gate=nn(wq/vec2(9.,3.2)+4.)*.5+nn(wq/vec2(26.,14.))*.5;float lace=nn(wq/vec2(1.3,.55))*.5+nn(wq/vec2(.5,.3))*.3+nn(wq/vec2(.17,.12))*.2;float foam=smoothstep(.80-caps*.3,.90-caps*.24,gate+.10*(h-1.9))*smoothstep(.34,.80,lace+.5*smoothstep(.85-caps*.25,.95-caps*.2,gate));c=mix(c,vec3(.86,.93,.95)*(.5+.45*length(sunColor)/1.73),foam*min(1.,caps*4.)*.78);
 c*=.45+.55*getShadowMask();
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #include <fog_fragment>
 }`;w.material.needsUpdate=true;scene.add(w);return w}

/* ---------- the bridge ---------- */
export const TOWER=579,TOP=168;
export const deckY=z=>{const a=Math.abs(z);return a<1500?61-9*(a/1500)**2:Math.max(14,52-(a-1500)*.016)};
/** sideways shift of the deck in metres at z when the middle has moved by `bend` */
export const shift=(z,bend)=>Math.abs(z)>TOWER?0:bend*Math.cos(z/TOWER*Math.PI/2)**2*(1);
export const GREEN='#3f7d5c',IVORY='#e9e2cf';
export function beams(list,m,parent,round=false){ // list of [a,b,width,height]
 const g=round?new THREE.CylinderGeometry(.5,.5,1,10):new THREE.BoxGeometry(1,1,1),im=new THREE.InstancedMesh(g,m,list.length),o=new THREE.Object3D(),up=V(0,1,0),d=V(0,0,0);
 list.forEach(([a,b,w,h=w],i)=>{d.subVectors(b,a);const l=d.length();o.position.addVectors(a,b).multiplyScalar(.5);if(round)o.quaternion.setFromUnitVectors(up,d.normalize());else{o.up.set(0,1,0);if(Math.abs(d.y/l)>.999)o.up.set(0,0,1);const p=o.position.clone();o.lookAt(p.add(d))}o.scale.set(w,round?l:h,round?w:l);o.updateMatrix();im.setMatrixAt(i,o.matrix)});
 im.castShadow=im.receiveShadow=true;im.frustumCulled=false;parent.add(im);return im}
export function ribbon(x0,x1,yo,z0,z1,bend,m,parent,step=6,vScale=1){const p=[],uv=[],ix=[];let n=0;for(let z=z0;;z=Math.min(z+step,z1)){const s=shift(z,bend),y=deckY(z)+yo;p.push(x0+s,y,z,x1+s,y,z);uv.push(0,z*vScale,(x1-x0)*vScale,z*vScale);if(n)ix.push(n*2-2,n*2,n*2-1,n*2-1,n*2,n*2+1);n++;if(z>=z1)break}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const o=new THREE.Mesh(g,m);o.receiveShadow=true;o.castShadow=true;m.side=THREE.DoubleSide;o.frustumCulled=false;parent.add(o);return o}
/** Whole bridge. bend = sideways shift of midspan (m). gap=[z0,z1]: leave the grate lanes open there so a scene can build its own close-up grate. */
export function bridge({bend=0,from=-4000,to=4000,gap=null}={}){
 const G=new THREE.Group(),green=mat(GREEN,.5,.25),ivory=mat(IVORY,.55,.1),cable=mat('#4d8a69',.5,.3);
 const road=mat('#55585c',.92);road.map=tex(256,256,(g,w,h)=>{g.fillStyle='#c9c9c9';g.fillRect(0,0,w,h);const r=rng(3);for(let i=0;i<9000;i++){g.fillStyle=`rgba(${r()>.5?255:0},${r()>.5?255:0},${r()>.5?255:0},.07)`;g.fillRect(r()*w,r()*h,2,2)}});
 const grate=mat('#ffffff',.55,.5);grate.map=tex(256,256,(g,w,h)=>{g.fillStyle='#30454a';g.fillRect(0,0,w,h);g.fillStyle='#7d8a8c';for(let i=0;i<8;i++){g.fillRect(i*32,0,9,h);g.fillRect(0,i*32,w,5)}});
 const line=mat('#f4f1e4',.7),yellow=mat('#f2b92c',.7);
 const R=(a,b,y,m,v,z0=from,z1=to)=>ribbon(a,b,y,z0,z1,bend,m,G,6,v);
 R(4,7.9,0,road,.25);R(-7.9,-4,0,road,.25);
 const gr=gap?[[from,gap[0]],[gap[1],to]]:[[from,to]];for(const [a,b] of gr){R(.5,4,0,grate,1,a,b);R(-4,-.5,0,grate,1,a,b)}
 R(-.5,.5,.12,mat('#8b8f8c',.8),.5);
 R(3.93,4.07,.02,line,1);R(-4.07,-3.93,.02,line,1);R(7.3,7.42,.02,line,1);R(-7.42,-7.3,.02,line,1);R(.55,.67,.02,yellow,1);R(-.67,-.55,.02,yellow,1);
 const b=[],rail=[],P=(x,y,z)=>V(x+shift(z,bend),deckY(z)+y,z),st=12;
 for(let z=from;z<to;z+=st){const a=Math.abs(z+st/2)<1700,D=a?-11.6:-7,z2=z+st;
  for(const x of [-10.3,10.3]){b.push([P(x,-1,z),P(x,-1,z2),.7,.9],[P(x,D,z),P(x,D,z2),.7,.9],[P(x,-1,z),P(x,D,z),.4,.4]);const f=Math.round(z/st)%2===0;b.push([P(x,f?-1:D,z),P(x,f?D:-1,z2),.45,.5])}
  b.push([P(-10.3,-1.2,z),P(10.3,-1.2,z),.5,1],[P(-10.3,D,z),P(10.3,D,z),.4,.5],[P(-10.3,D,z),P(10.3,D,z2),.3,.3]);}
 for(let z=from;z<to;z+=6)for(const x of [-8.3,8.3]){for(const y of [.45,.85,1.2])rail.push([P(x,y,z),P(x,y,z+6),.09,.11]);rail.push([P(x,-.1,z),P(x,1.25,z),.12,.12],[P(x,-.1,z+3),P(x,1.25,z+3),.09,.09])}
 beams(b,green,G);beams(rail,mat('#4b8a68',.5,.3),G);
 for(const s of [-1,1]){const z=s*TOWER;const t=[],X=12.6; // towers
  for(const x of [-1,1]){t.push([V(x*(X+1.6),8,z),V(x*(X+.8),60,z),6,8.5],[V(x*(X+.8),60,z),V(x*X,118,z),5,7.4],[V(x*X,118,z),V(x*(X-.6),TOP,z),4.2,6.4]);t.push([V(x*(X+.8)-2.9*x,62,z),V(x*(X-.6)-2.4*x,TOP-2,z),.5,3.4]);t.push([V(x*(X-.6),TOP-1,z),V(x*(X-.6),TOP+2.5,z),5.4,7.6])}
  for(const [y,h] of [[36,7],[86,8],[112,7],[138,7],[163,8]]){t.push([V(-X,y,z),V(X,y,z),4.4,h]);t.push([V(-X,y+h/2+.5,z),V(X,y+h/2+.5,z),5.2,.9],[V(-X,y-h/2-.5,z),V(X,y-h/2-.5,z),5.2,.9])}
  beams(t,ivory,G);
  const pier=mat('#a9a79c',.9);for(const x of [-15,15]){const c=mesh(new THREE.CylinderGeometry(9,10.5,16,40),pier,x,2,z,G)}mesh(new THREE.BoxGeometry(30,9,11),pier,0,4,z,G)}
 const cy=z=>{const a=Math.abs(z);return a<=TOWER?deckY(0)+4+(TOP-deckY(0)-4)*(a/TOWER)**2:TOP+(deckY(1128)-TOP)*((a-TOWER)/549)-26*Math.sin(Math.PI*(a-TOWER)/549)};
 const cb=[],hs=[];for(const x of [-10.9,10.9]){const q=z=>V(x+shift(z,bend)*(1-(cy(z)-61)/130),cy(z),z);for(let z=-1128;z<1128;z+=6)cb.push([q(z),q(z+6),.72]);for(let z=-1116;z<=1116;z+=12)if(Math.abs(Math.abs(z)-TOWER)>6&&cy(z)>deckY(z)+2)hs.push([q(z),P(x,-.6,z),.13])}
 beams(cb,cable,G,true);beams(hs,cable,G,true);
 const ps=[];for(const s of [-1,1])for(let z=1128;z<4000;z+=z<1200?60:150){const y=deckY(z)-7;for(const x of [-8,8])ps.push([V(x,-4,s*z),V(x,y,s*z),4,7]);ps.push([V(-9,y-2,s*z),V(9,y-2,s*z),5,4])}
 beams(ps,mat('#b9b6aa',.9),G);
 return G}
/** Forested shoreline. z = where the shore starts (sign gives the side). */
export function shore(scene,z=3900,{depth=2500,width=9000,seed=2}={}){const r=rng(seed),s=Math.sign(z);const land=mesh(new THREE.BoxGeometry(width,10,depth),mat('#5b6b3c',.95),0,-2,z+s*depth/2,scene);const im=new THREE.InstancedMesh(new THREE.ConeGeometry(5,20,7),mat('#2f5236',.95),5000),o=new THREE.Object3D();for(let i=0;i<5000;i++){let x=(r()-.5)*width;if(Math.abs(x)<30)x+=60;const k=.6+r()*.9;o.position.set(x,3+9*k,z+s*(6+r()*r()*depth*.5));o.scale.set(k,k,k);o.updateMatrix();im.setMatrixAt(i,o.matrix)}scene.add(im);return land}
/** Small traffic car (wide shots only). Faces -z. */
export function carSmall(color='#1d6a73',parent){const g=new THREE.Group(),p=new THREE.MeshPhysicalMaterial({color,roughness:.35,metalness:.3,clearcoat:1}),gl=mat('#11181d',.1,.4),t=mat('#111',.9);const bx=(w,h,l,m,x,y,z)=>mesh(new THREE.BoxGeometry(w,h,l),m,x,y,z,g);bx(1.85,.62,4.5,p,0,.68,0);bx(1.6,.55,2.3,gl,0,1.22,.25);bx(1.55,.08,2.1,p,0,1.52,.25);for(const x of [-.85,.85])for(const z of [-1.4,1.4]){const w=mesh(new THREE.CylinderGeometry(.34,.34,.24,24),t,x,.34,z,g);w.rotation.z=Math.PI/2}for(const x of [-.65,.65]){bx(.36,.16,.06,new THREE.MeshStandardMaterial({color:'#fff',emissive:'#fff1cf',emissiveIntensity:1.5}),x,.78,-2.26);bx(.36,.16,.06,new THREE.MeshStandardMaterial({color:'#a00',emissive:'#ff1d12',emissiveIntensity:1.3}),x,.78,2.26)}if(parent)parent.add(g);return g}

/* ---------- camera + final picture ---------- */
export function cam(pos,look,fov=45,near=.05,far=30000){const c=new THREE.PerspectiveCamera(fov,W/H,near,far);c.position.copy(pos);c.lookAt(look);c.updateMatrixWorld();return c}
/** scene file returns {scene,camera,caption:[white line, yellow line], captionY=1500, bloom=.18, ao=radius m|0, dof:{focus,aperture,maxblur}, exposure, overlay(ctx,project)} */
export async function shoot({scene,camera,caption,captionY=1500,bloom=.18,bloomAt=.92,ao=0,dof=null,exposure=1,vignette=.42,overlay},{scale=1,cap=true}){
 const ss=1.5*scale,w=Math.round(W*ss),h=Math.round(H*ss);renderer.setPixelRatio(1);renderer.setSize(w,h,false);renderer.toneMappingExposure=exposure;
 const rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:4}),co=new EffectComposer(renderer,rt);co.addPass(new RenderPass(scene,camera));
 if(ao){const g=new GTAOPass(scene,camera,w,h);g.updateGtaoMaterial({radius:ao,distanceExponent:1.5,thickness:ao,scale:1.2,samples:16});co.addPass(g)}
 if(dof)co.addPass(new BokehPass(scene,camera,{focus:dof.focus,aperture:dof.aperture??.0005,maxblur:dof.maxblur??.008}));
 if(bloom)co.addPass(new UnrealBloomPass(new THREE.Vector2(w,h),bloom,.5,bloomAt));co.addPass(new OutputPass());co.render();
 const c=document.createElement('canvas');c.width=W*scale;c.height=H*scale;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.scale(scale,scale);x.drawImage(renderer.domElement,0,0,W,H);
 const v=x.createRadialGradient(W/2,H*.46,H*.3,W/2,H*.46,H*.66);v.addColorStop(0,'rgba(5,8,16,0)');v.addColorStop(1,`rgba(5,8,16,${vignette})`);x.fillStyle=v;x.fillRect(0,0,W,H);
 const project=p=>{const q=p.clone().project(camera);return[(q.x+1)/2*W,(1-q.y)/2*H]};if(overlay)overlay(x,project);
 if(cap&&caption){x.textAlign='center';x.lineJoin='round';let y=captionY;caption.forEach((t,i)=>{let f=84;x.font=`${f}px P`;while(x.measureText(t).width>930){f-=2;x.font=`${f}px P`}x.strokeStyle='#0a0c12';x.lineWidth=20;x.strokeText(t,W/2,y);x.fillStyle=i===caption.length-1?'#ffd23f':'#fff';x.fillText(t,W/2,y);y+=104})}
 return new Promise(r=>c.toBlob(r,'image/png'))}
