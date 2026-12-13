/* ================= HOUSE scene: cats, routing, tapping, edit mode ================= */
S.edit={on:false,sel:-1,placing:null,swap:null};
const WALKR={LIV:[40,130,320,326],KIT:[40,130,320,326],NUR:[40,272,320,326],BED:[40,250,320,326],VET:[40,250,320,326],PLAY:[40,250,320,326],WARD:[40,300,320,326],FACT:[40,262,320,326],STORE:[40,312,320,326],HALL:[40,150,240,326]};
function pickPt(ci){const r=WALKR[S.house.cells[ci].type]||WALKR.LIV,o=cellXY(ci);return{x:o.x+rf(r[0],r[2]),y:o.y+rf(r[1],r[3])}}
function placeCat(k,type){let list=type?hCells(type).filter(walkable):[];if(!list.length)list=S.house.cells.map((c,i)=>i).filter(walkable);if(!list.length)return;k.room=rnd(list);const p=pickPt(k.room);k.x=p.x;k.y=p.y;k.path=null;k.wait=rf(0,4)}
function relocateCats(){S.kittens.forEach(k=>{if(k.job==='nest'||k.job==='world')return;if(!walkable(k.room))placeCat(k,k.stage==='baby'?'KIT':'LIV')})}
function doorPt(a,b){const l=Math.min(a,b),o=cellXY(l);return Math.abs(a-b)===1?{x:o.x+CW,y:o.y+298}:{x:o.x+CW/2,y:o.y+CH}}
function adj(i){const r=[],c=i%HCOLS;if(c>0)r.push(i-1);if(c<HCOLS-1)r.push(i+1);if(i>=HCOLS)r.push(i-HCOLS);if(i<HCOLS*(HROWS-1))r.push(i+HCOLS);return r.filter(walkable)}
function houseRoute(a,b){if(a===b)return[];if(!walkable(a))return null;const prev={[a]:-1},q=[a];while(q.length){const r=q.shift();if(r===b)break;adj(r).forEach(n=>{if(!(n in prev)){prev[n]=r;q.push(n)}})}
  if(!(b in prev))return null;const pts=[];let c=b;while(prev[c]!==-1){const p=prev[c];pts.unshift(doorPt(p,c));c=p}return pts}
function houseAgent(k,dt){
 if(k.wait>0){k.wait-=dt;return}
 if(k.path&&k.pi<k.path.length){const p=k.path[k.pi],dx=p.x-k.x,dy=p.y-k.y,d=hyp(dx,dy),st=(k.stage==='baby'?52:40)*dt;k.face=dx>=0?1:-1;k.bob=(k.bob||0)+dt*10;
  if(d<=st){k.x=p.x;k.y=p.y;k.pi++}else{k.x+=dx/d*st;k.y+=dy/d*st}if(k.pi>=k.path.length){k.path=null;k.wait=rf(3,9);k.bob=0;k.room=k.goal}return}
 if(!walkable(k.room)){placeCat(k,'LIV');return}
 const types=['LIV','LIV','KIT','HALL','BED','PLAY','VET','WARD','STORE','FACT','NUR'].filter(t=>hCells(t).some(walkable));
 const baby=k.stage==='baby'&&hCells('KIT').length&&Math.random()<.7,type=baby?'KIT':rnd(types);if(!type){k.wait=3;return}
 const cell=rnd(hCells(type).filter(walkable)),route=houseRoute(k.room,cell);if(!route){k.wait=3;return}
 let tgt=pickPt(cell);if(baby){const o=cellXY(cell),b=rnd(BOWL_L);tgt={x:o.x+b[0]+rf(-14,14),y:o.y+b[1]+rf(24,32)}}
 k.goal=cell;k.path=[...route,tgt];k.pi=0}
function calcVis(){S._vis=S.kittens.filter(k=>!k.job&&!k.fainted).slice(0,60);const vc=hCells('VET'),fl=S.kittens.filter(k=>k.fainted&&!k.job).slice(0,6);
 S._fpos=fl.map((k,j)=>{if(vc.length){const o=cellXY(vc[Math.floor(j/2)%vc.length]);return{k,x:o.x+(j%2?275:85),y:o.y+196}}const c=S.house.cells.map((x,i)=>i).filter(walkable)[0]||0,o=cellXY(c);return{k,x:o.x+60+j*40,y:o.y+320}})}
const cellAt=(x,y)=>{const c=Math.floor((x-40)/CW),r=Math.floor((y-40)/CH);return c<0||r<0||c>=HCOLS||r>=HROWS?-1:r*HCOLS+c};
SC.house={W:HW,H:HH,
 update(dt){S._vis&&S._vis.forEach(k=>houseAgent(k,dt))},
 draw(t,dt){if(HGV!==S.house.v){HGROUND=houseGround();HGV=S.house.v}frameBegin();ctx.drawImage(HGROUND,0,0);const items=[],E=S.edit;
  S.house.cells.forEach((cl,i)=>{const o=cellXY(i),run=fn=>()=>{ctx.save();ctx.translate(o.x,o.y);fn();ctx.restore()};
   (FURN[cl.type]||[]).forEach(it=>items.push({y:o.y+it.y,f:run(()=>it.f(ctx,t,i))}));
   cl.decor.forEach(d=>items.push({y:o.y+d.y+(d.k==='rug'||d.k==='cbed'?-200:0),f:run(()=>DECORF[d.k](ctx,d.x,d.y))}))});
  (S._vis||[]).forEach(k=>items.push({y:k.y,f:()=>{drawCat(ctx,k,k.x,k.y,catSize(k),{face:k.face,bob:k.path?k.bob:0});const G=k.grp&&grpOf(k.grp);if(G){ctx.fillStyle=G.c;ctx.strokeStyle='#0009';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(k.x,k.y+5,4.5,0,TAU);ctx.fill();ctx.stroke()}}}));
  (S._fpos||[]).forEach((p,i)=>items.push({y:p.y+30,f:()=>{drawCat(ctx,p.k,p.x,p.y,44,{rot:-1.3});ctx.font='16px sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText('💤',p.x+30,p.y-34+Math.sin(t*2+i)*3)}}));
  items.sort((a,b)=>a.y-b.y).forEach(i=>i.f());
  S.house.cells.forEach((cl,i)=>{const o=cellXY(i),R=ROOMT[cl.type];if(cl.type==='EMPTY'&&!E.on)return;
   const extra=cl.type==='TREE'?'':cl.type==='NUR'?' · 2 baskets':'';pill(ctx,R.i+' '+R.n+extra,o.x+CW/2,o.y+100,{fs:10,bg:'rgba(0,0,0,.45)'})});
  if(E.on){S.house.cells.forEach((cl,i)=>{const o=cellXY(i);ctx.setLineDash([14,10]);ctx.strokeStyle=i===E.sel?'#58d6a8':E.swap===i?'#ffd166':'#ff8fc0';ctx.lineWidth=(i===E.sel||E.swap===i?6:3)/CAM.z*.7;ctx.strokeRect(o.x+4,o.y+4,CW-8,CH-8);ctx.setLineDash([]);
    if(E.swap!=null&&E.swap!==i)pill(ctx,'tap to swap',o.x+CW/2,o.y+CH/2,{fs:12,bg:'rgba(255,200,87,.9)',fg:'#251033'});else if(E.placing&&E.placing.cell===i)pill(ctx,'tap where to place',o.x+CW/2,o.y+CH/2,{fs:12,bg:'rgba(88,214,168,.95)',fg:'#10162b'})})}
  vignette()},
 tap(x,y){const E=S.edit,ci=cellAt(x,y);if(ci<0)return;const o=cellXY(ci),lx=x-o.x,ly=y-o.y,cl=S.house.cells[ci];
  if(E.on){if(E.placing){if(E.placing.cell!==ci)return toast('Tap inside the same room');const d=cl.decor[E.placing.idx];if(d){d.x=clamp(lx,30,CW-30);d.y=clamp(ly,92,CH-8)}E.placing=null;hVer();refreshAll();return}
   if(E.swap!=null){const a=E.swap;if(a!==ci){const A=S.house.cells,t=A[a];A[a]=A[ci];A[ci]=t;hVer();relocateCats();calcVis()}E.swap=null;refreshAll();return}
   E.sel=ci;openSheet('roomEdit',{ci});return}
  const cats=(S._vis||[]).map(k=>({k,x:k.x,y:k.y})).concat(S._fpos||[]);
  for(let i=cats.length-1;i>=0;i--){const c=cats[i];if(Math.abs(x-c.x)<26&&y>c.y-50&&y<c.y+8)return openSheet('kitten',{id:c.k.id})}
  if(cl.type==='TREE'){for(let s=0;s<5;s++){const bx=s<3?22+s*112:78+(s-3)*112,by=s<3?96:200;if(lx>bx&&lx<bx+100&&ly>by+12&&ly<by+92)return ACT.nestTap({i:condos().findIndex(c=>c.cell===ci&&c.slot===s)})}return}
  if(cl.type==='NUR'){for(let s=0;s<2;s++){const bx=s?260:100;if(Math.abs(lx-bx)<56&&ly>185&&ly<275)return ACT.ped({i:baskets().findIndex(b=>b.cell===ci&&b.slot===s)})}}
  for(const z of TAPZ[cl.type]||[]){if(lx>z[0]&&lx<z[0]+z[2]&&ly>z[1]&&ly<z[1]+z[3]){const a=z[4];
   return a==='roster'?openSheet('roster'):a==='hospital'?openSheet('hospital'):a==='wardrobe'?openSheet('wardrobe'):a==='factory'?openSheet('factory'):a==='inventory'?openSheet('inventory'):a==='incubator'?openSheet('incubator'):a==='world'?ACT.nav({t:'world'}):a==='bowls'?toast(`Bowls are filled from your stock (${Math.floor(S.tuna)} 🐟). Babies eat here and grow.`):toast(a==='wheel'?'Cat wheel: training grounds (coming later)':'Cats love TV fish 🐟')}}}};
