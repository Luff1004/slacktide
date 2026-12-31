// 새 장소 네 곳의 풍경: 늪, 산호 석호, 방사능 구역, 드림코어
'use strict';
const PVS='varying vec3 vW,vN,vO;varying vec2 vUv;void main(){vUv=uv;vO=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}';
// 안개와 하늘빛을 받는 범용 재질. fs: c(색), g(광택), e(발광), N 을 고칠 수 있다
const pmat=(c,o={})=>mat(PVS,`varying vec3 vW,vN,vO;varying vec2 vUv;uniform vec3 uC;uniform float uG;${o.un||''}
 void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);if(!gl_FrontFacing)N=-N;vec3 c=uC,e=vec3(0.);float g=uG;{${o.fs||''}}
 vec3 l=mix(uAmbB,uAmb,N.y*.5+.5)*1.25+uSunC*uSunI*max(dot(N,uSun),0.)*.5;vec3 r=reflect(-V,N);float f=.04+.96*pow(1.-max(dot(N,V),0.),5.);
 vec3 o=c*l+skyTex(vec3(r.x,abs(r.y),r.z))*f*g+uSunC*uSunI*pow(max(dot(N,normalize(V+uSun)),0.),mix(20.,240.,g))*g*.7;
 o*=mix(.45,1.,smoothstep(-.1,.45,vW.y));o+=e;gl_FragColor=vec4(fogIt(o,vW),1.);}`,Object.assign({uC:{value:col(c)},uG:{value:o.g??.3}},o.u||{}),{side:THREE.DoubleSide});
const me=(g,m,x=0,y=0,z=0)=>{const e=new THREE.Mesh(g,m);e.position.set(x,y,z);return e};
const CONC=`float n=fbm(vO.xz*.7+vO.y*.35),k=fbm(vec2(atan(vO.x,vO.z)*7.,vO.y*.09));float s2=fbm(vec2(vW.x*2.+vW.z*2.,vW.y*.35));c*=.62+.5*n;c=mix(c,vec3(.10,.085,.05),smoothstep(.45,.8,s2)*.6);c=mix(c,vec3(.26,.13,.05),smoothstep(.6,.8,k)*.4);`;

/* ---- 나무 그림 ---- */
const cell=(f)=>cvs(1024,1024,(c,W,H)=>{for(let v=0;v<4;v++){const cx=128+v*256;c.save();c.beginPath();c.rect(v*256+2,0,252,H);c.clip();c.translate(cx,0);c.scale(.4,1);c.lineCap='round';f(c,H,v);c.restore()}});
const TREE={
 cyp:()=>cell((c,H,v)=>{const g=c.createLinearGradient(-40,0,40,0);g.addColorStop(0,'#2b2a22');g.addColorStop(.6,'#6a6656');g.addColorStop(1,'#35342a');c.fillStyle=g;const lean=rnd(-30,30);
   c.beginPath();c.moveTo(-90,H);c.quadraticCurveTo(-34,H*.86,-24,H*.6);c.lineTo(-9+lean,H*.08);c.lineTo(9+lean,H*.08);c.lineTo(24,H*.6);c.quadraticCurveTo(34,H*.86,90,H);c.fill();
   const tips=[];for(let i=0;i<15;i++){const y=H*lerp(.08,.55,i/14),s=i%2?1:-1,L=rnd(110,270)*(.55+.6*Math.sin((i+2)/17*3.1)),x0=lerp(lean,0,y/H*1.5),y1=y-rnd(10,60);c.strokeStyle='#3d3a2d';c.lineWidth=11-i*.4;c.beginPath();c.moveTo(x0,y);c.quadraticCurveTo(x0+s*L*.5,y-10,x0+s*L,y1);c.stroke();for(let k=0;k<4;k++)tips.push([x0+s*L*(.35+k*.22),lerp(y,y1,.35+k*.2)])}
   for(const [x,y] of tips){for(let i=0;i<70;i++){const a=rnd(6.28),r=Math.sqrt(Math.random())*58,l=.35+Math.random()*.5+(Math.sin(a)<0?.25:0);c.fillStyle=`rgb(${44+l*44|0},${62+l*66|0},${26+l*26|0})`;c.beginPath();c.ellipse(x+Math.cos(a)*r*1.3,y+Math.sin(a)*r*.42,rnd(4,10),rnd(1.5,3.4),rnd(-.4,.4),0,7);c.fill()}
    for(let i=0;i<13;i++){const xx=x+rnd(-55,55),L=rnd(40,190);let l=.5+rnd(.5);c.strokeStyle=`rgba(${118*l|0},${128*l|0},${92*l|0},.85)`;c.lineWidth=rnd(1.6,5);c.beginPath();c.moveTo(xx,y);c.quadraticCurveTo(xx+rnd(-9,9),y+L*.5,xx+rnd(-6,6),y+L);c.stroke()}}}),
 palm:()=>cell((c,H,v)=>{const tx=[120,-140,60,-70][v],ty=H*.2;const pt=u=>[tx*u*u,lerp(H,ty,u)];for(let i=0;i<120;i++){const [x,y]=pt(i/120),w=lerp(24,12,i/120);const g=c.createLinearGradient(x-w,0,x+w,0);g.addColorStop(0,'#4d3f30');g.addColorStop(.65,'#a08b6c');g.addColorStop(1,'#5c4c39');c.fillStyle=g;c.fillRect(x-w,y-6,w*2,H/120+7);if(i%3===0){c.fillStyle='#0004';c.fillRect(x-w,y,w*2,2.4)}}
   for(let i=0;i<19;i++){const a=-Math.PI*.5+(i/18-.5)*4.5+rnd(-.12,.12),L=rnd(210,300);let x=tx,y=ty,dx=Math.cos(a),dy=Math.sin(a);const b=Math.random()*.4+(i%2?.35:0);for(let k=0;k<34;k++){const u=k/34;x+=dx*L/34;y+=dy*L/34;dy+=.052;const n=Math.hypot(dx,dy);dx/=n;dy/=n;const W=Math.sin(Math.min(1,u*1.25+.12)*3.0)*62;for(const s of[-1,1]){const l=b+rnd(.25);c.strokeStyle=`rgb(${38+l*110|0},${78+l*110|0},${26+l*36|0})`;c.lineWidth=4.2;c.beginPath();c.moveTo(x,y);c.lineTo(x+dx*W*.6-dy*W*s*.75,y+dy*W*.6+dx*W*s*.75+W*.45);c.stroke()}}}
   c.fillStyle='#3a2a18';for(let i=0;i<5;i++){c.beginPath();c.ellipse(tx+rnd(-26,26),ty+rnd(8,30),15,13,0,0,7);c.fill()}}),
 dead:()=>cell((c,H)=>{const br=(x,y,a,l,w)=>{const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l,k=30+rnd(26);c.strokeStyle=`rgb(${k+8|0},${k+2|0},${k-8|0})`;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+x2)/2+rnd(-14,14),(y+y2)/2,x2,y2);c.stroke();if(l<20)return;const n=w>9?3:2;for(let i=0;i<n;i++)br(x2,y2,a+rnd(-.85,.85),l*rnd(.62,.84),w*.66)};br(0,H,-Math.PI/2+rnd(-.1,.1),H*.22,30)}),
};
/* ---- 늪 ---- */
const barkMat=()=>pmat('#4f4a3b',{g:.12,fs:`float a=vUv.x*40.;float n=fbm(vec2(a*1.2+fbm3(vec2(a*.4,vO.y*.7))*2.4,vO.y*.55)),m=fbm(vec2(a*3.,vO.y*3.));c*=.35+1.1*smoothstep(.28,.72,n)*(.6+.8*m);N=normalize(N+(vec3(n,m*.4,fbm(vec2(a*1.2+4.,vO.y*.55)))-.5)*1.3);
  float wet=smoothstep(1.4,.2,vW.y+n);c*=1.-wet*.55;c=mix(c,vec3(.10,.16,.04),smoothstep(.5,.75,fbm(vec2(a*.3,vO.y*.8))+.25*smoothstep(3.,0.,vW.y))*.75);g+=wet*.5;`});
function buttress(R,H,s,flare=1){const g=new THREE.CylinderGeometry(1,1,H,56,46,true);g.translate(0,H/2,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),a=Math.atan2(p.getZ(i),p.getX(i)),u=y/H;const f=Math.exp(-y*.85)*flare,rib=Math.pow(.5+.5*Math.cos(a*6+s*3+Math.sin(a*2+s)*1.1),2);const r=R*(1-.42*u+f*(.35+1.9*rib)+.06*Math.sin(a*11+y*.6)+.05*jf(a*3+s,y))*(H<3?Math.sqrt(Math.max(.0,1-u*u)):1);p.setXYZ(i,Math.cos(a)*r+Math.sin(y*.18+s)*.09*y*Math.min(1,H/20),y-.4,Math.sin(a)*r+Math.cos(y*.13+s)*.07*y*Math.min(1,H/20))}g.computeVertexNormals();return g}
const mossTex=()=>_tt.moss||(_tt.moss=cvs(512,512,(c)=>{for(let i=0;i<330;i++){const x=256+(Math.random()+Math.random()-1)*240,L=(1-Math.pow(Math.abs(x-256)/256,1.5))*rnd(190,500),l=.45+rnd(.6);c.strokeStyle=`rgba(${112*l|0},${124*l|0},${84*l|0},.9)`;c.lineWidth=rnd(1,3.4);c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+rnd(-14,14),L*.3,x+rnd(-14,14),L*.6,x+rnd(-8,8),L);c.stroke()}}));
function makeSwamp(g){
  const bm=barkMat();[[-5.6,-12.5,.62],[6.3,-15.5,.75],[-10.5,-19,.8],[3.6,-29,.8],[12.5,-25,1],[-4.4,-38,1],[-15,-33,1.1],[9,-41,1]].forEach((r,k)=>{g.add(me(buttress(r[2],38,k*2.3,1),bm,r[0],0,r[1]));for(let i=0;i<5;i++){const a=rnd(6.28),d=r[2]*rnd(2.6,4.6),kn=me(buttress(.13,rnd(.8,1.3),k+i,.8),bm,r[0]+Math.cos(a)*d,-.1,r[1]+Math.sin(a)*d);g.add(kn)}
    // 가지와 늘어진 이끼
    for(let i=0;i<4;i++){const y=rnd(5.2,9),s=(i%2?1:-1),L=rnd(2.2,4.4),dz=rnd(-1,1);const cu=new THREE.QuadraticBezierCurve3(new V3(r[0],y,r[1]),new V3(r[0]+s*L*.5,y+.6,r[1]+dz*.5),new V3(r[0]+s*L,y+rnd(-.2,1),r[1]+dz));g.add(me(new THREE.TubeGeometry(cu,16,.11,8),bm));
     for(let q=0;q<4;q++){const p=cu.getPoint(.25+q*.24),h=rnd(1.6,3.6),m=me(MOSSG,mossMat(),p.x,p.y+.08,p.z);m.scale.set(rnd(1,1.9),h,1);g.add(m)}}});
  g.gator=makeGator();g.add(g.gator)}
const MOSSG=new THREE.PlaneGeometry(1,1,1,8);MOSSG.translate(0,-.5,0);let _mm;
const mossMat=()=>mat(`varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);float k=1.-uv.y;w.x+=sin(uTime*.7+w.z+w.x*.5)*.13*k*k;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`.replace('void main','uniform float uTime;void main'),`varying vec2 vUv;varying vec3 vW;uniform sampler2D tT;void main(){vec4 t=texture2D(tT,vUv);if(t.a<.35)discard;vec3 V=normalize(vW-cameraPosition);vec3 c=t.rgb/t.a*(uAmb*.95+uSunC*uSunI*(.06+.5*pow(max(dot(V,uSun),0.),4.)));gl_FragColor=vec4(fogIt(c,vW),1.);}`,{tT:{value:mossTex()}},{side:THREE.DoubleSide});
function makeGator(){ // 통나무인 척하는 것
  const N=64,M=20,L=3.4,pos=[],ix=[];for(let i=0;i<=N;i++){const u=i/N;const w=u<.3?lerp(.15,.17,u/.3)+.03*Math.sin(u*40)*(u<.06?0:1):u<.42?lerp(.17,.33,(u-.3)/.12):u<.75?.33+.14*Math.sin((u-.42)/.33*3.1):lerp(.33,.04,(u-.75)/.25),h=u<.3?.09+.05*Math.exp(-Math.pow((u-.03)/.03,2)):u<.42?.09+.1*Math.exp(-Math.pow((u-.33)/.03,2)):.13*(1-u*.4);
   for(let j=0;j<=M;j++){const a=j/M*Math.PI;let y=Math.sin(a)*h,x=Math.cos(a)*w;if(u>.4){const row=Math.abs(((j/M*7)%1)-.5)*2,s=Math.abs(((u*34)%1)-.5)*2;y+=.055*row*s*Math.sin(a)}pos.push(x,y-.045,-(u-.3)*L*-1)}}
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j;ix.push(a,a+1,a+M+1,a+1,a+M+2,a+M+1)}
  const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(new Array(pos.length/3*2).fill(0),2));ge.setIndex(ix);ge.computeVertexNormals();
  const g=new THREE.Group();g.add(me(ge,pmat('#3a3c26',{g:.55,fs:'float n=fbm(vO.xz*9.),m=vn(vO.xz*46.);c*=.5+n*.9;c*=.75+.45*m;N=normalize(N+(vec3(m,.5,vn(vO.zx*46.+3.))-.5)*.5);'})));
  for(const s of[-1,1]){g.add(me(new THREE.SphereGeometry(.066,18,14),pmat('#33341f',{g:.5}),s*.13,.1,.1));const e=me(new THREE.SphereGeometry(.05,18,14),pmat('#c9a020',{g:1,fs:'float sl=abs(vO.y*0.+vO.z*1.);vec2 q=vec2(vO.z,vO.y);c=mix(c,vec3(.01),smoothstep(.013,.008,abs(q.x)));e=c*.25;c*=.8;'}),s*.158,.115,.1);g.add(e)}
  g.position.set(3.2,0,-13);g.rotation.y=-.9;return g}
/* ---- 산호 석호 ---- */
const isleH=(x,z,R,h)=>{const r=Math.hypot(x,z)/R+(jf(x*.13+9,z*.13)-.5)*.35;return h*(1-r*r)-.3+jf(x*.5,z*.5)*.35};
const ISLES=[[8.5,-44,9,1.9],[-17,-62,14,2.6],[-9,-31,3.2,.6]];
function makeLagoon(g){
  for(const [x,z,R,h] of ISLES){const geo=new THREE.PlaneGeometry(R*3,R*3,70,70);geo.rotateX(-Math.PI/2);const p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,isleH(p.getX(i),p.getZ(i),R,h));geo.computeVertexNormals();
   g.add(me(geo,pmat('#ead9b0',{g:.05,fs:'float n=fbm(vW.xz*.6);c*=.82+.3*n;float wet=smoothstep(.34,.05,vW.y);c*=1.-wet*.4;c=mix(c,vec3(.16,.34,.08)*(.6+n),smoothstep(.95,1.4,vW.y+n*.7));'}),x,0,z))}
  const w=pmat('#8a6a48',{g:.08,fs:'c*=.6+.7*vn(vec2(vO.x*22.,vO.y*3.+vO.z*3.));'}),th=pmat('#b08a52',{g:.02,fs:'float a=vUv.x*150.;c*=.45+.75*vn(vec2(a,vUv.y*7.));c*=.7+.5*smoothstep(.0,.5,fract(vUv.y*6.+vn(vec2(a*.3,1.))*.4));'}),lt=new THREE.MeshBasicMaterial({color:new THREE.Color(2.2,1.5,.7)});
  const hut=(x,z,r,s=1)=>{const h=new THREE.Group();for(const a of[-1,1])for(const b of[-1,1])h.add(me(new THREE.CylinderGeometry(.1,.12,3.4,8),w,a*1.6,.4,b*1.6));h.add(me(new THREE.BoxGeometry(5,.16,5),w,0,1.9,0),me(new THREE.BoxGeometry(3.4,2,3.4),w,0,2.95,0));
    const rf=new THREE.CylinderGeometry(.12,3.5,2.6,40,8,true);const p=rf.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/2.6+.5,k=1+.13*Math.sin(y*3.1);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k);if(y<.02)p.setY(i,p.getY(i)-.1*Math.random())}rf.computeVertexNormals();h.add(me(rf,th,0,5,0));h.add(me(new THREE.PlaneGeometry(.8,1.3),lt,.5,2.8,1.72),me(new THREE.PlaneGeometry(.5,.6),lt,-.8,3.1,1.72));
    for(let i=0;i<9;i++)h.add(me(new THREE.BoxGeometry(.07,.75,.07),w,-2.4+i*.6,2.35,2.4));h.add(me(new THREE.BoxGeometry(5,.06,.09),w,0,2.72,2.4));h.position.set(x,0,z);h.rotation.y=r;h.scale.setScalar(s);g.add(h)};
  hut(-10,-46,.5);hut(-17,-43,.3);hut(17,-66,-.4);
  g.add(me(new THREE.BoxGeometry(9,.12,1),w,-13.5,1.85,-44.6))}
/* ---- 방사능 구역 ---- */
const trefoil=(c,x,y,r)=>{c.save();c.translate(x,y);c.fillStyle='#f2c500';c.beginPath();c.arc(0,0,r,0,7);c.fill();c.fillStyle='#15130c';for(let i=0;i<3;i++){c.beginPath();const a=-Math.PI/2+i*2.094+Math.PI/3;c.arc(0,0,r*.86,a-.52,a+.52);c.arc(0,0,r*.27,a+.52,a-.52,true);c.fill()}c.beginPath();c.arc(0,0,r*.17,0,7);c.fill();c.restore()};
const grime=(c,W,H,n=260)=>{for(let i=0;i<n;i++){c.fillStyle=`rgba(${Math.random()<.5?'70,34,10':'20,18,12'},${rnd(.03,.2)})`;const x=rnd(W),y=rnd(H);c.beginPath();c.ellipse(x,y,rnd(2,W*.05),rnd(3,H*.13),0,0,7);c.fill()}};
function makeRad(g){
  const cm=pmat('#9b957f',{g:.05,fs:CONC});
  const tower=(x,z,s,broken)=>{const pts=[];for(let i=0;i<=40;i++){const u=i/40;pts.push(new V2(Math.sqrt(1+Math.pow((u-.72)*2.1,2))*9.4,u*46))}const geo=new THREE.LatheGeometry(pts,90);if(broken){const p=geo.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),cut=46-19*Math.max(0,Math.cos(a-1.2))**2-5*jn(a*5,2)-2.2*jn(a*19,5);if(p.getY(i)>cut)p.setY(i,cut)}geo.computeVertexNormals()}const m=me(geo,cm,x,-2,z);m.scale.setScalar(s);g.add(m);
    if(!broken)for(let i=0;i<5;i++){const st=me(new THREE.PlaneGeometry(1,1),mat('varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}','varying vec2 vUv;varying vec3 vW;uniform float uS;void main(){vec2 q=vUv*2.-1.;q.x-=.45*vUv.y*vUv.y;float w=.3+.6*vUv.y;float n=fbm(vec2(vUv.x*3.+uS,vUv.y*3.-uTime*.07)+fbm3(vUv*4.+vec2(uS,-uTime*.05))*.9);float a=smoothstep(w,w*.35,abs(q.x))*smoothstep(.25,.62,n)*smoothstep(0.,.06,vUv.y)*smoothstep(1.,.35,vUv.y);vec3 c=mix(uAmb*.6,uHor*1.1,n+.2*q.x);gl_FragColor=vec4(fogIt(c,vW),a*.62);}',{uS:{value:i*3.1}},{transparent:true,depthWrite:false}),x+rnd(-1,1),42*s+20*s,z+1+i*.6);st.scale.set(48*s,52*s,1);st.renderOrder=3;g.add(st)}};
  tower(-25,-112,1);tower(6,-150,1.05);tower(34,-120,.92,true);
  const dk=pmat('#4c4a3e',{g:.1,fs:CONC+'vec2 q=vec2(vO.x+vO.z,vO.y);vec2 f=fract(q*vec2(.42,.36));float wn=step(.2,f.x)*step(f.x,.8)*step(.3,f.y)*step(f.y,.75);float id=h21(floor(q*vec2(.42,.36))+7.);c=mix(c,vec3(.015),wn);e+=wn*step(.93,id)*vec3(.35,.9,.1)*(.7+.3*sin(uTime*7.*id));'});
  const bx=(x,y,z,w,h,d)=>g.add(me(new THREE.BoxGeometry(w,h,d),dk,x,y+h/2-1,z));bx(-6,0,-105,22,13,12);bx(-1,0,-104,9,21,9);bx(14,0,-108,14,9,10);bx(-18,0,-100,8,7,8);
  const stk=me(new THREE.CylinderGeometry(1.1,1.7,44,24),pmat('#b8ac96',{fs:CONC+'c=mix(c,vec3(.42,.06,.03),step(.5,fract(vO.y*.09))*step(4.,vO.y)*.85);'}),4.5,21,-103);g.add(stk);
  g.blink=me(new THREE.SphereGeometry(.42,12,10),new THREE.MeshBasicMaterial({color:'#f00'}),4.5,43.4,-103);g.add(g.blink);
  // 송전탑
  const im=pmat('#2a261c',{g:.1});const pyl=(x,z,s)=>{const q=new THREE.Group(),bar=(a,b,r=.07)=>{const A=new V3(...a),B=new V3(...b),m=me(new THREE.CylinderGeometry(r,r,A.distanceTo(B),5),im);m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new V3(0,1,0),B.clone().sub(A).normalize());q.add(m)};const W=y=>lerp(2.1,.35,Math.min(1,y/15));for(let y=0;y<20;y+=2.5){for(const [a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){bar([a*W(y),y,b*W(y)],[a*W(y+2.5),y+2.5,b*W(y+2.5)]);bar([a*W(y),y,b*W(y)],[-a*W(y+2.5),y+2.5,b*W(y+2.5)],.045)}}for(const y of[13,16,19]){bar([-3.6,y,0],[3.6,y,0]);bar([-3.6,y,0],[0,y+1.4,0],.045);bar([3.6,y,0],[0,y+1.4,0],.045)}q.position.set(x,-1,z);q.scale.setScalar(s);q.rotation.y=.5;g.add(q);return q};
  pyl(-14,-52,.85);pyl(17,-66,.9).rotation.z=.16;pyl(-30,-78,1);
  for(const y of[13,16,19])for(const s of[-1,1]){const a=new V3(-14+s*2.7,y*.85-1,-52-s*1.4),b=new V3(-30+s*3.1,y-1,-78-s*1.7),m=a.clone().lerp(b,.5);m.y-=2.6;g.add(me(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a,m,b),16,.03,4),im))}
  // 드럼통
  const bt=cvs(1024,512,(c,W,H)=>{c.fillStyle='#c79a10';c.fillRect(0,0,W,H);for(const y of[0,.33,.66,.96]){c.fillStyle='#0005';c.fillRect(0,y*H,W,12);c.fillStyle='#fff3';c.fillRect(0,y*H+12,W,5)}for(const x of[.25,.75])trefoil(c,x*W,H*.5,105);grime(c,W,H,420)});
  const bm=pmat('#fff',{g:.35,un:'uniform sampler2D tT;',u:{tT:{value:bt}},fs:'c=texture2D(tT,vUv).rgb;float r=smoothstep(.45,.75,fbm(vO.xy*3.+vO.z*2.));c=mix(c,vec3(.13,.055,.02),r*.8);g*=1.-r;'}),cap=pmat('#7c6112',{g:.3,fs:'c*=.5+fbm(vO.xz*5.);'}),oz=pmat('#9dff2a',{g:1,fs:'float n=fbm(vO.xz*3.+uTime*.1);c=vec3(.3,.7,.05);e=vec3(.36,1.,.06)*(.35+n*.8);'});
  g.bar=[];[[-3.3,-9.5,1.25,.4],[-4.4,-10.4,.25,1.9],[4.3,-14,1.5,-.6],[5.6,-13.3,.1,.3],[-8,-19,1.35,2.2],[9.5,-22,.5,1]].forEach(([x,z,tl,ry],i)=>{const b=new THREE.Group();const s=new THREE.CylinderGeometry(.42,.42,1.25,40,14,true),p=s.attributes.position;for(let k=0;k<p.count;k++){const y=p.getY(k),r=1+.035*Math.exp(-Math.pow((Math.abs(y)-.2)/.035,2))-.09*jn(p.getX(k)*4+i,y*3);p.setX(k,p.getX(k)*r);p.setZ(k,p.getZ(k)*r)}s.computeVertexNormals();b.add(me(s,bm),me(new THREE.CylinderGeometry(.4,.4,.03,36),i%2?cap:oz,0,.6,0),me(new THREE.TorusGeometry(.42,.022,8,44).rotateX(Math.PI/2),cap,0,.62,0));b.position.set(x,.12,z);b.rotation.set(tl*.9,ry,tl*.6);b.userData=[x,z,i,b.rotation.x];g.add(b);g.bar.push(b)});
  // 가라앉은 울타리
  for(let i=0;i<9;i++){const x=-15+i*1.7+(i>4?9:0),z=-24-Math.abs(i-4)*.8,p=me(new THREE.CylinderGeometry(.05,.05,2.8,6),im,x,.6,z);p.rotation.set(rnd(-.15,.15),0,rnd(-.2,.2));g.add(p)}
}
/* ---- 드림코어 ---- */
const tileTex=()=>_tt.tile||(_tt.tile=(()=>{const t=cvs(512,512,(c,W,H)=>{for(let y=0;y<8;y++)for(let x=0;x<8;x++){const l=rnd(.95,1.03);c.fillStyle=`rgb(${236*l|0},${244*l|0},${250*l|0})`;c.fillRect(x*64,y*64,64,64);const g=c.createLinearGradient(x*64,y*64,x*64+64,y*64+64);g.addColorStop(0,'#fff8');g.addColorStop(1,'#9cc4dc33');c.fillStyle=g;c.fillRect(x*64+3,y*64+3,58,58);c.strokeStyle='#a9c0cf';c.lineWidth=4;c.strokeRect(x*64,y*64,64,64)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})());
const tileMat=(c='#fff',sc=1.6)=>pmat(c,{g:.7,un:'uniform sampler2D tT;uniform float uS;',u:{tT:{value:tileTex()},uS:{value:sc}},fs:'vec3 an=abs(vN);vec2 q=an.y>.6?vO.xz:an.x>.6?vO.zy:vO.xy;vec3 tx=texture2D(tT,q*uS*.25).rgb;c*=tx;g*=smoothstep(.6,.9,tx.r);'});
function makeDoor(open=.55,tint='#f2b8cc',sky){
  const g=new THREE.Group(),w=pmat('#fbf6f0',{g:.35}),d=pmat(tint,{g:.35,fs:'vec2 q=abs(vec2(vO.x-.5,mod(vO.y+1.1,1.1)-.55));float p=max(q.x/.32,q.y/.42);float ln=smoothstep(.06,.0,abs(p-1.));c*=1.-.28*ln;N=normalize(N+vec3(sign(vO.x-.5)*step(q.y/.42,q.x/.32),sign(mod(vO.y+1.1,1.1)-.55)*step(q.x/.32,q.y/.42),0.)*ln*.6);'});
  g.add(me(new THREE.BoxGeometry(.13,2.42,.2),w,-.565,0,0),me(new THREE.BoxGeometry(.13,2.42,.2),w,.565,0,0),me(new THREE.BoxGeometry(1.4,.14,.24),w,0,1.27,0));
  const lf=new THREE.BoxGeometry(1,2.2,.06,1,1,1);lf.translate(.5,0,0);const h=new THREE.Group();h.add(me(lf,d));const kn=pmat('#e6c25a',{g:1});for(const s of[-1,1])h.add(me(new THREE.SphereGeometry(.05,18,14),kn,.9,-.05,s*.075));h.position.x=-.5;h.rotation.y=-open*2.1;g.add(h);g.leaf=h;
  // 문 안쪽: 끝없는 복도
  g.add(me(new THREE.PlaneGeometry(1,2.3),mat(PVS,`varying vec3 vW,vN,vO;varying vec2 vUv;void main(){vec3 rd=normalize(vW-cameraPosition);vec3 ro=vec3(vO.x,vO.y,0.);rd.z=-abs(rd.z)-.001;float tf=(rd.y<0.?-1.14-ro.y:1.14-ro.y)/rd.y,tw=(rd.x<0.?-.62-ro.x:.62-ro.x)/rd.x;float t=min(tf,tw);vec3 p=ro+rd*t;float z=-p.z;vec3 c;
    if(tf<tw){if(rd.y<0.){float k=mod(floor(p.x*4.)+floor(z*4.),2.);c=mix(vec3(.12,.1,.16),vec3(.95,.92,.95),k);}else{c=vec3(1.,.95,.85)*(.7+2.6*smoothstep(.16,.13,abs(p.x))*step(.35,fract(z*.5)));}}
    else{c=vec3(1.,.78,.62)*(.75+.12*sin(p.y*26.+0.));c=mix(c,vec3(.95,.55,.66),step(p.y,-.35)*.5);float dr=step(.25,fract(z*.45))*step(fract(z*.45),.7)*step(p.y,.75);c=mix(c,vec3(.98,.94,.86)*.8,dr);}
    c*=1.25/(1.+z*.16);c=mix(c,vec3(1.6,1.35,1.05),1.-exp(-z*.13));gl_FragColor=vec4(fogIt(c,vW),1.);}`,{},{side:THREE.DoubleSide}),0,.02,-.02));
  return g}
function makeDream(g){
  const W=tileMat();
  for(const [x,z,r,s,o,c] of[[-4.6,-13.5,.32,1.15,.5,'#f2b8cc'],[6.4,-22,-.3,1.35,.28,'#9fc8f0'],[-12.5,-31,.35,1.6,.7,'#ffe28a'],[1.2,-54,0,2.6,.45,'#c8b2ee']]){const d=makeDoor(o,c);d.position.set(x,1.16*s-.12,z);d.rotation.y=r;d.scale.setScalar(s);g.add(d)}
  // 하늘로 이어지는 계단
  const sm=pmat('#fff4f6',{g:.35,fs:'c=mix(vec3(1.,.72,.82),c,smoothstep(.2,.5,abs(N.y)));'});const st=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),0,92);st.material=mat(PVS.replace('modelMatrix*vec4(position,1.)','modelMatrix*instanceMatrix*vec4(position,1.)').replace('mat3(modelMatrix)*normal','mat3(modelMatrix)*mat3(instanceMatrix)*normal'),sm.fragmentShader.slice(sm.fragmentShader.indexOf('varying vec3 vW,vN,vO')),{uC:sm.uniforms.uC,uG:sm.uniforms.uG});
  const o=new THREE.Object3D();for(let i=0;i<92;i++){const a=.35+i*.031,R=26;o.position.set(12.5-R*(1-Math.cos(a-.35))*.9,i*.36-.6,-36-Math.sin(a-.35)*R*.9);o.rotation.y=a-.35;o.scale.set(3.4,.3,1);o.updateMatrix();st.setMatrixAt(i,o.matrix)}st.frustumCulled=false;g.add(st);
  // 미끄럼틀
  const cu=new THREE.CatmullRomCurve3([[-11,7.4,-24],[-9.8,7.2,-23],[-8.4,6,-22.6],[-7.4,5,-24],[-8.4,4.1,-25.6],[-10.2,3.3,-25.2],[-10.6,2.4,-23.3],[-9,1.4,-21.8],[-7.6,.5,-20.6],[-6.9,.15,-19.6]].map(p=>new V3(p[0]+4,p[1],p[2]-7)));
  g.add(me(new THREE.TubeGeometry(cu,170,.62,28),pmat('#ffcc2e',{g:.75,fs:'float k=vUv.x*9.;vec3 a=vec3(1.,.72,.1),b=vec3(.95,.2,.25),d=vec3(.2,.5,.95);float s=mod(floor(k),3.);c=s<.5?a:s<1.5?b:d;c*=c;float f=abs(fract(k)-.5);c*=1.-.35*smoothstep(.47,.49,f);if(!gl_FrontFacing)c*=.4;'})));
  const pl=pmat('#e8eef8',{g:.6}),slG=new THREE.Group();slG.position.set(4,0,-7);g.add(slG);const g0=g;g=slG;for(const [x,z]of[[-11.8,-24.8],[-10.2,-24.9],[-11.8,-23.2],[-10.2,-23.1]])g.add(me(new THREE.CylinderGeometry(.08,.08,8,12),pl,x,3,z));g.add(me(new THREE.BoxGeometry(2,.14,2),W,-11,6.7,-24));const rf=me(new THREE.ConeGeometry(1.7,1.5,4),pmat('#ff8fb4',{g:.4}),-11,9.3,-24);rf.rotation.y=.785;g.add(rf);for(const [x,z]of[[-11.8,-24.8],[-10.2,-24.9],[-11.8,-23.2],[-10.2,-23.1]])g.add(me(new THREE.CylinderGeometry(.06,.06,2,8),pl,x,7.7,z));
  g=g0;
  // 물 위의 아치 회랑
  const sh=new THREE.Shape();sh.moveTo(-20,-1);sh.lineTo(20,-1);sh.lineTo(20,8);sh.lineTo(-20,8);sh.closePath();for(let i=0;i<8;i++){const x=-17.5+i*5,h=new THREE.Path();h.moveTo(x-1.8,-.99);h.lineTo(x-1.8,3.6);h.absarc(x,3.6,1.8,Math.PI,0,true);h.lineTo(x+1.8,-.99);h.closePath();sh.holes.push(h)}
  const ag=new THREE.ExtrudeGeometry(sh,{depth:1.6,bevelEnabled:false,curveSegments:24});for(const [x,z,r]of[[-24,-50,.75],[-27,-56,.75],[27,-62,-.85]]){const m=me(ag,tileMat('#fff',.7),x,0,z);m.rotation.y=r;g.add(m)}
  // 튜브
  g.rings=[];const rg=(x,z,c,s)=>{const m=me(new THREE.TorusGeometry(.42,.17,22,60).rotateX(Math.PI/2),pmat(c,{g:.8,fs:'float a=atan(vO.x,vO.z)/6.2832*8.;c=mix(c,vec3(.97),step(.5,fract(a)));'}),x,.06,z);m.scale.setScalar(s);m.userData=[x,z];g.add(m);g.rings.push(m)};rg(2.7,-9.6,'#ff4a58',1.05);rg(-2.6,-18,'#3f8cff',1.2);rg(5,-15,'#ffc21e',.95);
  // 가로등: 낮인데 켜져 있다
  const pm=pmat('#3b4252',{g:.5});g.add(me(new THREE.CylinderGeometry(.06,.09,6,14),pm,3.6,2.8,-19));g.add(me(new THREE.TorusGeometry(.6,.05,10,24,Math.PI),pm,3,5.8,-19));g.add(me(new THREE.SphereGeometry(.24,20,16),new THREE.MeshBasicMaterial({color:new THREE.Color(3,2.5,1.6)}),2.4,5.7,-19));
  // 풍선
  g.bal=[];[['#f0283a',-1.8,5,-22],['#ffd23c',9.5,7,-30],['#7fb8ff',-7,9,-40]].forEach(([c,x,y,z],i)=>{const b=new THREE.Group();const pr=[[0,-.62],[.04,-.6],[.05,-.56],[.16,-.42],[.36,-.12],[.44,.15],[.38,.42],[.2,.58],[0,.62]].map(p=>new V2(...p));b.add(me(new THREE.LatheGeometry(new THREE.SplineCurve(pr).getPoints(40),40),pmat(c,{g:.9,fs:'c*=c;e=c*.18;'})));b.add(me(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0,-.6,0],[.08,-1.3,0],[-.06,-2.1,.05],[.05,-3,0]].map(p=>new V3(...p))),30,.008,5),pmat('#fff')));b.position.set(x,y,z);b.userData=[x,y,i];g.add(b);g.bal.push(b)});
}
/* ---- 발판 ---- */
function base2(P,g){
  if(P.base==='pier'){
    const cm=pmat('#8b8674',{g:.12,fs:`vec2 q=vO.xz;float n=fbm(q*2.2),m=vn(q*34.);c*=.5+.55*n+.22*m;float cr=smoothstep(.018,.0,abs(fbm(q*1.1+7.)-.5));c*=1.-.7*cr;N=normalize(N+(vec3(m,.5,vn(q*34.+5.))-.5)*.35);c=mix(c,vec3(.10,.13,.04),smoothstep(.5,.7,fbm(q*.9+3.))*.5);
      float hz=step(vO.z,-1.98)*step(.1,N.y);c=mix(c,mix(vec3(.62,.44,.02),vec3(.03),step(.5,fract((vO.x+vO.z)*2.2)))*(.5+n*.8),hz*step(.32,fbm(q*5.)));e+=uGlow*cr*step(.62,vn(q*1.4))*.5;`});
    const s=new THREE.BoxGeometry(4.6,.55,5,60,3,60),p=s.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i),x=p.getX(i);if(z<-2.2){const k=jn(x*3.1,2)*.24+jn(x*9,7)*.08;p.setZ(i,z+k)}if(p.getY(i)>.2)p.setY(i,p.getY(i)+(jn(x*1.4,z*1.4)-.5)*.05)}s.computeVertexNormals();g.add(me(s,cm,0,.78,-1.7));
    const rb=pmat('#5a2c12',{g:.2});for(let i=0;i<9;i++){const x=-2+i*.5+rnd(-.08,.08),L=rnd(.2,.65),b=me(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new V3(x,.85,-3.8),new V3(x+rnd(-.05,.05),.87,-4.05-L*.4),new V3(x+rnd(-.15,.15),.8-rnd(-.15,.3),-4-L)),8,.017,6),rb);g.add(b)}
    // 표지판
    const st=cvs(512,640,(c,W,H)=>{c.fillStyle='#e4b90a';c.fillRect(0,0,W,H);c.strokeStyle='#15130c';c.lineWidth=16;c.strokeRect(18,18,W-36,H-36);trefoil(c,W/2,235,165);c.fillStyle='#15130c';c.font="700 84px 'IBM Plex Sans KR',sans-serif";c.textAlign='center';c.fillText('출입 금지',W/2,535);grime(c,W,H,170)});
    const sg=new THREE.Group();sg.add(me(new THREE.PlaneGeometry(.52,.65),pmat('#fff',{g:.3,un:'uniform sampler2D tT;',u:{tT:{value:st}},fs:'c=texture2D(tT,vUv).rgb*.8;'}),0,.62,0),me(new THREE.CylinderGeometry(.022,.022,1.3,10),rb,0,.2,-.02));sg.position.set(-1.12,1.2,-3.45);sg.rotation.set(-.06,.24,.1);g.add(sg);
    const bc=new THREE.Group(),dome=me(new THREE.SphereGeometry(.09,24,16,0,6.3,0,1.6),new THREE.MeshStandardMaterial({color:'#ff7a10',transparent:true,opacity:.55,roughness:.1}),0,.14,0);bc.add(dome,me(new THREE.CylinderGeometry(.105,.12,.14,24),pmat('#2c2a24',{g:.4}),0,.07,0),me(new THREE.SphereGeometry(.035,12,10),new THREE.MeshBasicMaterial({color:new THREE.Color(9,3,.5)}),0,.18,0));const pt=new THREE.PointLight('#ff8a20',3,8,1.7);pt.position.y=.4;pt.layers.enableAll();bc.add(pt);bc.position.set(1.15,1.06,-3.5);g.add(bc);g.beacon=pt;
  }else{
    const W=tileMat('#fff',2.6);g.add(me(new THREE.BoxGeometry(7,1.6,5.2),W,0,.02,-1.35));
    const rim=me(new THREE.CapsuleGeometry(.12,7,8,16).rotateZ(Math.PI/2),pmat('#7fc4e8',{g:.8}),0,.83,-3.93);g.add(rim);
    const cr=new THREE.MeshStandardMaterial({color:'#f2f6fa',metalness:1,roughness:.12});for(const s of[0,.5]){const c=new THREE.CatmullRomCurve3([[.72+s,.8,-3.05],[.72+s,1.45,-3.15],[.72+s,1.62,-3.6],[.72+s,1.45,-4.1],[.72+s,.8,-4.2],[.72+s,-.9,-4.2]].map(p=>new V3(...p)));g.add(new THREE.Mesh(new THREE.TubeGeometry(c,60,.026,14),cr))}for(const y of[.35,.02,-.3])g.add(me(new THREE.CylinderGeometry(.024,.024,.5,12).rotateZ(Math.PI/2),cr,.97,y,-4.2));
    // 벗어 둔 신발
    const sm=pmat('#ff6f91',{g:.45});for(const s of[-1,1]){const so=new THREE.SphereGeometry(.1,28,18),p=so.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i)*1.55;if(y<-.035)y=-.035;if(z>.0&&y>.0){y*=1-.75*Math.exp(-(x*x*220+Math.pow((z-.05)*13,2)))}p.setXYZ(i,x*.72,y*.95,z)}so.computeVertexNormals();const m=me(so,sm,-.62+s*.095,.87,-3.3);m.rotation.y=.2+s*.07;g.add(m)}
  }
}
function world2Step(g,t){
  if(g.gator){const c=t%46,dn=smooth(26,29,c)*smooth(44,41,c);g.gator.position.set(3.2+Math.sin(t*.05)*1.6,.0+Math.sin(t*.9)*.008-dn*.32,-13+Math.cos(t*.05)*1.4);g.gator.rotation.y=-.9+Math.sin(t*.06)*.4}
  if(g.blink)g.blink.material.color.setRGB(Math.sin(t*2.4)>.2?9:.35,.1,.05);
  if(g.base&&g.base.beacon)g.base.beacon.intensity=1+5*Math.pow(Math.max(0,Math.sin(t*3.2)),6);
  if(g.bar)for(const b of g.bar){const [x,z,i,rx]=b.userData;b.position.y=.1+waveY(x,z)+Math.sin(t*.8+i*2)*.035;b.rotation.x=rx+Math.sin(t*.6+i)*.06}
  if(g.rings)for(const b of g.rings){const [x,z]=b.userData;b.position.set(x+Math.sin(t*.13+x)*.7,.06+waveY(x,z),z+Math.cos(t*.11+z)*.6);b.rotation.y=t*.12+x}
  if(g.bal)for(const b of g.bal){const [x,y,i]=b.userData;b.position.set(x+Math.sin(t*.21+i*2)*.8,y+Math.sin(t*.37+i)*.4,b.position.z);b.rotation.z=Math.sin(t*.5+i)*.08}
}
