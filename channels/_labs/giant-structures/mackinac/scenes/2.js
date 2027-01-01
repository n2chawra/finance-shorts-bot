// WIDE: the whole bridge, one small teal car, a freighter far below
export default c=>{const {V,THREE,mesh,mat}=c,scene=c.world({mood:'day',sun:c.V(-.6,.42,.35)});c.water(scene,{caps:.5});scene.add(c.bridge());c.shore(scene,-3900);
 const k=c.carSmall('#19c2c4',scene),z=655;k.scale.setScalar(1.7);k.position.set(5.2,c.deckY(z)+.05,z);
 const pool=new THREE.PointLight('#ffe7b0',900,40,1.6);pool.position.set(5,c.deckY(z)+6,z-7);scene.add(pool);
 // freighter
 const f=new THREE.Group(),B=(w,h,l,m,x,y,z)=>mesh(new THREE.BoxGeometry(w,h,l),m,x,y,z,f),red=mat('#9c2f26',.6),wh=mat('#f1eee4',.6);
 const sh=new THREE.Shape();sh.moveTo(-11,-95);sh.lineTo(11,-95);sh.lineTo(11,80);sh.quadraticCurveTo(10,98,0,106);sh.quadraticCurveTo(-10,98,-11,80);const hull=mesh(new THREE.ExtrudeGeometry(sh,{depth:11,bevelEnabled:false}),red,0,-2,0,f);hull.rotation.x=-Math.PI/2;
 B(20.5,.6,170,mat('#6d4a3a',.8),0,9.3,6);for(let i=0;i<9;i++)B(15,1.4,11,mat('#7f5a48',.8),0,10.2,-55+i*15);B(20,9,18,wh,0,14,82);B(15,5,10,wh,0,21,82);B(5,8,6,mat('#20242a'),0,26,86);B(18,6,9,wh,0,12,-84);
 const wake=new THREE.Mesh(new THREE.PlaneGeometry(70,380),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,map:c.tex(256,512,(g,w,h)=>{const r=c.rng(5);for(let i=0;i<5200;i++){const t=r(),s=(r()<.5?-1:1)*(.14+t*.3)+(r()-.5)*.1*(1+t),m=r()<.4?(r()-.5)*.18:s;g.fillStyle=`rgba(240,250,252,${.5*(1-t)})`;g.beginPath();g.ellipse(w/2+m*w,t*h,1+r()*3,1+r()*2,0,0,7);g.fill()}})}));wake.rotation.x=-Math.PI/2;wake.position.set(0,.6,255);f.add(wake);
 f.position.set(74,0,262);f.rotation.y=-.5;f.scale.setScalar(.82);scene.add(f);
 // gulls
 const gm=mat('#ffffff',.8,0,{side:THREE.DoubleSide,emissive:'#8a98a5',emissiveIntensity:.35});const gull=(x,y,z,s,ry,fl)=>{const g=new THREE.Group(),b=mesh(new THREE.SphereGeometry(.16,12,10),gm,0,0,0,g);b.scale.set(.8,.8,2.4);for(const q of [-1,1]){const t=new THREE.Shape();t.moveTo(0,-.18);t.quadraticCurveTo(.7,-.3,1.5,.25);t.quadraticCurveTo(.7,.22,0,.22);const w=mesh(new THREE.ShapeGeometry(t),gm,0,.05,0,g);w.rotation.set(Math.PI/2,0,0);const h=new THREE.Group();h.add(w);h.scale.x=q;h.rotation.z=q*fl;g.add(h)}g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;scene.add(g)};
 gull(113,117,855,1.9,.8,.45);gull(111,127,845,1.7,1.1,-.15);gull(125,92,790,2.4,.5,.3);gull(92,140,800,1.8,1.3,.5);
 c.sunLight(scene,V(10,60,560),230);
 return{scene,camera:c.cam(V(120,124,900),V(-8,66,420),54,1,30000),caption:['Five miles long.','200 feet up.']}}
