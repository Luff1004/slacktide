// 첫 화면의 시작 미끼. 누르면 물속으로 끌려 들어간다
'use strict';
const start=(()=>{let L=null,t=0,go=-1,a=0,va=0,b=0,vb=0,tw=0,vt=0,y0=-.3;const g=new THREE.Group();
  return{get on(){return !!L},make(){L=makeLure('낚시 시작');L.position.y=-.27;g.add(L);G.hero.add(g);this.fit()},
   fit(){const A=innerWidth/innerHeight,h=2*5*Math.tan(G.hcam.fov*Math.PI/360),w=h*A;const s=Math.min(w*.86/1.36,h*.235/.5);g.userData.s=s;y0=-h*.5+h*.235},
   kill(){G.hero.remove(g);L=null;post.uHero.value=0},
   poke(x){va+=x},
   go(){if(go<0){go=0;snd.whoosh();buzz([30,30,90])}},
   step(dt){if(!L)return;t+=dt;const s=g.userData.s;post.uHero.value=1;
     // 줄에 매달려 흔들린다
     const f=Math.sin(t*.7)*.12+Math.sin(t*1.9)*.05;va+=(-a*7+f*2-va*.8)*dt;a+=va*dt;vb+=(-(b+va*.35)*26-vb*2.2)*dt;b+=vb*dt;vt+=(-(tw-Math.sin(t*.45)*.20)*3-vt*1.4)*dt;tw+=vt*dt;
     let y=y0+Math.sin(t*1.1)*.012,x=0,rz=a*.22;if(go>=0){go+=dt;const u=go;if(u<.16)y+=.16*Math.sin(u/.16*1.57);else{const v=u-.16;y+=.16-9*v*v;rz-=v*1.6;x+=v*.2}if(u>.42&&!this.sp){this.sp=1;snd.plop(1);snd.splash(1);wet(1);shock(.5,.2,.9);buzz(90);cam.shake=.8;splash(0,-4.2,1.4)}if(u>.8){G.hero.remove(g);L=null;post.uHero.value=0;return}}
     g.position.set(x,y,.0);g.scale.setScalar(s);g.rotation.set(0,tw,rz);L.hk.forEach((h,i)=>{h.rotation.z=b*(i?1.2:.9)-rz;h.rotation.y=tw*2+t*.2*i});
     if(go<0&&Math.random()<dt*2.2)ripple(rnd(-.6,.6),-6+rnd(-.5,.5),.35)}}})();
