/* ================= WORLD: A* pathfinding, ground painting, territory layer ================= */
const walk=(c,ign)=>(!gS[c]||(ign&&gBr[c]))&&(ign||!gB[c]);
function nearestFree(c,ign){if(walk(c,ign))return c;const cx=c%GW,cy=Math.floor(c/GW);for(let r=1;r<=8;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=cx+dx,y=cy+dy;if(x<0||y<0||x>=GW||y>=GH)continue;if(walk(x+y*GW,ign))return x+y*GW}return -1}
function los(x1,y1,x2,y2,ign){const d=hyp(x2-x1,y2-y1),n=Math.ceil(d/14);for(let i=0;i<=n;i++){const t=n?i/n:0;if(!walk(cellIdx(x1+(x2-x1)*t,y1+(y2-y1)*t),ign))return false}return true}
function findPath(sx,sy,tx,ty,ign){const s=nearestFree(cellIdx(sx,sy),ign),e=nearestFree(cellIdx(tx,ty),ign);if(s<0||e<0)return null;
 const N=GW*GH,g=new Float32Array(N).fill(1e9),from=new Int32Array(N).fill(-1),done=new Uint8Array(N),open=[[0,s]];g[s]=0;const ex=e%GW,ey=Math.floor(e/GW);
 const push=(f,c)=>{open.push([f,c]);let i=open.length-1;while(i>0){const p=(i-1)>>1;if(open[p][0]<=open[i][0])break;[open[p],open[i]]=[open[i],open[p]];i=p}};
 const pop=()=>{const t=open[0],l=open.pop();if(open.length){open[0]=l;let i=0;for(;;){let a=i*2+1,b=a+1,m=i;if(a<open.length&&open[a][0]<open[m][0])m=a;if(b<open.length&&open[b][0]<open[m][0])m=b;if(m===i)break;[open[m],open[i]]=[open[i],open[m]];i=m}}return t};
 let found=false;while(open.length){const[,c]=pop();if(done[c])continue;done[c]=1;if(c===e){found=true;break}const cx=c%GW,cy=Math.floor(c/GW);
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const x=cx+dx,y=cy+dy;if(x<0||y<0||x>=GW||y>=GH)continue;const n=x+y*GW;if(done[n]||!walk(n,ign))continue;if(dx&&dy&&(!walk(cx+dx+cy*GW,ign)||!walk(cx+(cy+dy)*GW,ign)))continue;
   const ng=g[c]+(dx&&dy?1.414:1)+gC[n];if(ng<g[n]){g[n]=ng;from[n]=c;push(ng+Math.max(Math.abs(x-ex),Math.abs(y-ey))+.414*Math.min(Math.abs(x-ex),Math.abs(y-ey)),n)}}}
 if(!found)return null;const cells=[];for(let c=e;c!==-1;c=from[c])cells.unshift(c);
 let pts=cells.map(c=>({x:c%GW*CS+CS/2,y:Math.floor(c/GW)*CS+CS/2}));pts[0]={x:sx,y:sy};if(cellIdx(tx,ty)===e)pts[pts.length-1]={x:tx,y:ty};
 const out=[pts[0]];let i=0;while(i<pts.length-1){let j=pts.length-1;while(j>i+1&&!los(pts[i].x,pts[i].y,pts[j].x,pts[j].y,ign))j--;out.push(pts[j]);i=j}return out.slice(1)}
const pathLen=(sx,sy,p)=>{let d=0,x=sx,y=sy;p.forEach(q=>{d+=hyp(q.x-x,q.y-y);x=q.x;y=q.y});return d};
/* ---- ground (painted at half resolution) ---- */
function worldGround(){const c=document.createElement('canvas');c.width=WW/2;c.height=WH/2;const g=c.getContext('2d');g.scale(.5,.5);_s=31+(S.nbSeed||777)%977;
 g.fillStyle='#4e9a52';g.fillRect(0,0,WW,WH);
 for(let i=0;i<4200;i++){const x=srnd()*WW,y=srnd()*WH,r=30+srnd()*110;g.fillStyle=['rgba(104,184,96,.22)','rgba(60,130,70,.22)','rgba(130,200,100,.18)','rgba(80,150,80,.2)'][i%4];g.beginPath();g.ellipse(x,y,r,r*.6,srnd()*3,0,TAU);g.fill()}
 const lawn=(x,y,rx,ry,col)=>{const gr=g.createRadialGradient(x,y,rx*.2,x,y,rx);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()};
 lawn(3200,1580,1900,1040,'rgba(150,226,110,.4)');lawn(3200,3800,1800,640,'rgba(140,215,110,.35)');lawn(5800,1100,600,480,'rgba(210,190,120,.25)');lawn(1000,500,700,420,'rgba(220,235,245,.25)');
 g.strokeStyle='#d8c79a';g.lineCap='round';g.lineJoin='round';const path=(w,pts)=>{g.lineWidth=w;g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.quadraticCurveTo(pts[i][0],pts[i][1],(pts[i][0]+(pts[i+1]||pts[i])[0])/2,(pts[i][1]+(pts[i+1]||pts[i])[1])/2);g.stroke()};
 path(60,[[3220,2000],[2600,1920],[2200,1600],[2000,1280],[2000,1040]]);path(60,[[3220,2000],[3800,1960],[4400,1800],[4800,1520],[5000,1400]]);path(52,[[3220,1520],[3000,1120],[2800,840],[2600,660]]);path(52,[[3220,1520],[3520,1120],[3900,840],[4600,720]]);
 ROADS.forEach(r=>{g.fillStyle='#b9b6ad';g.fillRect(r.x-30,r.y-30,r.w+60,r.h+60);g.fillStyle='#3c4149';g.fillRect(r.x,r.y,r.w,r.h);g.fillStyle='rgba(255,255,255,.04)';for(let i=0;i<Math.min(900,r.w*r.h/700);i++)g.fillRect(r.x+srnd()*r.w,r.y+srnd()*r.h,3,3)});
 g.strokeStyle='#e8c44a';g.lineWidth=5;g.setLineDash([40,34]);g.beginPath();g.moveTo(0,2875);g.lineTo(WW,2875);g.moveTo(0,3695);g.lineTo(WW,3695);g.moveTo(3135,740);g.lineTo(3135,3770);g.stroke();g.setLineDash([]);
 g.fillStyle='#e8e8e8';[[3070,2800],[3070,3620]].forEach(p=>{for(let i=0;i<8;i++)g.fillRect(p[0]+4+i*16,p[1]+6,9,138)});
 WATER.forEach(w=>{g.fillStyle='#d8c898';g.beginPath();g.ellipse(w.x,w.y,w.rx+26,w.ry+22,0,0,TAU);g.fill();const wg=g.createLinearGradient(w.x,w.y-w.ry,w.x,w.y+w.ry);wg.addColorStop(0,'#5fb8e8');wg.addColorStop(1,'#2a78b8');g.fillStyle=wg;g.beginPath();g.ellipse(w.x,w.y,w.rx,w.ry,0,0,TAU);g.fill();g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=4;g.beginPath();g.ellipse(w.x,w.y,w.rx-12,w.ry-9,0,0,TAU);g.stroke();
  for(let i=0;i<Math.max(2,w.rx/50);i++){const lx=w.x+(srnd()-.5)*w.rx*1.4,ly=w.y+(srnd()-.5)*w.ry*1.2;if(((lx-w.x)/w.rx)**2+((ly-w.y)/w.ry)**2<.7){g.fillStyle='#3d9a52';g.beginPath();g.ellipse(lx,ly,16,10,0,0,TAU);g.fill();g.fillStyle='#ff9ecb';g.beginPath();g.arc(lx+2,ly-2,4,0,TAU);g.fill()}}});
 g.fillStyle='#d8c898';g.beginPath();g.ellipse(ISLAND.x,ISLAND.y,ISLAND.rx+16,ISLAND.ry+14,0,0,TAU);g.fill();g.fillStyle='#5aa85a';g.beginPath();g.ellipse(ISLAND.x,ISLAND.y,ISLAND.rx,ISLAND.ry,0,0,TAU);g.fill();
 plank(g,3070,1716,130,168,true);
 for(let i=0;i<14000;i++){const x=srnd()*WW,y=srnd()*WH;g.strokeStyle=`rgba(${60+srnd()*40|0},${130+srnd()*60|0},${60+srnd()*30|0},.55)`;g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x+srnd()*6-3,y-7-srnd()*7);g.stroke()}
  if(S.nbTint){g.fillStyle=S.nbTint;g.fillRect(0,0,WW,WH)}
 return c}
function plank(g,x,y,w,h,v){g.fillStyle='#8a5a30';g.fillRect(x,y,w,h);for(let i=0;i<(v?h/10:w/10);i++){g.fillStyle=i%2?'#a8743c':'#b9824a';if(v)g.fillRect(x+3,y+i*10,w-6,8);else g.fillRect(x+i*10,y+3,8,h-6)}g.fillStyle='#5a3a1c';if(v){g.fillRect(x-4,y,6,h);g.fillRect(x+w-2,y,6,h)}else{g.fillRect(x,y-4,w,6);g.fillRect(x,y+h-2,w,6)}}
/* ---- territory layer: one translucent union per tribe + outline, rebuilt when towers change ---- */
const TERR={c:null,k:4};
function buildTerrLayer(){const k=TERR.k,c=TERR.c||(TERR.c=document.createElement('canvas'));c.width=WW/k;c.height=WH/k;const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);
 TRIBES.forEach(t=>{const ns=t._on||[];const lay=document.createElement('canvas');lay.width=c.width;lay.height=c.height;const l=lay.getContext('2d');
  l.fillStyle=t.c;ns.forEach(n=>{l.beginPath();l.arc(n.x/k,n.y/k,n.r/k,0,TAU);l.fill()});g.globalAlpha=t.mine?.26:.2;g.drawImage(lay,0,0);
  const ring=document.createElement('canvas');ring.width=c.width;ring.height=c.height;const r=ring.getContext('2d');r.fillStyle=t.c;ns.forEach(n=>{r.beginPath();r.arc(n.x/k,n.y/k,n.r/k+2.5,0,TAU);r.fill()});r.globalCompositeOperation='destination-out';ns.forEach(n=>{r.beginPath();r.arc(n.x/k,n.y/k,n.r/k-2.5,0,TAU);r.fill()});g.globalAlpha=.95;g.drawImage(ring,0,0)});g.globalAlpha=1}
