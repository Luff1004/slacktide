// 물고기: 종마다 몸을 깎고, 무늬는 셰이더로 그린다. 코가 +x, 등이 +y, 몸길이 1
'use strict';
const profAt=(pr,t)=>{ // [위, 아래, 폭]
  let i=0;while(i<pr.length-2&&t>pr[i+1][0])i++;const a=pr[Math.max(0,i-1)],b=pr[i],c=pr[i+1],d=pr[Math.min(pr.length-1,i+2)],u=(t-b[0])/(c[0]-b[0]),o=[];
  for(let k=1;k<4;k++){const m1=(c[k]-a[k])/((c[0]-a[0])||1)*(c[0]-b[0]),m2=(d[k]-b[k])/((d[0]-b[0])||1)*(c[0]-b[0]);
    const s=(c[k]-b[k])*3,l=v=>s>0?clamp(v,0,s):clamp(v,s,0),A=l(m1),B=l(m2),u2=u*u,u3=u2*u;o.push((2*u3-3*u2+1)*b[k]+(u3-2*u2+u)*A+(-2*u3+3*u2)*c[k]+(u3-u2)*B)}
  return o};
const arrAt=(a,u)=>{const x=clamp(u)*(a.length-1),i=Math.min(a.length-2,Math.floor(x)),f=x-i,p0=a[Math.max(0,i-1)],p1=a[i],p2=a[i+1],p3=a[Math.min(a.length-1,i+2)];return Math.max(.02,p1+.5*f*(p2-p0+f*(2*p0-5*p1+4*p2-p3+f*(3*(p1-p2)+p3-p0))))*Math.pow(Math.min(1,u*14+.15,(1-u)*14+.15),.5)};
const fishGeoCache={};
/* ---- 덧붙는 것들 ---- */
const surfP=(pr,t,a)=>{const q=profAt(pr,t),s=Math.sin(a),c=Math.cos(a);return new V3(.5-t,(s>0?q[0]:q[1])*Math.sign(s)*Math.pow(Math.abs(s),.9),q[2]*Math.sign(c)*Math.pow(Math.abs(c),.86))};
const surfN=(pr,t,a)=>{const e=.012,p=surfP(pr,t,a),u=surfP(pr,Math.min(.99,t+e),a).sub(surfP(pr,Math.max(.012,t-e),a)),v=surfP(pr,t,a+.05).sub(surfP(pr,t,a-.05)),n=u.cross(v).normalize();if(n.dot(new V3(0,p.y,p.z))<0)n.negate();return n};
const gridIx=(ix,o,A,B)=>{for(let i=0;i<A;i++)for(let j=0;j<B;j++){const a=o+i*(B+1)+j;ix.push(a,a+1,a+B+1,a+1,a+B+2,a+B+1)}};
const jag=(f,k)=>{ // 이빨: 벌어진 입 안쪽 가장자리에서 돋아 입술을 따라 눕는다
  const pr=f.prof,big=f.teeth>1,n=big?13:9;for(const s of[1,-1])for(const up of[1,-1])for(let i=0;i<n;i++){const v=(i+(up>0?.25:.75))/n,t=lerp(.014,f.mouth*.86,v),mid=(lerp(.44,.3,smooth(0,f.mouth,t))-.5)*Math.PI,hw=.056*(1-.72*t/f.mouth)*Math.PI,fang=(i===1||i===(big?5:4))?1.45:1,rl=(.75+.35*jh(i,up+s*3))*fang*(up>0?1:.85);
   const at=(tt,a,lift)=>{const A=s>0?a:Math.PI-a;return surfP(pr,tt,A).addScaledVector(surfN(pr,tt,A),lift)},b=at(t,mid+up*hw*1.12,-.0025),m=at(t+.002,mid+up*hw*(1.1-.8*rl),.0018),e=at(t+.005,mid+up*hw*(1.1-1.5*rl),-.0004),w=Math.min(.0062,f.mouth/n*.36)*(fang>1?1.25:1),o=k.pos.length/3,ax=e.clone().sub(b).normalize(),X=surfN(pr,t,s>0?mid:Math.PI-mid),Y=new V3().crossVectors(ax,X).normalize();
   for(let q=0;q<=6;q++){const u=q/6,c=b.clone().multiplyScalar((1-u)*(1-u)).addScaledVector(m,2*u*(1-u)).addScaledVector(e,u*u),r=w*Math.pow(1-u*.985,.8);for(let j=0;j<7;j++){const g=j/7*6.283,N=new V3().addScaledVector(Y,Math.cos(g)).addScaledVector(X,Math.sin(g));k.push(c.x+Y.x*Math.cos(g)*r+X.x*Math.sin(g)*r*.6,c.y+Y.y*Math.cos(g)*r+X.y*Math.sin(g)*r*.6,c.z+Y.z*Math.cos(g)*r+X.z*Math.sin(g)*r*.6,u,.5,0,10,[N.x,N.y,N.z])}}for(let q=0;q<6;q++)for(let j=0;j<7;j++){const A=o+q*7+j,B=o+q*7+(j+1)%7;k.ix.push(A,B,A+7,B,B+7,A+7)}}};
const tubeAt=(k,pts,rad,part,id,up,SEG=14,frame)=>{ // pts: 곡선, rad(u)
  const c=new THREE.CatmullRomCurve3(pts),N=frame||26,o=k.pos.length/3;let U=up.clone();for(let i=0;i<=N;i++){const u=i/N,p=c.getPoint(u),T=c.getTangent(u);const X=new V3().crossVectors(T,U).normalize();U=new V3().crossVectors(X,T).normalize();const r=rad(u);for(let j=0;j<=SEG;j++){const a=j/SEG*6.2832,n=new V3().addScaledVector(X,Math.cos(a)).addScaledVector(U,Math.sin(a));k.push(p.x+n.x*r,p.y+n.y*r,p.z+n.z*r,u,a,id,part,[n.x,n.y,n.z],[U.x,U.y,U.z])}}gridIx(k.ix,o,N,SEG)};
const rod=(f,k)=>{if(f.bill)tubeAt(k,[new V3(.462,.0,0),new V3(.55,.004,0),new V3(.5+f.bill,.012,0)],u=>lerp(.0115,.0016,Math.pow(u,.8)),5,0,new V3(0,1,0),10,30);
  if(f.strings)for(let q=0;q<f.strings;q++){const a=q/f.strings*6.283,r=q%3?.13:.05,p=[];for(let i=0;i<8;i++)p.push(new V3(.1-i*.085*(q%2?1:.8),Math.sin(a)*r*(1-i*.05)+Math.sin(i*1.2+q)*.02,Math.cos(a)*r*(1-i*.05)+Math.cos(i*1.4+q)*.02));tubeAt(k,p,u=>lerp(.008,.002,u),5,1,new V3(0,1,0),6,40)}
  if(f.lure){const y=profAt(f.prof,.12)[0]*.95;tubeAt(k,[new V3(.38,y,0),new V3(.43,y+.13,0),new V3(.53,y+.19,0),new V3(.62,y+.12,0)],u=>lerp(.009,.004,u),5,0,new V3(0,0,1),8,24);tubeAt(k,[new V3(.612,y+.15,0),new V3(.625,y+.12,0),new V3(.632,y+.075,0)],u=>.026*Math.sqrt(Math.max(.002,1-Math.pow(u*2-1,2))),5,2,new V3(0,0,1),16,18)}
  if(f.spk||f.knob)for(let i=0;i<(f.spk?120:70);i++){const t=.16+.6*((i*.7549+.1)%1),a=(i*.5698%1)*6.283-1.57,p=surfP(f.prof,t,a),n=surfN(f.prof,t,a),L=f.spk?.075:.016,w=f.spk?.0055:.014,X=new V3().crossVectors(n,new V3(1,0,.01)).normalize(),Y=new V3().crossVectors(n,X),o=k.pos.length/3;for(let q=0;q<=3;q++)for(let j=0;j<6;j++){const u=q/3,b=j/6*6.283,r=w*(f.spk?1-u*.97:Math.sqrt(1-u*u*.99)),c=p.clone().addScaledVector(n,u*L-.002).addScaledVector(X,Math.cos(b)*r).addScaledVector(Y,Math.sin(b)*r);if(f.spk)c.x-=u*u*.02;const m=X.clone().multiplyScalar(Math.cos(b)).addScaledVector(Y,Math.sin(b)).addScaledVector(n,f.spk?.2:u).normalize();k.push(c.x,c.y,c.z,f.spk?u:t,f.spk?.5:.6,0,f.spk?10:6,[m.x,m.y,m.z])}for(let q=0;q<3;q++)for(let j=0;j<6;j++){const A=o+q*6+j,B=o+q*6+(j+1)%6;k.ix.push(A,B,A+6,B,B+6,A+6)}}
  if(f.string){const p=[];for(let i=0;i<9;i++)p.push(new V3(-.5-i*.11,Math.sin(i*1.1)*.03,Math.cos(i*1.3)*.025));tubeAt(k,p,()=>.0042,5,1,new V3(0,1,0),6,60)}};
// 손가락: 마디 셋, 끝에 손톱
const finger=(k,p,dir,up,L,R,id,curl=.5)=>{const s=new V3().crossVectors(dir,up).normalize(),pts=[];let q=p.clone(),d=dir.clone();pts.push(q.clone());for(const [l,a]of[[.18,0],[.24,curl*.55],[.2,.06],[.18,curl*.6],[.2,.05]]){d.applyAxisAngle(s,-a);q=q.clone().addScaledVector(d,l*L);pts.push(q)}
  tubeAt(k,pts,u=>R*(1-.3*u)*(1+.1*Math.exp(-Math.pow((u-.4)/.05,2))+.08*Math.exp(-Math.pow((u-.73)/.045,2)))*(u>.86?Math.sqrt(Math.max(.0004,1-Math.pow((u-.86)/.1401,2))):1),11,id,up,16,34)};
const handOn=(k,p,dir,up,S,id,arm=.6)=>{dir=dir.clone().normalize();const s=new V3().crossVectors(dir,up).normalize();up=new V3().crossVectors(s,dir).normalize();const e=p.clone().addScaledVector(dir,arm*S);
  tubeAt(k,[p.clone().addScaledVector(dir,-.06*S),p.clone().addScaledVector(dir,arm*S*.5).addScaledVector(up,.05*S),e.clone(),e.clone().addScaledVector(dir,.12*S)],u=>S*lerp(.17,.125,smooth(0,.8,u)),12,id,up,18,22);
  const o=k.pos.length/3,A=22,B=24;for(let i=0;i<=A;i++){const u=i/A,w=S*(u<.15?lerp(.12,.2,u/.15):lerp(.2,.235,smooth(.15,.8,u)))*Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,(u-.82)/.181),2.4))),h=S*lerp(.1,.075,u)*Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,(u-.85)/.151),2)));const c=e.clone().addScaledVector(dir,(u*.52+.02)*S);for(let j=0;j<=B;j++){const a=j/B*6.2832,n=new V3().addScaledVector(s,Math.cos(a)*.5).addScaledVector(up,Math.sin(a)).normalize();const kn=(Math.sin(a)>0?.022*S*Math.exp(-Math.pow((u-.84)/.09,2))*Math.pow(Math.abs(Math.cos((Math.cos(a)*2)*Math.PI)),2):0);const q=c.clone().addScaledVector(s,Math.cos(a)*w).addScaledVector(up,Math.sin(a)*h+kn);k.push(q.x,q.y,q.z,u,a,id,12,[n.x,n.y,n.z],[up.x,up.y,up.z])}}gridIx(k.ix,o,A,B);
  [[-.165,.47,.5,-.13],[-.057,.52,.57,-.03],[.057,.51,.53,.05],[.16,.45,.42,.17]].forEach(([x,y,l,a],i)=>finger(k,e.clone().addScaledVector(s,x*S).addScaledVector(dir,y*S),dir.clone().addScaledVector(s,a).normalize(),up,l*S,.056*S,id*5+i,.45+.12*i));
  finger(k,e.clone().addScaledVector(s,-.15*S).addScaledVector(dir,.14*S),dir.clone().multiplyScalar(.75).addScaledVector(s,-.75).normalize(),up,.44*S,.064*S,id*5+4,.3)};
const humEye=(k,p,n,r,id)=>{const o=k.pos.length/3,X=new V3(1,0,0).addScaledVector(n,-n.x).normalize(),Y=new V3().crossVectors(n,X);const c=p.clone().addScaledVector(n,-r*.42);for(let i=0;i<=16;i++)for(let j=0;j<=28;j++){const q=i/16*1.7,a=j/28*6.2832,m=new V3().addScaledVector(n,Math.cos(q)).addScaledVector(X,Math.sin(q)*Math.cos(a)).addScaledVector(Y,Math.sin(q)*Math.sin(a));k.push(c.x+m.x*r,c.y+m.y*r,c.z+m.z*r,r,0,id,8,[m.x,m.y,m.z],[n.x,n.y,n.z])}gridIx(k.ix,o,16,28)};
const lips=(k,p,n,S,id)=>{const o=k.pos.length/3,X=new V3(1,0,0).addScaledVector(n,-n.x).normalize(),Y=new V3().crossVectors(n,X);if(Y.y<0)Y.negate();const A=44,B=30;
  const H=(u,v)=>{const e=Math.sqrt(Math.max(0,1-u*u)),up=.16+.34*e*(1-.28*Math.exp(-u*u*40)),dn=-.12-.42*e,hU=Math.exp(-Math.pow((v-up*.55)/.2,2)),hL=Math.exp(-Math.pow((v-dn*.55)/.24,2));return (hU*.2+hL*.27)*Math.pow(e,.7)*(1-smooth(.75,1,Math.abs(v)))-.02-.1*Math.exp(-v*v*260)*e};
  for(let i=0;i<=A;i++)for(let j=0;j<=B;j++){const u=i/A*2-1,v=j/B*2-1,h=H(u,v),e=.02,du=(H(u+e,v)-h)/e,dv=(H(u,v+e)-h)/e;const q=p.clone().addScaledVector(X,u*S).addScaledVector(Y,v*S*.62).addScaledVector(n,h*S-.32*S*(u*u*.5+v*v*.35)*.6);const m=n.clone().addScaledVector(X,-du).addScaledVector(Y,-dv/.62).normalize();k.push(q.x,q.y,q.z,u,v,id,9,[m.x,m.y,m.z],[X.x,X.y,X.z])}gridIx(k.ix,o,A,B)};
function humParts(f,k){
  const h=f.hum,pr=f.prof,used=[];let sd=f.id.length*7.7+f.id.charCodeAt(0);const rr=()=>{sd=(sd*16807.13+11.3)%2147.3;return sd/2147.3};
  const place=(r,t0,t1,a0,a1)=>{for(let i=0;i<60;i++){const t=lerp(t0,t1,rr()),q=profAt(pr,t);if(r>Math.max(q[0],q[1])*.62)continue;const a=lerp(a0,a1,rr()),sd2=rr()<.5?1:-1,A=sd2>0?a:Math.PI-a,p=surfP(pr,t,A);if(used.some(u=>u[0].distanceTo(p)<(u[1]+r)*1.02))continue;used.push([p,r]);return[p,surfN(pr,t,A)]}return null};
  let id=1;const [et,ey]=f.eye,er=f.eye[2]*(h.big?1.75:1.35),q=profAt(pr,et),ea=Math.asin(clamp(ey/q[0],0,.95));
  for(const s of[1,-1]){const A=s>0?ea:Math.PI-ea,p=surfP(pr,et,A);used.push([p,er*1.1]);humEye(k,p,surfN(pr,et,A),er,id++)}
  if(h.grin)for(let t=.02;t<.3;t+=.02)for(const s of[1,-1]){const a=gA(t);used.push([surfP(pr,t,s>0?a:Math.PI-a),.03])}
  const nl=h.lips||0;for(let i=0;i<nl;i++){const r=i<2?.05:lerp(.032,.055,rr()),g=i<2&&!h.grin?null:place(r,.24,.86,-.8,1.0);if(i<2&&!h.grin){const s=i?-1:1,A=s>0?-.32:Math.PI+.32,p=surfP(pr,.085,A);used.push([p,r]);lips(k,p,surfN(pr,.085,A),r,id++)}else if(g)lips(k,g[0],g[1],r,id++)}
  for(let i=0;i<(h.eyes||0);i++){const r=i<4?lerp(.036,.052,rr()):lerp(.013,.034,rr()),g=place(r,.14,.9,-.95,1.2);if(g)humEye(k,g[0],g[1],r,id++)}
  if(h.row)for(let i=0;i<h.row;i++){const u=i/(h.row-1),t=lerp(.24,.84,u),qq=profAt(pr,t),L=(f.legend?.17:.13)*(.55+.45*Math.sin((u*.9+.12)*3))*(.85+.3*rr());finger(k,new V3(.5-t,qq[0]*.86,(rr()-.5)*.02),new V3(-.35-rr()*.25,1,(rr()-.5)*.55).normalize(),new V3(1,.3,0).normalize(),L,L*.115,id++,.35+rr()*.6)}
  if(h.whisk)for(const s of[1,-1])for(let i=0;i<4;i++){const t=.018+i*.017,A=(s>0?1:-1)*0+(s>0?-.15-i*.12:Math.PI+.15+i*.12),p=surfP(pr,t,A).multiplyScalar(1);p.z*=.86;finger(k,p,new V3(.3-i*.28,i===0?.28:-.28-i*.1,s*(1-.08*i)).normalize(),new V3(.5,.9,0).normalize(),[.25,.2,.17,.13][i],[.019,.017,.0155,.014][i],id++,-.45)}
  if(h.hands)for(const s of[1,-1]){const A=s>0?-.35:Math.PI+.35,p=surfP(pr,.26,A);p.z*=.8;handOn(k,p,new V3(f.legend?.35:.2,-.55,s*(f.legend?.75:.62)),new V3(.5,.7,s*.5),f.legend?.21:.17,id++,f.legend?.85:.6)}
  if(h.tailhand)handOn(k,new V3(-.485,0,0),new V3(-1,0,0),new V3(0,0,1),.3,id++,.42);
  if(h.grin){const n=11;for(const s of[1,-1])for(const up of[1,-1])for(let i=0;i<n;i++){const t=.014+Math.pow((i+.5)/n,1.12)*.2,a=gA(t)+up*.1*1,A=s>0?a:Math.PI-a,p=surfP(pr,t,A),nn=surfN(pr,t,A),T=surfP(pr,t+.01,A).sub(surfP(pr,Math.max(.012,t-.004),A)).normalize(),Y=new V3().crossVectors(nn,T).normalize();const w=.0082*(i>6?1.12:i===2?1.12:1),hh=(i===2?.0185:.0155)*(up>0?1:.85),o=k.pos.length/3;for(let x=0;x<=8;x++)for(let y=0;y<=8;y++){const u=x/8*2-1,v=y/8*2-1,su=Math.sign(u)*Math.pow(Math.abs(u),.6),r=Math.sqrt(Math.max(0,1-Math.pow(Math.max(Math.abs(u),Math.abs(v)),5)));const m=new V3().addScaledVector(nn,.7).addScaledVector(T,u*.7).addScaledVector(Y,v*.4).normalize();const Q=p.clone().addScaledVector(T,su*w*(1-.1*Math.abs(v))).addScaledVector(Y,v*hh).addScaledVector(nn,r*.0075-.001);k.push(Q.x,Q.y,Q.z,v*(Y.y>0?1:-1)*up,u,i===4&&up>0&&s>0?2:1,10,[m.x,m.y,m.z])}gridIx(k.ix,o,8,8)}}
}
const gA=t=>-.42+.85*Math.pow(clamp(t/.225),2.2); // 웃는 입꼬리
function fishGeo(f){
  if(fishGeoCache[f.id])return fishGeoCache[f.id];
  const pos=[],dat=[],nor=[],ix=[],axs=[],pr=f.prof;const push=(x,y,z,a,b,c,p,n,A)=>{pos.push(x,y,z);dat.push(a,b,c,p);axs.push(A?A[0]:0,A?A[1]:0,A?A[2]:0);nor.push(n?n[0]:0,n?n[1]:0,n?n[2]:0);return pos.length/3-1};
  const NT=f.prof===P.ribbon||f.oar?150:84,NS=40;
  // 몸통. dat = (t, 배0~등1, 옆면 부호, 부위 0)
  const stub=!f.tail&&!f.oar&&f.prof!==P.ribbon&&pr[pr.length-1][1]>.02,keepT=f.hum&&f.hum.tailhand;
  for(let i=0;i<=NT;i++){const t=1-Math.pow(1-Math.pow(i/NT,1.25),1.12),q=profAt(pr,t);let cap=Math.sqrt(clamp(t/.022));if(stub&&!keepT)cap*=Math.sqrt(Math.max(.0004,1-Math.pow(clamp((t-.84)/.16),2.2)));const thin=f.tail?1-.93*smooth(.93,1,t):1,fan=f.tail?1+(f.shark||f.tail[0]==='lunate'?.0:.22)*smooth(.94,1,t):1;
    for(let j=0;j<=NS;j++){const a=j/NS*Math.PI*2-Math.PI/2,s=Math.sin(a),c=Math.cos(a),e=.9;const hy=(s>0?q[0]:q[1])*Math.sign(s)*Math.pow(Math.abs(s),e);
      let w=q[2]*Math.sign(c)*Math.pow(Math.abs(c),.86);if(f.prof===P.stur)w*=s<0?1:(1-.35*s*s);
      push(.5-t,hy*cap*fan,w*cap*thin,t,Math.asin(clamp(s,-1,1))/Math.PI+.5,c>=0?1:-1,0)}}
  const W=NS+1;for(let i=0;i<NT;i++)for(let j=0;j<NS;j++){const a=i*W+j;ix.push(a,a+1,a+W,a+1,a+W+1,a+W)}
  const bodyN=pos.length/3,bodyI=ix.length;
  // 몸 법선
  {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix.slice());g.computeVertexNormals();const n=g.attributes.normal;
   for(let i=0;i<=NT;i++){const a=i*W,b=a+NS;const v=new V3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}
   for(let i=0;i<n.count*3;i++)nor[i]=n.array[i]}
  // 지느러미 판. base(u)->[x,y,z], tip(u)->[x,y,z]; dat = (u, v, 살 개수, 부위 1)
  const fin=(base,tip,rays,NU=26,NV=7,kind=1)=>{const o=pos.length/3;const b0=base(.5),t0=tip(.5),b1=base(0),b2=base(1);
    const n=new V3(b2[0]-b1[0],b2[1]-b1[1],b2[2]-b1[2]).cross(new V3(t0[0]-b0[0],t0[1]-b0[1],t0[2]-b0[2])).normalize();
    for(let i=0;i<=NU;i++){const u=i/NU,b=base(u),t=tip(u);for(let k=0;k<=NV;k++){const v=k/NV;push(lerp(b[0],t[0],v),lerp(b[1],t[1],v),lerp(b[2],t[2],v)+Math.sin(u*rays*.5)*.0012*v,u,v,rays,kind,[n.x,n.y,n.z])}}
    for(let i=0;i<NU;i++)for(let k=0;k<NV;k++){const a=o+i*(NV+1)+k;ix.push(a,a+1,a+NV+1,a+1,a+NV+2,a+NV+1)}};
  const med=(d,dir,spiny)=>{if(!d)return;const [t0,t1,h,sw,H]=d;const n=Math.round((t1-t0)*90)+8;
    fin(u=>{const t=lerp(t0,t1,u),q=profAt(pr,t);return[.5-t,dir>0?q[0]*.9:-q[1]*.9,0]},
        u=>{const t=lerp(t0,t1,u),q=profAt(pr,t);let l=arrAt(h,u)*H;if(spiny&&u<spiny){const s=u/spiny*9;l*=.72+.28*Math.abs(Math.cos(s*Math.PI))}return[.5-t-l*sw,dir>0?q[0]*.9+l:-q[1]*.9-l,0]},spiny?-n:n,Math.max(26,n*2))};
  med(f.dor,1,f.spiny);med(f.dor2,1);med(f.dor3,1);med(f.anal,-1);
  if(f.thorn)for(let i=0;i<11;i++){const t=.23+i*.036,q=profAt(pr,t),L=.27*(1-.3*Math.abs(i/10-.35));fin(u=>[.5-t-u*.004,q[0]*.9,0],u=>[.5-t-.08-i*.006-u*.002,q[0]*.9+L,(i%2?1:-1)*.03],3,3,16,4)}
  if(f.adip)med([f.adip,f.adip+.035,[.3,1,.8],1.1,.032],1);
  if(f.crest)for(let i=0;i<7;i++){const x0=.5-.018-i*.004,a=1.62+i*.12,L=.13-.012*i;const q=profAt(pr,.02+i*.004);fin(u=>[x0-u*.0016,q[0]*.8,0],u=>[x0+Math.cos(a)*L-u*.0024,q[0]+Math.sin(a)*L,(i%2?1:-1)*.006],3,4,14,4)}
  if(f.fl)for(const d of[1,-1])for(let i=0;i<f.fl;i++){const t=.72+i*(.23/f.fl);const q=profAt(pr,t);fin(u=>[.5-t-u*.014,d*q[d>0?0:1]*.85,0],u=>[.5-t-.012-u*.016,d*(q[d>0?0:1]+.022*(1-u*.8)),0],4,4,3,3)}
  if(f.tail){const [kind,L,sp,as]=f.tail,q=profAt(pr,1),x0=-.5+(f.tail[0]==='lunate'?.03:.052);const fn={
     fork:u=>{const a=Math.abs(u);return lerp(.52,1,Math.pow(a,1.25))*(1-.12*Math.pow(a,10))},lunate:u=>{const a=Math.abs(u);return .2+.8*Math.pow(a,1.7)},round:u=>1-.22*u*u,shark:u=>{const v=(u+1)/2;return v>.5?.32+.68*Math.pow((v-.5)*2,1.5):.32+.3*Math.pow((.5-v)*2,1.4)}}[kind];
    fin(u=>{const w=u*2-1;return[x0+Math.abs(w)*.016,w>0?w*q[0]*.95:w*q[1]*.95,0]},u=>{const w=u*2-1,l=fn(w)*L,a=w*sp+(kind==='shark'?as*.35:0);return[x0-Math.cos(a)*l,Math.sin(a)*l*1.12+w*q[0]*.6,0]},kind==='round'?26:34,56,12,2)}
  else if(!f.oar){}
  // 가슴지느러미
  const pec=(t,yk,L,sp,ang,out,kind=1,rays=15)=>{for(const s of[1,-1]){const q=profAt(pr,t);const y0=-q[1]*yk,z0=q[2]*Math.sqrt(Math.max(.05,1-yk*yk))*.93;
    fin(u=>[.5-t-u*.012,y0-u*.018*(L/.13)+.008,s*z0],u=>{const a=ang+(u-.3)*sp,l=L*(1-.55*Math.pow(Math.abs(u-.22)*1.15,1.35));return[.5-t-Math.cos(a)*l,y0-Math.sin(a)*l,s*(z0+l*out)]},rays,18,7,kind)}};
  const g0=f.gill||.2;
  if(f.noPec){}else if(f.bigpec){pec(g0+.04,.35,f.legend?.34:.3,f.legend?.6:1.75,f.legend?.5:.1,f.legend?.85:.55,1,12)}else if(f.prof===P.tuna)pec(g0+.055,.12,.2,.22,.18,.32);else if(f.shark)pec(g0+.06,.62,.17,.55,.75,.7);else if(f.prof===P.stur)pec(g0+.02,.75,.12,.75,.25,.7);else if(f.oar)pec(g0+.015,.5,.03,.6,.3,.4,1,8);else if(f.prof===P.ribbon)pec(g0+.02,.35,.05,.6,-.3,.4,1,9);else pec(g0+.03,.5,f.prof===P.bass||f.prof===P.deep?.155:.125,.85,.32,.45);
  if(!f.noPel){const pt=f.shark?.66:f.prof===P.stur?.7:f.prof===P.bass||f.prof===P.deep||f.prof===P.tuna||f.prof===P.mahi||f.prof===P.cod?g0+.09:.5;pec(pt,.93,f.prof===P.tuna?.06:f.shark?.07:.09,.6,.75,.16,1,9)}
  if(f.oar)for(const s of[1,-1]){const q=profAt(pr,.1);fin(u=>[.5-.1-u*.001,-q[1]*.9,s*.003],u=>[.5-.1-.13-u*.002,-q[1]-.075,s*.03],2,3,14,4)}
  // 수염
  if(f.barb){const n=f.barb,L=f.prof===P.cat?[.24,.12,.09]:f.prof===P.stur?[.045,.045,.045,.045]:n===1?[.05]:[.045,.03];const tube=(p0,d,l,r)=>{const o=pos.length/3;for(let i=0;i<=12;i++){const u=i/12;const c=[p0[0]+d[0]*l*u,p0[1]+d[1]*l*u-l*.22*u*u,p0[2]+d[2]*l*u*(1-.25*u)];for(let k=0;k<6;k++){const a=k/6*6.283,R=r*(1-u*.85);push(c[0],c[1]+Math.cos(a)*R,c[2]+Math.sin(a)*R,u,.5,1,5,[0,Math.cos(a),Math.sin(a)])}}for(let i=0;i<12;i++)for(let k=0;k<6;k++){const a=o+i*6+k,b=o+i*6+(k+1)%6;ix.push(a,b,a+6,b,b+6,a+6)}};
    if(n===1)tube([.5-.05,-profAt(pr,.05)[1]*.95,0],[-.4,-.8,0],.05,.003);
    else for(let i=0;i<n;i++)for(const s of[1,-1]){if(f.prof===P.stur&&s*((i%2)*2-1)<0)continue;const t=f.prof===P.stur?.045:.012+i*.014,q=profAt(pr,t);f.prof===P.stur?tube([.5-t,-q[1]*.8,(i-1.5)*.008],[-.1,-1,0],L[i],.0022):tube([.5-t,i===0&&f.prof===P.cat?q[0]*.3:-q[1]*.6,s*q[2]*.8],[i===0?-.35:-.25,i===0?.1:-.6,s*(i===0?.75:.35)],L[i],.0034)}}
  // 뿔과 갈기
  if(f.horn){const tb=(P4,r,k=5)=>{const c=new THREE.CatmullRomCurve3(P4.map(q=>new V3(...q))),o=pos.length/3;for(let i=0;i<=18;i++){const u=i/18,p=c.getPoint(u),R=r*(1-u*.88);for(let j=0;j<7;j++){const a=j/7*6.283;push(p.x,p.y+Math.cos(a)*R,p.z+Math.sin(a)*R,u,.5,1,k,[0,Math.cos(a),Math.sin(a)])}}for(let i=0;i<18;i++)for(let j=0;j<7;j++){const a=o+i*7+j,b=o+i*7+(j+1)%7;ix.push(a,b,a+7,b,b+7,a+7)}};
    for(const s of[1,-1]){tb([[.445,.026,s*.012],[.425,.045,s*.018],[.395,.058,s*.026],[.355,.062,s*.022],[.335,.074,s*.03]],.0042);tb([[.41,.052,s*.021],[.395,.068,s*.028],[.375,.078,s*.032]],.0028);tb([[.49,-.002,s*.016],[.50,.012,s*.045],[.455,.004,s*.075],[.40,-.02,s*.085],[.345,-.018,s*.10]],.0019);
     for(let i=0;i<5;i++){const x=.435-i*.007,a=-.9+i*.42;fin(u=>[x-u*.008,Math.sin(a)*.026,s*Math.cos(a)*.021],u=>[x-.05-.012*(i%2)-u*.012,Math.sin(a)*.052+.006,s*(Math.cos(a)*.036+.004)],7,10,7,1)}}}
  // 등판 돌기
  if(f.prof===P.stur)for(const [yy,zz,n]of[[1,0,13],[.25,1,22],[.25,-1,22]])for(let i=0;i<n;i++){const t=lerp(.24,.94,i/n),q=profAt(pr,t),h=.013*(1-.55*t),l=.018*(1-.4*t);const c=[.5-t,zz?q[0]*yy*.55:q[0]*.96,zz*q[2]*.94],up=zz?[0,.25,zz]:[0,1,0],sd=zz?[0,1,0]:[0,0,1],o=pos.length/3;
    const A=(dx,s,u)=>push(c[0]+dx,c[1]+sd[1]*s+up[1]*u,c[2]+sd[2]*s+up[2]*u,t,.9,1,6,up);A(l,0,0);A(0,l*.6,0);A(-l,0,0);A(0,-l*.6,0);A(-l*.35,0,h);ix.push(o,o+1,o+4,o+1,o+2,o+4,o+2,o+3,o+4,o+3,o,o+4)}
  // 눈
  if(f.hum)humParts(f,{push,pos,ix,dat});
  if(f.teeth)jag(f,{push,pos,ix});
  if(f.bill||f.string||f.strings||f.lure||f.spk||f.knob)rod(f,{push,pos,ix});
  if(!f.hum){const [t,y]=f.eye,r=f.eye[2]*1.45,q=profAt(pr,t),A0=Math.sign(y)*Math.asin(clamp(Math.pow(Math.abs(y)/(y>0?q[0]:q[1]),1.11),0,.96));
   for(const s of[1,-1]){const o=pos.length/3,A=s>0?A0:Math.PI-A0,ax=surfN(pr,t,A),c=surfP(pr,t,A).addScaledVector(ax,-r*.40),X=new V3(1,0,0).addScaledVector(ax,-ax.x).normalize(),Y=new V3().crossVectors(ax,X);
    for(let i=0;i<=12;i++)for(let j=0;j<=24;j++){const p=i/12*1.2,a=j/24*6.2832,n=new V3().addScaledVector(ax,Math.cos(p)).addScaledVector(X,Math.sin(p)*Math.cos(a)).addScaledVector(Y,Math.sin(p)*Math.sin(a));const dd=n.dot(ax)*r*-.38;push(c.x+n.x*r+ax.x*dd,c.y+n.y*r+ax.y*dd,c.z+n.z*r+ax.z*dd,p/1.2,a,1,7,[n.x,n.y,n.z],[ax.x,ax.y,ax.z])}
    for(let i=0;i<12;i++)for(let j=0;j<24;j++){const a=o+i*25+j;ix.push(a,a+1,a+25,a+1,a+26,a+25)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('dat',new THREE.Float32BufferAttribute(dat,4));g.setAttribute('ax',new THREE.Float32BufferAttribute(axs,3));g.setIndex(ix);
  return fishGeoCache[f.id]=g;
}
const FISH_VS=`attribute vec4 dat;attribute vec3 ax;uniform float uTime;varying vec3 vA,vC,vB;uniform float uPh,uAm,uK,uBend,uFl;varying vec4 vD;varying vec3 vP,vN,vW;
void main(){vec3 p=position;float t=.5-p.x;float e=.1+.9*t*t;e=t<0.?.1:e;
 float s=sin(uPh-t*uK)*uAm*e+uBend*t*t;float ds=cos(uPh-t*uK)*uK*uAm*e+uBend*2.*t;
 vec3 n=normal;if(dat.w>10.5&&dat.w<11.5)p+=ax*dat.x*dat.x*(sin(uTime*(1.3+fract(dat.z*.37)*1.7)+dat.z*2.1)*.5+.5*sin(uTime*.7+dat.z))*.022;
 vA=ax;vB=normal;vC=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-p;
 if(dat.w>.5&&dat.w<4.5)p.z+=sin(uPh*1.7+dat.x*5.+dat.y*2.)*dat.y*.007*uFl;
 float c=1./sqrt(1.+ds*ds);p.x+=p.z*ds*c*.9;p.z=p.z*c+s;n=normalize(vec3(n.x*c+n.z*ds*c,n.y,n.z*c-n.x*ds*c));
 vD=dat;vP=position;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FISH_FS=`varying vec4 vD;varying vec3 vP,vN,vW,vA,vC,vB;uniform float uTail,uEyR,uTeeth;uniform float uLid,uSoft,uGrin,uFE,uFB,uDk,uCaus,uClr,uHumT_;
uniform vec3 uBack,uSide,uBelly,uFin,uAcc,uHead,uKey,uKeyC,uRim,uRimC;uniform float uPat,uPN,uPA,uScale,uMetal,uIrid,uMouth,uGill,uUnder,uHeadK,uEyeT,uEyeY,uLeg,uWh,uShade,uShark,uLite;
${DEEP}
vec3 env(vec3 r){if(uDk>0.)return deepCol(r)*1.6+uKeyC*(smoothstep(.6,.9,dot(r,uKey))+smoothstep(.86,.97,dot(r,uRim)))*.5;vec3 c=r.y>0.?skyTex(r):mix(uHor*.6,uDeep*2.,smoothstep(0.,.35,-r.y));
 float b=smoothstep(.55,.75,dot(r,uKey))+smoothstep(.86,.95,dot(r,uRim));return c*.75+uKeyC*b*.75;}
vec3 bump(vec3 N,float h){vec3 dx=dFdx(vW),dy=dFdy(vW);float hx=dFdx(h),hy=dFdy(h);vec3 a=cross(dy,N),b=cross(N,dx);float d=dot(dx,a);vec3 g=sign(d)*(hx*a+hy*b);return normalize(abs(d)*N-g+1e-9*N);}
vec2 vor(vec2 p){vec2 i=floor(p),f=fract(p);float d=8.,e=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 r=g+h22(i+g)*.8+.1-f;float k=dot(r,r);if(k<d){e=d;d=k;}else if(k<e)e=k;}return sqrt(vec2(d,e));}
vec3 uEm;void main(){uEm=vec3(0.);float part=vD.w;vec3 N=normalize(vN),V=normalize(cameraPosition-vW);if(!gl_FrontFacing&&part>.5&&part<4.5)N=-N;if(part>.5&&part<4.5&&dot(N,V)<0.)N=-N;
 vec3 c;float rough=.34,metal=uMetal,alpha=1.,h=0.,spec=1.,tl=0.;float S=1./max(length(dFdx(vP))+length(dFdy(vP)),1e-6);
 if(part<.5||(part>5.5&&part<6.5)){float t=vD.x,a=vD.y;vec2 q=vec2(t,vP.y);
  float n1=fbm(vec2(t*9.,a*5.+vD.z)),n2=fbm(vec2(t*38.,a*20.+vD.z*3.));
  float ed=(n1-.5)*.12;
  c=mix(uBelly,uSide,smoothstep(.16,.44,a+ed));c=mix(c,uBack,smoothstep(.58,.84,a+ed));
  float bodyM=smoothstep(uGill-.02,uGill+.03,t);
  float P=uPat,k=0.;vec3 ac=uAcc;
  if(P>.5&&P<1.5){float x=t*uPN*1.25+sin(a*4.+n1*4.)*.12;k=smoothstep(.28,.05,abs(fract(x)-.5)+(n1-.5)*.25)*smoothstep(.2,.4,a)*bodyM;}
  else if(P<2.5&&P>1.5){vec2 g=vec2(t*uPN,a*uPN*.42);vec2 v=vor(g);k=smoothstep(.27,.16,v.x)*step(.35,h21(floor(g)))*smoothstep(.3,.5,a);}
  else if(P<3.5&&P>2.5){vec2 v=vor(vec2(t*uPN*1.1,a*uPN*.42)+n1*.7);float bl=smoothstep(.5,.3,v.x+(n2-.5)*.5);float ring=smoothstep(.1,.22,v.x);k=max(bl*(.55+.45*ring),smoothstep(.62,.78,n2)*.7)*smoothstep(.26,.5,a);}
  else if(P<4.5&&P>3.5){vec2 g=vec2(fract(t*uPN)-.5,(a-.5)*3.4);float o=length(g*vec2(1.7,1.));k=smoothstep(.5,.28,o+(n1-.5)*.3)*bodyM;vec2 v=vor(vec2(t*42.,a*17.));k=max(k,smoothstep(.27,.16,v.x)*smoothstep(.6,.72,a)*.9);}
  else if(P<5.5&&P>4.5){float x=t*uPN+sin(a*30.+n1*5.)*.42+n1*1.4;k=smoothstep(.34,.17,abs(fract(x)-.5))*smoothstep(.56,.64,a+(n1-.5)*.05);}
  else if(P<6.5&&P>5.5){float b=smoothstep(.13,.02,abs(a-.53+ed*.3))*smoothstep(.02,.12,t);c=mix(c,uAcc,b*uPA);vec2 g=vec2(t*uPN*3.2,a*uPN*1.35);vec2 v=vor(g);k=smoothstep(.27,.15,v.x)*smoothstep(.4,.62,a);ac=vec3(.012,.014,.012);}
  else if(P<7.5&&P>6.5){k=smoothstep(.5,.62,fbm(vec2(t*uPN*1.6+4.,a*2.4+vD.z*.35)))*smoothstep(.35,.6,a)*.55;}
  else if(P<8.5&&P>7.5){vec2 g=vec2(t*uPN*1.25,a*uPN*.62);g.x+=.5*mod(floor(g.y),2.);vec2 v=vor(g);k=smoothstep(.3,.16,v.x)*smoothstep(.27,.42,a)*smoothstep(.95,.8,a)*bodyM;}
  else if(P<9.5&&P>8.5){vec2 v=vor(vec2(t*uPN*1.5,a*uPN*.8));k=smoothstep(.2,.08,v.x)*step(.45,h21(floor(vec2(t*uPN*1.5,a*uPN*.8))))*smoothstep(.42,.6,a);c=mix(c,uAcc,smoothstep(.02,.0,abs(length((q-vec2(uEyeT,uEyeY+.012))*vec2(1.,1.3))-.04))*.5*step(uEyeY,vP.y));}
  else if(P<10.5&&P>9.5){k=smoothstep(.06,.0,abs(a-.5))*.35;}
  else if(P<11.5&&P>10.5){float e2=smoothstep(.42,.9,t+(n1-.5)*.1);vec2 g=vec2(t*uScale*1.25,a*uScale*.36);float r=mod(floor(g.x),2.);vec2 f=fract(g+vec2(0.,r*.5))-.5;k=smoothstep(.1,.3,f.x+abs(f.y)*.4)*e2*smoothstep(.12,.3,a);}
  else if(P<12.5&&P>11.5){k=0.;if(part>5.)c=mix(uAcc,uBack,.25);}
  else if(P>12.5&&P<13.5){k=smoothstep(.5,.8,fbm(vec2(t*60.,a*30.)))*.8+smoothstep(.45,.7,n1)*.4;c*=.7+.6*n2;}
  if(P>13.5&&P<14.5){c=mix(uBelly,uSide,smoothstep(.12,.5,a+ed));c=mix(c,uBack,smoothstep(.55,.95,a+ed)*.75);c=mix(c,c*vec3(1.12,.62,.6),smoothstep(.45,.75,fbm(vec2(t*13.,a*6.+vD.z*2.)))*.55);
   float vv=1.-abs(fbm(vec2(t*15.+n1*3.,a*7.+vD.z*5.))-.5)*2.;c=mix(c,vec3(.24,.16,.32),smoothstep(.955,.995,vv)*.42);h+=smoothstep(.9,1.,vv)*.0004;vec2 pv=vor(vec2(t*130.,a*52.));c*=.86+.2*smoothstep(.05,.35,pv.x);h+=smoothstep(.0,.3,pv.x)*.00016;c=mix(c,vec3(.42,.08,.07),smoothstep(.09,.05,vor(vec2(t*17.,a*8.+vD.z)).x)*.4);
   if(uGrin>.5){float ga=(-.42+.85*pow(clamp(t/.225,0.,1.),2.2))/3.1416+.5,d=abs(a-ga),w=.074*smoothstep(.236,.2,t);float in_=smoothstep(w+.006,w-.006,d)*step(t,.23);float rim=smoothstep(w+.034,w+.01,d)*(1.-in_)*smoothstep(.25,.23,t);c=mix(c,vec3(.55,.17,.17),rim*.85);h+=rim*.004;vec3 gum=mix(vec3(.5,.1,.12),vec3(.03,.0,.01),smoothstep(.045,.0,d));c=mix(c,gum,in_);h-=in_*.006;}}
  else if(P>14.5&&P<15.5){vec2 q3=vP.xy*3.4+vec2(uTime*.03,vD.z);float cl=smoothstep(.42,.68,fbm(q3*1.5+fbm(q3*2.+uTime*.02)*.9));c=mix(vec3(.16,.42,.88),vec3(.55,.8,1.),smoothstep(.8,.15,a));c=mix(c,vec3(1.05),cl);c+=.25*smoothstep(.3,.0,length(vP.xy-vec2(.12,.05)))*vec3(1.,.85,.6);}
  else if(P>15.5&&P<16.5){vec3 ro=vP*vec3(1.,1.,.0)*5.4,rd=normalize(-vC);rd.z=-abs(rd.z)-.05;ro.x=mod(ro.x+.9,1.8)-.9;float tf=(rd.y<0.?-1.15-ro.y:1.15-ro.y)/rd.y,tw=(rd.x<0.?-.9-ro.x:.9-ro.x)/rd.x,tt=min(abs(tf),abs(tw));vec3 p3=ro+rd*tt;float z=-p3.z-uTime*.25;
   if(abs(tf)<abs(tw))c=rd.y<0.?mix(vec3(.02),vec3(.95),mod(floor(p3.x*3.34)+floor(z*3.),2.)):vec3(.95,.9,.8)*(.6+1.8*smoothstep(.2,.15,abs(p3.x))*step(.4,fract(z*.5)));else{c=vec3(.98,.82,.42)*(.7+.12*step(.5,fract(p3.y*7.)));float dr=step(.2,fract(z*.5))*step(fract(z*.5),.62)*step(p3.y,.45);c=mix(c,vec3(.62,.2,.26),dr);}c*=1.3/(1.+tt*.2);c=mix(c,vec3(1.1,.95,.7),1.-exp(-tt*.09));c=mix(c,vec3(.03),smoothstep(.0,.0,0.)*0.);}
  else if(P>16.5&&P<17.5){vec2 g=vec2(t*11.,a*5.2*(1.+0.*n1));g.y+=.5*mod(floor(g.x),2.);vec2 i=floor(g),q2=(fract(g)-.5)*2.;float hs=h21(i+vD.z*7.);q2*=1.02+.35*hs;float r=length(q2);vec3 fc=mix(vec3(1.,.97,.9),vec3(.95,.86,.92),hs);float hd=smoothstep(.075,.045,abs(q2.y))*step(-.06,-q2.x)*step(-q2.x,.5);hd=max(hd,smoothstep(.055,.03,abs(q2.x))*step(-.06,q2.y)*step(q2.y,.72));float an=atan(q2.y,q2.x)/6.2832*12.;float tk=step(.76,r)*step(r,.88)*smoothstep(.12,.07,abs(fract(an+.5)-.5));
   vec3 cc=mix(fc,vec3(.05,.04,.08),max(hd,tk));cc=mix(cc,mix(uFin,vec3(.95,.6,.66),step(.5,fract(hs*7.)))*.9,smoothstep(.88,.92,r));float m=smoothstep(1.05,1.,r)*smoothstep(.13,.2,t);c=mix(c*(.78+.3*n1),cc,m);h+=(smoothstep(.86,.92,r)*m)*.003;}
  else if(P>17.5&&P<18.5){float w=smoothstep(.1,.9,t+(n1-.5)*.2);vec3 sk=mix(vec3(.25,.55,.95),vec3(.98,.62,.68),w);sk=mix(sk,vec3(.14,.12,.4),smoothstep(.55,1.,w)*.85);sk=mix(sk,vec3(1.,.9,.86),smoothstep(.45,.05,a)*.75);vec2 q3=vP.xy*4.+vec2(uTime*.02,vD.z*3.);float cl=smoothstep(.45,.7,fbm(q3+fbm(q3*1.7)*.8));c=mix(sk,vec3(1.02,.98,1.),cl*.85*(1.-w*.4));vec2 sg=vec2(t*70.,a*28.);float st=smoothstep(.14,.03,vor(sg).x)*step(.72,h21(floor(sg)+3.));c+=st*w*(1.-cl)*1.4;float mo=length((vec2(t,a)-vec2(.62,.68))*vec2(1.,.42));c=mix(c,vec3(1.25,1.2,1.),smoothstep(.034,.031,mo)*smoothstep(.024,.03,length((vec2(t,a)-vec2(.609,.70))*vec2(1.,.42))));}
  else if(P>18.5&&P<19.5){vec2 g=vec2(t*12.,a*5.);vec2 i=floor(g);vec2 o2=(h22(i+vD.z*3.)-.5)*.45,q2=(fract(g)-.5-o2)*vec2(1.,1.05);float an=atan(q2.y,q2.x)+h21(i)*3.,r=length(q2);float sr=mix(.1,.24,h21(i+4.))*(.72+.28*cos(an*5.));float s5=smoothstep(sr+.02,sr-.02,r)*step(.25,h21(i+9.))*smoothstep(.1,.16,t);c=mix(c,vec3(.86,.95,.6),s5);uEm=s5*vec3(.5,.95,.35)*(.75+.35*sin(uTime*1.3+h21(i)*9.))+exp(-r*7.)*step(.25,h21(i+9.))*vec3(.06,.14,.06);}
  else if(P>19.5&&P<20.5){float zz=abs(a-.42-.05*sin(t*40.+n1*9.)-(n2-.5)*.16);float pu=pow(max(0.,sin(uTime*5.-t*16.)),8.)+.7*step(.965,vn(vec2(uTime*13.,3.)));uEm=uAcc*(smoothstep(.022,.0,zz)*1.8+smoothstep(.12,.0,zz)*.25)*pu*bodyM;c=mix(c,ac,smoothstep(.03,.0,zz)*.35);}
  else if(P>20.5&&P<21.5){float x=t;float e3=.012*sin(a*7.);float b=max(max(smoothstep(.034,.028,abs(x-.25-e3)),smoothstep(.052,.046,abs(x-.55+e3-.03*(1.-abs(a-.5)*2.)))),smoothstep(.024,.019,abs(x-.86)));float bk=max(max(smoothstep(.046,.042,abs(x-.25-e3)),smoothstep(.064,.060,abs(x-.55+e3-.03*(1.-abs(a-.5)*2.)))),smoothstep(.034,.031,abs(x-.86)));c=mix(c,vec3(.01),bk);c=mix(c,vec3(1.),b);}
  else if(P>21.5&&P<22.5){float x=t*uPN*1.6-abs(a-.5)*3.;k=smoothstep(.16,.09,abs(fract(x)-.5))*bodyM*smoothstep(.92,.8,t);k=max(k*.75,smoothstep(.035,.028,abs(t-.105-.02*(a-.5))));float es=length((vec2(t,a)-vec2(.74,.8))*vec2(1.,.55));k=max(k,smoothstep(.05,.045,es));c=mix(c,vec3(1.),smoothstep(.062,.056,es));}
  else if(P>22.5&&P<23.5){k=0.;c=mix(c,mix(uAcc,vec3(1.,.72,.3),n1),smoothstep(.62,.35,abs(fract(a*4.6+t*7.)-.5)*2.+(1.-bodyM)*0.)*(1.-bodyM)*.8);c=mix(c,vec3(1.,.55,.72),smoothstep(.5,.7,n1)*bodyM*.35);}
  else if(P>24.5&&P<25.5){vec2 g=vec2(t*uPN*1.6,a*uPN*.75),f=abs(fract(g)-.5);float gr=smoothstep(.42,.46,max(f.x,f.y));c=mix(mix(uSide,uBack,h21(floor(g))*.75),uAcc,gr);h-=gr*.0025;}
  else if(P>25.5&&P<26.5){float z=h21(floor(vec2(t*96.,a*44.))+floor(uTime*14.)*vec2(3.,7.)),b=smoothstep(.12,.0,abs(fract(a+uTime*.23)-.5));c=vec3(.04+.8*z*z)+b*.3;uEm=c*.32;}
  else if(P>26.5&&P<27.5){vec3 rb=.5+.5*cos(6.2832*(vec3(a*1.15+t*.35*(1.+n1)+.05)+vec3(0.,.33,.67)));c=mix(mix(vec3(1.),rb,.75),c,1.-uPA);}
  else if(P>27.5&&P<28.5){vec2 g=vec2(t*uPN,a*uPN*.5+.25);float s=smoothstep(.22,.26,abs(fract(g.x)-.5))+smoothstep(.22,.26,abs(fract(g.y)-.5));c=mix(uBelly,uAcc,s*.5*max(uPA,.8));c*=.94+.06*step(.5,fract(t*260.))+.05*step(.5,fract(a*110.));}
  else if(P>28.5&&P<29.5){float st=vn(vec2((t+a*.5)*9.+n1*3.,(a-t*.7)*52.)),gr=vn(vec2(t*220.,a*90.));vec3 w=vec3(.97,.94,.88),cc=t<.24?vec3(1.,.72,.08):t<.5?uSide:t<.76?vec3(.3,.66,.28):uAcc;c=mix(w,cc,smoothstep(.28,.5,st)*(.55+.45*gr));float ln=min(min(abs(t-.24+.02*sin(a*17.)),abs(t-.5+.02*sin(a*13.))),abs(t-.76+.02*sin(a*15.)));c=mix(c,vec3(.1,.08,.2),smoothstep(.011,.006,ln)*smoothstep(.2,.5,gr+.25));}
  else if(P>29.5&&P<30.5){float m=fbm(vec2(t*3.+fbm(vec2(t*4.,a*3.+vD.z))*3.2,a*3.));c=mix(uSide,uBack,smoothstep(.36,.44,m));c=mix(c,uBelly,smoothstep(.5,.53,m));c=mix(c,uAcc,smoothstep(.58,.61,m));}
  else if(P>30.5&&P<31.5){vec2 g=vec2(t*uPN,(a-.6)*4.);float fx=abs(fract(g.x)-.5),in_=step(.1,t)*step(t,.93),w=smoothstep(.37,.33,fx)*smoothstep(.3,.26,abs(g.y))*in_,lt=step(.3,h21(vec2(floor(g.x),2.)));lt*=.85+.15*step(.04,fract(uTime*.7+h21(vec2(floor(g.x),5.))));c=mix(uSide,uBack,step(.72,a));c=mix(c,uAcc,smoothstep(.022,.018,abs(a-.38)));c=mix(c,vec3(.02,.025,.05),w);float man=smoothstep(.12,.1,length(vec2(fx-.02,(g.y+.12)*.8)))*step(.62,h21(vec2(floor(g.x),9.)));uEm=w*lt*vec3(1.5,1.1,.55)*(1.-man*.95);if(t<.06)uEm+=smoothstep(.05,.0,abs(a-.4))*vec3(2.,1.8,1.3);}
  else if(P>31.5&&P<32.5){k=smoothstep(.07,.035,abs(a-.58+.03*sin(t*5.)+(n2-.5)*.03))*smoothstep(.02,.1,t);}
  else if(P>32.5&&P<33.5){vec2 w=vec2(t*8.,a*4.2+vD.z*.3);float z=fbm(w+vec2(fbm(w+3.),fbm(w+9.))*.9);k=smoothstep(.2,.1,abs(fract(z*7.)-.5));}
  else if(P>33.5&&P<34.5){float b=smoothstep(.075,.045,abs(a-.62+.02*sin(t*5.)))*step(t,.8);c=mix(c,uAcc,b);uEm=uAcc*b*.55;c=mix(c,vec3(.95,.06,.1),smoothstep(.55,.5,a)*smoothstep(.2,.28,a)*smoothstep(.42,.5,t));}
  else if(P>34.5&&P<35.5){float b=smoothstep(.09,.07,abs(a-.72-.1*sin(t*5.)))*step(.13,t);b=max(b,smoothstep(.09,.07,abs(a-.5-.25*sin((t-.42)*4.)))*step(.42,t));float hole=smoothstep(.0,.06,length((vec2(t,a)-vec2(.42,.62))*vec2(1.3,1.))-.09);c=mix(c,uAcc,b*hole);}
  else if(P>40.5){vec2 e2=vec2(t,a)-vec2(uEyeT+.004,uEyeY*2.+.29);float s=smoothstep(.034,.022,length(e2*vec2(1.,.42)));float on=smoothstep(-.2,.1,sin(uTime*1.7+vD.z));c=mix(c,vec3(.9,1.,.95),s);uEm=uAcc*s*(.15+1.9*on);uEm+=uAcc*.35*smoothstep(.02,.0,abs(a-.5))*step(.2,t)*step(.6,fract(t*24.))*bodyM;}
  else if(P>39.5){float b=smoothstep(.105,.1,abs(a-.52))*step(.2,t)*step(t,.9);vec2 g=floor(vec2(t*26.,(a-.415)*28.));float ck=mod(g.x+g.y,2.);c=mix(c,mix(vec3(.02),vec3(1.),ck),b);float rf=smoothstep(.05,.045,abs(t-.45))*step(.9,a);uEm=vec3(1.,.9,.5)*rf*1.4;}
  else if(P>38.5){for(int i=0;i<3;i++){float x=.34+float(i)*.16;float d=length((vec2(t,a)-vec2(x,.55))*vec2(1.,.56));vec3 lc=i==0?vec3(1.,.08,.04):i==1?vec3(1.,.62,.05):vec3(.1,1.,.42);float ph=mod(floor(uTime*.55),3.);float on=1.-min(1.,abs(ph-(i==0?0.:i==1?2.:1.)));c=mix(c,vec3(.02),smoothstep(.068,.062,d));float s=smoothstep(.052,.044,d);c=mix(c,lc*(.12+on),s);uEm+=lc*(s*1.6+exp(-d*26.)*.5)*on;}}
  else if(P>37.5){vec2 g=vec2(t*15.,a*7.);g.x+=.5*mod(floor(g.y),2.);vec2 f=abs(fract(g)-.5);float hx=max(f.x,f.y*.86+f.x*.5);float ln=smoothstep(.40,.47,hx)*bodyM;c=mix(c,vec3(.04,.03,.02),ln);h+=(.5-hx)*.02*bodyM;float ph=smoothstep(.05,.02,length((vec2(t,a)-vec2(.07,.3))*vec2(1.,.5)));uEm=vec3(.3,1.,.6)*ph*1.2;}
  else if(P>36.5){c*=.72+.5*n1;float sc2=0.;for(int i=0;i<7;i++){float fi=float(i);vec2 o=h22(vec2(fi*3.1,vD.z*2.+7.))*vec2(.66,.5)+vec2(.2,.34);float an=1.1+fi*2.3;vec2 q4=(vec2(t,a*.5)-o*vec2(1.,.5));float l=abs(q4.x*sin(an)-q4.y*cos(an)+.02*sin(q4.x*30.+fi)),m=abs(q4.x*cos(an)+q4.y*sin(an));float w=smoothstep(.0042,.001,l)*smoothstep(.11,.05,m);sc2=max(sc2,w);}c=mix(c,uAcc,sc2*.8);h-=sc2*.003;c=mix(c,c*.72,smoothstep(.55,.8,fbm(vec2(t*26.,a*11.)))*.6);}
  else if(P>35.5){float l1=abs(length(vP.xz*vec2(1.,.82)-vec2(.12,0.))-.17),l2=abs(length(vP.xz-vec2(.16,.0))-.08),l3=abs(abs(vP.z)-.05-.25*max(0.,.3-vP.x)*.0-.02*sin(vP.x*30.));float fl=.75+.25*step(-.7,sin(uTime*19.)*sin(uTime*2.7));float g1=smoothstep(.007,.003,l1),g2=smoothstep(.007,.003,l2),g3=smoothstep(.006,.002,l3)*step(vP.x,.1);float up=smoothstep(.45,.55,a);uEm=(uAcc*(g1*2.4+exp(-l1*55.)*.5)*fl+vec3(.15,.85,1.)*(g2*2.4+exp(-l2*55.)*.45)+vec3(1.,.8,.2)*(g3*1.6+exp(-l3*70.)*.25)*step(vP.x,.1))*up;c=mix(c,vec3(1.),max(g1,g2)*up*.7);}
  else if(P>23.5){vec2 g=vec2(t*uPN,a*20.);float d2=smoothstep(.36,.2,length((fract(g)-.5)*vec2(2.6,1.)));k=d2*smoothstep(.3,.42,a)*smoothstep(.95,.85,a)*bodyM;}
  c=mix(c,ac,clamp(k*uPA,0.,1.));if(P<13.5||P>19.5)c*=.8+.4*n2;
  // 머리
  float gb=uGill+.045*(1.-pow((a-.45)/.42,2.));float head=smoothstep(gb+.004,gb-.004,t);
  if(uGill<.01||uSoft>.5)head=0.;
  c=mix(c,mix(uHead,uBelly,smoothstep(.3,.12,a)*.7),head*uHeadK);
  if(uGill<.01){}else if(uShark<.5){float gl=abs(t-gb);float gm=smoothstep(.06,.2,a)*smoothstep(.9,.78,a);if(uSoft>.5||(P>13.5&&P<14.5))gm*=.55;h-=smoothstep(.013,.0,gl)*gm*.0045;c*=1.-smoothstep(.006,.0,gl)*gm*.38;c*=1.-smoothstep(.028,.0,max(t-gb,0.))*step(gb,t)*gm*.4;{float nd=length((q-vec2(uEyeT*.5,uEyeY+.004))*vec2(1.,1.4));c*=1.-smoothstep(.0045,.0025,nd)*.8;float er=length(q-vec2(uEyeT,uEyeY));h+=smoothstep(.055,.03,er)*.002;c*=1.-.62*smoothstep(uEyR*1.32,uEyR*.98,er);h+=smoothstep(uEyR*1.9,uEyR*1.25,er)*smoothstep(uEyR*.95,uEyR*1.15,er)*.0035;float pl=vor(vec2(t*34.,a*9.)+n1).x;c*=1.-head*.14*smoothstep(.2,.6,pl);}
   float pg=uGill*.72+.03*(1.-pow((a-.42)/.4,2.));h-=smoothstep(.006,.0,abs(t-pg))*smoothstep(.12,.25,a)*smoothstep(.7,.5,a)*.0025;
   h+=(fbm3(vec2(t*60.,a*18.))-.5)*.0012*head;}
  else{for(int i=0;i<5;i++){float g=uGill-.055+float(i)*.017;float d=abs(t-g-.008*sin(a*3.));float m=smoothstep(.2,.27,a)*smoothstep(.62,.55,a);h-=smoothstep(.004,.0,d)*m*.006;c*=1.-smoothstep(.004,.0,d)*m*.7;}h+=(n2-.5)*.004;}
  // 입
  if(uMouth>.001){float my=mix(.44,.30,smoothstep(0.,uMouth,t))-(uShark>.5?.16:0.);float d=abs(a-my);float in_=smoothstep(uMouth+.004,uMouth-.004,t);float w=mix(.028*(1.-.6*t/uMouth),.056*(1.-.72*t/uMouth),uTeeth);{vec3 gum=mix(vec3(.02,.004,.006),vec3(.34,.09,.09),smoothstep(w*.45,w,d));float mk=smoothstep(w*1.12,w*.92,d)*in_;c=mix(c,gum,mk*uTeeth);}c*=1.-smoothstep(w,w*.35,d)*in_*.82*(1.-uTeeth*.6);h-=smoothstep(w*1.6,0.,d)*in_*.004;c=mix(c,uBelly*.8+uSide*.2,smoothstep(w*3.4,w*1.6,d)*smoothstep(w*1.1,w*1.7,d)*in_*.35);}
  // 꼬리로 넘어가는 자리: 살이 갈라지며 지느러미 색에 섞인다
  if(uTail>.5){float rg=.5+.5*sin(a*46.+n2*3.),e0=.982-.014*rg-.022*(1.-abs(a-.5)*2.);if(t>e0)discard;c=mix(c,mix(uFin,uBack,.35)*(.6+.4*rg),smoothstep(e0-.065,e0-.004,t)*.85);}
  // 비늘
  float sc=0.;if(uScale>1.){float asp=.46;vec2 g=vec2(t*uScale*1.25,a*uScale*asp*(uPat>10.5?.78:1.));float px=S/uScale;float vis=smoothstep(3.,9.,px)*(1.-head)*smoothstep(.97,.88,t);
    float r=floor(g.x),fx=fract(g.x);float y1=fract(g.y+.5*mod(r+1.,2.))-.5,y0=fract(g.y+.5*mod(r,2.))-.5;float d1=length(vec2(1.+fx,y1*1.75))/1.36,d0=length(vec2(fx,y0*1.75))/1.36;
    float top=step(d1,1.),d=mix(d0,d1,top);r-=top;float ed1=max(d1-1.,0.);float sd=(1.-top)*smoothstep(.22,.0,ed1);
    h+=(d*.55-smoothstep(.9,1.,d)*.35*d)*vis*.032/uScale*1.6;c*=mix(1.,(1.-.5*sd)*(1.-.45*smoothstep(.86,.99,d))*(.84+.3*d),vis);sc=d;float gv=h21(vec2(r,floor(g.y+.5*mod(r+4.,2.))));c*=mix(1.,.86+.28*gv,vis);metal*=mix(1.,.8+.4*gv,vis);}
  // 옆줄
  if(uShark<.5&&uPat<11.5&&uSoft<.5){float ly=.56+.07*smoothstep(.5,.18,t);float d=abs(a-ly);c*=1.-smoothstep(.012,.0,d)*.35*step(.25,fract(t*uScale*1.2+.3))*(1.-head);}
  if(uMetal>.8&&uScale<1.){h+=(n2-.5)*.0006;}
  // 다랑어, 참치의 노란 줄은 지느러미에
  metal*=smoothstep(.95,.7,a)*.6+.4;rough=mix(.36,.2,metal);if(uShark>.5)rough=.55;if(part>5.5){rough=.5;metal=0.;}
 }else if(part<4.5){float u=vD.x,v=vD.y,r=vD.z;float sp=step(r,0.);r=abs(r);float x=u*r;float ray=abs(fract(x)-.5)*2.;
  float br=abs(fract(x*2.)-.5)*2.;float rr=mix(ray,min(ray,br+.15),smoothstep(.35,.6,v));float line=smoothstep(.35,.95,rr);
  c=mix(uFin,mix(uFin,uBack,.5),smoothstep(.5,0.,v)*.8);c*=.5+.65*line;if(part<2.5)c=mix(c,mix(uBack,uSide,part>1.5?.45:.15)*.9,smoothstep(.2,.0,v)*.75);c=mix(c,uFin*1.25,smoothstep(.7,1.,v)*.35);
  if(uPat>1.5&&uPat<3.5||uPat>5.5&&uPat<6.5||uPat>3.5&&uPat<4.5){float d=smoothstep(.62,.75,vn(vec2(u*r*.7,v*6.)));c=mix(c,uPat>5.5?vec3(.02):uAcc,d*.6);}
  if(uFE>2.5)c=mix(c,vec3(.012),smoothstep(.6,.68,v));else if(uFE>.5&&uFE<1.5&&part<2.5){c=mix(c,vec3(.01),smoothstep(.62,.72,v));c=mix(c,vec3(1.),smoothstep(.9,.93,v));}if(uFE>1.5&&part<2.5){c=mix(c,vec3(.1,.75,.85),smoothstep(.55,.65,v)*smoothstep(.92,.86,v));}
  if(uFB>.5){float bb=smoothstep(.35,.5,abs(fract(v*5.+.15*sin(u*9.))-.5)*2.);c=mix(uFin,uAcc,bb)*(.6+.5*line);}if(uPat>23.5&&uPat<24.5&&part<1.5){vec2 g=vec2(u*26.,v*9.);c=mix(c,vec3(.01,.02,.12),smoothstep(.34,.2,vor(g).x)*.85);}
  if(uWh>.5&&part<2.5)c=mix(c,vec3(.95,.93,.88),smoothstep(.09,.03,u));if(part>2.5&&part<3.5)c=uAcc;if(part>3.5)c=uFin*1.1;
  if(uPat<.5&&uLeg<.5&&uMetal>.8&&part<1.5)c=mix(c,uAcc,.12);
  if(uShark>.5){float tip=uFE>2.5?smoothstep(.6,.68,v):0.;c=mix(uFin,vec3(.012),tip)*(.8+.4*fbm(vP.xy*60.));alpha=1.;}else{alpha=mix(.97,.5,smoothstep(.05,.9,v))*mix(.62,1.,line);if(part>3.5)alpha=1.;alpha=mix(alpha,1.,smoothstep(.22,.02,v));alpha*=1.-smoothstep(.93,1.,v)*(.35+.65*(1.-line))*step(part,2.5);}
  h=0.;rough=.4;metal*=.3;spec=.55;tl=.6;if(uShark>.5)tl=0.;
  if(uSoft>.5){alpha=max(alpha,.86);tl=.35;}
 }else if(part<5.5){c=vD.z>.5&&uSoft>.5?vec3(.95):mix(uBack,uSide,.4);if(vD.z>1.5){c=uAcc;uEm=uAcc*(1.7+.5*sin(uTime*2.3));}rough=.5;metal=0.;}
 else if(part>7.5&&part<8.5){ // 사람 눈
  vec3 A=normalize(vA),B=normalize(vB),C=normalize(vC);vec3 Cp=C-A*dot(C,A);float cl=length(Cp);Cp*=min(1.,.52/max(cl,1e-3));float jx=sin(floor(uTime*(1.4+fract(vD.z*.31)))*7.3+vD.z*5.);vec3 up=normalize(vec3(0.,1.,0.)-A*A.y+vec3(1e-4)),sd=cross(A,up);Cp+=(sd*jx+up*fract(jx*7.))*.06;vec3 g=normalize(A+Cp);
  float d=acos(clamp(dot(B,g),-1.,1.)),x=dot(B,sd),y=dot(B,up);vec3 tg=B-g*dot(B,g);float an=atan(dot(tg,up),dot(tg,sd));
  vec3 wh=vec3(.93,.88,.82);float vv=1.-abs(fbm(vec2(an*3.5+vD.z,d*3.5))-.5)*2.;wh=mix(wh,vec3(.75,.1,.08),smoothstep(.94,.99,vv)*smoothstep(.35,.95,d)*.8);wh=mix(wh,vec3(.85,.45,.4),smoothstep(.7,1.25,d)*.55);
  float hu=fract(vD.z*.618);vec3 ir=hu<.45?vec3(.2,.1,.035):hu<.75?vec3(.16,.28,.36):hu<.93?vec3(.2,.27,.12):vec3(.5,.42,.05);float fi=.55+.9*vn(vec2(an*11.,d*9.))*vn(vec2(an*26.,1.));ir*=fi;ir=mix(ir,ir*.25,smoothstep(.34,.46,d));float pu=.17+.05*sin(uTime*.9+vD.z);ir=mix(vec3(.004),ir,smoothstep(pu-.015,pu+.02,d));c=mix(ir,wh,smoothstep(.43,.48,d));
  float bk=fract(uTime*(.13+.1*fract(vD.z*.73))+vD.z*.37);float op=(1.-smoothstep(.02,.0,abs(bk-.5)-.012))*uLid;float w=sqrt(max(0.,1.-x*x*1.35));float ul=.66*op*w-.05,ll=-.46*op*w-.05;float ey=max(y-ul,ll-y);float lid=smoothstep(-.012,.012,ey);
  c*=1.-.55*smoothstep(-.22,.0,y-ul)*(1.-lid);vec3 sk=mix(uSide,uBack,smoothstep(.0,.8,y)*.5);sk=mix(sk,vec3(.55,.2,.2),smoothstep(.16,.0,ey)*.7);sk*=.75+.35*vn(vP.xy*160.);sk*=1.-.45*smoothstep(.05,.0,abs(y-ul-.2*w))*step(0.,y);c=mix(c,sk,lid);c=mix(c,vec3(.03,.01,.01),smoothstep(.035,.012,abs(y-ul))*.85*step(.02,w));rough=mix(.05,.42,lid);spec=mix(2.6,1.,lid);metal=0.;}
 else if(part>8.5&&part<9.5){ // 입
  float u=vD.x,v=vD.y,e=sqrt(max(0.,1.-u*u));float s=sin(uTime*(3.+fract(vD.z*.4)*3.)+vD.z*4.)*.5+.5;s*=smoothstep(.25,.6,vn(vec2(uTime*.7+vD.z*9.,2.)));float gp=(.03+.17*s)*pow(e,.6)*step(abs(u),.86);float cp=v+.02*sin(u*3.1);float up=.16+.34*e*(1.-.28*exp(-u*u*40.)),dnn=-.12-.42*e;float lp=smoothstep(up+.05,up-.02,v)*smoothstep(dnn-.05,dnn+.02,v)*smoothstep(1.,.93,abs(u));
  vec3 sk=mix(uSide,uBelly,.35)*(.8+.3*vn(vP.xy*150.));vec3 lc=mix(vec3(.52,.13,.14),vec3(.72,.3,.28),vn(vec2(u*26.,v*3.))*.7+.2);h=vn(vec2(u*30.,v*2.5+floor(v+1.)*3.))*.0012*lp;c=mix(sk,lc,lp*.92);float in_=smoothstep(gp,gp-.03,abs(cp));vec3 mo=vec3(.05,.005,.01);float tx=u*7.;float tee=smoothstep(.0,.1,.5-abs(fract(tx)-.5))*step(gp*.0+.0,cp+gp*.45)*step(abs(u),.7);mo=mix(mo,vec3(.86,.8,.64)*(.6+.4*fract(tx)),tee*step(-gp*.35,cp));c=mix(c,mo,in_);c*=1.-.5*smoothstep(gp+.06,gp,abs(cp))*(1.-in_);rough=mix(.5,.2,max(lp,in_));spec=mix(1.,1.6,lp);metal=0.;alpha=smoothstep(1.,.86,max(abs(u),abs(v)));}
 else if(part>9.5&&part<10.5){if(vD.z<.5){c=mix(vec3(.72,.62,.42),vec3(.95,.92,.82),vD.x);rough=.2;metal=0.;}else{float y=vD.x*.5+.5;c=mix(vec3(.88,.82,.66),vec3(.66,.5,.26),smoothstep(.55,1.05,y)+.35*vn(vP.xy*190.));if(vD.z>1.5){c=vec3(.95,.62,.16);metal=1.;}rough=.18;spec=1.5;if(vD.z<1.5)metal=0.;}}
 else if(part>10.5){float u=vD.x,an=vD.y;float top=sin(an);c=mix(uSide,uBelly,.35);c=mix(c,vec3(.72,.33,.3),.18+.3*smoothstep(.75,1.,u)*step(part,11.5)+.15*vn(vP.xy*70.));float vv=1.-abs(fbm(vP.xz*46.+vP.y*30.+vD.z)-.5)*2.;c=mix(c,vec3(.3,.24,.42),smoothstep(.95,1.,vv)*.28);h=(vn(vP.xy*330.)+vn(vP.zy*330.))*.0005;
  if(part<11.5){for(int i=0;i<2;i++){float ju=i==0?.4:.73;float d=abs(u-ju)/.05;float wr=smoothstep(1.,.2,d)*step(0.,top)*abs(sin((u-ju)*300.));h+=wr*.0011;c=mix(c,c*vec3(.86,.55,.52),smoothstep(1.2,.0,d)*.55*(.5+.5*wr));}
   float nx=cos(an)/.72,nu=(u-.905)/.082;float nl=smoothstep(1.04,.96,pow(abs(nx),3.)+pow(abs(nu),4.))*step(.25,top);vec3 nc=mix(vec3(.84,.55,.48),vec3(.95,.78,.7),smoothstep(-.6,.6,nu));nc=mix(nc,vec3(.92,.88,.76),smoothstep(.45,.6,nu));nc=mix(nc,vec3(.16,.11,.07),smoothstep(.82,1.,nu)*.8);nc=mix(nc,vec3(.98,.88,.84),smoothstep(-.55,-.75,nu)*.7);h+=nl*.0016;c=mix(c,nc,nl);rough=mix(.46,.16,nl);spec=mix(1.,1.7,nl);}
  else rough=.46;metal=0.;}
 else{float r=vD.x;float an=vD.y;float iris=smoothstep(.25,.28,r)*smoothstep(.76,.7,r);float fi=.65+.5*vn(vec2(an*9.,r*7.))*vn(vec2(an*3.,1.));
  vec3 ic=mix(vec3(.6,.36,.07),uSide*.6,.3);if(uShark>.5)ic=vec3(.25,.35,.34);c=mix(vec3(.004),ic*fi*(1.-.55*smoothstep(.55,.74,r)),iris);c=mix(c,uBack*.35,smoothstep(.72,.8,r));c=mix(c,ic*1.4,smoothstep(.03,.0,abs(r-.29))*.7);rough=.06;metal=0.;spec=2.4;if(uSoft>.5){if(uLeg>.5){vec2 q=vec2(cos(an),sin(an))*r;c=mix(vec3(.015,.012,.07),mix(vec3(.32,.2,.75),vec3(1.,.55,.72),smoothstep(.3,.72,r)),smoothstep(.12,.7,r));vec2 g=q*13.;uEm+=smoothstep(.2,.03,vor(g).x)*step(.45,h21(floor(g)))*vec3(1.,.95,.75)*.9*smoothstep(.75,.6,r);c=mix(c,vec3(1.),smoothstep(.76,.8,r));}else c=mix(vec3(.02),vec3(.97),smoothstep(.5,.54,r));}if(uLid<.999){float y=sin(vD.y)*r,ld=smoothstep(-.03,.03,abs(y)-uLid*.95*sqrt(max(0.,1.-r*r*cos(vD.y)*cos(vD.y))));vec3 sk=mix(uSide,uBack,.35);sk*=1.-.6*smoothstep(.09,.02,abs(abs(y)-uLid*.95*sqrt(max(0.,1.-r*r*cos(vD.y)*cos(vD.y)))));c=mix(c,sk,ld);uEm*=1.-ld;rough=mix(rough,.5,ld);spec=mix(spec,.8,ld);}}
 if(part<6.5||part>8.5)N=bump(N,h);if(uSoft>.5&&part<6.5){rough=max(rough,.42);}
 float nv=max(dot(N,V),0.001),nk=dot(N,uKey);vec3 H=normalize(uKey+V),H2=normalize(uRim+V);
 vec3 ir=.5+.5*cos(6.2831*(nv*1.25+vP.x*.9+vP.y*2.6+vec3(0.,.33,.67)));
 c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,part<6.5?.9:.9);vec3 base=c;vec3 lit=mix(uAmbB,uAmb,N.y*.5+.5)*1.25+uKeyC*(max(nk,0.)*.62+.07*max(nk*.5+.5,0.))+uRimC*max(dot(N,uRim),0.)*.75;
 lit+=tl*(uKeyC*max(-nk,0.)*.8+uRimC*max(-dot(N,uRim),0.)*.8);
 vec3 F0=mix(vec3(.04),mix(base,vec3(dot(base,vec3(.33))),.25)*1.05,metal);vec3 F=F0+(1.-F0)*pow(1.-nv,5.)*.7;
 vec3 r=reflect(-V,N);vec3 e=env(normalize(r+vec3(0.,.02,0.)));
 float a2=rough*rough;a2*=a2;float nh=max(dot(N,H),0.),D=a2/(3.1416*pow(nh*nh*(a2-1.)+1.,2.));float nh2=max(dot(N,H2),0.),D2=a2/(3.1416*pow(nh2*nh2*(a2-1.)+1.,2.));
 vec3 o=base*lit*(1.-metal*.62)+e*F*(1.-rough*.55)*spec+(uKeyC*min(D,18.)*max(nk,0.)*.26+uRimC*min(D2,18.)*.12)*F*spec*2.2;
 o+=(ir-.5)*uIrid*pow(1.-abs(nv-.55),2.)*(.2+.8*metal)*.34*lit*(part<.5?1.:.3);
 // 물기 막
 float wet=pow(max(dot(normalize(N+.12*vec3(vn(vP.xy*120.)-.5)),H),0.),240.);o+=uKeyC*wet*.9*spec*(1.-uUnder);
 if(uUnder>0.){float f=smoothstep(.0,.35,-vW.y+.02);float gl=step(.01,uGlow.g);vec3 sil=mix(uDeep*.22,uShal*1.5+uAmb*.10,uLite);vec3 tn=o*vec3(.42,.6,.6);o=mix(tn,sil+tn*.16,f*uUnder*(1.-uClr));o+=uGlow*(pow(1.-nv,1.6)*.5+.05)*f;float D=length(cameraPosition-vW);alpha*=mix(1.,(part>.5&&part<5.?.34:.66)*mix(1.,.5,smoothstep(12.,26.,D)),f*uUnder);}
 o+=uEm;if(uSoft>.5&&part<.5)o+=base*pow(1.-nv,2.5)*.35;
 if(uDk>0.){vec3 dv=vW-cameraPosition;float l=length(dv);o*=1.+uCaus*causL(vW)*max(N.y*.7+.3,0.);o=mix(o,deepCol(dv/l),1.-exp(-l*uDk));}
 o*=uShade;gl_FragColor=vec4(o,alpha);}`;
function fishMesh(f,under){
  const h=f.head||f.back;const u={uPh:{value:rnd(9)},uAm:{value:.05},uK:{value:f.k*.55},uBend:{value:0},uFl:{value:1},uBack:{value:col(f.back)},uSide:{value:col(f.side)},uBelly:{value:col(f.belly)},uFin:{value:col(f.fin)},uAcc:{value:col(f.acc)},uHead:{value:col(h)},uHeadK:{value:f.head?1:.0},
   uPat:{value:f.pat},uPN:{value:f.patN},uPA:{value:f.patA},uScale:{value:f.scale},uMetal:{value:f.metal},uIrid:{value:f.irid},uMouth:{value:f.mouth},uGill:{value:f.gill},uEyeT:{value:f.eye[0]},uEyeY:{value:f.eye[1]},uUnder:{value:under?1:0},uLeg:{value:f.legend?1:0},uWh:{value:f.wh?1:0},uShark:{value:f.shark?1:0},uShade:{value:1},uLid:{value:f.sleep?0:1},uTail:{value:f.tail?1:0},uEyR:{value:f.eye[2]*1.45*.74},uTeeth:{value:f.teeth?1:0},uSoft:{value:f.soft?1:0},uGrin:{value:f.hum&&f.hum.grin?1:0},uFE:{value:f.finEdge||0},uFB:{value:f.finBand||0},uDk:{value:0},uCaus:{value:0},uClr:{value:G.place&&G.place.bed?.55:0},...DU,uLite:{value:G.place&&G.place.id==='ice'?1:0},
   uKey:{value:new V3(-.45,.62,.64).normalize()},uKeyC:{value:col('#fff')},uRim:{value:new V3(.7,.35,-.6).normalize()},uRimC:{value:col('#fff')}};
  if(under){u.uKey.value=U.uSun.value;u.uKeyC.value=U.uSunC.value.clone().multiplyScalar(U.uSunI.value*.6+.35);u.uRim.value.set(.2,.9,.3).normalize();u.uRimC.value=U.uAmb.value.clone().multiplyScalar(2.2).add(U.uGlow.value.clone().multiplyScalar(.5))}
  const m=new THREE.Mesh(fishGeo(f),mat(FISH_VS,FISH_FS,u,{side:THREE.DoubleSide,transparent:true}));m.frustumCulled=false;m.u=u;m.f=f;if(under){m.layers.set(1);m.renderOrder=7}return m;
}
/* 화면 가득 보여 주기: 비스듬히 매달린 모습 */
const heroRoot=new THREE.Group();G.hero.add(heroRoot);
G.hero.add(new THREE.DirectionalLight('#fff',2.4).translateX(-2).translateY(3).translateZ(3));
const heroRimL=new THREE.DirectionalLight('#fff',2);heroRimL.position.set(3,1.5,-2.5);G.hero.add(heroRimL,new THREE.HemisphereLight('#cfe0ee','#20262c',1.2));
let heroM=null;
const heroSize=f=>{const g=fishGeo(f);if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox;return[b.max.x-b.min.x,f.flat?(b.max.z-b.min.z)*.9:b.max.y-b.min.y]};
function heroFish(f,flat){
  if(heroM){heroRoot.remove(heroM);if(heroM.u)heroM.material.dispose()}
  const m=heroM=fishMesh(f,false);m.u.uAm.value=.012;m.u.uKeyC.value.set('#fff4e4').multiplyScalar(1.75);m.u.uRimC.value.copy(U.uSunC.value).lerp(col('#ffffff'),.3).multiplyScalar(1.5);
  heroRoot.add(m);const long=f.prof===P.ribbon||f.oar;m.scale.setScalar(flat?1.9:long?1.62:f.id==='worker'?1.22:f.legend&&f.bill?1.3:f.prof===P.deep||f.prof===P.mahi||f.prof===P.disc?1.36:f.prof===P.ball?1.15:f.prof===P.carp?1.45:1.55);if(f.n2){const [bw,bh]=heroSize(f);m.scale.setScalar(Math.min(1.55,1.86/bw,.9/bh))}heroRoot.userData={flat,f};return m;
}
G.view=(i,rot=0,tilt=1.02)=>{const m=heroFish(FISH[i]);heroRoot.rotation.set(0,0,0);m.rotation.set(0,0,0);heroRoot.rotation.z=tilt;m.rotation.x=rot;post.uHero.value=1;post.uBlur.value=1;post.uDim.value=.5;renderFrame()};
