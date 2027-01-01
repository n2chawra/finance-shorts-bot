// GRATE: beside the front tyre, straight down through the steel
export default c=>{const {V,THREE,mesh,mat}=c,Y=c.deckY(6),scene=c.world({mood:'day',sun:V(-.8,.55,.3)});c.water(scene,{caps:.2,chop:3.6});scene.add(c.bridge({from:-240,to:240,gap:[-6,18]}));
 // real grating: bearing bars + cross bars, 10 cm deep
 const steel=mat('#b9c3c2',.4,.55),edge=mat('#5f7074',.5,.7),bars=[],x0=.5,x1=4;
 for(let z=3;z<9.4;z+=.15)bars.push([V(x0,Y-.05,z),V(x1,Y-.05,z),.016,.1]);
 for(let x=x0;x<=x1+.01;x+=.125)bars.push([V(x,Y-.03,3),V(x,Y-.03,9.4),.012,.06]);
 c.beams(bars,steel,scene);const st=[];for(const x of [.5,4])st.push([V(x,Y-.35,-6),V(x,Y-.35,18),.09,.5]);c.beams(st,edge,scene);
 // wheel: axle along x, outer face towards -x (the camera)
 const wx=2.72,wz=5.7,R=.43,G=new THREE.Group();G.position.set(wx,Y+R,wz);G.rotation.y=-.12;scene.add(G);
 const rub=mat('#17181a',.88),pf=[[.25,-.13],[.3,-.145],[.37,-.14],[.405,-.12],[.415,-.09],[.415,.09],[.405,.12],[.3,.145],[.25,.13]].map(([r,y])=>new THREE.Vector2(r,y));
 const ty=mesh(new THREE.LatheGeometry(pf,96),rub,0,0,0,G);ty.rotation.z=Math.PI/2; // lathe axis y -> -x
 rub.side=THREE.DoubleSide;
 const bl=[],im=new THREE.InstancedMesh(new THREE.BoxGeometry(.052,.03,.036),rub,64*5),o=new THREE.Object3D();let n=0;for(let i=0;i<64;i++)for(let j=0;j<5;j++){const a=(i+(j%2)*.5)/64*Math.PI*2;o.position.set((j-2)*.054,Math.cos(a)*.42,Math.sin(a)*.42);o.rotation.set(a,0,0);o.updateMatrix();im.setMatrixAt(n++,o.matrix)}im.castShadow=im.receiveShadow=true;G.add(im);
 // sidewall lettering
 const lt=c.tex(1024,1024,(g,w)=>{g.clearRect(0,0,w,w);g.fillStyle='#e9e4d6';g.font='800 74px P';g.textAlign='center';g.textBaseline='middle';for(const [str,a0] of [['STRAITS  A/T',0],['STRAITS  A/T',Math.PI]]){const ch=[...str];ch.forEach((q,i)=>{const a=a0+(i-(ch.length-1)/2)*.15;g.save();g.translate(w/2+Math.sin(a)*415,w/2-Math.cos(a)*415);g.rotate(a);g.fillText(q,0,0);g.restore()})}});
 const face=mesh(new THREE.CircleGeometry(.415,64),new THREE.MeshStandardMaterial({map:lt,transparent:true,roughness:.8,polygonOffset:true,polygonOffsetFactor:-4}),-.1475,0,0,G);face.rotation.y=-Math.PI/2;face.castShadow=false;
 const al=mat('#c9ced2',.28,.9),dk=mat('#24282c',.6,.5);const cyl=(r,r2,l,m,x)=>{const q=mesh(new THREE.CylinderGeometry(r,r2,l,64),m,x,0,0,G);q.rotation.z=Math.PI/2;return q};
 cyl(.25,.25,.05,dk,-.04);const rim=mesh(new THREE.TorusGeometry(.248,.018,16,80),al,-.135,0,0,G);rim.rotation.y=Math.PI/2;cyl(.075,.085,.07,al,-.1);cyl(.045,.045,.02,dk,-.14);
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2+.3,s=mesh(new THREE.BoxGeometry(.045,.19,.07),al,-.1,Math.cos(a)*.155,Math.sin(a)*.155,G);s.rotation.x=a;const nut=cyl(.011,.011,.03,dk,-.142);nut.position.y=Math.cos(a+.5)*.058;nut.position.z=Math.sin(a+.5)*.058}
 // teal wing with the wheel arch
 const teal=new THREE.MeshPhysicalMaterial({color:'#0f8f95',roughness:.28,metalness:.35,clearcoat:1,clearcoatRoughness:.08}),s=new THREE.Shape(),B=.28,A=.53;s.moveTo(-1.15,.38);s.lineTo(-1.2,.9);s.lineTo(3,.9);s.lineTo(3,.02);s.lineTo(.62,.02);s.absarc(0,0,A+.02,0.05,Math.PI-.3,false);s.lineTo(-1.15,.16);
 const body=mesh(new THREE.ExtrudeGeometry(s,{depth:1.6,bevelEnabled:true,bevelSize:.03,bevelThickness:.05,bevelSegments:5,curveSegments:48}),teal,wx-.2,Y+R+.02,wz,scene);body.rotation.y=Math.PI/2; // shape x -> -z
 body.scale.x=-1;teal.side=THREE.DoubleSide;
 const lip=mesh(new THREE.TorusGeometry(A+.015,.022,12,60,Math.PI-.3),mat('#101214',.7),wx-.25,Y+R+.02,wz,scene);lip.rotation.y=Math.PI/2;
 const well=mesh(new THREE.CylinderGeometry(A+.05,A+.05,.9,48,1,true,0,Math.PI),mat('#0b0d0f',.95,0,{side:THREE.DoubleSide}),wx+.35,Y+R+.02,wz,scene);well.rotation.set(0,0,Math.PI/2);mesh(new THREE.BoxGeometry(.03,.75,1.3),mat('#0b0d0f',.95),wx+.5,Y+R+.3,wz,scene);
 mesh(new THREE.BoxGeometry(.012,.9,.012),mat('#063a3d',.8),wx-.255,Y+R+.45,wz-1.05,scene);
 // boat + wake, seen through the holes
 const b=new THREE.Group(),wh=mat('#ffffff',.45),h=new THREE.Shape();h.moveTo(-2.9,-9);h.lineTo(2.9,-9);h.lineTo(2.9,3);h.quadraticCurveTo(2.4,9,0,12);h.quadraticCurveTo(-2.4,9,-2.9,3);const hull=mesh(new THREE.ExtrudeGeometry(h,{depth:2,bevelEnabled:false}),wh,0,0,0,b);hull.rotation.x=-Math.PI/2;
 mesh(new THREE.BoxGeometry(4.4,.2,13),mat('#b9854f',.7),0,2.1,1,b);mesh(new THREE.BoxGeometry(3.8,2,6),wh,0,3,0,b);mesh(new THREE.BoxGeometry(3.2,.3,3.5),mat('#e5412d',.5),0,4.2,.3,b);mesh(new THREE.BoxGeometry(3.9,.8,.8),mat('#14232c',.2),0,3.3,-2.8,b);
 for(const [x,z,q] of [[-1,5,'#ffcf2e'],[1.1,6.2,'#2f6fd6'],[0,-5.5,'#e5412d']]){mesh(new THREE.CapsuleGeometry(.42,.9,6,16),mat(q,.7),x,3,z,b);mesh(new THREE.SphereGeometry(.36,16,12),mat('#e0aa86',.7),x,4.1,z,b)}
 for(const x of [-2.6,2.6])mesh(new THREE.BoxGeometry(.25,.5,14),mat('#14506b',.4),x,2.3,-1,b);
 const wk=new THREE.Mesh(new THREE.PlaneGeometry(30,80),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,map:c.tex(512,1024,(g,w,hh)=>{const r=c.rng(8);for(let i=0;i<9000;i++){const t=r()**1.3,mid=r()<.45,q=mid?(r()-.5)*.2:(r()<.5?-1:1)*(.08+t*.36)+(r()-.5)*.07;g.fillStyle=`rgba(242,251,253,${.6*(1-t)})`;g.beginPath();g.ellipse(w/2+q*w,t*hh,1+r()*5,1+r()*4,0,0,7);g.fill()}})}));wk.rotation.x=-Math.PI/2;wk.position.set(0,.5,47);b.add(wk);
 b.position.set(34.2,0,6.5);b.rotation.y=.8;b.scale.setScalar(.95);scene.add(b);
 c.sunLight(scene,V(2.4,Y,6),3.2);
 const camera=c.cam(V(.72,Y+1.62,6.15),V(2.06,Y-.08,5.95),66,.05,20000);
 return{scene,camera,exposure:1.22,vignette:.36,ao:.12,caption:['The road is see-through.',"Don't look down."]}}
