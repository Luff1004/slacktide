// 보스 싸움: 보스마다 기술 셋. 할 일은 언제나 하나(멈춘다, 빨리, 거꾸로, 기울인다)
'use strict';
const boss=(()=>{
  const V={ // 기술의 생김새. c={o,q,u,w,dt,pt,L}
   leap(c,n=3){const s=(c.u*n)%1,h=.5+c.L*.42,o=c.o;o.vy=Math.sin(s*Math.PI)*h-.1;o.vp=Math.cos(s*Math.PI)*1.0;o.vr=Math.sin(c.u*9)*.6;const k=Math.floor(c.u*n);if(c.pt.lk!==k){c.pt.lk=k;splash(c.q.x,c.q.z,1+c.L*.3);snd.splash(1.2);cam.shake=.7;buzz(50)}if(Math.random()<c.dt*60)drops.emit(c.q.x,o.vy,c.q.z,2,.7,.026)},
   charge(c){const k=Math.sin(c.u*Math.PI);c.o.vd=1-.5*k;c.o.vy=-.12+.1*k;cam.shake=Math.max(cam.shake,.35);cam.tf=66;if(Math.random()<c.dt*7)splash(c.q.x+rnd(-.5,.5),c.q.z,.6);FX.rollT=Math.sin(c.pt.t*7)*.03},
   dive(c){c.o.vy=-.2-1.5*smooth(0,.3,c.u)*(1-smooth(.8,1,c.u));cam.tp=-.3;G.dim=.72;if(Math.random()<c.dt*16){ripple(c.q.x+rnd(-1,1),c.q.z+rnd(-1,1),.7);foam.add(c.q.x+rnd(-1,1),c.q.z+rnd(-1,1),.5,1.4)}},
   roll(c){c.o.vr=c.pt.t*12;c.o.vy=-.03;if(Math.random()<c.dt*11){splash(c.q.x+rnd(-1,1)*c.L*.4,c.q.z+rnd(-.4,.4),.75);snd.splash(.5)}cam.shake=Math.max(cam.shake,.4);FX.rollT=Math.sin(c.pt.t*6)*.05},
   log(c){c.o.vy=.02+Math.sin(c.pt.t*1.4)*.02;c.o.vr=0;c.o.amp=.004;c.o.face=.3;G.dim=.86},
   glint(c){const k=Math.sin(c.pt.t*9);if(k>.93&&!c.pt.g){c.pt.g=1;post.uFlash.value=.5;slash(rnd(-.8,.8));snd.cue('gleam')}if(k<0)c.pt.g=0;c.o.vy=.05;c.o.vr=c.pt.t*4;if(Math.random()<c.dt*40)drops.emit(c.q.x+rnd(-1,1),.05,c.q.z,2,1.8,.04)},
   whirl(c){const a=c.pt.t*4.4,r=1.5*smooth(0,.2,c.u+.1);c.o.vx=Math.cos(a)*r;c.o.vz=Math.sin(a)*r;c.o.face=-(a+Math.PI/2);c.o.vy=-.05;for(let i=0;i<2;i++)if(Math.random()<c.dt*26){const b=rnd(6.28),R=rnd(.5,2.6);foam.add(c.q.x+Math.cos(b)*R,c.q.z+Math.sin(b)*R,.55,1.1,0,-b,2.1)}FX.rollT=.05*Math.sin(c.pt.t*3);if(Math.random()<c.dt*3)snd.splash(.5)},
   bolt(c){G.dim=.5;c.pt.b=(c.pt.b??.1)-c.dt;if(c.pt.b<0){c.pt.b=rnd(.35,.7);post.uFlash.value=1.1;slash(Math.PI/2+rnd(-.35,.35),'#cfe4ff');snd.cue('crack');cam.shake=1;const x=c.q.x+rnd(-3,3),z=c.q.z+rnd(-2,2);splash(x,z,1);buzz(40)}c.o.vy=.1;if(Math.random()<c.dt*40)drops.emit(rnd(-4,4),rnd(3,6),-rnd(4,10),3,.3,.02)},
   rise(c){const k=smooth(0,.35,c.u)*(1-smooth(.85,1,c.u));c.o.vy=lerp(-.2,c.L*.36,k);c.o.vp=1.35*k;c.o.vr=c.pt.t*1.4;cam.tp=-.02;cam.tf=60;if(Math.random()<c.dt*70)drops.emit(c.q.x+rnd(-.3,.3),Math.max(.1,rnd(0,1)*c.L*.8*k),c.q.z,2,.4,.035);if(Math.random()<c.dt*6)foam.add(c.q.x+rnd(-1,1),c.q.z+rnd(-1,1),1,1.6)},
   wave(c){const s=c.pt.side;c.o.vx=damp(c.o.vx||0,s*-1.7,5,c.dt);c.o.face=s>0?Math.PI-.2:.2;c.o.amp=.17;c.o.vy=-.02;FX.rollT=-s*.075;if(Math.random()<c.dt*12)drops.emit(c.q.x,.05,c.q.z,10,2,.03,-s*2)},
   dark(c){G.dim=lerp(1,.09,smooth(0,.12,c.u))*(1+.4*Math.sin(c.pt.t*3));if(Math.random()<c.dt*7)ripple(c.q.x+rnd(-1.5,1.5),c.q.z+rnd(-1.5,1.5),1.2);c.o.vy=-.1},
   cut(c){V.wave(c);if(c.pt.sl!==c.pt.side){c.pt.sl=c.pt.side;slash(c.pt.side*.55);snd.cue('slash');cam.shake=1}},
   ram(c){c.o.vd=lerp(1,.42,smooth(0,.7,c.u));c.o.vy=lerp(-1.4,.35,smooth(.3,1,c.u));c.o.vp=smooth(.4,1,c.u)*.9;cam.tp=-.34;cam.shake=Math.max(cam.shake,c.u*.8);bulge(c.q.x,c.q.z,.35*c.u+.05,1.6);if(Math.random()<c.dt*14)foam.add(c.q.x+rnd(-1,1),c.q.z+rnd(-1,1),.9,1.2)},
   drag(c){cam.tf=72;cam.shake=Math.max(cam.shake,.5);FX.rollT=Math.sin(c.pt.t*2.6)*.09;c.o.vy=-.15;if(Math.random()<c.dt*30){const s=Math.random()<.5?1:-1;foam.add(s*rnd(1.3,2.6),-rnd(3.5,7),.8,1.1,0,1.57,2);drops.emit(s*1.4,.1,-4.4,4,1.8,.028,s*1.2,1)}if(Math.random()<c.dt*3){snd.splash(.6);wet(.45)}},
   ice(c){V.wave(c);if(c.pt.sl!==c.pt.side){c.pt.sl=c.pt.side;snd.cue('crack');for(let i=0;i<4;i++)drops.emit(c.q.x+rnd(-2,2),.1,c.q.z+rnd(-1,1),14,2.6,.06);cam.shake=.9;shock(.5,.45,.4)}},
   heart(c){const b=Math.pow(Math.max(0,Math.sin(c.pt.t*3.4)),8);G.dim=.35+b*.5;post.uRed.value=b*.8;c.pt.b=(c.pt.b??0)-c.dt;if(c.pt.b<0){c.pt.b=1.85;snd.cue('heart');buzz([40,120,60])}c.o.vy=-.5;c.o.amp=.02},
   hand(c){post.uFilm.value=.85;rig.vy+=Math.sin(c.pt.t*23)*.6;cam.shake=Math.max(cam.shake,.3);if(Math.random()<c.dt*2)snd.cue('whisper');c.o.vr=Math.sin(c.pt.t*5)*.5;c.o.vy=.02},
   siren(c){const on=Math.sin(c.pt.t*7)>0;G.dim=on?.75:.22;post.uRed.value=on?1:.2;if(!c.pt.s){c.pt.s=1;snd.cue('siren')}c.o.vy=.05;c.o.amp=.01;c.o.face=-Math.PI/2;post.uFilm.value=.6},
   flip(c){FX.rollT=Math.PI*(c.u<.88?1:0);c.o.vy=.2+Math.sin(c.pt.t*2)*.15},
   sleep(c){G.box=lerp(.1,.40,smooth(0,.6,c.u))*(1-c.pt.prog*.85);G.dim=.8;c.o.vy=.1+Math.sin(c.pt.t)*.1;if(!c.pt.s){c.pt.s=1;snd.cue('lull2')}},
   rewind(c){post.uFilm.value=1;FX.rollT=Math.sin(c.pt.t*2)*.04;c.o.amp=.02;c.o.vr=-c.pt.t*2;if(Math.random()<c.dt*3)snd.cue('static')},
  };
  const A={stop:['멈춘다','돌리던 손을 멈춘다'],fast:['빨리','있는 힘껏 돌린다'],rev:['거꾸로','손가락을 반대로 돌린다'],tilt:['','']};
  // [이름, 할 일, 생김새, 필요한 시간, 제한 시간, 방향 바꾸는 횟수]
  const SET={
   gold:[['황금 비늘','stop','glint',1.2,2.6],['용문 뛰기','tilt','leap',1.5,4.2,3],['물살 가르기','fast','charge',1.4,3.6]],
   arapaima:[['꼬리 후려치기','tilt','wave',1.0,2.6,1],['들이받기','fast','charge',1.5,3.6],['진흙 속으로','stop','dive',1.5,3]],
   imugi:[['똬리','rev','whirl',1.6,4],['벼락','stop','bolt',1.6,3.2],['승천','fast','rise',1.8,4.2]],
   gar:[['죽음의 회전','rev','roll',1.6,3.9],['통나무 시늉','stop','log',2,3.4],['물어뜯기','fast','charge',1.6,3.6]],
   oarfish:[['긴 물결','tilt','wave',1.9,4.6,4],['불빛 끄기','stop','dark',1.8,3.3],['가라앉기','fast','dive',1.7,3.9]],
   sailfish:[['칼부림','tilt','cut',1.6,3.8,4],['연속 도약','stop','leap',1.9,3.3],['바람 가르기','fast','drag',1.8,3.9]],
   megalodon:[['아래에서 온다','tilt','ram',.9,2.4,1],['물어 끊기','stop','roll',1.6,3],['배를 끌고 간다','fast','drag',2,4.2]],
   greenland:[['얼음 사이로','tilt','ice',1.9,4.4,3],['사백 년의 무게','fast','dive',2,4.4],['느린 심장','stop','heart',2.2,3.7]],
   worker:[['낚싯대를 쥔 손','rev','hand',1.8,3.9],['비상등','stop','siren',2,3.4],['퇴근 못 한다','fast','rise',2,4.2]],
   nap:[['뒤집힌 하늘','tilt','flip',1.8,4.4,3],['졸음','fast','sleep',2,4.4],['되감기는 꿈','rev','rewind',1.9,4]],
  };
  const cue=(a,b,c)=>{const e=$('#cue');e.className='on '+(c||'');e.children[0].textContent=a;e.children[1].textContent=b;e.children[2].textContent=''},off=()=>{$('#cue').className=''};
  const sideText=(pt)=>{const L=pt.side<0;$('#cue').children[1].textContent=L?'왼쪽':'오른쪽';$('#cue').children[2].textContent=inp.gy?`휴대폰을 ${L?'왼쪽':'오른쪽'}으로 기울인다`:`원을 ${L?'왼쪽':'오른쪽'}에서 돌린다`};
  const clear=o=>{o.pt=null;o.vy=o.vp=o.vr=o.vd=o.vx=o.vz=o.face=o.amp=undefined;FX.rollT=0;G.dim=1;G.box=.06;post.uFilm.value=0;off()};
  const begin=(o,i)=>{const S_=SET[o.f.id];if(!S_)return;i??=(o.pi=((o.pi??-1)+1)%S_.length);const [name,goal,vis,need,T,n]=S_[i];const rage=o.st<.4;const pt=o.pt={name,goal,vis,need,T:T*(rage?.88:1)+.7,tell:.7,t:0,prog:0,n:n||1,k:0,side:o.a>0?-1:1,dir:(o.dirS||1)>=0?1:-1};o.run=0;o.jq=0;
    cue(name,A[goal][0],goal);if(goal==='tilt')sideText(pt);else $('#cue').children[2].textContent=A[goal][1];snd.warn();buzz([40,50,40]);cam.shake=.5};
  const scr=q=>{const p=new V3(q.x,.2,q.z).project(G.cam);return[p.x*.5+.5,p.y*.5+.5]};
  return{SET,begin,clear,V,step(o,dt,pw,tired){
     if(!o.pt){if(o.stun>0){o.stun-=dt;return null}if(tired||o.jt>0||o.run>0||o.jq>0)return null;o.ptN=(o.ptN??2)-dt;if(o.ptN<0){begin(o);return o.pt}return null}
     const pt=o.pt;pt.t+=dt;const live=pt.t>pt.tell,u=clamp((pt.t-pt.tell*.5)/(pt.T-pt.tell*.5));V[pt.vis]({o,q:o.q,u,w:clamp(pt.t/pt.tell),dt,pt,L:o.q.v});
     if(live){let r=0;if(pt.goal==='stop'){if(pw<.15)r=1;else if(pt.t>pt.tell+.3){o.strain+=dt*.7;pt.prog=Math.max(0,pt.prog-dt*.4)}}else if(pt.goal==='fast')r=clamp((pw-.25)/.55,0,1.2);else if(pt.goal==='rev'){if(pw>.2){if(Math.sign(inp.w)===-pt.dir)r=1.05;else if(pt.t>pt.tell+.9)o.strain+=dt*.3}}else r=inp.lean*pt.side>.35?1:0;
       pt.prog+=r*dt/pt.need;if(pt.goal==='tilt'&&pt.n>1){const k=Math.min(pt.n-1,Math.floor(pt.prog*pt.n));if(k!==pt.k){pt.k=k;pt.side*=-1;sideText(pt);snd.tap();buzz(35);const e=$('#cue');e.classList.remove('hit');void e.offsetWidth;e.classList.add('hit')}}
       if(pt.prog>=1){clear(o);o.st=Math.max(0,o.st-.13);o.stun=1.2;o.ptN=rnd(2.6,4.4)*(o.st<.4?.75:1);o.combo=(o.combo||0)+1;snd.good();buzz([25,30,110]);const s=scr(o.q);shock(s[0],s[1],1);post.uFlash.value=.35;splash(o.q.x,o.q.z,1.4);G.slow=.22;cue('제압',o.combo>1?o.combo+'연속':'받아쳤다','ok');setTimeout(()=>{if(!(F_&&F_.pt))off()},900);typeof ev!=='undefined'&&ev('parry');return null}
       if(pt.t>=pt.T){clear(o);o.combo=0;o.d=Math.min(24.5,o.d+3.4);o.strain=Math.min(Math.max(o.strain,.9),o.strain+.34);o.st=Math.min(1,o.st+.03);o.ptN=rnd(3.4,5);snd.bad();wet(1);cam.shake=1.8;post.uRed.value=1.2;buzz([160,40,60]);splash(o.q.x,o.q.z,2);snd.splash(1.4);cue('당했다','','no');setTimeout(()=>{if(!(F_&&F_.pt))off()},900);return null}}
     return pt}};
})();
