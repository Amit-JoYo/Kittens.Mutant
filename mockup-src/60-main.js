/* ================= actions, loop, startup ================= */
const roleScore=(k,r)=>r==='fight'?k.atk*2+k.hp/20+k.spd:r==='gather'?k.hp/4+k.spd:k.spd*3+k.atk;
const ACT={
 nav:d=>{S.tab=d.t;closeSheet();['Nest','World','Tribe'].forEach(n=>$('#n'+n).classList.toggle('on',n.toLowerCase()===d.t));$('#page').style.display=d.t==='tribe'?'block':'none';
   if(d.t!=='tribe')setScene(d.t==='nest'?'house':'world');W.tc=null;W.reloc=false;W.relocPt=null;refreshAll()},
 close:()=>closeSheet(),ok:()=>$('#overlay').classList.remove('show'),
 sheet:d=>{if(d.type==='pick')S.pick={A:null,B:null,i:0};openSheet(d.type)},
 kitten:d=>openSheet('kitten',{id:d.id}),fav:d=>{const k=K(d.id);k.fav=!k.fav;renderSheet()},
 rf:d=>{S.roster.f=d.v;S.roster.lim=40;renderSheet()},rs:d=>{S.roster.s=d.v;renderSheet()},more:()=>{S.roster.lim+=40;renderSheet()},pickSort:d=>{S.pickSort=d.v;renderSheet()},
 cull:()=>{const f=S.kittens.filter(k=>!k.fav&&!k.job&&lvl(k)<=6&&k.stage==='adult');S.bone+=f.reduce((s,k)=>s+Math.max(1,lvl(k)),0);S.kittens=S.kittens.filter(k=>!f.includes(k));toast(`Released ${f.length} kittens`);refreshAll()},
 release:d=>{const k=K(d.id);S.bone+=Math.max(1,lvl(k));S.kittens=S.kittens.filter(x=>x!==k);closeSheet();toast(k.name+' released for bones');refreshAll()},
 revive:d=>{const k=K(d.id);if(spend({tuna:30+lvl(k)})){k.fainted=false;k.cur=Math.round(k.hp*.6);placeCat(k,'LIV');toast(k.name+' revived 💖');refreshAll()}},
 ped:d=>{const i=+d.i,e=S.eggs[i];if(!e)return toast('Empty basket: eggs come from breeding condos and raids');if(e.left>0)return openSheet('egg',{i});
   if(S.kittens.length>=INC[S.inc].pop)return toast('Population full! Release kittens or upgrade the Incubator');
   const k=mk(e.stats.hp,e.stats.atk,e.stats.spd,{genes:e.genes,stage:'baby',growth:0});placeCat(k,'HAT');S.kittens.push(k);S.eggs[i]=null;calcVis();refreshAll();reveal(k,e.src==='plunder')},
 speedEgg:d=>{if(spend({gem:1})){S.eggs[d.i].left=Math.max(0,S.eggs[d.i].left-20);refreshAll()}},speedNest:d=>{if(spend({gem:1})){S.nests[d.i].left=Math.max(0,S.nests[d.i].left-20);refreshAll()}},
 nestTap:d=>{const i=+d.i;if(i>=INC[S.inc].nests)return toast('Locked: upgrade the Incubator to open more condos');if(S.nests[i])openSheet('nestinfo',{i});else{if(S.kittens.length>=INC[S.inc].pop)return toast('Population full');S.pick={A:null,B:null,i};openSheet('pick')}},
 pickParent:d=>{const p=S.pick;if(p.A===d.id)p.A=null;else if(p.B===d.id)p.B=null;else if(!p.A)p.A=d.id;else p.B=d.id;renderSheet()},
 startBreed:()=>{const p=S.pick,A=K(p.A),B=K(p.B);if(!spend({tuna:40}))return;const r=breedStats(A,B,S.mutBoost),g=mixGenes(A,B),T=breedTime(A,B);A.job=B.job='nest';S.nests[p.i]={A:A.id,B:B.id,left:T,total:T,child:r.c,mut:r.mut,cos:g};calcVis();closeSheet();refreshAll();toast('Breeding started 💞 (the pair moved into the condo)')},
 upgInc:()=>{const N=INC[S.inc+1];if(spend({gem:N.cost})){S.inc++;refreshAll();toast('Incubator upgraded!')}},
 ladyToggle:()=>{S.ladyOn=!S.ladyOn;renderSheet()},raidInfo:()=>toast('Scouting reports and async PvP come later'),
 /* world */
 summonOne:d=>{const k=K(d.id);if(summon(k)){calcVis();closeSheet();toast(k.name+' left the house');refreshAll()}},
 selToggle:d=>{const i=S.sel.indexOf(d.id);if(i>=0)S.sel.splice(i,1);else{if(S.sel.length>=INC[S.inc].summon-W.units.length)return toast('Summon cap reached');S.sel.push(d.id)}renderSheet()},
 autoPick:d=>{const room=INC[S.inc].summon-W.units.length;S.sel=adultsFree().filter(k=>k.cur>=k.hp*.5).sort((a,b)=>roleScore(b,d.v)-roleScore(a,d.v)).slice(0,room).map(k=>k.id);renderSheet()},
 summonGo:()=>{S.sel.forEach(id=>{const k=K(id);if(k)summon(k)});S.sel=[];calcVis();closeSheet();refreshAll()},
 unit:d=>{W.selId=d.id;W.tc=null;const u=UN(d.id);if(u)focus(u.x,u.y);refreshAll()},unitClose:()=>{W.selId=null;renderDock();renderUbar()},unitRecall:()=>{const u=UN(W.selId);if(u){recall(u);refreshAll()}},unitClear:()=>{const u=UN(W.selId);if(u){u.queue=[];renderDock()}},
 tmode:d=>{W.mode=d.v;if(W.tc){W.tc.mode=d.v;openTarget(W.tc)}},go:()=>issue(false),queue:()=>issue(true),clearGo:()=>{const b=W.tc&&W.tc.blockedBy;if(b)issue(false,b)},repeatTog:()=>{W.tc.repeat=W.tc.repeat===false;renderDock()},tcClose:()=>{W.tc=null;renderDock()},tipOff:()=>{W.tipOff=true;renderDock()},
 recallAll:()=>{if(!W.units.length)return toast('No kittens in the world');W.units.slice().forEach(recall);toast('All kittens heading home');refreshAll()},auto:()=>{S.auto=!S.auto;toast(S.auto?'🎯 Auto-hunt on: free kittens hunt safe targets':'Auto-hunt off');renderHud()},
 reloc:()=>{if(W.units.length)return toast('Recall all kittens first to move your home');if(S.homeMoves.left<=0)return toast('No home moves left today (5 per day)');W.reloc=!W.reloc;W.relocPt=null;renderHud()},relocCancel:()=>{W.reloc=false;W.relocPt=null;renderHud()},
 relocGo:()=>{if(!W.relocPt||W.units.length)return;S.home={x:W.relocPt.x,y:W.relocPt.y};S.homeMoves.left--;W.ground=null;W.reloc=false;W.relocPt=null;focus(S.home.x,S.home.y-100);toast('🏠 Home moved. '+S.homeMoves.left+' moves left today');renderHud()},
 /* wardrobe */
 dressUp:d=>{S.dress=d.id;openSheet('wardrobe')},dressNext:()=>{const i=S.kittens.findIndex(k=>k.id===S.dress);S.dress=S.kittens[(i+1)%S.kittens.length].id;renderSheet()},wtab:d=>{S.wtab=d.v;renderSheet()},
 applyW:d=>{const w=S.wardrobe.find(x=>x.id===d.id),k=K(S.dress);k.look=k.look||{};if(w.t==='look')Object.assign(k.look,w.v);else k.look[w.t]=w.v;renderSheet()},lookReset:()=>{K(S.dress).look=null;renderSheet()},
 lkApply:()=>{const k=K(S.dress);k.look=k.look||{};k.look.fur=$('#lkFur').value;k.look.eyes=$('#lkEyes').value;if($('#lkPat').value)k.look.pattern=$('#lkPat').value;if($('#lkAcc').value)k.look.acc=$('#lkAcc').value;S.wtab='make';renderSheet()},
 lkSave:()=>{const v={fur:$('#lkFur').value,eyes:$('#lkEyes').value};if($('#lkPat').value)v.pattern=$('#lkPat').value;if($('#lkAcc').value)v.acc=$('#lkAcc').value;S.wardrobe.push({id:uid(),t:'look',v,n:'My look '+(S.wardrobe.filter(w=>w.t==='look').length+1)});toast('Saved to your wardrobe');S.wtab='look';renderSheet()},
 ...ACT_TRIBE};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;const f=ACT[b.dataset.act];if(f)f(b.dataset)});
function reveal(k,plun){const o=$('#overlay');o.innerHTML=`<div class="burst">${cat(k,170)}</div><div style="font-weight:900;font-size:18px;margin-top:8px">${plun?'Plundered egg hatched!':'A baby kitten hatched!'}</div><div style="margin:8px 0">${stat3(k)}</div><div class="hint">Level ${lvl(k)} · ${rarityOf(k)||'common cosmetics'}<br>It will walk to the kitchen bowls and grow up.</div><button class="btn green" style="margin-top:12px" data-act="ok">Awesome</button>`;o.classList.add('show')}
const _rs=renderSheet;renderSheet=function(){_rs();if(S.sheet&&S.sheet.type==='lady'){const c=$('#ladyc');if(c)c.getContext('2d').drawImage(ladySpr().c,0,0,90,130)}};
/* ---------- refresh / tick / loop ---------- */
function refreshAll(){sync();calcVis();renderHud();renderSheet();dots();if(S.tab==='tribe')renderTribePage()}
function dots(){$('#dNest').style.display=S.eggs.some(e=>e&&e.left<=0)||S.kittens.some(k=>k.fainted)?'block':'none';$('#dWorld').style.display=W.raid?'block':'none';$('#dTribe').style.display=W.raid?'block':'none'}
let tickN=0;
function tick1s(){tickN++;let ch=false;
  S.eggs.forEach(e=>{if(e&&e.left>0){e.left--;if(e.left===0)ch=true}});
  S.nests.forEach((n,i)=>{if(!n)return;n.left=Math.max(0,n.left-1);if(n.left<=0){const f=S.eggs.findIndex(x=>!x);if(f>=0){const A=K(n.A),B=K(n.B);if(A){A.job=null;placeCat(A,'TREE')}if(B){B.job=null;placeCat(B,'TREE')}const L=hatchTime(lvl(n.child));S.eggs[f]={stats:n.child,genes:n.cos.g,left:L,total:L,src:'bred',mut:n.mut};S.nests[i]=null;toast(n.mut?`✨ Mutation ${n.mut}! Egg in the hatchery`:'🥚 New egg in the hatchery');ch=true}}});
  const babies=S.kittens.filter(k=>k.stage==='baby');if(babies.length&&S.tuna>=1){babies.forEach(k=>{k.growth=Math.min(100,k.growth+100/growTime(lvl(k)));S.foodAcc+=.3;if(k.growth>=100){k.stage='adult';k.cur=k.hp;toast(`🎉 ${k.name} grew up! Lv ${lvl(k)}`);ch=true}});const eat=Math.floor(S.foodAcc);S.foodAcc-=eat;S.tuna=Math.max(0,S.tuna-eat)}
  S.kittens.forEach(k=>{if(!k.job&&!k.fainted&&k.stage==='adult'&&k.cur<k.hp)k.cur=Math.min(k.hp,k.cur+k.hp*.05)});
  if(tickN%150===70&&S.tribe.in)startRaid();
  if(tickN%3===0&&S.tribe.in&&S.tribe.built.mine){S.tribe.tre.gem+=0;if(tickN%30===0)S.tribe.tre.wood+=ri(8,20)}
  sync();if(ch)refreshAll();else{if(S.sheet&&['egg','nestinfo'].includes(S.sheet.type))renderSheet();if(S.tab==='world'){renderUbar();if(!W.tc&&W.selId)renderDock()}}dots()}
function drawMini(){const m=$('#mini');if(S.tab!=='world'||!W.ground)return;const g=m.getContext('2d'),kx=132/WW,ky=92/WH;g.clearRect(0,0,132,92);g.drawImage(W.ground,0,0,132,92);
  TRIBES.forEach(t=>{g.fillStyle=t.c;g.beginPath();g.arc(t.x*kx,t.y*ky,t.mine?4:3,0,TAU);g.fill()});W.enemies.forEach(e=>{if(!e.dead&&!e.fort){g.fillStyle=e.boss?'#ff4a9a':'#ff6b7d';g.fillRect(e.x*kx-1,e.y*ky-1,e.boss?4:2,e.boss?4:2)}});W.forts.forEach(f=>{g.fillStyle='#ffc857';g.fillRect(f.x*kx-2,f.y*ky-2,4,4)});W.blk.forEach(b=>{if(!b.cleared){g.fillStyle='#ff9a4a';g.fillRect(b.x*kx-2,b.y*ky-2,4,4)}});
  g.fillStyle='#fff';g.fillRect(S.home.x*kx-2,S.home.y*ky-2,4,4);W.units.forEach(u=>{g.fillStyle='#ff8fc0';g.fillRect(u.x*kx-1.5,u.y*ky-1.5,3,3)});if(W.raid){W.raid.raiders.forEach(r=>{g.fillStyle='#f33';g.fillRect(r.x*kx-1,r.y*ky-1,3,3)})}
  g.strokeStyle='#fff';g.lineWidth=1.2;g.strokeRect((CAM.x-VW/2/CAM.z)*kx,(CAM.y-VH/2/CAM.z)*ky,VW/CAM.z*kx,VH/CAM.z*ky)}
$('#mini').addEventListener('pointerdown',e=>{const r=e.currentTarget.getBoundingClientRect();focus((e.clientX-r.left)/r.width*WW,(e.clientY-r.top)/r.height*WH)});
let tt=0,acc=0,miniT=0;
function step(dt,draw=true){tt+=dt;acc+=dt;while(acc>=1){acc-=1;tick1s()}
  if(S.tab==='nest')SC.house.update(dt);updateWorld(dt);
  if(draw&&scene&&S.tab!=='tribe'){scene.draw(tt,dt);miniT+=dt;if(miniT>.25){miniT=0;drawMini()}}}
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;step(dt);requestAnimationFrame(loop)}
window.__step=(sec)=>{for(let i=0;i<sec*20;i++)step(.05,false)};
/* ---------- init ---------- */
(function init(){initWorld();
  S.kittens.forEach(k=>{if(k.job==='nest')return;if(k.fainted){k.room='VET';return}placeCat(k,k.stage==='baby'?'KIT':rnd(['LIV','LIV','LIV','KIT','HALL','HALL','BED','BATH','VET']))});
  S.kittens.filter(k=>k.stage==='adult'&&!k.fainted&&!k.job).sort((a,b)=>lvl(b)-lvl(a)).slice(0,3).forEach(k=>summon(k));
  SC.house.W=HW;SC.world.W=WW;resize();setScene('house');S.dress=(S.kittens.find(k=>k.fav)||S.kittens[0]).id;
  setTimeout(()=>{const o=$('#overlay');o.innerHTML=`<div style="font-size:42px">🌙</div><h2 style="margin:6px 0">Welcome back!</h2><div class="hint" style="margin-bottom:10px">You were away 6 h. Everything kept going until your population cap, and the Crazy Cat Lady kept the bowls full.</div><div class="card" style="text-align:left;width:100%"><div class="hint">• 3 eggs hatched · 2 babies grew up</div><div class="hint">• 1 breeding finished · 1 plundered egg waiting</div><div class="hint">• Your 3 summoned kittens gathered +180 🐟</div><div class="hint">• The tribe base repelled 1 raid</div></div><button class="btn green" data-act="ok">Collect</button>`;o.classList.add('show')},500)})();
