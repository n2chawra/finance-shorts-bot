// Stylised cartoon people. Person-local: facing +z, origin between the shoulders, metres.
import * as THREE from 'three';
import {V,mat,tex,mesh,rng} from './core.js';
/** rounded box (the addon's loses its flat faces here) */
export class RoundedBoxGeometry extends THREE.BoxGeometry{constructor(w,h,d,seg=5,r=.05){const n=2*seg+1;super(1,1,1,n,n,n);r=Math.min(r,w/2,h/2,d/2);const p=this.attributes.position,N=this.attributes.normal,S=[w/2,h/2,d/2];const v=[0,0,0],q=[0,0,0];for(let i=0;i<p.count;i++){const c=[p.getX(i),p.getY(i),p.getZ(i)],t=c.map(x=>Math.round((x+.5)*n));let o=[0,0,0];t.forEach((k,a)=>{const neg=k<=seg,e=neg?k/seg:(n-k)/seg;q[a]=(neg?-1:1)*(S[a]-r);o[a]=(neg?-1:1)*Math.tan((1-e)*Math.PI/4)});const m=Math.max(...o.map(Math.abs))||1;const l=Math.hypot(...o)||1;if(Math.max(...c.map(Math.abs))<.4999)continue;v[0]=o[0]/l;v[1]=o[1]/l;v[2]=o[2]/l;p.setXYZ(i,q[0]+v[0]*r,q[1]+v[1]*r,q[2]+v[2]*r);N.setXYZ(i,...v)}}}
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const phys=(color,rough,o={})=>new THREE.MeshPhysicalMaterial({color,roughness:rough,...o});
export const skinMat=c=>phys(c,.52,{sheen:.35,sheenRoughness:.6,sheenColor:new THREE.Color('#ff9a78')});
/* ---- tapered tube with round ends ---- */
export function taper(pts,radii,m,parent,{seg=28,rad=18,uv=6,col=null}={}){const cu=new THREE.CatmullRomCurve3(pts,false,'centripetal'),L=cu.getLength(),fr=cu.computeFrenetFrames(seg),P=[],U=[],I=[],Q=[],ring=[];
 const R=t=>{const q=t*(radii.length-1),i=Math.min(radii.length-2,Math.floor(q));return radii[i]+(radii[i+1]-radii[i])*(q-i)};
 for(let k=4;k>0;k--){const a=k/4*Math.PI/2;ring.push([0,R(0)*Math.cos(a),-R(0)*Math.sin(a)])}for(let i=0;i<=seg;i++)ring.push([i,R(i/seg),0]);for(let k=1;k<=4;k++){const a=k/4*Math.PI/2;ring.push([seg,R(1)*Math.cos(a),R(1)*Math.sin(a)])}
 ring.forEach(([i,r,o],j)=>{const c=cu.getPointAt(i/seg).addScaledVector(fr.tangents[i],o);for(let k=0;k<=rad;k++){const a=k/rad*6.28319,n=fr.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i],Math.sin(a));P.push(c.x+n.x*r,c.y+n.y*r,c.z+n.z*r);U.push((i/seg*L+o)*uv,k/rad*R(.4)*6.28*uv);if(col)Q.push(...col(i/seg));if(j&&k){const s=rad+1,q=j*s+k;I.push(q-s-1,q-1,q-s,q-s,q-1,q)}}});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));if(col)g.setAttribute('color',new THREE.Float32BufferAttribute(Q,3));g.setIndex(I);g.computeVertexNormals();
 const mm=m;mm.side=THREE.DoubleSide;return mesh(g,mm,0,0,0,parent)}
/* ---- cloth ---- */
export const plaid=()=>phys('#ffffff',.95,{sheen:.6,sheenRoughness:.8,sheenColor:new THREE.Color('#ff8a70'),map:tex(256,256,(g,w,h)=>{g.fillStyle='#b3211f';g.fillRect(0,0,w,h);g.fillStyle='rgba(20,14,20,.62)';g.fillRect(0,0,w/2.6,h);g.fillRect(0,0,w,h/2.6);g.fillStyle='rgba(255,225,190,.4)';g.fillRect(w*.68,0,7,h);g.fillRect(0,h*.68,w,7);g.fillStyle='rgba(0,0,0,.08)';for(let i=0;i<w*2;i+=6){g.save();g.translate(i,0);g.rotate(.785);g.fillRect(0,0,2,h*2);g.restore()}})});
/* ---- head, unit radius, facing +z ---- */
const front=(x,y)=>.97*Math.sqrt(Math.max(0,1-(x/.92)**2-(y/1.14)**2));
function shell(fn,m,parent,n=110){const g=new THREE.SphereGeometry(1,n,n),p=g.attributes.position,v=V(0,0,0),col=[];for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const c=fn(v)||[1,1,1];p.setXYZ(i,v.x,v.y,v.z);col.push(...c)}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return mesh(g,m,0,0,0,parent)}
const skull=(v,k=1)=>{const y=v.y;v.x*=.92*k*(1-.1*sm(-.2,-1,y)+.05*sm(.5,0,Math.abs(y+.25)));v.y*=1.14*k;v.z*=.97*k};
function curveOn(pts,z=.02){return pts.map(([x,y])=>V(x,y,front(x,y)+z))}
function patch(w,up,lo,z,m,parent,nx=40,ny=10){const P=[],I=[];for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){const u=i/nx*2-1,x=u*w,a=up(u),b=lo(u),y=a+(b-a)*j/ny;P.push(x,y,front(x,y)+z);if(i&&j){const s=ny+1,q=i*s+j;I.push(q-s-1,q-s,q-1,q-s,q,q-1)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();m.side=THREE.DoubleSide;return mesh(g,m,0,0,0,parent)}
/** expr: {lid 0..1 upper open, low 0..1 lower open, gaze:[x,y], iris, brow:[[x,y],[x,y],[x,y]] for the +x side, browL same for -x side, mouth, sweat} */
export function head(who,e={}){
 const G=new THREE.Group(),D=who==='dave',skinC=D?'#e6a683':'#d69873',skin=skinMat('#ffffff');skin.vertexColors=true;const sk=new THREE.Color(skinC),pk=new THREE.Color(D?'#d9745c':'#c2694f'),flat=skinMat(skinC);
 const ex={lid:1,low:1,gaze:[0,0],iris:1,mouth:'smile',sweat:0,...e};
 shell(v=>{skull(v);const c=sk.clone(),a=Math.exp(-(((Math.abs(v.x)-.5)/.22)**2+((v.y+.2)/.2)**2))*(v.z>0?.55:0);c.lerp(pk,a);return[c.r,c.g,c.b]},skin,G);
 for(const s of [-1,1]){const o=mesh(new THREE.SphereGeometry(1,24,24),flat,s*.93,-.02,-.02,G);o.scale.set(.1,.24,.17);o.rotation.set(0,s*.35,-s*.12);const i=mesh(new THREE.SphereGeometry(1,16,16),skinMat('#c9785e'),s*.97,-.02,.04,G);i.scale.set(.07,.14,.09)}
 const nose=mesh(new THREE.SphereGeometry(1,32,24),skinMat(D?'#e0906f':'#cb805f'),0,-.16,1.02,G);nose.scale.set(.19,.17,.2);for(const s of [-1,1]){const q=mesh(new THREE.SphereGeometry(1,20,16),nose.material,s*.15,-.2,.94,G);q.scale.set(.1,.1,.11)}
 const br=mesh(new THREE.SphereGeometry(1,28,28),flat,0,.02,.87,G);br.scale.set(.15,.36,.13);
 // eyes
 const r=.285,white=phys('#fdfaf2',.22,{clearcoat:1,clearcoatRoughness:.08}),iris=phys(D?'#4f8a4a':'#5c86a3',.3,{clearcoat:1}),ring=phys(D?'#24451f':'#26445c',.4),blk=phys('#07080a',.15,{clearcoat:1}),spark=new THREE.MeshBasicMaterial({color:'#ffffff'});
 for(const s of [-1,1]){const E=new THREE.Group();E.position.set(s*.335,.17,front(.335,.17)-.14);G.add(E);mesh(new THREE.SphereGeometry(r,40,32),white,0,0,0,E);
  const L=new THREE.Group();L.rotation.set(-ex.gaze[1],ex.gaze[0]-s*.05,0);E.add(L);const cap=(k,a,m)=>{const o=mesh(new THREE.SphereGeometry(r*k,40,16,0,6.2832,0,a*ex.iris),m,0,0,0,L);o.rotation.x=Math.PI/2;o.castShadow=false};cap(1.012,.5,ring);cap(1.02,.43,iris);cap(1.028,.23,blk);
  const q=mesh(new THREE.SphereGeometry(.042,12,12),spark,.085,.1,r*.965,L);q.castShadow=false;const q2=mesh(new THREE.SphereGeometry(.02,10,10),spark,-.07,-.085,r*.98,L);q2.castShadow=false;
  const lid=(k,top)=>{const o=mesh(new THREE.SphereGeometry(r*1.06,40,20,0,6.2832,0,Math.PI/2),flat,0,0,0,E);o.rotation.x=top?-(k*1.25-.1):Math.PI+(k*1.15-.05);const t=new THREE.Mesh(new THREE.TorusGeometry(r*1.055,top?.014:.01,8,48),top?skinMat('#a55f48'):skinMat('#c67a5f'));t.rotation.x=Math.PI/2;o.add(t)};lid(ex.lid,1);lid(ex.low,0)}
 // hair, beard
 const hc=D?'#4a2a17':'#a9a8a4',bc=D?'#6b3c20':'#c9c7c1',hm=phys('#ffffff',.72,{vertexColors:true,sheen:.5,sheenColor:new THREE.Color('#ffd0a0')}),H=new THREE.Color(hc),B=new THREE.Color(bc),dark=(c,k)=>{const q=c.clone().multiplyScalar(k);return[q.r,q.g,q.b]};
 shell(v=>{const a=Math.atan2(v.x,v.z),line=.66-.5*sm(.55,1.25,Math.abs(a))-.75*sm(1.5,2.1,Math.abs(a)),k=sm(line-.02,line+.2,v.y),w=.5+.5*Math.sin(a*21+v.y*9+Math.sin(v.y*9)*1.5),top=sm(.3,.9,v.y),h=-.05+k*(D?.1+.08*top:.09)+k*.055*w;skull(v,1+h);return dark(H,D?.3+.25*w:.45+.5*w)},hm,G,150);
 if(D){const rr=rng(8);let sw0=.34;for(let i=0;i<80;i++){const a=i*2.39996,t=Math.sqrt((i+.5)/70)*.93,n=V(Math.sin(a)*t,Math.sqrt(1-t*t),Math.cos(a)*t);if(n.z>.55&&n.y<.62)continue;if(n.y<.36&&n.z>-.1)continue;if(n.x>.6)sw0=.1;else sw0=.34;const p=V(n.x*1.02,n.y*1.27,n.z*1.06),sw=V(sw0+(rr()-.5)*.35,.0,.3*(n.z>0?1:-.6)+(rr()-.5)*.3),q=(k,u)=>p.clone().addScaledVector(sw,k).addScaledVector(n,u);taper([q(-.45,-.1),q(-.05,.07),q(.38,.1+rr()*.05),q(.68,.0+rr()*.06)],[.09,.125,.085,.014],phys(['#3b2011','#4a2a17','#5b351d'][i%3],.72),G,{seg:16,rad:12})}}
 const beardMat=phys('#ffffff',.8,{vertexColors:true,sheen:.5,sheenColor:new THREE.Color('#ffb987')});
 if(D)shell(v=>{const a=Math.abs(Math.atan2(v.x,v.z)),line=-.3+.42*sm(.55,1.15,a),back=sm(1.9,1.5,a),m=Math.exp(-((v.x/.4)**4+((v.y+.52)/.2)**4)),k=sm(line+.04,line-.22,v.y)*back*(v.y<-.93?1:1),w=.5+.5*Math.sin(Math.atan2(v.x,v.z)*23+Math.sin(v.y*8)*1.5),side=sm(-.05,-.55,v.y),h=-.04+k*(.07+.11*side+.16*sm(-.5,-1,v.y))+k*.055*w*(.4+.6*side);const hh=h*(1-m)+(-.05)*m;skull(v,1+hh);if(k>.3)v.y-=.12*sm(-.75,-1.1,v.y);return dark(B,.4+.6*w)},beardMat,G,170);
 // moustache
 for(const s of [-1,1]){const dr=ex.mouth==='smile'?.05:.0,pts=[[s*.03,-.335],[s*.2,-.345],[s*.38,-.41+dr],[s*.5,-.55+dr]];for(const q of [0,1,2])taper(pts.map(([x,y],i)=>V(x,y+(q-1)*.035-(D?0:.01),front(x,y)+.06+(q===1?.03:0)-i*.008)),[.06,.085,.07,.015],phys(D?['#6b3c20','#7a4727','#5a3019'][q]:['#bdbbb5','#dad8d2','#aeaca6'][q],.75),G,{seg:16,rad:12})}
 // mouth
 const inside=mat('#4a1113',.6),teeth=phys('#fffaf0',.25,{clearcoat:.6}),lip=skinMat('#b85f4c');const lipLine=(w,f,rad)=>{const p=[];for(let i=0;i<=12;i++){const u=i/12*2-1;p.push([u*w,f(u)])}taper(curveOn(p,.03),[rad*.5,rad,rad,rad*.5],lip,G,{seg:24,rad:10})};
 const M={grimace:[.36,u=>-.45-.07*u*u+.012*Math.sin(u*9),u=>-.66-.05*u*u+.1*u**4+.012*Math.sin(u*11)],
  halfsmile:[.34,u=>-.45-.05*u-.06*u*u,u=>-.585-.1*u+.02*u**4+.012*Math.sin(u*10)],
  grin:[.33,u=>-.48+.05*u*u,u=>-.68+.24*u*u],
  gasp:[.24,u=>-.42-.1*u*u,u=>-.78+.26*u*u]}[ex.mouth];
 if(M){const [w,u,l]=M,mid=x=>(u(x)+l(x))/2;patch(w,u,l,.015,inside,G);if(ex.mouth==='gasp')patch(w*.72,x=>u(x)-.005,x=>u(x)-.075,.022,teeth,G);else{patch(w*.93,x=>u(x)-.008,x=>mid(x)+.006,.024,teeth,G);patch(w*.9,x=>mid(x)-.006,x=>l(x)+.008,.022,teeth,G);for(let i=-3;i<=3;i++){const x=i/3.6*w,q=x/w;taper([V(x,u(q)-.01,front(x,u(q))+.027),V(x,l(q)+.01,front(x,l(q))+.027)],[.0035,.0035],mat('#b9a493'),G,{seg:3,rad:6})}}lipLine(w,u,.028);lipLine(w,l,.036)}
 else lipLine(.3,u=>-.56+.1*u*u+(ex.mouth==='smile'?.02*u:0),.032);
 if(!D){/* chin crease */}
 // brows (+x side given, other mirrored unless browL)
 for(const s of [-1,1]){const b=(s<0&&ex.browL)||ex.brow||[[.12,.56],[.34,.64],[.58,.55]];for(const q of [0,1])taper(b.map(([x,y])=>V(s*x,y+q*.045,front(x,y)+.055+q*.01)),[.055,.075,.06,.02],phys(D?(q?'#4a2916':'#5a3320'):(q?'#c4c2bc':'#a8a6a0'),.8),G,{seg:16,rad:12})}
 // forehead worry lines
 if(ex.sweat){for(const y of [.72,.8])taper(curveOn([[-.24,y-.01],[-.1,y+.025],[.1,y+.025],[.24,y-.01]],.0),[.006,.011,.011,.006],skinMat('#b56c52'),G,{seg:14,rad:8});
  const dm=phys('#dff3ff',.05,{transparent:true,opacity:.78,clearcoat:1,envMapIntensity:2});for(const [x,y,k] of [[.68,.42,1.25],[-.7,.36,1],[.5,.82,.8],[-.38,.86,.95],[.77,.02,.9]].slice(0,ex.sweat)){const d=mesh(new THREE.SphereGeometry(.055*k,20,20),dm,x,y,front(x,y)+.03,G);d.scale.set(.8,1.25,.7);const c=mesh(new THREE.ConeGeometry(.04*k,.12*k,16),dm,x,y+.085*k,front(x,y)+.022,G);c.scale.z=.7}}
 if(!D){const navy=phys('#24407a',.85,{sheen:.4});shell(v=>{const k=sm(.36,.4,v.y);skull(v,1+(k?.15+.06*sm(.5,1,v.y):-.3));return[1,1,1]},navy,G,120);
  const g=new THREE.CylinderGeometry(.86,.86,.06,48,6,false,-1.15,2.3),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setZ(i,z*1.0+(Math.hypot(x,z)>.4?.55*Math.cos(x*1.2):0));p.setY(i,p.getY(i)-.22*x*x-.1*Math.max(0,z-.4))}g.computeVertexNormals();mesh(g,navy,0,.55,.52,G);
  const bd=mesh(new RoundedBoxGeometry(.42,.2,.05,4,.03),phys('#f2b92c',.5),0,.84,.93,G);bd.rotation.x=-.62;mesh(new THREE.SphereGeometry(.05,12,12),navy,0,1.38,0,G)}
 return G}
/* ---- hand: wrist at origin, fingers +y, palm faces +z. side=1 right (thumb +x), -1 left ---- */
export const POSE={open:[[.12,.15,.12],[.06,.12,.1],[.08,.14,.12],[.14,.2,.16]],relax:[[.35,.45,.3],[.4,.5,.35],[.45,.55,.4],[.5,.6,.45]],grip:[[.62,1.25,1.0],[.62,1.28,1.0],[.62,1.28,1.0],[.66,1.25,1.0]],pinch:[[.75,.95,.45],[1.1,1.25,.8],[1.25,1.35,.9],[1.3,1.4,.9]],wave:[[.0,.05,.05],[.0,.04,.05],[.0,.05,.05],[.02,.06,.05]]};
export function hand(side,pose='open',{skin='#e6a683',pale=0,k=1,thumb}={}){const G=new THREE.Group(),m=skinMat(skin),kn=skinMat(new THREE.Color(skin).lerp(new THREE.Color('#fff1e6'),pale*.75)),nail=phys('#f6cdb8',.35,{clearcoat:.5});
 const mv=skinMat('#ffffff');mv.vertexColors=true;const sc=new THREE.Color(skin),pc=sc.clone().lerp(new THREE.Color('#fff3e6'),pale*.8),jc=sc.clone().multiplyScalar(.9),mix=k=>{const q=sc.clone().lerp(pale?pc:jc,k);return[q.r,q.g,q.b]};
 {const g=new THREE.SphereGeometry(1,48,48),p=g.attributes.position,C=[];for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const e=(v,q)=>Math.sign(v)*Math.abs(v)**q;x=e(x,.62);y=e(y,.7);z=e(z,.85);const t=(y+1)/2,pad=z>0?z*(.02*Math.exp(-(((x*side-.62)/.5)**2)-((t-.33)/.26)**2)+.009*Math.exp(-(((x*side+.6)/.4)**2)-((t-.35)/.3)**2)):0;const kn=z<0?Math.exp(-(((t-.93)/.12)**2))*.006:0;p.setXYZ(i,x*(.036+.0125*t),t*.116-.004,z*(.021+(z>0?.003*Math.cos(x*1.5):0))+pad-kn*(.6+.4*Math.cos(x*12.5)));C.push(...mix(z<.2?Math.exp(-(((t-.93)/.15)**2)):0))}g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();mesh(g,mv,0,0,0,G)}
 taper([V(0,-.04,0),V(0,.0,0),V(0,.035,0)],[.03,.028,.012],mv,G,{seg:12,col:()=>mix(0)});
 [-1.5,-.5,.5,1.5].forEach((q,i)=>{const f=side>0?3-i:i; // f 0 = index, next to the thumb
  const x=q*.0236,c=POSE[pose][f],ln=[.048,.054,.05,.04][f],L=[ln,ln*.72,ln*.58];let a=0,at=V(x,.1-(f===3?.009:0),-.001);const P=[V(x,.07,-.001),at.clone()];for(let j=0;j<3;j++){a+=c[j];at=at.clone().add(V(pose==='wave'||pose==='open'?q*.13*L[j]:0,Math.cos(a)*L[j],Math.sin(a)*L[j]));P.push(at.clone())}
  const tot=.03+L[0]+L[1]+L[2],j1=.03/tot,j2=(.03+L[0])/tot,j3=(.03+L[0]+L[1])/tot,bump=(t,o)=>Math.exp(-(((t-o)/.07)**2));
  const rr=[];for(let j=0;j<=16;j++){const t=j/16;rr.push(.0142-.0034*t+.0011*(bump(t,j2)+bump(t,j3)+bump(t,j1)))}
  taper(P,rr,mv,G,{seg:40,rad:18,col:t=>mix(Math.min(1,bump(t,j1)+bump(t,j2)+.6*bump(t,j3)))});
  const n=mesh(new THREE.SphereGeometry(.0085,14,12),nail,at.x,at.y-Math.cos(a)*.002-Math.sin(a)*-.005,at.z-Math.sin(a)*.002-Math.cos(a)*.005,G);n.scale.set(.85,1,.7)});
 const T=thumb||{open:[[.05,.045,.005],[.078,.075,.01],[.095,.108,.014]],wave:[[.05,.045,.005],[.08,.07,.006],[.1,.1,.008]],relax:[[.046,.05,.012],[.06,.082,.022],[.06,.11,.032]],grip:[[.05,.055,.014],[.072,.078,.032],[.088,.082,.052]],pinch:[[.042,.055,.03],[.046,.085,.052],[.036,.112,.062]]}[pose];
 taper([V(side*.022,.018,.004),...T.map(t=>V(side*t[0],t[1],t[2]))],[.013,.019,.0165,.0125],mv,G,{seg:24,rad:16,col:()=>mix(0)});
 G.scale.setScalar(k);return G}
export function aim(o,pos,fingers,palm){const y=fingers.clone().normalize(),z=palm.clone().addScaledVector(y,-palm.dot(y)).normalize(),x=y.clone().cross(z);o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));o.position.copy(pos);return o}
/** arms: {R:{elbow,wrist,fingers,palm,pose}, L:{...}} person-local vectors. R is the person's right = -x side. */
export function person(who,{expr,headYaw=0,headPitch=0,headRoll=0,headAt=V(0,.25,.04),hk=.158,arms={},shirt,pale=0}={}){
 const D=who==='dave',G=new THREE.Group(),w=D?.225:.185,sh=D?(shirt||plaid()):phys('#2f4a80',.9),skin=D?'#e6a683':'#d69873';
 const P=[],T=[[.16,.045,.05],[.14,.075,.08],[.1,.16,.105],[.04,w,.13],[-.08,w*1.06,.16],[-.25,w*(D?1.1:.98),D?.2:.15],[-.42,w*(D?1.12:.95),D?.215:.16],[-.56,w*1.04,D?.19:.15],[-.64,w*1.03,D?.185:.145]];
 const cu=new THREE.CatmullRomCurve3(T.map(t=>V(...t))),I=[],U=[],C=[],N=60,K=48;for(let i=0;i<=N;i++){const q=cu.getPoint(i/N);for(let j=0;j<=K;j++){const a=j/K*6.28319,ca=Math.cos(a),sa=Math.sin(a),f=x=>Math.sign(x)*Math.abs(x)**.85;P.push(f(sa)*q.y,q.x,f(ca)*q.z);U.push(j/K*8,q.x*6);if(i&&j){const s=K+1,z=i*s+j;I.push(z-s-1,z-1,z-s,z-s,z-1,z)}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();sh.side=THREE.DoubleSide;mesh(g,sh,0,0,0,G);
 taper([V(0,.06,0),V(0,.2,.02)],[.07,.065],skinMat(skin),G,{seg:6});
 for(const s of [-1,1]){const c=mesh(new RoundedBoxGeometry(.085,.06,.016,4,.007),sh,s*.045,.135,.085,G);c.rotation.set(-.55,s*.55,s*.55)}
 if(D){const tee=mesh(new THREE.SphereGeometry(.045,20,16),phys('#3b3f46',.9),0,.118,.075,G);tee.scale.set(1,1,.5);for(const y of [.02,-.1,-.22,-.34])mesh(new THREE.SphereGeometry(.009,12,10),phys('#f0e6d2',.4),0,y,y>-.05?.145:y>-.15?.174:y>-.3?.198:.214,G)}
 else{const vest=phys('#ffffff',.7,{side:THREE.DoubleSide,emissive:'#5f6e00',emissiveIntensity:.35,map:tex(512,512,(c,W,H)=>{c.fillStyle='#d8f022';c.fillRect(0,0,W,H)})});
  const silver=mat('#eef2f4',.3,.25,{side:THREE.DoubleSide}),org=mat('#ff7a1e',.6,0,{side:THREE.DoubleSide});const wrap=(y0,y1,k,m,open=.28)=>{const P=[],I=[],n=40,r=12;for(let i=0;i<=r;i++){const y=y0+(y1-y0)*i/r;let t=0,b=1e9;for(let u=0;u<=1;u+=.004){const q=cu.getPoint(u);if(Math.abs(q.x-y)<b){b=Math.abs(q.x-y);t=u}}const q=cu.getPoint(t),op=open+.55*sm(-.1,.12,y);for(let j=0;j<=n;j++){const a=op/2+(6.28319-op)*j/n,f=x=>Math.sign(x)*Math.abs(x)**.85;P.push(f(Math.sin(a))*(q.y+k),y,f(Math.cos(a))*(q.z+k));if(i&&j){const s=n+1,z=i*s+j;I.push(z-s-1,z-1,z-s,z-s,z-1,z)}}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();mesh(g,m,0,0,0,G)};
  wrap(.115,-.6,.012,vest,.12);for(const y of [-.17,-.38]){wrap(y+.045,y-.045,.016,org,.12);wrap(y+.028,y-.028,.019,silver,.12)}
  }
 const jean=phys(D?'#33476b':'#2b303c',.9,{sheen:.4});for(const s of [-1,1])taper([V(s*w*.5,-.52,0),V(s*w*.52,-.9,.01),V(s*w*.5,-1.36,0)],[w*.55,w*.5,w*.42],jean,G,{seg:16,rad:24});
 const h=head(who,expr);h.scale.setScalar(hk);h.position.copy(headAt);h.rotation.set(headPitch,headYaw,headRoll,'YXZ');G.add(h);G.userData.head=h;
 for(const n of ['R','L']){const A=arms[n];if(!A)continue;const s=n==='R'?-1:1,S=V(s*(w-.025),.02,0),f=A.fingers.clone().normalize(),cuff=A.wrist.clone().addScaledVector(f,-.035);taper([S,S.clone().lerp(A.elbow,.5).add(V(s*.012,0,0)),A.elbow,A.elbow.clone().lerp(cuff,.55),cuff],D?[.088,.082,.068,.06,.052]:[.074,.066,.056,.05,.044],sh,G,{seg:36,rad:22,uv:5});
  taper([cuff.clone().addScaledVector(f,-.02),cuff.clone().addScaledVector(f,.012)],D?[.056,.054]:[.047,.046],D?sh:phys('#1a2a4b',.9),G,{seg:4,rad:22,uv:5});
  const H=hand(n==='R'?1:-1,A.pose||'relax',{skin,pale:A.pale||0,k:A.k||1.22});aim(H,A.wrist,f,A.palm);G.add(H);G.userData['hand'+n]=H}
 return G}
export function keys(k=1){const G=new THREE.Group(),st=mat('#e8ebee',.22,.9),br=mat('#e8b53c',.25,.85);const r=mesh(new THREE.TorusGeometry(.017,.0024,10,32),st,0,-.014,0,G);
 const key=(m,a,l)=>{const K=new THREE.Group(),b=mesh(new THREE.CylinderGeometry(.014,.014,.004,24),m,0,-.014,0,K);b.rotation.x=Math.PI/2;mesh(new THREE.BoxGeometry(.008,l,.0035),m,0,-.026-l/2,0,K);for(let i=0;i<4;i++)mesh(new THREE.BoxGeometry(.005,.004,.0034),m,.005,-.034-i*.008,0,K);K.position.y=-.026;K.rotation.z=a;G.add(K)};key(st,.38,.042);key(br,-.1,.046);
 const fob=mesh(new RoundedBoxGeometry(.03,.05,.012,4,.006),phys('#e0392b',.35,{clearcoat:1}),-.028,-.056,.004,G);fob.rotation.z=-.55;G.scale.setScalar(k);return G}

/** world->person-local arms: give vectors in the parent's space */
export function localArms(pos,rot,arms){const o=new THREE.Object3D();o.position.copy(pos);o.rotation.set(rot[0],rot[1],rot[2]||0,'YXZ');o.updateMatrixWorld();const q=o.quaternion.clone().invert(),out={};for(const k in arms){const a=arms[k];out[k]={...a,elbow:o.worldToLocal(a.elbow.clone()),wrist:o.worldToLocal(a.wrist.clone()),fingers:a.fingers.clone().applyQuaternion(q),palm:a.palm.clone().applyQuaternion(q)}}return out}
