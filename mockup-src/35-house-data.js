/* ================= HOUSE rendering: ground, furniture, decor (local coords inside a 360x340 room) ================= */
let HGROUND=null,HGV=-1;
function floorPat(g,p,c){g.fillStyle=c;g.fillRect(0,0,CW,CH);
 if(p==='wood'){for(let y=0;y<CH;y+=28){g.fillStyle=y%56?'rgba(255,255,255,.05)':'rgba(0,0,0,.05)';g.fillRect(0,y,CW,28);g.fillStyle='rgba(0,0,0,.16)';g.fillRect(0,y,CW,1.5);for(let x=(y%56?40:0);x<CW;x+=130)g.fillRect(x,y,1.5,28)}}
 else if(p==='tile'){for(let y=0;y<CH;y+=44)for(let x=0;x<CW;x+=44){g.fillStyle=((x+y)/44)%2?'rgba(255,255,255,.14)':'rgba(0,0,0,.05)';g.fillRect(x,y,44,44)}}
 else if(p==='check'){for(let y=0;y<CH;y+=48)for(let x=0;x<CW;x+=48){g.fillStyle=((x+y)/48)%2?'#c4d4de':'#f0ebdc';g.fillRect(x,y,48,48)}}
 else if(p==='stone'){g.fillStyle='rgba(0,0,0,.14)';for(let y=0;y<CH;y+=36){g.fillRect(0,y,CW,1.5);for(let x=(y/36)%2?30:0;x<CW;x+=60)g.fillRect(x,y,1.5,36)}}
 else{g.fillStyle='rgba(255,255,255,.12)';g.fillRect(8,90,CW-16,CH-98);g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=3;g.strokeRect(8,90,CW-16,CH-98)}}
function houseGround(){const c=document.createElement('canvas');c.width=HW;c.height=HH;const g=c.getContext('2d');_s=5;
 g.fillStyle='#2f6b43';g.fillRect(0,0,HW,HH);for(let i=0;i<300;i++){g.fillStyle='rgba(150,210,110,.16)';g.beginPath();g.ellipse(srnd()*HW,srnd()*HH,10+srnd()*30,6+srnd()*14,0,0,TAU);g.fill()}
 S.house.cells.forEach((cl,i)=>{const o=cellXY(i);g.save();g.translate(o.x,o.y);g.beginPath();g.rect(0,0,CW,CH);g.clip();
  if(cl.type==='EMPTY'){g.fillStyle='rgba(130,200,110,.5)';g.fillRect(0,0,CW,CH);g.fillStyle='rgba(255,255,255,.4)';for(let k=0;k<14;k++){g.beginPath();g.arc(20+srnd()*320,100+srnd()*220,3,0,TAU);g.fill()}g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=3;g.setLineDash([12,10]);g.strokeRect(8,8,CW-16,CH-16);g.setLineDash([])}
  else{const f=FLOORS[cl.floor];floorPat(g,f.p,f.c);const w=WALLS[cl.wall],wg=g.createLinearGradient(0,0,0,82);wg.addColorStop(0,shade(w.c,16));wg.addColorStop(1,shade(w.c,-18));g.fillStyle=wg;g.fillRect(0,0,CW,82);
   g.fillStyle='rgba(255,255,255,.07)';for(let x=0;x<CW;x+=34)g.fillRect(x,0,16,82);g.fillStyle='#fff6e8';g.fillRect(0,74,CW,8);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(0,82,CW,6);
   if(i<HCOLS){[70,250].forEach(x=>{g.fillStyle='#fff6e8';g.fillRect(x-30,12,60,48);g.fillStyle='#9ad4f0';g.fillRect(x-26,16,52,40);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(x-26,16,18,40);g.fillStyle='#fff6e8';g.fillRect(x-1,16,3,40)})}}
  g.restore();if(cl.type!=='EMPTY'){g.strokeStyle='#5a4030';g.lineWidth=10;g.strokeRect(o.x,o.y,CW,CH)}});
 S.house.cells.forEach((cl,i)=>{if(!walkable(i))return;const o=cellXY(i);g.fillStyle='#d4aa78';
  if(i%HCOLS<HCOLS-1&&walkable(i+1))g.fillRect(o.x+CW-8,o.y+262,16,72);if(i+HCOLS<HCOLS*HROWS&&walkable(i+HCOLS))g.fillRect(o.x+CW/2-45,o.y+CH-8,90,16)});
 return c}
function potPlant(g,x,y,s=1){g.save();g.translate(x,y);g.scale(s,s);shadow(g,0,0,18,5);g.fillStyle='#b8693a';g.beginPath();g.moveTo(-14,-24);g.lineTo(14,-24);g.lineTo(10,0);g.lineTo(-10,0);g.closePath();g.fill();for(let i=0;i<7;i++){g.save();g.rotate(-1.2+i*.4);g.fillStyle=i%2?'#3a9a4a':'#52b85e';g.beginPath();g.ellipse(0,-50,8,28,0,0,TAU);g.fill();g.restore()}g.restore()}
const BOWL_L=[[110,290],[180,290],[250,290]];
const COL=['#f3b6c8','#f6d28a','#a8d8b8','#a8c8f0','#cdb6f0'];
function condoDraw(g,t,ci,slot){const idx=condos().findIndex(c=>c.cell===ci&&c.slot===slot),I=INC[S.inc],lock=idx>=I.nests,n=S.nests[idx];
 const x=slot<3?22+slot*112:78+(slot-3)*112,y=slot<3?96:200,col=COL[(Math.floor(idx/3))%5];
 box3d(g,x,y+12,100,80,10,lock?'#8a8f99':col);const cx=x+50,cy=y+52;ell(g,cx,cy,26,24,lock?'#4a4e58':'#3a2a2a');ell(g,cx,cy+2,20,18,lock?'#2e3038':'#241818');
 if(lock){g.fillStyle='#d8dce6';rrect(g,cx-8,cy-4,16,13,3);g.fill();g.strokeStyle='#d8dce6';g.lineWidth=3;g.beginPath();g.arc(cx,cy-5,6,Math.PI,0);g.stroke()}
 else if(n){const A=K(n.A),B=K(n.B);if(A)drawCat(g,A,cx-11,cy+16,32);if(B)drawCat(g,B,cx+11,cy+16,32,{face:-1});g.fillStyle='#ff6fa8';g.font='15px sans-serif';g.textAlign='center';g.fillText('♥',cx,cy-12+Math.sin(t*3+idx)*2);pill(g,mmss(n.left),cx,y+86,{fs:9,bg:'rgba(20,12,40,.85)',fg:'#ffc857'})}
 else{g.fillStyle='rgba(255,255,255,.55)';g.font='900 20px sans-serif';g.textAlign='center';g.fillText('+',cx,cy+7)}
 const gg=!lock&&S.cg[idx]&&grpOf(S.cg[idx]);if(gg)pill(g,gg.n,cx,y+24,{fs:8,bg:gg.c,fg:'#1a1030'})}
function basketDraw(g,t,ci,slot,bx,by){const idx=baskets().findIndex(b=>b.cell===ci&&b.slot===slot),e=idx>=0?S.eggs[idx]:null;
 ell(g,bx,by+10,52,16,'rgba(0,0,0,.28)');g.fillStyle='#c89a62';g.beginPath();g.ellipse(bx,by,50,22,0,0,TAU);g.fill();g.strokeStyle='#8a6038';g.lineWidth=2;for(let k=-3;k<=3;k++){g.beginPath();g.moveTo(bx+k*13,by-20);g.lineTo(bx+k*13,by+20);g.stroke()}ell(g,bx,by-4,42,15,'#f0d8e4');
 if(e){const ready=e.left<=0,br=Math.sin(t*2+slot)*2;g.fillStyle=e.src==='rescue'?'#9a7ad0':'#e87aa8';g.beginPath();g.ellipse(bx,by-14+br*.3,34,18+br,0,Math.PI,0);g.fill();g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.ellipse(bx-10,by-22,10,5,0,0,TAU);g.fill();
  [[-14,-4],[6,-6],[18,-2]].forEach((p,j)=>{ell(g,bx+p[0],by+p[1]-12+Math.sin(t*3+j+slot)*1.5,6,4,'rgba(0,0,0,.18)')});
  g.font='900 18px sans-serif';g.textAlign='center';g.fillStyle='#fff';g.fillText('?',bx,by-8-(ready?Math.abs(Math.sin(t*5))*8:0));if(!ready){g.font='13px sans-serif';g.fillText('💤',bx+34,by-30+Math.sin(t*2)*3)}else{g.font='14px sans-serif';g.fillText('✨',bx-30,by-34+Math.sin(t*4)*3)}
  pill(g,ready?'Eyes open! Tap':'Eyes closed '+mmss(e.left),bx,by+34,{fs:9,fg:ready?'#7ee0c3':'#ffc857'})}
 else pill(g,'empty basket',bx,by+34,{fs:9,fg:'#9aa6cf'})}
const FURN={
 LIV:[{y:80,f:(g,t)=>{box3d(g,50,60,150,20,10,'#3a3448');g.fillStyle='#111';rrect(g,60,6,130,60,6);g.fill();const sc=g.createLinearGradient(0,10,0,62);sc.addColorStop(0,'#2a6a9a');sc.addColorStop(1,'#154a6a');g.fillStyle=sc;g.fillRect(66,12,118,48);for(let i=0;i<3;i++){const x=76+((i*44+t*14)%90);ell(g,x,26+i*12,8,4.5,'#ff9a4a')}}},
  {y:262,f:g=>{box3d(g,150,196,170,48,18,'#b84a6e');box3d(g,138,214,26,48,10,'#a03a5c');box3d(g,306,214,26,48,10,'#a03a5c');box3d(g,160,226,150,30,22,'#d4668c');g.fillStyle='#ffd166';rrect(g,168,206,34,26,8);g.fill();g.fillStyle='#7ad0c0';rrect(g,270,206,34,26,8);g.fill()}}],
 KIT:[{y:84,f:g=>{box3d(g,16,40,250,44,14,'#c9a46a');g.fillStyle='#e8e8ee';rrect(g,60,38,70,14,4);g.fill();g.fillStyle='#8a9aa8';g.fillRect(92,22,5,18);g.fillStyle='#fff';g.fillRect(150,42,100,5);for(let i=0;i<4;i++){g.fillStyle='#8a6038';g.fillRect(24+i*60,56,50,26)}}},
  {y:104,f:g=>{box3d(g,282,6,66,98,10,'#cfe0ea');g.fillStyle='#9ab0be';g.fillRect(282,52,66,3);g.fillStyle='#6a7a88';g.fillRect(338,22,5,18);g.fillRect(338,62,5,26);g.fillStyle='#fff';g.font='900 9px sans-serif';g.textAlign='center';g.fillText('ICEBOX',315,16)}},
  {y:226,f:g=>{box3d(g,90,170,170,14,20,'#b0773c');g.fillStyle='#7a4e22';g.fillRect(98,184,10,40);g.fillRect(242,184,10,40);ell(g,175,166,20,6,'#fff');ell(g,175,164,12,3.5,'#e86a6a')}},
  {y:300,f:g=>{BOWL_L.forEach((b,i)=>{ell(g,b[0],b[1]+6,26,10,'rgba(0,0,0,.25)');ell(g,b[0],b[1],24,10,['#e86a6a','#6ab0e8','#e8c86a'][i]);ell(g,b[0],b[1]-1,19,7,'#f4f0e8');if(S.tuna>0){ell(g,b[0],b[1]-2,15,5,'#e08050');ell(g,b[0]-4,b[1]-4,6,2.4,'#ffb070')}})}}],
 NUR:[{y:70,f:(g,t)=>{g.strokeStyle='#e8d6b0';g.lineWidth=2;g.beginPath();g.moveTo(180,0);g.lineTo(180,24);g.stroke();for(let i=0;i<3;i++){const x=180+(i-1)*34+Math.sin(t*1.6+i)*5;g.beginPath();g.moveTo(180,24);g.lineTo(x,50+i%2*6);g.stroke();g.font='15px sans-serif';g.textAlign='center';g.fillText(['⭐','🌙','🐟'][i],x,64+i%2*6)}}},
  {y:260,f:(g,t,i)=>basketDraw(g,t,i,0,100,230)},{y:262,f:(g,t,i)=>basketDraw(g,t,i,1,260,230)}],
 TREE:[{y:330,f:(g,t,i)=>{box3d(g,0,306,CW,22,16,'#7a5b3f');[0,CW-18].forEach(x=>{g.fillStyle='#d8c08a';g.fillRect(x+2,80,16,230);g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=1.4;for(let y=84;y<306;y+=8){g.beginPath();g.moveTo(x+2,y);g.lineTo(x+18,y+4);g.stroke()}});box3d(g,0,68,CW,16,12,'#8b6b4a');for(let s=0;s<5;s++)condoDraw(g,t,i,s)}}],
 BED:[{y:200,f:g=>{[[30,110],[196,110]].forEach(b=>{box3d(g,b[0],b[1],134,40,16,'#e8eef2');box3d(g,b[0]+6,b[1]-14,36,18,8,'#fff');g.fillStyle='#6ac0a8';g.fillRect(b[0]+50,b[1]+2,76,34)})}}],
 VET:[{y:110,f:g=>{box3d(g,20,26,110,76,12,'#e8f0f2');g.fillStyle='#e04a5a';g.fillRect(66,40,16,48);g.fillRect(50,56,48,16)}},{y:230,f:g=>{[[30,150],[220,150]].forEach(b=>{box3d(g,b[0],b[1],110,40,14,'#dfe8ec');g.fillStyle='#e04a5a';g.fillRect(b[0]+8,b[1]-10,22,10);g.fillStyle='#6ac0a8';g.fillRect(b[0]+40,b[1]+2,64,34)})}}],
 PLAY:[{y:250,f:(g,t)=>{g.save();g.translate(250,190);shadow(g,0,50,50,9);g.strokeStyle='#8a8a98';g.lineWidth=7;g.beginPath();g.arc(0,0,46,0,TAU);g.stroke();g.strokeStyle='#c0c0cc';g.lineWidth=3;for(let k=0;k<8;k++){const a=t/1.5+k*TAU/8;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*44,Math.sin(a)*44);g.stroke()}g.restore()}},{y:260,f:g=>{box3d(g,56,250,56,12,10,'#8a6a4a');g.fillStyle='#d8c08a';g.fillRect(76,160,16,92);box3d(g,60,150,48,10,8,'#8a6a4a')}}],
 WARD:[{y:290,f:g=>{box3d(g,30,92,300,200,16,'#8a5a3a');g.fillStyle='rgba(0,0,0,.25)';g.fillRect(178,92,3,200);g.fillStyle='#bfe3f5';rrect(g,44,108,120,160,6);g.fill();g.fillStyle='rgba(255,255,255,.5)';g.fillRect(52,114,22,150);g.fillStyle='#ffd166';g.fillRect(164,184,6,22);g.fillRect(190,184,6,22);for(let i=0;i<5;i++){g.fillStyle=['#e85a7a','#5ab0e8','#e8c85a','#7ac07a','#b07ad0'][i];g.fillRect(200+i*22,112,14,60)}g.fillStyle='#fff';g.font='900 11px sans-serif';g.textAlign='center';g.fillText('WARDROBE',255,210)}}],
 FACT:[{y:90,f:(g,t)=>{box3d(g,286,6,36,70,0,'#6a6a78');for(let i=0;i<3;i++){const p=(t*.5+i*.33)%1;g.fillStyle=`rgba(200,200,210,${.5*(1-p)})`;g.beginPath();g.arc(304+p*18,2-p*40,8+p*10,0,TAU);g.fill()}}},
  {y:260,f:(g,t)=>{box3d(g,20,200,320,30,16,'#555a66');g.fillStyle='#2a2e38';for(let x=-20+(t*30%30);x<330;x+=30)g.fillRect(24+x,206,12,3);box3d(g,40,110,120,60,12,'#8a7058');g.save();g.translate(250,140);g.rotate(t);g.strokeStyle='#b0b6c4';g.lineWidth=6;for(let k=0;k<6;k++){g.rotate(TAU/6);g.beginPath();g.moveTo(0,0);g.lineTo(0,-26);g.stroke()}g.restore();ell(g,250,140,8,8,'#6a6e7a');
   if(S.fact.q.length)pill(g,'Crafting '+S.fact.q.length,100,98,{fs:9,fg:'#ffc857'})}}],
 STORE:[{y:300,f:g=>{for(let r=0;r<3;r++){box3d(g,20,100+r*70,320,10,8,'#8a6a4a');for(let i=0;i<5;i++)box3d(g,30+i*60+(r%2)*10,66+r*70,46,34,8,['#c89a62','#b88a52','#d8aa72'][(i+r)%3])}box3d(g,130,250,100,50,14,'#7a5232');g.fillStyle='#ffd166';g.fillRect(172,258,16,10)}}],
 HALL:[{y:90,f:g=>{g.fillStyle='#7a4a2a';rrect(g,130,10,100,76,6);g.fill();g.fillStyle='#5a3418';g.fillRect(138,18,38,30);g.fillRect(184,18,38,30);g.fillStyle='#ffd166';g.beginPath();g.arc(214,56,4,0,TAU);g.fill();g.fillStyle='#fff';g.font='900 10px sans-serif';g.textAlign='center';g.fillText('FRONT DOOR → WORLD',180,100)}},
  {y:250,f:(g,t)=>{box3d(g,260,150,86,110,0,'#3a8f98');box3d(g,260,150,86,16,14,'#5ab0b8');g.fillStyle='#0c2a30';rrect(g,270,172,62,42,6);g.fill();g.fillStyle='#58d6a8';g.font='900 9px monospace';g.textAlign='left';g.fillText('INCUBATOR',274,186);g.fillText('Lv '+(S.inc+1),274,202);ell(g,330,226,6,6,'#ffd166')}},
  {y:300,f:g=>{ell(g,150,290,70,16,'#c85a4a');ell(g,150,290,56,11,'#e07a6a')}}]};
const TAPZ={KIT:[[270,0,90,110,'roster'],[80,250,190,70,'bowls']],VET:[[0,0,CW,CH,'hospital']],WARD:[[0,0,CW,CH,'wardrobe']],FACT:[[0,0,CW,CH,'factory']],STORE:[[0,0,CW,CH,'inventory']],HALL:[[110,0,140,100,'world'],[250,140,110,130,'incubator']],PLAY:[[190,120,130,140,'wheel']],LIV:[[40,0,170,80,'tv']]};
const DECORF={
 rug:(g,x,y)=>{ell(g,x,y,70,24,'#8a4a6a');ell(g,x,y,58,18,'#c46a98');ell(g,x,y,38,10,'#8a4a6a')},plant:(g,x,y)=>potPlant(g,x,y,1),
 lamp:(g,x,y)=>{shadow(g,x,y,12,4);g.fillStyle='#34384a';g.fillRect(x-2,y-70,4,70);g.fillStyle='#ffe9a8';g.beginPath();g.moveTo(x-14,y-70);g.lineTo(x+14,y-70);g.lineTo(x+9,y-92);g.lineTo(x-9,y-92);g.closePath();g.fill()},
 paint:(g,x,y)=>{g.fillStyle='#6a4a2a';g.fillRect(x-24,22,48,38);g.fillStyle='#8fcff0';g.fillRect(x-20,26,40,30);g.fillStyle='#4a9a5a';g.beginPath();g.moveTo(x-20,56);g.lineTo(x-4,38);g.lineTo(x+20,56);g.fill()},
 cbed:(g,x,y)=>{ell(g,x,y+4,34,12,'rgba(0,0,0,.25)');ell(g,x,y,32,13,'#d86a9a');ell(g,x,y-1,22,8,'#f6a8c8')},
 post:(g,x,y)=>{box3d(g,x-20,y-10,40,10,8,'#8a6a4a');g.fillStyle='#d8c08a';g.fillRect(x-7,y-70,14,62);box3d(g,x-18,y-80,36,10,8,'#8a6a4a')},
 tank:(g,x,y)=>{box3d(g,x-34,y-48,68,48,8,'#2a6a9a');ell(g,x-8,y-26,9,5,'#ff9a4a');ell(g,x+14,y-32,7,4,'#ffd166')},
 shelf:(g,x,y)=>{box3d(g,x-30,y-80,60,80,8,'#8a5a3a');for(let r=0;r<3;r++)for(let i=0;i<4;i++){g.fillStyle=['#e05a5a','#5a9ae0','#e0c05a','#6ac07a'][(i+r)%4];g.fillRect(x-26+i*13,y-74+r*26,9,20)}}};
