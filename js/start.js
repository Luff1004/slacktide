// 단추 만들기와 첫 화면의 시작 단추: 놋쇠 테를 두른 물속 창. 누르면 찌가 쑥 들어간다
'use strict';
/* 둥근 네모의 둘레를 따라 단면 [바깥으로, 높이]을 훑는다 */
function sweepRR(w,h,r,prof,seg=18){const P=[],cs=[[w/2-r,h/2-r,0],[-w/2+r,h/2-r,1],[-w/2+r,-h/2+r,2],[w/2-r,-h/2+r,3]];for(const [x,y,q]of cs)for(let i=0;i<=seg;i++){const a=(q+i/seg)*Math.PI/2;P.push([x,y,Math.cos(a),Math.sin(a)])}P.push(P[0]);
  const p=[],uv=[],ix=[],n=prof.length;for(const [x,y,c,s]of P)for(const [o,z]of prof){const X=x+c*(r+o),Y=y+s*(r+o);p.push(X,Y,z);uv.push(X/w+.5,Y/h+.5)}
  for(let i=0;i<P.length-1;i++)for(let k=0;k<n-1;k++){const a=i*n+k,b=a+n;ix.push(a,b,a+1,b,b+1,a+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const N=g.attributes.normal,e=(P.length-1)*n;for(let k=0;k<n;k++){const v=new V3(N.getX(k)+N.getX(e+k),N.getY(k)+N.getY(e+k),N.getZ(k)+N.getZ(e+k)).normalize();N.setXYZ(k,v.x,v.y,v.z);N.setXYZ(e+k,v.x,v.y,v.z)}return g}
const rimProf=(t,d,n=22)=>{const q=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI;q.push([Math.cos(a)*t*.5,Math.sin(a)*d])}return q};
const screw=(r,m,a=0)=>{const g=new THREE.Group();const s=new THREE.LatheGeometry([[0,.55],[.5,.5],[.86,.28],[1,0]].map(q=>new V2(q[0]*r,q[1]*r)).reverse(),30);s.rotateX(Math.PI/2);g.add(new THREE.Mesh(s,m));const b=me(new THREE.BoxGeometry(r*1.75,r*.24,r*.1),std({color:'#1c1006',roughness:.8}),0,0,r*.55);b.rotation.z=a;g.add(b);return g};
const start=(()=>{let on=false,t=0,go=-1,y0=-.3,win,fl,dip=0,vd=0,pr=0,hold=0,x0=0;const g=new THREE.Group(),W=1,H=.27,R0=H/2;const BB=[];
  const txt=()=>cvs(2048,554,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font="700 268px 'Gowun Batang',serif";c.fillText('낚시 시작',w*.445,h*.60)});
  const build=()=>{
    const sh=new THREE.Mesh(new THREE.PlaneGeometry(W*1.5,H*2.8),new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 p;void main(){vec2 q=abs(p+vec2(0.,.028))-vec2(${(W/2-R0).toFixed(3)},0.);float d=length(max(q,0.))-${R0.toFixed(3)};gl_FragColor=vec4(.01,.015,.02,.62*smoothstep(.10,-.05,d));}`}));sh.position.z=-.03;sh.renderOrder=-2;g.add(sh);
    const tx=txt();tx.colorSpace=THREE.NoColorSpace;
    win=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.ShaderMaterial({transparent:true,uniforms:{t:{value:0},tx:{value:tx},d:{value:0},k:{value:0},fx:{value:.33}},vertexShader:'varying vec2 p;varying vec2 u;void main(){p=position.xy;u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:NOISE+`varying vec2 p,u;uniform float t,d,k,fx;uniform sampler2D tx;
      float wl(float x){return .062+.0048*sin(x*17.+t*1.7)+.003*sin(x*31.-t*2.3)+d*.030*exp(-abs(x-fx)*7.)*sin((abs(x-fx))*58.-t*13.);}
      float fish(vec2 q,float s){q/=s;float b=length(vec2(q.x,q.y*2.6+sin(q.x*3.+t*6.)*.12))-1.;vec2 e=q+vec2(1.25,sin(t*6.)*.16);float tl=max(abs(e.y)-(.42-(e.x+.38)*.9),max(-e.x-.36,e.x-.42));return min(b,tl);}
      void main(){vec2 q=abs(p)-vec2(${(W/2-R0).toFixed(3)},0.);float ed=length(max(q,0.))-${(R0-.012).toFixed(3)};if(ed>.004)discard;
       float s=wl(p.x),dp=s-p.y;vec2 w=vec2(sin(p.y*42.+t*2.),cos(p.x*30.+t*1.6))*(.0005+.006*d);
       vec3 sky=mix(vec3(.95,.46,.20),vec3(.30,.27,.40),clamp((p.y-.05)/.09,0.,1.));sky+=vec3(1.1,.6,.25)*exp(-length((p-vec2(-.30,.075))*vec2(1.,1.4))*22.);
       float hl=.078+.012*fbm(vec2(p.x*9.,2.))+.010*vn(vec2(p.x*60.,1.));sky=mix(vec3(.045,.045,.07),sky,smoothstep(hl-.002,hl+.002,p.y));
       float dd=clamp(dp/.2,0.,1.);vec3 wt=mix(vec3(.030,.135,.150),vec3(.003,.016,.028),pow(dd,.75));
       float ry=pow(vn(vec2((p.x+p.y*.45)*17.+t*.22,t*.18)),2.2);wt+=vec3(.42,.42,.24)*ry*exp(-dd*2.2)*.42;
       vec2 c1=vec2(p.x,p.y*1.6)*24.;float ca=pow(1.-abs(sin(c1.x+2.*vn(c1*.6+t*.5)+cos(c1.y+t*.7))),7.);wt+=vec3(.25,.30,.20)*ca*.10*exp(-dd*3.);
       for(int i=0;i<3;i++){float f=float(i),dr=i==1?-1.:1.;float x=(fract(t*(.035+.012*f)+f*.37)*1.5-.75)*dr;vec2 o=(p-vec2(x,-.02-.030*f+.006*sin(t+f*2.)))*vec2(dr,1.);wt=mix(wt,vec3(.001,.006,.011),.85*smoothstep(.12,-.12,fish(o,.034-.005*f)));}
       wt+=vec3(.9,.85,.6)*smoothstep(.0045,.0,abs(dp-.002))*.75;
       vec3 c=mix(sky,wt,smoothstep(-.0012,.0012,dp));
       float a=texture2D(tx,u+w).a;float a2=texture2D(tx,u+w+vec2(-.0016,.012)).a;c=mix(c,c*.22,clamp(a2-a,0.,1.)*.85);vec3 tc=mix(vec3(1.5,1.28,.94),vec3(1.22,.86,.46),smoothstep(.03,-.09,p.y));tc+=vec3(.7,.55,.3)*ca*.35;c=mix(c,tc,a);
       c*=mix(.42,1.,smoothstep(.0,-.026,ed));float gl=smoothstep(.004,-.002,abs(p.y-(.094-.25*p.x*p.x))-.010)*smoothstep(.40,.2,abs(p.x));c+=vec3(1.,.95,.85)*gl*.20;float sw=fract(t*.13)*3.4-1.1;c+=vec3(1.,.9,.7)*smoothstep(.05,.0,abs(p.x+p.y*.7-sw))*.16;
       c*=1.-.25*k;gl_FragColor=vec4(c,smoothstep(.004,.0,ed));}`}));g.add(win);
    const br=std({color:'#ffc468',metalness:1,roughness:.27,emissive:'#5a3208',emissiveIntensity:.35}),bd=std({color:'#b07a38',metalness:1,roughness:.36,emissive:'#3a1e04',emissiveIntensity:.3});
    g.add(new THREE.Mesh(sweepRR(W,H,R0,rimProf(.030,.020)),br),new THREE.Mesh(sweepRR(W-.034,H-.034,R0-.017,rimProf(.012,.009)),bd),new THREE.Mesh(sweepRR(W+.034,H+.034,R0+.017,rimProf(.011,.008)),bd));
    for(let i=0;i<2;i++){const s=screw(.0085,bd,i?.5:-.7);s.position.set((i?1:-1)*(W/2),0,.018);g.add(s)}
    fl=makeFloat(0);const b=new THREE.Box3().setFromObject(fl),sz=b.getSize(new V3());fl.userData.k=.25/sz.y;fl.userData.c=(b.max.y+b.min.y)/2;fl.scale.setScalar(fl.userData.k);g.add(fl);
    for(let i=0;i<16;i++){const m=me(new THREE.SphereGeometry(1,14,10),new THREE.MeshBasicMaterial({color:'#dff6ee',transparent:true,opacity:0,depthWrite:false}));m.renderOrder=5;g.add(m);BB.push({m,l:0})}};
  return{get on(){return on},make(){build();on=true;G.hero.add(g);this.fit()},
   fit(){const h=2*5*Math.tan(G.hcam.fov*Math.PI/360),w=h*innerWidth/innerHeight,s=Math.min(w*.80,h*.62);g.userData.s=s;y0=-h*.5+h*.135;const e=$('#go'),px=innerHeight/h;e.style.cssText=`left:${innerWidth/2-s*px*.54}px;width:${s*px*1.08}px;height:${s*px*.36}px;top:${innerHeight/2-y0*px-s*px*.2}px`},
   kill(){G.hero.remove(g);on=false;post.uHero.value=0},
   poke(){hold=1},off(){hold=0},
   go(){if(go<0){go=0;hold=0;snd.plop(1);buzz([30,30,90])}},
   step(dt){if(!on)return;t+=dt;const s=g.userData.s;post.uHero.value=1;const u=win.material.uniforms;u.t.value=t;
     pr=damp(pr,hold?1:0,22,dt);const nib=go<0&&(t%4.2)>3.5?Math.sin((t%4.2-3.5)*18)*.010:0;const tg=go>=0?-.115:hold?-.030:nib;vd+=((tg-dip)*(go>=0?60:120)-vd*(go>=0?9:11))*dt;dip+=vd*dt;u.d.value=damp(u.d.value,go>=0?1:hold?.45:Math.abs(nib)*22,8,dt);u.k.value=pr;
     const X=.33,wy=.066+Math.sin(X*17+t*1.7)*.0048;const dv=go>=0?clamp(-dip/.115):0,fk=fl.userData.k*(1-.8*dv*dv);fl.scale.setScalar(fk);fl.position.set(X,wy+.012+dip-fl.userData.c*fk,.022);fl.visible=dv<.97;fl.rotation.set(0,.4,Math.sin(t*1.1)*.10+vd*.25);
     let y=y0,k=1-.022*pr;
     if(go>=0){go+=dt;if(go<.5&&Math.random()<dt*40){const b=BB.find(q=>q.l<=0);if(b){b.l=1;b.x=X+rnd(-.02,.02);b.y=-.07;b.v=rnd(.12,.3);b.r=rnd(.003,.008)}}if(go>.38&&!this.sp){this.sp=1;snd.splash(1);wet(.8);shock(.5,.16,.9);buzz(90);cam.shake=.6;splash(0,-4.2,1.2)}
       if(go>.38){const v=go-.38;y=y0+.10*Math.sin(Math.min(1,v/.14)*1.57)*(v<.14?1:1)-Math.max(0,v-.10)**2*7;k=1}if(go>.95){this.kill();return}}
     for(const b of BB)if(b.l>0){b.y+=b.v*dt;b.l=b.y>.055?0:1;b.m.position.set(b.x+Math.sin(t*9+b.v*50)*.004,b.y,.03);b.m.scale.setScalar(b.r);b.m.material.opacity=b.l*.75}
     g.position.set(0,y,0);g.scale.set(s*k,s*k,s*k);g.rotation.x=.05*pr-(go>.38?(go-.38)*.9:0)}}})();
addEventListener('resize',()=>{if(start.on)start.fit()});
document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('button:not([disabled])'))buzz(8)});
['wood','off','dark','round','ring','cell','card','now','chip','chipoff'].forEach(n=>{new Image().src=`img/b-${n}.webp`});
