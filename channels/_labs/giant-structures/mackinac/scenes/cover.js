import kit,{paint} from '../brandkit.js';
export default async c=>{const {V,THREE,mat,mesh}=c,K=kit(c),scene=c.world({mood:'day',sun:V(-.5,.5,.75),fogNear:180,fogFar:900});c.water(scene,{size:4000,scale:.05});c.sunLight(scene,V(0,15,0),110);
 const put=(g,x,y,z,s=1,ry=0)=>{g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;scene.add(g);return g},land=(x,z,rx,rz,col='#6f8a47')=>{const o=mesh(new THREE.CylinderGeometry(1,1.04,2.4,48),mat(col,.95),x,-.3,z,scene);o.scale.set(rx,1,rz)};
 put(K.gate(),-71,0,-16,.95,.28);
 land(-27,-12,24,13,'#a86a48');put(K.dam(),-27,0,-10,.7,.06);
 land(4,6,10,8);put(K.liberty(),4,.8,6,.98,0);
 land(35,-8,13,9);put(K.empire(),33,.8,-8,.86,-.35);
 land(75,-9,25,10);put(K.arch(),73,.8,-9,.98,-.22);
 const cam=new THREE.PerspectiveCamera(19,1640/624,1,5000);cam.position.set(2,20,222);cam.lookAt(2,31.5,0);
 return paint(c,'cover',1640,624,scene,cam,x=>{x.textAlign='center';x.lineJoin='round';const t=(s,f,y,col,lw)=>{x.font=`${f}px P`;x.strokeStyle='#0c2238';x.lineWidth=lw;x.strokeText(s,820,y);x.fillStyle=col;x.fillText(s,820,y)};
  t('The stories behind',44,58,'#fff',12);t("America's giant structures",60,118,'#ffd23f',15)})}
