/* ================= actions, loop, startup ================= */
const roleScore=(k,r)=>r==='fight'?k.atk*2+k.hp/20+k.spd:r==='gather'?k.hp/4+k.spd:k.spd*3+k.atk;
const EXTRA_LOOKS=[['fur','#ff6fa8','Bubblegum'],['fur','#6fd0ff','Ice blue'],['fur','#ffe36f','Lemon'],['fur','#b3ff6f','Lime'],['pattern','stripes','Tiger stripes'],['aura','shock','Spark aura'],['aura','leaf','Leaf aura'],['acc','crown','Crown'],['acc','bow','Pink bow']];
const ACT={
 nav:d=>{S.tab=d.t;closeSheet();['Nest','World','Tribe','Chat'].forEach(n=>$('#n'+n).classList.toggle('on',n.toLowerCase()===d.t));const pg=d.t==='tribe'||d.t==='chat';$('#page').style.display=pg?'block':'none';if(!pg)setScene(d.t==='nest'?'house':'world');W.tc=null;W.place=null;S.sig=null;refreshAll()},
 close:()=>closeSheet(),ok:()=>$('#overlay').classList.remove('show'),jumpXY:d=>{closeSheet();jumpTo(+d.x,+d.y)},
 sheet:d=>{if(d.type==='pick')S.pick={A:null,B:null,i:0};openSheet(d.type)},
 kitten:d=>openSheet('kitten',{id:d.id}),fav:d=>{const k=K(d.id);k.fav=!k.fav;renderSheet()},
 rf:d=>{S.roster.f=d.v;S.roster.lim=40;renderSheet()},rs:d=>{S.roster.s=d.v;renderSheet()},more:()=>{S.roster.lim+=40;renderSheet()},pickSort:d=>{S.pickSort=d.v;renderSheet()},
 cull:()=>{const f=S.kittens.filter(k=>!k.fav&&!k.job&&lvl(k)<=6&&k.stage==='adult');S.bone+=f.reduce((s,k)=>s+Math.max(1,lvl(k)),0);S.kittens=S.kittens.filter(k=>!f.includes(k));toast(`Released ${f.length} kittens`);refreshAll()},
 release:d=>{const k=K(d.id);S.bone+=Math.max(1,lvl(k));S.kittens=S.kittens.filter(x=>x!==k);closeSheet();toast(k.name+' released for bones');refreshAll()},
 revive:d=>{const k=K(d.id);if(k.revived)return toast('Already revived once: it cannot be revived again. Release it for bones.');if(spend({tuna:30+lvl(k)})){k.fainted=false;k.revived=true;k.cur=Math.round(k.hp*.6);placeCat(k,'LIV');toast(k.name+' revived 💖 (only once)');refreshAll()}},
 /* litters: the surprise phase */
 ped:d=>{const i=+d.i;if(i<0||i>=baskets().length)return;const e=S.eggs[i];if(!e)return toast('Empty basket: litters come from breeding and rescue carriers');if(e.left>0)return openSheet('egg',{i});
  if(S.kittens.length>=INC[S.inc].pop)return toast('Population full! Release kittens or upgrade the Incubator');
  const k=mk(e.stats.hp,e.stats.atk,e.stats.spd,{genes:e.genes,stage:'baby',growth:0,grp:e.grp||null});placeCat(k,'NUR');S.kittens.push(k);S.eggs[i]=null;calcVis();refreshAll();reveal(k,e)},
 speedEgg:d=>{if(spend({gem:1})){S.eggs[d.i].left=Math.max(0,S.eggs[d.i].left-20);refreshAll()}},speedNest:d=>{if(spend({gem:1})){S.nests[d.i].left=Math.max(0,S.nests[d.i].left-20);refreshAll()}},
 nestTap:d=>{const i=+d.i;if(i<0)return;if(i>=INC[S.inc].nests)return toast('Locked: upgrade the Incubator to open more condos');if(S.nests[i])openSheet('nestinfo',{i});else{if(S.kittens.length>=INC[S.inc].pop)return toast('Population full');if(!baskets().length)return toast('Build a Nursery room first: breeding litters need a basket');S.pick={A:null,B:null,i};openSheet('pick')}},
 pickParent:d=>{const p=S.pick,k=K(d.id);if(k&&k.cd>0&&p.A!==d.id&&p.B!==d.id)return toast(k.name+' is resting for '+mmss(k.cd));if(p.A===d.id)p.A=null;else if(p.B===d.id)p.B=null;else if(!p.A)p.A=d.id;else p.B=d.id;renderSheet()},
 startBreed:()=>{const p=S.pick,A=K(p.A),B=K(p.B);if(!A||!B||!canBreed(A)||!canBreed(B))return toast('A parent is resting');if(!spend({tuna:40}))return;beginBreed(p.i,A,B,S.cg[p.i]);calcVis();closeSheet();refreshAll();toast('Expecting! 💞 The pair moved into the condo')},
 upgInc:()=>{const N=INC[S.inc+1];if(spend({gem:N.cost})){S.inc++;refreshAll();toast('Incubator upgraded!')}},ladyToggle:()=>{S.ladyOn=!S.ladyOn;renderSheet()},
 /* house editor */
 editHouse:()=>{const E=S.edit;E.on=!E.on;E.sel=-1;E.placing=null;E.swap=null;closeSheet();refreshAll()},hTab:d=>{S.edit.tab=d.v;renderSheet()},
 hSetType:d=>{const ci=+d.ci,cl=S.house.cells[ci],t=d.t;if(cl.type===t)return;const busy=roomBusy(ci);if(busy)return toast(busy);
  if(t==='EMPTY'){Object.entries(ROOMT[cl.type].cost||{}).forEach(([k,v])=>{S[k]+=Math.floor(v/2)});S.house.cells[ci]=mkCell('EMPTY')}else{if(!spend(ROOMT[t].cost))return;S.house.cells[ci]=mkCell(t,cl.decor)}
  hVer();relocateCats();calcVis();closeSheet();refreshAll();toast(t==='EMPTY'?'Room demolished':ROOMT[t].n+' built')},
 hFloor:d=>{S.house.cells[+d.ci].floor=+d.i;hVer();renderSheet()},hWall:d=>{S.house.cells[+d.ci].wall=+d.i;hVer();renderSheet()},
 hAddDecor:d=>{const cl=S.house.cells[+d.ci];if(cl.decor.length>=8)return toast('That room is full of decor');if(d.free){if(!S.inv.cozy)return;S.inv.cozy--}else if(!spend(DECOR[d.k].cost))return;cl.decor.push({k:d.k,x:CW/2,y:d.k==='paint'?60:250});S.edit.placing={cell:+d.ci,idx:cl.decor.length-1};hVer();closeSheet();refreshAll();toast('Tap where to place it')},
 hMoveDecor:d=>{S.edit.placing={cell:+d.ci,idx:+d.i};closeSheet();refreshAll()},hDelDecor:d=>{S.house.cells[+d.ci].decor.splice(+d.i,1);hVer();renderSheet()},hSwap:d=>{S.edit.swap=+d.ci;closeSheet();refreshAll()},
 /* world */
 summonOne:d=>{const k=K(d.id);if(summon(k)){calcVis();closeSheet();toast(k.name+' left the house');refreshAll()}},
 selToggle:d=>{const i=S.sel.indexOf(d.id);if(i>=0)S.sel.splice(i,1);else{if(S.sel.length>=INC[S.inc].summon-W.units.length)return toast('Summon cap reached');S.sel.push(d.id)}renderSheet()},
 autoPick:d=>{const room=INC[S.inc].summon-W.units.length;S.sel=adultsFree().filter(k=>k.cur>=k.hp*.5).sort((a,b)=>roleScore(b,d.v)-roleScore(a,d.v)).slice(0,room).map(k=>k.id);renderSheet()},
 summonGo:()=>{S.sel.forEach(id=>{const k=K(id);if(k)summon(k)});S.sel=[];calcVis();closeSheet();refreshAll()},
 unit:d=>{W.selId=d.id;W.tc=null;const u=UN(d.id);if(u)focus(u.x,u.y);refreshAll()},unitClose:()=>{W.selId=null;renderDock();renderUbar()},unitRecall:()=>{const u=UN(W.selId);if(u){recall(u);refreshAll()}},unitClear:()=>{const u=UN(W.selId);if(u){u.queue=[];renderDock()}},
 tmode:d=>{W.mode=d.v;if(W.tc){W.tc.mode=d.v;openTarget(W.tc)}},go:()=>issue(false),queue:()=>issue(true),clearGo:()=>{const b=W.tc&&W.tc.blockedBy;if(b)issue(false,b)},repeatTog:()=>{W.tc.repeat=W.tc.repeat===false;renderDock()},tcClose:()=>{W.tc=null;renderDock()},tipOff:()=>{W.tipOff=true;renderDock()},
 recallAll:()=>{if(!W.units.length)return toast('No kittens in the world');W.units.slice().forEach(recall);toast('All kittens heading home');refreshAll()},auto:()=>{S.auto=!S.auto;toast(S.auto?'🎯 Auto-hunt on: free kittens hunt safe targets':'Auto-hunt off');renderHud()},
 reloc:()=>{if(W.units.length)return toast('Recall all kittens first to teleport your home');if(S.homeMoves.left<=0)return toast('No home moves left today (5 per day)');if(S.homeCd>0)return toast('Teleport cooldown: '+mmss(S.homeCd));if(W.place&&W.place.kind==='home')return cancelPlace();startPlace('home')},placeCancel:()=>cancelPlace(),placeGo:()=>confirmPlace(),
 rot:d=>rotateWorld(+d.d),treeMode:()=>{W.treeMode=(W.treeMode+1)%3;renderHud()},
 sigStart:d=>startSig(d.k,d.v),sigCancel:()=>{S.sig=null;renderHud()},sigScope:d=>{S.sigScope=d.v;renderSheet()},
 mkCenter:()=>{const m=addMark('View '+(S.marks.length+1),CAMS.world.x,CAMS.world.y,false);toast('📌 Bookmark added');openSheet('bookmarks',{edit:m.id});renderHud()},
 mkEdit:d=>openSheet('bookmarks',{edit:d.id}),mkSave:d=>{const m=S.marks.find(x=>x.id===d.id),v=($('#mkName')||{}).value;if(m&&v){m.n=v.trim().slice(0,24);const t=S.tribe.marks.find(x=>x.id===m.id);if(t)t.n=m.n}openSheet('bookmarks');renderHud()},
 mkShare:d=>{const m=S.marks.find(x=>x.id===d.id);if(!m)return;shareMark(m,!m.shared);S.tab==='tribe'?renderTribePage():renderSheet();renderHud()},
 mkDel:d=>{S.marks=S.marks.filter(m=>m.id!==d.id);S.tribe.marks=S.tribe.marks.filter(m=>m.id!==d.id);renderSheet();renderHud()},
 /* wardrobe */
 dressUp:d=>{S.dress=d.id;openSheet('wardrobe')},dressNext:()=>{const i=S.kittens.findIndex(k=>k.id===S.dress);S.dress=S.kittens[(i+1)%S.kittens.length].id;renderSheet()},wtab:d=>{S.wtab=d.v;renderSheet()},
 applyW:d=>{const w=S.wardrobe.find(x=>x.id===d.id),k=K(S.dress);k.look=k.look||{};if(w.t==='look')Object.assign(k.look,w.v);else k.look[w.t]=w.v;renderSheet()},lookReset:()=>{K(S.dress).look=null;renderSheet()},
 lkApply:()=>{const k=K(S.dress);k.look=k.look||{};k.look.fur=$('#lkFur').value;k.look.eyes=$('#lkEyes').value;if($('#lkPat').value)k.look.pattern=$('#lkPat').value;if($('#lkAcc').value)k.look.acc=$('#lkAcc').value;S.wtab='make';renderSheet()},
 lkSave:()=>{const v={fur:$('#lkFur').value,eyes:$('#lkEyes').value};if($('#lkPat').value)v.pattern=$('#lkPat').value;if($('#lkAcc').value)v.acc=$('#lkAcc').value;S.wardrobe.push({id:uid(),t:'look',v,n:'My look '+(S.wardrobe.filter(w=>w.t==='look').length+1)});toast('Saved to your wardrobe');S.wtab='look';renderSheet()},
 /* inventory & workshop */
 invTab:d=>{S.invTab=d.v;renderSheet()},invSel:d=>{S.invSel=d.id;renderSheet()},
 useItem:d=>{const id=d.id;if(!S.inv[id])return;S.inv[id]--;
  if(id==='pher'){S.buffs.pher=1;toast('🧪 Next breeding gets +15% mutation chance')}else if(id==='tonic'){S.buffs.tonic=180;W.units.forEach(u=>u.speed=unitSpeed(K(u.id)));toast('⚡ Summoned kittens are 50% faster for 3 minutes')}
  else if(id==='treat'){W.units.forEach(u=>{const k=K(u.id);k.cur=Math.min(k.hp,k.cur+k.hp*.5)});toast('🍖 Summoned kittens healed')}
  else if(id==='capsule'){const l=rnd(EXTRA_LOOKS);S.wardrobe.push({id:uid(),t:l[0],v:l[1],n:l[2]});toast('💊 Unlocked a new look: '+l[2])}  else if(id==='shield'){if(S.shield>0){S.inv[id]++;return toast('You already have a shield')}S.shield=SHIELD_S;toast('🛡 Shield on for 12 h')}else if(id==='cozy'){S.inv.cozy++;toast('Use it in 🛠 Edit house → Decor');}
  refreshAll()},
 craft:d=>{const r=RECIPES.find(x=>x.id===d.id),F_=S.fact;if(F_.q.length>=F_.slots||!Object.entries(r.in).every(([k,v])=>(S.inv[k]||0)>=v))return;Object.entries(r.in).forEach(([k,v])=>S.inv[k]-=v);F_.q.push({rid:r.id,left:r.t,total:r.t});toast('Crafting '+ITEMS[r.out].n);renderSheet()},
 ...ACT_TRIBE,...ACT_TREATY,...ACT_TRIBE3,...ACT_NB,...ACT_BREED,...ACT_DEF,...ACT_CHAT};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;const f=ACT[b.dataset.act];if(f)f(b.dataset)});
document.addEventListener('change',e=>{const b=e.target.closest('[data-chg]');if(!b)return;const f=ACT[b.dataset.chg];if(f)f(b.dataset,b.type==='checkbox'?b.checked:b.value)});
function reveal(k,e){const o=$('#overlay');o.innerHTML=`<div class="hint" style="margin-bottom:8px">The blanket moves… eyes are opening…</div><div class="unveil">${cat(k,170)}</div><div style="font-weight:900;font-size:18px;margin-top:8px">${e.src==='rescue'?'A rescued kitten!':'A new kitten!'}${e.mut?` ✨ ${e.mut}`:''}</div><div style="margin:8px 0">${stat3(k)}</div><div class="hint">Level ${lvl(k)} · ${rarityOf(k)||'common looks'}<br>It will walk to the kitchen bowls and grow up.</div><button class="btn green" style="margin-top:12px" data-act="ok">Awesome</button>`;o.classList.add('show')}
/* ---------- refresh / tick / loop ---------- */
function refreshAll(){sync();calcVis();renderHud();renderSheet();dots();if(S.tab==='tribe')renderTribePage();if(S.tab==='chat')renderChatPage()}
function dots(){$('#dNest').style.display=S.eggs.some(e=>e&&e.left<=0)||S.kittens.some(k=>k.fainted)?'block':'none';$('#dWorld').style.display=W.raid||S.hatk?'block':'none';$('#dTribe').style.display=(W.raid||unreadT()>0)?'block':'none';$('#dChat').style.display=chUnread()>0?'block':'none'}
let tickN=0;
function tick1s(){tickN++;let ch=false;
 S.eggs.forEach(e=>{if(e&&e.left>0){e.left--;if(e.left===0){toast('🧺 A litter’s eyes just opened! Tap the basket');ch=true}}});
 S.nests.forEach((n,i)=>{if(!n)return;n.left=Math.max(0,n.left-1);if(n.left<=0){const lim=baskets().length,f=S.eggs.findIndex((x,j)=>!x&&j<lim);if(f>=0){finishParents(n);const T=hatchTime(lvl(n.child))+8;S.eggs[f]={stats:n.child,genes:n.cos.g,left:T,total:T,src:'bred',mut:n.mut,grp:n.grp};S.nests[i]=null;toast('🧺 Newborns arrived in a nursery basket. Eyes still closed…');ch=true}else if(tickN%20===0)toast(lim?'Nursery baskets are full: open a litter':'No Nursery room: build one to receive litters')}});
 const babies=S.kittens.filter(k=>k.stage==='baby'),kitchen=hCells('KIT').length>0;
 if(babies.length&&kitchen&&S.tuna>=1){babies.forEach(k=>{k.growth=Math.min(100,k.growth+100/growTime(lvl(k)));S.foodAcc+=.3;if(k.growth>=100){k.stage='adult';k.cur=k.hp;toast(`🎉 ${k.name} grew up! Lv ${lvl(k)}`);ch=true}});const eat=Math.floor(S.foodAcc);S.foodAcc-=eat;S.tuna=Math.max(0,S.tuna-eat)}else if(babies.length&&!kitchen&&tickN%25===0)toast('🍼 Babies need a Kitchen to eat: build one');
 S.kittens.forEach(k=>{if(!k.job&&!k.fainted&&k.stage==='adult'&&k.cur<k.hp)k.cur=Math.min(k.hp,k.cur+k.hp*.05)});
 if(S.buffs.tonic>0)S.buffs.tonic--;S.kittens.forEach(k=>{if(k.cd>0)k.cd--});if(tickAuto())ch=true;
 S.fact.q.forEach(q=>q.left--);const done=S.fact.q.filter(q=>q.left<=0);if(done.length){done.forEach(q=>{const r=RECIPES.find(x=>x.id===q.rid);addItem(r.out,r.n);toast(`🏭 Crafted ${ITEMS[r.out].i} ${ITEMS[r.out].n} ×${r.n}`)});S.fact.q=S.fact.q.filter(q=>q.left>0);ch=true}
 tickSignals();tickTreaties();tickDefense(tickN);tickVotes(tickN);tickTribe(tickN);tickChat(tickN);if(tickN%150===70)startRaid();if(tickN%30===0&&S.tribe.in&&!AWAY()&&MYT.structs.some(s=>s.type==='mine'&&!s.cut))S.tribe.tre.wood+=ri(8,20);
 sync();if(ch)refreshAll();else{if(S.sheet&&['egg','nestinfo','factory'].includes(S.sheet.type))renderSheet();if(S.tab==='world'){renderUbar();if(!W.tc&&W.selId)renderDock()}}dots()}
function drawMini(){const m=$('#mini');if(S.tab!=='world'||!W.ground)return;const g=m.getContext('2d'),kx=132/WW,ky=92/WH;g.clearRect(0,0,132,92);g.drawImage(W.ground,0,0,132,92);g.drawImage(TERR.c,0,0,132,92);
 W.enemies.forEach(e=>{if(!e.dead&&!e.fort){g.fillStyle=e.boss?'#ff4a9a':'#ff6b7d';g.fillRect(e.x*kx-1,e.y*ky-1,e.boss?4:2,e.boss?4:2)}});W.forts.forEach(f=>{g.fillStyle='#ffc857';g.fillRect(f.x*kx-2,f.y*ky-2,4,4)});W.blk.forEach(b=>{if(!b.cleared){g.fillStyle='#ff9a4a';g.fillRect(b.x*kx-2,b.y*ky-2,4,4)}});
 S.pings.forEach(p=>{g.fillStyle=PINGS[p.type].c;g.beginPath();g.arc(p.x*kx,p.y*ky,3,0,TAU);g.fill()});g.fillStyle='#fff';g.fillRect(S.home.x*kx-2,S.home.y*ky-2,4,4);W.units.forEach(u=>{g.fillStyle='#ff8fc0';g.fillRect(u.x*kx-1.5,u.y*ky-1.5,3,3)});if(W.raid)W.raid.raiders.forEach(r=>{g.fillStyle='#f33';g.fillRect(r.x*kx-1,r.y*ky-1,3,3)});
 g.strokeStyle='#fff';g.lineWidth=1.2;g.beginPath();[[0,0],[VW,0],[VW,VH],[0,VH]].forEach((c,i)=>{const w=toWorld(c[0],c[1]);i?g.lineTo(w.x*kx,w.y*ky):g.moveTo(w.x*kx,w.y*ky)});g.closePath();g.stroke()}
$('#mini').addEventListener('pointerdown',e=>{const r=e.currentTarget.getBoundingClientRect();focus((e.clientX-r.left)/r.width*WW,(e.clientY-r.top)/r.height*WH)});
let tt=0,acc=0,miniT=0;
function step(dt,draw=true){tt+=dt;acc+=dt;while(acc>=1){acc-=1;tick1s()}stepCam(dt);if(S.tab==='nest')SC.house.update(dt);updateWorld(dt);
 if(draw&&scene&&(S.tab==='nest'||S.tab==='world')){scene.draw(tt,dt);miniT+=dt;if(miniT>.25){miniT=0;drawMini()}}}
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;step(dt);requestAnimationFrame(loop)}
window.__step=sec=>{for(let i=0;i<sec*20;i++)step(.05,false)};
/* ---------- init ---------- */
(function init(){withSeed(777,()=>initWorld());const AUTO=offlineAuto(3);S.eggs.forEach(e=>{if(e&&e.src==='plunder')e.src='rescue'});
 S.kittens.forEach(k=>{if(k.job==='nest')return;if(k.fainted){k.room=0;return}placeCat(k,k.stage==='baby'?'KIT':rnd(['LIV','LIV','LIV','KIT','HALL','BED','PLAY','VET','WARD']))});
 S.kittens.filter(k=>k.stage==='adult'&&!k.fainted&&!k.job).sort((a,b)=>lvl(b)-lvl(a)).slice(0,3).forEach(k=>summon(k));
 S.house.cells.forEach(()=>0);SC.house.W=HW;SC.house.H=HH;SC.world.W=WW;SC.world.H=WH;resize();setScene('house');S.dress=(S.kittens.find(k=>k.fav)||S.kittens[0]).id;
 addMark('Fishing spot',2000,3990,false);S.marks[0].shared=false;notify({ico:'⚠️',tribe:true,txt:'Claw Clan scouts spotted near the east wall',x:MYT.x+400,y:MYT.y-100});notify({ico:'🎉',tribe:true,txt:'NyaNya joined the tribe',x:MYT.x,y:MYT.y,read:true});
 setTimeout(()=>{const o=$('#overlay');o.innerHTML=`<div style="font-size:42px">🌙</div><h2 style="margin:6px 0">Welcome back!</h2><div class="hint" style="margin-bottom:10px">You were away 6 h. Everything kept going until your population cap, and the Crazy Cat Lady kept the bowls full.</div><div class="card" style="text-align:left;width:100%"><div class="hint">• A litter is waiting in the nursery: eyes open!</div><div class="hint">• 2 babies grew up · 1 breeding finished</div>${AUTO.n?`<div class="hint">• 🔁 Auto breeding collected <b>${AUTO.n} kittens</b> (${AUTO.txt}) · ${AUTO.best}</div>`:''}<div class="hint">• Your 3 summoned kittens gathered +180 🐟</div><div class="hint">• The tribe base repelled 1 raid</div></div><button class="btn green" data-act="ok">Collect</button>`;o.classList.add('show')},500)})();
