// 화면 글자와 메뉴
'use strict';
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const KEY='slacktide-v1';
const S=Object.assign({coin:0,place:0,open:[1,0,0,0],gear:{reel:0,line:0,float:0},item:{},log:{},tut:0,snd:true,streak:0,legSeen:[0,0,0,0],end:0,newLog:0},(()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}})());
for(const k of['reel','line','float','rod','hook'])S.gear[k]??=0;for(const k in ITEMS)S.item[k]??=k==='chum'?2:ITEMS[k].x||k==='mask'||k==='bolt'?1:0;S.trap??={};S.loot??={};S.rec??=[];
while(S.open.length<PLACES.length)S.open.push(0);
if(S.ctl!==2){S.ctl=2;if(S.tut>3)S.tut=3} // 조작이 바뀌어서 안내를 다시 보여 준다
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const num=n=>Math.round(n).toLocaleString('ko-KR');
const gv=k=>GEAR[k].v[G.devGear??S.gear[k]];
const kg=(f,L)=>{const shape={}[f.id]||(f.kg?f.kg:f.oar?.11:f.prof===P.eel?.17:f.prof===P.ribbon?.14:f.prof===P.deep?1.75:f.prof===P.tuna||f.prof===P.carp||f.prof===P.hump?1.5:f.prof===P.pike||f.prof===P.snake||f.prof===P.stur?.72:1.05);return shape*L*L*L*1e-5};
const kgs=w=>w<1?[Math.max(1,Math.round(w*1000)),'g']:[w<100?w.toFixed(1):num(w),'kg'];
const cms=L=>L>=100?[(L/100).toFixed(2),'m']:[L.toFixed(1),'cm'];
const ui={};
ui.coin=()=>{const b=$('#coin b'),to=S.coin,fr=ui._c??to,t0=performance.now();ui._c=to;clearInterval(ui._i);if(fr===to){b.textContent=num(to);return}$('#coin').classList.remove('up');void $('#coin').offsetWidth;$('#coin').classList.add('up');ui._i=setInterval(()=>{const k=clamp((performance.now()-t0)/600);b.textContent=num(lerp(fr,to,k));if(k>=1)clearInterval(ui._i)},30)};
ui.hint=(t,ms)=>{const h=$('#hint');clearTimeout(ui._h);if(!t){h.classList.remove('on');return}h.textContent=t;h.classList.add('on');if(ms)ui._h=setTimeout(()=>h.classList.remove('on'),ms)};
ui.where=()=>{const w=$('#where');w.children[0].textContent=G.place.name;w.children[1].textContent=G.place.line;w.classList.add('on');clearTimeout(ui._w);ui._w=setTimeout(()=>w.classList.remove('on'),3200)};
const cheapest=()=>Object.keys(S.gear).some(k=>S.gear[k]<5&&S.coin>=GEAR.cost[S.gear[k]]);
ui.nav=()=>{const im=$$('#nav img');im[0].src=`img/p${S.place}.jpg`;im[1].src=`img/f-${S.last||'minnow'}.webp`;im[1].style.cssText='object-fit:contain;padding:5px';im[2].src=`img/reel${S.gear.reel}.webp`;im[2].style.cssText='object-fit:contain;padding:3px';im[3].src='img/medal2.webp';im[3].style.cssText='object-fit:contain;padding:7px';$('#nav [data-p=quest] em').hidden=!quest.ready();ui.items();
  $('#nav [data-p=gear] em').hidden=!cheapest();$('#nav [data-p=log] em').hidden=!S.newLog};
ui.items=()=>{const own=Object.keys(ITEMS).filter(k=>S.item[k]>0&&k!=='bolt'&&k!=='leader'),L=[...new Set([G.arm,G.bait,...S.rec,...own])].filter(k=>own.includes(k)).slice(0,3);$('#items').innerHTML=L.map(k=>`<button data-k="${k}" class="${G.arm===k||G.bait===k?'on':''}" aria-label="${ITEMS[k].name}"><img src="img/i-${k}.webp" alt=""><em>${S.item[k]}</em></button>`).join('')+'<button class="bagb" aria-label="가방"><img src="img/i-bag.webp" alt=""><span>가방</span></button>';$$('#items [data-k]').forEach(b=>b.onclick=()=>G.useItem(b.dataset.k));$('#items .bagb').onclick=()=>{if(G.st==='idle')ui.open('bag')};item.hud()};
ui.bag=()=>{G.menuBack();const K=Object.keys(ITEMS).sort((a,b)=>(S.item[b]>0)-(S.item[a]>0));body.innerHTML='<h1>가방</h1>'+K.map(k=>{const n=S.item[k],t=ITEMS[k],on=G.arm===k||G.bait===k,w=k==='leader'||k==='bolt'?'':on?'빼기':t.th||k==='chum'?'던지기':k==='bell'?'울리기':k==='mask'?'쓰기':'달기';return`<div class="qr bg ${n?'':'got'}"><img src="img/i-${k}.webp" alt=""><div><b>${t.name}<small>${n}</small></b><p>${t.desc}</p></div>${!n?'<em>없음</em>':w?`<button data-k="${k}">${w}</button>`:`<em>${k==='bolt'?'싸울 때':'저절로'}</em>`}</div>`}).join('');body.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{ui.close();G.useItem(b.dataset.k)})};
const avgOf=i=>{const p=FISH.filter(f=>f.place===i&&!f.legend);return p.reduce((a,f)=>a+f.price,0)/p.length},costOf=k=>{const t=ITEMS[k];if(!t.x)return t.cost;const v=t.x*Math.max(...PLACES.map((p,i)=>S.open[i]?avgOf(i):0)),u=v>=1000?100:10;return Math.round(v/u)*u};
ui.state=s=>{for(const c of['load','intro','idle','fight','hero','cut'])document.body.classList.toggle(c,c===s)};
ui.fight=(d,st)=>{$('#fight b').innerHTML=`${d.toFixed(1)}<small>m</small>`;$('#fight u').style.transform=`scaleX(${clamp(st)})`};
ui.ring=(T,dir,strain,ang=0,lean=0,pt)=>{$('#ring .p').style.strokeDasharray=`${pt?clamp(pt.prog)*100:0} 100`;if(pt)$('#cue i').style.transform=`scaleX(${clamp(1-(pt.t-pt.tell)/(pt.T-pt.tell))})`;$('#ring .kn').setAttribute('transform',`rotate(${(ang*57.3)%360})`);$('#ring .lv').setAttribute('cx',lean*52);const r=$('#ring .t'),v=clamp(T);r.style.strokeDasharray=`${v*100} 100`;const a=smooth(.55,.98,v);r.style.stroke=`rgb(255,${Math.round(lerp(255,60,a))},${Math.round(lerp(255,34,a))})`;$('#ring').className.baseVal=dir<0?'L':dir>0?'R':'';$('#ring').style.transform=strain>.05?`translate(${rnd(-5,5)*strain}px,${rnd(-5,5)*strain}px)`:''};
ui.catch=(f,L,coin,isNew,rec)=>{const c=$('#catch'),w=kgs(kg(f,L)),l=cms(L);c.classList.toggle('leg',!!f.legend);c.querySelector('h2').textContent=f.name;c.querySelector('.new').textContent=isNew?(f.legend?'전설을 낚았다':'처음 만난 물고기'):rec?'최고 기록':S.streak>1?`${S.streak}마리 연속`:'';
  c.querySelector('dl').innerHTML=`<div>${l[0]}<small>${l[1]}</small></div><div>${w[0]}<small>${w[1]}</small></div><div class="c">+${num(coin)}</div>`;c.querySelector('.note').textContent=f.note;c.querySelector('.big').textContent='살림망에 담기';c.classList.add('on')};

/* ---- 메뉴 ---- */
const sheet=$('#sheet'),body=$('#body');let gTab='reel';
ui.close=()=>{sheet.classList.remove('on','live');ui.open_=null;G.leaveHero();ui.state('idle');ui.nav()};
ui.open=p=>{snd.tap();vl=null;ui.open_=p;ui.state('hero');sheet.classList.add('on');sheet.scrollTop=0;sheet.classList.toggle('live',p==='gear');sheet.classList.toggle('shop',p==='gear');ui[p]()};
sheet.querySelector('.x').onclick=()=>{snd.tap();if(ui.open_==='one')ui.open('log');else ui.close()};
const NP=i=>FISH.filter(f=>f.place===i).length,countOf=i=>FISH.filter(f=>f.place===i&&S.log[f.id]).length;
ui.quest=()=>{G.menuBack();quest.draw()};
ui.map=()=>{G.menuBack();body.innerHTML='<h1>어디로 갈까</h1>'+ORDER.map(i=>{const p=PLACES[i],o=S.open[i];if(p.hid&&!o)return`<button class="pl lock hid" data-i="${i}"><img src="img/p${i}.jpg" alt=""><div><b>???</b><span></span></div></button>`;return`<button class="pl ${o?'':'lock'} ${i===S.place?'now':''}" data-i="${i}"><img src="img/p${i}.jpg" alt=""><div><b>${p.name}</b><span>${S.trap[i]?`통발에 ${item.trapN(i)}마리`:p.line}</span></div><em>${o?countOf(i)+' / '+NP(i):num(p.cost)}</em></button>`}).join('');
  body.querySelectorAll('.pl').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(!S.open[i]&&PLACES[i].hid){snd.tap();b.querySelector('span').textContent=PLACES[i].tip;return}if(!S.open[i]){if(S.coin<PLACES[i].cost){snd.tap();b.querySelector('span').textContent=`${num(PLACES[i].cost-S.coin)} 더 모아야 한다`;return}S.coin-=PLACES[i].cost;S.open[i]=1;ui.coin();snd.buy()}else snd.tap();ui.close();if(i!==S.place)G.travel(i)})};
ui.log=()=>{S.newLog=0;G.menuBack();sheet.classList.remove('live');body.innerHTML='<h1>도감</h1>'+ORDER.map(i=>[PLACES[i],i]).map(([p,i])=>`<h3>${p.hid&&!S.open[i]?'???':p.name}<i>${countOf(i)} / ${NP(i)}</i></h3><div class="fs ${p.hid&&!S.open[i]?'hid':''}" style="${p.hid&&!S.open[i]?'--c1:#26282c;--c2:#0c0d10':`--c1:${p.mid};--c2:${p.deep}`}">`+FISH.filter(f=>f.place===i).map(f=>{const r=S.log[f.id];return`<button class="${r?'':'no'} ${f.legend?'lg':''}" data-f="${f.id}"><img src="img/f-${f.id}.webp" alt="" loading="lazy"><span>${r?f.name:S.open[i]?(f.legend?'소문으로만 듣던 것':'아직 모른다'):PLACES[i].hid?'???':'가 보지 않은 물'}</span></button>`}).join('')+'</div>').join('')+`<h3>건진 보물<i>${Object.keys(S.loot).length} / ${LOOT.length}</i></h3><div class="fs" style="--c1:#5a4630;--c2:#1c120a">`+LOOT.map(l=>`<button class="${S.loot[l.id]?'':'no'}"><img src="img/l-${l.id}.webp" alt=""><span>${S.loot[l.id]?l.name:'아직 모른다'}</span></button>`).join('')+'</div>';
  body.querySelectorAll('.fs [data-f]').forEach(b=>b.onclick=()=>{const f=FISH.find(q=>q.id===b.dataset.f);if(!S.log[f.id]){snd.tap();return}ui.one(f)})};
ui.one=f=>{snd.tap();ui.open_='one';sheet.classList.add('live');const r=S.log[f.id],l=cms(r.max),w=kgs(kg(f,r.max));G.showFish(f);body.innerHTML=`<div class="it"><h2>${f.name}</h2><p>${f.note}</p><p>가장 큰 것 ${l.join('')}, ${w.join('')}. 모두 ${r.n}마리</p></div>`};
/* 가게 */
let vl=null;const STAT={rod:v=>`힘 ${Math.round(v*100)}`,reel:v=>`감는 속도 ${Math.round(v*100)}`,line:(v,i)=>`${FISH.filter(f=>f.str<=GEAR.line.cap[i]).length}종을 버틴다`,float:v=>`부르는 거리 ${(2.6+2.1*v).toFixed(1)}m`,hook:v=>`챌 틈 ${Math.round(Math.sqrt(v)*100)}`};
ui.gear=()=>{const isI=gTab==='item',keys=isI?Object.keys(ITEMS):[0,1,2,3,4,5],own=isI?0:S.gear[gTab];if(vl===null||vl>=keys.length)vl=isI?0:Math.min(5,own+1);
  const g=isI?null:GEAR[gTab],it=isI?ITEMS[keys[vl]]:null,c=isI?costOf(keys[vl]):vl>own?GEAR.cost.slice(own,vl).reduce((a,b)=>a+b,0):0;shop.show(gTab,isI?keys[vl]:vl);
  const poor=S.coin<c,have=!isI&&vl<=own;
  body.innerHTML=`<div class="tabs">${shop.TABS.map(k=>`<button data-k="${k}" class="${k===gTab?'on':''}">${k==='item'?'아이템':GEAR[k].name}</button>`).join('')}</div><button class="arw l" aria-label="이전" ${vl?'':'disabled'}><svg viewBox="0 0 24 24"><path d="M15 4L7 12L15 20"/></svg></button><button class="arw r" aria-label="다음" ${vl<keys.length-1?'':'disabled'}><svg viewBox="0 0 24 24"><path d="M9 4L17 12L9 20"/></svg></button>
   <div class="it"><h2>${isI?it.name:g.items[vl]}</h2><p>${isI?`${it.desc}<br>지금 ${S.item[keys[vl]]}개`:`${g.desc}<br><b>${STAT[gTab](g.v[vl],vl)}</b>${have?'':`, 지금은 ${STAT[gTab](g.v[own],own)}`}`}</p>${isI?'':`<div class="bars">${keys.map(i=>`<i class="${i<=own?'h':i<=vl?'n':''} ${i===vl?'v':''}"></i>`).join('')}</div>`}<button class="big" ${have||poor?'disabled':''}>${have?(vl===own?'쓰고 있다':'이미 지나온 것'):poor?`${num(c-S.coin)} 더 필요하다`:`${isI?'하나 사기':'사기'} <b>${num(c)}</b>`}</button></div>`;
  const tb=body.querySelector('.tabs'),on=tb.querySelector('.on');tb.scrollLeft=on.offsetLeft-tb.clientWidth/2+on.offsetWidth/2;
  body.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{snd.tap();gTab=b.dataset.k;vl=null;ui.gear()});
  body.querySelector('.arw.l').onclick=()=>{snd.tap();vl--;ui.gear()};body.querySelector('.arw.r').onclick=()=>{snd.tap();vl++;ui.gear()};
  body.querySelector('.big').onclick=()=>{if(S.coin<c||have)return;S.coin-=c;if(isI)S.item[keys[vl]]++;else S.gear[gTab]=vl;save();ui.coin();snd.buy();buzz([20,40,30]);rig.gear(S.gear.reel,S.gear.line,S.gear.float);ui.gear();shop.spin()}};
$$('#nav button').forEach(b=>b.onclick=()=>{if(G.st==='idle')ui.open(b.dataset.p)});
$('#snd').onclick=()=>{snd.init();S.snd=snd.toggle();$('#snd').classList.toggle('off',!S.snd);save()};
$('#snd').classList.toggle('off',!S.snd);snd.set(S.snd);
