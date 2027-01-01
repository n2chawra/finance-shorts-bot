// WIND: long lens from the near tower; the 10.7 m shift is at true scale
export default c=>{const {V,THREE}=c,scene=c.world({mood:'storm',sun:V(-.5,.35,-.55),fogNear:500,fogFar:5200});c.water(scene,{caps:.5,chop:5});scene.add(c.bridge({bend:10.7}));c.shore(scene,-3900);
 const put=(z,x,col,k=1)=>{const m=c.carSmall(col,scene);m.position.set(x+c.shift(z,10.7),c.deckY(z)+.03,z);m.scale.setScalar(k);if(x<0)m.rotation.y=Math.PI;return m};
 put(205,2.3,'#19a9ad',1.25);put(60,5.9,'#8c2f2a',1.25);put(-120,-5.9,'#c9c9c4',1.3);put(-330,2.3,'#33415a',1.3);put(140,-5.9,'#d8a23a',1.25);
 const cars=[[205,2.3,0],[60,5.9,0],[-120,-5.9,1],[-330,2.3,0],[140,-5.9,1]];
 const camera=c.cam(V(0,158,572),V(3,62,60),19,1,30000);
 return{scene,camera,exposure:1.45,vignette:.55,captionY:1560,caption:['In a storm, it can move','35 feet sideways.'],overlay(x,pr){
  x.save();for(const [z,X,on] of cars)for(const q of [-.8,.8]){const p=pr(V(X+c.shift(z,10.7)+q,c.deckY(z)+1,z+2.4)),R=(on?26000:20000)/(572-z)*.42;const g=x.createRadialGradient(...p,0,...p,R);g.addColorStop(0,on?'rgba(255,250,225,1)':'rgba(255,70,50,1)');g.addColorStop(.18,on?'rgba(255,236,180,.75)':'rgba(255,30,20,.65)');g.addColorStop(1,'rgba(255,120,60,0)');x.fillStyle=g;x.beginPath();x.arc(...p,R,0,7);x.fill()}
  x.lineCap='round';for(const e of [-8.3,8.3])for(const [w,col,bl] of [[13,'rgba(255,210,63,.35)',24],[6,'#ffe27a',10]]){x.strokeStyle=col;x.lineWidth=w;x.shadowColor='#ffd23f';x.shadowBlur=bl;
   for(let z=330;z>-560;){const l=z>100?15:z>-200?26:46;const a=pr(V(e,c.deckY(z)+.4,z)),b=pr(V(e,c.deckY(z-l)+.4,z-l));x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke();z-=l*1.8}}
  const z=0,a=pr(V(8.3,62,z)),b=pr(V(8.3+c.shift(z,10.7),62,z));x.shadowColor='#000';x.shadowBlur=14;x.strokeStyle='#fff';x.fillStyle='#fff';x.lineWidth=9;
  x.beginPath();x.moveTo(...a);x.lineTo(b[0]-16,b[1]);x.stroke();x.beginPath();x.moveTo(b[0]+6,b[1]);x.lineTo(b[0]-28,b[1]-24);x.lineTo(b[0]-28,b[1]+24);x.fill();
  x.font='104px P';x.textAlign='left';x.lineJoin='round';x.lineWidth=18;x.strokeStyle='#0a0c12';x.strokeText('35 ft',b[0]+26,b[1]+36);x.fillText('35 ft',b[0]+26,b[1]+36);x.shadowBlur=0;
  const r=c.rng(9);for(let i=0;i<620;i++){const X=r()*1300-100,Yy=r()*1920,l=30+r()*120,d=r();x.strokeStyle=`rgba(225,236,240,${.05+d*.17})`;x.lineWidth=.8+d*1.8;x.beginPath();x.moveTo(X,Yy);x.lineTo(X+l,Yy+l*.34);x.stroke()}x.restore()}}}
