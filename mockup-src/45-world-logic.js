/* ================= WORLD logic: units, orders, combat, raids ================= */
const W={ground:null,enemies:[],forts:[],nodes:[],blk:[],picks:[],units:[],others:[],fx:[],engs:[],raid:null,lady:null,tc:null,selId:null,mode:'near',autoT:0,place:null,tipOff:false,treeMode:0};
const nUnits=()=>W.units.length;
const BASE=140;
const EN=id=>W.enemies.find(e=>e.id===id),NODE=id=>W.nodes.find(n=>n.id===id),BLKS=id=>W.blk.find(b=>b.id===id),PICK=id=>W.picks.find(p=>p.id===id),UN=id=>W.units.find(u=>u.id===id);
const ENAME={dog:'Stray dog',rac:'Raccoon',crow:'Crow',rat:'Sewer rat',off:'Animal Control'};
function mkEnemy(kind,x,y,lvl,o={}){const hp=o.hp||enemyHp(lvl);return{id:uid(),kind,x,y,hx:x,hy:y,lvl,max:hp,hp,atk:o.atk||enemyAtk(lvl),aggro:kind==='crow'?135:kind==='rat'?95:o.boss?190:118,face:1,wx:x,wy:y,wt:rf(0,3),hit:0,eng:null,dead:false,respawn:0,t:rf(0,6),...o}}
function initWorld(){buildLayout();buildTerrLayer();
 W.nodes=NODES.map(n=>({...n,max:n.amt}));W.blk=BLK.map(b=>({...b,cleared:false,working:false,prog:0,need:7}));
 ENEMY0.forEach(e=>W.enemies.push(mkEnemy(e[0],e[1],e[2],e[3])));
 FORTS.forEach(f=>{const F_={id:f.id,x:f.x,y:f.y,lvl:f.lvl,defs:[],reset:0,cool:0,rare:Math.random()<.6};for(let i=0;i<f.n;i++){const a=Math.PI*(.2+.6*i/Math.max(1,f.n-1)),L=Math.round(f.lvl*rf(.85,1.15)),e=mkEnemy(rnd(['dog','rac','rat','dog']),f.x+Math.cos(a)*80,f.y+20+Math.sin(a)*70,L,{fort:F_,aggro:130});F_.defs.push(e);W.enemies.push(e)}W.forts.push(F_)});
 W.enemies.push(mkEnemy('off',3220,500,150,{boss:true,hp:2400,atk:60,aggro:200}));
 OTHERS.forEach((o,i)=>{const t=TRIBES.find(x=>x.id===o.t);W.others.push({i,n:o.n,t:o.t,hx:o.x,hy:o.y+20,x:o.x+rf(-40,40),y:o.y+30,tx:o.x,ty:o.y+30,wt:rf(0,4),k:mk(10,1,1),rel:t?t.rel:'neutral',c:t?t.c:'#c9c9d8'})});
 updateCost()}
function updateCost(){gC.fill(0);W.enemies.forEach(e=>{if(e.dead)return;const r=Math.ceil(e.aggro/CS)+1;for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const cx=Math.floor(e.x/CS)+dx,cy=Math.floor(e.y/CS)+dy;if(cx<0||cy<0||cx>=GW||cy>=GH)continue;if(hyp(cx*CS+20-e.x,cy*CS+20-e.y)<e.aggro)gC[cx+cy*GW]=6}})}
const unitSpeed=k=>BASE/(1-speedCut(k))*(S.buffs.tonic>0?1.5:1);
const isFree=u=>!u.eng&&(!u.order||u.order.type==='move');
function summon(k){if(W.units.length>=INC[S.inc].summon)return false;const gt=gate();k.job='world';const u={id:k.id,x:gt.x+rf(-50,50),y:gt.y+rf(0,30),state:'idle',order:null,queue:[],path:null,pi:0,speed:unitSpeed(k),face:1,carry:0,t:rf(0,6),wt:0,eng:null,resume:null};W.units.push(u);S.sel=S.sel.filter(i=>i!==k.id);return true}
function removeUnit(u){const i=W.units.indexOf(u);if(i>=0)W.units.splice(i,1);if(W.selId===u.id)W.selId=null;if(u.eng){u.eng.units=u.eng.units.filter(x=>x!==u);u.eng=null}}
/* ---------- orders ---------- */
function orderPoint(o){switch(o.type){case'move':return{x:o.x,y:o.y};case'attack':{const e=EN(o.eid);return e&&!e.dead?{x:e.x,y:e.y}:null}case'gather':{const n=NODE(o.nid);return{x:n.ax,y:n.ay}}case'clear':{const b=BLKS(o.bid);return b.cleared?null:{x:b.ax,y:b.ay}}case'pickup':{const p=PICK(o.pid);return p?{x:p.x,y:p.y}:null}default:return gate()}}
function advance(u){u.order=u.queue.shift()||null;u.carry=u.order&&(u.order.type==='gather'||u.order.type==='deposit')?u.carry:0;if(u.order)beginOrder(u);else{u.state='idle';u.path=null}}
function beginOrder(u){const pt=orderPoint(u.order);if(!pt){advance(u);return}const p=findPath(u.x,u.y,pt.x,pt.y);if(!p){toast(`${K(u.id).name} can't reach that`);advance(u);return}u.path=p;u.pi=0;u.state='move'}
function follow(u,dt){const p=u.path&&u.path[u.pi];if(!p)return true;const dx=p.x-u.x,dy=p.y-u.y,d=hyp(dx,dy),st=u.speed*dt;if(d<=st){u.x=p.x;u.y=p.y;u.pi++;return u.pi>=u.path.length}u.x+=dx/d*st;u.y+=dy/d*st;u.face=dx>=0?1:-1;return false}
function dropItems(table,chance,n=1){let txt='';if(Math.random()<chance){const id=rnd(table),q=ri(1,n);if(addItem(id,q))txt=` +${q}${ITEMS[id].i}`}return txt}
function arrive(u){const o=u.order;if(!o){u.state='idle';return}
 switch(o.type){
  case'gather':u.state='work';u.wt=0;break;
  case'clear':{const b=BLKS(o.bid);if(b.cleared){advance(u);break}if(!b.working){if(!spend(b.cost)){advance(u);break}b.working=true;b.prog=0}u.state='work';break}
  case'pickup':collectPick(u,o.pid);advance(u);break;
  case'recall':{const k=K(u.id);k.job=null;k.fainted=k.cur<=0;placeCat(k,'HALL');removeUnit(u);calcVis();refreshAll();break}
  case'deposit':{const n=NODE(o.nid),g=Math.floor(u.carry);S[o.res]+=g;const extra=dropItems(NODE_DROP[o.res],.5,2);if(g)floatTxt(W.fx,u.x,u.y-40,`+${g} ${({tuna:'🐟',wood:'🪵',gem:'💎',bone:'🦴'})[o.res]}${extra}`,'#9ff0c8');u.carry=0;sync();
   if(o.repeat&&n.amt>1){u.order={type:'gather',nid:n.id,repeat:true};beginOrder(u)}else advance(u);break}
  default:advance(u)}}
function collectPick(u,pid){const p=PICK(pid);if(!p)return;const lim=baskets().length,i=S.eggs.findIndex((e,j)=>!e&&j<lim);
 if(i<0){if(!p.warn||performance.now()-p.warn>4000){toast(lim?'Nursery baskets are full: open a litter first':'You need a Nursery room for rescued litters');p.warn=performance.now()}return false}
 const L=p.stats.hp/10+p.stats.atk+p.stats.spd,T=hatchTime(L)+10;S.eggs[i]={stats:p.stats,genes:p.genes,left:T,total:T,src:'rescue'};W.picks.splice(W.picks.indexOf(p),1);floatTxt(W.fx,u.x,u.y-50,'📦 rescued!','#ffd166');toast('Rescue carrier delivered to a nursery basket');notify({ico:'📦',txt:'Rescued a mystery litter from a nest raid',x:u.x,y:u.y});refreshAll();return true}
function workUnit(u,dt){const o=u.order;if(!o){u.state='idle';return}
 if(o.type==='gather'){const n=NODE(o.nid),k=K(u.id);u.wt+=dt;if(u.wt>=1){u.wt-=1;const g=Math.min((1.5+k.hp/80)*FACT_[n.res]*(S.tribe.in?1.1:1),n.amt);n.amt-=g;u.carry+=g}
  const cap=(20+k.hp/10)*FACT_[n.res];if(u.carry>=Math.max(1,cap)||n.amt<=.5){if(u.carry<1&&n.amt<=.5){toast(n.n+' is empty for now');advance(u);return}u.order={type:'deposit',res:n.res,nid:n.id,repeat:o.repeat};u.state='move';u.path=findPath(u.x,u.y,gate().x,gate().y)||[gate()];u.pi=0}}
 else if(o.type==='clear'){const b=BLKS(o.bid);if(b.cleared){advance(u);return}b.prog+=dt}}
function clearBlocker(b){b.cleared=true;b.working=false;markRect(gB,b.rect[0],b.rect[1],b.rect[2],b.rect[3],0,4);if(b.k==='bridge')markRect(gS,b.rect[0],b.rect[1],b.rect[2],b.rect[3],0,0);toast(`${b.n} cleared! New path opened`);updateCost();W.units.forEach(u=>{if(u.order&&u.order.type==='clear'&&u.order.bid===b.id)advance(u)});if(W.tc)openTarget(W.tc)}
function recall(u){u.queue=[];if(u.eng){u.eng.units=u.eng.units.filter(x=>x!==u);u.eng=null}u.order={type:'recall'};beginOrder(u)}
/* ---------- combat ---------- */
function aggroCheck(u){if(u.eng||(u.order&&u.order.type==='recall'))return;for(const e of W.enemies){if(e.dead)continue;if(hyp(e.x-u.x,e.y-u.y)<e.aggro){engage(e,u);return}}}
function engage(e,u){let eng=e.eng;if(!eng){const ens=e.fort?e.fort.defs.filter(d=>!d.dead):[e];eng={enemies:ens,units:[],t:0};ens.forEach(x=>{x.eng=eng});W.engs.push(eng)}
 W.units.forEach(v=>{if(!v.eng&&hyp(v.x-e.x,v.y-e.y)<200&&!(v.order&&v.order.type==='recall'))join(eng,v)});join(eng,u);
 if(e.boss&&S.ladyOn&&!W.lady)W.lady={x:e.x-300,y:e.y+120,t:0,phase:0,say:'Not my babies, you brute!'}}
function join(eng,u){if(u.eng)return;u.eng=eng;u.resume={order:u.order};u.state='fight';eng.units.push(u)}
function combatTick(eng){const us=eng.units.filter(u=>K(u.id)&&K(u.id).cur>0),es=eng.enemies.filter(e=>!e.dead);
 let dmg=us.reduce((s,u)=>s+Math.max(1,K(u.id).atk),0);if(eng.enemies[0].boss&&W.lady)dmg+=24;
 for(const e of es){if(dmg<=0)break;const h=Math.min(e.hp,dmg);e.hp-=h;dmg-=h;e.hit=.25;floatTxt(W.fx,e.x+rf(-18,18),e.y-60,'-'+Math.round(h),'#fff');if(e.fort)e.fort.reset=90;if(e.boss)e.reset=120;if(e.hp<=0){e.dead=true;e.eng=null;e.respawn=e.fort?9999:e.boss?150:45;winLoot(e)}}
 const alive=es.filter(e=>!e.dead);
 alive.forEach(e=>{if(!us.length)return;const u=us[ri(0,us.length-1)],k=K(u.id),h=Math.max(1,Math.round(e.atk*rf(.8,1.2)));k.cur-=h;u.hurt=.25;floatTxt(W.fx,u.x+rf(-10,10),u.y-50,'-'+h,'#ff8a8a')});
 us.filter(u=>K(u.id).cur<=0).forEach(u=>{const k=K(u.id);k.cur=0;k.fainted=true;k.job=null;toast(`💤 ${k.name} fainted and was carried to the vet`);removeUnit(u);calcVis()});
 if(!alive.length){releaseEng(eng);if(eng.enemies[0].fort&&eng.enemies.every(e=>e.dead))fortCleared(eng.enemies[0].fort);if(eng.enemies[0].boss)bossDown()}
 else if(!eng.units.length){alive.forEach(e=>e.eng=null);W.engs.splice(W.engs.indexOf(eng),1);if(W.lady)W.lady=null}
 refreshAll()}
function releaseEng(eng){W.engs.splice(W.engs.indexOf(eng),1);const us=eng.units.slice();eng.units=[];us.forEach(u=>{u.eng=null;u.state='idle';const o=u.resume&&u.resume.order;u.hurt=0;if(o&&!(o.type==='attack'&&(!EN(o.eid)||EN(o.eid).dead))){u.order=o;beginOrder(u)}else advance(u)});if(W.lady)W.lady.phase=2}
function winLoot(e){const t=Math.round(e.lvl*3.2),b=ri(1,3)+Math.floor(e.lvl/25);S.tuna+=t;S.bone+=b;if(Math.random()<.35)S.wood+=ri(5,20);const x=dropItems(EDROP[e.kind],.55,2);floatTxt(W.fx,e.x,e.y-70,`+${t}🐟 +${b}🦴${x}`,'#9ff0c8')}
function fortCleared(f){f.cool=90;const L=f.defs.reduce((s,d)=>s+d.lvl,0)/f.defs.length;W.picks.push({id:uid(),x:f.x,y:f.y+60,stats:{hp:Math.round(L*2.2/10)*10,atk:Math.round(L*.35),spd:Math.round(L*.2)},genes:randGenes(f.rare),rare:f.rare});toast('📦 Nest cleared! A rescue carrier dropped: walk a kitten onto it')}
function bossDown(){const o=$('#overlay');o.innerHTML=`<div class="burst" style="font-size:54px">🚐💥</div><h2 style="margin:6px 0">Animal Control defeated!</h2><div class="hint" style="margin-bottom:8px">The Crazy Cat Lady cheers and hugs her purse.<br>Next zone unlocked · mutation cap raised.</div><button class="btn green" data-act="ok">Purrfect</button>`;o.classList.add('show');S.gem+=6;S.bone+=60;sync()}
/* ---------- target card & route preview ---------- */
function usersFor(mode,pt){const free=W.units.filter(isFree);if(mode==='sel'){const u=UN(W.selId);return u?[u]:[]}if(mode==='all')return free;if(!free.length)return[];free.sort((a,b)=>hyp(a.x-pt.x,a.y-pt.y)-hyp(b.x-pt.x,b.y-pt.y));return[free[0]]}
function tcPoint(tc){if(tc.kind==='ground')return{x:tc.x,y:tc.y};if(tc.kind==='node'||tc.kind==='blk')return{x:tc.ref.ax,y:tc.ref.ay};return{x:tc.ref.x,y:tc.ref.y}}
function openTarget(tc){tc.mode=tc.mode||W.mode;const pt=tcPoint(tc);tc.pt=pt;const us=usersFor(tc.mode,pt);tc.users=us;tc.path=null;tc.blockedBy=null;tc.eta=0;tc.len=0;tc.danger=false;tc.pred=null;
 if(us.length){const u=us[0],p=findPath(u.x,u.y,pt.x,pt.y);if(p){tc.path=p;tc.len=pathLen(u.x,u.y,p);tc.eta=tc.len/(us.reduce((s,x)=>s+unitSpeed(K(x.id)),0)/us.length);
   let x=u.x,y=u.y;for(const q of p){const n=Math.ceil(hyp(q.x-x,q.y-y)/20);for(let i=0;i<=n;i++){const t=n?i/n:0,sx=x+(q.x-x)*t,sy=y+(q.y-y)*t;if(W.enemies.some(e=>!e.dead&&e!==tc.ref&&!(tc.ref&&tc.ref.fort&&e.fort===tc.ref.fort)&&hyp(e.x-sx,e.y-sy)<e.aggro))tc.danger=true}x=q.x;y=q.y}}
  else{const p2=findPath(u.x,u.y,pt.x,pt.y,true);if(p2){let x=u.x,y=u.y;outer:for(const q of p2){const n=Math.ceil(hyp(q.x-x,q.y-y)/12);for(let i=0;i<=n;i++){const t=n?i/n:0,sx=x+(q.x-x)*t,sy=y+(q.y-y)*t;const b=W.blk.find(b=>!b.cleared&&sx>b.rect[0]-10&&sx<b.rect[0]+b.rect[2]+10&&sy>b.rect[1]-10&&sy<b.rect[1]+b.rect[3]+10);if(b){tc.blockedBy=b;break outer}}x=q.x;y=q.y}}}}
 if(tc.kind==='enemy'&&us.length){const es=tc.ref.fort?tc.ref.fort.defs.filter(d=>!d.dead):[tc.ref];tc.pred=sim(us.map(x=>({hp:K(x.id).cur,atk:K(x.id).atk,spd:K(x.id).spd})),es.map(e=>({hp:e.hp,max:e.max,atk:e.atk})));const tot=es.reduce((s,e)=>s+e.max,0),left=tc.pred.defs.reduce((s,d)=>s+Math.max(0,d.hp),0);tc.pred.dealt=Math.round((1-left/tot)*100)}
 W.tc=tc;renderDock()}
function orderFromTc(tc){switch(tc.kind){case'ground':return{type:'move',x:tc.pt.x,y:tc.pt.y};case'enemy':return{type:'attack',eid:tc.ref.id};case'node':return{type:'gather',nid:tc.ref.id,repeat:tc.repeat!==false};case'blk':return{type:'clear',bid:tc.ref.id};case'pick':return{type:'pickup',pid:tc.ref.id}}}
function issue(queue,clearFirst){const tc=W.tc;if(!tc||!tc.users.length)return;const o=orderFromTc(tc),us=tc.users,gs=us.reduce((s,x)=>s+unitSpeed(K(x.id)),0)/us.length;
 us.forEach(u=>{u.speed=gs;if(clearFirst){u.queue=[o];u.order={type:'clear',bid:clearFirst.id};beginOrder(u);return}
  if(queue&&u.order){u.queue.push(o)}else{u.queue=[];if(u.eng){u.eng.units=u.eng.units.filter(x=>x!==u);u.eng=null}u.order=o;beginOrder(u)}});
 const n=us.length;toast(queue?`Queued for ${n} kitten${n>1?'s':''}`:`${n} kitten${n>1?'s':''} on the way · ETA ${mmss(tc.eta)}`);W.tc=null;renderDock();renderUbar()}
/* ---------- update ---------- */
function updateWorld(dt){
 W.units.slice().forEach(u=>{const k=K(u.id);if(!k){removeUnit(u);return}u.t+=dt;u.hurt=Math.max(0,(u.hurt||0)-dt);
  if(u.state==='move'){const done=follow(u,dt);aggroCheck(u);W.picks.forEach(p=>{if(u.eng)return;if(hyp(p.x-u.x,p.y-u.y)<30)collectPick(u,p.id)});if(done&&!u.eng)arrive(u)}else if(u.state==='work')workUnit(u,dt)});
 W.blk.forEach(b=>{if(b.working&&!b.cleared&&b.prog>=b.need)clearBlocker(b)});
 W.engs.slice().forEach(e=>{e.t+=dt;if(e.t>=.75){e.t-=.75;combatTick(e)}});
 W.enemies.forEach(e=>{e.t+=dt;e.hit=Math.max(0,e.hit-dt);if(e.dead){if(!e.fort){e.respawn-=dt;if(e.respawn<=0){e.dead=false;e.hp=e.max;e.x=e.hx;e.y=e.hy;updateCost()}}return}
  if(!e.eng){if(!e.fort&&!e.boss&&e.hp<e.max)e.hp=Math.min(e.max,e.hp+e.max*.03*dt);e.wt-=dt;if(e.wt<=0){e.wt=rf(2,6);e.wx=e.hx+rf(-50,50);e.wy=e.hy+rf(-30,30)}const dx=e.wx-e.x,dy=e.wy-e.y,d=hyp(dx,dy);if(d>3){const st=(e.kind==='crow'?46:30)*dt;e.x+=dx/d*st;e.y+=dy/d*st;e.face=dx>=0?1:-1}}else{const t=e.eng.units[0];if(t)e.face=t.x>=e.x?1:-1}});
 W.forts.forEach(f=>{if(f.reset>0&&!f.defs.some(d=>d.eng)){f.reset-=dt;if(f.reset<=0&&f.defs.some(d=>!d.dead))f.defs.forEach(d=>{if(!d.dead)d.hp=d.max})}if(f.cool>0){f.cool-=dt;if(f.cool<=0){f.defs.forEach(d=>{d.dead=false;d.hp=d.max;d.x=d.hx;d.y=d.hy});updateCost()}}});
 const boss=W.enemies.find(e=>e.boss);if(boss&&!boss.dead&&boss.reset>0&&!boss.eng){boss.reset-=dt;if(boss.reset<=0)boss.hp=boss.max}if(boss&&boss.dead){boss.respawn-=dt;if(boss.respawn<=0){boss.dead=false;boss.hp=boss.max}}
 W.nodes.forEach(n=>{if(n.amt<n.max)n.amt=Math.min(n.max,n.amt+n.max*.004*dt)});
 W.others.forEach(o=>{o.wt-=dt;if(o.wt<=0){o.wt=rf(3,8);o.tx=o.hx+rf(-130,130);o.ty=o.hy+rf(-40,70)}const dx=o.tx-o.x,dy=o.ty-o.y,d=hyp(dx,dy);if(d>3){o.x+=dx/d*34*dt;o.y+=dy/d*34*dt;o.face=dx>=0?1:-1;o.bob=(o.bob||0)+dt*9}else o.bob=0});
 if(W.lady){const L=W.lady,b=W.enemies.find(e=>e.boss);L.t+=dt;if(L.phase===0){const dx=b.x-110-L.x,dy=b.y+40-L.y,d=hyp(dx,dy);if(d>6){L.x+=dx/d*150*dt;L.y+=dy/d*150*dt}else{L.phase=1;L.t=0}}else if(L.phase===1){if(L.t>1.2){L.t=0;floatTxt(W.fx,b.x,b.y-110,'👜 BONK!','#ffd166');b.hit=.3}}else{L.x-=140*dt;if(L.t>3||L.x<b.x-420)W.lady=null}}
 if(W.raid)updateRaid(dt);
 if(S.auto){W.autoT-=dt;if(W.autoT<=0){W.autoT=1.6;autoHunt()}}}
function autoHunt(){const free=W.units.filter(u=>isFree(u)&&K(u.id));if(!free.length)return;
 free.forEach(u=>{const k=K(u.id);if(k.cur<k.hp*.35&&!(u.order&&u.order.type==='recall'))recall(u)});
 const ready=free.filter(u=>K(u.id).cur>=K(u.id).hp*.35&&!(u.order&&u.order.type==='recall'));if(!ready.length)return;
 const c=ready[0],cands=W.enemies.filter(e=>!e.dead&&!e.boss&&!e.fort).sort((a,b)=>hyp(a.x-c.x,a.y-c.y)-hyp(b.x-c.x,b.y-c.y)).slice(0,6);
 for(const e of cands){const r=sim(ready.map(u=>({hp:K(u.id).cur,atk:K(u.id).atk,spd:K(u.id).spd})),[{hp:e.hp,max:e.max,atk:e.atk}]);if(r.win&&r.dead===0){const gs=ready.reduce((s,x)=>s+unitSpeed(K(x.id)),0)/ready.length;ready.forEach(u=>{u.speed=gs;u.queue=[];u.order={type:'attack',eid:e.id};beginOrder(u)});return}}
 if(!W.autoWarn||performance.now()-W.autoWarn>9000){W.autoWarn=performance.now();toast('🎯 Auto-hunt: no safe target for this squad')}}
/* ---------- raids on my tribe base ---------- */
const MYT=TRIBES[0];
function tribeDefense(){let d=60;MYT.structs.forEach(s=>{if(s.cut||s.hurt)return;d+={wall:14,cata:38+(S.tribe.ammo>0?12:0),buff:20,tower:10}[s.type]||0});W.units.forEach(u=>{if(hyp(u.x-MYT.x,u.y-MYT.y)<HQR){const k=K(u.id);d+=Math.round(k.atk*2+k.hp/20)}});return Math.round(d*(S.tribe.hqHp<50?.6:1))+allyDef()}
function startRaid(){if(W.raid||!S.tribe.in||AWAY())return;const wt=(S.tribe.war||[]).map(id=>TRIBES.find(t=>t.id===id)).filter(Boolean);if(!wt.length)return;const cc=rnd(wt);W.raid={t:0,state:'march',power:ri(90,230),raiders:[0,1,2].map(i=>({x:cc.x+rf(-40,40),y:cc.y+rf(-20,60),k:mk(30,5,20,{name:'Raider'})})),proj:[],fire:0,from:cc.n};
 toast(`⚠ ${cc.n} is raiding your tribe base!`);notify({ico:'⚠️',tribe:true,txt:`${cc.n} raid incoming (power ${W.raid.power})`,x:MYT.x,y:MYT.y});warMsg(`⚠ ${cc.n} raid incoming (power ${W.raid.power})`);refreshAll()}
function updateRaid(dt){const R=W.raid;R.t+=dt;
 if(R.state==='march'){let arr=true;R.raiders.forEach((r,i)=>{const dx=MYT.x+(i-1)*30-r.x,dy=MYT.y+120-r.y,d=hyp(dx,dy);if(d>12){r.x+=dx/d*260*dt;r.y+=dy/d*260*dt;r.face=dx>=0?1:-1;arr=false}});
  R.fire-=dt;if(R.fire<=0&&MYT.structs.some(s=>s.type==='cata'&&!s.cut)&&R.raiders.some(r=>hyp(r.x-MYT.x,r.y-MYT.y)<520)){R.fire=1.1;const r=rnd(R.raiders),c=MYT.structs.find(s=>s.type==='cata'&&!s.cut);R.proj.push({x:c.x,y:c.y,tx:r.x,ty:r.y,t:0})}
  if(arr){R.state='fight';R.t=0;if(allyDef())tNote('🤝','Allied defenders joined the fight (+'+allyDef()+' defense)',MYT.x,MYT.y)}}
 else{R.proj=[];if(R.t>5){const d=tribeDefense(),ok=d>=R.power;
   if(ok){S.tribe.pts+=25;if(S.tribe.ammo>0)S.tribe.ammo=Math.max(0,S.tribe.ammo-2);toast(`🛡 Raid repelled! (defense ${d} vs ${R.power}) +25 war points`);notify({ico:'🛡',tribe:true,txt:`Raid repelled (defense ${d} vs ${R.power})`,x:MYT.x,y:MYT.y});warMsg(`🛡 Raid repelled (defense ${d} vs ${R.power})`)}
   else{S.tribe.hqHp=Math.max(0,S.tribe.hqHp-20);const l=Math.round(S.tuna*.08);S.tuna-=l;let lost='';const tw=MYT.structs.filter(s=>s.type==='tower').sort((a,b)=>hyp(b.x-MYT.x,b.y-MYT.y)-hyp(a.x-MYT.x,a.y-MYT.y))[0];
    if(tw&&Math.random()<.6){loseTower(tw);const cut=MYT.structs.filter(s=>s.cut).length;lost=` · tower lost, ${cut} buildings cut off`}
       toast(`💥 Raiders broke through (${R.power} vs ${d}): HQ −20%, −${l} 🐟${lost}`);notify({ico:'💥',tribe:true,txt:`Raiders broke through (${R.power} vs ${d})${lost}`,x:MYT.x,y:MYT.y});warMsg(`💥 Raiders broke through (${R.power} vs ${d})${lost}`);if(S.tribe.hqHp<=0)hqDestroyed(R.from||'Claw Clan')}
   W.raid=null;refreshAll()}}
 R.proj.forEach(p=>{p.t+=dt*1.4});R.proj=R.proj.filter(p=>p.t<1)}
function loseTower(s){const t=MYT;t.structs.splice(t.structs.indexOf(s),1);const i=PROPS.findIndex(p=>p.s===s);if(i>=0)PROPS.splice(i,1);markCircle(gS,s.x,s.y-10,22,0);recomputeTerr(t);buildTerrLayer()}
