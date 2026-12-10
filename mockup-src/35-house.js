/* ================= HOUSE scene (the Nest) ================= */
const HW=1500,HH=1560;
const ROOMS={LIV:{x:40,y:40,w:660,h:440,n:'Living room',f:'#b88a58',wl:'#7a5a8a'},KIT:{x:700,y:40,w:760,h:440,n:'Kitchen & dining',f:'#e6e0d2',wl:'#e0b858'},HAT:{x:40,y:480,w:380,h:380,n:'Hatchery',f:'#bcd8e8',wl:'#6a9ac0'},
  TREE:{x:420,y:480,w:640,h:760,n:'Cat tree',f:'#5a8f94',wl:'#4a7a80'},BED:{x:40,y:860,w:380,h:380,n:'Bedroom & wardrobe',f:'#c98aa8',wl:'#b86a90'},VET:{x:1060,y:480,w:400,h:380,n:'Vet corner',f:'#e4eef0',wl:'#8ab8a0'},
  BATH:{x:1060,y:860,w:400,h:380,n:'Bath & play',f:'#9ac4d8',wl:'#5a9ac0'},HALL:{x:40,y:1240,w:1420,h:280,n:'Front hall',f:'#a8794a',wl:'#8a6a4a'}};
const DOORS=[['LIV','KIT',700,380],['LIV','HAT',230,480],['LIV','TREE',560,480],['KIT','TREE',900,480],['KIT','VET',1260,480],['HAT','BED',230,860],['HAT','TREE',420,700],['BED','TREE',420,1000],['VET','TREE',1060,700],['BATH','TREE',1060,1000],['VET','BATH',1260,860],['BED','HALL',230,1240],['TREE','HALL',740,1240],['BATH','HALL',1260,1240]];
const WALK={LIV:[80,140,670,460],KIT:[740,150,1430,460],HAT:[70,570,400,840],TREE:[460,1150,1020,1225],BED:[70,1020,400,1230],VET:[1090,650,1430,840],BATH:[1090,1020,1430,1230],HALL:[70,1290,1430,1500]};
const BOWLS=[[790,420],[880,420],[970,420]];
const CONDO={x0:520,y0:548,cw:110,ch:112,cols:4,rows:5};
const BASKETS=[[110,640],[230,640],[350,640],[230,770]];
const BEDS=[[1150,690],[1330,690],[1150,810],[1330,810]];
function roomRoute(a,b){if(a===b)return[];const prev={[a]:null},q=[a];while(q.length){const r=q.shift();if(r===b)break;DOORS.forEach(d=>{const o=d[0]===r?d[1]:d[1]===r?d[0]:null;if(o&&!(o in prev)){prev[o]={from:r,d};q.push(o)}})}
  const pts=[];let c=b;while(prev[c]){pts.unshift({x:prev[c].d[2],y:prev[c].d[3]});c=prev[c].from}return pts}
function houseGround(){const c=document.createElement('canvas');c.width=HW;c.height=HH;const g=c.getContext('2d');
  g.fillStyle='#2f6b43';g.fillRect(0,0,HW,HH);for(let i=0;i<500;i++){g.fillStyle=`rgba(${rnd([90,120,150])},${rnd([170,190,210])},${rnd([90,110])},.18)`;g.beginPath();g.ellipse(rf(0,HW),rf(0,HH),rf(10,40),rf(6,20),0,0,TAU);g.fill()}
  g.fillStyle='rgba(0,0,0,.35)';g.fillRect(26,34,HW-40,HH-34);
  for(const id in ROOMS){const r=ROOMS[id];g.save();g.beginPath();g.rect(r.x,r.y,r.w,r.h);g.clip();g.fillStyle=r.f;g.fillRect(r.x,r.y,r.w,r.h);
    if(id==='LIV'||id==='HALL'){for(let y=r.y;y<r.y+r.h;y+=28){g.fillStyle=y%56?'rgba(255,255,255,.05)':'rgba(0,0,0,.05)';g.fillRect(r.x,y,r.w,28);g.fillStyle='rgba(0,0,0,.16)';g.fillRect(r.x,y,r.w,1.5);for(let x=r.x+(y%56?40:0);x<r.x+r.w;x+=130){g.fillRect(x+rf(-8,8),y,1.5,28)}}}
    else if(id==='KIT'){for(let y=r.y;y<r.y+r.h;y+=48)for(let x=r.x;x<r.x+r.w;x+=48){g.fillStyle=((x-r.x)/48+(y-r.y)/48)%2?'#c4d4de':'#f0ebdc';g.fillRect(x,y,48,48)}}
    else if(id==='HAT'||id==='BATH'||id==='VET'){const s=id==='VET'?40:50;for(let y=r.y;y<r.y+r.h;y+=s)for(let x=r.x;x<r.x+r.w;x+=s){g.fillStyle=((x-r.x)/s+(y-r.y)/s)%2?'rgba(255,255,255,.14)':'rgba(0,0,0,.05)';g.fillRect(x,y,s,s)}}
    else{for(let y=r.y;y<r.y+r.h;y+=36)for(let x=r.x;x<r.x+r.w;x+=36){g.fillStyle=((x+y)/36)%2?'rgba(255,255,255,.06)':'rgba(0,0,0,.07)';g.fillRect(x,y,36,36)}}
    const wg=g.createLinearGradient(0,r.y,0,r.y+82);wg.addColorStop(0,shade(r.wl,16));wg.addColorStop(1,shade(r.wl,-18));g.fillStyle=wg;g.fillRect(r.x,r.y,r.w,82);
    g.fillStyle='rgba(255,255,255,.07)';for(let x=r.x;x<r.x+r.w;x+=34)g.fillRect(x,r.y,16,82);g.fillStyle='#fff6e8';g.fillRect(r.x,r.y+74,r.w,8);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(r.x,r.y+82,r.w,6);g.restore()}
  const rug=(x,y,rx,ry,c)=>{ell(g,x,y,rx,ry,c);ell(g,x,y,rx-14,ry-8,shade(c,18));ell(g,x,y,rx-30,ry-16,c)};rug(330,350,190,72,'#8a4a6a');rug(230,1070,120,52,'#e8a8c8');rug(740,1400,150,46,'#c85a4a');rug(1030,300,180,60,'#c8b88a');
  g.strokeStyle='#5a4030';g.lineWidth=14;g.lineJoin='round';for(const id in ROOMS){const r=ROOMS[id];g.strokeRect(r.x,r.y,r.w,r.h)}
  g.strokeStyle='#3d2a1e';g.lineWidth=20;g.strokeRect(40,40,1420,1480);
  DOORS.forEach(d=>{const horiz=['LIV-HAT','LIV-TREE','KIT-TREE','KIT-VET','HAT-BED','BED-HALL','TREE-HALL','BATH-HALL','VET-BATH'].includes(d[0]+'-'+d[1]);g.fillStyle='#d4aa78';if(horiz)g.fillRect(d[2]-46,d[3]-9,92,18);else g.fillRect(d[2]-9,d[3]-46,18,92)});
  g.fillStyle='#d4aa78';g.fillRect(684,1510,112,18);g.fillStyle='#6a4a2a';g.fillRect(690,1514,100,10);
  [[120,40],[300,40],[800,40],[1000,40],[1300,40],[520,1500]].forEach((p,i)=>{if(i<5){g.fillStyle='#fff6e8';g.fillRect(p[0]-34,p[1]+14,68,50);g.fillStyle='#9ad4f0';g.fillRect(p[0]-30,p[1]+18,60,42);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(p[0]-30,p[1]+18,22,42);g.fillStyle='#fff6e8';g.fillRect(p[0]-2,p[1]+18,3,42)}});
  g.fillStyle='rgba(255,255,255,.5)';g.font='bold 14px sans-serif';
  return c}
function potPlant(g,x,y,s=1){g.save();g.translate(x,y);g.scale(s,s);shadow(g,0,0,18,5);g.fillStyle='#b8693a';g.beginPath();g.moveTo(-14,-24);g.lineTo(14,-24);g.lineTo(10,0);g.lineTo(-10,0);g.closePath();g.fill();for(let i=0;i<7;i++){g.save();g.rotate(-1.2+i*.4);g.fillStyle=i%2?'#3a9a4a':'#52b85e';g.beginPath();g.ellipse(0,-50,8,28,0,0,TAU);g.fill();g.restore()}g.restore()}
const HO=[];const ho=(y,f)=>HO.push({y,f});
ho(160,g=>{box3d(g,62,72,112,92,12,'#7a5232');for(let r=0;r<3;r++){g.fillStyle='#3d2a1a';g.fillRect(68,82+r*28,100,4);for(let i=0;i<9;i++){g.fillStyle=['#e05a5a','#5a9ae0','#e0c05a','#6ac07a','#b07ad0'][(i+r)%5];g.fillRect(70+i*11,60+r*28+(i%3),8,22)}}});
ho(158,g=>{box3d(g,490,126,170,34,12,'#3a3448');g.fillStyle='#111';rrect(g,505,64,140,70,6);g.fill();const sc=g.createLinearGradient(0,70,0,128);sc.addColorStop(0,'#2a6a9a');sc.addColorStop(1,'#154a6a');g.fillStyle=sc;g.fillRect(512,70,126,56);const t=performance.now()/600;for(let i=0;i<3;i++){const x=530+((i*50+t*14)%90);ell(g,x,88+i*14,9,5,'#ff9a4a');g.fillStyle='#ff9a4a';g.beginPath();g.moveTo(x-8,88+i*14);g.lineTo(x-16,82+i*14);g.lineTo(x-16,94+i*14);g.closePath();g.fill()}});
ho(184,g=>{potPlant(g,70,186,1.2);potPlant(g,640,186,1)});
ho(360,g=>{box3d(g,192,282,270,52,18,'#b84a6e');box3d(g,176,308,26,56,10,'#a03a5c');box3d(g,452,308,26,56,10,'#a03a5c');box3d(g,202,330,250,34,22,'#d4668c');[[220,332],[300,332],[380,332]].forEach(c=>{g.fillStyle='rgba(255,255,255,.12)';rrect(g,c[0],c[1]-2,70,28,8);g.fill()});g.fillStyle='#ffd166';rrect(g,208,300,36,30,8);g.fill();g.fillStyle='#7ad0c0';rrect(g,410,300,36,30,8);g.fill()});
ho(430,g=>{box3d(g,560,395,90,34,10,'#7a5a8a');ell(g,605,380,38,12,'#e8cfa0')});
ho(176,g=>{box3d(g,744,100,330,60,16,'#c9a46a');g.fillStyle='#e8e8ee';rrect(g,790,98,70,16,4);g.fill();g.fillStyle='#8a9aa8';g.fillRect(822,80,5,20);g.fillStyle='#fff';g.fillRect(900,100,100,6);for(let i=0;i<4;i++){g.fillStyle='#8a6038';g.fillRect(758+i*80,118,60,38)}});
ho(166,g=>{box3d(g,1090,56,86,110,12,'#cfe0ea');g.fillStyle='#9ab0be';g.fillRect(1090,98,86,3);g.fillStyle='#6a7a88';g.fillRect(1160,70,5,22);g.fillRect(1160,110,5,30);g.fillStyle='#fff';g.font='900 10px sans-serif';g.textAlign='center';g.fillText('ICEBOX',1133,52)});
ho(350,g=>{box3d(g,1200,300,210,16,22,'#b0773c');g.fillStyle='#7a4e22';g.fillRect(1210,316,12,44);g.fillRect(1388,316,12,44);[[1180,376],[1380,376]].forEach(c=>box3d(g,c[0],c[1]-40,34,40,8,'#6a8aa8'));ell(g,1305,296,22,7,'#fff');ell(g,1305,294,14,4,'#e86a6a')});
ho(300,g=>{const t=performance.now()/1000;if(!S.ladyOn)return;put(g,ladySpr(),1020,300+Math.sin(t*2)*1.2);});
ho(430,g=>{BOWLS.forEach((b,i)=>{ell(g,b[0],b[1]+6,26,10,'rgba(0,0,0,.25)');ell(g,b[0],b[1],24,10,['#e86a6a','#6ab0e8','#e8c86a'][i]);ell(g,b[0],b[1]-1,19,7,'#f4f0e8');if(S.tuna>0){ell(g,b[0],b[1]-2,15,5,'#e08a50');ell(g,b[0]-4,b[1]-4,6,2.4,'#ffb070')}})});
ho(850,g=>{box3d(g,62,876,132,142,14,'#8a5a3a');g.fillStyle='rgba(0,0,0,.25)';g.fillRect(126,876,3,142);g.fillStyle='#bfe3f5';rrect(g,72,890,48,110,6);g.fill();g.fillStyle='rgba(255,255,255,.5)';g.fillRect(76,894,10,100);g.fillStyle='#ffd166';g.fillRect(118,950,5,16);g.fillRect(132,950,5,16);g.fillStyle='#fff';g.font='900 10px sans-serif';g.textAlign='center';g.fillText('WARDROBE',128,1032)});
ho(1180,g=>{box3d(g,240,1112,180,70,18,'#d86a9a');box3d(g,248,1096,62,26,12,'#fff');box3d(g,240,1150,180,34,12,'#f6a8c8')});
ho(620,g=>{box3d(g,1082,534,120,84,12,'#e8f0f2');g.fillStyle='#e04a5a';g.fillRect(1134,550,16,50);g.fillRect(1118,566,48,18);g.fillStyle='#fff';g.font='900 10px sans-serif';g.textAlign='center';g.fillText('VET',1142,632)});
BEDS.forEach(b=>ho(b[1]+34,g=>{box3d(g,b[0]-52,b[1],104,34,16,'#e8eef2');box3d(g,b[0]-48,b[1]-16,34,18,8,'#fff');g.fillStyle='#6ac0a8';g.fillRect(b[0]-12,b[1]+2,60,30)}));
ho(1010,g=>{box3d(g,1200,940,190,70,20,'#e6f0f4');ell(g,1295,950,80,18,'#7ac0e0');ell(g,1295,948,70,13,'#a8dcf2');ell(g,1250,945,12,5,'#fff');ell(g,1330,952,10,4,'#fff')});
ho(1160,g=>{const t=performance.now()/1500;g.save();g.translate(1280,1110);shadow(g,0,52,50,9);g.strokeStyle='#8a8a98';g.lineWidth=7;g.beginPath();g.arc(0,0,48,0,TAU);g.stroke();g.strokeStyle='#c0c0cc';g.lineWidth=3;for(let i=0;i<8;i++){const a=t+i*TAU/8;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*46,Math.sin(a)*46);g.stroke()}g.restore()});
ho(1450,g=>{box3d(g,276,1436,64,14,10,'#8a6a4a');g.fillStyle='#d8c08a';g.fillRect(300,1346,16,92);g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1.4;for(let y=1350;y<1436;y+=7){g.beginPath();g.moveTo(300,y);g.lineTo(316,y+4);g.stroke()}box3d(g,284,1336,48,10,8,'#8a6a4a')});
ho(1420,g=>{box3d(g,1120,1318,160,110,0,'#3a8f98');box3d(g,1120,1318,160,20,16,'#5ab0b8');g.fillStyle='#0c2a30';rrect(g,1136,1346,70,46,6);g.fill();g.fillStyle='#58d6a8';g.font='900 10px monospace';g.textAlign='left';g.fillText('INCUBATOR',1142,1362);g.fillText('Lv '+(S.inc+1),1142,1380);g.fillStyle='#ffd166';[[1230,1356],[1250,1356],[1230,1376],[1250,1376]].forEach(p=>ell(g,p[0],p[1],6,6,'#ffd166'))});
ho(1350,g=>{box3d(g,500,1300,100,50,8,'#7a5a3a');[[520],[550],[580]].forEach(s=>{g.fillStyle='#b84a4a';g.fillRect(s[0]-6,1286,12,14)})});
ho(1500,g=>{potPlant(g,90,1500,1.3);potPlant(g,1410,1500,1.3)});
/* the cat tree: ~20 breeding condo rooms */
function condoXY(i){const r=Math.floor(i/CONDO.cols),c=i%CONDO.cols;return{x:CONDO.x0+c*CONDO.cw,y:CONDO.y0+(CONDO.rows-1-r)*CONDO.ch}}
HO.push({y:1190,f:(g,t)=>{const{x0,y0,cw,ch,cols,rows}=CONDO,I=INC[S.inc];
  box3d(g,x0-50,y0+rows*ch,cols*cw+100,26,22,'#7a5b3f');box3d(g,x0-40,y0-30,cols*cw+80,22,18,'#8b6b4a');
  [x0-30,x0+cols*cw+14].forEach(x=>{g.fillStyle='#d8c08a';g.fillRect(x,y0-10,16,rows*ch+10);g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=1.4;for(let y=y0;y<y0+rows*ch;y+=8){g.beginPath();g.moveTo(x,y);g.lineTo(x+16,y+4);g.stroke()}});
  for(let i=0;i<cols*rows;i++){const p=condoXY(i),n=S.nests[i],lock=i>=I.nests,row=Math.floor(i/cols);const col=['#f3b6c8','#f6d28a','#a8d8b8','#a8c8f0','#cdb6f0'][row%5];
    box3d(g,p.x+6,p.y+14,cw-12,ch-20,12,lock?'#8a8f99':col);const cx=p.x+cw/2,cy=p.y+ch/2+8;ell(g,cx,cy,28,26,lock?'#4a4e58':'#3a2a2a');ell(g,cx,cy+2,22,20,lock?'#2e3038':'#241818');
    if(lock){g.fillStyle='#d8dce6';rrect(g,cx-8,cy-4,16,13,3);g.fill();g.strokeStyle='#d8dce6';g.lineWidth=3;g.beginPath();g.arc(cx,cy-5,6,Math.PI,0);g.stroke()}
    else if(n){const A=K(n.A),B=K(n.B);if(A)drawCat(g,A,cx-12,cy+18,34);if(B)drawCat(g,B,cx+12,cy+18,34,{face:-1});g.fillStyle='#ff6fa8';g.font='16px sans-serif';g.textAlign='center';g.fillText('♥',cx,cy-14+Math.sin(t*3+i)*2);pill(g,mmss(n.left),cx,p.y+ch-8,{fs:10,bg:'rgba(20,12,40,.85)',fg:'#ffc857'})}
    else{g.fillStyle='rgba(255,255,255,.55)';g.font='900 22px sans-serif';g.textAlign='center';g.fillText('+',cx,cy+8)}}}});
HO.sort((a,b)=>a.y-b.y);
/* cats living in the house */
function pickRoomPt(room){const r=WALK[room];return{x:rf(r[0],r[2]),y:rf(r[1],r[3])}}
function placeCat(k,room){k.room=room||k.room;const p=pickRoomPt(k.room);k.x=p.x;k.y=p.y;k.path=null;k.wait=rf(0,4)}
function visibleCats(){return S._vis||[]}
function calcVis(){S._vis=S.kittens.filter(k=>!k.job&&!k.fainted).slice(0,60);S._faint=S.kittens.filter(k=>k.fainted&&!k.job).slice(0,4)}
function houseAgent(k,dt){
  if(k.wait>0){k.wait-=dt;return}
  if(k.path&&k.pi<k.path.length){const p=k.path[k.pi],dx=p.x-k.x,dy=p.y-k.y,d=hyp(dx,dy),st=(k.stage==='baby'?52:40)*dt;k.face=dx>=0?1:-1;k.bob=(k.bob||0)+dt*10;if(d<=st){k.x=p.x;k.y=p.y;k.pi++}else{k.x+=dx/d*st;k.y+=dy/d*st}if(k.pi>=k.path.length){k.path=null;k.wait=rf(3,9);k.bob=0;if(k.goal)k.room=k.goal}return}
  let room;if(k.stage==='baby'&&Math.random()<.6){room='KIT'}else room=rnd(['LIV','LIV','LIV','KIT','HALL','HALL','BED','BATH','VET','HAT']);
  const tgt=room==='KIT'&&k.stage==='baby'?{x:rnd(BOWLS)[0]+rf(-14,14),y:BOWLS[0][1]+rf(26,36)}:pickRoomPt(room);
  k.goal=room;k.path=[...roomRoute(k.room,room),tgt];k.pi=0}
SC.house={W:HW,H:HH,ground:null,
  update(dt){S._vis&&S._vis.forEach(k=>houseAgent(k,dt))},
  draw(t,dt){if(!this.ground)this.ground=houseGround();frameBegin();ctx.drawImage(this.ground,0,0);
    for(const id in ROOMS){const r=ROOMS[id];pill(ctx,id==='TREE'?`${r.n} · ${S.nests.filter(Boolean).length}/${INC[S.inc].nests} condos busy`:r.n,r.x+r.w/2,r.y+98,{fs:10,bg:'rgba(0,0,0,.45)'})}
    const items=HO.map(o=>({y:o.y,f:()=>o.f(ctx,t)}));
    (S._vis||[]).forEach(k=>items.push({y:k.y,f:()=>drawCat(ctx,k,k.x,k.y,catSize(k),{face:k.face,bob:k.path?k.bob:0})}));
    (S._faint||[]).forEach((k,i)=>{const b=BEDS[i];items.push({y:b[1]+40,f:()=>{drawCat(ctx,k,b[0]-10,b[1]+16,44,{rot:-1.3});ctx.font='16px sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText('💤',b[0]+20,b[1]-24+Math.sin(t*2+i)*3)}})});
    items.sort((a,b)=>a.y-b.y).forEach(i=>i.f());
    BASKETS.forEach((b,i)=>{});
    vignette()},
  tap(x,y){
    const cats=(S._vis||[]).concat(S._faint||[]);for(let i=cats.length-1;i>=0;i--){const k=cats[i];const fx=S._faint&&S._faint.includes(k)?BEDS[S._faint.indexOf(k)]:null;const kx=fx?fx[0]-10:k.x,ky=fx?fx[1]+16:k.y;if(Math.abs(x-kx)<26&&y>ky-50&&y<ky+8)return openSheet('kitten',{id:k.id})}
    for(let i=0;i<20;i++){const p=condoXY(i);if(x>p.x&&x<p.x+CONDO.cw&&y>p.y&&y<p.y+CONDO.ch)return ACT.nestTap({i})}
    for(let i=0;i<4;i++){const b=BASKETS[i];if(Math.abs(x-b[0])<50&&y>b[1]-60&&y<b[1]+30)return ACT.ped({i})}
    const R=(a,b,c,d)=>x>a&&x<a+c&&y>b&&y<b+d;
    if(R(1090,40,90,130))return openSheet('roster');
    if(R(62,860,132,170))return openSheet('wardrobe');
    if(R(1082,520,120,110))return openSheet('hospital');
    if(R(660,1440,160,90))return ACT.nav({t:'world'});
    if(R(1120,1300,170,130))return openSheet('incubator');
    if(R(980,200,80,110))return openSheet('lady');
    if(R(760,380,230,70))return toast(`Bowls are auto-filled from your stock (${Math.floor(S.tuna)} tuna). Babies eat here and grow.`);
    if(R(1200,1060,170,120))return toast('Cat wheel: training grounds (coming in a later mockup)');
    if(R(460,1100,560,60))return openSheet('incubator')}};
/* house placeholders: baskets + eggs drawn on top of ground (dynamic) */
HO.push({y:700,f:(g,t)=>{BASKETS.forEach((b,i)=>{const e=S.eggs[i];ell(g,b[0],b[1]+8,48,16,'rgba(0,0,0,.28)');g.fillStyle='#c89a62';g.beginPath();g.ellipse(b[0],b[1],46,20,0,0,TAU);g.fill();g.strokeStyle='#8a6038';g.lineWidth=2;for(let k=-3;k<=3;k++){g.beginPath();g.moveTo(b[0]+k*12,b[1]-18);g.lineTo(b[0]+k*12,b[1]+18);g.stroke()}ell(g,b[0],b[1]-4,38,13,'#e8a8c8');
    if(e){const ready=e.left<=0;put(g,eggSpr(e.src==='plunder'),b[0],b[1]+6-(ready?Math.abs(Math.sin(t*4))*6:0),1.25);pill(g,ready?'Tap to hatch!':mmss(e.left),b[0],b[1]+34,{fs:10,fg:ready?'#7ee0c3':'#ffc857'})}else pill(g,'empty',b[0],b[1]+34,{fs:9,fg:'#9aa6cf'})})}});
HO.sort((a,b)=>a.y-b.y);
