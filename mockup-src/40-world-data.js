/* ================= WORLD data v6: big shared map, connected tribe territory ================= */
const F=2,WW=6400,WH=4400,CS=40,GW=WW/CS,GH=WH/CS;
const gS=new Uint8Array(GW*GH),gB=new Uint8Array(GW*GH),gC=new Uint8Array(GW*GH),gBr=new Uint8Array(GW*GH);
S.home={x:3200,y:4180};
const HOME_SC=.62,HQR=420,TWR=260;
const gate=()=>({x:S.home.x,y:S.home.y+34});
const WATER=[{id:'lake',x:840,y:1600,rx:660,ry:580},{id:'duck',x:3960,y:1400,rx:280,ry:180},{id:'lily',x:2560,y:1280,rx:220,ry:150},{id:'tunap',x:1040,y:4000,rx:260,ry:150},{id:'creek',x:3220,y:1800,rx:1040,ry:68},{id:'reed',x:5600,y:2450,rx:240,ry:150},{id:'pond5',x:4700,y:4100,rx:240,ry:140},{id:'pond6',x:2300,y:2300,rx:200,ry:130}];
const ISLAND={x:660,y:1600,rx:190,ry:140};
const ROADS=[{x:0,y:2800,w:WW,h:150},{x:0,y:3620,w:WW,h:150},{x:3070,y:740,w:130,h:3030},{x:1700,y:1000,w:130,h:1740},{x:5800,y:1700,w:130,h:1040}];
const BRIDGES=[{x:3070,y:1716,w:130,h:168}];
const TRIBES=[{id:'ww',n:'Whisker Warriors',c:'#58d6a8',x:1900,y:3300,mine:true,rel:'mine',power:0},{id:'cc',n:'Claw Clan',c:'#ff6b7d',x:5000,y:1900,rel:'enemy',power:230},{id:'mp',n:'Moon Paws',c:'#b18cff',x:2000,y:1040,rel:'ally',power:170},{id:'np',n:'Night Prowlers',c:'#6cc3ff',x:5700,y:1100,rel:'neutral',power:190},{id:'sp',n:'Sun Pride',c:'#ffd166',x:800,y:3300,rel:'neutral',power:140}];
const NODES=[
 {id:'tuna1',res:'tuna',n:'Tuna Pond',x:1040,y:4000,ax:1040,ay:3830,amt:420},{id:'wood1',res:'wood',n:'Old Oak',x:2700,y:3900,ax:2700,ay:3990,amt:320},{id:'bone1',res:'bone',n:'Bin Alley',x:4240,y:3540,ax:4240,ay:3600,amt:160},{id:'gem1',res:'gem',n:'Crystals',x:5400,y:3980,ax:5400,ay:4060,amt:36},
 {id:'tuna2',res:'tuna',n:'Duck Pond',x:3960,y:1400,ax:3960,ay:1600,amt:480},{id:'tuna3',res:'tuna',n:'Lily Pond',x:2560,y:1280,ax:2560,ay:1450,amt:420},{id:'tuna4',res:'tuna',n:'Mirror Lake',x:840,y:1600,ax:840,ay:2240,amt:700},{id:'wood2',res:'wood',n:'Park Oaks',x:2000,y:1920,ax:2000,ay:2000,amt:420},
 {id:'wood3',res:'wood',n:'Elm Grove',x:4500,y:2360,ax:4500,ay:2440,amt:420},{id:'gem2',res:'gem',n:'Crystals',x:4840,y:960,ax:4840,ay:1040,amt:48},{id:'gem3',res:'gem',n:'Deep Crystals',x:1800,y:600,ax:1800,ay:680,amt:60},{id:'bone2',res:'bone',n:'Park Bins',x:3600,y:2240,ax:3600,ay:2320,amt:220},
 {id:'tuna5',res:'tuna',n:'Reed Pond',x:5600,y:2450,ax:5600,ay:2640,amt:420},{id:'tuna6',res:'tuna',n:'Pond Six',x:2300,y:2300,ax:2300,ay:2470,amt:380},{id:'tuna7',res:'tuna',n:'Evening Pond',x:4700,y:4100,ax:4700,ay:4270,amt:420},{id:'wood4',res:'wood',n:'Birch Row',x:800,y:3000,ax:800,ay:3090,amt:320},
 {id:'wood5',res:'wood',n:'Corner Oak',x:5900,y:3400,ax:5900,ay:3490,amt:320},{id:'gem4',res:'gem',n:'Quarry',x:400,y:400,ax:400,ay:480,amt:60},{id:'bone3',res:'bone',n:'Alley Bins',x:1400,y:3080,ax:1400,ay:3170,amt:160},{id:'wood6',res:'wood',n:'North Pines',x:3800,y:500,ax:3800,ay:590,amt:420}];
const FACT_={tuna:1,wood:.8,gem:.06,bone:.4};
const BLK=[{id:'jam',n:'Traffic jam',x:3135,y:2740,rect:[3070,2640,130,150],cost:{wood:60},k:'cars',ax:3135,ay:2880},{id:'alley',n:'Fallen fence',x:4400,y:2744,rect:[4290,2704,220,80],cost:{wood:30},k:'fence',ax:4400,ay:2870},
 {id:'bridge',n:'Broken bridge',x:1180,y:1600,rect:[850,1564,650,72],cost:{wood:90,gem:2},k:'bridge',ax:1560,ay:1600},{id:'works',n:'Road works',x:3135,y:1040,rect:[3070,1000,130,88],cost:{wood:60,gem:4},k:'works',ax:3135,ay:1150}];
const FORTS=[{id:'f1',x:5600,y:3500,lvl:30,n:3},{id:'f2',x:600,y:3500,lvl:45,n:4},{id:'f3',x:660,y:1600,lvl:90,n:5},{id:'f4',x:5000,y:660,lvl:80,n:4},{id:'f5',x:3800,y:2200,lvl:40,n:3},{id:'f6',x:1400,y:2300,lvl:55,n:4},{id:'f7',x:2400,y:600,lvl:75,n:4},{id:'f8',x:5900,y:2200,lvl:60,n:4}];
const ENEMY0=[['dog',4600,3920,14],['crow',2600,3580,10],['rac',1600,3300,12],['dog',4100,3560,18],['rat',2200,3980,8],['rac',5000,3700,20],['crow',1000,3560,16],['dog',2400,2300,35],['rac',3800,2200,40],['crow',2900,1700,45],['dog',4600,1400,55],['rat',1800,2000,30],['rac',4000,900,60],['crow',2200,800,65],['rat',3500,1200,38],['dog',1400,700,80],['rac',3000,2400,42]];
const OTHERS=[],PROPS=[];
const PN=['StarPaw','NyaNya','Miso','Biscuit','Kito','Lynx','Mew','Toro','Nori','Zuzu','Fluff','Cleo','Oreo','Pip','Rex','Sol','Tama','Yuki','Boba','Chai','Dot','Echo','Fig','Gus','Hana','Iko','Jinx','Kai','Lulu','Momo','Nala','Pico','Quin','Rio','Suki','Tux','Uma','Vex','Wren','Xena'];
/* ---- grid helpers ---- */
const cellIdx=(x,y)=>clamp(Math.floor(x/CS),0,GW-1)+clamp(Math.floor(y/CS),0,GH-1)*GW;
function markRect(a,x,y,w,h,v=1,m=6){for(let cy=Math.floor((y-m)/CS);cy<=Math.floor((y+h+m)/CS);cy++)for(let cx=Math.floor((x-m)/CS);cx<=Math.floor((x+w+m)/CS);cx++){if(cx<0||cy<0||cx>=GW||cy>=GH)continue;const px=cx*CS+CS/2,py=cy*CS+CS/2;if(px>=x-m&&px<=x+w+m&&py>=y-m&&py<=y+h+m)a[cx+cy*GW]=v}}
function markEll(a,x,y,rx,ry,v=1,m=8){for(let cy=Math.max(0,Math.floor((y-ry-m)/CS));cy<=Math.min(GH-1,Math.ceil((y+ry+m)/CS));cy++)for(let cx=Math.max(0,Math.floor((x-rx-m)/CS));cx<=Math.min(GW-1,Math.ceil((x+rx+m)/CS));cx++){const px=cx*CS+CS/2,py=cy*CS+CS/2;if(((px-x)/(rx+m))**2+((py-y)/(ry+m))**2<=1)a[cx+cy*GW]=v}}
const markCircle=(a,x,y,r,v=1)=>markEll(a,x,y,r,r,v,0);
const inWater=(x,y,m=0)=>WATER.some(w=>((x-w.x)/(w.rx+m))**2+((y-w.y)/(w.ry+m))**2<1);
function rectBlocked(x1,y1,x2,y2){for(let y=y1;y<=y2;y+=CS/2)for(let x=x1;x<=x2;x+=CS/2){const c=cellIdx(x,y);if(gS[c]||gB[c])return true}return false}
/* ---- tribe territory: HQ + towers, everything must stay connected to the HQ ---- */
const terrNodes=t=>[{x:t.x,y:t.y,r:HQR,hq:true,on:true},...t.structs.filter(s=>s.type==='tower')];
function recomputeTerr(t){const ns=terrNodes(t);ns.forEach(n=>{if(!n.hq)n.on=false});const q=[ns[0]];
 while(q.length){const a=q.pop();ns.forEach(b=>{if(!b.on&&hyp(a.x-b.x,a.y-b.y)<=Math.max(a.r,b.r)){b.on=true;q.push(b)}})}
 t._on=ns.filter(n=>n.on);t.structs.forEach(s=>{s.cut=s.type==='tower'?!s.on:!t._on.some(n=>hyp(n.x-s.x,n.y-s.y)<=n.r)})}
const inTerr=(t,x,y)=>(t._on||[]).some(n=>hyp(n.x-x,n.y-y)<=n.r);
const terrOwner=(x,y)=>TRIBES.find(t=>inTerr(t,x,y));
const addStruct=(t,type,x,y)=>{const s={id:uid(),type,x,y};if(type==='tower')s.r=TWR;t.structs.push(s);return s};
function initTribes(){TRIBES.forEach(t=>{t.structs=[]});
 const tw={ww:[[350,-40],[-340,120],[50,340]],cc:[[400,-100],[-280,290],[280,290]],mp:[[380,-40],[-300,210]],np:[[-350,150]],sp:[[280,-290]]};
 TRIBES.forEach(t=>{(tw[t.id]||[]).forEach(p=>addStruct(t,'tower',t.x+p[0],t.y+p[1]));const N=t.mine?10:8;for(let i=0;i<N;i++){const a=i/N*TAU+.3;addStruct(t,'wall',t.x+Math.cos(a)*190,t.y+Math.sin(a)*150)}
  if(t.mine){addStruct(t,'cata',t.x+170,t.y+110);addStruct(t,'cata',t.x-170,t.y+100);addStruct(t,'mine',t.x+220,t.y+190);addStruct(t,'buff',t.x-190,t.y-40);addStruct(t,'forge',t.x-70,t.y+215);addStruct(t,'depot',t.x+60,t.y+215)}else{addStruct(t,'cata',t.x+130,t.y+100);addStruct(t,'mine',t.x-150,t.y+120)}});
 if(!AWAY()&&S.homeStructs)TRIBES[0].structs=S.homeStructs;
 TRIBES.forEach(recomputeTerr)}
/* ---- layout ---- */
function buildLayout(){_s=S.nbSeed||777;initTribes();
 const nearHQ=(x,y,m)=>TRIBES.some(t=>hyp(t.x-x,t.y-y)<HQR+m);
 [{y:2800,step:230},{y:3150,step:260},{y:3600,step:250},{y:3960,step:260}].forEach((r,ri)=>{for(let x=120+(ri%2)*60;x<WW-80;x+=r.step){if(x>3040&&x<3230)continue;if(ri===0&&x>4240&&x<4560)continue;if(nearHQ(x,r.y,130)||inWater(x,r.y-30,60))continue;if(ri===3&&Math.abs(x-3200)<460)continue;
  PROPS.push({t:'house',v:Math.floor(x/230)+ri,x,y:r.y});markRect(gS,x-62,r.y-50,124,50,1,2)}});
 for(let x=35;x<WW;x+=70){if(x>3040&&x<3230||x>4260&&x<4540)continue;PROPS.push({t:'fence',x,y:2744});markRect(gS,x-35,2730,70,26,1,2)}
 for(let x=2500;x<3900;x+=70){if(x>3040&&x<3230)continue;PROPS.push({t:'fence',x:x+35,y:1040});markRect(gS,x,1026,70,26,1,2)}
 BLK.forEach(b=>{if(b.k!=='bridge')markRect(gB,b.rect[0],b.rect[1],b.rect[2],b.rect[3],1,4)});
 WATER.forEach(w=>markEll(gS,w.x,w.y,w.rx,w.ry,1,10));markEll(gS,ISLAND.x,ISLAND.y,ISLAND.rx,ISLAND.ry,0,-4);BRIDGES.forEach(b=>markRect(gS,b.x,b.y,b.w,b.h,0,0));markRect(gB,850,1564,650,72,1,0);markRect(gBr,850,1564,650,72,1,0);
 for(let x=0;x<GW;x++){gS[x]=1;gS[x+(GH-1)*GW]=1}for(let y=0;y<GH;y++){gS[y*GW]=1;gS[GW-1+y*GW]=1}
 TRIBES.forEach(t=>{PROPS.push({t:'hq',x:t.x,y:t.y+40,c:t.c,tr:t});markRect(gS,t.x-70,t.y-30,140,70,1);t.structs.forEach(s=>{PROPS.push({t:'st',x:s.x,y:s.y,s,tr:t});markCircle(gS,s.x,s.y-10,22)})});
 FORTS.forEach(f=>{PROPS.push({t:'fort',x:f.x,y:f.y});if(f.id!=='f3')markRect(gS,f.x-50,f.y-40,100,40,1)});
 BLK.forEach(b=>PROPS.push({t:'blk',x:b.x,y:b.y,b}));
 const SOL=new Set(['house','hq','fort','phome','st','blk']);
 const free=(x,y,m)=>{if(x<60||y<60||x>WW-60||y>WH-80)return false;if(ROADS.some(r=>x>r.x-m&&x<r.x+r.w+m&&y>r.y-m&&y<r.y+r.h+m))return false;if(inWater(x,y,m+20))return false;if(hyp(x-S.home.x,y-S.home.y)<340)return false;
  if(Math.abs(y-2744)<m+30||(Math.abs(y-1040)<m+30&&x>2400&&x<4000))return false;if(PROPS.some(p=>SOL.has(p.t)&&hyp(p.x-x,p.y-y)<(p.t==='hq'?170:p.t==='house'?110:p.t==='blk'?120:70)))return false;
  if(NODES.some(n=>hyp(n.x-x,n.y-y)<110||hyp(n.ax-x,n.ay-y)<80)||ENEMY0.some(e=>hyp(e[1]-x,e[2]-y)<70))return false;return true};
 const park=()=>({x:rf(1400,5000),y:rf(660,2500)}),any=()=>({x:rf(60,WW-60),y:rf(60,WH-80)}),south=()=>({x:rf(60,WW-60),y:rf(3000,4300)}),north=()=>({x:rf(500,5900),y:rf(80,900)});
 const spawn=(n,gen,t,vf,cm,solid)=>{let c=0;for(let i=0;i<n*4&&c<n;i++){const p=gen();if(!free(p.x,p.y,cm))continue;PROPS.push({t,v:vf?vf():0,x:p.x,y:p.y});if(solid)markCircle(gS,p.x,p.y,16);c++}};
 spawn(420,park,'tree',()=>ri(0,3),44,true);spawn(110,park,'pine',null,44,true);spawn(240,south,'tree',()=>ri(0,3),44,true);spawn(50,south,'pine',null,44,true);spawn(120,any,'tree',()=>ri(0,3),44,true);spawn(110,north,'pine',null,44,true);
 spawn(300,any,'bush',()=>ri(0,1),30,false);spawn(460,any,'flower',()=>ri(0,3),20,false);spawn(120,any,'rock',()=>ri(0,2),30,true);
 for(let x=120;x<WW;x+=330){PROPS.push({t:'lamp',x,y:2832});PROPS.push({t:'lamp',x:x+160,y:2980})}
 [[2900,1500],[3500,1500],[3000,2300],[3500,2300],[2760,1000],[2200,1640],[4600,1560],[2460,1720],[4180,1760],[2000,2800]].forEach(p=>{if(free(p[0],p[1],10))PROPS.push({t:'bench',x:p[0],y:p[1]})});
 /* extra wild enemies, tougher the farther from home */
 for(let i=0,c=0;i<400&&c<34;i++){const p=any();if(p.y>2700||!free(p.x,p.y,60)||hyp(p.x-S.home.x,p.y-S.home.y)<900)continue;ENEMY0.push([rnd(['dog','rac','crow','rat']),p.x,p.y,clamp(Math.round(8+hyp(p.x-S.home.x,p.y-S.home.y)/48),8,140)]);c++}
 /* other players' homes: inside tribe land, plus scattered loners */
 let n=0;const addO=(nm,t,x,y)=>{OTHERS.push({n:nm,t:t?t.id:null,x,y,p:ri(40,160),tr:1240+ri(-9,9),sh:Math.random()<.22?ri(3000,40000):0,dp:ri(60,260),free:ri(0,2)});PROPS.push({t:'phome',x,y,o:OTHERS[OTHERS.length-1],c:t?t.c:'#c9c9d8'});markRect(gS,x-36,y-44,72,44,1,0)};
 const okHome=(x,y)=>x>150&&y>400&&x<WW-150&&y<WH-300&&!rectBlocked(x-50,y-50,x+50,y)&&!inWater(x,y,50)&&!ROADS.some(r=>x>r.x-60&&x<r.x+r.w+60&&y>r.y-60&&y<r.y+r.h+60)&&!OTHERS.some(o=>hyp(o.x-x,o.y-y)<130)&&!ENEMY0.some(e=>hyp(e[1]-x,e[2]-y)<260)&&hyp(x-S.home.x,y-S.home.y)<5000;
 TRIBES.forEach(t=>{const cnt=t.mine?7:9;for(let k=0;k<cnt;k++)for(let tr=0;tr<50;tr++){const a=rf(0,TAU),d=rf(110,340),x=t.x+Math.cos(a)*d,y=t.y+Math.sin(a)*d*.8+30;if(okHome(x,y)&&!(t.mine&&hyp(x-S.home.x,y-S.home.y)<400)){addO(PN[n++%PN.length],t,x,y);break}}});
 for(let k=0;k<24;k++)for(let tr=0;tr<80;tr++){const x=rf(200,WW-200),y=rf(500,WH-300);if(!terrOwner(x,y)&&okHome(x,y)&&hyp(x-S.home.x,y-S.home.y)>500){addO(PN[n++%PN.length],null,x,y);break}}
 markRect(gS,S.home.x-70,S.home.y-62,140,62,1,0)}
