import kit,{paint} from '../brandkit.js';
export default async c=>{const {V,THREE,mat,mesh}=c,K=kit(c),scene=c.world({mood:'day',sun:V(-.5,.45,.75),fogNear:200,fogFar:900});c.water(scene,{size:4000,scale:.05});c.sunLight(scene,V(0,20,0),60);
 const put=(g,x,y,z,s=1,ry=0)=>{g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;scene.add(g)};
 put(K.arch(),0,0,-20,1.3,0);put(K.liberty(),-3.5,-9.5,20,1.25,.12);put(K.empire(),15.5,0,-4,.84,-.35);
 const o=mesh(new THREE.CylinderGeometry(40,41,3,64),mat('#6f8a47',.95),0,-2.4,-8,scene);o.scale.z=.5;
 const cam=new THREE.PerspectiveCamera(20,1,1,5000);cam.position.set(0,20,150);cam.lookAt(0,30,0);return paint(c,'avatar',1024,1024,scene,cam)}
