// Dave's old teal car. Heading -z, left (driver) side -x, ground y=0.
import {THREE,V,mat,mesh} from './core.js';
import {RoundedBoxGeometry} from './people.js';
export function car(color='#12606b'){const G=new THREE.Group(),p=new THREE.MeshPhysicalMaterial({color,roughness:.38,metalness:.35,clearcoat:1,clearcoatRoughness:.06,side:THREE.DoubleSide}),dark=mat('#15171b',.75),chrome=mat('#dfe3e6',.18,.95),rub=mat('#121212',.9),seat=mat('#6d5138',.85);
 const sh=pts=>{const s=new THREE.Shape();pts.forEach((q,i)=>i?s.lineTo(...q):s.moveTo(...q));return s};
 const ex=(s,d,b,m,x)=>{const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:5,curveSegments:32});g.rotateY(-Math.PI/2);const o=mesh(g,m,x,0,0,G);return o}; // shape x -> world z, y -> y, extrude -> -x
 const b=new THREE.Shape();b.moveTo(-2.45,.45);b.lineTo(-1.95,.4);b.absarc(-1.5,.4,.42,Math.PI,0,true);b.lineTo(1.03,.4);b.absarc(1.45,.4,.42,Math.PI,0,true);b.lineTo(2.35,.45);b.lineTo(2.4,.95);b.lineTo(1.5,1.02);b.lineTo(-.85,1.0);b.lineTo(-2.3,.88);b.lineTo(-2.45,.45);
 // body as two skins + closed ends so the cabin stays open
 ex(b,.1,.035,p,-.78);ex(b,.1,.035,p,.9);mesh(new RoundedBoxGeometry(1.7,.1,1.55,6,.045),p,0,.93,-1.6,G).rotation.x=-.07;mesh(new RoundedBoxGeometry(1.7,.1,1,6,.045),p,0,.97,1.85,G);
 const top=sh([[-.95,1.0],[-.3,1.56],[.95,1.58],[1.55,1.0]]),hole=(a)=>{const h=new THREE.Path();a.forEach((q,i)=>i?h.lineTo(...q):h.moveTo(...q));h.closePath();top.holes.push(h)};hole([[-.83,1.05],[-.28,1.51],[.42,1.52],[.42,1.05]]);hole([[.5,1.06],[.5,1.51],[.9,1.51],[1.34,1.06]]);
 ex(top,.04,.018,p,-.77);ex(top,.04,.018,p,.81);mesh(new RoundedBoxGeometry(1.62,.07,1.35,6,.033),p,0,1.585,.32,G);
 for(const y of [.84])mesh(new RoundedBoxGeometry(.03,.035,4.2,4,.012),chrome,-.925,y,0,G);const hd=mesh(new RoundedBoxGeometry(.035,.035,.2,4,.014),chrome,-.945,.92,.28,G);
 for(const z of [-.78,.45])mesh(new THREE.BoxGeometry(.006,.55,.012),dark,-.918,.7,z,G);
 mesh(new RoundedBoxGeometry(1.5,.1,2.4,4,.04),dark,0,.45,.3,G);mesh(new RoundedBoxGeometry(.55,.75,.16,6,.07),seat,-.4,1.0,.72,G);mesh(new RoundedBoxGeometry(.55,.75,.16,6,.07),seat,.4,1.0,.72,G);mesh(new RoundedBoxGeometry(1.5,.28,.4,6,.1),dark,0,.92,-.62,G);
 for(const x of [-.82,.82])for(const z of [-1.5,1.45]){const w=mesh(new THREE.CylinderGeometry(.35,.35,.22,40),rub,x,.35,z,G);w.rotation.z=Math.PI/2;const h=mesh(new THREE.CylinderGeometry(.2,.2,.235,32),chrome,x,.35,z,G);h.rotation.z=Math.PI/2}
 const m=mesh(new RoundedBoxGeometry(.2,.13,.09,6,.035),p,-1.02,1.1,-.62,G);return G}
