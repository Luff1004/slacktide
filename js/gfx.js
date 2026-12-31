// 렌더러, 하늘, 물, 후처리
'use strict';
const V3 = THREE.Vector3, V2 = THREE.Vector2, V4 = THREE.Vector4;
const col = h => new THREE.Color(h);
const clamp = (x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t;
const smooth = (a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const damp = (a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
const rnd = (a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const dirOf = (az,el)=>{az*=Math.PI/180;el*=Math.PI/180;return new V3(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el))};

const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
vec2 h22(vec2 p){float n=h21(p);return vec2(n,h21(p+n+7.1));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
const mat2 M2=mat2(1.6,1.2,-1.2,1.6);
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=M2*p;a*=.5;}return s;}
float fbm3(vec2 p){float a=.55,s=0.;for(int i=0;i<3;i++){s+=a*vn(p);p=M2*p;a*=.5;}return s;}
`;
// 모든 셰이더가 같은 빛을 쓴다
const U = {
  uTime:{value:0}, uSun:{value:new V3(0,.1,-1)}, uSunC:{value:col('#fff')}, uSunI:{value:1},
  uZen:{value:col('#000')}, uMid:{value:col('#000')}, uHor:{value:col('#000')},
  uFog:{value:col('#000')}, uFogD:{value:.004}, uMist:{value:0},
  uAmb:{value:col('#000')}, uAmbB:{value:col('#000')}, uDeep:{value:col('#000')}, uShal:{value:col('#000')},
  uSky:{value:null}, uGlow:{value:col('#000')}, uAmp:{value:.02}, uWind:{value:1},
};
const LIGHT = `
uniform float uTime,uSunI,uFogD,uMist,uAmp;uniform vec3 uSun,uSunC,uZen,uMid,uHor,uFog,uAmb,uAmbB,uDeep,uShal,uGlow;uniform sampler2D uSky;
vec3 skyTex(vec3 d){float e=asin(clamp(d.y,0.,1.))/1.5707963;return texture2D(uSky,vec2(atan(d.x,-d.z)/6.2831853+.5,sqrt(e))).rgb;}
vec3 fogC(vec3 v){float s=max(dot(v,uSun),0.);return uFog+uSunC*uSunI*(pow(s,10.)*.16+pow(s,90.)*.22);}
vec3 fogIt(vec3 c,vec3 wp){vec3 d=wp-cameraPosition;float l=length(d);vec3 v=d/l;
 float f=1.-exp(-l*uFogD);float low=exp(-max(wp.y,0.)*.085);f=max(f,(1.-exp(-l*uFogD*3.2))*low*uMist);
 return mix(c,fogC(v),clamp(f,0.,1.));}
`;
const WAVE = `
float wave(vec2 p){float t=uTime;return uAmp*(sin(p.x*.45+t*1.1)*.5+sin(p.y*.6-t*.9+p.x*.2)*.35+sin((p.x+p.y)*1.1+t*1.7)*.15);}
`;
const waveY = (x,z)=>{const t=U.uTime.value;return U.uAmp.value*(Math.sin(x*.45+t*1.1)*.5+Math.sin(z*.6-t*.9+x*.2)*.35+Math.sin((x+z)*1.1+t*1.7)*.15)};
const mat = (vs,fs,un={},o={})=>new THREE.ShaderMaterial(Object.assign({uniforms:Object.assign({},U,un),vertexShader:vs,fragmentShader:NOISE+LIGHT+fs},o));

// 물속 컷신 공통: 보는 방향의 물빛
const DU={uDA:{value:col('#2a6a78')},uDB:{value:col('#0a2a36')},uDC:{value:col('#02080c')},uDS:{value:col('#bfe8e8')},uDL:{value:new V3(.1,1,-.2).normalize()},uDR:{value:1},uDT:{value:0}};
const DEEP=`uniform vec3 uDA,uDB,uDC,uDS,uDL;uniform float uDR,uDT;
vec3 deepCol(vec3 d){float y=d.y;vec3 c=mix(uDB,uDA,smoothstep(-.05,.75,y));c=mix(uDC,c,smoothstep(-.75,.12,y));float s=max(dot(d,uDL),0.);c+=uDS*(pow(s,5.)*.22+pow(s,40.)*.5)*uDR;return c;}
float causL(vec3 p){vec2 q=p.xz*1.5+p.y*.35;float a=1.-abs(vn(q+uDT*.5)-vn(q*1.27-uDT*.42+7.))*3.2;float b=1.-abs(vn(q*1.9-uDT*.35)-vn(q*2.1+uDT*.4+3.))*3.2;return pow(max(a,0.),3.)*.9+pow(max(b,0.),3.)*.6;}`;
const G = window.G = { canvas:document.getElementById('gl') };
const R = G.renderer = new THREE.WebGLRenderer({canvas:G.canvas,antialias:false,powerPreference:'high-performance',alpha:false});
R.autoClear=false; R.shadowMap.enabled=false; R.toneMapping=THREE.NoToneMapping;
R.getContext().getExtension('EXT_color_buffer_half_float');
const HF = {type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};
G.scene=new THREE.Scene(); G.hero=new THREE.Scene();
G.cam=new THREE.PerspectiveCamera(62,.5,.05,1400); G.cam.rotation.order='YXZ';
G.hcam=new THREE.PerspectiveCamera(30,.5,.1,50); G.hcam.position.set(0,0,5);
G.sun=new THREE.DirectionalLight('#fff',1); G.hemi=new THREE.HemisphereLight('#fff','#222',1);
G.scene.add(G.sun,G.sun.target,G.hemi);

/* 전체 화면 패스 */
const fsq=(()=>{const c=new THREE.OrthographicCamera(-1,1,1,-1,0,1),s=new THREE.Scene(),m=new THREE.Mesh(new THREE.PlaneGeometry(2,2));m.frustumCulled=false;s.add(m);
 return (mt,target,clear)=>{m.material=mt;R.setRenderTarget(target);if(clear)R.clear();R.render(s,c)}})();
const FV='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const pass=(fs,un)=>new THREE.ShaderMaterial({uniforms:un,vertexShader:FV,fragmentShader:'varying vec2 vUv;'+fs,depthTest:false,depthWrite:false});

/* ---------- 하늘 굽기 ---------- */
const skyRT=new THREE.WebGLRenderTarget(2048,1024,{...HF,depthBuffer:false}); skyRT.texture.wrapS=THREE.RepeatWrapping; U.uSky.value=skyRT.texture;
const skyU={uCl:{value:col('#fff')},uCd:{value:col('#000')},uCov:{value:.5},uCs:{value:1},uSeed:{value:0}};
const skyBake=new THREE.ShaderMaterial({uniforms:Object.assign({},U,skyU,{uSky:{value:null}}),vertexShader:FV,depthTest:false,depthWrite:false,fragmentShader:NOISE+`
varying vec2 vUv;uniform vec3 uSun,uSunC,uZen,uMid,uHor,uCl,uCd;uniform float uSunI,uCov,uCs,uSeed;
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<7;i++){s+=a*vn(p);p=M2*p;a*=.5;}return s;}
float dens(vec2 p){p+=uSeed;vec2 w=vec2(fbm(p*.6+3.),fbm(p*.6+9.));float n=fb(p*vec2(.8,1.25)+w*1.5);return smoothstep(1.-uCov,1.-uCov+.3,n);}
void main(){float az=(vUv.x-.5)*6.2831853,el=vUv.y*vUv.y*1.5707963;vec3 d=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el));
 float h=d.y;vec3 c=mix(uHor,uMid,smoothstep(0.,.2,h));c=mix(c,uZen,smoothstep(.1,.72,h));
 float s=max(dot(d,uSun),0.);vec3 S=uSunC*uSunI;
 c+=S*(pow(s,5.)*.1*exp(-h*3.)+pow(s,36.)*.16+pow(s,300.)*.5);
 vec2 p=d.xz/(h+.13)*uCs;float a=dens(p);
 vec2 L=normalize(uSun.xz)*.09;float o=0.;for(int i=1;i<6;i++)o+=dens(p+L*float(i)*float(i)*.45);
 float lit=exp(-o*.55);
 vec3 cc=mix(uCd,uCl,lit*.85+.15*a);
 cc+=S*(pow(s,10.)*.55*lit+pow(s,60.)*1.3*(1.-a*.7));
 float hz=smoothstep(.0,.12,h);cc=mix(mix(c,cc,.55),cc,hz);
 c=mix(c,cc,a*.94*smoothstep(.004,.05,h)*(1.-.35*smoothstep(.5,1.,h)));
 // 높은 새털구름
 float ci=fbm(vec2(p.x*.5+p.y*.2,p.y*2.6)*.8+40.);c+=(uCl*.16+S*pow(s,8.)*.2)*smoothstep(.5,.85,ci)*hz*(1.-a);
 gl_FragColor=vec4(c,1.);}`});
const domeFS=(P)=>`varying vec3 vD;uniform float uHide;
${P.aurora?`
float tri(float x){return abs(fract(x)-.5);}
vec3 aur(vec3 d){vec3 o=vec3(0.);float prev=0.;float jt=h21(gl_FragCoord.xy+fract(uTime)*7.);for(int i=0;i<18;i++){float h=.75+(float(i)+jt)*.055;vec2 p=d.xz/(d.y+.16)*h*1.25;
 float t=uTime*.018;float w=fbm3(p*.55+vec2(t,-t*.6))*2.2;float b=abs(sin(p.x*.9+p.y*.55+w*2.1+t*3.));
 float band=pow(1.-b,11.)*(.65+.95*smoothstep(.3,.7,vn(p*.5+t)));float ray=.35+.65*vn(vec2(p.x*17.+w*9.,t*9.));float f=band*ray;float k=float(i)/18.;
 prev=mix(prev,f,.45);o+=prev*exp(-k*2.6)*mix(vec3(.05,1.,.42),vec3(.42,.12,1.),smoothstep(.15,.8,k));}
 return o*.27*smoothstep(.02,.22,d.y);}`:''}
void main(){vec3 d=normalize(vD);vec3 c=skyTex(d);float s=max(dot(d,uSun),0.);
${P.stars?`{float lum=dot(c,vec3(.3,.6,.1));vec2 q=vec2(atan(d.x,-d.z),asin(d.y))*88.;vec2 i=floor(q),f=fract(q)-.5;float r=h21(i);vec2 o=(h22(i)-.5)*.7;
 float tw=.7+.3*sin(uTime*(1.+r*4.)+r*60.);float st=smoothstep(.06+.09*fract(r*91.),.0,length(f-o))*step(.6,r)*pow(fract(r*37.),5.)*tw;
 float mw=fbm(vec2(d.x*2.-d.y*1.4,d.y*1.8+d.x)*2.2);float band=exp(-pow((d.x*.8+d.y*.55-.42)*3.4,2.));
 c+=(st*2.6*mix(vec3(.7,.85,1.),vec3(1.,.85,.7),fract(r*13.))+band*mw*mw*vec3(.11,.13,.24)*${P.moon?'.6':'1.'})*smoothstep(.02,.25,d.y)*exp(-lum*7.);}`:''}
${P.moon?`{vec3 X=normalize(cross(uSun,vec3(0,1,0))),Y=cross(X,uSun);vec2 m=vec2(dot(d,X),dot(d,Y))/.048;float r=length(m);
 if(r<1.05&&dot(d,uSun)>0.){float z=sqrt(max(1.-r*r,0.));float cr=fbm(m*2.2+5.)*.6+fbm(m*6.)*.4;float sea=smoothstep(.42,.62,fbm(m*1.4+11.));
 vec3 mc=mix(vec3(1.),vec3(.52,.56,.66),sea*.75)*(.72+cr*.5)*(.55+.45*z);c=mix(c,mc*vec3(1.,.98,.92)*2.3,smoothstep(1.03,.97,r));}
 c+=vec3(.35,.45,.7)*(pow(s,700.)*.35+pow(s,60.)*.1);}`:P.stars||P.nosun?'':`c+=uSunC*uSunI*(smoothstep(.99955,.99985,s)*9.+pow(s,1800.)*1.2);`}
${P.aurora?'c+=aur(d);':''}
${P.eye?`{ // 구름 속의 눈. 가끔 뜬다
 vec3 ed=normalize(vec3(-.12,.36,-1.));vec3 X=normalize(cross(ed,vec3(0,1,0))),Y=cross(X,ed);vec2 e=vec2(dot(d,X),dot(d,Y))/.155;if(dot(d,ed)>.8&&abs(e.x)<1.25&&abs(e.y)<.9){float n=fbm(e*3.+uTime*.02)-.5;e+=n*.06;float cy=mod(uTime,34.);float op=smoothstep(15.,17.5,cy)*smoothstep(28.,25.5,cy);float bl=1.-smoothstep(.0,.07,abs(cy-21.));op*=1.-.95*(1.-smoothstep(0.,.12,abs(cy-21.)));
  float w=max(1.-e.x*e.x,0.);float up=w*.52*op,lo=-w*.34*op-.05*w;float in_=smoothstep(-.03,.03,min(up-e.y,e.y-lo));vec3 V=vec3(1.);float r=length(e-vec2(.06*sin(uTime*.3),.03));vec3 ir=mix(uZen*.55,uMid,smoothstep(.0,.3,r));ir=mix(vec3(.05,.07,.16),ir,smoothstep(.10,.13,r));V=mix(ir,vec3(1.02,1.,1.03),smoothstep(.29,.32,r));V+=smoothstep(.06,.02,length(e-vec2(-.05,.11)))*1.;
  float k=smoothstep(1.2,.9,abs(e.x));c=mix(c,V*.98,in_*.72*k);float ln=smoothstep(.05,.0,abs(e.y-up))+.5*smoothstep(.035,.0,abs(e.y-lo))+.4*smoothstep(.06,0.,abs(e.y-up-.13*w));c=mix(c,uZen*.8,ln*.38*k*step(.02,w));}}`:''}
 c=mix(c,fogC(d),exp(-max(d.y,0.)*26.)*.5);if(d.y<0.)c=mix(c,uDeep*.4,smoothstep(0.,-.012,d.y));
 gl_FragColor=vec4(c,1.);}`;
let pm=null;
function bakeSky(P){
  U.uSun.value.copy(dirOf(...P.sun)); U.uSunC.value.set(P.sunC); U.uSunI.value=P.sunI;
  for(const [u,k] of [['uZen','zen'],['uMid','mid'],['uHor','hor'],['uFog','fog'],['uAmb','amb'],['uAmbB','ambB'],['uDeep','deep'],['uShal','shal']]) U[u].value.set(P[k]);
  U.uFogD.value=P.fogD; U.uMist.value=P.mist; U.uAmp.value=P.amp; waterU.uBed.value=P.bed||0; waterU.uWeed.value=P.weed||0; waterU.uClear.value=P.clear||1; waterU.uRough.value=P.rough*1.0; post.uFx.value=P.fx||0; U.uGlow.value.set(P.glow||'#000');
  skyU.uCl.value.set(P.cLit); skyU.uCd.value.set(P.cDark); skyU.uCov.value=P.cov; skyU.uCs.value=P.cs; skyU.uSeed.value=P.id.length*7.3;
  fsq(skyBake,skyRT);
  G.sun.color.set(P.sunC); G.sun.intensity=P.sunI*1.1; G.sun.position.copy(U.uSun.value).multiplyScalar(50);
  G.hemi.color.set(P.amb); G.hemi.groundColor.set(P.ambB); G.hemi.intensity=2.1;
}
function makeDome(P){
  const m=new THREE.Mesh(new THREE.SphereGeometry(1100,48,32),mat('varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=p;}',domeFS(P),{uHide:{value:0}},{side:THREE.BackSide,depthWrite:false}));
  m.renderOrder=-100; m.frustumCulled=false; return m;
}
function makeEnv(){ // 금속 재질용 환경광
  const s=new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(10,32,24),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:U,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:NOISE+LIGHT+'varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=d.y>0.?skyTex(d):mix(uHor,uDeep,smoothstep(0.,.25,-d.y));c+=smoothstep(.72,.98,dot(d,normalize(vec3(-.6,.7,.5))))*(uAmb*2.+.5);gl_FragColor=vec4(c,1.);}'})));
  if(!pm)pm=new THREE.PMREMGenerator(R); const rt=pm.fromScene(s,.02,.1,50);
  if(G.envRT)G.envRT.dispose(); G.envRT=rt; G.scene.environment=rt.texture; G.hero.environment=rt.texture;
}

/* ---------- 물 ---------- */
const N_RIP=14;
const ripples=Array.from({length:N_RIP},()=>new V4(0,0,-99,0)); let ripI=0;
function ripple(x,z,a=1){ripples[ripI].set(x,z,U.uTime.value,a);ripI=(ripI+1)%N_RIP}
const nrmTex=(()=>{ // 이어지는 물결 노멀
  const rt=new THREE.WebGLRenderTarget(512,512,{minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,depthBuffer:false,type:THREE.HalfFloatType});
  rt.texture.anisotropy=8;
  fsq(pass(`float w(vec2 p){float h=0.;for(int i=0;i<44;i++){float f=float(i);float a=fract(sin(f*12.9898)*43758.5)*6.2831;float k=2.+floor(pow(f,1.12)*.55);
   vec2 q=floor(vec2(cos(a),sin(a))*k+.5);float l=length(q)+.001;h+=pow(.5+.5*sin(dot(q,p)*6.28318+f*2.4),2.2)/pow(l,1.35);}return h;}
   void main(){float e=1./512.;float a=w(vUv),b=w(vUv+vec2(e,0)),c=w(vUv+vec2(0,e));gl_FragColor=vec4((a-b)/e*.05,(a-c)/e*.05,a,1.);}`,{}),rt);
  return rt.texture;
})();
const reflRT=new THREE.WebGLRenderTarget(512,1024,{...HF,samples:0});
const waterU={uN:{value:nrmTex},uRefl:{value:reflRT.texture},uRM:{value:new THREE.Matrix4()},uRip:{value:ripples},uRough:{value:1},uBed:{value:0},uWeed:{value:0},uClear:{value:1},uBul:{value:new V4()}};
const water=new THREE.Mesh((()=>{
  const g=new THREE.BufferGeometry(),pos=[],ix=[],NR=110,NA=150;
  for(let i=0;i<NR;i++){const r=1.2*Math.pow(1100/1.2,i/(NR-1));for(let j=0;j<=NA;j++){const a=(j/NA-.5)*3.9;pos.push(Math.sin(a)*r,0,-Math.cos(a)*r+1)}}
  for(let i=0;i<NR-1;i++)for(let j=0;j<NA;j++){const a=i*(NA+1)+j,b=a+NA+1;ix.push(a,a+1,b,b,a+1,b+1)}
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);return g})(),
 mat(`uniform vec4 uBul;uniform mat4 uRM;uniform float uTime,uAmp;varying vec3 vW;varying vec4 vR;${WAVE}
 void main(){vec3 p=position;float far=length(p.xz);p.y=wave(p.xz)*smoothstep(260.,40.,far);{vec2 d=p.xz-uBul.xy;p.y+=uBul.z*exp(-dot(d,d)/(uBul.w*uBul.w));}vW=p;vR=uRM*vec4(p.x,p.y*.25,p.z,1.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,`
 varying vec3 vW;varying vec4 vR;uniform sampler2D uN,uRefl;uniform vec4 uRip[${N_RIP}];uniform vec4 uBul;uniform float uRough,uBed,uWeed,uClear;
 float vor1(vec2 p){vec2 i=floor(p),f=fract(p);float d=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 r=g+h22(i+g)*.9-f;d=min(d,dot(r,r));}return sqrt(d);}
 void main(){vec3 V=cameraPosition-vW;float D=length(V);V/=D;vec2 p=vW.xz;float t=uTime;
  vec2 g=(texture2D(uN,p*.071+vec2(.011,.017)*t).xy+texture2D(uN,p.yx*.19+vec2(-.021,.013)*t).xy*.7);
  float gust=smoothstep(.35,.75,fbm3(p*.045+t*.05));
  g+=texture2D(uN,p*.53+vec2(.03,-.045)*t).xy*.45*exp(-D*.05);
  g*=uRough*mix(.45,1.25,gust)*.14;
  g+=vec2(cos(p.x*.45+t*1.1)*.225+cos(p.y*.6-t*.9+p.x*.2)*.07,cos(p.y*.6-t*.9+p.x*.2)*.21)*-uAmp;
  vec2 rg=vec2(0.);float rl=0.;
  for(int i=0;i<${N_RIP};i++){vec4 r=uRip[i];float a=t-r.z;if(a<5.&&a>=0.){vec2 d=p-r.xy;float l=length(d)+.001;float R=a*(.75+.35*r.w);float w=.16+a*.17;float x=(l-R)/w;
   float env=exp(-x*x)*r.w*exp(-a*.95)*smoothstep(5.,4.,a)/(1.+R*.35);rg+=d/l*cos(x*4.6)*env;rl+=env;}}
  g+=rg*.5;if(uBul.z>.001){vec2 d=p-uBul.xy;float e=exp(-dot(d,d)/(uBul.w*uBul.w));g+=d*e*uBul.z*4.5/uBul.w;}
  float flat_=1./(1.+D*.028);vec3 N=normalize(vec3(g.x*flat_*2.2,1.,g.y*flat_*2.2));
  float nv=max(dot(N,V),0.);float F=.02+.98*pow(1.-nv,5.);F=clamp(F*1.12+.03,0.,1.);
  vec2 uv=vR.xy/vR.w;uv+=N.xz*vec2(.42,.9)*mix(.55,.16,clamp(D/60.,0.,1.));uv=clamp(uv,.002,.998);
  vec3 rf=texture2D(uRefl,uv).rgb;
  float sss=pow(max(dot(V,-uSun)*.5+.5,0.),3.);
  vec3 body=mix(uDeep,uShal,clamp(.16+sss*.45+(g.x+g.y)*.7+rl*.5,0.,1.));
  body+=uShal*uSunC*uSunI*.06*pow(max(dot(-V,normalize(vec3(uSun.x,0.,uSun.z))),0.),4.);
  vec3 H=normalize(V+uSun);vec3 Ns=normalize(vec3(g.x*2.6*mix(1.,.6,flat_),1.,g.y*2.6*mix(1.,.6,flat_)));
  float sp=pow(max(dot(Ns,H),0.),900.)*9.+pow(max(dot(Ns,H),0.),260.)*.12;
  float op=mix(.5,1.,smoothstep(4.,30.,D));
  if(uBed>.5){vec2 q=p-V.xz/max(V.y,.12)*mix(1.3,.5,smoothstep(8.,60.,D))*.62+N.xz*1.1;float ca=pow(1.-abs(texture2D(uN,q*.11+t*.012).x*1.3+texture2D(uN,q*.13-t*.014).y*1.3),5.);ca=min(ca,1.)*exp(-D*.03);vec3 bd;
   if(uBed<1.5){float s1=fbm(q*.16+3.);float reef=smoothstep(.5,.62,s1);vec3 sand=vec3(.86,.78,.6)*(.85+.25*vn(q*5.+vec2(sin(q.y*2.),0.)));vec2 cq=q*1.5;float cv=vor1(cq);float id=h21(floor(cq*.8));
     vec3 cc=mix(vec3(.75,.24,.28),vec3(.24,.32,.6),step(.35,id));cc=mix(cc,vec3(.85,.6,.22),step(.7,id));cc=mix(cc,vec3(.35,.5,.3),step(.86,id));cc*=.4+.9*smoothstep(.65,.05,cv)*(.6+.6*vn(q*14.));
     bd=mix(sand,cc,reef*.85)*(1.-.35*smoothstep(.44,.5,s1)*(1.-reef));}
   else{vec2 g=abs(fract(q*1.25)-.5);float w=fwidth(q.x+q.y)*1.2;float ln=smoothstep(.465-w,.49,max(g.x,g.y))*exp(-D*.03);float ck=mod(floor(q.x*1.25)+floor(q.y*1.25),2.);bd=mix(vec3(.62,.9,.92),vec3(.75,.96,.95),ck*.5);bd=mix(bd,vec3(.96,.98,1.),ln*.8);
     float lane=smoothstep(.16,.13,abs(q.x+.4-floor((q.x+.4)/6.+.5)*6.));bd=mix(bd,vec3(.12,.3,.62),lane*.75);}
   vec3 lw=uAmb*.75+uSunC*uSunI*.34;bd*=lw*(.72+ca*1.5);vec3 ab=exp(-vec3(1.25,.26,.2)*(uBed<1.5?1.15:.55)*(1.+D*.03));body=mix(uShal*lw*.8,bd*ab,exp(-D*mix(.032,.05,uBed-1.)))+uShal*rl*.3;op=1.;}
  op=mix(op,1.,0.);
  if(uWeed>.5){float wd=fbm(p*.13+vec2(t*.006,7.));float lf=vor1(p*13.),lf2=vor1(p*22.+5.);float ed=smoothstep(.0,.035,(wd-.5)*2.2+.2+.012*min(abs(p.x),14.)-min(lf,lf2*1.15)*mix(.75,.3,smoothstep(3.,14.,D))-rl*.4)*smoothstep(70.,30.,D);float gr=clamp(1.-lf*.9,0.,1.)*.6+vn(p*3.)*.4;vec3 wc=mix(vec3(.07,.12,.03),vec3(.27,.36,.10),gr);wc*=uAmb*1.2+uSunC*uSunI*.35;body=mix(body,wc,ed);F*=1.-ed*.86;op=mix(op,1.,ed);sp*=1.-ed;}
  float A=1.-(1.-F)*(1.-op);
  vec3 c=rf*F*mix(1.,uClear,1.-smoothstep(10.,70.,D))+body*op*(1.-F)+uSunC*uSunI*sp*(.25+F);
  if(uGlow.g>.01){float sparkle=pow(vn(p*26.+t*.7),6.)*2.2+pow(vn(p*9.-t*.4),3.);float cr=smoothstep(.55,.9,texture2D(uN,p*.05+t*.012).z*.12);
   c+=uGlow*((rl*rl*.55+rl*(.12+sparkle*2.6))+smoothstep(.62,.95,fbm3(p*.12+t*.03))*sparkle*.12*exp(-D*.03));}
  // 물안개
  float mi=fbm3(p*.05+vec2(t*.035,0.))*uMist;vec3 vd=-V;float fd=1.-exp(-D*(uFogD*1.6+mi*.012));
  c=mix(c,fogC(vd)*A,clamp(fd,0.,.96));A=mix(A,1.,fd);
  gl_FragColor=vec4(c,A);}`,waterU,{transparent:true,premultipliedAlpha:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,depthWrite:false}));
water.frustumCulled=false; water.renderOrder=5; G.water=water; G.scene.add(water);

const vcam=new THREE.PerspectiveCamera(), LAYER_MAIN=1; // layer 1 = 반사에서 빠지는 것
G.cam.layers.enable(LAYER_MAIN); G.sun.layers.enableAll(); G.hemi.layers.enableAll();
function renderRefl(){
  const c=G.cam; c.updateMatrixWorld();
  const p=new V3().setFromMatrixPosition(c.matrixWorld), rot=new THREE.Matrix4().extractRotation(c.matrixWorld);
  const look=new V3(0,0,-1).applyMatrix4(rot), up=new V3(0,1,0).applyMatrix4(rot);
  vcam.position.set(p.x,-p.y,p.z); look.y*=-1; up.y*=-1; vcam.up.copy(up); vcam.lookAt(look.add(vcam.position));
  vcam.far=c.far; vcam.updateMatrixWorld(); vcam.projectionMatrix.copy(c.projectionMatrix);
  waterU.uRM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse);
  const pl=new THREE.Plane(new V3(0,1,0),.03).applyMatrix4(vcam.matrixWorldInverse), cp=new V4(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant), m=vcam.projectionMatrix, q=new V4();
  q.x=(Math.sign(cp.x)+m.elements[8])/m.elements[0];q.y=(Math.sign(cp.y)+m.elements[9])/m.elements[5];q.z=-1;q.w=(1+m.elements[10])/m.elements[14];
  cp.multiplyScalar(2/cp.dot(q)); m.elements[2]=cp.x;m.elements[6]=cp.y;m.elements[10]=cp.z+1-.003;m.elements[14]=cp.w; vcam.projectionMatrixInverse.copy(m).invert();
  water.visible=false; R.setRenderTarget(reflRT); R.clear(); R.render(G.scene,vcam); water.visible=true;
}

/* ---------- 후처리 ---------- */
let mainRT,heroRT,chain=[];
const dn=pass(`uniform sampler2D t;uniform vec2 px;uniform float first;vec3 s(vec2 o){vec3 c=texture2D(t,vUv+o*px).rgb;return min(c,vec3(24.));}
void main(){vec3 c=s(vec2(0))*4.+s(vec2(1,1))+s(vec2(-1,1))+s(vec2(1,-1))+s(vec2(-1,-1));gl_FragColor=vec4(c/8.,1.);}`,{t:{value:null},px:{value:new V2()},first:{value:0}});
const up=pass(`uniform sampler2D t,b;uniform vec2 px;uniform float k;vec3 s(vec2 o){return texture2D(t,vUv+o*px).rgb;}
void main(){vec3 c=s(vec2(-2,0))+s(vec2(2,0))+s(vec2(0,2))+s(vec2(0,-2))+2.*(s(vec2(1,1))+s(vec2(-1,1))+s(vec2(1,-1))+s(vec2(-1,-1)));gl_FragColor=vec4(mix(texture2D(b,vUv).rgb,c/12.,k),1.);}`,{t:{value:null},b:{value:null},px:{value:new V2()},k:{value:.62}});
const post=G.post={t:{value:null},bl:{value:null},hr:{value:null},uBlur:{value:0},uHero:{value:0},uDim:{value:1},uT:{value:0},uRed:{value:0},uFade:{value:1},uBox:{value:0},uAsp:{value:.5},uFlash:{value:0},uTint:{value:col('#fff')},uFx:{value:0},uFilm:{value:0},uWet:{value:0},uWs:{value:0},uSh:{value:new V4()},uSl:{value:new V4()}};
const comp=pass(`uniform sampler2D t,bl,hr;uniform vec4 uSh,uSl;uniform float uWet,uWs;uniform float uBlur,uHero,uDim,uT,uRed,uFade,uBox,uAsp,uFlash,uFx,uFilm;uniform vec3 uTint;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float n(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 uv=vUv;if(uSh.w>.001){vec2 d=(uv-uSh.xy)*vec2(uAsp,1.);float r=length(d);float w=exp(-pow((r-uSh.z)/.055,2.));uv-=normalize(d+1e-5)/vec2(uAsp,1.)*w*.045*uSh.w;}
 float wl=0.;if(uWet>.004){for(int k=0;k<3;k++){float sc=k==0?4.:k==1?8.:15.;vec2 g=uv*vec2(uAsp,1.)*sc+uWs+float(k)*7.3;vec2 i=floor(g),f=fract(g)-.5;float h=n(i),h2=n(i+3.1);float run=k==0?fract(uT*.05*(1.+h)+h)*.35:0.;vec2 o=vec2(h-.5,h2-.5)*.5+vec2(0.,run-.15);vec2 q=(f+o)*vec2(1.,.82+.3*h2);float R=(.1+.24*n(i+9.7))*smoothstep(1.-uWet*(k==0?.55:.75),1.05-uWet*.45,h2);float r=length(q);float m=smoothstep(R,R*.72,r)*step(.02,R);uv-=q*m*(k==0?.16:.09)*(1.-r/max(R,.01)*.4);wl+=m*(smoothstep(R*.3,R,r)*-.22+smoothstep(R*.4,0.,length(q-vec2(-.3,.35)*R))*.5);}}
 float vh=step(1.5,uFx)*step(uFx,2.5)*uFilm;if(vh>0.){float l=floor(uv.y*240.);uv.x+=(n(vec2(l,floor(uT*24.)))-.5)*.004*vh+sin(uv.y*7.+uT*2.)*.0012;float tr=smoothstep(.06,.0,abs(uv.y-fract(uT*.13)));uv.x+=tr*.02*(n(vec2(l,uT))-.5);}
 vec3 c=texture2D(t,uv).rgb,b=texture2D(bl,uv).rgb;if(uFx>1.5){float s=.0016+.0022*uFilm;c.r=texture2D(t,uv+vec2(s,0.)).r;c.b=texture2D(t,uv-vec2(s,0.)).b;c=mix(c,b,.13)*.98;}c=mix(c,b,max(uBlur,.05));
 c*=1.+wl*min(1.,uWet*2.);if(uSl.w>.001){vec2 d=(vUv-.5-uSl.xy)*vec2(uAsp,1.);float a=uSl.z;float y=-d.x*sin(a)+d.y*cos(a),x=d.x*cos(a)+d.y*sin(a);c+=vec3(1.,.97,.9)*exp(-abs(y)*mix(60.,420.,1.-uSl.w))*smoothstep(.62,.1,abs(x))*uSl.w*3.;}
 c*=uDim;if(uHero>.001){vec4 h=texture2D(hr,vUv);float gl=exp(-dot((vUv-vec2(.5,.56))*vec2(1.4,1.1),(vUv-vec2(.5,.56))*vec2(1.4,1.1))*6.);c+=b*gl*.25*uHero;c=mix(c,c*(1.-h.a)+h.rgb,uHero);}
 c+=uFlash;vec2 q=vUv-.5;float v=1.-dot(q,q)*.62;c*=v;
 c=mix(c,c*vec3(1.35,.62,.55),uRed*smoothstep(.25,.75,length(q)));
 c=aces(c*.92);c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.1);
 c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));
 c+=(n(gl_FragCoord.xy+fract(uT)*91.)-.5)*(.022+.05*uFilm*step(.5,uFx));
 if(uFx>.5&&uFx<1.5){vec2 g=vUv*vec2(uAsp,1.)*(150.-70.*uFilm);float f=floor(uT*18.);float k=n(floor(g)+f);float r=length(fract(g)-.5);float th=mix(.99965,.9955,uFilm);c+=step(th,k)*smoothstep(.5,.05,r)*(.75+.25*uFilm);float sc=step(.9985,n(vec2(floor(vUv.x*300.),f)))*uFilm;c+=sc*.25;}
 float bx=step(uBox,vUv.y)*step(uBox,1.-vUv.y);gl_FragColor=vec4(c*uFade*bx,1.);}`,post);
G.q=1; // 해상도 배율
function resize(){
  const w=innerWidth,h=innerHeight; if(!w||!h)return;
  const dpr=Math.min(devicePixelRatio||1,2)*G.q; R.setPixelRatio(1); R.setSize(Math.round(w*dpr),Math.round(h*dpr),false);
  let W=Math.round(w*dpr),H=Math.round(h*dpr); const lim=Math.sqrt(2.6e6/(W*H)); if(lim<1){W=Math.round(W*lim);H=Math.round(H*lim)}
  [mainRT,heroRT,...chain].forEach(r=>r&&r.dispose()); chain=[];
  mainRT=new THREE.WebGLRenderTarget(W,H,{...HF,samples:4}); heroRT=new THREE.WebGLRenderTarget(W,H,{...HF,samples:4});
  for(let i=1;i<=6;i++)chain.push(new THREE.WebGLRenderTarget(Math.max(2,W>>i),Math.max(2,H>>i),{...HF,depthBuffer:false}));
  reflRT.setSize(Math.round(W*.55),Math.round(H*.55));
  for(const c of [G.cam,G.hcam]){c.aspect=w/h;c.updateProjectionMatrix()} post.uAsp.value=w/h;
}
addEventListener('resize',resize);
function renderFrame(){
  if(!mainRT)resize(); if(!mainRT)return;
  const hero=post.uHero.value>.001;
  G.cam.updateMatrixWorld();
  if(G.alt){R.setRenderTarget(mainRT);R.setClearColor(0,1);R.clear();R.render(G.alt.scene,G.alt.cam)}else if(!G.noWorld){renderRefl(); R.setRenderTarget(mainRT); R.setClearColor(0,1); R.clear(); R.render(G.scene,G.cam);}
  let src=mainRT; const K=chain.length;
  for(let i=0;i<K;i++){dn.uniforms.t.value=src.texture;dn.uniforms.px.value.set(.5/chain[i].width,.5/chain[i].height);fsq(dn,chain[i]);src=chain[i]}
  // 위로 올리며 섞기: 읽기와 쓰기가 겹치지 않도록 up 전용 버퍼를 쓴다
  let prev=chain[K-1];
  for(let i=K-2;i>=0;i--){const c=chain[i]; if(!c.up)c.up=new THREE.WebGLRenderTarget(c.width,c.height,{...HF,depthBuffer:false}),c.addEventListener('dispose',()=>c.up.dispose());
    up.uniforms.t.value=prev.texture;up.uniforms.b.value=c.texture;up.uniforms.px.value.set(.5/prev.width,.5/prev.height);up.uniforms.k.value=lerp(.6,.88,post.uBlur.value);fsq(up,c.up);prev=c.up}
  post.t.value=mainRT.texture;post.bl.value=prev.texture;post.hr.value=heroRT.texture;post.uT.value=U.uTime.value;
  if(hero){R.setRenderTarget(heroRT);R.setClearColor(0,0);R.clear();R.render(G.hero,G.hcam);R.setClearColor(0,1)}
  fsq(comp,null);
}
