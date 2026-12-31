// 낚싯대, 릴, 줄, 찌
'use strict';
const std=o=>new THREE.MeshStandardMaterial(o);
const cyl=(r1,r2,h,m,n=28,ax)=>{const e=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,n),m);if(ax==='x')e.rotation.z=Math.PI/2;if(ax==='z')e.rotation.x=Math.PI/2;return e};
const lathe=(pts,m,n=36)=>new THREE.Mesh(new THREE.LatheGeometry(pts.map(p=>new V2(p[0],p[1])),n),m);
const REEL_C=[['#c08a3e','#5e3a16',.34],['#17181b','#8d9097',.3],['#cfd4da','#2a2d33',.2],['#a3121c','#d8b26a',.22],['#f3efe6','#c9a45c',.12],['#123a7a','#7fd8ff',.14]];
const LINE_C=['#dfe8e4','#c9f0dc','#ffd76a','#ff7a5c','#d6e4ff','#ffd98a'];
const strand=(c)=>{const t=cvs(128,128,(k)=>{k.fillStyle=c;k.fillRect(0,0,128,128);for(let i=0;i<32;i++){k.fillStyle='rgba(0,0,0,.42)';k.fillRect(0,i*4,128,1.3);k.fillStyle='rgba(255,255,255,.3)';k.fillRect(0,i*4+2,128,.8)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,1.5);return t};
function makeReel(lv,lineLv=0){ // 양축 릴. 축은 x, 손잡이는 오른쪽
  const [a,b,ro]=REEL_C[lv],g=new THREE.Group(),A=std({color:a,metalness:1,roughness:ro}),B=std({color:b,metalness:1,roughness:.3}),K=std({color:'#111214',metalness:.2,roughness:.5}),S=std({color:'#d9dde2',metalness:1,roughness:.18});
  const side=(s)=>{const p=lathe([[0,0],[.047,0],[.052,.003],[.053,.009],[.050,.013],[.044,.0145],[.042,.0125],[.028,.0135],[.026,.016],[.0,.017]],A,64);p.rotation.z=-s*Math.PI/2;p.position.x=s*.034;g.add(p);
    const r=new THREE.Mesh(new THREE.TorusGeometry(.0475,.0016,8,64),B);r.rotation.y=Math.PI/2;r.position.x=s*.0485;g.add(r);
    for(let i=0;i<6;i++){const q=i/6*6.283+.3,c=cyl(.0028,.0028,.003,S,10,'x');c.position.set(s*.0478,Math.cos(q)*.036,Math.sin(q)*.036);g.add(c)}
    if(lv>1)for(let i=0;i<10;i++){const q=i/10*6.283,c=cyl(.0052,.0052,.0026,K,14,'x');c.position.set(s*.0484,Math.cos(q)*.020,Math.sin(q)*.020);g.add(c)}};
  side(1);side(-1);
  for(const q of[.35,1.25,2.6,3.6,4.9]){const c=cyl(.0042,.0042,.07,B,12,'x');c.position.set(0,Math.cos(q)*.046,Math.sin(q)*.046);g.add(c)}
  const sp=g.spool=new THREE.Group();const t=strand(LINE_C[lineLv]);const ln=lathe([[.0,-.03],[.033,-.03],[.0365,-.024],[.0375,0],[.0365,.024],[.033,.03],[0,.03]],std({map:t,bumpMap:t,bumpScale:1.5,roughness:.5}),40);ln.rotation.z=Math.PI/2;sp.add(ln);
  for(const s of[-1,1]){const f=cyl(.043,.043,.0022,S,48,'x');f.position.x=s*.0315;sp.add(f)}g.add(sp);
  const h=g.handle=new THREE.Group();h.position.x=.053;const hub=cyl(.011,.013,.013,B,24,'x');hub.position.x=.004;h.add(hub);
  for(let i=0;i<5;i++){const q=i/5*6.283,arm=new THREE.Mesh(new THREE.CapsuleGeometry(.0026,.018,4,8),B);arm.position.set(.004,Math.cos(q)*.017,Math.sin(q)*.017);arm.rotation.x=q;h.add(arm)}
  const bar=new THREE.Mesh(new THREE.ExtrudeGeometry((()=>{const s=new THREE.Shape();s.moveTo(-.055,-.005);s.quadraticCurveTo(0,-.013,.055,-.005);s.absarc(.055,0,.0055,-Math.PI/2,Math.PI/2);s.quadraticCurveTo(0,.013,-.055,.005);s.absarc(-.055,0,.0055,Math.PI/2,Math.PI*1.5);return s})(),{depth:.003,bevelSize:.001,bevelThickness:.001,bevelSegments:2}),A);bar.rotation.y=Math.PI/2;bar.position.x=.013;h.add(bar);
  const nut=cyl(.006,.007,.006,S,6,'x');nut.position.x=.019;h.add(nut);
  for(const s of[-1,1]){const k=lathe([[0,0],[.0065,0],[.0098,.004],[.0105,.012],[.0082,.02],[.0095,.027],[.0075,.031],[0,.032]],lv===0?std({color:'#6b3a1c',roughness:.35}):K,24);k.rotation.z=-Math.PI/2;k.position.set(.017,0,s*.055);h.add(k)}g.add(h);
  const ft=new THREE.Mesh(new THREE.CapsuleGeometry(.007,.085,4,12),S);ft.scale.set(1.2,1,.45);ft.rotation.x=0;ft.position.set(0,0,-.054);g.add(ft); // 발은 -z 쪽
  g.traverse(o=>{o.layers.set(0)});return g;
}
const FLOAT_C=[['#b98a55','#f0e2c4','#ff5a2a'],['#c8201c','#f8f3ea','#ff5a2a'],['#1c5a66','#e8c86a','#ffef5a'],['#0d1c22','#29e0c0','#4dffd8'],['#fdf6e0','#ffd36a','#fff0b0'],['#cfd8f0','#5a6ab8','#bfe0ff']];
function makeFloat(lv){
  const [a,b,c]=FLOAT_C[lv],g=new THREE.Group();const bt=cvs(16,256,(k)=>{const w=(y0,y1,q)=>{k.fillStyle=q;k.fillRect(0,y0,16,y1-y0)};w(0,256,a);if(lv===0)for(let i=0;i<60;i++){k.fillStyle=`rgba(80,45,20,${rnd(.18)})`;k.fillRect(rnd(16),0,1,256)}w(70,78,b);w(86,120,b);w(128,132,b);if(lv===2)for(let i=0;i<7;i++)w(150+i*9,154+i*9,'#0c2c34')});
  const body=lathe([[0,-.17],[.006,-.165],[.012,-.13],[.03,-.07],[.046,0],[.049,.035],[.043,.07],[.024,.105],[.009,.125],[0,.127]],std({map:bt,roughness:.16,metalness:lv>3?.6:0}),32);
  const glow=lv>=3?3.2:.55;const T=(col1,y,h)=>{const m=cyl(.0075,.0075,h,std({color:col1,emissive:col1,emissiveIntensity:glow,roughness:.4}),12);m.position.y=y;g.add(m)};
  T(c,.35,.05);T('#f8f8f0',.31,.03);T(c,.275,.04);T('#17181a',.235,.04);T('#f8f8f0',.19,.05);T(c,.145,.04);const tip=new THREE.Mesh(new THREE.SphereGeometry(.0105,14,12),std({color:c,emissive:c,emissiveIntensity:glow*1.4}));tip.position.y=.378;g.add(tip);
  const st=cyl(.004,.003,.2,std({color:'#222',metalness:.6,roughness:.4}),8);st.position.y=-.26;g.add(body,st);
  if(lv>=3){const l=new THREE.PointLight(c,.8,3,2);l.position.y=.3;l.layers.enableAll();g.add(l)}
  return g;
}
function makeSpool(lv){const g=new THREE.Group(),K=std({color:['#e8e4da','#1c1e22','#d9b24a','#8f1c22','#eef2ff','#1c1408'][lv],roughness:.28,metalness:lv>1?.7:.05}),t=strand(LINE_C[lv]);t.repeat.set(1,3);
  const l=lathe([[0,-.055],[.07,-.055],[.078,-.04],[.08,0],[.078,.04],[.07,.055],[0,.055]],std({map:t,bumpMap:t,bumpScale:2,roughness:.42,metalness:lv>3?.5:0,emissive:lv===4?'#6f8fff':lv===5?'#ff8a1c':'#000',emissiveIntensity:.25}),72);g.add(l);
  for(const s of[-1,1]){const p=lathe([[.022,0],[.092,0],[.096,.004],[.096,.009],[.09,.013],[.06,.0115],[.034,.016],[.022,.016],[.022,0]],K,72);if(s<0)p.rotation.x=Math.PI;p.position.y=s*.056;g.add(p);for(let i=0;i<6;i++){const q=i/6*6.283,h=cyl(.0085,.0085,.0155,std({color:'#0c0d0f',roughness:.9}),18);h.position.set(Math.cos(q)*.05,s*.062,Math.sin(q)*.05);g.add(h)}}
  g.rotation.set(.0,0,1.15);const w=new THREE.Group();w.add(g);return w}

const rig=(()=>{
  const NS=44,NR=10,LEN=2.35,GUIDES=[.16,.3,.43,.55,.66,.76,.85,.93,1];
  const tex=cvs(8,2048,(k,w,H)=>{const y=v=>H*(1-v);k.fillStyle='#1b1512';k.fillRect(0,0,w,H);const gr=k.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#5a2415');gr.addColorStop(1,'#1e100c');k.fillStyle=gr;k.fillRect(0,0,w,H);
    for(const g of GUIDES){k.fillStyle='#0d0a0a';k.fillRect(0,y(g)-15,w,30);k.fillStyle='#d8a94c';k.fillRect(0,y(g)-19,w,4);k.fillRect(0,y(g)+15,w,4)}for(let i=0;i<5;i++){k.fillStyle=i%2?'#d8a94c':'#7a1f1a';k.fillRect(0,y(.03+i*.008),w,9)}});
  const g=new THREE.BufferGeometry(),pos=new Float32Array((NS+1)*(NR+1)*3),nor=new Float32Array(pos.length),uv=[],ix=[];
  for(let i=0;i<=NS;i++)for(let j=0;j<=NR;j++)uv.push(j/NR,i/NS);for(let i=0;i<NS;i++)for(let j=0;j<NR;j++){const a=i*(NR+1)+j,b=a+NR+1;ix.push(a,b,a+1,a+1,b,b+1)}
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);
  const blank=new THREE.Mesh(g,std({map:tex,roughness:.2,metalness:.15,side:THREE.DoubleSide}));blank.frustumCulled=false;
  const grip=new THREE.Group();
  const cork=cvs(256,256,(k)=>{k.fillStyle='#c9a274';k.fillRect(0,0,256,256);for(let i=0;i<900;i++){k.fillStyle=`rgba(${Math.random()<.6?'96,60,34':'235,205,160'},${rnd(.08,.5)})`;k.beginPath();k.ellipse(rnd(256),rnd(256),rnd(1,6),rnd(.6,2.4),rnd(3),0,7);k.fill()}for(let i=0;i<5;i++){k.fillStyle='rgba(90,55,30,.5)';k.fillRect(0,i*51,256,1.6)}});cork.wrapS=cork.wrapT=THREE.RepeatWrapping;cork.repeat.set(1,2);
  const ck=std({map:cork,bumpMap:cork,bumpScale:1.2,roughness:.88}),mt=std({color:'#c9a45c',metalness:1,roughness:.25}),bk=std({color:'#141416',roughness:.35,metalness:.4});
  grip.add(lathe([[0,-.42],[.017,-.42],[.021,-.41],[.02,-.36],[.0175,-.2],[.0185,-.12],[.016,-.085]],ck),lathe([[.0165,-.085],[.0185,-.08],[.0185,-.07],[.0145,-.066],[.0145,.066],[.0185,.07],[.0185,.08],[.0165,.085]],bk),lathe([[.0185,.085],[.0195,.1],[.019,.15],[.016,.2],[.0125,.225],[.0095,.23]],ck),lathe([[.0192,.083],[.0205,.086],[.0205,.092],[.019,.095]],mt),lathe([[.0192,-.095],[.0205,-.092],[.0205,-.086],[.019,-.083]],mt),lathe([[.0100,.23],[.0125,.232],[.0115,.245],[.0085,.25]],mt));
  const gd=GUIDES.map((s,i)=>{const r=lerp(.021,.0055,Math.pow(s,.6)),q=new THREE.Group();const rr=new THREE.Mesh(new THREE.TorusGeometry(r,r*.13+.0006,8,24),mt);rr.rotation.x=Math.PI/2;rr.position.z=r+.007;q.add(rr);q.userData={s,r};if(i<8)for(const e of[-1,1]){const l=cyl(.0011,.0011,.026,bk,6);l.position.set(e*r*.5,-.011,.006);l.rotation.x=.75;q.add(l)}return q});
  // 줄
  const NL=70,lg=new THREE.BufferGeometry(),A=new Float32Array(NL*2*3),B=new Float32Array(NL*2*3),sd=new Float32Array(NL*2),li=[];for(let i=0;i<NL;i++){sd[i*2]=1;sd[i*2+1]=-1;if(i<NL-1){const a=i*2;li.push(a,a+1,a+2,a+1,a+3,a+2)}}
  lg.setAttribute('position',new THREE.BufferAttribute(A,3));lg.setAttribute('nx',new THREE.BufferAttribute(B,3));lg.setAttribute('sd',new THREE.BufferAttribute(sd,1));lg.setIndex(li);
  const lm=mat('attribute vec3 nx;attribute float sd;uniform float uAsp,uH;varying vec3 vW;varying float vS;void main(){vec4 a=projectionMatrix*viewMatrix*vec4(position,1.),b=projectionMatrix*viewMatrix*vec4(nx,1.);vec2 d=b.xy/b.w-a.xy/a.w;d.x*=uAsp;d=normalize(d+1e-6);vec2 n=vec2(-d.y,d.x);float px=max(1.15,.0016*uH*1.2/a.w);n*=px/uH*sd;n.x/=uAsp;a.xy+=n*a.w;vW=position;vS=sd;gl_Position=a;}',
   'varying vec3 vW;varying float vS;uniform vec3 uC;uniform float uT;void main(){vec3 V=normalize(vW-cameraPosition);vec3 c=uC*(uAmb*1.6+uSunC*uSunI*(.25+pow(max(dot(V,uSun),0.),6.)*.7)+.12);c=mix(c,vec3(1.6,.12,.05),smoothstep(.6,1.,uT));gl_FragColor=vec4(c,.92);}',{uAsp:post.uAsp,uH:{value:800},uC:{value:col('#dfe8e4')},uT:{value:0}},{transparent:true,depthWrite:false,side:THREE.DoubleSide});
  const line=new THREE.Mesh(lg,lm);line.frustumCulled=false;line.renderOrder=12;
  const grp=new THREE.Group();grp.add(blank,grip,line,...gd);G.scene.add(grp);
  // 조준 표시
  const aim=new THREE.Mesh(new THREE.PlaneGeometry(3,3).rotateX(-Math.PI/2),mat('varying vec2 vUv;void main(){vUv=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}','varying vec2 vUv;uniform float uK;void main(){float r=length(vUv);float a=smoothstep(.045,.0,abs(r-.42))+.55*smoothstep(.03,.0,abs(r-fract(uTime*.7)*.9))*(1.-fract(uTime*.7))+smoothstep(.07,.03,r);gl_FragColor=vec4(mix(vec3(1.),vec3(1.4,.75,.3),uK)*a*1.2,a);}',{uK:{value:0}},{transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));aim.renderOrder=13;aim.visible=false;aim.layers.set(1);G.scene.add(aim);
  const o={grp,aim,tip:new V3(),pitch:0,yaw:0,vp:0,vy:0,tp:0,ty:0,bend:0,bv:0,load:new V3(0,-1,0),tension:0,slack:1,end:new V3(),lineOn:false,crank:0,fly:0};
  o.gear=(r,l,f)=>{if(o.reel)grip.remove(o.reel);o.reel=makeReel(r,l);o.reel.scale.setScalar(1.45);o.reel.position.z=.094;grip.add(o.reel);lm.uniforms.uC.value.set(LINE_C[l]);if(o.float)G.scene.remove(o.float);o.float=makeFloat(f);o.float.scale.setScalar(2.3);G.scene.add(o.float);o.fl=f};
  const pts=Array.from({length:NS+1},()=>new V3()),D=new V3(),Bs=new V3(),T1=new V3(),T2=new V3(),T3=new V3(),q=new THREE.Quaternion(),M=new THREE.Matrix4();
  o.step=dt=>{
    const cam=G.cam;cam.updateMatrixWorld();
    // 스프링
    o.vp+=((o.tp-o.pitch)*130-o.vp*15)*dt;o.pitch+=o.vp*dt;o.vy+=((o.ty-o.yaw)*70-o.vy*12)*dt;o.yaw+=o.vy*dt;
    const tb=clamp(o.tension,0,1.3)*.62;o.bv+=((tb-o.bend)*210-o.bv*11-o.vp*9)*dt;o.bend=clamp(o.bend+o.bv*dt,-.35,.95);
    const zk=.6009/Math.tan(cam.fov*Math.PI/360);Bs.set(.142+o.yaw*.05,-.40+Math.min(0,o.pitch)*.1,-.92*zk).applyMatrix4(cam.matrixWorld);
    const a=.70+o.pitch;D.set(-.15+o.yaw*.75,Math.sin(a),-Math.cos(a)).normalize().transformDirection(cam.matrixWorld);
    T1.copy(o.load).addScaledVector(D,-o.load.dot(D)).normalize();const seg=LEN/NS;let ang=0;pts[0].copy(Bs);
    T2.copy(D);for(let i=1;i<=NS;i++){const s=i/NS;ang=o.bend*1.9*Math.pow(s,1.9);T2.copy(D).multiplyScalar(Math.cos(ang)).addScaledVector(T1,Math.sin(ang));pts[i].copy(pts[i-1]).addScaledVector(T2,seg)}
    // 손잡이 자세: y는 대 방향, z는 카메라 위쪽
    const up=T3.set(0,1,0).transformDirection(cam.matrixWorld).lerp(new V3(0,0,1).transformDirection(cam.matrixWorld),.62);up.addScaledVector(D,-up.dot(D)).normalize();const rt=new V3().crossVectors(D,up).normalize();M.makeBasis(rt,D,up);grip.quaternion.setFromRotationMatrix(M);grip.position.copy(Bs);
    const e1=new V3(),e2=new V3(),tn=new V3();let gi=0;
    for(let i=0;i<=NS;i++){tn.subVectors(pts[Math.min(NS,i+1)],pts[Math.max(0,i-1)]).normalize();e2.copy(up).addScaledVector(tn,-up.dot(tn)).normalize();e1.crossVectors(tn,e2);const s=i/NS,r=lerp(.0092,.0017,Math.pow(s,.8));
      for(let j=0;j<=NR;j++){const c=j/NR*6.2832,k=(i*(NR+1)+j)*3,nx=e1.x*Math.cos(c)+e2.x*Math.sin(c),ny=e1.y*Math.cos(c)+e2.y*Math.sin(c),nz=e1.z*Math.cos(c)+e2.z*Math.sin(c);pos[k]=pts[i].x+nx*r;pos[k+1]=pts[i].y+ny*r;pos[k+2]=pts[i].z+nz*r;nor[k]=nx;nor[k+1]=ny;nor[k+2]=nz}
      while(gi<gd.length&&s>=gd[gi].userData.s-1e-6){const h=gd[gi];h.position.copy(pts[i]);M.makeBasis(e1.clone().negate(),tn,e2);h.quaternion.setFromRotationMatrix(M);h.userData.p=(h.userData.p||new V3()).copy(pts[i]).addScaledVector(e2,h.userData.r+.007);gi++}}
    g.attributes.position.needsUpdate=true;g.attributes.normal.needsUpdate=true;o.tip.copy(gd[8].userData.p);
    if(o.reel){o.reel.handle.rotation.x=o.crank;o.reel.spool.rotation.x=o.crank*1.6}
    // 줄: 릴 → 가이드 → 끝 → 찌
    const L=[];L.push(new V3(0,.05,.128).applyMatrix4(grip.matrix.compose(grip.position,grip.quaternion,grip.scale)));for(const h of gd)L.push(h.userData.p);
    const n0=L.length,m=NL-n0,E=o.end,d=o.tip.distanceTo(E);const sag=Math.max(.0,o.slack)*d*.16;for(let i=1;i<=m;i++){const u=i/m;const w=u;const p=new V3().lerpVectors(o.tip,E,w);p.y-=Math.sin(Math.PI*Math.pow(w,.85))*sag;if(o.fly){p.y+=Math.sin(u*Math.PI*3+o.fly*9)*o.fly*.3*u*(1-u)*4;p.x+=Math.sin(u*9+o.fly*14)*o.fly*.22*u*(1-u)*4}if(o.tension>.75)p.y+=Math.sin(u*40+U.uTime.value*120)*.006*(o.tension-.7)*Math.sin(u*Math.PI);if(p.y<.012&&u<.98&&!o.fly)p.y=.012;L.push(p)}
    for(let i=0;i<NL;i++){const p=L[i],n=i<NL-1?L[i+1]:new V3().subVectors(L[i],L[i-1]).add(L[i]);for(let k=0;k<2;k++){const j=(i*2+k)*3;A[j]=p.x;A[j+1]=p.y;A[j+2]=p.z;B[j]=n.x;B[j+1]=n.y;B[j+2]=n.z}}
    lg.attributes.position.needsUpdate=true;lg.attributes.nx.needsUpdate=true;lm.uniforms.uT.value=damp(lm.uniforms.uT.value,o.tension,9,dt);lm.uniforms.uH.value=innerHeight;lg.setDrawRange(0,o.lineOn?Infinity:(n0-1)*6);
  };
  return o;
})();
