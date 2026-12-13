/* ================= WORLD modes: placement (home teleport, tribe land), signals, bookmarks ================= */
const homeRect=()=>[S.home.x-70,S.home.y-62,140,62];
function homeCheck(x,y){const r=homeRect();markRect(gS,r[0],r[1],r[2],r[3],0,0);
 let why=null;
 if(x<150||y<400||x>WW-150||y>WH-250)why='Too close to the map edge';
 else if(rectBlocked(x-70,y-62,x+70,y+4))why='Something is in the way (object, water or blocker)';
 else if(ROADS.some(r=>x>r.x-70&&x<r.x+r.w+70&&y>r.y-30&&y<r.y+r.h+70))why='Not on the road';
 else{const ow=terrOwner(x,y);if(ow&&ow.rel==='enemy')why='Inside enemy territory';
  else if(W.others.some(o=>o.rel==='enemy'&&hyp(o.hx-x,o.hy-y)<450))why='Too close to an enemy player';
  else if(TRIBES.some(t=>t.rel==='enemy'&&hyp(t.x-x,t.y-y)<HQR+300))why='Too close to an enemy base';
  else if(W.others.some(o=>hyp(o.hx-x,o.hy-y)<150))why='Too close to another home';
  else if(W.enemies.some(e=>!e.dead&&hyp(e.hx-x,e.hy-y)<e.aggro+220))why='Too close to an NPC'}
 markRect(gS,r[0],r[1],r[2],r[3],1,0);return why}
function structCheck(type,x,y){const T=MYT;
 if(!inTerr(T,x,y))return'Outside your connected territory';
 if(rectBlocked(x-30,y-40,x+30,y+4))return'Something is in the way';
 if(T.structs.some(s=>hyp(s.x-x,s.y-y)<(type==='tower'?180:46)))return type==='tower'?'Too close to another tower':'Too close to another building';
 if(hyp(T.x-x,T.y-y)<130)return'Too close to the HQ';
 if(type==='tower'){if(TRIBES.some(t=>t!==T&&inTerr(t,x,y)))return'That land belongs to another tribe';if(T.structs.filter(s=>s.type==='tower').length>=12)return'Tower limit reached';
  if(hyp(T.x-x,T.y-y)>HQR*2.2)return'Too far from the HQ'}
 return null}
function startPlace(kind,stype){if(kind!=='home'&&AWAY())return toast('Your tribe base is in '+NBS.find(n=>n.id===S.homeNb).n+': you can only build there');if(S.tab!=='world')ACT.nav({t:'world'});closeSheet();W.tc=null;S.sig=null;W.place={kind,stype,pt:null,why:'Tap the map to choose a spot'};if(kind!=='home'){const t=MYT;focus(t.x,t.y,.4)}renderHud()}
function cancelPlace(){W.place=null;renderHud()}
function placeTap(x,y){const P=W.place;P.pt={x,y};P.why=P.kind==='home'?homeCheck(x,y):structCheck(P.stype,x,y);renderDock()}
function confirmPlace(){const P=W.place;if(!P||!P.pt||P.why)return;
 if(P.kind==='home'){if(W.units.length)return toast('Recall all kittens first');if(S.homeMoves.left<=0)return toast('No home moves left today (5 per day)');if(S.homeCd>0)return toast('Teleport cooldown: '+mmss(S.homeCd));
  const r=homeRect();markRect(gS,r[0],r[1],r[2],r[3],0,0);S.home={x:P.pt.x,y:P.pt.y};const n=homeRect();markRect(gS,n[0],n[1],n[2],n[3],1,0);S.homeMoves.left--;S.homeCd=HOME_CD;W.place=null;focus(S.home.x,S.home.y-80,.6);toast(`🏠 Teleported! ${S.homeMoves.left} moves left today`);notify({ico:'🏠',txt:'You moved your home',x:S.home.x,y:S.home.y});renderHud();return}
 const b=TBUILD[P.stype],need=b.cost;if(!(P.stype==='tower'?can('land'):can('build')))return toast('Your role cannot do that');
 if(!Object.entries(need).every(([r,v])=>S.tribe.tre[r]>=v))return toast('The tribe treasury is short');Object.entries(need).forEach(([r,v])=>S.tribe.tre[r]-=v);
 const s=addStruct(MYT,P.stype,P.pt.x,P.pt.y);PROPS.push({t:'st',x:s.x,y:s.y,s,tr:MYT});markCircle(gS,s.x,s.y-10,22);recomputeTerr(MYT);buildTerrLayer();
 notify({ico:b.e,tribe:true,txt:`You built a ${b.n}${P.stype==='tower'?' · territory expanded':''}`,x:s.x,y:s.y});toast(`${b.n} built${P.stype==='tower'?': new land claimed, still connected to the HQ':''}`);W.place=null;refreshAll()}
function drawPlaceGround(t){const P=W.place;if(!P)return;
 if(P.kind!=='home'){(MYT._on||[]).forEach(n=>{ctx.strokeStyle='rgba(88,214,168,.9)';ctx.lineWidth=4/CAM.z;ctx.setLineDash([16,12]);ctx.lineDashOffset=-t*20;ctx.beginPath();ctx.arc(n.x,n.y,n.r,0,TAU);ctx.stroke()});ctx.setLineDash([]);
  if(P.pt&&P.stype==='tower'){ctx.fillStyle=P.why?'rgba(255,90,90,.22)':'rgba(88,214,168,.25)';ctx.strokeStyle=P.why?'#ff6b6b':'#58d6a8';ctx.lineWidth=4/CAM.z;ctx.beginPath();ctx.arc(P.pt.x,P.pt.y,TWR,0,TAU);ctx.fill();ctx.stroke()}}
 else if(P.pt){ctx.strokeStyle=P.why?'#ff6b6b':'#58d6a8';ctx.lineWidth=4/CAM.z;ctx.beginPath();ctx.arc(P.pt.x,P.pt.y,450,0,TAU);ctx.setLineDash([10,10]);ctx.stroke();ctx.setLineDash([])}}
function drawPlaceItem(add,t){const P=W.place;if(!P||!P.pt)return;add(P.pt.x,P.pt.y,()=>{const x=P.pt.x,y=P.pt.y;
 if(P.kind==='home')put(ctx,houseSpr(0),x,y,HOME_SC,false,.6);else{const sp={wall:()=>wallSpr(MYT.c),cata:catapultSpr,mine:mineSpr,buff:()=>buffSpr(MYT.c),tower:()=>terrTowerSpr(MYT.c),portal:()=>buffSpr('#b18cff'),forge:()=>forgeSpr(MYT.c),depot:()=>depotSpr(MYT.c)}[P.stype]();put(ctx,sp,x,y,1,false,.65)}
 pill(ctx,P.why?'✖ '+P.why:'✔ Build here',x,y-(P.kind==='home'?150:130),{fs:11,bg:P.why?'rgba(200,50,60,.92)':'rgba(40,150,110,.95)'})})}
/* ---------- signals: pings, stickers, bookmarks ---------- */
function startSig(kind,v){if(S.tab!=='world')ACT.nav({t:'world'});closeSheet();W.place=null;S.sig={kind,v};renderHud()}
function addPing(type,x,y,by='You',src='tribe'){S.pings.push({id:uid(),type,x,y,by,left:90});const P=PINGS[type];notify({ico:P.i,tribe:true,txt:`${by} pinged ${P.n}`,x,y});
 const chans=src==='ally'?['ally']:(by==='You'&&S.sigScope==='ally'&&hasAlliance())?['tribe','ally']:['tribe'];chans.forEach(c=>chatSystem(c,`${by} pinged ${P.i} ${P.n}`,{x,y}));
 if(by==='You'&&chans.includes('ally'))setTimeout(()=>pushMsg('ally',{f:'Orion ['+tagOf(S.tribe.treaties.find(t=>t.lvl==='ally').id)+']',t:'On my way! ⚔'}),1500)}
function addSticker(e,x,y,by='You'){S.stickers.push({id:uid(),e,x,y,by,left:12})}
function addMark(n,x,y,share){const m={id:uid(),n,x,y,c:'#ff8fc0',shared:!!share,by:'You'};S.marks.push(m);if(share)shareMark(m,true);return m}
function shareMark(m,on){m.shared=on;const T=S.tribe;T.marks=T.marks.filter(x=>x.id!==m.id);if(on&&T.in){T.marks.push({id:m.id,n:m.n,x:m.x,y:m.y,by:'You'});notify({ico:'📌',tribe:true,txt:`You shared a bookmark: ${m.n}`,x:m.x,y:m.y})}}
function jumpTo(x,y,z=.6){ACT.nav({t:'world'});focus(x,y,z)}
function placeSignal(x,y){const s=S.sig;S.sig=null;
 if(s.kind==='ping')addPing(s.v,x,y);else if(s.kind==='sticker'){addSticker(s.v,x,y);chatSystem('tribe',`You placed a sticker ${s.v} on the map`,{x,y})}
 else{const m=addMark('Spot '+(S.marks.length+1),x,y,false);toast('📌 Bookmark added');renderHud();return openSheet('bookmarks',{edit:m.id})}
 renderHud()}
function drawSignalItems(add,t){
 S.pings.forEach(p=>{if(!inView(p.x,p.y,200))return;add(p.x,p.y,()=>{const P=PINGS[p.type],ph=(t*1.2)%1;ctx.strokeStyle=P.c;ctx.lineWidth=4;for(let i=0;i<2;i++){const q=(ph+i*.5)%1;ctx.globalAlpha=1-q;ctx.beginPath();ctx.ellipse(p.x,p.y,18+q*70,7+q*28,0,0,TAU);ctx.stroke()}ctx.globalAlpha=1;
  const by=-Math.abs(Math.sin(t*4))*10;ctx.fillStyle=P.c;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-12,p.y-30);ctx.lineTo(p.x+12,p.y-30);ctx.closePath();ctx.fill();ell(ctx,p.x,p.y-48+by,22,22,P.c);ctx.font='24px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText(P.i,p.x,p.y-47+by);pill(ctx,`${p.by}: ${P.n}`,p.x,p.y-84,{fs:10,bg:P.c,fg:'#10162b'})})});
 S.stickers.forEach(s=>{if(!inView(s.x,s.y,200))return;add(s.x,s.y,()=>{const a=Math.min(1,s.left/2),by=Math.sin(t*3+s.x)*6;ctx.globalAlpha=a;ctx.font='54px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText(s.e,s.x,s.y-50+by);pill(ctx,s.by,s.x,s.y-10,{fs:9});ctx.globalAlpha=1})});
 const marks=[...S.marks.map(m=>({...m,own:1})),...S.tribe.marks.filter(m=>!S.marks.some(x=>x.id===m.id)).map(m=>({...m,c:'#58d6a8'}))];
 marks.forEach(m=>{if(!inView(m.x,m.y,100))return;add(m.x,m.y,()=>{ctx.strokeStyle=m.c;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(m.x,m.y);ctx.lineTo(m.x,m.y-56);ctx.stroke();ctx.fillStyle=m.c;ctx.beginPath();ctx.moveTo(m.x,m.y-56);ctx.lineTo(m.x+30,m.y-46);ctx.lineTo(m.x,m.y-36);ctx.closePath();ctx.fill();if(CAM.z>.3)pill(ctx,(m.own?'📌 ':'🛡 ')+m.n,m.x,m.y-70,{fs:9,bd:m.c})})})}
function tapSignals(x,y){for(const p of S.pings){const q=upPt(p.x,p.y);if(hyp(q.x-p.x,q.y-p.y+40)<44){const P=PINGS[p.type];toast(`${P.i} ${p.by}: ${P.n} · ${Math.round(p.left)}s left`);if(p.by==='You'){p.left=0}return true}}
 for(const m of [...S.marks,...S.tribe.marks]){const q=upPt(m.x,m.y);if(hyp(q.x-m.x,q.y-m.y+36)<40){openSheet('bookmarks');return true}}return false}
function tickSignals(){S.pings.forEach(p=>p.left--);S.pings=S.pings.filter(p=>p.left>0);S.stickers.forEach(s=>s.left--);S.stickers=S.stickers.filter(s=>s.left>0)}
function bookmarkChips(){const out=[{n:'🏠 Home',x:S.home.x,y:S.home.y-60},{n:'🏰 HQ',x:MYT.x,y:MYT.y}];S.marks.forEach(m=>out.push({n:'📌 '+m.n,x:m.x,y:m.y}));S.tribe.marks.filter(m=>!S.marks.some(x=>x.id===m.id)).forEach(m=>out.push({n:'🛡 '+m.n,x:m.x,y:m.y}));return out}
