// 소리: 전부 즉석 합성
'use strict';
const snd=(()=>{
  let c,out,rev,amb,mus,on=true,nb;const o={};
  const noise=()=>{const b=c.createBuffer(1,c.sampleRate*3,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b};
  o.init=()=>{if(c){if(c.state==='suspended')c.resume();return}try{c=new (window.AudioContext||webkitAudioContext)()}catch(e){return}
    out=c.createGain();out.gain.value=on?.9:0;const cp=c.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=4;out.connect(cp).connect(c.destination);nb=noise();
    rev=c.createConvolver();{const L=c.sampleRate*3.6,b=c.createBuffer(2,L,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);let lp=0;for(let i=0;i<L;i++){const t=i/L;lp+=((Math.random()*2-1)-lp)*(.55-.45*t);d[i]=lp*Math.pow(1-t,2.6)}}rev.buffer=b}const rg=c.createGain();rg.gain.value=.55;rev.connect(rg).connect(out);
    mus=c.createGain();mus.gain.value=.5;mus.connect(out);mus.connect(rev);
    // 감는 소리, 풀리는 소리는 계속 켜 두고 세기만 바꾼다
    const s=c.createBufferSource();s.buffer=nb;s.loop=true;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=3200;f.Q.value=3;o.dg=c.createGain();o.dg.gain.value=0;const am=c.createGain();am.gain.value=.5;o.dl=c.createOscillator();o.dl.type='sawtooth';o.dl.frequency.value=70;o.dl.connect(am.gain);o.dl.start();s.connect(f).connect(am).connect(o.dg).connect(out);s.start();
    const w=c.createOscillator();w.type='sine';w.frequency.value=400;o.wg=c.createGain();o.wg.gain.value=0;const wf=c.createBiquadFilter();wf.type='bandpass';wf.frequency.value=700;wf.Q.value=2;w.connect(wf).connect(o.wg).connect(out);w.start();o.wo=w;
    if(o.pl!=null)o.place(o.pl);tick()};
  const env=(g,t,a,d,v)=>{g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
  const tone=(f,t,d,v,type='sine',to=out,a=.004,f2)=>{const s=c.createOscillator(),g=c.createGain();s.type=type;s.frequency.setValueAtTime(f,t);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+d);env(g,t,a,d,v);s.connect(g).connect(to);s.start(t);s.stop(t+a+d+.05)};
  const nz=(t,d,v,ty,f,Q=1,f2,to=out,a=.004)=>{const s=c.createBufferSource(),g=c.createGain(),b=c.createBiquadFilter();s.buffer=nb;b.type=ty;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);b.Q.value=Q;env(g,t,a,d,v);s.connect(b).connect(g).connect(to);s.start(t,Math.random()*2);s.stop(t+a+d+.05)};
  const ok=()=>c&&c.state==='running';
  o.toggle=()=>{on=!on;if(out)out.gain.linearRampToValueAtTime(on?.9:0,c.currentTime+.1);return on};o.set=v=>{on=v;if(out)out.gain.value=v?.9:0};
  o.whoosh=()=>{if(!ok())return;const t=c.currentTime;nz(t,.34,.5,'bandpass',500,1.4,2600,out,.09)};
  o.plop=(s=1)=>{if(!ok())return;const t=c.currentTime;tone(620/s,t,.11,.34,'sine',out,.003,190/s);tone(300/s,t+.05,.16,.22,'sine',out,.004,900/s);nz(t,.22*s,.18*s,'lowpass',2600,.6,500);o.wetv(.15,t)};
  o.wetv=(v,t)=>nz(t,.5,v,'bandpass',900,.8,300,rev);
  o.splash=(s=1)=>{if(!ok())return;const t=c.currentTime;nz(t,.7*s+.2,.55*Math.min(1.2,s),'lowpass',5200,.5,380);nz(t+.07,.9*s,.24*s,'highpass',2600,.5,5200);tone(130,t,.24,.45*Math.min(1,s),'sine',out,.003,46);for(let i=0;i<7*s;i++)tone(rnd(500,1500),t+rnd(.1,.7),.06,.05,'sine',out,.002,rnd(1300,2600));o.wetv(.3*s,t)};
  o.nib=()=>{if(!ok())return;const t=c.currentTime;tone(980,t,.05,.16,'sine',out,.002,540);tone(500,t+.02,.07,.08,'sine',out,.002,860)};
  o.bite=()=>{if(!ok())return;const t=c.currentTime;tone(420,t,.18,.5,'sine',out,.002,92);tone(260,t+.07,.2,.3,'sine',out,.003,720);nz(t,.2,.3,'lowpass',1600,.7,300);tone(1318,t+.02,.7,.1,'triangle',rev);tone(1975,t+.09,.8,.09,'triangle',rev)};
  o.hook=(p)=>{if(!ok())return;const t=c.currentTime;nz(t,.12,.5,'bandpass',1500,2,420);tone(88,t,.3,.7,'sine',out,.002,40);if(p){tone(1568,t+.03,.9,.12,'triangle',mus);tone(2349,t+.1,1.1,.1,'triangle',mus)}};
  o.click=(v=.09)=>{if(!ok())return;const t=c.currentTime;nz(t,.018,v,'bandpass',2600+rnd(500),5);tone(1900,t,.012,v*.4,'square')};
  o.drag=(v)=>{if(!ok())return;o.dg.gain.setTargetAtTime(v*.5,c.currentTime,.04);o.dl.frequency.setTargetAtTime(46+v*70,c.currentTime,.05)};
  o.strain=(v)=>{if(!ok())return;o.wg.gain.setTargetAtTime(v*.16,c.currentTime,.05);o.wo.frequency.setTargetAtTime(420+v*420,c.currentTime,.06)};
  o.snap=()=>{if(!ok())return;const t=c.currentTime;nz(t,.05,.9,'highpass',2800,.7);tone(1700,t,.3,.4,'sawtooth',out,.001,120);tone(2100,t,.9,.16,'triangle',rev,.001,300)};
  o.thud=w=>{if(!ok())return;const t=c.currentTime;tone(lerp(120,58,w),t,.13+w*.12,.18+w*.4,'sine',out,.003,lerp(60,28,w));if(w>.4)nz(t,.09,.1*w,'lowpass',260,.8,90)};
  o.pop=()=>{if(!ok())return;const t=c.currentTime;nz(t,.5,.22,'lowpass',1500,.6,160,out);tone(90,t,.28,.3,'sine',out,.003,34);for(let i=0;i<7;i++)nz(t+.12+rnd(.5),.02,.05,'highpass',4200,1)};
  o.good=()=>{if(!ok())return;const t=c.currentTime,r=SC[o.pl||0].r*4;[1,1.25,1.5,2].forEach((k,i)=>tone(r*k,t+i*.045,.5,.11,'triangle',mus));tone(70,t,.4,.6,'sine',out,.003,30);nz(t,.3,.35,'bandpass',1800,.8,500)};
  o.warn=()=>{if(!ok())return;const t=c.currentTime;for(const q of[0,.11]){tone(196,t+q,.1,.28,'square',out,.003,185);tone(392,t+q,.09,.1,'square',rev)}};
  o.bad=()=>{if(!ok())return;const t=c.currentTime;tone(150,t,.45,.5,'sawtooth',out,.004,52);nz(t,.4,.4,'lowpass',900,.7,140)};
  o.jump=()=>{if(!ok())return;const t=c.currentTime;[659,988,1318].forEach((f,i)=>tone(f,t+i*.05,.5,.07,'triangle',mus))};
  o.tap=()=>{if(!ok())return;const t=c.currentTime;tone(740,t,.05,.09,'triangle');nz(t,.02,.07,'highpass',3000)};
  o.coin=()=>{if(!ok())return;const t=c.currentTime;[1568,2093,2637].forEach((f,i)=>{tone(f,t+i*.055,.32,.09,'triangle');tone(f*2.01,t+i*.055,.16,.03)})};
  o.buy=()=>{if(!ok())return;const t=c.currentTime;[392,523,659,784,1046].forEach((f,i)=>{tone(f,t+i*.06,.8,.11,'triangle',mus)});nz(t,.3,.1,'highpass',5000,.6)};
  o.win=(lv,leg)=>{if(!ok())return;const t=c.currentTime,r=SC[o.pl||0].r*2;const ch=leg?[1,1.25,1.5,2,2.5,3,4]:[1,1.25,1.5,2].concat(lv>2?[2.5,3]:[]);ch.forEach((k,i)=>{bell(r*k*2,t+i*(leg?.13:.075),leg?3.2:1.9,.16)});if(leg)[.25,.5,.75,1].forEach(k=>pad(r*k*2,t,6,.09))};
  o.gull=()=>{if(!ok())return;const t=c.currentTime,n=2+rnd(3)|0;for(let i=0;i<n;i++){const s=c.createOscillator(),g=c.createGain(),b=c.createBiquadFilter();s.type='sawtooth';const q=t+i*.32;s.frequency.setValueAtTime(900,q);s.frequency.linearRampToValueAtTime(1350,q+.07);s.frequency.exponentialRampToValueAtTime(760,q+.27);b.type='bandpass';b.frequency.value=1900;b.Q.value=2.4;env(g,q,.03,.24,.05);s.connect(b).connect(g);g.connect(out);g.connect(rev);s.start(q);s.stop(q+.4)}};
  // 음악
  var SC=[{r:73.42*2,s:[0,2,4,7,9]},{r:65.41*2,s:[0,3,5,7,10]},{r:61.74*2,s:[0,2,3,7,10]},{r:55*2,s:[0,2,5,7,11]},{r:58.27*2,s:[0,1,5,7,8]},{r:87.31*2,s:[0,2,4,7,9]},{r:46.25*2,s:[0,1,3,6,7]},{r:65.41*4,s:[0,4,7,9,11]},{r:77.78*2,s:[0,2,5,7,9]},{r:51.91*2,s:[0,3,7,10,14]}];
  const bell=(f,t,d,v)=>{const m=c.createOscillator(),mg=c.createGain(),s=c.createOscillator(),g=c.createGain();m.frequency.value=f*2.0;mg.gain.setValueAtTime(f*.9,t);mg.gain.exponentialRampToValueAtTime(f*.02,t+d*.4);m.connect(mg).connect(s.frequency);s.frequency.value=f;env(g,t,.006,d,v);s.connect(g).connect(mus);m.start(t);s.start(t);m.stop(t+d+.1);s.stop(t+d+.1)};
  const pad=(f,t,d,v)=>{for(const q of[-3,4]){const s=c.createOscillator(),g=c.createGain(),b=c.createBiquadFilter();s.type='sawtooth';s.frequency.value=f;s.detune.value=q*2;b.type='lowpass';b.frequency.setValueAtTime(200,t);b.frequency.linearRampToValueAtTime(620,t+d*.45);b.frequency.linearRampToValueAtTime(180,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.5,t+d*.35);g.gain.linearRampToValueAtTime(0,t+d);s.connect(b).connect(g).connect(mus);s.start(t);s.stop(t+d+.05)}};
  let nx=0,bar=0,last=2;o.fight=0;o.leg=false;
  const tick=()=>{setTimeout(tick,120);if(!ok()||document.hidden)return;const t=c.currentTime;if(nx<t)nx=t+.1;
    while(nx<t+.5){const S=SC[o.pl||0],n=(k)=>S.r*Math.pow(2,(S.s[((k%5)+5)%5]+12*Math.floor(k/5))/12);
      if(o.fight){const sp=o.leg?.3:.36;if(bar%2===0)tone(o.leg?52:62,nx,.26,.5,'sine',out,.003,34);if(bar%8===3||bar%8===6)nz(nx,.09,.09,'bandpass',900,1.2);if(bar%4===0||bar%8===3)tone(n((bar>>3)%2?1:0)/2,nx,.3,.13,'triangle',mus,.01);if(o.leg&&bar%16===0)pad(n(0)/2,nx,5,.12);if(bar%8===5)bell(n(5+rnd(4)|0),nx,.7,.05);nx+=sp;bar++}
      else{if(bar%16===0){const k=[0,3,1,2][(bar>>4)%4];pad(n(k)/2,nx,9.5,.075);pad(n(k+2),nx,9.5,.05)}if(Math.random()<(bar%4===0?.62:.2)){last=clamp(last+(rnd(-2.6,2.6)|0),0,11);bell(n(last+3),nx+rnd(.03),2.8,.085);if(Math.random()<.25)bell(n(last+5),nx+.3,2.4,.045)}nx+=.56;bar++}}};
  o.place=i=>{o.pl=i;if(!c)return;if(amb){const a=amb;a.gain.linearRampToValueAtTime(0,c.currentTime+1);setTimeout(()=>a.disconnect(),1200)}amb=c.createGain();amb.gain.value=0;amb.gain.linearRampToValueAtTime(1,c.currentTime+2);amb.connect(out);
    const lay=(ty,f,Q,v,lf,ld)=>{const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();s.buffer=nb;s.loop=true;b.type=ty;b.frequency.value=f;b.Q.value=Q;g.gain.value=v;l.frequency.value=lf;lg.gain.value=v*ld;l.connect(lg).connect(g.gain);s.connect(b).connect(g).connect(amb);s.start(0,Math.random()*2);l.start()};
    if(i===0){lay('lowpass',420,.4,.07,.13,.6);lay('bandpass',1300,1.2,.016,.31,.9)}if(i===1){lay('lowpass',380,.4,.05,.1,.5);lay('bandpass',4300,14,.05,7.3,1);lay('bandpass',5100,18,.035,11.1,1)}if(i===2){lay('lowpass',520,.5,.17,.11,.75);lay('bandpass',900,.7,.05,.17,.9)}if(i===3){lay('bandpass',480,1.6,.09,.07,.8);lay('bandpass',1500,3,.02,.19,.9);lay('lowpass',240,.4,.09,.12,.5)}
    if(i===4){lay('lowpass',340,.4,.06,.09,.5);lay('bandpass',3600,16,.045,9.3,1);lay('bandpass',620,9,.03,2.1,1)}if(i===5){lay('lowpass',600,.4,.11,.13,.8);lay('highpass',4200,.4,.008,.21,.9)}
    if(i===6){lay('lowpass',150,.8,.22,.07,.4);lay('bandpass',118,14,.35,.23,.3);lay('highpass',5200,.5,.006,.4,.8)}if(i===8){lay('lowpass',900,.4,.13,.21,.25);lay('bandpass',2600,.5,.035,.37,.3);lay('lowpass',260,.5,.12,.09,.4)}if(i===9){lay('highpass',2600,.4,.03,.3,.2);lay('bandpass',1200,.6,.035,.17,.4);lay('lowpass',140,.8,.16,.06,.5);lay('bandpass',120,20,.12,.4,.2)}if(i===7){lay('lowpass',300,.4,.05,.08,.6);lay('bandpass',240,20,.10,.05,.5)}};
  o.bird=()=>{if(!ok())return;const t=c.currentTime;if(o.pl===0){const n=2+rnd(4)|0,f=rnd(2300,3600);for(let i=0;i<n;i++)tone(f*rnd(.95,1.08),t+i*.13,.09,.022,'sine',rev,.01,f*rnd(.8,1.3))}else if(o.pl===1){for(let i=0;i<4;i++)tone(170,t+i*.16,.1,.05,'sawtooth',rev,.02,120)}else if(o.pl===2||o.pl===5)o.gull();else if(o.pl===4){for(let i=0;i<5;i++)tone(rnd(95,125),t+i*.21,.12,.06,'sawtooth',rev,.02,80)}else if(o.pl===6)o.cue('geiger');else if(o.pl===8){const f=rnd(1500,2100);tone(f,t,.5,.03,'sine',rev,.05,f*1.5);tone(f*1.2,t+.6,.16,.03,'sine',rev,.02,f*.9)}else if(o.pl===9){tone(rnd(300,420),t,1.7,.035,'sawtooth',rev,.4,rnd(420,560));nz(t+.2,1.8,.1,'lowpass',420,1,110,rev,.8)}else if(o.pl===7){tone(1046,t,1.4,.03,'triangle',rev);tone(784,t+.45,1.8,.03,'triangle',rev)}else{tone(rnd(160,240),t,2.4,.05,'sine',rev,.6,rnd(90,150));nz(t+.4,.5,.05,'lowpass',500,1,120,rev)}};
  // 컷신
  o.cue=(k)=>{if(!ok())return;const t=c.currentTime;({
    deep(){tone(41,t,4,.5,'sine',out,.5,34);tone(82,t,3.6,.12,'triangle',rev,.7,70);nz(t,3.6,.12,'lowpass',240,.7,120,out,.9)},
    abyss(){tone(31,t,5,.55,'sine',out,1.2,27);tone(46.5,t+.3,4.6,.16,'sawtooth',rev,1.6,43);tone(277,t+1,3.6,.035,'sine',rev,1.4,262);tone(294,t+1.2,3.4,.03,'sine',rev,1.4,277)},
    pass(){nz(t,1.5,.55,'lowpass',160,.8,760,out,.65);tone(52,t,1.7,.6,'sine',out,.5,36)},
    rush(){nz(t,1.35,.6,'bandpass',220,.9,1900,out,1.05);tone(48,t,1.3,.4,'sawtooth',rev,1.05,150)},
    gulp(){tone(150,t,.5,.8,'sine',out,.003,34);nz(t,.42,.6,'lowpass',900,1,120);for(let i=0;i<9;i++)tone(rnd(200,700),t+.1+rnd(.5),.07,.07,'sine',out,.004,rnd(700,1500))},
    snap(){nz(t,.06,1,'highpass',1700,.8);nz(t,.25,.6,'lowpass',700,.8,120);tone(110,t,.35,.7,'square',out,.001,38)},
    slash(){nz(t,.32,.9,'highpass',900,.8,6500,out,.03);tone(75,t,.6,.7,'sine',out,.003,34)},
    crack(){for(let i=0;i<7;i++){const q=t+rnd(.5)*(i?1:0);nz(q,.05,.7,'bandpass',rnd(900,3200),2.5);tone(rnd(300,900),q,.22,.12,'triangle',rev,.001,rnd(80,160))}tone(60,t,.8,.5,'sine',out,.004,30)},
    boom(){tone(64,t,1.5,.95,'sine',out,.003,24);nz(t,1.7,.6,'lowpass',1900,.5,90);nz(t,1.2,.3,'bandpass',500,.6,160,rev)},
    title(){const r=SC[o.pl||0].r;for(const q of[.5,.75,1,1.5])pad(r*q,t,3.4,.2);bell(r*2,t+.05,3,.2);bell(r*3,t+.22,3,.12);tone(r*.25,t,2.4,.5,'sine',out,.02)},
    sting(){for(const f of[466,494,523,740,784,1108])tone(f,t,1.5,.055,'sawtooth',rev,.004,f*.985);nz(t,.5,.35,'highpass',2400,.8,900);tone(43,t,1.4,.8,'sine',out,.004,29)},
    gleam(){[1568,2093,2349,3136,4186].forEach((f,i)=>tone(f,t+i*.09,2.4,.035,'sine',rev,.02))},
    heart(){for(const d of[0,.27])tone(56,t+d,.26,d?.5:.75,'sine',out,.008,33)},
    geiger(){let q=t;for(let i=0;i<34;i++){q+=-Math.log(Math.random()+.001)*.085;nz(q,.009,.4,'highpass',2500,.7);tone(2400,q,.008,.06,'square')}},
    hum(){tone(50,t,5.6,.2,'sawtooth',rev,.3);tone(100,t,5.6,.09,'square',rev,.3);nz(t,5.4,.05,'bandpass',100,9,100,out,.5)},
    clunk(){tone(92,t,.35,.8,'square',out,.001,40);nz(t,.16,.7,'bandpass',420,2,150);nz(t+.02,.8,.25,'bandpass',900,5,700,rev)},
    siren(){for(let i=0;i<2;i++){tone(311,t+i*1.25,.62,.11,'sawtooth',rev,.09,466);tone(466,t+i*1.25+.62,.62,.11,'sawtooth',rev,.02,311)}},
    whisper(){for(let i=0;i<15;i++)nz(t+i*.095+rnd(.03),rnd(.05,.13),rnd(.1,.3),'bandpass',rnd(1700,5200),4,rnd(1500,4800),i%3?out:rev,.02)},
    static(){nz(t,.42,.5,'highpass',900,.4,5200);tone(1000,t,.4,.07,'square')},
    lull(){[[0,784],[.5,659],[1,523],[1.75,587],[2.25,659],[2.75,587],[3.5,523],[4,392]].forEach(([d,f])=>{const w=1+rnd(-.006,.006);tone(f*w,t+d,1.7,.1,'sine',rev,.004);tone(f*4*w,t+d,.35,.03,'sine',rev,.002)});tone(65.4,t,5,.25,'sine',out,1.5)},
    lull2(){[[0,1046],[.55,784],[1.1,880],[1.9,659]].forEach(([d,f])=>{tone(f,t+d,2,.09,'sine',rev,.004);tone(f*4,t+d,.3,.025,'sine',rev,.002)})},
    open(){tone(98,t,2.4,.4,'sine',rev,.8,104);tone(1245,t,2.6,.04,'sine',rev,.9,1174);tone(622,t+.2,2.4,.05,'triangle',rev,.7,587)},
  })[k]?.()};
  document.addEventListener('visibilitychange',()=>{if(c)document.hidden?c.suspend():c.resume()});
  return o;
})();
const vib=p=>{if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return;try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
let vibT=0;let vibR=0;const buzz=p=>{vibR=1;vibT=performance.now()+(Array.isArray(p)?p.reduce((a,b)=>a+b,0):p);vib(p)};
// 이어지는 진동. 웹 진동은 켜고 끄기만 되므로 켜진 시간의 비율로 세기를 만든다
const hum=(()=>{let last=0,t=0;return s=>{const n=performance.now();if(n<vibT)return;if(vibR){vibR=0;last=-9}if(s<=0){if(last>0)vib(0);last=0;return}if(Math.abs(s-last)<.1&&n-t<420)return;last=s;t=n;if(s>.93)return vib(700);const on=Math.round(lerp(10,40,s)),off=Math.round(lerp(52,8,s)),p=[];for(let i=0;i<700;i+=on+off)p.push(on,off);vib(p)}})();
