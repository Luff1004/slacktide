// 낚시 가게. 선반 앞을 옆으로 옮겨 다니며 물건을 본다
'use strict';
const shop=(()=>{
  let SC=null,CM,stage,obj,fx,x=0,tx=0,t=0,drop=0,spin=0,bulbs=[],key,wallFish;const TABS=['rod','reel','line','float','hook','item'],W=1.9;
  const build=()=>{SC=new THREE.Scene();CM=new THREE.PerspectiveCamera(34,.5,.05,40);SC.background=new THREE.Color('#0a0604');
    const es=new THREE.Scene(),em=(c,k,w,h,x,y,z)=>{const m=me(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:col(c).multiplyScalar(k),side:THREE.DoubleSide}),x,y,z);m.lookAt(0,0,0);es.add(m)};es.add(new THREE.Mesh(new THREE.SphereGeometry(10,24,16),new THREE.MeshBasicMaterial({color:'#2a160c',side:THREE.BackSide})));em('#ffc07a',9,3,1.5,-3,5,3);em('#ffd9a8',7,1.4,4,5,2,4);em('#6aa8ff',3,2,5,-6,1,2);em('#fff2dc',12,.5,5,2,3,6);const pg=new THREE.PMREMGenerator(R);SC.environment=pg.fromScene(es,.02,.1,40).texture;
    const wd=(c,r=.7)=>{const m=wood(c,r);m.envMapIntensity=.45;return m},L=TABS.length*W+4,cx=(TABS.length-1)*W/2;
    // 벽 널판, 선반, 진열대
    for(let i=0;i<Math.ceil(L/.3);i++)SC.add(box(.292,4.4,.05,wd(['#8a6040','#9a6c48','#7c5438'][i%3]),cx-L/2+i*.3,1.2,-1.35,1.4));
    const top=box(L,.09,1.25,wd('#a87850',.38),cx,-.72,.05,.5);top.geometry.attributes.uv.array.forEach((v,i,a)=>{if(i%2===0){const q=a[i];a[i]=a[i+1]*1.3;a[i+1]=q*1.2}});SC.add(top,box(L,.9,.06,wd('#4a2f20'),cx,-1.2,.62));for(let i=0;i<L/.5;i++)SC.add(box(.035,.9,.03,wd('#7a5238'),cx-L/2+i*.5,-1.2,.66));
    for(const y of[.38,1.12,1.86])SC.add(box(L-W-2,.045,.42,wd('#8a5e3e',.5),cx+W/2+1-.05,y,-1.12,.6));for(const y of[.16,.62,1.5])SC.add(box(W+1.6,.05,.09,wd('#8a5e3e',.5),-.85,y,-1.22,.6));
    const br=MT.brass();for(let i=2;i<TABS.length+1;i++)for(const y of[.38,1.12,1.86]){const b=tubeOf([[0,-.02,-.2],[0,-.2,-.2],[0,-.06,.06],[0,-.02,.14]],.011,br,20,8);b.position.set((i-.5)*W,y,-1.1);SC.add(b)}
    const put=(o,x,y,z,s,ry=0)=>{o.scale.setScalar(s);o.position.set(x,y,z);o.rotation.y+=ry;SC.add(o);return o};
    // 0 낚싯대 칸
    for(let i=0;i<5;i++){const q=makeRod(i);q.traverse(o=>{if(o.userData)o.frustumCulled=true});put(q,-.72+i*.36,.95,-.95,.8,rnd(-.4,.4))}
    // 1 릴 칸
    for(let r=0;r<3;r++)for(let i=0;i<4;i++){const q=makeReel((i+r*2)%6,(i+r)%6);put(q,W-.63+i*.42,.53+r*.74,-1.02,2.4,rnd(-.7,-.2))}
    // 2 줄 칸
    for(let r=0;r<3;r++)for(let i=0;i<5;i++){const q=makeSpool((i*2+r)%6);put(q,W*2-.7+i*.35,.55+r*.74,-1.02,1.5,rnd(-.3,.3))}
    // 3 찌 칸
    for(let r=0;r<3;r++)for(let i=0;i<9;i++){const q=makeFloat((i+r*3)%3);put(q,W*3-.76+i*.19,.68+r*.74,-1.02,.95).rotation.z=rnd(-.05,.05)}
    // 4 바늘 칸: 초록 판에 걸린 바늘
    for(let r=0;r<2;r++)SC.add(box(1.62,.6,.03,std({color:'#1c4a3a',roughness:.95}),W*4,.76+r*.74,-1.2));for(let r=0;r<2;r++)for(let i=0;i<7;i++){const q=makeHook((i+r*2)%6);put(q,W*4-.62+i*.21,.76+r*.74,-1.14,.3,rnd(-.2,.2))}
    // 5 아이템 칸
    ['chum','bomb','bell','bolt','puff','trap','leader','gold','mask','rake','shine','twin'].forEach((k,i)=>put(makeItem(k),W*5-.66+(i%4)*.44,.6+(i/4|0)*.74,-1.0,.33,rnd(-.4,.4)));
    // 전구
    const cord=std({color:'#0c0a08',roughness:.8}),hot=new THREE.MeshBasicMaterial({color:new THREE.Color(9,5.2,2)}),gl=new THREE.MeshPhysicalMaterial({color:'#ffd9a0',transparent:true,opacity:.18,roughness:.05,depthWrite:false});for(let i=0;i<TABS.length+1;i++){const b=new THREE.Group();b.add(me(new THREE.CylinderGeometry(.006,.006,1.6,6),cord,0,.95,0),me(new THREE.CylinderGeometry(.032,.036,.1,20),br,0,.13,0),me(new THREE.SphereGeometry(.075,28,20),gl),tubeOf([[-.02,.05,0],[-.028,-.02,0],[-.01,.02,.01],[0,-.03,0],[.01,.02,-.01],[.028,-.02,0],[.02,.05,0]],.0035,hot,40,6));b.position.set(i*W-.38,1.13,-.45);b.scale.setScalar(1.15);SC.add(b);bulbs.push(b)}
    // 간판
    const sg=cvs(2048,256,(c,w,h)=>{c.fillStyle='#24150c';c.fillRect(0,0,w,h);c.fillStyle='#f4dca8';c.font="700 170px 'Gowun Batang',serif";c.textAlign='center';c.fillText('물때 낚시점',w/2,186)});for(const i of[0,2,4])SC.add(me(new THREE.BoxGeometry(2.1,.26,.05),std({map:sg,roughness:.6}),i*W+.5*W,2.28,-1.0));
    // 진열 받침
    stage=new THREE.Group();stage.add(me(new THREE.CylinderGeometry(.34,.38,.07,72),wd('#3a2418',.25),0,-.64,0),me(new THREE.CylinderGeometry(.325,.325,.012,72),std({color:'#5a1216',roughness:.96}),0,-.6,0),me(new THREE.TorusGeometry(.345,.011,10,90).rotateX(Math.PI/2),br,0,-.605,0));const sh=cvs(256,256,(c)=>{const q=c.createRadialGradient(128,128,6,128,128,126);q.addColorStop(0,'rgba(0,0,0,.75)');q.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=q;c.fillRect(0,0,256,256)});const sm=new THREE.MeshBasicMaterial({map:sh,transparent:true,depthWrite:false});const s1=me(new THREE.PlaneGeometry(1.3,.95).rotateX(-Math.PI/2),sm,0,-.673,0),s2=me(new THREE.PlaneGeometry(.5,.5).rotateX(-Math.PI/2),sm,0,-.592,0);s1.renderOrder=1;s2.renderOrder=2;stage.add(s1,s2);SC.add(stage);
    key=new THREE.PointLight('#ffdcae',7,5,1.6);SC.add(key);const rim=new THREE.PointLight('#7fb4ff',4,4,1.8);SC.add(rim);key.r=rim;SC.add(new THREE.HemisphereLight('#ffcf9a','#1c0e08',.95));for(const i of[0,1,2,3,4,5]){const l=new THREE.PointLight('#ffb060',2.6,3,1.6);l.position.set(i*W-.38,1.1,-.25);SC.add(l)}
    // 먼지
    const n=90,p=new Float32Array(n*3);for(let i=0;i<n;i++)p.set([rnd(-1.2,1.2),rnd(-.6,1.7),rnd(-.8,1)],i*3);const pg2=new THREE.BufferGeometry();pg2.setAttribute('position',new THREE.BufferAttribute(p,3));fx=new THREE.Points(pg2,new THREE.PointsMaterial({color:'#ffd9a0',size:.008,transparent:true,opacity:.5,depthWrite:false}));SC.add(fx)};
  const make=(k,lv)=>{const o=k==='rod'?makeRod(lv):k==='reel'?makeReel(lv,S.gear.line):k==='line'?makeSpool(lv):k==='float'?makeFloat(lv):k==='hook'?makeHook(lv):makeItem(lv);const s={rod:.78,reel:4.2,line:3.1,float:1.75,hook:.62,item:.72}[k],y={rod:.24,reel:-.27,line:-.27,float:-.13,hook:-.05,item:-.12}[k];const g=new THREE.Group();o.scale.setScalar(s);g.add(o);g.y=y;g.k=k;g.o=o;if(k==='reel')o.rotation.x=.0;return g};
  return{TABS,make,get on(){return !!(G.alt&&G.alt.shop)},
   show(k,lv){if(!SC)build();const i=TABS.indexOf(k);if(!this.on){x=i*W}tx=i*W;G.alt={scene:SC,cam:CM,shop:1};CM.aspect=innerWidth/innerHeight;hero=null;post.uHero.value=0;post.uBlur.value=0;post.uDim.value=1;if(obj)SC.remove(obj);obj=make(k,lv);SC.add(obj);drop=1;spin=0;this.a=k==='line'?-.75:0;post.uWet.value=0;post.uBlur.value=.0},
   spin(){spin=11;drop=.5;post.uFlash.value=.25},
   hide(){if(this.on)G.alt=null},
   step(dt){if(!this.on)return;t+=dt;x=damp(x,tx,6,dt);drop=damp(drop,0,7,dt);if(inp.down){const dx=inp.x-(this.lx??inp.x);this.lx=inp.x;spin=damp(spin,dx*.6,20,dt)}else{this.lx=undefined;spin=damp(spin,.5,2,dt)}this.a=(this.a||0)+spin*dt;
     const A=CM.aspect,f=A<.62?37:30;if(CM.fov!==f){CM.fov=f}CM.updateProjectionMatrix();CM.position.set(x+Math.sin(t*.3)*.03,.36+Math.sin(t*.43)*.012,3.15);CM.lookAt(x,-.2,-.1);
     stage.position.set(tx,0,.12);obj.position.set(tx,obj.y+drop*.9+Math.sin(t*1.3)*.012,.12);obj.rotation.set(obj.k==='reel'?.25:0,(obj.k==='reel'?-.55:obj.k==='rod'?-.2:0)+(obj.k==='rod'?Math.sin((this.a||0)*.8)*.5:this.a),obj.k==='float'?-.12:0);if(obj.o.handle){obj.o.handle.rotation.x=t*1.8;obj.o.spool.rotation.x=t*2.4}
     key.position.set(tx+.65,1.05,1.25);key.r.position.set(tx-.75,.35,-.35);fx.position.set(x+Math.sin(t*.2)*.1,Math.sin(t*.17)*.1,0);bulbs.forEach((b,i)=>b.rotation.z=Math.sin(t*.8+i)*.03)}};
})();
