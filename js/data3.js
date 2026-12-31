// 장소 두 곳과 물고기 30종 추가: 단풍 계곡, 가라앉은 도시
'use strict';
PLACES.push(
 { id:'gorge', name:'단풍 계곡', line:'폭포 밑에서 천 년을 기다린 것이 있다', cost:1100, base:'ledge',
   sun:[-11,17], sunC:'#ffd49a', sunI:2.5, zen:'#3a74b0', mid:'#93b9d2', hor:'#f6dcb0',
   cLit:'#fff2dc', cDark:'#9fa6b8', cov:.42, cs:.5, stars:0, moon:0, aurora:0,
   deep:'#07282a', shal:'#2f7a6c', amp:.022, rough:.62, fog:'#d8b48a', fogD:.0030, mist:.24,
   amb:'#a9a7a0', ambB:'#5a4030', glow:null,
   land:{h:74, r0:46, snow:9, low:'#8a4218', rock:'#6b6660', snowC:'#fff'}, trees:'maple', reeds:null, part:'mote' },
 { id:'city', name:'가라앉은 도시', line:'불은 켜져 있는데 아무도 없다', cost:15000, base:'roof',
   sun:[14,16], sunC:'#b7a8ff', sunI:.8, zen:'#04050d', mid:'#141634', hor:'#4a2a5c',
   cLit:'#5a4a86', cDark:'#0d0e20', cov:.66, cs:.7, stars:0, moon:0, aurora:0, nosun:1,
   deep:'#02060c', shal:'#0a2a38', amp:.03, rough:.8, fog:'#33244c', fogD:.0062, mist:.3,
   amb:'#4b4878', ambB:'#141226', glow:null,
   land:{h:12, r0:170, snow:9, low:'#0b0b14', rock:'#15141f', snowC:'#fff'}, trees:null, reeds:null, part:'mote' });
ORDER.splice(0,ORDER.length,0,1,8,4,2,5,9,3,6,7);PLACES.forEach((p,i)=>p.lv=ORDER.indexOf(i)/(ORDER.length-1));
P.imugi=[[0,.012,.012,.02],[.02,.026,.022,.026],[.05,.032,.028,.028],[.075,.027,.026,.022],[.12,.026,.027,.023],[.3,.03,.031,.027],[.55,.027,.028,.024],[.8,.017,.018,.015],[.94,.008,.008,.007],[1,.004,.004,.003]];
P.mega=[[0,.018,.016,.04],[.04,.055,.05,.082],[.12,.09,.085,.112],[.28,.125,.128,.128],[.45,.12,.128,.115],[.66,.075,.08,.068],[.86,.036,.036,.034],[1,.028,.026,.016]];
{const A=[
 F(8,'goldmin','금강모치',75,[6,11],.85,{prof:P.slim,back:'#6a6a3a',side:'#e8d8a0',belly:'#fff6e0',fin:'#f0a84a',acc:'#e8602a',pat:32,patA:.9,metal:.7,irid:.4,scale:60,dor:[.44,.58,[.6,1,.8,.45],.45,.13],anal:[.66,.79,[.7,1,.5],.5,.11],tail:['fork',.2,.6,0],jump:.6,note:'맑은 물에서만 산다. 금빛 줄이 두 개다.'}),
 F(8,'eoreum','어름치',140,[18,40],1.1,{prof:P.trout,back:'#5a5040',side:'#c8b890',belly:'#f8f0d8',fin:'#c0a070',acc:'#2a2018',pat:2,patN:24,patA:.85,metal:.5,scale:44,dor:[.42,.57,[.8,1,.7,.45],.45,.13],anal:[.68,.8,[.9,1,.5],.5,.1],tail:['fork',.2,.6,0],note:'자갈을 물어다 탑을 쌓고 그 밑에 알을 숨긴다.'}),
 F(8,'char2','곤들매기',240,[25,62],1.35,{prof:P.trout,back:'#33462e',side:'#7c8a5a',belly:'#f0803a',fin:'#e0582a',acc:'#ffe0a0',pat:8,patN:22,patA:.85,metal:.35,scale:80,mouth:.09,dor:[.42,.57,[.8,1,.7,.45],.45,.12],adip:.8,anal:[.68,.8,[.9,1,.5],.5,.1],tail:['fork',.18,.5,0],jump:.7,note:'단풍이 들 때 배도 같이 붉어진다.'}),
 F(8,'brown','브라운송어',360,[35,85],1.55,{prof:P.trout,back:'#4a3a1c',side:'#c09a4a',belly:'#fbeec0',fin:'#b88a3a',acc:'#c0281a',pat:9,patN:17,patA:.9,metal:.45,irid:.2,scale:72,mouth:.09,dor:[.42,.57,[.8,1,.7,.45],.45,.12],adip:.8,anal:[.68,.8,[.9,1,.5],.5,.1],tail:['fork',.17,.5,0],jump:.9,note:'같은 바위 밑을 십 년 넘게 지킨다.'}),
 F(8,'taimen','자치',560,[70,150],1.75,{prof:P.pike,back:'#3c4038',side:'#a88a70',belly:'#efe2d0',fin:'#c03a24',acc:'#1c1c18',pat:2,patN:30,patA:.8,metal:.4,irid:.15,scale:90,mouth:.12,eye:[.12,.03,.014],dor:[.5,.63,[.8,1,.7,.45],.45,.1],adip:.82,anal:[.72,.82,[.9,1,.5],.5,.09],tail:['fork',.17,.55,0],jump:.6,kg:.9,note:'강물을 마시러 온 쥐도 삼킨다.'}),
 F(8,'imugi','이무기',5200,[620,980],2.5,{legend:1,prof:P.imugi,back:'#143a34',side:'#2f7a64',belly:'#e8d890',fin:'#d8542a',acc:'#ffc84a',pat:11,patN:12,patA:.8,metal:.75,irid:.5,scale:60,mouth:.05,gill:0,teeth:1,eye:[.034,.017,.0062],horn:1,dor:[.07,.97,[.8,1,.8,1,.7,1,.6,.8,.4],.7,.032],anal:null,tail:['lunate',.05,1,0],noPel:1,noPec:1,jump:.5,swim:1.2,k:19,kg:.03,note:'천 년에서 하루가 모자랐다.'}),
 F(9,'koi','비단잉어',780,[35,90],1.6,{prof:P.carp,back:'#f4efe8',side:'#fdf8f0',belly:'#ffffff',fin:'#fbeee0',acc:'#e23818',pat:7,patN:3,patA:1,metal:.6,scale:28,mouth:.035,barb:2,dor:[.32,.76,[1,.95,.75,.65,.6,.5,.4],.35,.14],anal:[.72,.83,[.7,1,.6],.5,.12],tail:['fork',.24,.62,0],note:'호텔 로비 연못에서 나와 도시를 얻었다.'}),
 F(9,'glasscat','유리메기',1050,[8,18],1.8,{prof:P.slim,back:'#6a86a0',side:'#a8c8dc',belly:'#e0f0f8',fin:'#a0c0d4',acc:'#ff7ac0',pat:27,patA:.4,metal:.3,irid:1,scale:0,soft:1,barb:1,dor:[.26,.29,[1,.6],.5,.05],anal:[.32,.95,[.6,1,1,.9,.6],.3,.08],tail:['fork',.18,.6,0],note:'뒤에 있는 간판이 그대로 비쳐 보인다.'}),
 F(9,'flashlight','발광눈금돔',1450,[14,32],2.05,{prof:P.deep,back:'#0a0c12',side:'#1a1e28',belly:'#2a3040',fin:'#141824',acc:'#7affe8',pat:41,patA:1,metal:.35,irid:.2,scale:40,eye:[.14,.05,.03],dor:[.36,.5,[.7,1,.6],.35,.11],dor2:[.56,.78,[1,.9,.5],.4,.13],anal:[.62,.8,[1,.8,.5],.45,.12],tail:['fork',.22,.7,0],note:'눈 밑의 불을 껐다 켰다 하며 말을 건다.'}),
 F(9,'neonray','네온가오리',2200,[60,150],2.3,{prof:P.ray,flat:1,scale:0,metal:.1,irid:.1,mouth:0,gill:0,eye:[.13,.047,.012],back:'#12101e',side:'#1c1830',belly:'#c8b8e0',fin:'#2a2244',acc:'#ff3a9a',pat:36,patN:8,patA:1,dor:null,anal:null,tail:null,noPel:1,noPec:1,k:4,swim:.9,jump:.3,kg:1.2,note:'노래방 간판 밑에 오래 있었던 모양이다.'}),
 F(9,'tiger','뱀상어',3700,[260,480],2.6,{prof:P.shark,shark:1,scale:0,metal:.1,irid:.02,mouth:.09,teeth:1,gill:.26,eye:[.1,.02,.01],back:'#2c3438',side:'#7a868a',belly:'#eef0ea',fin:'#3a4448',acc:'#141a1c',pat:1,patN:22,patA:.75,dor:[.34,.45,[.7,1,.5],.8,.15],dor2:[.76,.81,[.6,1,.5],.8,.04],anal:[.77,.82,[.7,1,.5],.8,.035],tail:['shark',.24,.85,.45],k:8,swim:1.1,note:'배 속에서 번호판이 세 장 나왔다.'}),
 F(9,'megalodon','메갈로돈',40000,[1300,1800],3.7,{legend:1,prof:P.mega,shark:1,scale:0,metal:.1,irid:.03,mouth:.12,teeth:2,gill:.27,eye:[.088,.03,.0085],back:'#232a32',side:'#65707a',belly:'#e6e8e4',fin:'#2a323a',acc:'#c8ccd0',pat:37,patN:10,patA:.8,dor:[.34,.47,[.6,1,.55],.75,.17],dor2:[.76,.81,[.6,1,.5],.8,.04],anal:[.77,.82,[.7,1,.5],.8,.035],tail:['shark',.25,.9,.35],jump:.5,k:7,swim:1,note:'도시가 가라앉기 한참 전부터 여기 있었다.'}),
];FISH.push(...A);for(const p of[8,9])FBASE[p]=A.filter(f=>f.place===p&&!f.legend)}
{const N=addFish;
 N(8,.2,'swiri','쉬리',[7,14],'small',['#2c3a5a','#e8a840','#fff4d8','#f0c060','#e04a7a'],'옆구리에 노을을 한 줄 두르고 다닌다.',{pat:32,patA:.95,irid:.6,metal:.6});
 N(8,.45,'dolgogi','돌고기',[8,16],'small',['#4a3c28','#b89868','#f4e6c8','#a88858','#1c140c'],'돼지 주둥이를 닮아 돗고기라 불렸다.',{pat:32,patA:1,mouth:.03});
 N(8,.75,'galgyeoni','갈겨니',[10,20],'trout',['#3a4a5a','#d8d09a','#fff8e0','#f0b84a','#2a3a6a'],'눈이 붉고 크다. 겁도 많다.',{pat:32,patA:.9,metal:.7,irid:.5,eye:[.1,.03,.026]});
 N(8,1.25,'sculpin','둑중개',[7,17],'perch',['#5a4a30','#a08458','#e0d0a8','#b89a64','#2a2014'],'돌인 줄 알고 밟을 뻔했다.',{prof:P.cat,scale:0,metal:.05,mouth:.1,pat:4,patN:9,patA:.8,eye:[.09,.05,.018],bigpec:1});
 N(8,1.55,'torrent','퉁가리',[8,16],'cat',['#8a4a1c','#d88a3a','#f8d890','#e0a04a','#4a2008'],'가시에 쏘이면 하루 종일 욱신거린다.',{pat:0,barb:3});
 N(8,2.05,'hwangeo','황어',[25,48],'trout',['#3a3c44','#c8b89a','#fff4e0','#e06a3a','#d83a1c'],'봄이면 바다에서 산으로 올라온다.',{pat:32,patA:.95,adip:0,metal:.7});
 N(8,2.45,'miyugi','미유기',[15,32],'cat',['#2c2418','#6a5a40','#c8b890','#4c4030','#1c140c'],'깊은 산에만 사는 작은 메기.',{pat:13,patA:.4,dor:[.26,.3,[1,.6],.5,.035],anal:[.42,.96,[.5,.8,.8,.7,.5],.3,.06],tail:['round',.12,.5,0]});
 N(8,2.9,'grayling','사루기',[25,55],'trout',['#3a4a5c','#8a9aa0','#e8e4d8','#a04a8a','#ff8a5a'],'등에 돛을 달고 폭포 밑에 줄을 선다.',{pat:2,patN:28,patA:.5,irid:.8,dor:[.26,.62,[.7,.9,1,1.1,1.2,1],.45,.22],jump:.8});
 N(8,3.5,'chum_','연어',[55,95],'trout',['#3c4a2c','#a85a4a','#e8c8a0','#7a3a34','#5a1c2c'],'태어난 냄새를 기억해 돌아왔다.',{pat:4,patN:9,patA:.7,mouth:.13,teeth:1,metal:.35,jump:1});
 N(9,.2,'glowdanio','형광다니오',[3,7],'small',['#1c2a6a','#48ffa8','#e8fff0','#4affc0','#1a3a9a'],'어두운 골목에서 혼자 빛난다.',{pat:34,patA:1,metal:.6,eye:[.1,.03,.03]});
 N(9,.5,'traffic','신호등테트라',[4,9],'disc',['#1a1e24','#4a5058','#8a9098','#30363c','#ffd23c'],'빨간불일 때는 정말로 멈춘다.',{prof:P.deep,pat:39,patA:1,metal:.4,eye:[.1,.03,.032],adip:.84});
 N(9,.8,'blindcave','눈먼동굴고기',[6,12],'trout',['#e0b8b0','#f4d4cc','#fff0ea','#f0c4bc','#c87a7a'],'지하철 3호선에서 길을 잃지 않는 유일한 것.',{pat:0,eye:[.1,.03,.006],metal:.35,irid:.4,soft:1});
 N(9,1.2,'taxi','택시복',[14,34],'puff',['#e8a800','#ffc81a','#fff2c0','#e09a00','#101010'],'손을 들면 천천히 다가온다.',{pat:40,patA:1});
 N(9,1.6,'mullet','숭어',[35,80],'trout',['#3a4650','#a8b4bc','#ffffff','#7c8890','#4c5a66'],'빌딩 삼 층까지 뛰어오른다.',{adip:0,scale:30,metal:.9,pat:32,patA:.2,jump:1});
 N(9,2.0,'pinecone','철갑둥어',[8,17],'puff',['#c88a10','#ffd040','#fff0b0','#f0b020','#14100a'],'솔방울 같은 갑옷 턱 밑에 초록 불을 켠다.',{pat:38,patA:1,prof:P.deep});
 N(9,2.4,'ecat','전기메기',[40,110],'cat',['#4a4a56','#9a98a4','#f0c8c0','#c07a6a','#101014'],'정전된 구역에서도 이 녀석 근처는 환하다.',{pat:20,patA:1,dor:null,adip:.78,acc:'#b8a0ff',tail:['round',.13,.5,0]});
 N(9,3.0,'sawfish','톱상어',[150,320],'shark',['#5a5440','#a09878','#f0ead0','#6a624a','#2a2618'],'가로수를 베던 버릇이 남아 있다.',{prof:P.shark,flat:.5,bill:1,mouth:0});
 N(9,3.55,'coelacanth','실러캔스',[110,200],'rock',['#141e30','#2c4060','#5a7090','#22324c','#c8d8e8'],'도시가 생기고 사라지는 동안 그대로다.',{scale:22,pat:8,patN:9,patA:.6,metal:.2,dor:[.28,.36,[1,.9,.5],.4,.12],spiny:0,dor2:[.6,.68,[1,.9,.5],.4,.1],anal:[.66,.74,[1,.9,.5],.4,.1],tail:['round',.2,.85,0],bigpec:1,mouth:.09});
}
FISH.sort((a,b)=>a.place-b.place||(a.legend||0)-(b.legend||0)||a.price-b.price);
GEAR.line.cap=[.8,1.3,1.95,2.75,3.6,9];
