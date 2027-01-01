// 오늘의 부탁 셋과 기록패
'use strict';
const quest=(()=>{
  const openN=()=>S.open.filter(Boolean).length,rich=()=>1+Math.max(...S.open.map((o,i)=>o?PLACES[i].lv:0))*13;
  const names=()=>PLACES.map((p,i)=>i).filter(i=>S.open[i]&&!PLACES[i].hid);
  const POOL=[
   {k:'n',mk:r=>({n:[10,15,20][r(3)]}),t:q=>`물고기 ${q.n}마리 낚기`,on:(q,t)=>t==='catch'},
   {k:'place',mk:r=>{const p=names();return{n:6,a:p[r(p.length)]}},t:q=>`${PLACES[q.a].name}에서 ${q.n}마리`,on:(q,t,e)=>t==='catch'&&e.f.place===q.a},
   {k:'kinds',mk:()=>({n:6,s:[]}),t:q=>`서로 다른 물고기 ${q.n}종`,on:(q,t,e)=>t==='catch'&&!q.s.includes(e.f.id)&&q.s.push(e.f.id)},
   {k:'perfect',mk:r=>({n:4+r(4)}),t:q=>`찌가 잠기자마자 채기 ${q.n}번`,on:(q,t)=>t==='perfect'},
   {k:'row',mk:r=>({n:5+r(4)}),t:q=>`놓치지 않고 ${q.n}마리`,on:(q,t)=>{if(t==='lose')q.p=0;return t==='catch'&&!e.many}},
   {k:'big',mk:()=>({n:4}),t:q=>`평균보다 큰 놈 ${q.n}마리`,on:(q,t,e)=>t==='catch'&&e.size>.3},
   {k:'chum',mk:()=>({n:2}),t:q=>`떡밥 ${q.n}번 던지기`,on:(q,t)=>t==='chum'},
   {k:'money',mk:()=>({n:Math.round(140*rich()/10)*10}),t:q=>`${num(q.n)}만큼 벌기`,on:(q,t,e)=>t==='catch'?e.coin:0},
   {k:'parry',ok:()=>S.legSeen.some(Boolean),mk:()=>({n:3}),t:q=>`보스 기술 ${q.n}번 받아치기`,on:(q,t)=>t==='parry'},
  ];
  const day=()=>{const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};
  const GIFT=['chum','shine','leader','bomb','rake','twin','puff'];
  const roll=()=>{const d=day();if(S.q&&S.q.day===d)return;let s=d*7919%2147483647;const r=n=>{s=s*48271%2147483647;return s%n};const c=POOL.filter(q=>!q.ok||q.ok()),L=[];while(L.length<3){const q=c.splice(r(c.length),1)[0];L.push(Object.assign({k:q.k,p:0,got:0,g:GIFT[r(GIFT.length)],c:Math.round(60*rich()/10)*10},q.mk(r)))}S.q={day:d,list:L,all:0};save()};
  const st=k=>(S.st&&S.st[k])||0,add=(k,v=1)=>{S.st=S.st||{};S.st[k]=(S.st[k]||0)+v},mx=(k,v)=>{S.st=S.st||{};S.st[k]=Math.max(S.st[k]||0,v)};
  const kinds=()=>Object.keys(S.log).length,bosses=()=>FISH.filter(f=>f.legend&&S.log[f.id]).length,full=()=>PLACES.filter((p,i)=>countOf(i)===NP(i)).length;
  // [이름, 할 일, 목표, 지금, 상금]
  const ACH=[
   ['첫 손맛','물고기를 처음 낚는다',1,()=>st('n'),50],['단골','100마리를 낚는다',100,()=>st('n'),1500],['물가에 사는 사람','1,000마리를 낚는다',1000,()=>st('n'),20000],
   ['눈썰미','서로 다른 20종',20,kinds,600],['어류 박사','서로 다른 60종',60,kinds,6000],['모르는 물고기가 없다',()=>`${FISH.length}종 모두`,()=>FISH.length,kinds,100000],
   ['번개 손','찌가 잠기자마자 채기 50번',50,()=>st('perfect'),2000],['한 번도 안 놓쳤다','놓치지 않고 20마리',20,()=>st('row'),2500],
   ['내 키만 한 놈','170cm가 넘는 물고기',170,()=>st('len'),1200],['배보다 큰 놈','1톤이 넘는 물고기',1000,()=>st('kg'),8000],
   ['첫 번째 주인','보스를 처음 낚는다',1,bosses,1000],['주인들의 이름','서로 다른 보스 다섯',5,bosses,9000],['물의 끝','보스를 모두 낚는다',()=>PLACES.length,bosses,60000],
   ['받아치기','보스 기술 10번 받아치기',10,()=>st('parry'),1500],['한 대도 안 맞았다','기술을 여섯 번 이어서 받아친다',6,()=>st('combo'),4000],
   ['뱃사람','장소 다섯 곳을 연다',5,openN,2500],['지도 밖','숨은 장소를 찾는다',1,()=>+PLACES.some((p,i)=>p.hid&&S.open[i]),5000],['이 물은 다 안다','한 장소의 도감을 채운다',1,full,5000],
   ['장비 욕심','장비 하나를 끝까지 올린다',5,()=>Math.max(...Object.values(S.gear)),12000],['부자','모두 합쳐 100,000 벌기',100000,()=>st('coin'),10000],
   ['밑밥 장수','떡밥 30번 던지기',30,()=>st('chum'),1500],['끊어진 줄 스무 가닥','스무 마리를 놓친다',20,()=>st('lose'),800],['부지런한 사람','부탁 30개를 들어준다',30,()=>st('quest'),9000],
   ['보물 사냥꾼','건진 보물 여섯 가지를 모두 본다',6,()=>Object.keys(S.loot||{}).length,6000],['물 반 고기 반','물폭탄을 10번 던진다',10,()=>st('bomb'),1500],['뻥이요','뻥튀기로 키운 놈 5마리',5,()=>st('puff'),2500],
  ];
  const goal=a=>typeof a[2]==='function'?a[2]():a[2],desc=a=>typeof a[1]==='function'?a[1]():a[1];
  let told={};
  const ready=()=>{roll();return S.q.list.some(q=>q.p>=q.n&&!q.got)||ACH.some((a,i)=>!(S.ach||{})[i]&&a[3]()>=goal(a))};
  const on=(t,e)=>{roll();if(t==='catch'){add('n');add('coin',e.coin);mx('len',Math.round(e.L));mx('kg',Math.floor(kg(e.f,e.L)));if(e.many)return;add('cur');mx('row',st('cur'))}else if(t==='lose'){add('lose');S.st.cur=0}else if(t==='parry'){add('parry');mx('combo',F_combo())}else add(t);
    for(const q of S.q.list){if(q.p>=q.n)continue;const r=POOL.find(p=>p.k===q.k).on(q,t,e);if(r)q.p=Math.min(q.n,q.p+(+r===+r&&r!==true?q.k==='kinds'?1:+r:1));if(q.p>=q.n)toast('부탁을 들어줬다',POOL.find(p=>p.k===q.k).t(q))}
    setTimeout(()=>{ACH.forEach((a,i)=>{if(!(S.ach||{})[i]&&!told[i]&&a[3]()>=goal(a)){told[i]=1;toast('기록패를 얻었다',a[0])}})},60);save()};
  const F_combo=()=>G.F?G.F.combo||0:0;
  const Q=[];let bz=0;const toast=(a,b)=>{Q.push([a,b]);if(!bz)next()},next=()=>{const q=Q.shift();const e=$('#toast');if(!q){bz=0;return}bz=1;e.children[1].innerHTML=`<b>${q[1]}</b>${q[0]}`;setTimeout(()=>{e.classList.add('on');snd.coin();buzz(25)},900);setTimeout(()=>e.classList.remove('on'),3600);setTimeout(next,4100)};
  const pay=(c,item,el)=>{S.coin+=c;if(item)S.item[item]++;snd.buy();buzz([20,40,30]);save();ui.coin();if(el){el.classList.add('got')}};
  const draw=()=>{roll();const L=S.q.list,left=(()=>{const n=new Date(),m=new Date(n);m.setHours(24,0,0,0);const h=(m-n)/36e5;return h>=1?`${h|0}시간 뒤에 바뀐다`:`${Math.ceil(h*60)}분 뒤에 바뀐다`})();
    const A=ACH.map((a,i)=>({a,i,g:goal(a),v:Math.min(goal(a),a[3]()),got:(S.ach||{})[i]})).sort((x,y)=>{const r=q=>q.got?2:q.v>=q.g?0:1;return r(x)-r(y)||(y.v/y.g-x.v/x.g)});
    body.innerHTML=`<h1>오늘의 부탁</h1><p class="sub">${left}</p>`+L.map((q,i)=>{const ok=q.p>=q.n;return`<div class="qr ${q.got?'got':''}"><img src="img/i-${q.g}.webp" alt="${ITEMS[q.g].name}"><div><b>${POOL.find(p=>p.k===q.k).t(q)}</b><i><u style="width:${q.p/q.n*100}%"></u></i><span>${num(q.p)} / ${num(q.n)}</span></div>${q.got?'<em>받음</em>':`<button data-q="${i}" ${ok?'':'disabled'}><img src="img/coin.webp" alt="">${num(q.c)}</button>`}</div>`}).join('')+
     `<div class="qr all ${S.q.all?'got':''}"><img src="img/i-gold.webp" alt="황금 미끼"><div><b>셋 다 들어주면 황금 미끼</b><i><u style="width:${L.filter(q=>q.got).length/3*100}%"></u></i><span>${L.filter(q=>q.got).length} / 3</span></div>${S.q.all?'<em>받음</em>':`<button data-q="all" ${L.every(q=>q.got)?'':'disabled'}>받기</button>`}</div>`+
     `<h1 class="h2">기록패</h1><p class="sub">${A.filter(x=>x.got).length} / ${ACH.length}</p><div class="md">`+A.map(({a,i,g,v,got})=>`<button class="${got?'got':v>=g?'ok':''}" data-a="${i}"><img src="img/medal${a[4]>=9000?2:a[4]>=2000?1:0}.webp" alt=""><b>${a[0]}</b><span>${desc(a)}</span><em>${got?'':v>=g?`${num(a[4])} 받기`:`${num(v)} / ${num(g)}`}</em></button>`).join('')+'</div>';
    body.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{const k=b.dataset.q;if(k==='all'){S.q.all=1;pay(0,'gold')}else{const q=L[k];if(q.got||q.p<q.n)return;q.got=1;add('quest');pay(q.c,q.g)}draw()});
    body.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const i=b.dataset.a,a=ACH[i];if((S.ach||{})[i]||a[3]()<goal(a)){snd.tap();return}(S.ach=S.ach||{})[i]=1;pay(a[4]);draw()})};
  return{on,draw,ready,ACH,roll};
})();
const ev=(t,e)=>quest.on(t,e);
