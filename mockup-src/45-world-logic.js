/* ================= WORLD logic: units, orders, combat, drawing ================= */
const W={ground:null,enemies:[],forts:[],nodes:[],blk:[],picks:[],units:[],others:[],fx:[],engs:[],raid:null,lady:null,tc:null,selId:null,mode:'near',autoT:0,reloc:false,relocPt:null,tipOff:false,bossWon:false};
const nUnits=()=>W.units.length;
const BASE=80;
const EN=id=>W.enemies.find(e=>e.id===id),NODE=id=>W.nodes.find(n=>n.id===id),BLKS=id=>W.blk.find(b=>b.id===id),PICK=id=>W.picks.find(p=>p.id===id),UN=id=>W.units.find(u=>u.id===id);
const ENAME={dog:'Stray dog',rac:'Raccoon',crow:'Crow',rat:'Sewer rat',off:'Animal Control'};
function mkEnemy(kind,x,y,lvl,o={}){const hp=o.hp||enemyHp(lvl);return{id:uid(),kind,x,y,hx:x,hy:y,lvl,max:hp,hp,atk:o.atk||enemyAtk(lvl),aggro:kind==='crow'?135:kind==='rat'?95:o.boss?190:118,face:1,wx:x,wy:y,wt:rf(0,3),hit:0,eng:null,dead:false,respawn:0,t:rf(0,6),...o}}
function initWorld(){buildLayout();
  W.nodes=NODES.map(n=>({...n,max:n.amt}));
  W.blk=BLK.map(b=>({...b,ax:{jam:1610,alley:2200,bridge:770,works:1610}[b.id],ay:{jam:1448,alley:1432,bridge:800,works:590}[b.id],cleared:false,working:false,prog:0,need:7}));
  ENEMY0.forEach(e=>W.enemies.push(mkEnemy(e[0],e[1],e[2],e[3])));
  FORTS.forEach(f=>{const F={id:f.id,x:f.x,y:f.y,lvl:f.lvl,defs:[],reset:0,cool:0,rare:Math.random()<.6};for(let i=0;i<f.n;i++){const a=Math.PI*(.2+.6*i/Math.max(1,f.n-1)),L=Math.round(f.lvl*rf(.85,1.15)),e=mkEnemy(rnd(['dog','rac','rat','dog']),f.x+Math.cos(a)*80,f.y+20+Math.sin(a)*70,L,{fort:F,aggro:130});F.defs.push(e);W.enemies.push(e)}W.forts.push(F)});
  W.enemies.push(mkEnemy('off',1610,250,150,{boss:true,hp:2400,atk:60,aggro:200}));
  OTHERS.forEach(o=>{const k=mk(10,1,1);W.others.push({n:o[0],t:o[1],hx:o[2],hy:o[3]+20,x:o[2]+rf(-40,40),y:o[3]+30,tx:o[2],ty:o[3]+30,wt:rf(0,4),k,rel:(TRIBES.find(t=>t.id===o[1])||{rel:'neutral'}).rel,c:(TRIBES.find(t=>t.id===o[1])||{c:'#c9c9d8'}).c})});
  updateCost()}
function updateCost(){gC.fill(0);W.enemies.forEach(e=>{if(e.dead)return;const r=Math.ceil(e.aggro/CS)+1;for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const cx=Math.floor(e.x/CS)+dx,cy=Math.floor(e.y/CS)+dy;if(cx<0||cy<0||cx>=GW||cy>=GH)continue;if(hyp(cx*CS+20-e.x,cy*CS+20-e.y)<e.aggro)gC[cx+cy*GW]=6}})}
const unitSpeed=k=>BASE/(1-speedCut(k));
const isFree=u=>!u.eng&&(!u.order||u.order.type==='move');
function summon(k){if(W.units.length>=INC[S.inc].summon)return false;const gt=gate();k.job='world';const u={id:k.id,x:gt.x+rf(-50,50),y:gt.y+rf(0,30),state:'idle',order:null,queue:[],path:null,pi:0,speed:unitSpeed(k),face:1,carry:0,t:rf(0,6),wt:0,eng:null,resume:null};W.units.push(u);S.sel=S.sel.filter(i=>i!==k.id);return true}
function removeUnit(u){const i=W.units.indexOf(u);if(i>=0)W.units.splice(i,1);if(W.selId===u.id)W.selId=null;if(u.eng){u.eng.units=u.eng.units.filter(x=>x!==u);u.eng=null}}
/* ---------- orders ---------- */
function orderPoint(o){switch(o.type){case'move':return{x:o.x,y:o.y};case'attack':{const e=EN(o.eid);return e&&!e.dead?{x:e.x,y:e.y}:null}case'gather':{const n=NODE(o.nid);return{x:n.ax,y:n.ay}}case'clear':{const b=BLKS(o.bid);return b.cleared?null:{x:b.ax,y:b.ay}}case'pickup':{const p=PICK(o.pid);return p?{x:p.x,y:p.y}:null}default:return gate()}}
function advance(u){u.order=u.queue.shift()||null;u.carry=u.order&&(u.order.type==='gather'||u.order.type==='deposit')?u.carry:0;if(u.order)beginOrder(u);else{u.state='idle';u.path=null}}
function beginOrder(u){const pt=orderPoint(u.order);if(!pt){advance(u);return}const p=findPath(u.x,u.y,pt.x,pt.y);if(!p){toast(`${K(u.id).name} can't reach that`);advance(u);return}u.path=p;u.pi=0;u.state='move'}
function follow(u,dt){const p=u.path&&u.path[u.pi];if(!p)return true;const dx=p.x-u.x,dy=p.y-u.y,d=hyp(dx,dy),st=u.speed*dt;if(d<=st){u.x=p.x;u.y=p.y;u.pi++;return u.pi>=u.path.length}u.x+=dx/d*st;u.y+=dy/d*st;u.face=dx>=0?1:-1;return false}
function arrive(u){const o=u.order;if(!o){u.state='idle';return}
  switch(o.type){
    case'gather':u.state='work';u.wt=0;break;
    case'clear':{const b=BLKS(o.bid);if(b.cleared){advance(u);break}if(!b.working){if(!spend(b.cost)){advance(u);break}b.working=true;b.prog=0}u.state='work';break}
    case'pickup':collectPick(u,o.pid);advance(u);break;
    case'recall':{const k=K(u.id);k.job=null;k.fainted=k.cur<=0;placeCat(k,'HALL');k.x=740+rf(-40,40);k.y=1440;removeUnit(u);calcVis();refreshAll();break}
    case'deposit':{const n=NODE(o.nid);const g=Math.floor(u.carry);S[o.res]+=g;if(g)floatTxt(W.fx,u.x,u.y-40,`+${g} ${({tuna:'🐟',wood:'🪵',gem:'💎',bone:'🦴'})[o.res]}`,'#9ff0c8');u.carry=0;sync();
      if(o.repeat&&n.amt>1){u.order={type:'gather',nid:n.id,repeat:true};beginOrder(u)}else advance(u);break}
    default:advance(u)}}
function collectPick(u,pid){const p=PICK(pid);if(!p)return;const i=S.eggs.findIndex(e=>!e);if(i<0){if(!p.warn||performance.now()-p.warn>4000){toast('Hatchery is full: empty a basket for this egg');p.warn=performance.now()}return false}
  const L=p.stats.hp/10+p.stats.atk+p.stats.spd;S.eggs[i]={stats:p.stats,genes:p.genes,left:hatchTime(L),total:hatchTime(L),src:'plunder'};W.picks.splice(W.picks.indexOf(p),1);floatTxt(W.fx,u.x,u.y-50,'🥚 egg!','#ffd166');toast('Plundered egg collected → Hatchery');refreshAll();return true}
function workUnit(u,dt){const o=u.order;if(!o){u.state='idle';return}
  if(o.type==='gather'){const n=NODE(o.nid),k=K(u.id);u.wt+=dt;if(u.wt>=1){u.wt-=1;const g=Math.min((1.5+k.hp/80)*FACT[n.res]*(S.tribe.in?1.1:1),n.amt);n.amt-=g;u.carry+=g}
    const cap=(20+k.hp/10)*FACT[n.res];if(u.carry>=Math.max(1,cap)||n.amt<=.5){if(u.carry<1&&n.amt<=.5){toast(n.n+' is empty for now');advance(u);return}u.order={type:'deposit',res:n.res,nid:n.id,repeat:o.repeat};u.state='move';u.path=findPath(u.x,u.y,gate().x,gate().y)||[gate()];u.pi=0}}
  else if(o.type==='clear'){const b=BLKS(o.bid);if(b.cleared){advance(u);return}b.prog+=dt}}
function clearBlocker(b){b.cleared=true;b.working=false;markRect(gB,b.rect[0],b.rect[1],b.rect[2],b.rect[3],0,4);if(b.k==='bridge')markRect(gS,b.rect[0],b.rect[1],b.rect[2],b.rect[3],0,0);toast(`${b.n} cleared! New path opened`);updateCost();W.units.forEach(u=>{if(u.order&&u.order.type==='clear'&&u.order.bid===b.id)advance(u)});if(W.tc)openTarget(W.tc)}
function recall(u){u.queue=[];if(u.eng){u.eng.units=u.eng.units.filter(x=>x!==u);u.eng=null}u.order={type:'recall'};beginOrder(u)}
/* ---------- combat ---------- */
function aggroCheck(u){if(u.eng||(u.order&&u.order.type==='recall'))return;for(const e of W.enemies){if(e.dead)continue;if(hyp(e.x-u.x,e.y-u.y)<e.aggro){engage(e,u);return}}}
function engage(e,u){let eng=e.eng;if(!eng){const ens=e.fort?e.fort.defs.filter(d=>!d.dead):[e];eng={enemies:ens,units:[],t:0,lady:false};ens.forEach(x=>{x.eng=eng});W.engs.push(eng)}
  W.units.forEach(v=>{if(!v.eng&&hyp(v.x-e.x,v.y-e.y)<200&&!(v.order&&v.order.type==='recall'))join(eng,v)});join(eng,u);
  if(e.boss&&S.ladyOn&&!W.lady){W.lady={x:e.x-300,y:e.y+120,t:0,phase:0,say:'Not my babies, you brute!'}}}
function join(eng,u){if(u.eng)return;u.eng=eng;u.resume={order:u.order};u.state='fight';eng.units.push(u);u.fx=0}
function combatTick(eng){const us=eng.units.filter(u=>K(u.id)&&K(u.id).cur>0),es=eng.enemies.filter(e=>!e.dead);
  let dmg=us.reduce((s,u)=>s+Math.max(1,K(u.id).atk),0);if(eng.enemies[0].boss&&W.lady)dmg+=24;
  for(const e of es){if(dmg<=0)break;const h=Math.min(e.hp,dmg);e.hp-=h;dmg-=h;e.hit=.25;floatTxt(W.fx,e.x+rf(-18,18),e.y-60,'-'+Math.round(h),'#fff');if(e.fort)e.fort.reset=90;if(e.boss)e.reset=120;if(e.hp<=0){e.dead=true;e.eng=null;e.respawn=e.fort?9999:e.boss?150:45;winLoot(e)}}
  const alive=es.filter(e=>!e.dead);
  alive.forEach(e=>{if(!us.length)return;const u=us[ri(0,us.length-1)],k=K(u.id),h=Math.max(1,Math.round(e.atk*rf(.8,1.2)));k.cur-=h;u.hurt=.25;floatTxt(W.fx,u.x+rf(-10,10),u.y-50,'-'+h,'#ff8a8a')});
  const fainted=us.filter(u=>K(u.id).cur<=0);
  fainted.forEach(u=>{const k=K(u.id);k.cur=0;k.fainted=true;k.job=null;toast(`💤 ${k.name} fainted and was carried to the vet`);removeUnit(u);calcVis()});
  if(!alive.length){releaseEng(eng,true);if(eng.enemies[0].fort&&eng.enemies.every(e=>e.dead))fortCleared(eng.enemies[0].fort);if(eng.enemies[0].boss)bossDown()}
  else if(!eng.units.length){alive.forEach(e=>e.eng=null);W.engs.splice(W.engs.indexOf(eng),1);if(W.lady)W.lady=null}
  refreshAll()}
function releaseEng(eng,won){W.engs.splice(W.engs.indexOf(eng),1);const us=eng.units.slice();eng.units=[];us.forEach(u=>{u.eng=null;u.state='idle';const o=u.resume&&u.resume.order;u.hurt=0;if(o&&!(o.type==='attack'&&(!EN(o.eid)||EN(o.eid).dead))){u.order=o;beginOrder(u)}else advance(u)});if(W.lady)W.lady.phase=2}
function winLoot(e){const t=Math.round(e.lvl*3.2),b=ri(1,3)+Math.floor(e.lvl/25);S.tuna+=t;S.bone+=b;if(Math.random()<.35)S.wood+=ri(5,20);floatTxt(W.fx,e.x,e.y-70,`+${t}🐟 +${b}🦴`,'#9ff0c8')}
function fortCleared(f){f.cool=90;const L=f.defs.reduce((s,d)=>s+d.lvl,0)/f.defs.length;W.picks.push({id:uid(),x:f.x,y:f.y+60,stats:{hp:Math.round(L*2.2/10)*10,atk:Math.round(L*.35),spd:Math.round(L*.2)},genes:randGenes(f.rare),rare:f.rare,t:0});toast(`📦 Fort cleared! A plundered egg dropped: walk a kitten onto it`)}
function bossDown(){const o=$('#overlay');o.innerHTML=`<div class="burst" style="font-size:54px">🚐💥</div><h2 style="margin:6px 0">Animal Control defeated!</h2><div class="hint" style="margin-bottom:8px">The Crazy Cat Lady cheers and hugs her purse.<br>Next zone unlocked · mutation cap raised.</div><button class="btn green" data-act="ok">Purrfect</button>`;o.classList.add('show');S.gem+=6;S.bone+=60;sync()}
function hurtOthers(){}
/* ---------- target card & preview ---------- */
function usersFor(mode,pt){const free=W.units.filter(isFree);if(mode==='sel'){const u=UN(W.selId);return u?[u]:[]}if(mode==='all')return free;if(!free.length)return[];free.sort((a,b)=>hyp(a.x-pt.x,a.y-pt.y)-hyp(b.x-pt.x,b.y-pt.y));return[free[0]]}
function tcPoint(tc){if(tc.kind==='ground')return{x:tc.x,y:tc.y};if(tc.kind==='node')return{x:tc.ref.ax,y:tc.ref.ay};if(tc.kind==='blk')return{x:tc.ref.ax,y:tc.ref.ay};return{x:tc.ref.x,y:tc.ref.y}}
function openTarget(tc){tc.mode=tc.mode||W.mode;const pt=tcPoint(tc);tc.pt=pt;const us=usersFor(tc.mode,pt);tc.users=us;tc.path=null;tc.blockedBy=null;tc.eta=0;tc.len=0;tc.danger=false;tc.pred=null;
  if(us.length){const u=us[0];let p=findPath(u.x,u.y,pt.x,pt.y);if(p){tc.path=p;tc.len=pathLen(u.x,u.y,p);const gs=us.reduce((s,x)=>s+unitSpeed(K(x.id)),0)/us.length;tc.eta=tc.len/gs;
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
    if(u.state==='move'){const done=follow(u,dt);aggroCheck(u);W.picks.forEach(p=>{if(u.eng)return;if(hyp(p.x-u.x,p.y-u.y)<30)collectPick(u,p.id)});if(done&&!u.eng)arrive(u)}
    else if(u.state==='work')workUnit(u,dt)});
  W.blk.forEach(b=>{if(b.working&&!b.cleared&&b.prog>=b.need)clearBlocker(b)});
  W.engs.slice().forEach(e=>{e.t+=dt;if(e.t>=.75){e.t-=.75;combatTick(e)}});
  W.enemies.forEach(e=>{e.t+=dt;e.hit=Math.max(0,e.hit-dt);if(e.dead){if(!e.fort||false){e.respawn-=dt;if(e.respawn<=0&&!e.fort){e.dead=false;e.hp=e.max;e.x=e.hx;e.y=e.hy;updateCost()}}return}
    if(!e.eng){if(!e.fort&&!e.boss&&e.hp<e.max)e.hp=Math.min(e.max,e.hp+e.max*.03*dt);e.wt-=dt;if(e.wt<=0){e.wt=rf(2,6);e.wx=e.hx+rf(-50,50);e.wy=e.hy+rf(-30,30)}const dx=e.wx-e.x,dy=e.wy-e.y,d=hyp(dx,dy);if(d>3){const st=(e.kind==='crow'?46:30)*dt;e.x+=dx/d*st;e.y+=dy/d*st;e.face=dx>=0?1:-1}}
    else{const t=e.eng.units[0];if(t)e.face=t.x>=e.x?1:-1}});
  W.forts.forEach(f=>{if(f.reset>0&&!f.defs.some(d=>d.eng)){f.reset-=dt;if(f.reset<=0&&f.defs.some(d=>!d.dead)){f.defs.forEach(d=>{if(!d.dead)d.hp=d.max})}}
    if(f.cool>0){f.cool-=dt;if(f.cool<=0){f.defs.forEach(d=>{d.dead=false;d.hp=d.max;d.x=d.hx;d.y=d.hy});updateCost()}}});
  const boss=W.enemies.find(e=>e.boss);if(boss&&!boss.dead&&boss.reset>0&&!boss.eng){boss.reset-=dt;if(boss.reset<=0)boss.hp=boss.max}if(boss&&boss.dead){boss.respawn-=dt;if(boss.respawn<=0){boss.dead=false;boss.hp=boss.max}}
  W.nodes.forEach(n=>{if(n.amt<n.max)n.amt=Math.min(n.max,n.amt+n.max*.004*dt)});
  W.others.forEach(o=>{o.wt-=dt;if(o.wt<=0){o.wt=rf(3,8);o.tx=o.hx+rf(-130,130);o.ty=o.hy+rf(-40,70)}const dx=o.tx-o.x,dy=o.ty-o.y,d=hyp(dx,dy);if(d>3){o.x+=dx/d*34*dt;o.y+=dy/d*34*dt;o.face=dx>=0?1:-1;o.bob=(o.bob||0)+dt*9}else o.bob=0});
  if(W.lady){const L=W.lady,b=W.enemies.find(e=>e.boss);L.t+=dt;if(L.phase===0){const dx=b.x-110-L.x,dy=b.y+40-L.y,d=hyp(dx,dy);if(d>6){L.x+=dx/d*150*dt;L.y+=dy/d*150*dt}else{L.phase=1;L.t=0}}else if(L.phase===1){if(L.t>1.2){L.t=0;floatTxt(W.fx,b.x,b.y-110,'👜 BONK!','#ffd166');b.hit=.3}}else{L.x-=140*dt;if(L.t>3||L.x<b.x-420)W.lady=null}}
  if(W.raid)updateRaid(dt);
  if(S.auto){W.autoT-=dt;if(W.autoT<=0){W.autoT=1.6;autoHunt()}}}
function autoHunt(){const free=W.units.filter(u=>isFree(u)&&(!u.order||true)&&K(u.id));if(!free.length)return;
  free.forEach(u=>{const k=K(u.id);if(k.cur<k.hp*.35&&!(u.order&&u.order.type==='recall')){recall(u)}});
  const ready=free.filter(u=>K(u.id).cur>=K(u.id).hp*.35&&!(u.order&&u.order.type==='recall'));if(!ready.length)return;
  const c=ready[0],cands=W.enemies.filter(e=>!e.dead&&!e.boss&&!e.fort).sort((a,b)=>hyp(a.x-c.x,a.y-c.y)-hyp(b.x-c.x,b.y-c.y)).slice(0,6);
  for(const e of cands){const r=sim(ready.map(u=>({hp:K(u.id).cur,atk:K(u.id).atk,spd:K(u.id).spd})),[{hp:e.hp,max:e.max,atk:e.atk}]);if(r.win&&r.dead===0){const gs=ready.reduce((s,x)=>s+unitSpeed(K(x.id)),0)/ready.length;ready.forEach(u=>{u.speed=gs;u.queue=[];u.order={type:'attack',eid:e.id};beginOrder(u)});return}}
  if(!W.autoWarn||performance.now()-W.autoWarn>9000){W.autoWarn=performance.now();toast('🎯 Auto-hunt: no safe target for this squad')}}
/* ---------- tribe raids on my base ---------- */
function startRaid(){if(W.raid)return;const cc=TRIBES[1],hq=TRIBES[0];W.raid={t:0,state:'march',power:ri(90,210),raiders:[0,1,2].map(i=>({x:cc.x+rf(-40,40),y:cc.y+rf(-20,60),k:mk(30,5,20,{name:'Raider'})})),proj:[],fire:0};toast('⚠ Claw Clan is raiding your tribe base!');refreshAll()}
function tribeDefense(){const b=S.tribe.built;let d=60+b.wall*14+b.cat*38+b.buff*20;W.units.forEach(u=>{if(hyp(u.x-TRIBES[0].x,u.y-TRIBES[0].y)<330){const k=K(u.id);d+=Math.round((k.atk*2+k.hp/20))}});return d}
function updateRaid(dt){const R=W.raid,hq=TRIBES[0];R.t+=dt;
  if(R.state==='march'){let arr=true;R.raiders.forEach((r,i)=>{const dx=hq.x+(i-1)*30-r.x,dy=hq.y+120-r.y,d=hyp(dx,dy);if(d>12){r.x+=dx/d*125*dt;r.y+=dy/d*125*dt;r.face=dx>=0?1:-1;arr=false}});
    R.fire-=dt;if(R.fire<=0&&S.tribe.built.cat>0&&R.raiders.some(r=>hyp(r.x-hq.x,r.y-hq.y)<420)){R.fire=1.1;const r=rnd(R.raiders);R.proj.push({x:hq.x-150,y:hq.y+120,tx:r.x,ty:r.y,t:0})}
    if(arr){R.state='fight';R.t=0}}
  else{R.proj=[];if(R.t>5){const d=tribeDefense(),ok=d>=R.power;if(ok){S.tribe.pts=(S.tribe.pts||0)+25;S.tribe.contrib+=0;toast(`🛡 Raid repelled! (defense ${d} vs ${R.power}) +25 war points`)}else{S.tribe.hqHp=Math.max(10,(S.tribe.hqHp||100)-20);const l=Math.round(S.tuna*.08);S.tuna-=l;toast(`💥 Raiders broke through (${R.power} vs ${d}): HQ −20%, −${l} 🐟`)}W.raid=null;refreshAll()}}
  R.proj.forEach(p=>{p.t+=dt*1.4});R.proj=R.proj.filter(p=>p.t<1)}
/* ---------- drawing ---------- */
function drawEnemy(g,e,t){const sc=e.boss?1.35:.72+Math.min(.5,e.lvl/170),sp={dog:dogSpr,rac:racSpr,crow:crowSpr,rat:ratSpr,off:officerSpr}[e.kind]();let by=0;if(e.kind==='crow')by=-Math.abs(Math.sin(t*5+e.t))*10-14;
  if(e.boss)put(g,vanSpr(),e.x+170,e.y+10,1.1);const sh=e.hit>0?Math.sin(t*60)*3:0;put(g,sp,e.x+sh,e.y+by,sc,e.face<0);
  const show=e.hp<e.max||CAM.z>.5;if(show){const w=e.boss?90:44,yy=e.y-(e.boss?220:76*sc)-10;hpBar(g,e.x,yy,w,e.hp/e.max,'#ff6b7d');pill(g,`${ENAME[e.kind]} Lv${e.lvl}`,e.x,yy-12,{fs:9,bg:e.boss?'rgba(120,20,40,.85)':'rgba(8,12,30,.75)'})}}
function drawNode(g,n,t){const lab=`${n.n} ${Math.round(n.amt)}`;
  if(n.res==='tuna'){for(let i=0;i<3;i++){const ph=(t*.7+i*.37)%1,fx=n.x+(i-1)*34,fy=n.y-Math.sin(ph*Math.PI)*34;if(ph<.55){g.save();g.translate(fx,fy);g.rotate(-1+ph*3.4);g.fillStyle='#ffd0a0';g.beginPath();g.ellipse(0,0,10,4.4,0,0,TAU);g.fill();g.beginPath();g.moveTo(-8,0);g.lineTo(-15,-5);g.lineTo(-15,5);g.fill();g.restore();ell(g,fx,n.y+4,8+ph*14,3+ph*6,'rgba(255,255,255,.35)')}}}
  else put(g,{wood:logsSpr,gem:crystalSpr,bone:binsSpr}[n.res](),n.x,n.y);
  const yy=n.res==='tuna'?n.y-70:n.y-(n.res==='wood'?170:n.res==='gem'?110:92);hpBar(g,n.x,yy,50,n.amt/n.max,{tuna:'#6cc3ff',wood:'#d9a21c',gem:'#b18cff',bone:'#e8e0c8'}[n.res]);pill(g,lab,n.x,yy-12,{fs:9,bd:{tuna:'#6cc3ff',wood:'#d9a21c',gem:'#b18cff',bone:'#e8e0c8'}[n.res]})}
function drawBlockerGround(g,b){if(b.k!=='bridge')return;const r=b.rect;
  const plank=(x,w)=>{g.fillStyle='#8a5a30';g.fillRect(x,r[1],w,r[3]);for(let i=0;i<w/10;i++){g.fillStyle=i%2?'#a8743c':'#b9824a';g.fillRect(x+i*10+2,r[1]+3,8,r[3]-6)}g.fillStyle='#5a3a1c';g.fillRect(x,r[1]-3,w,5);g.fillRect(x,r[1]+r[3]-2,w,5)};
  if(b.cleared)plank(r[0],r[2]);else{plank(r[0],70);plank(r[0]+r[2]-70,70);for(let i=0;i<4;i++){g.save();g.translate(r[0]+90+i*40,r[1]+18+Math.sin(i*2)*5);g.rotate(.4+i*.7);g.fillStyle='#8a5a30';g.fillRect(-14,-4,28,8);g.restore()}}}
function drawBlocker(g,b,t){if(b.cleared)return;
  if(b.id==='jam'){put(g,carSpr('#d9534f'),b.x-30,b.y+20,.9,false);put(g,carSpr('#4f9ad9'),b.x+36,b.y-2,.9,true);put(g,carSpr('#f0c040'),b.x+6,b.y+34,.9,false)}
  else if(b.id==='alley')put(g,fenceFallSpr(),b.x,b.y+24,1);
  else if(b.id==='works'){put(g,barrierSpr(),b.x,b.y+30,1)}
  if(b.working){hpBar(g,b.x,b.y-70,70,b.prog/b.need,'#ffd166');pill(g,'🔨 clearing…',b.x,b.y-86,{fs:9})}
  else{const c=Object.entries(b.cost).map(([k,v])=>v+({wood:'🪵',gem:'💎'})[k]).join(' ');pill(g,`${b.n} · ${c}`,b.x,b.y-(b.id==='bridge'?30:70),{fs:9,bd:'#ff9a4a'})}}
function drawUnit(g,u,t){const k=K(u.id);if(!k)return;const sz=48,sel=W.selId===u.id,fight=u.eng;let ox=0;if(fight){const e=u.eng.enemies.find(x=>!x.dead);if(e)ox=Math.sin(t*14+u.t)*7*(e.x>u.x?1:-1)}
  if(sel){g.strokeStyle='#ff8fc0';g.lineWidth=3/CAM.z;g.beginPath();g.ellipse(u.x,u.y,26,10,0,0,TAU);g.stroke()}
  drawCat(g,k,u.x+ox,u.y,sz,{face:u.face,bob:u.state==='move'?t*14+u.t:0,dim:u.hurt>0&&Math.sin(t*50)>0});
  hpBar(g,u.x,u.y-sz-4,30,k.cur/k.hp,k.cur/k.hp<.35?'#ff6b7d':'#58d6a8');
  const ico=u.eng?'⚔️':u.state==='work'?(u.order&&u.order.type==='clear'?'🔨':'⛏️'):u.order&&u.order.type==='recall'?'🏠':'';if(ico){g.font='15px sans-serif';g.textAlign='center';g.fillText(ico,u.x,u.y-sz-12)}
  if(u.state==='work'&&u.order&&u.order.type==='gather'){const n=NODE(u.order.nid),cap=Math.max(1,(20+k.hp/10)*FACT[n.res]);hpBar(g,u.x,u.y-sz-16,26,u.carry/cap,'#ffd166')}
  if(sel||CAM.z>.8)pill(g,k.name,u.x,u.y+14,{fs:9,bg:sel?'#ff8fc0':'rgba(8,12,30,.7)',fg:sel?'#251033':'#fff'})}
function behindTree(p){const dx=70,dyTop=170;for(const u of W.units){if(Math.abs(u.x-p.x)<dx&&p.y>u.y&&p.y-u.y<dyTop)return true}for(const e of W.enemies){if(!e.dead&&Math.abs(e.x-p.x)<dx&&p.y>e.y&&p.y-e.y<dyTop)return true}return false}
function drawProp(g,p,t){switch(p.t){
  case'tree':put(g,treeSpr(p.v),p.x,p.y,1+(p.x%7)/40,false,behindTree(p)?.38:1);break;case'pine':put(g,pineSpr(),p.x,p.y,1,false,behindTree(p)?.38:1);break;case'bush':put(g,bushSpr(p.v),p.x,p.y);break;case'flower':put(g,flowerSpr(p.v),p.x,p.y);break;case'rock':put(g,rockSpr(p.v),p.x,p.y);break;
  case'lamp':put(g,lampSpr(),p.x,p.y);break;case'bench':put(g,benchSpr(),p.x,p.y);break;case'house':put(g,houseSpr(p.v),p.x,p.y);break;case'fence':put(g,fenceSpr(),p.x,p.y+(p.w?0:0));break;
  case'fort':put(g,fortSpr(),p.x,p.y);break;case'wall':put(g,wallSpr(p.c),p.x,p.y);break;case'cata':put(g,catapultSpr(),p.x,p.y);break;case'mine':put(g,mineSpr(),p.x,p.y);break;case'buff':put(g,buffSpr(p.c),p.x,p.y);break;
  case'hq':put(g,hqSpr(p.c),p.x,p.y);{const tr=p.tr,hp=tr.mine?S.tribe.hqHp||100:100;pill(g,`${tr.n}${tr.mine?' (your tribe)':''}`,p.x,p.y-210,{fs:11,bg:'rgba(8,12,30,.85)',bd:tr.c,fg:tr.c});pill(g,({mine:'🛡 Defense '+tribeDefense()+' · HQ '+hp+'%',enemy:'⚔ At war',ally:'🤝 Allied treaty',neutral:'Neutral'})[tr.rel],p.x,p.y-190,{fs:9});}break;
  case'phome':put(g,playerHouseSpr(p.c),p.x,p.y);if(CAM.z>.45)pill(g,p.o[0],p.x,p.y-96,{fs:9,bd:p.c});break;
  case'blk':drawBlocker(g,p.b,t);break}}
SC.world={W:WW,H:WH,onPan(){},
  update(dt){},
  draw(t,dt){if(!W.ground)W.ground=worldGround();frameBegin();ctx.drawImage(W.ground,0,0);
    W.blk.forEach(b=>drawBlockerGround(ctx,b));
    WATER.forEach(w=>{if(!inView(w.x,w.y,w.rx+50))return;ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=2;for(let i=0;i<5;i++){const a=t*.4+i*1.3+w.x,rx=w.rx*(.3+.12*i),ry=w.ry*(.3+.12*i);ctx.beginPath();ctx.ellipse(w.x+Math.cos(a)*w.rx*.3,w.y+Math.sin(a)*w.ry*.25,rx*.25,ry*.1,0,0,Math.PI);ctx.stroke()}});
    /* preview + selected routes */
    const tc=W.tc;if(tc&&tc.path&&tc.users.length){const u=tc.users[0];ctx.lineCap='round';ctx.lineJoin='round';let x=u.x,y=u.y;ctx.lineWidth=5/CAM.z*.9;tc.path.forEach(q=>{const bad=W.enemies.some(e=>!e.dead&&e!==tc.ref&&!(tc.ref&&tc.ref.fort&&e.fort===tc.ref.fort)&&(hyp(e.x-(x+q.x)/2,e.y-(y+q.y)/2)<e.aggro||hyp(e.x-q.x,e.y-q.y)<e.aggro));ctx.strokeStyle=bad?'rgba(255,90,90,.95)':'rgba(255,230,120,.95)';ctx.setLineDash([14,10]);ctx.lineDashOffset=-t*30;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(q.x,q.y);ctx.stroke();x=q.x;y=q.y});ctx.setLineDash([])}
    if(tc){const p=tc.pt;ctx.strokeStyle='#ff8fc0';ctx.lineWidth=3/CAM.z;ctx.beginPath();ctx.ellipse(p.x,p.y,24+Math.sin(t*6)*3,10,0,0,TAU);ctx.stroke()}
    const su=UN(W.selId);if(su&&su.path){ctx.strokeStyle='rgba(255,143,192,.8)';ctx.lineWidth=3/CAM.z;ctx.setLineDash([8,8]);ctx.beginPath();ctx.moveTo(su.x,su.y);for(let i=su.pi;i<su.path.length;i++)ctx.lineTo(su.path[i].x,su.path[i].y);ctx.stroke();ctx.setLineDash([])}
    /* territory name chips, enemy aggro hint on hover omitted */
    const items=[];PROPS.forEach(p=>{if(!inView(p.x,p.y,260))return;items.push({y:p.y,f:()=>drawProp(ctx,p,t)})});
    items.push({y:S.home.y,f:()=>{put(ctx,houseSpr(0,true),S.home.x,S.home.y);pill(ctx,'🏠 Your home (tap to enter)',S.home.x,S.home.y-330,{fs:11,bg:'rgba(255,143,192,.9)',fg:'#251033'})}});
    W.nodes.forEach(n=>{if(inView(n.x,n.y,200))items.push({y:n.y+(n.res==='tuna'?-400:0),f:()=>drawNode(ctx,n,t)})});
    W.enemies.forEach(e=>{if(!e.dead&&inView(e.x,e.y,200))items.push({y:e.y,f:()=>drawEnemy(ctx,e,t)})});
    W.picks.forEach(p=>{if(inView(p.x,p.y,100))items.push({y:p.y,f:()=>{put(ctx,eggSpr(p.rare),p.x,p.y-Math.abs(Math.sin(t*3))*6,1.3);pill(ctx,'Plundered egg',p.x,p.y-72,{fs:9,fg:'#ffd166'})}})});
    W.others.forEach(o=>{if(inView(o.x,o.y,100))items.push({y:o.y,f:()=>{drawCat(ctx,o.k,o.x,o.y,40,{face:o.face,bob:o.bob});if(CAM.z>.55)pill(ctx,(o.rel==='ally'?'🤝 ':o.rel==='enemy'?'⚔ ':'')+o.n,o.x,o.y-48,{fs:9,bd:o.c})}})});
    W.units.forEach(u=>items.push({y:u.y,f:()=>drawUnit(ctx,u,t)}));
    if(W.lady)items.push({y:W.lady.y,f:()=>{const L=W.lady;put(ctx,ladySpr(),L.x,L.y+(L.phase===1?Math.sin(t*14)*3:0),1.15);if(L.phase<2)pill(ctx,'Crazy Cat Lady: '+L.say,L.x,L.y-150,{fs:10,bg:'rgba(255,158,200,.92)',fg:'#3a0f28'})}});
    if(W.raid)W.raid.raiders.forEach(r=>items.push({y:r.y,f:()=>{drawCat(ctx,r.k,r.x,r.y,42,{face:r.face,bob:t*12});pill(ctx,'⚔ Claw Clan',r.x,r.y-52,{fs:9,bg:'rgba(180,30,50,.9)'})}}));
    if(W.reloc&&W.relocPt)items.push({y:W.relocPt.y,f:()=>{put(ctx,houseSpr(0,true),W.relocPt.x,W.relocPt.y,1,false,.55);pill(ctx,'📍 New home here?',W.relocPt.x,W.relocPt.y-330,{fs:11,bg:'#ffc857',fg:'#251033'})}});
    items.sort((a,b)=>a.y-b.y).forEach(i=>i.f());
    if(W.raid)W.raid.proj.forEach(p=>{const x=p.x+(p.tx-p.x)*p.t,y=p.y+(p.ty-p.y)*p.t-Math.sin(p.t*Math.PI)*160;ell(ctx,x,y,7,7,'#3a3a44');ell(ctx,x-2,y-2,3,3,'#8a8a96')});
    drawFloats(ctx,W.fx,dt);vignette()},
  tap(x,y){worldTap(x,y)}};
function worldTap(x,y){
  if(W.reloc){const c=nearestFree(cellOf(x,y));if(c<0||y>WH-160||y<200)return toast('Not a valid spot');W.relocPt={x,y};renderDock();return}
  for(const u of W.units){if(Math.abs(x-u.x)<28&&y>u.y-60&&y<u.y+12){W.selId=u.id;W.tc=null;renderDock();renderUbar();return}}
  for(const p of W.picks){if(hyp(p.x-x,p.y-30-y)<44)return openTarget({kind:'pick',ref:p})}
  for(const e of W.enemies){if(e.dead)continue;const r=e.boss?120:46;if(Math.abs(x-e.x-(e.boss?60:0))<r&&y>e.y-(e.boss?200:80)&&y<e.y+14)return openTarget({kind:'enemy',ref:e})}
  for(const n of W.nodes){const cy=n.res==='tuna'?n.y:n.y-50;if(hyp(n.x-x,cy-y)<(n.res==='tuna'?90:60))return openTarget({kind:'node',ref:n,repeat:true})}
  for(const b of W.blk){if(b.cleared)continue;if(x>b.rect[0]-30&&x<b.rect[0]+b.rect[2]+30&&y>b.rect[1]-70&&y<b.rect[1]+b.rect[3]+40)return openTarget({kind:'blk',ref:b})}
  for(const o of W.others){if(hyp(o.x-x,o.y-20-y)<30){const r=o.rel;return toast(`${o.n} · ${(TRIBES.find(t=>t.id===o.t)||{n:'no tribe'}).n} · ${r==='ally'?'🤝 allied (shared space, no friendly fire)':r==='enemy'?'⚔ rival tribe':r==='mine'?'your tribe-mate':'neutral'}`)}}
  if(Math.abs(x-S.home.x)<130&&y>S.home.y-260&&y<S.home.y+10)return ACT.nav({t:'nest'});
  for(const t of TRIBES){if(hyp(t.x-x,t.y+10-y)<110)return openSheet('tribemap',{id:t.id})}
  openTarget({kind:'ground',x,y})}
