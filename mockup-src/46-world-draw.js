/* ================= WORLD drawing + taps (sprites stay upright at any rotation) ================= */
let WATCH=[];
function drawEnemy(g,e,t){const sc=e.boss?1.35:.72+Math.min(.5,e.lvl/170),sp={dog:dogSpr,rac:racSpr,crow:crowSpr,rat:ratSpr,off:officerSpr}[e.kind]();let by=0;if(e.kind==='crow')by=-Math.abs(Math.sin(t*5+e.t))*10-14;
 if(e.boss)put(g,vanSpr(),e.x+170,e.y+10,1.1);const sh=e.hit>0?Math.sin(t*60)*3:0;put(g,sp,e.x+sh,e.y+by,sc,e.face<0);
 if(e.hp<e.max||CAM.z>.45){const w=e.boss?90:44,yy=e.y-(e.boss?220:76*sc)-10;hpBar(g,e.x,yy,w,e.hp/e.max,'#ff6b7d');pill(g,`${ENAME[e.kind]} Lv${e.lvl}`,e.x,yy-12,{fs:9,bg:e.boss?'rgba(120,20,40,.85)':'rgba(8,12,30,.75)'})}}
function drawNode(g,n,t){const col={tuna:'#6cc3ff',wood:'#d9a21c',gem:'#b18cff',bone:'#e8e0c8'}[n.res];
 if(n.res==='tuna'){for(let i=0;i<3;i++){const ph=(t*.7+i*.37)%1,fx=n.x+(i-1)*34,fy=n.y-Math.sin(ph*Math.PI)*34;if(ph<.55){g.save();g.translate(fx,fy);g.rotate(-1+ph*3.4);g.fillStyle='#ffd0a0';g.beginPath();g.ellipse(0,0,10,4.4,0,0,TAU);g.fill();g.beginPath();g.moveTo(-8,0);g.lineTo(-15,-5);g.lineTo(-15,5);g.fill();g.restore();ell(g,fx,n.y+4,8+ph*14,3+ph*6,'rgba(255,255,255,.35)')}}}
 else put(g,{wood:logsSpr,gem:crystalSpr,bone:binsSpr}[n.res](),n.x,n.y);
 if(CAM.z<.3&&n.res!=='gem')return;const yy=n.res==='tuna'?n.y-70:n.y-(n.res==='wood'?170:n.res==='gem'?110:92);hpBar(g,n.x,yy,50,n.amt/n.max,col);pill(g,`${n.n} ${Math.round(n.amt)}`,n.x,yy-12,{fs:9,bd:col})}
function drawBlockerGround(g,b){if(b.k!=='bridge')return;const r=b.rect;if(b.cleared)plank(g,r[0],r[1],r[2],r[3],false);else{plank(g,r[0],r[1],150,r[3],false);plank(g,r[0]+r[2]-150,r[1],150,r[3],false);for(let i=0;i<5;i++){g.save();g.translate(r[0]+190+i*90,r[1]+30+Math.sin(i*2)*8);g.rotate(.4+i*.7);g.fillStyle='#8a5a30';g.fillRect(-14,-4,28,8);g.restore()}}}
function drawBlocker(g,b){if(b.cleared)return;
 if(b.id==='jam'){put(g,carSpr('#d9534f'),b.x-30,b.y+20,.9,false);put(g,carSpr('#4f9ad9'),b.x+36,b.y-2,.9,true);put(g,carSpr('#f0c040'),b.x+6,b.y+34,.9,false)}else if(b.id==='alley')put(g,fenceFallSpr(),b.x,b.y+24,1);else if(b.id==='works')put(g,barrierSpr(),b.x,b.y+30,1);
 if(b.working){hpBar(g,b.x,b.y-70,70,b.prog/b.need,'#ffd166');pill(g,'🔨 clearing…',b.x,b.y-86,{fs:9})}else{const c=Object.entries(b.cost).map(([k,v])=>v+({wood:'🪵',gem:'💎'})[k]).join(' ');pill(g,`${b.n} · ${c}`,b.x,b.y-(b.id==='bridge'?30:70),{fs:9,bd:'#ff9a4a'})}}
function drawUnit(g,u,t){const k=K(u.id);if(!k)return;const sz=48,sel=W.selId===u.id;let ox=0;if(u.eng){const e=u.eng.enemies.find(x=>!x.dead);if(e)ox=Math.sin(t*14+u.t)*7*(e.x>u.x?1:-1)}
 if(sel){g.strokeStyle='#ff8fc0';g.lineWidth=3/CAM.z;g.beginPath();g.ellipse(u.x,u.y,26,10,0,0,TAU);g.stroke()}
 drawCat(g,k,u.x+ox,u.y,sz,{face:u.face,bob:u.state==='move'?t*14+u.t:0,dim:u.hurt>0&&Math.sin(t*50)>0});hpBar(g,u.x,u.y-sz-4,30,k.cur/k.hp,k.cur/k.hp<.35?'#ff6b7d':'#58d6a8');
 const ico=u.eng?'⚔️':u.state==='work'?(u.order&&u.order.type==='clear'?'🔨':'⛏️'):u.order&&u.order.type==='recall'?'🏠':'';if(ico){g.font='15px sans-serif';g.textAlign='center';g.fillText(ico,u.x,u.y-sz-12)}
 if(u.state==='work'&&u.order&&u.order.type==='gather'){const n=NODE(u.order.nid),cap=Math.max(1,(20+k.hp/10)*FACT_[n.res]);hpBar(g,u.x,u.y-sz-16,26,u.carry/cap,'#ffd166')}
 if(sel||CAM.z>.8)pill(g,k.name,u.x,u.y+14,{fs:9,bg:sel?'#ff8fc0':'rgba(8,12,30,.7)',fg:sel?'#251033':'#fff'})}
function treeFade(p){const s=toScreen(p.x,p.y),z=CAM.z;for(const w of WATCH){if(Math.abs(s.x-w.x)<70*z&&s.y>w.y&&s.y-w.y<170*z)return true}return false}
function drawProp(g,p,t){switch(p.t){
 case'tree':case'pine':{const m=W.treeMode,sc=(m===1?.62:m===2?.8:1)*(p.t==='tree'?1+(p.x%7)/40:1),al=m===2?.3:treeFade(p)?.35:1;put(g,p.t==='tree'?treeSpr(p.v):pineSpr(),p.x,p.y,sc,false,al);break}
 case'bush':put(g,bushSpr(p.v),p.x,p.y);break;case'flower':put(g,flowerSpr(p.v),p.x,p.y);break;case'rock':put(g,rockSpr(p.v),p.x,p.y);break;case'lamp':put(g,lampSpr(),p.x,p.y);break;case'bench':put(g,benchSpr(),p.x,p.y);break;
 case'house':put(g,houseSpr(p.v),p.x,p.y,.55);break;case'fence':put(g,fenceSpr(),p.x,p.y);break;case'fort':put(g,fortSpr(),p.x,p.y);break;
 case'st':{const s=p.s,c=p.tr.c,al=s.cut?.4:s.hurt?.7:1,sp={wall:()=>wallSpr(c),cata:catapultSpr,mine:mineSpr,buff:()=>buffSpr(c),tower:()=>terrTowerSpr(c),portal:()=>buffSpr('#b18cff'),forge:()=>forgeSpr(c),depot:()=>depotSpr(c)}[s.type]();put(g,sp,s.x,s.y,s.type==='wall'?.9:1,false,s.neutral?.35:al);if(s.neutral)pill(g,'neutral',s.x,s.y-60,{fs:9,bg:'rgba(90,90,100,.9)'});else if(s.cut)pill(g,'cut off '+mmss(Math.max(0,300-(s.cutT||0))),s.x,s.y-60,{fs:9,bg:'rgba(120,30,30,.85)'});else if(s.hurt)pill(g,'🔧 damaged',s.x,s.y-60,{fs:9,bg:'rgba(120,80,20,.9)'});break}
 case'hq':{put(g,hqSpr(p.c),p.x,p.y);const tr=p.tr,mine=tr.mine;pill(g,`${tr.n}${mine?' (your tribe)':''}`,p.x,p.y-210,{fs:11,bg:'rgba(8,12,30,.85)',bd:tr.c,fg:tr.c});pill(g,mine?`🛡 Defense ${tribeDefense()} · HQ ${S.tribe.hqHp}%`:({enemy:'⚔ At war with you',ally:'🤝 Allied treaty',neutral:'Neutral'})[tr.rel],p.x,p.y-190,{fs:9});break}
 case'phome':put(g,playerHouseSpr(p.c),p.x,p.y);if(CAM.z>.3)pill(g,p.o.n,p.x,p.y-100,{fs:9,bd:p.c});break;
 case'blk':drawBlocker(g,p.b);break}}
SC.world={W:WW,H:WH,rot:true,
 update(dt){},
 draw(t,dt){if(!W.ground)W.ground=worldGround();frameBegin();ctx.drawImage(W.ground,0,0,WW,WH);ctx.drawImage(TERR.c,0,0,WW,WH);W.blk.forEach(b=>drawBlockerGround(ctx,b));
  WATER.forEach(w=>{if(!inView(w.x,w.y,w.rx+50))return;ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=3;for(let i=0;i<5;i++){const a=t*.4+i*1.3+w.x,rx=w.rx*(.3+.12*i),ry=w.ry*(.3+.12*i);ctx.beginPath();ctx.ellipse(w.x+Math.cos(a)*w.rx*.3,w.y+Math.sin(a)*w.ry*.25,rx*.25,ry*.1,0,0,Math.PI);ctx.stroke()}});
  const tc=W.tc;if(tc&&tc.path&&tc.users.length){const u=tc.users[0];ctx.lineCap='round';ctx.lineJoin='round';let x=u.x,y=u.y;ctx.lineWidth=5/CAM.z*.9;tc.path.forEach(q=>{const bad=W.enemies.some(e=>!e.dead&&e!==tc.ref&&!(tc.ref&&tc.ref.fort&&e.fort===tc.ref.fort)&&(hyp(e.x-(x+q.x)/2,e.y-(y+q.y)/2)<e.aggro||hyp(e.x-q.x,e.y-q.y)<e.aggro));ctx.strokeStyle=bad?'rgba(255,90,90,.95)':'rgba(255,230,120,.95)';ctx.setLineDash([14,10]);ctx.lineDashOffset=-t*30;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(q.x,q.y);ctx.stroke();x=q.x;y=q.y});ctx.setLineDash([])}
  if(tc){const p=tc.pt;ctx.strokeStyle='#ff8fc0';ctx.lineWidth=3/CAM.z;ctx.beginPath();ctx.arc(p.x,p.y,20+Math.sin(t*6)*3,0,TAU);ctx.stroke()}
  const su=UN(W.selId);if(su&&su.path){ctx.strokeStyle='rgba(255,143,192,.8)';ctx.lineWidth=3/CAM.z;ctx.setLineDash([8,8]);ctx.beginPath();ctx.moveTo(su.x,su.y);for(let i=su.pi;i<su.path.length;i++)ctx.lineTo(su.path[i].x,su.path[i].y);ctx.stroke();ctx.setLineDash([])}
  drawPlaceGround(t);
  WATCH=[...W.units.map(u=>toScreen(u.x,u.y)),...W.enemies.filter(e=>!e.dead&&inView(e.x,e.y,300)).map(e=>toScreen(e.x,e.y))];
  const items=[],add=(x,y,f,dy=0)=>items.push({d:depth(x,y)+dy,x,y,f});
  PROPS.forEach(p=>{if(inView(p.x,p.y,300))add(p.x,p.y,()=>drawProp(ctx,p,t))});
  add(S.home.x,S.home.y,()=>{put(ctx,houseSpr(0),S.home.x,S.home.y,HOME_SC);pill(ctx,'🏠 Your home (tap to enter)',S.home.x,S.home.y-150,{fs:11,bg:'rgba(255,143,192,.9)',fg:'#251033'});homeFx(ctx,t)});
  W.nodes.forEach(n=>{if(inView(n.x,n.y,250))add(n.x,n.y,()=>drawNode(ctx,n,t),n.res==='tuna'?-600:0)});
  W.enemies.forEach(e=>{if(!e.dead&&inView(e.x,e.y,250))add(e.x,e.y,()=>drawEnemy(ctx,e,t))});
  W.picks.forEach(p=>{if(inView(p.x,p.y,150))add(p.x,p.y,()=>{put(ctx,carrierSpr(p.rare),p.x,p.y-Math.abs(Math.sin(t*5))*6+Math.sin(t*20)*1.5,1.2);pill(ctx,'Rescue carrier',p.x,p.y-90,{fs:9,fg:'#ffd166'})})});
  W.others.forEach(o=>{if(inView(o.x,o.y,150))add(o.x,o.y,()=>{drawCat(ctx,o.k,o.x,o.y,40,{face:o.face,bob:o.bob});if(CAM.z>.45)pill(ctx,(o.rel==='ally'?'🤝 ':o.rel==='enemy'?'⚔ ':'')+o.n,o.x,o.y-48,{fs:9,bd:o.c})})});
  W.units.forEach(u=>add(u.x,u.y,()=>drawUnit(ctx,u,t)));
  if(W.lady)add(W.lady.x,W.lady.y,()=>{const L=W.lady;put(ctx,ladySpr(),L.x,L.y+(L.phase===1?Math.sin(t*14)*3:0),1.15);if(L.phase<2)pill(ctx,'Crazy Cat Lady: '+L.say,L.x,L.y-150,{fs:10,bg:'rgba(255,158,200,.92)',fg:'#3a0f28'})});
  if(W.raid)W.raid.raiders.forEach(r=>add(r.x,r.y,()=>{drawCat(ctx,r.k,r.x,r.y,42,{face:r.face,bob:t*12});pill(ctx,'⚔ Claw Clan',r.x,r.y-52,{fs:9,bg:'rgba(180,30,50,.9)'})}));
  drawSignalItems(add,t);drawPlaceItem(add,t);
  items.sort((a,b)=>a.d-b.d).forEach(i=>upright(i.x,i.y,i.f));
  if(W.raid)W.raid.proj.forEach(p=>{const x=p.x+(p.tx-p.x)*p.t,y=p.y+(p.ty-p.y)*p.t-Math.sin(p.t*Math.PI)*160;upright(x,y,()=>{ell(ctx,x,y,7,7,'#3a3a44');ell(ctx,x-2,y-2,3,3,'#8a8a96')})});
  drawFloats(ctx,W.fx,dt);vignette()},
 tap(x,y){worldTap(x,y)}};
function worldTap(x,y){
 if(S.sig)return placeSignal(x,y);if(W.place)return placeTap(x,y);
 for(const u of W.units){const q=upPt(u.x,u.y);if(Math.abs(q.x-u.x)<28&&q.y>u.y-60&&q.y<u.y+12){W.selId=u.id;W.tc=null;renderDock();renderUbar();return}}
 for(const p of W.picks){const q=upPt(p.x,p.y);if(hyp(q.x-p.x,q.y-p.y+30)<44)return openTarget({kind:'pick',ref:p})}
 for(const e of W.enemies){if(e.dead)continue;const q=upPt(e.x,e.y),r=e.boss?120:46;if(Math.abs(q.x-e.x-(e.boss?60:0))<r&&q.y>e.y-(e.boss?200:80)&&q.y<e.y+14)return openTarget({kind:'enemy',ref:e})}
 for(const n of W.nodes){const q=upPt(n.x,n.y);if(n.res==='tuna'?hyp(n.x-x,n.y-y)<90:hyp(q.x-n.x,q.y-(n.y-50))<60)return openTarget({kind:'node',ref:n,repeat:true})}
 for(const b of W.blk){if(b.cleared)continue;if(x>b.rect[0]-30&&x<b.rect[0]+b.rect[2]+30&&y>b.rect[1]-70&&y<b.rect[1]+b.rect[3]+40)return openTarget({kind:'blk',ref:b})}
 if(tapSignals(x,y))return;
 for(const o of W.others){const q=upPt(o.x,o.y);if(hyp(q.x-o.x,q.y-20-o.y)<30)return openSheet('otherhome',{i:o.i})}
 for(const o of OTHERS){const q=upPt(o.x,o.y);if(Math.abs(q.x-o.x)<55&&q.y>o.y-115&&q.y<o.y+12)return openSheet('otherhome',{i:OTHERS.indexOf(o)})}
 const hq=upPt(S.home.x,S.home.y);if(Math.abs(hq.x-S.home.x)<90&&hq.y>S.home.y-150&&hq.y<S.home.y+10)return ACT.nav({t:'nest'});
 for(const t of TRIBES){if(hyp(t.x-x,t.y+10-y)<110)return openSheet('tribemap',{id:t.id})}
 openTarget({kind:'ground',x,y})}
