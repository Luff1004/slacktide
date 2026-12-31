// 장소 풍경: 산, 나무, 갈대, 바위, 빙산, 발판, 물안개, 물방울
'use strict';
const jh=(x,y)=>{let s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const jn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return lerp(lerp(jh(i,j),jh(i+1,j),f),lerp(jh(i,j+1),jh(i+1,j+1),f),g)};
const jf=(x,y,o=5)=>{let a=.5,s=0;for(let i=0;i<o;i++){s+=a*jn(x,y);const t=x*1.6+y*1.2;y=-x*1.2+y*1.6;x=t;a*=.5}return s};
const ridge=(x,y)=>{let a=.55,s=0,w=1;for(let i=0;i<6;i++){let n=1-Math.abs(jn(x,y)*2-1);n*=n*w;w=clamp(n*1.6);s+=a*n;const t=x*1.7+y*1.1;y=-x*1.1+y*1.7;x=t;a*=.5}return s};
const cvs=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};

/* ---- 산 ---- */
function makeLand(P){
  const L=P.land,NA=300,NR=56,pos=[],ix=[],seed=P.id.length*11.7;
  const H=(x,z)=>{const r=Math.hypot(x,z),a=Math.atan2(x,-z);
    let shore=L.r0*(1+.55*(jf(a*3.1+seed,2.2)-.45)+.25*Math.abs(Math.sin(a*1.6+.3)));
    const k=smooth(0,1,(r-shore)/(L.r0*3.4)), near=smooth(0,1,(r-shore)/14);
    const gap=P.id==='marsh'?.7:.42+.75*smooth(.02,.5,Math.abs(a-U.uSun.value.x*1.1));
    const h=ridge(x*.0062+seed,z*.0062)*L.h*k*gap*1.55+jf(x*.03,z*.03)*7*near+near*1.2-2.2*(1-near);
    if(L.smooth)return (jf(x*.012+3,z*.012,3)*1.5-.25)*L.h*smooth(0,1,(r-shore)/(L.r0*1.5))+near*.8-1.6*(1-near);
    return P.id==='sea'? h*smooth(.18,.5,Math.abs(a+.1)) - 3*(1-smooth(.12,.4,Math.abs(a+.1))) : h};
  for(let i=0;i<NR;i++){const r=lerp(L.r0*.55,L.r0*.55+470,Math.pow(i/(NR-1),1.6));for(let j=0;j<=NA;j++){const a=(j/NA-.5)*3.1,x=Math.sin(a)*r,z=-Math.cos(a)*r;pos.push(x,H(x,z),z)}}
  for(let i=0;i<NR-1;i++)for(let j=0;j<NA;j++){const a=i*(NA+1)+j,b=a+NA+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat('varying vec3 vW,vN;void main(){vW=position;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  `varying vec3 vW,vN;uniform vec3 uLow,uRock,uSnow;uniform float uSnl,uHt,uIce,uSand,uSoft;
  void main(){vec3 N=normalize(vN);vec2 p=vW.xz;float n1=fbm(p*.09+vW.y*.05),n2=fbm3(vec2(p.x*.4+p.y*.3,vW.y*.55));
   N=normalize(N+vec3(n1-.5,0.,n2-.5)*1.1);float sl=N.y,h=vW.y/uHt;
   vec3 c=mix(uLow*(.55+n2*.9),uRock*(.6+n1*.8),smoothstep(.74,.5,sl+(n1-.5)*.4)+smoothstep(.3,.75,h)*.8*(1.-uIce));
   float sn=smoothstep(uSnl-.14,uSnl+.12,h+(n1-.5)*.35)*smoothstep(.34,.62,sl);c=mix(c,uSnow,clamp(sn,0.,1.));
   if(uSand>.5)c=mix(vec3(.78,.7,.5),c,smoothstep(1.2,2.6,vW.y+n1*1.5));
   if(uSoft>.5){N=normalize(vN);c=mix(uLow,uRock,n1)*(.72+.45*vn(p*3.))*(.8+.4*fbm3(p*.05));}
   float d=max(dot(N,normalize(uSun+vec3(0.,.12,0.))),0.);vec3 V=normalize(cameraPosition-vW);
   vec3 l=mix(uAmbB,uAmb,N.y*.5+.5)*.95+uSunC*uSunI*d*.42;c*=l;
   c+=uSunC*uSunI*pow(1.-max(dot(N,V),0.),4.)*.045*smoothstep(0.,.5,dot(-V,uSun));
   gl_FragColor=vec4(fogIt(c,vW),1.);}`,{uLow:{value:col(L.low)},uRock:{value:col(L.rock)},uSnow:{value:col(L.snowC)},uSnl:{value:L.snow},uHt:{value:L.h},uIce:{value:P.id==='ice'?1:0},uSand:{value:P.id==='lagoon'?1:0},uSoft:{value:L.smooth?1:0}},{side:THREE.DoubleSide}));
  m.H=H;m.shoreR=L.r0;return m;
}

/* ---- 나무 (아틀라스에 직접 그림) ---- */
const pineTex=()=>cvs(1024,1024,(c,W,H)=>{for(let v=0;v<4;v++){const cx=128+v*256;c.save();c.beginPath();c.rect(v*256+3,0,250,H);c.clip();
  c.fillStyle='#241a14';c.beginPath();c.moveTo(cx-7,H);c.lineTo(cx-1,H*.05);c.lineTo(cx+1,H*.05);c.lineTo(cx+7,H);c.fill();
  const wd=[112,92,120,78][v],step=[26,31,23,35][v];
  // 층층이 처진 가지. 위에서 아래로 덮어 그린다
  for(let y=H*.93;y>H*.03;y-=step*(.55+.45*y/H)){const t=y/H,L0=wd*Math.pow(t,.98)+1;
   for(let b=0;b<7;b++){const s=b%2?1:-1,L=L0*rnd(.5,1.08)*(b>4?.45:1),y0=y+rnd(-7,7),up=rnd(-.12,.12);
    const N=Math.max(5,L/2|0);for(let i=0;i<=N;i++){const u=i/N,x=cx+s*u*L,yy=y0+L*(.34*u-.16*u*u+up*u)*1.05;
     for(let k=0;k<4;k++){const ln=rnd(5,15)*(1.15-u*.75),a=rnd(-.5,.75),lit=clamp(.1+(s>0?.22:.05)+rnd(.3)+u*.18-(k*.06));
      c.strokeStyle=`rgb(${22+lit*92|0},${44+lit*104|0},${38+lit*60|0})`;c.lineWidth=1.7;c.beginPath();c.moveTo(x,yy-2);c.lineTo(x+s*ln*Math.cos(a)*.8,yy-1+ln*(.35+Math.sin(Math.abs(a))*.75));c.stroke()}}}}
  c.restore()}});
const leafTex=()=>cvs(1024,1024,(c,W,H)=>{for(let v=0;v<4;v++){const cx=128+v*256;c.save();c.beginPath();c.rect(v*256+2,0,252,H);c.clip();c.translate(cx,0);c.scale(.4,1);c.translate(-cx,0);
  const tips=[];const br=(x,y,a,l,w)=>{const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l;c.strokeStyle='#1d1510';c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+x2)/2+rnd(-6,6),(y+y2)/2,x2,y2);c.stroke();
   if(w<4)tips.push([x2,y2]);if(l<22)return;const n=w>8?3:2;for(let i=0;i<n;i++)br(x2,y2,a+rnd(-.62,.62),l*rnd(.68,.84),w*.68)};
  br(cx,H,-Math.PI/2,H*.2,22);
  for(const [x,y] of tips)for(let i=0;i<46;i++){const a=rnd(6.28),r=rnd(1)**.6*46,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r*.75;const l=Math.random()*.5+(a>3.14?.25:0);
   c.fillStyle=`rgb(${48+l*80|0},${44+l*58|0},${24+l*24|0})`;c.beginPath();c.ellipse(px,py,rnd(2,5),rnd(1.4,3),a,0,7);c.fill()}
  c.restore()}});
let _tt={};
function makeTrees(P,land){
  const g=new THREE.InstancedBufferGeometry(),b=new THREE.PlaneGeometry(1,1);b.translate(0,.5,0);g.index=b.index;g.attributes.position=b.attributes.position;g.attributes.uv=b.attributes.uv;
  const o=[],s=[],pine=P.trees==='pine',N=pine?1500:P.trees==='maple'?1300:P.trees==='cyp'?620:P.trees==='palm'?700:P.trees==='dead'?380:420,cy=P.trees==='cyp',pa=P.trees==='palm';let tr=0;
  while(o.length/3<N&&tr++<N*12){const a=rnd(-1.45,1.45),r=land.shoreR*rnd(.5,1)+Math.pow(Math.random(),1.7)*(pine?230:150),x=Math.sin(a)*r,z=-Math.cos(a)*r,y=land.H(x,z);
   if(y<(cy?-1.6:pa?.7:.35)||y>(pine?46:P.trees==='maple'?64:20)||r<34)continue;if(jf(x*.03+4,z*.03)<(pine?.36:.42))continue;
   const h=pine?4.5+12*Math.pow(jn(x*.21,z*.21),1.3)*rnd(.6,1.25):P.trees==='maple'?rnd(5,10):cy?rnd(9,17):pa?rnd(6,10):rnd(4,8.5);o.push(x,y-.5,z);s.push(h*(pine?.46:.62)*rnd(.85,1.15),h,Math.random()*4|0,rnd(.75,1.15))}
  if(P.id==='lagoon')for(const [ix,iz,R,h] of ISLES)for(let i=0;i<(R>5?26:3);i++){const a=rnd(6.28),r=Math.sqrt(Math.random())*R*.72,x=Math.cos(a)*r,z=Math.sin(a)*r,y=isleH(x,z,R,h);if(y<.45)continue;const H=rnd(4.5,8.5)*(R>5?1:.6);o.push(ix+x,y-.15,iz+z);s.push(H*.72,H,Math.random()*4|0,rnd(.85,1.15))}
  // 멀리 있는 것부터
  const id=[...Array(o.length/3).keys()].sort((i,j)=>Math.hypot(o[j*3],o[j*3+2])-Math.hypot(o[i*3],o[i*3+2])),O=[],S=[];for(const i of id){O.push(o[i*3],o[i*3+1],o[i*3+2]);S.push(...s.slice(i*4,i*4+4))}
  g.setAttribute('iP',new THREE.InstancedBufferAttribute(new Float32Array(O),3));g.setAttribute('iS',new THREE.InstancedBufferAttribute(new Float32Array(S),4));g.instanceCount=O.length/3;
  const t=_tt[P.trees]||(_tt[P.trees]=pine?pineTex():TREE[P.trees]?TREE[P.trees]():leafTex());
  const m=new THREE.Mesh(g,mat(`attribute vec3 iP;attribute vec4 iS;varying vec2 vT;varying vec3 vW;varying float vL;varying float vY;
   void main(){vec3 d=cameraPosition-iP;vec3 r=normalize(vec3(d.z,0.,-d.x));vec3 w=iP+r*position.x*iS.x+vec3(0.,position.y*iS.y,0.);vW=w;vT=vec2((uv.x*.98+.01+iS.z)*.25,uv.y);vL=iS.w;vY=position.y;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
   `varying vec2 vT;varying vec3 vW;varying float vL,vY;uniform sampler2D tT;void main(){vec4 t=texture2D(tT,vT);if(t.a<.32)discard;vec3 V=normalize(vW-cameraPosition);
   vec3 c=t.rgb/max(t.a,.5)*vL*(uAmb*1.05*(.35+.65*vY)+uSunC*uSunI*.16);c+=uSunC*uSunI*pow(max(dot(V,uSun),0.),14.)*.07*(1.-t.a*.4)*vY;gl_FragColor=vec4(fogIt(c,vW),1.);}`,{tT:{value:t}},{side:THREE.DoubleSide}));
  m.frustumCulled=false;return m;
}

/* ---- 갈대 ---- */
function makeReeds(P){
  const grp=new THREE.Group(),dens=P.id==='marsh'?3400:1500,sp=[];
  const cl=P.id==='marsh'?[[-.42,8.5,1.7],[-.62,7,2.2],[.46,10,2],[.7,7,2.4],[-.34,16,2.2],[.36,19,2.6],[-.25,26,3],[.24,31,3],[0.02,46,5],[-.5,30,6],[.55,32,6]]:[[-.5,8,1.6],[-.75,7,2],[.55,9.5,1.7],[.8,7,2.2],[-.4,17,1.8],[.45,24,2.4]];
  for(let i=0;i<dens;i++){const c=cl[Math.random()*cl.length|0],r=Math.sqrt(-2*Math.log(Math.random()+1e-4))*.42*c[2],a=rnd(6.28);sp.push([Math.sin(c[0])*c[1]+Math.cos(a)*r,-Math.cos(c[0])*c[1]+Math.sin(a)*r*.8])}
  const VS=(cat)=>`attribute vec3 iP;attribute vec4 iS;varying float vY,vL;varying vec3 vW;varying float vX;
   void main(){float y=position.y;vY=y;vX=position.x;vL=iS.w;float H=iS.x;float a=iS.y;
    ${cat?'float yy=mix(.80,.97,y);':'float yy=y;'}
    float sw=sin(uTime*1.3+iP.x*.5+iP.z*.35)*.05+sin(uTime*3.1+iP.x*2.+a*9.)*.018;vec2 ln=vec2(cos(a),sin(a))*iS.z+vec2(sw,sw*.5);
    vec3 w=vec3(iP.x,-.15,iP.z)+vec3(ln.x*yy*yy*H,yy*H*(1.-dot(ln,ln)*yy*.35),ln.y*yy*yy*H);
    vec3 d=cameraPosition-w;vec3 r=normalize(vec3(d.z,0.,-d.x));${cat?'w+=r*position.x*.055*smoothstep(0.,.08,y)*smoothstep(1.,.92,y);':'w+=r*position.x*.034*(1.-y*y*.95)*(1.+length(d)*.02);'}
    vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
  const mk=(list,cat)=>{const g=new THREE.InstancedBufferGeometry(),b=new THREE.PlaneGeometry(1,1,cat?2:1,cat?5:7);b.translate(0,.5,0);g.index=b.index;g.attributes.position=b.attributes.position;
   const o=[],s=[];for(const [x,z] of list){o.push(x,0,z);s.push((P.id==='marsh'?rnd(1.3,2.7):rnd(.7,1.7))*(cat?1.06:1),rnd(6.28),rnd(.05,.42)*(cat?.3:1),rnd(.6,1.25))}
   g.setAttribute('iP',new THREE.InstancedBufferAttribute(new Float32Array(o),3));g.setAttribute('iS',new THREE.InstancedBufferAttribute(new Float32Array(s),4));g.instanceCount=list.length;
   const m=new THREE.Mesh(g,mat('uniform float uTime;'+VS(cat),`varying float vY,vL,vX;varying vec3 vW;uniform vec3 uC;void main(){vec3 V=normalize(vW-cameraPosition);
    ${cat?'vec3 c=vec3(.13,.058,.024)*(.6+.9*sqrt(max(0.,1.-vX*vX*4.)))*(.8+.4*h21(floor(vW.xy*260.)));':'vec3 c=mix(uC*.28,uC,smoothstep(0.,.7,vY))*vL;c*=.82+.36*smoothstep(-.5,.5,vX);'}
    float b=pow(max(dot(V,uSun),0.),5.);c=c*(uAmb*1.15+uSunC*uSunI*(.12+b*${cat?'.15':'.75'}*vY));gl_FragColor=vec4(fogIt(c,vW),1.);}`,{uC:{value:col(P.reeds)}},{side:THREE.DoubleSide}));m.frustumCulled=false;return m};
  grp.add(mk(sp,false),mk(sp.filter((_,i)=>i%(P.id==='marsh'?11:19)===0),true));return grp;
}
/* 연잎 */
function makeLily(){
  const t=cvs(256,256,(c)=>{c.translate(128,128);c.beginPath();c.moveTo(0,0);c.arc(0,0,124,.16,6.12);c.closePath();const g=c.createRadialGradient(0,0,4,0,0,124);g.addColorStop(0,'#a9b45a');g.addColorStop(.3,'#5d7a34');g.addColorStop(.92,'#3e5a26');g.addColorStop(1,'#7c5a2a');c.fillStyle=g;c.fill();c.clip();
   c.strokeStyle='rgba(190,205,120,.5)';for(let i=0;i<17;i++){const a=.16+i*.37;c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*120,Math.sin(a)*120);c.stroke();c.lineWidth=1;for(const s of[-.13,.13]){c.beginPath();c.moveTo(Math.cos(a)*62,Math.sin(a)*62);c.lineTo(Math.cos(a+s)*122,Math.sin(a+s)*122);c.stroke()}}
   for(let i=0;i<260;i++){c.fillStyle=`rgba(${Math.random()<.5?'30,35,10':'200,190,110'},.12)`;c.beginPath();c.arc(rnd(-124,124),rnd(-124,124),rnd(1,7),0,7);c.fill()}});
  const g=new THREE.CircleGeometry(1,24);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const r=Math.hypot(p.getX(i),p.getZ(i));p.setY(i,r>.9?.05:0)}g.computeVertexNormals();
  const m=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({map:t,alphaTest:.5,roughness:.42,side:THREE.DoubleSide}),90),d=new THREE.Object3D();
  const c=[[-.36,7.5,1.1],[.34,8.5,1.2],[-.3,13,1.6],[.33,15,2],[-.55,11,2],[.6,12,2]];
  for(let i=0;i<90;i++){const k=c[i%6];d.position.set(Math.sin(k[0])*k[1]+rnd(-1,1)*k[2],.012+rnd(.012),-Math.cos(k[0])*k[1]+rnd(-1,1)*k[2]);d.rotation.set(0,rnd(6.28),0);const s=rnd(.14,.4);d.scale.set(s,s,s);d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,col('#fff').multiplyScalar(rnd(.7,1.15)))}
  m.frustumCulled=false;return m;
}
/* ---- 바위와 빙산 ---- */
function rockGeo(seed,ice){
  const g=new THREE.IcosahedronGeometry(1,ice?14:18),p=g.attributes.position,v=new V3();
  const cuts=Array.from({length:ice?15:11},(_,i)=>({n:new V3(jh(seed,i)-.5,(jh(seed+3,i)-.38)*(ice?.9:.7),jh(seed+7,i)-.5).normalize(),d:.52+jh(seed+9,i)*.36}));
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();let r=1;for(const c of cuts){const k=v.dot(c.n);if(k>0)r=Math.min(r,c.d/k)}
   r*=1+(ice?.05:.16)*(jf(v.x*3+seed+v.y*2,v.z*3+v.y*2.4)-.5)+(ice?.015:.06)*(jf(v.x*11+v.y*7,v.z*11-v.y*5)-.5);v.multiplyScalar(r);p.setXYZ(i,v.x,v.y,v.z)}
  g.computeVertexNormals();return g;
}
const rockMat=()=>mat('varying vec3 vW,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
 `varying vec3 vW,vN;void main(){vec3 N=normalize(vN);float n=fbm(vW.xz*1.1+vW.y*.8),m=fbm(vec2(vW.x+vW.z,vW.y*2.6)*.55);N=normalize(N+(vec3(n,m,n*m*2.)-.5)*.9);
 vec3 V=normalize(cameraPosition-vW);vec3 c=mix(vec3(.05,.055,.06),vec3(.17,.16,.15),m)*(.6+n);float wet=smoothstep(1.3,.1,vW.y+n*.6);c*=1.-wet*.6;
 c=mix(c,vec3(.07,.09,.035),smoothstep(.55,.9,N.y)*smoothstep(.4,.6,m)*(1.-wet)*.7);
 vec3 l=mix(uAmbB,uAmb,N.y*.5+.5)+uSunC*uSunI*max(dot(N,uSun),0.)*.8;c*=l;vec3 H=normalize(V+uSun);c+=uSunC*uSunI*pow(max(dot(N,H),0.),mix(18.,90.,wet))*(.05+wet*.5);
 c+=uGlow*smoothstep(.34,.0,abs(vW.y-.05+n*.2))*.35*vn(vW.xz*7.+uTime*.6);gl_FragColor=vec4(fogIt(c,vW),1.);}`);
const iceMat=()=>mat('varying vec3 vW,vN,vO;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vO=position;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
 `varying vec3 vW,vN,vO;void main(){vec3 N0=normalize(vN);float n=fbm(vW.xz*1.3+vW.y),st=fbm(vec2((vW.x+vW.z)*.35,vW.y*3.));vec3 N=normalize(N0+(vec3(n,st,fbm(vW.zy*2.))-.5)*.55);
 vec3 V=normalize(cameraPosition-vW);float up=smoothstep(.45,.8,N0.y+(n-.5)*.5);
 vec3 ic=mix(vec3(.03,.25,.36),vec3(.36,.66,.76),st*.8+.15*n);float cr=smoothstep(.035,.0,abs(fbm(vW.xy*.9+vW.z*.7)-.5));ic=mix(ic,vec3(.75,.95,1.),cr*.5);
 vec3 c=mix(ic,vec3(.86,.93,.98),up);
 vec3 l=mix(uAmbB*1.5,uAmb*1.5,N.y*.5+.5)+uSunC*uSunI*max(dot(N,uSun),0.)*.7;
 // 오로라 빛이 얼음에 물든다
 l+=vec3(.03,.3,.17)*(.6+.4*sin(uTime*.25+vW.x*.06))*max(N.y*.6+.4,0.);
 c*=l;c+=ic*vec3(.05,.3,.36)*(1.-up)*(.35+.65*pow(1.-max(dot(N,V),0.),2.))*1.1;
 vec3 r=reflect(-V,N);c+=skyTex(vec3(r.x,abs(r.y),r.z))*(1.-up)*(.05+.5*pow(1.-max(dot(N,V),0.),4.));
 float sp=step(.985,h21(floor(vW.xz*90.)))*up*pow(max(0.,sin(uTime*1.5+h21(floor(vW.zx*90.))*40.)),8.);c+=sp*exp(-length(cameraPosition-vW)*.12)*1.2;
 c*=mix(.55,1.,smoothstep(-.2,.35,vW.y));gl_FragColor=vec4(fogIt(c,vW),1.);}`);

/* ---- 나무 재질 ---- */
let _wood;
const woodTex=()=>_wood||(_wood=(()=>{const t=cvs(512,1024,(c,W,H)=>{c.fillStyle='#8a7259';c.fillRect(0,0,W,H);
  for(let i=0;i<900;i++){const x=rnd(W),l=rnd();c.strokeStyle=`rgba(${l<.5?'48,34,24':'190,168,138'},${rnd(.05,.26)})`;c.lineWidth=rnd(.6,2.6);c.beginPath();let xx=x;c.moveTo(xx,0);for(let y=0;y<=H;y+=64){xx+=rnd(-3,3);c.lineTo(xx,y)}c.stroke()}
  for(let i=0;i<7;i++){const x=rnd(W),y=rnd(H);for(let k=9;k>0;k--){c.strokeStyle=`rgba(40,26,16,${.12+.05*(9-k)})`;c.lineWidth=2;c.beginPath();c.ellipse(x,y,k*2.4,k*5.4,0,0,7);c.stroke()}}
  for(let i=0;i<120;i++){c.strokeStyle='rgba(20,13,9,.5)';c.lineWidth=rnd(.6,1.8);const x=rnd(W),y=rnd(H);c.beginPath();c.moveTo(x,y);c.lineTo(x+rnd(-3,3),y+rnd(30,190));c.stroke()}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})());
const wood=(tint='#fff',r=.72)=>new THREE.MeshStandardMaterial({map:woodTex(),bumpMap:woodTex(),bumpScale:1.6,roughness:r,color:tint});
function box(w,h,d,m,x,y,z,uvs=1){const g=new THREE.BoxGeometry(w,h,d),u=g.attributes.uv,ox=rnd(),oy=rnd();for(let i=0;i<u.count;i++)u.setXY(i,ox+u.getX(i)*Math.max(w,.12)*uvs*.7,oy+u.getY(i)*Math.max(d,h)*.35);const e=new THREE.Mesh(g,m);e.position.set(x,y,z);return e}
function lantern(){
  const g=new THREE.Group(),im=new THREE.MeshStandardMaterial({color:'#23211f',metalness:.85,roughness:.45});
  const glass=new THREE.Mesh(new THREE.CylinderGeometry(.075,.085,.17,20,1,true),new THREE.MeshStandardMaterial({color:'#ffd9a0',transparent:true,opacity:.25,roughness:.08,side:THREE.DoubleSide}));glass.position.y=.16;
  const fl=new THREE.Mesh(new THREE.SphereGeometry(.024,14,12),new THREE.MeshBasicMaterial({color:new THREE.Color(9,4.4,1.3)}));fl.scale.y=1.8;fl.position.y=.145;g.flame=fl;
  const L=(pts,y)=>{const m=new THREE.Mesh(new THREE.LatheGeometry(pts.map(p=>new V2(...p)),24),im);m.position.y=y;return m};
  g.add(glass,fl,L([[0,0],[.1,0],[.105,.02],[.09,.05],[.075,.07],[0,.07]],0),L([[.09,0],[.1,.01],[.07,.05],[.04,.07],[.045,.1],[0,.105]],.24));
  for(let i=0;i<4;i++){const a=i*Math.PI/2+.78,b=new THREE.Mesh(new THREE.CylinderGeometry(.005,.005,.19,6),im);b.position.set(Math.cos(a)*.092,.155,Math.sin(a)*.092);g.add(b)}
  const h=new THREE.Mesh(new THREE.TorusGeometry(.085,.005,6,24,Math.PI),im);h.position.y=.31;g.add(h);
  const pl=new THREE.PointLight('#ff9b45',2.6,7,1.8);pl.position.y=.2;pl.layers.enableAll();g.add(pl);g.light=pl;return g;
}
function rope(pts,r=.016){const c=new THREE.CatmullRomCurve3(pts.map(p=>new V3(...p)));const t=cvs(64,32,(k)=>{k.fillStyle='#a58d64';k.fillRect(0,0,64,32);k.strokeStyle='#4d3d25';k.lineWidth=5;for(let i=-2;i<5;i++){k.beginPath();k.moveTo(i*22,32);k.lineTo(i*22+26,0);k.stroke()}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(c.getLength()/.09,1);return new THREE.Mesh(new THREE.TubeGeometry(c,Math.ceil(c.getLength()*26),r,8),new THREE.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:2,roughness:.95}))}
function makeBase(P){
  const g=new THREE.Group();
  if(P.base==='dock'){
    const y=1.05,m=wood('#d2c3b2'),pm=wood('#8d7c6c',.85);
    for(let i=0;i<27;i++){const z=1.2-i*.2;const b=box(1.9+rnd(-.05,.05),.05,.185,m,rnd(-.02,.02),y+rnd(-.006,.006),z);b.geometry.attributes.uv.array.forEach((_,k,a)=>{if(k%2===0){const t=a[k];a[k]=a[k+1]*.6;a[k+1]=t*1.4}});b.rotation.y=rnd(-.008,.008);g.add(b);
      for(const s of[-.82,.82]){const n=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,.01,8),G.nail||(G.nail=new THREE.MeshStandardMaterial({color:'#4a3a30',metalness:.7,roughness:.5})));n.position.set(s,y+.028,z);g.add(n)}}
    for(const s of[-1,1]){g.add(box(.09,.16,5.6,pm,s*.84,y-.1,-1.4));for(const z of[-3.85,-1.6]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.095,.11,3.2,18),pm);p.position.set(s*.98,z<-3?.12:-.35,z);g.add(p);const c=new THREE.Mesh(new THREE.CylinderGeometry(.1,.098,.02,18),wood('#c9b79f'));c.position.set(s*.98,p.position.y+1.6,z);g.add(c)}}
    const L=lantern();L.position.set(-.98,1.74,-3.85);g.add(L);g.lantern=L;
    g.add(rope([[.98,1.45,-3.74],[1.09,1.44,-3.86],[.97,1.42,-3.97],[.86,1.41,-3.85],[.98,1.39,-3.73],[1.1,1.38,-3.86],[.98,1.36,-3.98],[.86,1.3,-3.8],[.72,1.1,-3.7],[.55,1.095,-3.55],[.3,1.095,-3.62],[.32,1.095,-3.85],[.6,1.095,-3.9],[.7,1.1,-3.62],[.45,1.12,-3.45]],.018));
  }else if(P.base==='boat'){
    const N=28,wd=wood(P.id==='sea'?'#7d8b96':'#c79b72',.55),dk=wood(P.id==='sea'?'#a8a49a':'#b58d66',.7),hz=-4.35;
    const hw=t=>1.12*Math.pow(Math.max(0,1-Math.pow(t,2.5)),.72),hy=t=>.86+.42*t*t*t, zz=t=>lerp(1.4,hz,t);
    const pos=[],uv=[],ix=[];
    for(const s of[-1,1]){const o=pos.length/3;for(let i=0;i<=N;i++){const t=i/N;for(let k=0;k<=6;k++){const v=k/6;pos.push(s*(hw(t)*(1-v*v*.42)+.02),hy(t)-v*1.15,zz(t)+v*v*.3*t);uv.push(v*.9,t*3)}}for(let i=0;i<N;i++)for(let k=0;k<6;k++){const a=o+i*7+k;s>0?ix.push(a,a+7,a+1,a+1,a+7,a+8):ix.push(a,a+1,a+7,a+1,a+8,a+7)}}
    const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));h.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));h.setIndex(ix);h.computeVertexNormals();const hm=wood(P.id==='sea'?'#38506a':'#6d3f2c',.45);hm.side=THREE.DoubleSide;g.add(new THREE.Mesh(h,hm));
    for(const s of[-1,1]){const c=new THREE.CatmullRomCurve3(Array.from({length:N+1},(_,i)=>new V3(s*(hw(i/N)+.01),hy(i/N)+.012,zz(i/N))));const tg=new THREE.TubeGeometry(c,60,.043,10);tg.attributes.uv.array.forEach((v,i,a)=>{if(i%2===0){a[i]=a[i+1]*.35;a[i+1]=v*2.6}});g.add(new THREE.Mesh(tg,wd));
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length:N},(_,i)=>new V3(s*(hw(i/N)*.985+.03),hy(i/N)-.2,zz(i/N)))),50,.017,8),wd))}
    // 앞 갑판
    const dp=[],du=[],di=[],t0=.5;for(let i=0;i<=22;i++){const t=lerp(t0,1,i/22);for(let j=0;j<=12;j++){const x=(j/12*2-1)*hw(t)*.985;dp.push(x,hy(t)-.05+.02*(1-(j/6-1)**2),zz(t));du.push(x*.62+.5,zz(t)*.36)}}
    for(let i=0;i<22;i++)for(let j=0;j<12;j++){const a=i*13+j;di.push(a,a+1,a+13,a+1,a+14,a+13)}const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.Float32BufferAttribute(dp,3));dg.setAttribute('uv',new THREE.Float32BufferAttribute(du,2));dg.setIndex(di);dg.computeVertexNormals();g.add(new THREE.Mesh(dg,dk));
    for(let x=-.9;x<=.9;x+=.15){let zf=-4.3;for(let t=1;t>t0;t-=.01)if(hw(t)>Math.abs(x)+.02){zf=zz(t);break}const a=zz(t0);if(a-zf>.05){const l=box(.007,.004,a-zf,new THREE.MeshStandardMaterial({color:'#1a120c',roughness:1}),x,0,0);l.geometry.translate(0,0,0);const n=12,pp=l.geometry.attributes.position;l.position.set(x,hy(.72)-.028,(a+zf)/2);l.rotation.x=(hy(.95)-hy(.55))/2.3*.72;g.add(l)}}
    const bz=box(2.1,.07,.13,wd,0,hy(t0)+.0,zz(t0));bz.scale.x=hw(t0)*2/2.1;g.add(bz);
    const br=new THREE.MeshStandardMaterial({color:'#c9a45c',metalness:1,roughness:.28});const cl=new THREE.Mesh(new THREE.CapsuleGeometry(.024,.24,6,12),br);cl.rotation.z=Math.PI/2;cl.position.set(0,hy(.84)+.05,zz(.84));g.add(cl);for(const s of[-.06,.06]){const q=new THREE.Mesh(new THREE.CylinderGeometry(.016,.022,.09,10),br);q.position.set(s,hy(.84)+.01,zz(.84));g.add(q)}
    g.add(rope([[-.1,hy(.84)+.05,zz(.84)+.03],[.02,hy(.84)+.09,zz(.84)-.03],[.12,hy(.84)+.05,zz(.84)+.04],[-.03,hy(.84)+.01,zz(.84)+.09],[-.2,hy(.76)-.02,zz(.76)],[-.38,hy(.7)-.02,zz(.7)],[-.3,hy(.63)-.02,zz(.63)],[-.1,hy(.66)-.02,zz(.66)],[-.22,hy(.72)-.0,zz(.72)]],.015));
    const L=lantern();L.position.set(.34,hy(.75)-.03,zz(.77));L.scale.setScalar(.92);g.add(L);g.lantern=L;
  }else if(P.base==='ledge'||P.base==='roof'){base3(P,g)}else if(P.base!=='ice'){base2(P,g)}else{
    const N=90,M=64,geo=new THREE.PlaneGeometry(26,11,N,M);geo.rotateX(-Math.PI/2);const p=geo.attributes.position;
    for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i)-1.2;const e=-4.1+1.5*(jf(x*.55+3,1.7)-.5)-Math.abs(x)*.12+.5*(jf(x*2.3,8)-.5),d=z-e;
      const k=smooth(-.12,.13,d);let y=lerp(-1.6,.72+.34*jf(x*.8,z*.8)+.1*jf(x*4,z*4),k);if(d<0&&d>-1.1){z=e-.05-(jf(x*3,2)*.12)}p.setXYZ(i,x,y+Math.abs(x)*.05,z)}
    geo.computeVertexNormals();g.add(new THREE.Mesh(geo,iceMat()));
    const L=lantern();L.position.set(-.78,1.04,-3.15);g.add(L);g.lantern=L;
  }
  g.userData.kind=P.base;return g;
}
function makeLight(){ // 등대
  const g=new THREE.Group(),w=new THREE.MeshStandardMaterial({color:'#cfd6de',roughness:.7}),r=new THREE.MeshStandardMaterial({color:'#7c1f22',roughness:.6}),k=new THREE.MeshStandardMaterial({color:'#15181d',roughness:.5,metalness:.5});
  const seg=(y0,y1,m)=>{const R=y=>lerp(1.7,1.05,y/13);const c=new THREE.Mesh(new THREE.CylinderGeometry(R(y1),R(y0),y1-y0,28),m);c.position.y=(y0+y1)/2;g.add(c)};
  for(let i=0;i<5;i++)seg(i*2.6,(i+1)*2.6,i%2?r:w);
  const add=(geo,m,y)=>{const e=new THREE.Mesh(geo,m);e.position.y=y;g.add(e);return e};add(new THREE.CylinderGeometry(1.6,1.4,.3,28),k,13.1);add(new THREE.CylinderGeometry(.85,.85,1.7,16),new THREE.MeshBasicMaterial({color:new THREE.Color(7,6,4)}),14.1);add(new THREE.ConeGeometry(1.3,1.2,24),k,15.5);
  for(let i=0;i<14;i++){const a=i/14*6.283,p=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.9,5),k);p.position.set(Math.cos(a)*1.52,13.7,Math.sin(a)*1.52);g.add(p)}const t=add(new THREE.TorusGeometry(1.52,.03,5,40),k,14.15);t.rotation.x=Math.PI/2;
  const bg=new THREE.CylinderGeometry(.5,9,120,24,1,true);bg.translate(0,-60,0);bg.rotateZ(Math.PI/2);
  const bm=mat('varying vec3 vP;varying vec3 vN2;varying vec3 vV;void main(){vP=position;vec4 w=modelMatrix*vec4(position,1.);vN2=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}','varying vec3 vP,vN2,vV;void main(){float a=pow(abs(dot(normalize(vN2),vV)),2.2)*exp(-abs(vP.x)*.035)*.22;gl_FragColor=vec4(vec3(1.,.88,.62)*a,a);}',{},{transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  g.beam=new THREE.Group();g.beam.position.y=14.1;g.beam.add(new THREE.Mesh(bg,bm));g.add(g.beam);return g;
}
/* ---- 떠다니는 것 ---- */
function makeAir(P){
  const N=P.part==='snow'?420:P.part==='fly'?90:P.part==='ash'?260:120,g=new THREE.BufferGeometry(),p=new Float32Array(N*3),s=new Float32Array(N*2);
  for(let i=0;i<N;i++){p[i*3]=rnd(-9,9);p[i*3+1]=rnd(0,7);p[i*3+2]=rnd(-22,-1);s[i*2]=rnd();s[i*2+1]=rnd()}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('s',new THREE.BufferAttribute(s,2));
  const V={snow:'p.y=mod(p.y-t*(.35+s.x*.4),7.);p.x+=sin(t*.5+s.y*30.)*.5+mod(t*.18,18.);p.x=mod(p.x+9.,18.)-9.;float sz=.02+.03*s.x;vA=.75;',
   fly:'p.x+=sin(t*.35+s.y*40.)*.9;p.y=.25+p.y*.32+sin(t*.6+s.x*50.)*.35;p.z+=cos(t*.3+s.x*40.)*.8;float sz=.04;vA=pow(max(0.,sin(t*(.9+s.x)+s.y*60.)),3.)*2.4;',
   ash:'p.y=mod(p.y+t*(.12+s.x*.2),7.);p.x+=sin(t*.4+s.y*30.)*.6;float sz=.012+.022*s.x*s.x;vA=.8*(.5+.5*sin(t*(1.+s.y*3.)+s.x*60.));',
   mote:'p.y=.1+p.y*.45+sin(t*.3+s.x*50.)*.2;p.x+=sin(t*.12+s.y*40.)*.9;float sz=.012+.012*s.x;vA=.5*(.5+.5*sin(t+s.y*60.));'}[P.part];
  const c={snow:'vec3(.8,.92,1.)*(uAmb*2.2+vec3(.05,.2,.12))',fly:'vec3(1.,.72,.22)*1.5',ash:'uGlow*1.1',mote:P.glow?'uGlow*1.3':'uSunC*uSunI*.35'}[P.part];
  const m=new THREE.Points(g,mat(`uniform float uTime;attribute vec2 s;varying float vA;void main(){float t=uTime;vec3 p=position;${V}vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(sz*${'uPx'}/-q.z,40.);}`.replace('uniform','uniform float uPx;uniform'),`varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.1,r)*vA;gl_FragColor=vec4(${c}*a,a);}`,{uPx:U.uPx},{transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
  m.frustumCulled=false;m.layers.set(1);m.renderOrder=20;return m;
}
U.uPx={value:900};
function makeMist(P){
  const g=new THREE.Group();const geo=new THREE.PlaneGeometry(1,1);
  for(let i=0;i<9;i++){const z=-16-i*9.5,m=new THREE.Mesh(geo,mat('varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
   `varying vec2 vUv;varying vec3 vW;uniform float uS;void main(){vec2 p=vec2(vW.x*.05+uTime*(.02+uS*.004)+uS*9.,vW.y*.22-uTime*.01);float n=fbm(p*1.3+fbm3(p*2.+uS)*1.1);float a=smoothstep(.36,.85,n)*smoothstep(0.,.12,vUv.y)*smoothstep(1.,.25,vUv.y)*smoothstep(0.,.2,vUv.x)*smoothstep(1.,.8,vUv.x)*uMist*.62;
    vec3 c=fogC(normalize(vW-cameraPosition));gl_FragColor=vec4(c,a);}`,{uS:{value:i*1.7}},{transparent:true,depthWrite:false}));
   m.scale.set(50+i*16,3.4+i*.75,1);m.position.set(rnd(-4,4),m.scale.y*.5-.1,z);m.renderOrder=6+ (9-i)*.1;m.layers.set(1);g.add(m)}
  return g;
}
/* 새 */
function makeBirds(P){
  const g=new THREE.InstancedBufferGeometry(),v=[-1,0,0,-.45,.0,-.16,-.45,0,.17, -.45,0,-.16,0,0,-.2,0,0,.2, -.45,0,-.16,0,0,.2,-.45,0,.17, 1,0,0,.45,0,.17,.45,0,-.16, .45,0,-.16,0,0,.2,0,0,-.2, .45,0,-.16,.45,0,.17,0,0,.2, 0,0,-.38,-.06,0,0,.06,0,0, 0,0,.42,.1,0,.1,-.1,0,.1];
  g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));const n=9,s=[];for(let i=0;i<n;i++)s.push(rnd(),rnd(),rnd(),rnd());g.setAttribute('s',new THREE.InstancedBufferAttribute(new Float32Array(s),4));g.instanceCount=n;
  const m=new THREE.Mesh(g,mat(`uniform float uTime;uniform vec4 uB;attribute vec4 s;varying vec3 vW;void main(){float t=uTime*(.22+s.x*.1)+s.y*6.28;float R=mix(26.+s.z*22.,2.+s.z*2.5,uB.w);vec3 c=mix(vec3(-6.,17.+s.w*9.,-85.),uB.xyz+vec3(0.,2.6+s.w*2.2,0.),uB.w);t*=mix(1.,3.4,uB.w);
   vec3 o=c+vec3(cos(t)*R,sin(t*2.+s.w*6.)*.8,sin(t)*R*.7);vec3 f=normalize(vec3(-sin(t),0.,cos(t)*.7)),r=vec3(-f.z,0.,f.x);float fl=sin(uTime*(7.+s.x*3.)+s.y*20.)*smoothstep(-.3,.4,sin(uTime*.6+s.w*20.));vec3 p=position;float ax=abs(p.x);p.y+=ax*fl*.55-ax*ax*.25;
   vec3 w=o+(r*p.x+f*p.z+vec3(0.,p.y,0.))*mix(.75,.3,uB.w);vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,'varying vec3 vW;void main(){gl_FragColor=vec4(fogIt(uAmb*.22,vW),1.);}',{uB:G.birdU||(G.birdU={value:new V4(0,0,0,0)})},{side:THREE.DoubleSide}));m.frustumCulled=false;return m;
}
/* ---- 물방울 ---- */
const drops=(()=>{const N=1500,g=new THREE.BufferGeometry(),p=new Float32Array(N*3).fill(-99),v=new Float32Array(N*3),l=new Float32Array(N),s=new Float32Array(N);g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('s',new THREE.BufferAttribute(s,1));g.setAttribute('v',new THREE.BufferAttribute(v,3));
  const m=new THREE.Points(g,mat('uniform float uPx;attribute float s;attribute vec3 v;varying float vS,vL;varying vec2 vD;void main(){vec4 q=viewMatrix*vec4(position,1.);vS=s;vec2 sv=(mat3(viewMatrix)*v).xy;float sp=length(sv);vD=sp>.01?sv/sp:vec2(0.,1.);vL=1.+min(sp*.34,2.2);gl_Position=projectionMatrix*q;gl_PointSize=clamp(s*vL*uPx/-q.z,1.,64.);}',
   'varying float vS,vL;varying vec2 vD;void main(){vec2 q=gl_PointCoord*2.-1.;vec2 d=vec2(vD.x,-vD.y);float al=dot(q,d);q=vec2(dot(q,vec2(-d.y,d.x))*vL*(1.+.35*al),al);float r=length(q);if(r>1.)discard;float rim=smoothstep(.35,1.,r);float hl=smoothstep(.45,.0,length(q-vec2(-.3,-.35)));vec3 c=mix(uHor,uMid,.4)*(.3+rim*.75)+uSunC*uSunI*hl*.8+uGlow*(.5+rim)*1.2;float a=(.3+rim*.55+hl)*smoothstep(1.,.82,r);gl_FragColor=vec4(c,clamp(a,0.,1.));}',{uPx:U.uPx},{transparent:true,depthWrite:false}));
  m.frustumCulled=false;m.renderOrder=15;G.scene.add(m);let i=0;
  return {emit(x,y,z,n,pw,sz=.03,dx=0,dz=0){for(let k=0;k<n;k++){const a=rnd(6.283),r=Math.random(),h=pw*(.45+Math.random()*.75);p[i*3]=x+Math.cos(a)*r*.12*pw*.4;p[i*3+1]=y;p[i*3+2]=z+Math.sin(a)*r*.12*pw*.4;v[i*3]=Math.cos(a)*r*pw*.42+dx;v[i*3+1]=h;v[i*3+2]=Math.sin(a)*r*pw*.42+dz;s[i]=sz*(.35+Math.random()**2*1.3);l[i]=1;i=(i+1)%N}},
   step(dt){let live=0;for(let k=0;k<N;k++){if(!l[k])continue;live++;v[k*3+1]-=9.8*dt;p[k*3]+=v[k*3]*dt;p[k*3+1]+=v[k*3+1]*dt;p[k*3+2]+=v[k*3+2]*dt;if(p[k*3+1]<-.02&&v[k*3+1]<0){l[k]=0;p[k*3+1]=-99;drops.onLand&&drops.onLand(p[k*3],p[k*3+2],s[k]);if(Math.random()<.03)ripple(p[k*3],p[k*3+2],.18)}}m.visible=live>0;g.attributes.position.needsUpdate=true;g.attributes.s.needsUpdate=true;g.attributes.v.needsUpdate=true}};
})();
/* 물기둥: 떨어지는 순간의 왕관 */
const crowns=(()=>{const g=new THREE.CylinderGeometry(1,.62,1,48,10,true);g.translate(0,.5,0);const L=[];for(let i=0;i<4;i++){const m=new THREE.Mesh(g,mat('uniform float uA;varying vec2 vUv;varying vec3 vN2,vV;float h(float n){return fract(sin(n*91.7)*4375.5);}void main(){vUv=uv;vec3 p=position;float a=uv.x*48.;float i=floor(a),f=fract(a);float hh=mix(h(i),h(mod(i+1.,48.)),f*f*(3.-2.*f));p.y*=.7+hh*.45;float o=1.+uA*1.1*uv.y+.25*uv.y*uv.y;p.xz*=o;vec4 w=modelMatrix*vec4(p,1.);vN2=normalize(vec3(position.x,.3,position.z));vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
   'uniform float uA;varying vec2 vUv;varying vec3 vN2,vV;void main(){float n=fbm3(vec2(vUv.x*34.,vUv.y*2.6-uA*2.));float a=smoothstep(.2+uA*.55+vUv.y*.35,.75,n+.15)*(1.-uA);a*=smoothstep(1.,.45,vUv.y);float f=pow(1.-abs(dot(normalize(vN2),vV)),1.5);vec3 c=mix(uHor,uMid,.45)*(.45+.6*f)+uSunC*uSunI*.12*n+uGlow*.9;gl_FragColor=vec4(c,a*(.45+.5*f));}',{uA:{value:1}},{transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.visible=false;m.renderOrder=14;G.scene.add(m);L.push(m)}let i=0;
  return {go(x,z,s){const m=L[i];i=(i+1)%4;m.position.set(x,-.02,z);m.userData={s,a:0};m.visible=true},step(dt){for(const m of L)if(m.visible){const u=m.userData;u.a+=dt/(.45+u.s*.35);if(u.a>=1){m.visible=false;continue}const h=Math.sin(Math.min(u.a*1.15,1)*Math.PI)*u.s;m.scale.set(u.s*.4,Math.max(h*1.15,.01),u.s*.4);m.material.uniforms.uA.value=u.a}}}})();
let splash=function(x,z,s){ // s: .2 작음 ~ 2 큼
  drops.emit(x,.02,z,Math.min(150,18+s*60),1.6+s*2.1,.022+s*.016);crowns.go(x,z,s*.75);ripple(x,z,Math.min(1.6,.5+s*.6));if(s>.7)setTimeout(()=>ripple(x,z,.9),180)}

/* ---- 장소 조립 ---- */
let placeGrp=null;
function loadPlace(i){
  const P=G.place=PLACES[i];G.placeI=i;bakeSky(P);makeEnv();
  if(placeGrp){G.scene.remove(placeGrp);placeGrp.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.isShaderMaterial)o.material.dispose()})}
  const g=placeGrp=new THREE.Group();g.add(makeDome(P));const land=makeLand(P);g.add(land);
  if(P.trees)g.add(makeTrees(P,land));if(P.reeds)g.add(makeReeds(P));if(P.id==='marsh')g.add(makeLily());
  if(P.id==='sea'){const m=rockMat();[[-13,-34,3.4,5.5],[-17,-41,4.5,8.5],[-10.6,-31,1.6,1.7],[15,-46,3.6,5],[18.5,-52,5,10],[12,-43,1.5,1.4],[-34,-118,17,7]].forEach((r,k)=>{const e=new THREE.Mesh(rockGeo(k*3.1+1),m);e.position.set(r[0],r[3]*.12,r[1]);e.scale.set(r[2],r[3],r[2]);e.rotation.y=k*2;g.add(e)});
    const L=makeLight();L.position.set(-34,5.6,-118);g.add(L);g.beam=L.beam}
  if(P.id==='ice'){const m=iceMat();[[-14,-42,6,7],[-22,-58,9,13],[13,-36,4,3.4],[22,-66,11,10],[4,-120,20,17],[-7,-27,1.7,.8],[8.5,-24,1.3,.6],[-3.6,-52,2,1],[-9,-17,.9,.4],[7,-15,.7,.3]].forEach((r,k)=>{const e=new THREE.Mesh(rockGeo(k*5.3+2,1),m);e.position.set(r[0],r[3]*.1,r[1]);e.scale.set(r[2],r[3],r[2]*.8);e.rotation.y=k*1.7;e.userData.bob=k;g.add(e);(g.bergs=g.bergs||[]).push(e)})}
  if(P.id==='lake'){const m=rockMat();[[-5.2,-10,.8,.5],[-6.2,-11.5,1.2,.8],[6.4,-13,1,.55],[-9,-21,1.7,.9]].forEach((r,k)=>{const e=new THREE.Mesh(rockGeo(k*2.7+4),m);e.position.set(r[0],.02,r[1]);e.scale.set(r[2],r[3],r[2]);g.add(e)})}
  if(P.id==='swamp')makeSwamp(g);if(P.id==='lagoon')makeLagoon(g);if(P.id==='rad')makeRad(g);if(P.id==='dream')makeDream(g);if(P.id==='gorge')makeGorge(g);if(P.id==='city')makeCity(g);
  g.base=makeBase(P);g.add(g.base);g.add(makeMist(P));g.add(makeAir(P));g.add(makeBirds(P));
  G.scene.add(g);G.pg=g;U.uPx.value=innerHeight*Math.min(devicePixelRatio||1,2)*G.q*.9;
}
function worldStep(dt,t){
  drops.step(dt);crowns.step(dt);const g=placeGrp;if(!g)return;
  if(g.base.lantern){const f=.86+.1*Math.sin(t*9.1)+.08*Math.sin(t*23.7)*Math.sin(t*5);g.base.lantern.light.intensity=2.6*f;g.base.lantern.flame.scale.set(1,1.6+f*.35,1)}
  if(g.base.userData.kind==='boat'){const a=G.place.id==='sea'?1:.22;g.base.position.y=waveY(0,-2)*.7;g.base.rotation.set(Math.sin(t*.8)*.012*a,0,Math.sin(t*.62)*.016*a);G.sway=[Math.sin(t*.8)*.006*a,Math.sin(t*.62)*.009*a,g.base.position.y*.6]}else G.sway=[0,0,0];
  if(g.beam)g.beam.rotation.y=t*.42;
  world2Step(g,t);if(g.fall||g.rain)world3Step(g,t,dt);
  if(g.bergs)for(const b of g.bergs)b.rotation.z=Math.sin(t*.3+b.userData.bob)*.012;
}
