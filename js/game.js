// 진행: 던지기 → 기다리기 → 챔질 → 줄다리기 → 건져 올리기
'use strict';
G.st='load';G.t=0;
const cam={yaw:0,pitch:-.17,fov:62,ty:0,tp:-.17,tf:62,shake:0,k:2.4,z:0,tz:0};
const inp={down:false,x0:0,y0:0,x:0,y:0,t:0,lean:0,lock:0,acc:0,w:0,ang:0,dth:0,pw:0,cx:0,key:0,auto:null};
/* 손가락 돌리기: 중심을 정하지 않고 움직이는 방향이 꺾인 각도를 모은다. 그래서 화면 어디서 돌려도 된다 */
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));let sp_=null;
const spinMove=(x,y)=>{if(!sp_){sp_={x,y,d:null};return}const dx=x-sp_.x,dy=y-sp_.y;if(Math.hypot(dx,dy)<3)return;const d=Math.atan2(dy,dx);if(sp_.d!==null){const e=wrap(d-sp_.d);if(Math.abs(e)<2.2)inp.acc+=e}sp_.d=d;sp_.x=x;sp_.y=y};
/* 기울이기: 화면 오른쪽이 얼마나 아래로 갔는지. 세워 들든 눕혀 들든 같다 */
const tilt={ok:false,v:0,base:null,t:0};
const onTilt=e=>{if(e.gamma==null||e.beta==null)return;const r=Math.PI/180,b=e.beta*r,g=e.gamma*r,a=((screen.orientation&&screen.orientation.angle)||0)*r;tilt.v=-Math.asin(clamp(-Math.cos(b)*Math.sin(g)*Math.cos(a)-Math.sin(b)*Math.sin(a),-1,1));tilt.ok=true;tilt.t=performance.now();if(tilt.base===null)tilt.base=tilt.v};
const askTilt=()=>{const D=window.DeviceOrientationEvent;if(!D)return;const go=()=>{removeEventListener('deviceorientation',onTilt);addEventListener('deviceorientation',onTilt)};if(D.requestPermission)D.requestPermission().then(r=>{if(r==='granted')go()}).catch(()=>{});else go()};
function inpStep(dt){
  inp.dth=inp.acc;inp.acc=0;inp.w=damp(inp.w,inp.down?inp.dth/Math.max(dt,.001):0,inp.down?9:14,dt);inp.ang+=inp.dth;inp.pw=clamp((Math.abs(inp.w)-.6)/8,0,1.35);
  const live=tilt.ok&&performance.now()-tilt.t<1500;if(live&&G.st!=='fight')tilt.base=damp(tilt.base,clamp(tilt.v,-.6,.6),1.2,dt);if(inp.down)inp.cx=damp(inp.cx,inp.x,3,dt);
  let L=0;if(inp.key)L=inp.key;else if(inp.auto){}else if(live){const d=tilt.v-tilt.base;L=Math.sign(d)*Math.max(0,Math.abs(d)-.035)/.30}else if(inp.down){const d=inp.cx-innerWidth/2;L=Math.sign(d)*Math.max(0,Math.abs(d)-18)/80}
  inp.lean=damp(inp.lean,clamp(L,-1,1),live?14:8,dt);inp.gy=live;
  if(inp.auto){inp.pw=inp.auto.pw;inp.lean=inp.auto.lean;inp.dth=inp.pw*8*dt*(inp.auto.rev?-1:1);inp.w=inp.dth/dt;inp.ang+=inp.dth}
}
const fl={x:0,y:0,z:0,sink:0,sv:0,tilt:0,vis:false};
const polar=(a,r)=>[Math.sin(a)*r,-Math.cos(a)*r],angOf=(x,z)=>Math.atan2(x,-z);
const MAXA=.40,MINR=7.2,MAXR=21;
let cast=null,wt=0,cur=null,F_=null,hero=null,boil=null,nextBoil=22,nextJump=3,nextBird=4;

/* ---------- 물속 물고기 ---------- */
const ags=[];
const visL=L=>clamp(.62+L*.0056,.66,3.4);
function pick(luck=0){const c=FISH.filter(f=>f.place===G.placeI&&!f.legend),w=c.map((_,i)=>Math.pow(.86,i)*Math.pow(1+luck*.5,i/3.2));let r=rnd(w.reduce((a,b)=>a+b));for(let i=0;i<c.length;i++)if((r-=w[i])<0)return c[i];return c[0]}
function spawn(f,far){
  const L=lerp(f.len[0],f.len[1],Math.pow(Math.random(),f.legend?.9:1.7)),a=rnd(-MAXA,MAXA)*1.1,r=far?rnd(17,24):rnd(8,21),[x,z]=polar(a,r);
  const m=fishMesh(f,true),v=visL(L)*(f.oar||f.prof===P.ribbon?1.5:1);m.scale.set(v,v,v);const g=new THREE.Group();g.add(m);G.scene.add(g);
  const q={f,L,m,g,v,x,z,y:-.3-v*.1,h:rnd(6.28),spd:.4,st:'wander',t:rnd(3),tx:x,tz:z,sc:1,ph:0,born:0};ags.push(q);return q}
const kill=q=>{const i=ags.indexOf(q);if(i>=0)ags.splice(i,1);G.scene.remove(q.g);q.m.material.dispose()};
const NAG=17,allFive=()=>FISH.filter(f=>f.place===G.placeI&&!f.legend&&S.log[f.id]).length>=8; // 여덟 종을 만나면 보스가 온다
function populate(){while(ags.length)kill(ags[0]);for(let i=0;i<NAG;i++)spawn(pick());if(allFive())spawn(FISH.find(f=>f.place===G.placeI&&f.legend),true)}
function agStep(q,dt){
  q.t-=dt;q.born=Math.min(1,q.born+dt*.8);let tx=q.tx,tz=q.tz,sp=.45*Math.sqrt(q.f.swim+.3),turn=1.5;
  if(q.st==='wander'){if(q.t<0||Math.hypot(tx-q.x,tz-q.z)<.6){if(chum&&Math.random()<.85){const a=rnd(6.28),r=rnd(.5,2.6);q.tx=chum.x+Math.cos(a)*r;q.tz=chum.z+Math.sin(a)*r;q.t=rnd(1.5,4);q.hur=1}else{q.hur=0;[q.tx,q.tz]=polar(rnd(-MAXA,MAXA)*1.15,rnd(8,21.5));q.t=rnd(4,10)}}if(q.hur&&chum){sp*=2.1;turn=2.8}}
  else if(q.st==='come'){tx=fl.x;tz=fl.z;const d=Math.hypot(tx-q.x,tz-q.z);sp=d>2?1.7:.8;turn=3.4;const nose=q.v*.5+.1;if(d<nose){q.st='nib';q.n=q.f.legend?3:1+rnd(3)|0;q.t=rnd(.4,1)}}
  else if(q.st==='nib'){tx=fl.x;tz=fl.z;sp=.04;turn=2;if(q.t<0){if(q.n-->0){fl.sv-=1.1;ripple(fl.x,fl.z,.3);snd.nib();buzz(9);q.t=rnd(.45,1.15)}else{q.st='bite';q.w=q.t=(q.f.legend?.8:lerp(1.15,.72,G.place.lv))*Math.sqrt(gv('hook'));fl.bite=1;fl.sv=-3.4;ripple(fl.x,fl.z,1.1);drops.emit(fl.x,.02,fl.z,16,1.7,.022);snd.bite();buzz([45,30,70]);if(S.tut<3)ui.hint('지금 누른다');G.slow=.0}}}
  else if(q.st==='bite'){tx=fl.x;tz=fl.z;sp=.02;if(q.t<0){fl.bite=0;scare(q);snd.plop(.7);cur=null;wt=0;S.miss=(S.miss||0)+1;ui.hint(S.tut<4?'찌가 쑥 잠기는 순간 누른다':'놓쳤다',1800)}}
  else if(q.st==='flee'){sp=3.6;turn=6;if(q.t<0)q.st='wander'}
  const dh=Math.atan2(Math.sin(Math.atan2(tz-q.z,tx-q.x)-q.h),Math.cos(Math.atan2(tz-q.z,tx-q.x)-q.h));q.h+=clamp(dh,-turn*dt,turn*dt);q.spd=damp(q.spd,sp,3,dt);
  if(q.esc!==undefined){q.esc+=dt;const u=q.esc/.85;if(u<1){q.y=Math.sin(u*Math.PI)*(.7+q.v*.42);q.epit=Math.cos(u*Math.PI)*.9;q.m.u.uUnder.value=0;if(Math.random()<dt*50)drops.emit(q.x,q.y,q.z,2,.8,.026)}else{q.esc=undefined;q.epit=0;q.y=-.5;q.m.u.uUnder.value=1;splash(q.x,q.z,1.1+q.v*.35);snd.splash(1.2);cam.shake=.6;q.spd=4}}
  q.x+=Math.cos(q.h)*q.spd*dt;q.z+=Math.sin(q.h)*q.spd*dt;q.g.position.set(q.x,q.y,q.z);q.g.rotation.set(0,-q.h,q.epit||0,'YZX');const s=smooth(0,1,q.born);q.m.scale.setScalar(q.v*Math.max(.01,s));
  q.m.u.uPh.value+=dt*(2.2+q.spd*4.6)/Math.pow(q.v,.4)*q.f.swim;q.m.u.uAm.value=.045+.03*Math.min(1,q.spd*.5);q.m.u.uBend.value=damp(q.m.u.uBend.value,-clamp(dh,-1,1)*.18,3,dt);
  if(G.place.glow&&q.v>1&&Math.random()<dt*q.spd*.5)ripple(q.x,q.z,.16);
}
const scare=q=>{q.st='flee';q.t=rnd(1.6,2.6);const a=Math.atan2(q.z-fl.z,q.x-fl.x)+rnd(-.5,.5);q.tx=q.x+Math.cos(a)*7;q.tz=q.z+Math.sin(a)*7};

/* ---------- 상태 ---------- */
function toIdle(lock=.3){item.two=null;item.rk=null;G.devGear=null;if(title){G.scene.remove(title);title.visible=false}G.st='idle';cur=null;F_=null;cast=null;fl.vis=false;fl.bite=0;rig.lineOn=false;rig.tension=0;rig.tp=0;rig.ty=0;inp.down=false;inp.lock=lock;cam.tf=62;cam.tp=-.17;cam.tz=0;cam.k=2.4;post.uBox.value=0;
  snd.fight=0;snd.leg=false;snd.drag(0);snd.strain(0);ui.state('idle');ui.nav();G.box=0;while(ags.filter(q=>!q.f.legend).length<NAG)spawn(pick(),true);if(allFive()&&!ags.some(q=>q.f.legend))spawn(FISH.find(f=>f.place===G.placeI&&f.legend),true);
  if(S.tut<1)ui.hint('아래로 당겼다 놓으면 던진다');else ui.hint('')}
function press(x,y){
  snd.init();if(cut.on()){cut.skip();inp.lock=.2;return}if(inp.lock>0)return;inp.down=true;inp.x0=inp.x=x;inp.y0=inp.y=y;inp.t=0;sp_=null;inp.acc=0;inp.cx=innerWidth/2;
  if(G.st==='idle'){G.st='aim';cast={r:0,a:cam.yaw*-1,a0:-cam.yaw}}
  else if(G.st==='wait'&&item.rk){}
  else if(G.st==='wait'){if(cur&&cur.st==='bite')hook(cur);else if(cur&&cur.st==='nib'){fl.sv+=1.6;ripple(fl.x,fl.z,.5);snd.nib();if(Math.random()<.5&&S.tut>2){scare(cur);cur=null;wt=1;ui.hint('성급했다. 물고기가 달아났다',1700)}else cur.t=Math.max(cur.t,.7)}else{fl.sv+=1.2;ripple(fl.x,fl.z,.4);snd.nib();wt+=.7}}
}
function move(x,y){inp.x=x;inp.y=y;if(inp.down)spinMove(x,y)}
function release(){if(!inp.down)return;inp.down=false;
  if(G.st==='aim'){if(cast.r>MINR-.5&&cast.pw>.08){doCast()}else{G.st='idle';rig.aim.visible=false;rig.tp=0;cam.ty=0;if(S.tut<1)ui.hint('더 길게 아래로 당겨 본다')}}}
let chum=null;const useIt=k=>{S.item[k]--;S.rec=[k,...S.rec.filter(q=>q!==k)].slice(0,4);save();ui.items()};
function doCast(){if(G.arm){cast.th=G.arm;cast.tb=item.body(G.arm)}G.st='fly';cast.t=0;cast.go=false;rig.tp=.0;rig.aim.visible=false;ui.hint('');ui.state('play');[cast.x,cast.z]=polar(cast.a,cast.r);rig.tp=-.62;cam.k=2.4;setTimeout(()=>snd.whoosh(),40);buzz(12)}
function land(){if(cast.tb)cast.tb.visible=false;if(cast.th&&cast.th!=='chum')return item.land(cast.th,cast.x,cast.z);if(cast.th){const x=cast.x,z=cast.z;fl.vis=false;rig.lineOn=false;G.arm=null;useIt('chum');chum={x,z,t:42,n:0};splash(x,z,.7);snd.splash(.6);snd.plop(1);buzz(30);for(let i=0;i<14;i++)foam.add(x+rnd(-1,1),z+rnd(-1,1),rnd(.3,.8),rnd(2,4));for(let i=0;i<6;i++){const q=spawn(pick(.7)),a=rnd(6.28),r=rnd(4,7);q.x=x+Math.cos(a)*r;q.z=z+Math.sin(a)*r;q.t=0;q.ex=1}for(const q of ags)if(q.st==='wander')q.t=0;ev('chum');toIdle(.3);ui.hint('물고기가 모여든다',2200);return}G.st='wait';wt=0;cur=null;fl.x=cast.x;fl.z=cast.z;fl.sink=-.18;fl.sv=-1.2;splash(fl.x,fl.z,.32);snd.plop(1);buzz(15);rig.tp=-.12;if(S.tut<1)S.tut=1;if(S.tut<3)ui.hint('기다린다. 찌가 쑥 잠기면 누른다');
  for(const q of ags)if(q.st==='wander'&&Math.hypot(q.x-fl.x,q.z-fl.z)<.9&&!q.f.legend)scare(q);
  if(boil&&Math.hypot(boil.x-fl.x,boil.z-fl.z)<3){const q=spawn(pick(3.2+(G.bait==='shine'?3:0)));const a=rnd(6.28);q.x=fl.x+Math.cos(a)*2.4;q.z=fl.z+Math.sin(a)*2.4;q.st='come';cur=q}}
function waitStep(dt){
  if(item.rk)return item.rakeStep(dt);
  wt+=dt;const R_=2.6+2.1*gv('float');
  if(G.bait==='shine'&&!G.shn){G.shn=1;const q=spawn(pick(7)),a=rnd(6.28);q.x=fl.x+Math.cos(a)*3.4;q.z=fl.z+Math.sin(a)*3.4;q.ex=1;q.born=.3;if(!cur){q.st='come';cur=q}}
  if(!cur){let b=null,bd=1e9;for(const q of ags){if(q.st!=='wander')continue;let d=Math.hypot(q.x-fl.x,q.z-fl.z)-q.v*.4;if(q.f.legend)d+=1.2;if(d<bd){bd=d;b=q}}
    const pat=Math.max(1.2,4.6-gv('float')*1.1)*(chum&&Math.hypot(chum.x-fl.x,chum.z-fl.z)<3.4?.3:1);if(b&&((bd<R_&&wt>.9)||wt>pat+2)){b.st='come';cur=b;b.tx=fl.x;b.tz=fl.z}}
  if(cur&&cur.st==='flee')cur=null;
  if(inp.pw>.15){{if(cur&&cur.st==='bite')return;const d=Math.hypot(fl.x,fl.z),k=1-dt*3.4*inp.pw/d;fl.x*=k;fl.z*=k;rig.crank+=Math.abs(inp.dth);crank(Math.abs(inp.dth));if(Math.random()<dt*5)ripple(fl.x,fl.z,.3);if(cur&&cur.st==='nib')cur.st='come';if(d<5.4){snd.plop(.6);splash(fl.x,fl.z,.2);if(cur){cur.st='wander';cur=null}toIdle(.15)}}}
}
let ck=0;const crank=v=>{ck+=v;if(ck>.62){ck=0;snd.click(.05+.05*Math.random())}};
function hook(q){
  const perfect=q.w-q.t<.34;inp.lock=0;G.st='fight';fl.vis=false;fl.bite=0;
  const d=Math.hypot(q.x,q.z);F_={q,f:q.f,L:q.L,a:angOf(q.x,q.z),d,d0:d,st:perfect?.84:1,T:.3,run:0,rd:Math.random()<.5?-1:1,next:.35,strain:0,slack:0,jump:0,jt:0,y:-.25,time:0,idle:0,w8:clamp((Math.log10(kg(q.f,q.L))+1.1)/3.5),over:Math.max(0,q.f.str/GEAR.line.cap[G.devGear??S.gear.line]-1),bait:G.bait,perfect,wob:0,leg:!!q.f.legend,ph:0,safe:1.2,hold:true};
  cur=null;for(const o of ags)if(o!==q&&Math.hypot(o.x-q.x,o.z-q.z)<6)scare(o);splash(q.x,q.z,.5+q.v*.22);snd.hook(perfect);snd.splash(.5+q.v*.2);buzz([30,20,60]);cam.shake=.5+q.v*.12;rig.tp=.16;rig.tension=.9;
  snd.fight=1;snd.leg=F_.leg;ui.state('fight');G.slow=perfect?.22:.1;G.box=F_.leg?.06:0;if(S.tut<4)ui.hint('손가락을 빙글빙글 돌려 감는다');else ui.hint(perfect?'완벽한 챔질':'',900);if(S.tut<3)S.tut=3;q.st='hooked';if(G.bait==='puff'&&F_.leg){G.bait=null;setTimeout(()=>ui.hint('주인은 뻥튀기를 안 먹는다',2200),900)}item.hooked(F_);if(G.bait){useIt(G.bait);G.bait=null;G.shn=0;ui.items()}if(perfect)ev('perfect');if(F_.over>.04)setTimeout(()=>{if(F_&&G.st==='fight')ui.hint('이 줄로는 버거운 놈이다',2400)},700);if(G.devEasy)F_.st=.12;
  if(F_.leg&&!G.noCut){G.st='cutin';G.cutT=.42;snd.fight=0;ui.state('cut')}
}
function fightStep(dt){
  const o=F_,f=o.f,q=o.q,lv=gv('line'),rv=gv('reel');o.time+=dt;o.safe-=dt;item.fight(o,dt);
  let pw=inp.pw;const hold=pw>.15,rod=gv('rod'),hk=gv('hook'),W=o.w8;if(Math.abs(inp.w)>1&&!o.pt)o.dirS=damp(o.dirS??Math.sign(inp.w),Math.sign(inp.w),3,dt);
  const str=f.str*(1+.24*Math.min(1,f.str))*lerp(.86,1.16,clamp((o.L-f.len[0])/(f.len[1]-f.len[0])))*(o.puff?1.3:1)*(o.q2?1.15:1);
  const tired=o.st<=0;
  // 달리기
  const pt=o.leg?boss.step(o,dt,pw,tired):null;if(pt)o.next=Math.max(o.next,1);else o.next-=dt;if(o.run>0){o.run-=dt;if(o.run<=0)o.next=rnd(1.1,2.5)*(o.leg?.8:1)}
  else if(!tired&&o.next<0&&o.jt<=0){o.run=rnd(1.1,2.1)*(o.leg?1.25:1);o.rd=o.a>.26?-1:o.a<-.26?1:(Math.random()<.5?-1:1);buzz(18);if(S.tut<6&&S.tut>=4&&!o.h2){o.h2=1;ui.hint(inp.gy?'물고기 반대쪽으로 휴대폰을 기울인다':'물고기 반대쪽으로 원을 옮겨 돌린다',3600);S.tut++}
    if(Math.random()<f.jump*.62&&o.d<19){o.jq=rnd(.25,.7)}}
  if(o.jq>0&&(o.jq-=dt)<=0&&o.run>0){o.jt=o.jT=.62+q.v*.13;o.jh=.55+q.v*.34+rnd(.3);o.jhold=0;splash(q.x,q.z,.55+q.v*.3);snd.splash(.6+q.v*.2);snd.jump();G.slow=.16;cam.shake=.35}
  const run=o.run>0&&!tired,jump=o.jt>0,cn=run?clamp(inp.lean*-o.rd*(.8+.2*rod),-1,1):0;
  // 감지 않고 두면 줄을 끌고 달아난다
  if(!hold&&!pt&&!(o.stun>0)&&o.jt<=0)o.idle+=dt;else o.idle=Math.max(0,o.idle-dt*(hold?4:0));const bolt=o.idle>1.35+.25*hk;if(bolt&&!o.bo){o.bo=1;splash(q.x,q.z,.9+q.v*.3);snd.splash(.9);buzz(70);ui.hint('달아난다. 다시 감는다',1700)}if(!bolt)o.bo=0;
  const pull=str*(.55+.45*Math.max(o.st,0))*(run?1:.4)*(tired?.35:1),ratio=pull/lv;
  let Tt=ratio*.42+pw*(.25+ratio*.46);Tt*=cn>0?1-.36*cn:1-.22*cn;if(jump){if(hold){Tt+=.42;o.jhold+=dt}else Tt*=.4}Tt*=1+o.over*1.9;if(pt)Tt=pt.goal==='stop'?(hold?1.12:.4):pt.goal==='fast'?.42+.3*pw:.62;if(bolt)Tt=.98+.22*(o.idle-1.5);if(o.safe>0)Tt=Math.min(Tt,.82);
  o.T=damp(o.T,Tt+Math.sin(o.time*17)*.018*(run?2:1),6.5,dt);
  // 거리
  let v=0;if(pt){v=pt.goal==='fast'?1.7-2.9*Math.min(pw,1.1):pt.goal==='stop'?.35:.3}else if(o.stun>0)v-=1.6*pw;if(bolt)v+=2.6+W*2+(o.idle-1.4)*2.2;if(hold&&!jump&&!pt)v-=2.3/(1+.6*W)*pw*rv/(rv*.55+pull+.28)*(tired?1.35:1)*clamp(1.35-o.T*.55,.2,1);if(run)v+=1.45*Math.min(2,Math.sqrt(str))*(hold?.6:1.05)*(1-.5*Math.max(cn,0));if(!hold&&!run&&!tired)v+=.12;
  o.d=clamp(o.d+v*dt,4.9,26);o.a=clamp(o.a+((run?o.rd*(.17+.05*str)*Math.min(1,9/o.d+.35)*(1-1.25*Math.max(cn,0)):0)+(hold?-o.a*.12:0)+Math.sin(o.time*1.3)*.02)*dt,-.40,.40);
  if(!tired){o.st-=dt*(o.leg?.027:.075)/(.3+str*.8)*Math.pow(rv,.45)*Math.pow(rod/Math.sqrt(rv),.55)*(pt?.3:1)*(hold?1:.32)*(run?1.35+1.3*Math.max(cn,0):1);if(o.st<=0){o.st=0;o.run=0;snd.jump();if(S.tut<7)ui.hint('지쳤다. 힘껏 돌린다',1800)}}
  if(bolt&&o.st<.3)o.st=Math.min(.3,o.st+dt*.25);
  if(o.d<5.5&&o.st>.22&&!run&&!jump&&!pt){o.run=rnd(1.3,2);o.rd=Math.random()<.5?-1:1;o.d=5.6;splash(q.x,q.z,.8);snd.splash(.7)}
  // 줄
  if(o.T>1&&!pt){o.strain+=dt*((o.T-1)*2.1+.42)*(1+o.over*5)}else if(pt){}else o.strain=Math.max(0,o.strain-dt*.75);
  if(!hold&&!run&&!tired&&!jump&&!pt&&!bolt)o.slack+=dt*.2/hk;else o.slack=Math.max(0,o.slack-dt*.8);
  if(o.T>.88&&S.tut===4&&!o.h1){o.h1=1;S.tut=5;ui.hint('붉어지면 잠깐 멈춘다',2600)}if(o.time>1.7&&S.tut===3){S.tut=4}
  if((o.strain>=1||(bolt&&(o.idle>3.7||o.d>25)))){if(S.item.leader>0&&!o.led&&!bolt){o.led=1;useIt('leader');o.strain=0;o.T=.4;o.safe=1.6;snd.good();shock(.5,.5,.8);buzz(120);ui.hint('강철 목줄이 버텼다',1800)}else{if(o.leg)boss.clear(o);return lose(bolt?'줄을 끊고 달아났다':o.over>.04?`줄이 약하다. ${GEAR.line.items[needOf(f)]}부터 버틴다`:'줄이 끊어졌다',true)}}if(o.slack>=1)return lose('줄이 느슨해져 바늘이 빠졌다',false);
  // 물고기 위치
  const [px,pz]=polar(o.a,o.d);const vx=(px-q.x)/Math.max(dt,1e-4),vz=(pz-q.z)/Math.max(dt,1e-4);q.x=px;q.z=pz;
  let yy=tired?-.06:run?-.16:-.32,pit=0;if(jump){o.jt-=dt;const u=1-o.jt/o.jT;yy=Math.sin(u*Math.PI)*o.jh;pit=Math.cos(u*Math.PI)*.95;if(Math.random()<dt*50)drops.emit(q.x+rnd(-.2,.2)*q.v,yy,q.z,2,.7,.02);
    if(o.jt<=0){splash(q.x,q.z,.8+q.v*.36);foam.add(q.x,q.z,1+q.v*.5,3);snd.splash(.9+q.v*.2);cam.shake=.5;buzz(35);if(o.jhold<.3){o.st=Math.max(0,o.st-.1)}yy=-.1}}
  o.y=jump?yy:damp(o.y,yy,5,dt);const face=run?(o.rd>0?.25:Math.PI-.25):Math.atan2(-pz,-px)+Math.sin(o.time*3)*.5+(hold?0:Math.PI*.5);
  const dh=Math.atan2(Math.sin(face-q.h),Math.cos(face-q.h));q.h+=clamp(dh,-7*dt,7*dt);q.g.position.set(q.x,o.y,q.z);q.g.rotation.set(jump?Math.sin(o.time*9)*.5:tired?.9:Math.sin(o.time*6)*.16,-q.h,jump?pit*.9:0,'YZX');q.m.scale.setScalar(q.v*(o.leg?o.big=damp(o.big||1,1.6,1.5,dt):1));
  if(pt){const k=o.vd??1;q.x=q.x*k+(o.vx||0);q.z=q.z*k+(o.vz||0);if(o.vy!==undefined)o.y=damp(o.y,o.vy,14,dt);q.g.position.set(q.x,o.y,q.z);if(o.face!==undefined)q.h=o.face;q.g.rotation.set(o.vr??q.g.rotation.x,-q.h,o.vp||0,'YZX')}
  if(o.q2)item.tail(o,dt,jump);
  const amp=pt&&o.amp!==undefined?o.amp:tired?.03:jump?.15:run?.13:.09;q.m.u.uAm.value=damp(q.m.u.uAm.value,amp,6,dt);q.m.u.uPh.value+=dt*(tired?4:run?24:14)/Math.pow(q.v,.35);q.m.u.uUnder.value=(jump||pt)&&o.y>.05?0:clamp(-o.y*5,.12,1);q.m.u.uBend.value=jump?Math.sin(o.time*13)*.22:0;
  if(!jump&&o.y<.1)FX.wake(q,vx,run||bolt,dt);FX.drip(o,o.T,dt);
  o.beat=(o.beat||0)-dt*(run||bolt?1.9:tired?.45:1);if(o.beat<0){o.beat=lerp(.36,.74,W)*rnd(.75,1.35);const k=(run||bolt?1:hold?.6:.25)*(tired?.4:1);rig.vp-=(.35+2.3*W)*k;rig.vy+=rnd(-1,1)*(.4+1.6*W)*k;cam.shake=Math.max(cam.shake,(.05+.42*W)*k);snd.thud(W*k);if(W*k>.12)buzz(Math.round(18+90*W*k))}
  o.wob-=dt*(run?9:tired?2:4);if(o.wob<0&&!jump){o.wob=1;ripple(q.x,q.z,run?.7:.32);if(run)drops.emit(q.x,.02,q.z,7+q.v*4,1.2+q.v*.5,.02,vx*.12,vz*.12);if(run&&Math.random()<.3)snd.splash(.22)}
  // 소리와 손맛
  snd.drag(bolt?1:run?clamp(.35+str*.2)*(hold?.6:1):0);snd.strain(clamp((o.T-.72)*2.4));{const c=Math.abs(inp.dth);rig.crank+=c;crank(c);if((run||bolt)&&!hold)rig.crank-=dt*(bolt?22:5)}
  rig.tension=clamp(o.T+W*.22,.12,1.4)+(run?Math.sin(o.time*31)*.02:0);rig.ty=inp.lean*.62;rig.tp=.13+(hold?.05:-.05);
  cam.ty=-o.a*.86;if(!pt)cam.tp=-.155-.12*smooth(12,5,o.d);cam.k=2.6;if(!pt)cam.tf=lerp(42,58,smooth(17,4,o.d));if(o.T>.9)cam.shake=Math.max(cam.shake,(o.T-.85)*.5);
  post.uRed.value=damp(post.uRed.value,smooth(.86,1.25,o.T)*.9+o.strain*.3,8,dt);ui.fight(Math.max(0,o.d-4.9),o.st);ui.ring(o.T,pt?(pt.goal==='tilt'?pt.side:0):run?-o.rd:0,o.strain,inp.ang,inp.lean,pt);o.isRun=run||bolt;o.isJump=jump;
  if(o.d<5.05&&(tired||o.st<.22)&&!jump&&!pt)win();
}
function lose(msg,snap){const o=F_;if(o.q2){o.q2.st='flee';o.q2.t=2;o.q2.m.u.uUnder.value=1;o.q2=null}G.st='gone';snd.fight=0;snd.drag(0);snd.strain(0);S.streak=0;save();rig.tension=0;rig.bv=-4;rig.tp=.35;G.box=0;if(snap){snd.snap();buzz([90,40,30]);cam.shake=1.1;rig.lineOn=false;post.uFlash.value=.12}else snd.plop(.7);splash(o.q.x,o.q.z,.9);o.q.st='flee';o.q.t=2.6;o.q.y=-.1;o.q.esc=snap?0:undefined;G.dim=1;if(snap)G.slow=.3;ev('lose');o.q.m.u.uUnder.value=1;fl.x=o.q.x;fl.z=o.q.z;fl.vis=false;o.q.tx=o.q.x*2;o.q.tz=o.q.z*2;const q=o.q;setTimeout(()=>{if(ags.includes(q)&&!q.f.legend)kill(q)},2600);ui.state('play');ui.hint(msg,1900);setTimeout(()=>{if(G.st==='gone'){toIdle();rig.tp=0}},1900)}
function win(){
  const o=F_,q=o.q;G.st='land';if(o.leg)boss.clear(o);G.dim=1;if(o.leg)cut.spray.emit(q.x,0,q.z,30,5,1.4,.7);o.lt=0;o.sx=q.x;o.sz=q.z;snd.fight=0;snd.drag(0);snd.strain(0);splash(q.x,q.z,1.2+q.v*.3);snd.splash(1.4);buzz([50,30,90]);cam.shake=.6;post.uRed.value=0;ui.state('play');ui.hint('');rig.tp=.45;q.m.u.uUnder.value=0;G.slow=0;if(S.tut<7)S.tut=Math.max(S.tut,5);
}
function landStep(dt){const o=F_,q=o.q;o.lt+=dt;const u=clamp(o.lt/1.05),e=1-Math.pow(1-u,1.7);const c=G.cam,fw=new V3(0,0,-1).applyQuaternion(c.quaternion),t=c.position.clone().addScaledVector(fw,2.5+q.v*.5);
  const x=lerp(o.sx,t.x,e*.75),z=lerp(o.sz,t.z,e*.75),y=lerp(0,t.y+.1,Math.sin(e*Math.PI*.56));q.x=x;q.z=z;q.g.position.set(x,y,z);q.g.rotation.set(o.lt*2.2,-q.h+o.lt*1.2,1.1*e,'YZX');q.m.u.uPh.value+=dt*17;q.m.u.uAm.value=.13;q.m.u.uBend.value=Math.sin(o.lt*12)*.2;o.y=y;
  if(o.q2)item.tail(o,dt,1);if(Math.random()<dt*70)drops.emit(x+rnd(-.4,.4)*q.v,y+rnd(-.1,.1),z,4,.9,.022);cam.tf=52;cam.tp=-.05;rig.tension=.55*(1-u);post.uBlur.value=smooth(.72,1,u);if(u>=1)showCatch()}
function showCatch(){
  const o=F_,f=o.f,isNew=!S.log[f.id];S.streak++;const size=clamp((o.L-f.len[0])/(f.len[1]-f.len[0]));const coin=Math.round(f.price*lerp(.7,2.1,Math.pow(size,1.2))*(isNew?2:1)*(1+Math.min(S.streak-1,10)*.05)*(o.perfect?1.1:1)*(o.bait==='gold'?2:1)*(o.puff?3:1));if(o.q2){item.two={q:o.q2,f:o.q2.f,L:o.q2.L,af:f.legend?f:null};o.q2.g.visible=false}if(o.puff)ev('puff');
  const r=S.log[f.id]||(S.log[f.id]={n:0,max:0}),rec=!isNew&&o.L>r.max;r.n++;r.max=Math.max(r.max,o.L);S.last=f.id;if(isNew)S.newLog=1;S.coin+=coin;S.tut=Math.max(S.tut,6);save();
  kill(o.q);G.st='hero';G.box=0;rig.lineOn=false;ui.state('hero');heroFish(f);hero={t:0,rx:.12,vx:0,flop:1.1,auto:true,f,catch:true,tilt:f.oar||f.prof===P.ribbon?1.35:1.08,by:f.oar||f.prof===P.ribbon?.36:.5};post.uHero.value=0;post.uFlash.value=f.legend?1.2:.3;{const rk=FISH.filter(x=>x.place===f.place).indexOf(f);o.tier=f.legend?3:rk>9||(isNew&&rk>5)?2:isNew||rec?1:0;party.go(f,o.tier);if(o.tier>1)snd.cue('boom')}ev('catch',{f,L:o.L,coin,perfect:o.perfect,isNew,size,rec});snd.win(FISH.filter(x=>x.place===f.place).indexOf(f)/2.8|0,f.legend);if(isNew||f.legend)buzz([60,50,60,50,120]);
  inp.lock=.7;setTimeout(()=>{ui.catch(f,o.L,coin,isNew,rec,o.tier);if(o.puff&&!isNew)$('#catch .new').textContent='두 배로 커진 놈';if(item.two)$('#catch .big').textContent='한 마리 더';ui.coin();setTimeout(()=>snd.coin(),260)},430);
}
$('#catch .big').onclick=()=>{if(inp.lock>0||!hero)return;snd.tap();$('#catch').classList.remove('on');const lo=hero.loot;let f=hero.f;G.leaveHero();if(lo){toIdle(.4);return}
  if(item.two){const n=item.two;item.two=null;F_=n;n.q.g.visible=true;showCatch();return}after(F_&&F_.af||f)};
const after=f=>{
  if(allFive()&&!S.legSeen[G.placeI]){S.legSeen[G.placeI]=1;save();toIdle(.5);setTimeout(()=>{ui.hint('깊은 곳에서 큰 그림자가 올라왔다',4200);cam.shake=.5;snd.splash(.8)},900);return}
  const hid=unlockHidden();toIdle(.4);const P1=ORDER.find(i=>!S.open[i]&&!PLACES[i].hid&&S.coin>=PLACES[i].cost)??-1;
  if(hid>=0){setTimeout(()=>{ui.hint(hid===6?'지도에 없던 곳이 하나 생겼다':'문이 하나 열려 있다. 지도를 본다',6000);cam.shake=.7;snd.cue(hid===6?'geiger':'lull2')},900);return}
  if(f.legend&&!S.end&&FISH.filter(x=>x.legend).every(x=>S.log[x.id])){S.end=1;save();setTimeout(()=>ui.hint('열 물의 주인을 모두 만났다. 그래도 물은 아직 깊다',7000),900)}
  else if(P1>0&&S.told!==P1){S.told=P1;save();setTimeout(()=>ui.hint(`${PLACES[P1].name}에 갈 수 있다`,3200),700)}
  else if(S.tut===6&&cheapest()){S.tut=7;save();setTimeout(()=>ui.hint('장비를 바꿀 돈이 모였다',3000),700)}};

/* ---------- 크게 보기 ---------- */
G.leaveHero=()=>{shop.hide();hero=null;party.stop();post.uBlur.value=0;post.uHero.value=0;post.uDim.value=1;G.hv=0};
G.menuBack=()=>{shop.hide();hero=null;party.stop();post.uHero.value=0;post.uBlur.value=1;post.uDim.value=.5};
G.showFish=f=>{shop.hide();heroFish(f);hero={t:.6,rx:.12,vx:0,flop:0,f,tilt:f.oar||f.prof===P.ribbon?1.35:1.08,by:.38}};
G.showGear=(k,lv)=>{if(heroM){heroRoot.remove(heroM);if(heroM.u)heroM.material.dispose()}heroM=k==='reel'?makeReel(lv,S.gear.line):k==='line'?makeSpool(lv):makeFloat(lv);heroRoot.add(heroM);const s=k==='reel'?6.4:k==='line'?4.7:2.25;heroM.scale.setScalar(s);hero={t:.4,rx:0,vx:0,gear:k,by:k==='float'?.34:.42,s};post.uFlash.value=.04};
G.spinHero=()=>{if(hero)hero.vx=9};
function heroStep(dt){const h=hero;h.t+=dt;if(h.haul){post.uBlur.value=damp(post.uBlur.value,1,8,dt);post.uDim.value=damp(post.uDim.value,.45,4,dt);return}const e=1-Math.exp(-h.t*4.2)*Math.cos(h.t*5.5);post.uBlur.value=damp(post.uBlur.value,1,8,dt);post.uDim.value=damp(post.uDim.value,h.f&&h.f.legend?.34:.5,4,dt);post.uHero.value=damp(post.uHero.value,1,9,dt);
  if(inp.down){const dx=inp.x-(h.lx??inp.x);h.lx=inp.x;h.vx=damp(h.vx,dx*.6,20,dt)}else{h.lx=undefined;h.vx=damp(h.vx,h.gear?.55:0,2,dt)}h.rx+=h.vx*dt;
  if(h.gear){heroRoot.position.set(0,h.by+Math.sin(h.t*1.2)*.025,0);heroRoot.rotation.set(h.gear==='reel'?.42:.12,0,h.gear==='float'?-.32:0);heroM.rotation.set(0,h.rx+(h.gear==='reel'?-.55:0),0);if(heroM.handle){heroM.handle.rotation.x=h.t*1.8;heroM.spool.rotation.x=h.t*2.4}heroM.scale.setScalar(h.s*lerp(.7,1,clamp(e)));return}
  h.flop*=Math.exp(-dt*.62);const k=h.flop*Math.max(0,Math.sin(h.t*2.1));heroRoot.position.set(0,h.by-(1-e)*1.4,0);heroRoot.rotation.set(0,Math.sin(h.t*.55)*.24,h.tilt+Math.sin(h.t*1.3)*.022);heroM.rotation.set(h.rx+(h.f.flat===1?1.05:h.f.flat||0)+Math.sin(h.t*.8)*.1,0,0);const u=heroM.u;u.uPh.value+=dt*(3.2+k*24);u.uAm.value=.016+k*.075;u.uBend.value=Math.sin(h.t*1.1)*.03+k*.12*Math.sin(h.t*15);}

/* ---------- 이동 ---------- */
/* 떡밥 덩어리 */
const chumB=(()=>{const g=new THREE.SphereGeometry(.17,40,28),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=new V3().fromBufferAttribute(p,i),k=1+.3*(jf(v.x*16+3,v.y*16+v.z*9)-.5)+.12*(jn(v.x*60,v.z*60+v.y*40)-.5);p.setXYZ(i,v.x*k,v.y*k*.9,v.z*k)}g.computeVertexNormals();const m=new THREE.Mesh(g,std({color:'#a9793f',roughness:.95}));m.visible=false;G.scene.add(m);return m})();G.chumB=chumB;
const ringBell=()=>{if(ags.some(q=>q.f.legend)){ui.hint('이미 아래에 있다',1600);return}useIt('bell');snd.cue('title');shock(.5,.5,.8);buzz([200,80,200]);cam.shake=.8;ripple(0,-11,2);const f=FISH.find(f=>f.place===G.placeI&&f.legend),q=spawn(f);[q.x,q.z]=polar(rnd(-.15,.15),15);q.belled=1;ui.hint('깊은 곳에서 큰 그림자가 올라왔다',3600)};G.useItem=k=>{if(G.st!=='idle'||!(S.item[k]>0))return;snd.tap();if(k==='bell')return ringBell();if(k==='leader'){ui.hint('줄이 끊어질 때 저절로 쓴다',1800);return}if(k==='bolt'){ui.hint('싸우는 중에 누른다',1800);return}if(k==='mask')return item.mask();if(k==='chum'||ITEMS[k].th){if(k==='trap'&&S.trap[G.placeI]){ui.hint('이 물에는 이미 통발이 있다',1800);return}G.arm=G.arm===k?null:k;if(G.arm)ui.hint(k==='chum'?'당겼다 놓으면 떡밥을 던진다':ITEMS[k].desc,2600)}else{G.bait=G.bait===k?null:k;G.shn=0;if(G.bait)ui.hint(ITEMS[k].desc,2200)}ui.items()};
const clearHero=()=>{$('#haul').classList.remove('on');if(hero){$('#catch').classList.remove('on');G.leaveHero()}};
G.travel=(i,then)=>{clearHero();item.two=null;S.place=i;save();G.st='move';ui.state('play');G.fade=0;snd.whoosh();setTimeout(()=>{setPlace(i);G.fade=1;toIdle(.6);if(then){then();return}cam.pitch=.06;ui.where()},650)};
function setPlace(i){loadPlace(i);populate();cut.warm(FISH.find(f=>f.place===i&&f.legend));snd.place(i);boil=null;nextBoil=rnd(14,26);chum=null;G.arm=null;FX.rollT=FX.roll=0;G.birdU.value.w=0;if(U.uTime.value<1)U.uTime.value=10}

/* ---------- 제목 ---------- */
let title=null;
function makeTitle(){const c=document.createElement('canvas');c.width=1024;c.height=1024;const k=c.getContext('2d');k.fillStyle='#fff';k.textAlign='center';k.textBaseline='alphabetic';const put=(t,y,w,h)=>{k.save();k.font="700 400px Antonio,'Arial Narrow',sans-serif";const m=k.measureText(t),H=m.actualBoundingBoxAscent;k.translate(512,y);k.scale(w/m.width,h/H);k.fillText(t,0,0);k.restore()};put('SLACK',470,980,430);put('TIDE',990,980,470);
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),mat('varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',`varying vec2 vUv;varying vec3 vW;uniform sampler2D tT;uniform float uO;void main(){float a=texture2D(tT,vUv).r;a*=texture2D(tT,vUv).a;if(vW.y<0.)discard;vec3 c=mix(vec3(1.9,1.35,.95),vec3(1.5,1.55,1.6),smoothstep(0.,8.,vW.y));c+=uSunC*uSunI*.35*exp(-length(vW.xy-vec2(-2.2,1.5))*.22);float m=fbm3(vec2(vW.x*.22+uTime*.05,vW.y*.5-uTime*.02));a*=mix(smoothstep(.25,.6,m+vW.y*.16),1.,.35);gl_FragColor=vec4(c,a*uO);}`,{tT:{value:t},uO:{value:1}},{transparent:true,depthWrite:false,side:THREE.DoubleSide}));
  m.scale.set(8.6,8.0,1);m.position.set(0,4.15,-19);m.renderOrder=6;title=m;G.scene.add(m)}
$('#go').onclick=()=>{if(start.went)return;start.went=1;askTilt();snd.init();snd.place(S.place);$('#intro').classList.remove('on');start.go();setTimeout(()=>{G.st='sinkt';title.userData.t=0;cam.k=1.1;cam.tp=-.17;cam.tf=62},450);setTimeout(()=>{ui.where();toIdle(.2);cam.k=1.1},2700)};
$('#go').onpointerdown=()=>start.poke();$('#go').onpointercancel=$('#go').onpointerleave=()=>start.off();

/* ---------- 입력 ---------- */
const T=$('#touch');let pid=null;
const cT=$('#catch'),dn_=e=>{if(pid!==null||e.button>0)return;if(e.target.closest&&e.target.closest('button'))return;pid=e.pointerId;try{e.currentTarget.setPointerCapture(pid)}catch(_){}if(G.st==='hero'||ui.open_){inp.down=true;inp.x=e.clientX}else press(e.clientX,e.clientY)},mv_=e=>{if(e.pointerId===pid)move(e.clientX,e.clientY)},up_=e=>{if(e.pointerId!==pid)return;pid=null;if(G.st==='hero'||ui.open_)inp.down=false;else release()};
for(const el of[T,cT,$('#sheet')]){el.addEventListener('pointerdown',e=>{if(el.id==='sheet'&&!el.classList.contains('live'))return;dn_(e)});el.addEventListener('pointermove',mv_);el.addEventListener('pointerup',up_);el.addEventListener('pointercancel',up_)}
document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());
addEventListener('keydown',e=>{if(e.code==='Escape'&&ui.open_)$('#sheet .x').click();if(e.code==='ArrowLeft'||e.code==='KeyA')inp.key=-1;if(e.code==='ArrowRight'||e.code==='KeyD')inp.key=1});addEventListener('keyup',e=>{if(['ArrowLeft','KeyA','ArrowRight','KeyD'].includes(e.code))inp.key=0});
/* 개발자 버튼 */
const unlockHidden=()=>{const any=p=>FISH.some(f=>f.place===p&&S.log[f.id]);const n=FISH.filter(f=>f.legend&&S.log[f.id]).length;for(const [i,ok]of[[6,n>=4||any(6)],[7,!!S.log.worker||any(7)]])if(ok&&!S.open[i]){S.open[i]=1;save();return i}return -1};
G.devBoss=f=>{clearHero();const go=()=>{while(ags.some(q=>q.f.legend))kill(ags.find(q=>q.f.legend));const q=spawn(f);[q.x,q.z]=polar(rnd(-.12,.12),13);q.born=1;q.w=q.t=1;q.t=.9;S.tut=Math.max(S.tut,3);G.st='wait';hook(q);G.devGear=5};if(G.placeI!==f.place)G.travel(f.place,go);else{toIdle(0);go()}};
G.devCut=f=>{clearHero();const go=()=>{G.st='cut';ui.state('cut');cut.start(f,()=>toIdle(.3))};if(G.placeI!==f.place)G.travel(f.place,go);else go()};
let wipe=0;
document.body.classList.toggle('dev',!!S.dev);{let n=0,t0=0;$('#name').onclick=()=>{const t=performance.now();n=t-t0<1200?n+1:1;t0=t;if(n<10)return;n=0;S.dev=S.dev?0:1;save();$('#dev').classList.remove('on');document.body.classList.toggle('dev',!!S.dev);snd.init();snd.buy();ui.hint(S.dev?'개발자 버튼을 켰다':'개발자 버튼을 숨겼다',1800)}}
$('#devb').onclick=()=>{if(!['idle','hero'].includes(G.st)&&!$('#dev').classList.contains('on'))return;snd.init();snd.tap();const d=$('#dev');if(d.classList.toggle('on'))devDraw()};
function devDraw(){const d=$('#dev'),L=ORDER.map(i=>[i,PLACES[i],FISH.find(f=>f.place===i&&f.legend)]);wipe=0;
  d.innerHTML=`<h4>보스 바로 잡아 보기</h4>${L.map(([i,p,f])=>`<div class="r"><b>${f.name}</b><button class="on" data-boss="${f.id}">낚기</button><button data-cut="${f.id}">컷신</button></div>`).join('')}<h4>이동</h4><div class="g">${L.map(([i,p])=>`<button data-go="${i}" class="${i===G.placeI?'on':''}">${p.name}</button>`).join('')}</div>
   <h4>도구</h4><div class="g"><button data-c="easy" class="${G.devEasy?'on':''}">보스 금방 지침</button><button data-c="coin">돈 10만</button><button data-c="gear">장비와 아이템 가득</button><button data-c="open">장소 모두 열기</button><button data-c="log">도감 모두 채우기</button><button data-c="boil">어군 부르기</button><button data-c="wipe">기록 지우기</button></div>`;
  const off=()=>d.classList.remove('on');
  d.querySelectorAll('button').forEach(b=>b.onclick=()=>{const {go,boss,cut:ct,c}=b.dataset;snd.tap();
    if(go!==undefined){off();if(+go!==G.placeI)G.travel(+go);return}
    if(boss){off();G.devBoss(FISH.find(f=>f.id===boss));return}if(ct){off();G.devCut(FISH.find(f=>f.id===ct));return}
    if(c==='easy')G.devEasy=!G.devEasy;if(c==='coin')S.coin+=100000;if(c==='gear'){for(const k in S.gear)S.gear[k]=5;rig.gear(5,5,5);for(const k in ITEMS)S.item[k]=9;ui.items()}if(c==='open')S.open=PLACES.map(()=>1);if(c==='log')FISH.forEach(f=>S.log[f.id]=S.log[f.id]||{n:1,max:f.len[1]*.8});if(c==='boil'){nextBoil=0;S.tut=Math.max(S.tut,3);off()}
    if(c==='wipe'){if(!wipe){wipe=1;b.textContent='정말 지우려면 한 번 더';return}localStorage.removeItem(KEY);location.reload();return}
    save();ui.coin();ui.nav();devDraw()})}

/* ---------- 한 프레임 ---------- */
G.slow=0;G.fade=1;G.box=0;const camV=new V3();
function step(dt0){
  if(G.slow>0)G.slow-=dt0;const dt=dt0*(G.slow>0?.28:G.st==='land'?.62:1);G.t+=dt;U.uTime.value+=dt;inp.lock-=dt0;const t=U.uTime.value;inpStep(dt0);
  worldStep(dt,t);start.step(dt0);shop.step(dt0);FX.step(dt0);party.step(dt0);
  if(chum){chum.t-=dt;chum.n-=dt;if(chum.n<0){chum.n=rnd(.15,.5);const a=rnd(6.28),r=rnd(0,2);ripple(chum.x+Math.cos(a)*r,chum.z+Math.sin(a)*r,.35);if(Math.random()<.4)drops.emit(chum.x+Math.cos(a)*r,.02,chum.z+Math.sin(a)*r,5,1.2,.018);if(Math.random()<.25)foam.add(chum.x+Math.cos(a)*r,chum.z+Math.sin(a)*r,.4,2)}if(chum.t<0){chum=null;for(const q of ags.slice())if(q.ex&&q.st==='wander')kill(q)}}
  if(!hero&&['fight','gone','land','cutin'].includes(G.st))post.uDim.value=damp(post.uDim.value,G.dim??1,7,dt0);
  if(G.st==='aim'){const dy=inp.y-inp.y0,H=innerHeight;cast.pw=clamp((dy-18)/(H*.24));cast.r=lerp(MINR,MAXR,cast.pw);cast.a=clamp(cast.a0+(inp.x-inp.x0)/innerWidth*.95,-MAXA,MAXA);const on=dy>18;rig.tp=on?.25+cast.pw*.85:0;rig.ty=0;rig.aim.visible=on;if(on){const [x,z]=polar(cast.a,cast.r);rig.aim.position.set(x,waveY(x,z)+.03,z);const s=.75+cast.r*.035;rig.aim.scale.set(s,1,s);const near=boil&&Math.hypot(boil.x-x,boil.z-z)<3;rig.aim.material.uniforms.uK.value=near?1:0;ui.hint('')}cam.ty=-cast.a*.9;cam.k=5}
  if(G.st==='fly'){cast.t+=dt;if(!cast.go&&cast.t>.13){cast.go=true;cast.p0=rig.tip.clone();cast.t=.13;fl.vis=!cast.th;rig.lineOn=!cast.th||cast.th==='rake';if(cast.tb)cast.tb.visible=true;cast.T=.62+cast.r*.026}if(cast.go){const u=clamp((cast.t-.13)/cast.T);fl.x=lerp(cast.p0.x,cast.x,u);fl.z=lerp(cast.p0.z,cast.z,u);fl.y=lerp(cast.p0.y,0,u)+Math.sin(u*Math.PI)*(1.2+cast.r*.09);fl.tilt=u*9;rig.fly=1-u*.6;if(u>.25)rig.tp=-.3;if(cast.tb){cast.tb.position.set(fl.x,fl.y,fl.z);cast.tb.rotation.set(u*7,u*5,0)}if(cast.th&&Math.random()<dt*40)drops.emit(fl.x,fl.y,fl.z,1,.3,.02);if(u>=1){rig.fly=0;land()}}}
  if(G.st==='wait')waitStep(dt);
  if(G.st==='wait'||(G.st==='gone'&&fl.vis)){const ty=item.rk?-.12:fl.bite?-.62:0;fl.sv+=((ty-fl.sink)*46-fl.sv*5.2)*dt;fl.sink+=fl.sv*dt;fl.y=waveY(fl.x,fl.z)+fl.sink+.02;fl.tilt=damp(fl.tilt%6.283,0,6,dt)}
  if(G.st==='cutin'&&(G.cutT-=dt0)<=0){G.st='cut';const o=F_;G.dim=1;cut.start(o.f,()=>{G.st='fight';snd.fight=1;snd.leg=true;ui.state('fight');G.box=.06;inp.lock=0;o.safe=1.4;o.next=.5;cam.yaw=-o.a*.86;cam.pitch=-.2;cam.fov=50})}
  if(G.st==='fight')fightStep(dt);if(G.st==='land')landStep(dt);if(hero)heroStep(dt0);
  for(const q of ags.slice())if(q.st!=='hooked'&&q.st!=='stun')agStep(q,dt);
  item.step(dt,dt0);
  if(G.st==='sinkt'){title.userData.t+=dt;const u=title.userData.t/2.3;title.position.y=4.15-8.6*u*u;if(Math.random()<dt*8)ripple(rnd(-4,4),-18.6,.8);if(u>=1&&title){G.scene.remove(title);title.visible=false}}
  // 어군
  if(['idle','aim','wait','fly'].includes(G.st)){nextBoil-=dt;if(nextBoil<0&&!boil&&S.tut>2){const[x,z]=polar(rnd(-.33,.33),rnd(10,18));boil={x,z,t:24,n:0};G.birdU.value.set(x,0,z,1);snd.gull();if(!S.boil&&G.st==='idle'){S.boil=1;ui.hint('새가 모인 곳에 물고기 떼가 있다',3600)}}
    if(boil){boil.t-=dt;boil.n-=dt;if(boil.n<0){boil.n=rnd(.12,.5);const x=boil.x+rnd(-1.3,1.3),z=boil.z+rnd(-1.3,1.3);Math.random()<.35?splash(x,z,.3):(ripple(x,z,.5),drops.emit(x,.02,z,8,1.6,.02));if(Math.random()<.25)snd.nib()}if(boil.t<0){boil=null;nextBoil=rnd(34,62)}}
    nextJump-=dt;if(nextJump<0){nextJump=rnd(3,8);const q=ags[Math.random()*ags.length|0];if(q&&q.st==='wander'){ripple(q.x,q.z,.55);if(Math.random()<.5)drops.emit(q.x,.02,q.z,6,1.1,.018)}}}
  G.birdU.value.w=damp(G.birdU.value.w,boil?1:0,1.2,dt);nextBird-=dt;if(nextBird<0){nextBird=rnd(6,16);snd.bird()}
  // 카메라
  if(G.st==='title'){cam.ty=Math.sin(t*.12)*.018;cam.tp=-.035;cam.tf=62}else if(G.st==='wait'){const a=angOf(fl.x,fl.z),d=Math.hypot(fl.x,fl.z);cam.ty=-a*.94;cam.tp=-.15-.1*smooth(12,5,d);cam.tf=lerp(50,33,smooth(6,20,d));cam.k=1.7}else if(G.st==='fly'){cam.ty=-cast.a*.92;cam.tp=-.12}
  else if(G.st==='idle'){cam.ty=damp(cam.ty,0,1,dt)}
  cam.yaw=damp(cam.yaw,cam.ty,cam.k,dt);cam.pitch=damp(cam.pitch,cam.tp,cam.k,dt);cam.fov=damp(cam.fov,cam.tf,cam.k,dt);cam.shake*=Math.exp(-dt0*5);const sh=cam.shake*.012,sw=G.sway||[0,0,0],br=Math.sin(t*.9)*.0025;
  G.cam.position.set(0,3.3+sw[2]+Math.sin(t*.9)*.008,0);G.cam.rotation.set(cam.pitch+sw[0]+br+rnd(-sh,sh),cam.yaw+rnd(-sh,sh),sw[1]+rnd(-sh,sh)*.5+FX.roll);if(Math.abs(G.cam.fov-cam.fov)>.005){G.cam.fov=cam.fov;G.cam.updateProjectionMatrix()}
  // 낚싯대
  if(F_&&(G.st==='fight'||G.st==='land'||G.st==='cutin')){const o=F_,q=o.q;rig.end.set(q.x,o.y,q.z).add(new V3(Math.cos(q.h)*q.v*.47*(G.st==='land'?.3:1),0,Math.sin(q.h)*q.v*.47*(G.st==='land'?.3:1)));rig.slack=clamp(.35-o.T,0,.3);rig.load.subVectors(rig.end,rig.tip).normalize();rig.lineOn=true}
  else{rig.end.set(fl.x,fl.y+.02,fl.z);rig.load.set(0,-.4,-1).normalize();rig.slack=G.st==='wait'?(item.rk?(inp.pw>.15?0:.12):fl.bite?.05:.42):.1;if(G.st==='wait'){rig.tension=damp(rig.tension,item.rk?item.rk.T:fl.bite?.34:inp.down?.2:.03,8,dt)}if(G.st==='aim')rig.tension=.0}
  rig.grp.visible=!hero&&G.st!=='title'&&!cut.on();rig.step(dt);
  if(rig.float){rig.float.visible=fl.vis&&!item.rk&&(G.st==='fly'||G.st==='wait');rig.float.position.set(fl.x,fl.y,fl.z);rig.float.rotation.set(fl.tilt+Math.sin(t*1.6)*.05,0,Math.sin(t*1.25)*.06)}
  {let s=0;const o=F_;if(G.st==='wait'&&cur&&cur.st==='bite')s=.3;else if(G.st==='cutin')s=.3;else if(G.st==='fight'&&o){const w=o.w8;s=.1+.16*w;if(inp.pw>.15)s=.24+.38*w+.2*Math.min(1,o.T);if(o.isRun)s=.5+.6*w;else if(o.isJump)s=.3;if(o.T>1)s=1}else if(G.st==='land')s=.5;hum(s)}
  post.uFade.value=damp(post.uFade.value,G.fade,7,dt0);post.uBox.value=damp(post.uBox.value,G.box,4,dt0);post.uFlash.value*=Math.exp(-dt0*6);if(G.st!=='fight')post.uRed.value=damp(post.uRed.value,0,6,dt0);cut.spray.step(cut.on()?0:dt);if(cut.on())cut.step(dt0);
}
G.step=step;G.S=S;G.ags=ags;G.fl=fl;G.camS=cam;G.inp=inp;G.press=press;G.release=release;G.move=move;Object.defineProperty(G,'F',{get:()=>F_});Object.defineProperty(G,'cur',{get:()=>cur});G.toIdle=toIdle;G.spawn=spawn;G.setPlace=setPlace;
let last=0,acc=[],slowN=0,qPrev=null,qDone=false;
function loop(n){requestAnimationFrame(loop);if(G.manual)return;const dt=Math.min(.05,(n-last)/1000||.016);const raw=n-last;last=n;step(dt);renderFrame();
  // 느린 기기에서는 해상도를 스스로 낮춘다
  if(raw<200&&!document.hidden&&!qDone){acc.push(raw);if(acc.length>=60){acc.sort((a,b)=>a-b);const m=acc[30];acc=[];
    if(qPrev&&m>qPrev.m*.92){G.q=qPrev.q;qDone=true;resize();return} // 줄여도 그대로면 화면 주사율 탓이다
    qPrev=null;if(m>21.5&&G.q>.55){if(++slowN>1){qPrev={m,q:G.q};G.q*=.84;slowN=0;resize()}}else slowN=0}}}
(async()=>{const bar=$('#ld u'),nx=()=>new Promise(r=>setTimeout(r,30));bar.style.width='25%';await nx();resize();
  try{await Promise.race([Promise.all([document.fonts.load("700 80px Antonio",'SLACK TIDE'),document.fonts.load("700 30px 'Gowun Batang'",'새벽 호수')]),new Promise(r=>setTimeout(r,2500))])}catch(e){}
  bar.style.width='50%';await nx();unlockHidden();if(!S.open[S.place])S.place=0;setPlace(S.place);rig.gear(S.gear.reel,S.gear.line,S.gear.float);makeTitle();bar.style.width='80%';await nx();cam.pitch=.05;step(.016);renderFrame();ui.coin();ui.nav();bar.style.width='100%';await nx();
  start.make();G.st='title';ui.state('intro');$('#intro').classList.add('on');requestAnimationFrame(loop)})();
