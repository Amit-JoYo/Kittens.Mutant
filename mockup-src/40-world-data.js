/* ================= WORLD data: a shared 2.5D residential map ================= */
const WW=3200,WH=2200,CS=40,GW=WW/CS,GH=Math.ceil(WH/CS);
const gS=new Uint8Array(GW*GH),gB=new Uint8Array(GW*GH),gC=new Uint8Array(GW*GH),gBr=new Uint8Array(GW*GH);
S.home={x:1600,y:2090};
const gate=()=>({x:S.home.x,y:S.home.y-72});
const WATER=[{id:'lake',x:420,y:800,rx:330,ry:290},{id:'duck',x:1980,y:700,rx:140,ry:90},{id:'lily',x:1280,y:640,rx:110,ry:75},{id:'tunap',x:520,y:1960,rx:130,ry:85},{id:'creek',x:1610,y:900,rx:520,ry:34}];
const ISLAND={x:330,y:800,rx:95,ry:70};
const ROADS=[{x:0,y:1420,w:3200,h:110},{x:1555,y:380,w:110,h:1040}];
const BRIDGES=[{x:1555,y:858,w:110,h:84,fixed:true},{x:425,y:782,w:310,h:36,fixed:false,id:'bridge'}];
const NORTH_HOUSES=[160,440,720,1000,1280,1840,2440,2720,3000],SOUTH_HOUSES=[200,560,920,2000,2400,2800];
const TRIBES=[{id:'ww',n:'Whisker Warriors',c:'#58d6a8',x:1000,y:1790,r:250,mine:true,rel:'mine'},{id:'cc',n:'Claw Clan',c:'#ff6b7d',x:2500,y:950,r:230,rel:'enemy'},{id:'mp',n:'Moon Paws',c:'#b18cff',x:1000,y:520,r:200,rel:'ally'},{id:'np',n:'Night Prowlers',c:'#6cc3ff',x:2850,y:560,r:200,rel:'neutral'}];
const OTHERS=[['StarPaw','ww',1220,2070],['NyaNya','ww',760,2090],['Miso','ww',300,2020],['Biscuit','ww',1130,1950],['Kito','cc',2300,1080],['Lynx','cc',2650,1060],['Toro','cc',2400,820],['Mew','mp',900,640],['Nori','mp',1100,430],['Zuzu','np',2750,650],['Pip','np',2950,420],['Fluff',null,1900,1160],['Sol',null,2200,2080],['Cleo',null,2700,2070],['Dot',null,1300,1100]];
const NODES=[
  {id:'tuna1',res:'tuna',n:'Tuna Pond',x:520,y:1960,ax:520,ay:1858,amt:420},
  {id:'wood1',res:'wood',n:'Old Oak',x:1350,y:1950,ax:1350,ay:1990,amt:320},
  {id:'bone1',res:'bone',n:'Bin Alley',x:2120,y:1780,ax:2120,ay:1820,amt:160},
  {id:'gem1',res:'gem',n:'Crystals',x:2700,y:1990,ax:2700,ay:2030,amt:36},
  {id:'tuna2',res:'tuna',n:'Duck Pond',x:1980,y:700,ax:1980,ay:812,amt:480},
  {id:'tuna3',res:'tuna',n:'Lily Pond',x:1280,y:640,ax:1280,ay:732,amt:420},
  {id:'tuna4',res:'tuna',n:'Mirror Lake',x:430,y:1100,ax:430,ay:1126,amt:700},
  {id:'wood2',res:'wood',n:'Park Oaks',x:1000,y:960,ax:1000,ay:1000,amt:420},
  {id:'wood3',res:'wood',n:'Elm Grove',x:2250,y:1180,ax:2250,ay:1220,amt:420},
  {id:'gem2',res:'gem',n:'Crystals',x:2420,y:480,ax:2420,ay:520,amt:48},
  {id:'gem3',res:'gem',n:'Deep Crystals',x:900,y:300,ax:900,ay:340,amt:60},
  {id:'bone2',res:'bone',n:'Park Bins',x:1800,y:1120,ax:1800,ay:1160,amt:220}];
const FACT={tuna:1,wood:.8,gem:.06,bone:.4};
const BLK=[{id:'jam',n:'Traffic jam',x:1610,y:1380,rect:[1555,1340,110,70],cost:{wood:60},k:'cars'},{id:'alley',n:'Fallen fence',x:2200,y:1372,rect:[2150,1352,100,42],cost:{wood:30},k:'fence'},{id:'bridge',n:'Broken bridge',x:580,y:800,rect:[425,782,310,36],cost:{wood:90,gem:2},k:'bridge'},{id:'works',n:'Road works',x:1610,y:520,rect:[1555,500,110,44],cost:{wood:60,gem:4},k:'works'}];
const FORTS=[{id:'f1',x:2800,y:1750,lvl:30,n:3},{id:'f2',x:300,y:1750,lvl:45,n:4},{id:'f3',x:330,y:800,lvl:90,n:5},{id:'f4',x:2500,y:330,lvl:80,n:4}];
const ENEMY0=[['dog',2300,1960,14],['crow',1300,1790,10],['rac',800,1650,12],['dog',2050,1780,18],['rat',1100,1990,8],['rac',2500,1850,20],['crow',500,1780,16],
  ['dog',1200,1150,35],['rac',1900,1100,40],['crow',1450,850,45],['dog',2300,700,55],['rat',900,1000,30],['rac',2000,450,60],['crow',1100,400,65],['dog',2600,1000,70],['rat',1750,600,38],['dog',700,350,80],['rac',1500,1200,42]];
/* ---- grid ---- */
const cellOf=(x,y)=>clamp(Math.floor(x/CS),0,GW-1)+clamp(Math.floor(y/CS),0,GH-1)*GW;
function markRect(a,x,y,w,h,v=1,m=6){for(let cy=Math.floor((y-m)/CS);cy<=Math.floor((y+h+m)/CS);cy++)for(let cx=Math.floor((x-m)/CS);cx<=Math.floor((x+w+m)/CS);cx++){if(cx<0||cy<0||cx>=GW||cy>=GH)continue;const px=cx*CS+CS/2,py=cy*CS+CS/2;if(px>=x-m&&px<=x+w+m&&py>=y-m&&py<=y+h+m)a[cx+cy*GW]=v}}
function markEll(a,x,y,rx,ry,v=1,m=8){for(let cy=0;cy<GH;cy++)for(let cx=0;cx<GW;cx++){const px=cx*CS+CS/2,py=cy*CS+CS/2;if(((px-x)/(rx+m))**2+((py-y)/(ry+m))**2<=1)a[cx+cy*GW]=v}}
function markCircle(a,x,y,r,v=1){markEll(a,x,y,r,r,v,0)}
/* ---- procedural props ---- */
const PROPS=[],SOLID_BOXES=[];
const fenceLine=[];
function buildLayout(){
  _s=777;
  NORTH_HOUSES.forEach((x,i)=>{PROPS.push({t:'house',v:i,x,y:1400});markRect(gS,x-100,1325,200,75,1)});
  SOUTH_HOUSES.forEach((x,i)=>{PROPS.push({t:'house',v:i+2,x,y:1690});markRect(gS,x-100,1615,200,75,1)});
  for(let x=35;x<3200;x+=70){if(x>1540&&x<1680||x>2140&&x<2260)continue;if(NORTH_HOUSES.some(h=>Math.abs(x-h)<112))continue;PROPS.push({t:'fence',x,y:1372});markRect(gS,x-35,1358,70,26,1,2)}
  for(let x=1250;x<1950;x+=70){if(x>1540&&x<1680)continue;PROPS.push({t:'fence',x:x+35,y:520,w:1});markRect(gS,x,506,70,26,1,2)}
  BLK.forEach(b=>{if(b.k!=='bridge')markRect(gB,b.rect[0],b.rect[1],b.rect[2],b.rect[3],1,4)});
  WATER.forEach(w=>markEll(gS,w.x,w.y,w.rx,w.ry,1,10));markEll(gS,ISLAND.x,ISLAND.y,ISLAND.rx,ISLAND.ry,0,-4);BRIDGES.forEach(b=>{if(b.fixed)markRect(gS,b.x,b.y,b.w,b.h,0,0)});markRect(gB,425,782,310,36,1,0);markRect(gBr,425,782,310,36,1,0);
  for(let x=0;x<GW;x++){gS[x]=1;gS[x+(GH-1)*GW]=1}for(let y=0;y<GH;y++){gS[y*GW]=1;gS[GW-1+y*GW]=1}
  TRIBES.forEach(t=>{PROPS.push({t:'hq',x:t.x,y:t.y+40,c:t.c,tr:t});markRect(gS,t.x-70,t.y-30,140,70,1);
    const N=t.mine?12:9;for(let i=0;i<N;i++){const a=i/N*TAU+.3;if(t.mine&&Math.sin(a)>.7&&Math.abs(Math.cos(a))<.45)continue;const wx=t.x+Math.cos(a)*(t.r-50),wy=t.y+10+Math.sin(a)*(t.r-90);PROPS.push({t:'wall',x:wx,y:wy,c:t.c});markCircle(gS,wx,wy,24)}
    const ex=t.mine?[['cata',t.x-150,t.y+120],['cata',t.x+160,t.y+60],['mine',t.x+190,t.y+150],['buff',t.x-170,t.y-20]]:[['cata',t.x+110,t.y+70],['mine',t.x-130,t.y+90]];ex.forEach(e=>{PROPS.push({t:e[0],x:e[1],y:e[2],c:t.c,tr:t});markCircle(gS,e[1],e[2]-10,22)})});
  OTHERS.forEach(o=>{PROPS.push({t:'phome',x:o[2],y:o[3],o,c:(TRIBES.find(t=>t.id===o[1])||{c:'#c9c9d8'}).c});markRect(gS,o[2]-36,o[3]-36,72,36,1,0)});
  FORTS.forEach(f=>{PROPS.push({t:'fort',x:f.x,y:f.y});if(f.id!=='f3')markRect(gS,f.x-50,f.y-40,100,40,1)});
  BLK.forEach(b=>PROPS.push({t:'blk',x:b.x,y:b.y,b}));
  const free=(x,y,m)=>{if(x<50||y<50||x>WW-50||y>WH-60)return false;
    if(ROADS.some(r=>x>r.x-m&&x<r.x+r.w+m&&y>r.y-m&&y<r.y+r.h+m))return false;
    if(WATER.some(w=>((x-w.x)/(w.rx+m+20))**2+((y-w.y)/(w.ry+m+20))**2<1))return false;
    if(Math.abs(x-S.home.x)<260&&y>S.home.y-420)return false;
    if(Math.abs(y-1372)<50||Math.abs(y-520)<50&&x>1200&&x<2000)return false;
    if(PROPS.some(p=>(p.t==='house'||p.t==='hq'||p.t==='fort'||p.t==='phome'||p.t==='cata'||p.t==='mine'||p.t==='buff'||p.t==='wall'||p.t==='blk')&&hyp(p.x-x,p.y-y)<(p.t==='hq'?170:p.t==='house'?130:p.t==='blk'?120:90)))return false;
    if(NODES.some(n=>hyp(n.x-x,n.y-y)<110||hyp(n.ax-x,n.ay-y)<80))return false;
    if(ENEMY0.some(e=>hyp(e[1]-x,e[2]-y)<70))return false;return true};
  const park=()=>({x:rf(700,2500),y:rf(330,1250)}),any=()=>({x:rf(60,3140),y:rf(60,2140)}),south=()=>({x:rf(60,3140),y:rf(1560,2140)});
  const spawn=(n,gen,t,vf,cm,solid)=>{let c=0;for(let i=0;i<n*4&&c<n;i++){const p=gen();if(!free(p.x,p.y,cm))continue;PROPS.push({t,v:vf?vf():0,x:p.x,y:p.y});if(solid)markCircle(gS,p.x,p.y,16);c++}};
  spawn(165,park,'tree',()=>ri(0,3),44,true);spawn(45,park,'pine',null,44,true);spawn(95,south,'tree',()=>ri(0,3),44,true);spawn(22,south,'pine',null,44,true);spawn(50,any,'tree',()=>ri(0,3),44,true);
  spawn(160,any,'bush',()=>ri(0,1),30,false);spawn(220,any,'flower',()=>ri(0,3),20,false);spawn(60,any,'rock',()=>ri(0,2),30,true);
  for(let x=120;x<3200;x+=330){PROPS.push({t:'lamp',x,y:1412});PROPS.push({t:'lamp',x:x+160,y:1546})}
  [[1450,760],[1760,760],[1500,1180],[1750,1180],[1380,500],[1100,820],[2300,780],[1230,860],[2090,880]].forEach(p=>{if(free(p[0],p[1],10))PROPS.push({t:'bench',x:p[0],y:p[1]})});
  PROPS.sort((a,b)=>a.y-b.y)}
/* ---- A* ---- */
const walk=(c,ign)=>(!gS[c]||(ign&&gBr[c]))&&(ign||!gB[c]);
function nearestFree(c,ign){if(walk(c,ign))return c;const cx=c%GW,cy=Math.floor(c/GW);for(let r=1;r<=8;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=cx+dx,y=cy+dy;if(x<0||y<0||x>=GW||y>=GH)continue;if(walk(x+y*GW,ign))return x+y*GW}return -1}
function los(x1,y1,x2,y2,ign){const d=hyp(x2-x1,y2-y1),n=Math.ceil(d/14);for(let i=0;i<=n;i++){const t=n?i/n:0;if(!walk(cellOf(x1+(x2-x1)*t,y1+(y2-y1)*t),ign))return false}return true}
function findPath(sx,sy,tx,ty,ign){const s=nearestFree(cellOf(sx,sy),ign),e=nearestFree(cellOf(tx,ty),ign);if(s<0||e<0)return null;
  const N=GW*GH,g=new Float32Array(N).fill(1e9),from=new Int32Array(N).fill(-1),done=new Uint8Array(N),open=[[0,s]];g[s]=0;const ex=e%GW,ey=Math.floor(e/GW);
  const push=(f,c)=>{open.push([f,c]);let i=open.length-1;while(i>0){const p=(i-1)>>1;if(open[p][0]<=open[i][0])break;[open[p],open[i]]=[open[i],open[p]];i=p}};
  const pop=()=>{const t=open[0],l=open.pop();if(open.length){open[0]=l;let i=0;for(;;){let a=i*2+1,b=a+1,m=i;if(a<open.length&&open[a][0]<open[m][0])m=a;if(b<open.length&&open[b][0]<open[m][0])m=b;if(m===i)break;[open[m],open[i]]=[open[i],open[m]];i=m}}return t};
  let found=false;while(open.length){const[,c]=pop();if(done[c])continue;done[c]=1;if(c===e){found=true;break}const cx=c%GW,cy=Math.floor(c/GW);
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const x=cx+dx,y=cy+dy;if(x<0||y<0||x>=GW||y>=GH)continue;const n=x+y*GW;if(done[n]||!walk(n,ign))continue;if(dx&&dy&&(!walk(cx+dx+cy*GW,ign)||!walk(cx+(cy+dy)*GW,ign)))continue;
      const ng=g[c]+(dx&&dy?1.414:1)+gC[n];if(ng<g[n]){g[n]=ng;from[n]=c;push(ng+Math.max(Math.abs(x-ex),Math.abs(y-ey))+.414*Math.min(Math.abs(x-ex),Math.abs(y-ey)),n)}}}
  if(!found)return null;const cells=[];for(let c=e;c!==-1;c=from[c])cells.unshift(c);
  let pts=cells.map(c=>({x:c%GW*CS+CS/2,y:Math.floor(c/GW)*CS+CS/2}));pts[0]={x:sx,y:sy};if(cellOf(tx,ty)===e)pts[pts.length-1]={x:tx,y:ty};
  const out=[pts[0]];let i=0;while(i<pts.length-1){let j=pts.length-1;while(j>i+1&&!los(pts[i].x,pts[i].y,pts[j].x,pts[j].y,ign))j--;out.push(pts[j]);i=j}return out.slice(1)}
const pathLen=(sx,sy,p)=>{let d=0,x=sx,y=sy;p.forEach(q=>{d+=hyp(q.x-x,q.y-y);x=q.x;y=q.y});return d};
/* ---- ground painting ---- */
function worldGround(){const c=document.createElement('canvas');c.width=WW;c.height=WH;const g=c.getContext('2d');_s=31;
  g.fillStyle='#4e9a52';g.fillRect(0,0,WW,WH);
  for(let i=0;i<1400;i++){const x=srnd()*WW,y=srnd()*WH,r=20+srnd()*70;g.fillStyle=['rgba(104,184,96,.22)','rgba(60,130,70,.22)','rgba(130,200,100,.18)','rgba(80,150,80,.2)'][i%4];g.beginPath();g.ellipse(x,y,r,r*.6,srnd()*3,0,TAU);g.fill()}
  const lawn=(x,y,rx,ry,col)=>{const gr=g.createRadialGradient(x,y,rx*.2,x,y,rx);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()};
  lawn(1600,790,950,520,'rgba(150,226,110,.4)');lawn(1600,1900,900,320,'rgba(140,215,110,.35)');lawn(2900,560,300,240,'rgba(210,190,120,.25)');
  /* park paths */
  g.strokeStyle='#d8c79a';g.lineCap='round';g.lineJoin='round';const path=(w,pts)=>{g.lineWidth=w;g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.quadraticCurveTo(pts[i][0],pts[i][1],(pts[i][0]+(pts[i+1]||pts[i])[0])/2,(pts[i][1]+(pts[i+1]||pts[i])[1])/2);g.stroke()};
  path(34,[[1610,1000],[1300,960],[1100,800],[1000,640],[1000,520]]);path(34,[[1610,1000],[1900,980],[2200,900],[2400,760],[2500,700]]);path(30,[[1610,760],[1500,560],[1400,420],[1300,330]]);path(30,[[1610,760],[1760,560],[1950,420],[2300,360]]);
  g.strokeStyle='rgba(120,100,60,.25)';g.lineWidth=2;
  /* roads */
  ROADS.forEach(r=>{g.fillStyle='#b9b6ad';g.fillRect(r.x-18,r.y-18,r.w+36,r.h+36);g.fillStyle='#3c4149';g.fillRect(r.x,r.y,r.w,r.h);g.fillStyle='rgba(255,255,255,.04)';for(let i=0;i<200;i++)g.fillRect(r.x+srnd()*r.w,r.y+srnd()*r.h,2,2)});
  g.strokeStyle='#e8c44a';g.lineWidth=4;g.setLineDash([26,22]);g.beginPath();g.moveTo(0,1475);g.lineTo(WW,1475);g.moveTo(1610,380);g.lineTo(1610,1420);g.stroke();g.setLineDash([]);
  g.fillStyle='#e8e8e8';for(let i=0;i<8;i++){g.fillRect(1560+i*13,1432,8,86);g.fillRect(1565,1540+i*0,0,0)}
  g.fillStyle='#4a4f58';g.fillRect(1580,1530,40,470);g.fillStyle='#b9b6ad';g.fillRect(1576,1530,4,470);g.fillRect(1620,1530,4,470);
  /* water */
  WATER.forEach(w=>{const sh=g.createRadialGradient(w.x,w.y,Math.min(w.rx,w.ry)*.2,w.x,w.y,Math.max(w.rx,w.ry));g.fillStyle='#d8c898';g.beginPath();g.ellipse(w.x,w.y,w.rx+16,w.ry+14,0,0,TAU);g.fill();
    const wg=g.createLinearGradient(w.x,w.y-w.ry,w.x,w.y+w.ry);wg.addColorStop(0,'#5fb8e8');wg.addColorStop(1,'#2a78b8');g.fillStyle=wg;g.beginPath();g.ellipse(w.x,w.y,w.rx,w.ry,0,0,TAU);g.fill();g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=3;g.beginPath();g.ellipse(w.x,w.y,w.rx-8,w.ry-6,0,0,TAU);g.stroke();
    for(let i=0;i<Math.max(2,w.rx/40);i++){const lx=w.x+(srnd()-.5)*w.rx*1.4,ly=w.y+(srnd()-.5)*w.ry*1.2;if(((lx-w.x)/w.rx)**2+((ly-w.y)/w.ry)**2<.7){g.fillStyle='#3d9a52';g.beginPath();g.ellipse(lx,ly,13,8,0,0,TAU);g.fill();g.fillStyle='#ff9ecb';g.beginPath();g.arc(lx+2,ly-2,3,0,TAU);g.fill()}}});
  g.fillStyle='#d8c898';g.beginPath();g.ellipse(ISLAND.x,ISLAND.y,ISLAND.rx+12,ISLAND.ry+10,0,0,TAU);g.fill();g.fillStyle='#5aa85a';g.beginPath();g.ellipse(ISLAND.x,ISLAND.y,ISLAND.rx,ISLAND.ry,0,0,TAU);g.fill();
  /* intact bridge on the creek */
  const plank=(x,y,w,h,v)=>{g.fillStyle='#8a5a30';g.fillRect(x,y,w,h);for(let i=0;i<(v?h/10:w/10);i++){g.fillStyle=i%2?'#a8743c':'#b9824a';if(v)g.fillRect(x+3,y+i*10,w-6,8);else g.fillRect(x+i*10,y+3,8,h-6)}g.fillStyle='#5a3a1c';if(v){g.fillRect(x-4,y,6,h);g.fillRect(x+w-2,y,6,h)}else{g.fillRect(x,y-4,w,6);g.fillRect(x,y+h-2,w,6)}};
  plank(1555,858,110,84,true);
  /* home yard & fence */
  g.fillStyle='rgba(170,235,120,.45)';g.beginPath();g.ellipse(S.home.x,S.home.y-30,300,150,0,0,TAU);g.fill();
  /* tribe land tint + border */
  TRIBES.forEach(t=>{const gr=g.createRadialGradient(t.x,t.y,t.r*.3,t.x,t.y,t.r);gr.addColorStop(0,t.c+'33');gr.addColorStop(1,t.c+'14');g.fillStyle=gr;g.beginPath();g.ellipse(t.x,t.y+10,t.r,t.r*.72,0,0,TAU);g.fill();g.strokeStyle=t.c+(t.mine?'ee':'aa');g.lineWidth=t.mine?5:3;g.setLineDash(t.mine?[]:[14,10]);g.beginPath();g.ellipse(t.x,t.y+10,t.r,t.r*.72,0,0,TAU);g.stroke();g.setLineDash([])});
  for(let i=0;i<3600;i++){const x=srnd()*WW,y=srnd()*WH;g.strokeStyle=`rgba(${60+srnd()*40|0},${130+srnd()*60|0},${60+srnd()*30|0},.55)`;g.lineWidth=1.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+srnd()*4-2,y-5-srnd()*5);g.stroke()}
  return c}
