/* ================= HOME DEFENSE, SHIELD, TROPHIES, TRIBE HELPERS, FIELD RAIDS ================= */
const DEF_COST={4:3,5:4,6:6,7:8,8:10,9:12,10:15},DEF_MAX=10,SHIELD_S=12*3600,TR_RANGE=3,SEND_MAX=3,HOME_CD=60;
S.def={slots:3,reserve:1,units:[]};S.shield=0;S.trophies=1240;S.guests=[];S.sent=[];S.hatk=null;S.sendTo=-1;
(function seedDefense(){S.kittens.filter(k=>k.stage==='adult'&&!k.job&&!k.fainted&&!k.grp&&lvl(k)>=15&&lvl(k)<=80).slice(0,2).forEach(k=>{k.job='defend';S.def.units.push(k.id)});
 S.guests.push({id:uid(),from:'StarPaw',pow:90,k:mk(120,14,10,{name:'Guard'})})})();
const dpow=k=>Math.round(k.atk*2+k.hp/20+k.spd);
const defUnits=()=>S.def.units.map(K).filter(Boolean);
const defPower=()=>40+defUnits().reduce((s,k)=>s+dpow(k),0)+S.guests.reduce((s,g)=>s+g.pow,0);
const ownCap=()=>S.def.slots-S.def.reserve;
const attackable=w=>w.rel!=='mine'&&w.rel!=='ally';
const fmtH=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/3600)+':'+String(Math.floor(s%3600/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
const shLabel=()=>S.shield>0?'🛡 '+fmtH(S.shield):'🛡 Defense';
const inRange=o=>Math.abs(o.tr-S.trophies)<=TR_RANGE;
function findSpot(from,minD){for(let i=0;i<5000;i++){const x=rf(200,WW-200),y=rf(500,WH-300);if(hyp(x-from.x,y-from.y)>=minD&&!homeCheck(x,y))return{x,y}}return null}
function relocateOther(i){const o=OTHERS[i],w=W.others[i],p=findSpot({x:o.x,y:o.y},1200);if(!p)return;markRect(gS,o.x-36,o.y-44,72,44,0,0);o.x=p.x;o.y=p.y;const pr=PROPS.find(q=>q.o===o);if(pr){pr.x=p.x;pr.y=p.y}markRect(gS,p.x-36,p.y-44,72,44,1,0);w.hx=p.x;w.hy=p.y+20;w.x=w.tx=p.x;w.y=w.ty=p.y+30}
/* ---------- attacks on my home ---------- */
function startHomeAttack(){if(S.shield>0||S.hatk)return;const c=W.others.filter(attackable);if(!c.length)return;const w=rnd(c),pow=Math.round(defPower()*rf(.7,1.5)+ri(10,40));S.hatk={i:w.i,n:w.n,pow,t:0};
 toast(`⚔ ${w.n} is attacking your home!`);notify({ico:'⚔️',tribe:true,txt:`${w.n} is attacking your home (power ${pow})`,x:S.home.x,y:S.home.y});dots()}
function resolveHomeAttack(){const A=S.hatk;S.hatk=null;const d=defPower(),win=d>=A.pow;defUnits().forEach(k=>{k.cur=Math.max(1,k.cur-k.hp*(win?.1:.3))});
 if(win){toast(`🛡 Home defended against ${A.n} (${d} vs ${A.pow})`);notify({ico:'🛡',tribe:true,txt:`Your defenders repelled ${A.n} (${d} vs ${A.pow})`,x:S.home.x,y:S.home.y});dots();return}
 homeFalls(A,d)}
function homeFalls(A,d){const o=OTHERS[A.i],gain=inRange(o)?ri(1,3):0,n=W.units.length,back=[],spots=[],ICO={tuna:'🐟',wood:'🪵',gem:'💎',bone:'🦴'};
 W.units.slice().forEach(u=>{const k=K(u.id),nd=u.order&&(u.order.type==='gather'||u.order.type==='deposit')?NODE(u.order.nid):null,g=Math.floor(u.carry||0);
  if(nd){spots.push(nd.n);if(g>0){S[nd.res]+=g;back.push(g+' '+ICO[nd.res])}}k.job=null;k.fainted=k.cur<=0;placeCat(k,'HALL');removeUnit(u)});S.guests=[];
 const p=findSpot(S.home,1500)||findSpot(S.home,0);if(p){const r=homeRect();markRect(gS,r[0],r[1],r[2],r[3],0,0);S.home={x:p.x,y:p.y};const nr=homeRect();markRect(gS,nr[0],nr[1],nr[2],nr[3],1,0)}
 S.shield=SHIELD_S;if(gain){S.trophies=Math.max(0,S.trophies-gain);o.tr+=gain}
 notify({ico:'💥',tribe:true,txt:`${A.n} broke your defense (${A.pow} vs ${d}). Your home moved and you have a 12 h shield`,x:S.home.x,y:S.home.y});
 const ov=$('#overlay');ov.innerHTML=`<div style="font-size:42px">💥</div><h2 style="margin:6px 0">Your home fell</h2><div class="hint" style="margin-bottom:10px">${A.n} won (${A.pow} vs your ${d}).</div><div class="card" style="text-align:left;width:100%"><div class="hint">• Your home moved to a new place on the map</div><div class="hint">• 🛡 12 h shield started</div><div class="hint">• ${n} summoned kitten${n===1?'':'s'} recalled${back.length?', and what they carried went back to your storage ('+back.join(', ')+')':''}</div>${spots.length?`<div class="hint">• ${A.n} starts mining where they were: ${[...new Set(spots)].join(', ')}</div>`:''}<div class="hint">• ${gain?`🏆 ${A.n} +${gain}, you −${gain} (within ±${TR_RANGE} trophies)`:`No trophies change: more than ${TR_RANGE} apart`}</div><div class="hint">• Your stored resources are safe and usable</div></div><button class="btn green" style="margin-top:12px" data-act="ok">OK</button>`;ov.classList.add('show');
 calcVis();refreshAll();if(S.tab==='world')focus(S.home.x,S.home.y-80,.5)}
/* ---------- me attacking another player's home ---------- */
function attackHome(i){const w=W.others[i],o=OTHERS[i];if(!w||!attackable(w))return toast('Tribe-mates, allies and treaty partners are protected');if(o.sh>0)return toast('Shielded for '+fmtH(o.sh));
 if(!W.units.length)return toast('Summon kittens first: they fight for you');
 const mine=W.units.reduce((s,u)=>s+dpow(K(u.id)),0),win=mine>=o.dp,rng=inRange(o),drop=S.shield>0;S.shield=0;
 W.units.forEach(u=>{const k=K(u.id);k.cur=Math.max(1,k.cur-k.hp*(win?.15:.45))});let msg;
 if(win){const g=rng?ri(1,3):0;S.trophies+=g;if(g)o.tr=Math.max(0,o.tr-g);relocateOther(i);o.sh=SHIELD_S;msg=`⚔ You beat ${o.n}'s home (${mine} vs ${o.dp})! ${g?`🏆 +${g} (they lose ${g})`:`No trophy change: more than ${TR_RANGE} apart`}. Their home moved and is shielded.`}
 else{const g=rng?ri(1,3):0;if(g){S.trophies=Math.max(0,S.trophies-g);o.tr+=g}msg=`💥 ${o.n}'s defense held (${o.dp} vs your ${mine}). ${g?`🏆 −${g}. `:''}Your kittens are hurt.`}
 if(drop)msg+=' Your shield ended.';closeSheet();toast(msg);notify({ico:win?'⚔️':'💥',txt:msg});refreshAll()}
/* ---------- field ambush: steals what a kitten has gathered but not yet collected ---------- */
function fieldRaid(){const c=W.others.filter(attackable),us=W.units.filter(u=>u.state==='work'&&u.carry>=3&&!((terrOwner(u.x,u.y)||{}).mine));if(!c.length||!us.length)return false;
 const u=rnd(us),k=K(u.id),w=rnd(c),loot=Math.floor(u.carry);u.carry=0;k.cur=Math.max(1,k.cur-k.hp*.2);
 floatTxt(W.fx,u.x,u.y-50,`-${loot} stolen!`,'#ff7b7b');toast(`🐾 ${w.n} ambushed ${k.name} and stole ${loot} uncollected resources`);notify({ico:'🐾',txt:`${w.n} stole ${loot} uncollected resources from ${k.name}`,x:u.x,y:u.y});return true}
function tickDefense(n){
 if(S.shield>0&&--S.shield===0){toast('🛡 Your shield ended');notify({ico:'🛡',txt:'Your 12 h shield ended'})}
 OTHERS.forEach(o=>{if(o.sh>0)o.sh--});if(S.homeCd>0)S.homeCd--;defUnits().forEach(k=>{if(k.cur<k.hp)k.cur=Math.min(k.hp,k.cur+k.hp*.02)});
 if(S.tribe.in&&n%45===20&&S.guests.length<S.def.reserve){const m=rnd(['NyaNya','Miso','Tofu','StarPaw']);if(!S.guests.some(g=>g.from===m)){S.guests.push({id:uid(),from:m,pow:ri(40,130),k:mk(ri(60,200),ri(5,20),ri(4,12),{name:m+"'s guard"})});notify({ico:'🤝',tribe:true,txt:m+' sent a defender to your home'})}}
 if(!S.shield&&!S.hatk&&n%150===110)startHomeAttack();
 if(S.hatk&&++S.hatk.t>=6)resolveHomeAttack();
 if(n%80===35)fieldRaid();
 const b=$('#shBtn');if(b)b.textContent=shLabel();const tp=$('#tpBtn');if(tp)tp.textContent='🏠 Teleport home '+S.homeMoves.left+'/5'+(S.homeCd>0?' · '+mmss(S.homeCd):'')}
function homeFx(g,t){const x=S.home.x,y=S.home.y;
 if(S.shield>0){g.save();g.globalAlpha=.22+Math.sin(t*2)*.06;g.fillStyle='#6cc3ff';g.beginPath();g.ellipse(x,y-50,135,112,0,0,TAU);g.fill();g.globalAlpha=.75;g.strokeStyle='#bfe6ff';g.lineWidth=3;g.stroke();g.restore();pill(g,'🛡 '+fmtH(S.shield),x,y-178,{fs:10,bg:'rgba(30,80,140,.9)'})}
 defUnits().forEach((k,i)=>drawCat(g,k,x-95+i*36,y+34+(i%2)*10,34,{face:1}));S.guests.forEach((q,i)=>drawCat(g,q.k,x+60+i*36,y+34+(i%2)*10,34,{face:-1}));
 if(S.hatk){const a=W.others[S.hatk.i];for(let i=0;i<3;i++){const an=t*3+i*2.1;drawCat(g,a.k,x+Math.cos(an)*(130-S.hatk.t*12),y+30+Math.sin(an)*34,40,{bob:t*12})}pill(g,'⚔ '+S.hatk.n+' attacks!',x,y-196,{fs:10,bg:'rgba(180,30,50,.92)'})}}
/* ---------- sheets ---------- */
const slotRow=(ic_,mid,btn)=>`<div class="lrow">${ic_}<div class="grow">${mid}</div>${btn||''}</div>`;
SHEETX.defense=()=>{const D=S.def,du=defUnits(),cap=ownCap(),rows=[];
 for(let i=0;i<DEF_MAX;i++){
  if(i<D.slots){if(i<cap){const k=du[i];rows.push(k?slotRow(cat(k,34),`<b style="font-size:12px">${k.name}</b> <span class="hint">Lv ${lvl(k)} · ⚔ ${dpow(k)} · ${Math.round(k.cur/k.hp*100)}%</span>`,`<button class="btn ghost sm" data-act="defDel" data-id="${k.id}">Remove</button>`):`<div class="lrow" data-act="defPick"><div style="font-size:22px;width:34px;text-align:center">＋</div><div class="grow hint">Empty slot: tap to assign a kitten</div></div>`)}
   else{const g=S.guests[i-cap];rows.push(g?slotRow(cat(g.k,34),`<b style="font-size:12px">🤝 ${g.from}</b> <span class="hint">tribe defender · ⚔ ${g.pow}</span>`,`<button class="btn ghost sm" data-act="guestOut" data-id="${g.id}">Dismiss</button>`):slotRow('<div style="font-size:20px;width:34px;text-align:center">🤝</div>','<span class="hint">Open for tribe-mates</span>'))}}
  else{const n=i+1,c=DEF_COST[n];rows.push(slotRow('<div style="font-size:20px;width:34px;text-align:center">🔒</div>',`<span class="hint">Slot ${n}</span>`,n===D.slots+1?`<button class="btn gold sm" data-act="defUnlock">Unlock · ${ic('gem',13)} ${c}</button>`:`<span class="hint">${ic('gem',12)} ${c}</span>`))}}
 const sent=S.sent.map(s=>({s,k:K(s.id),o:OTHERS[s.host]})).filter(x=>x.k);
 return['🛡 Home defense',`<div class="card" style="border-color:${S.shield>0?'#6cc3ff':'var(--line)'}"><div class="row"><div class="grow"><b>${S.shield>0?'🛡 Shield '+fmtH(S.shield):'No shield'}</b><div class="hint">${S.shield>0?'Nobody can attack your home. Attacking another player ends it.':'If an attacker beats your defense, your home moves to a new place and you get a 12 h shield.'}</div></div><div style="text-align:right"><b style="font-size:18px">🛡 ${defPower()}</b><div class="hint">defense</div></div></div><div class="hint" style="margin-top:6px">🏆 ${S.trophies} trophies · they only change when you fight a player within ±${TR_RANGE} trophies of you (both of you win or lose them)</div><button class="btn ghost sm" style="margin-top:8px" data-act="useItem" data-id="shield" ${(S.inv.shield||0)>0&&S.shield<=0?'':'disabled'}>🛡 Activate a shield token (${S.inv.shield||0})</button></div>
 <div class="row" style="margin:8px 0"><span class="grow hint">🤝 Slots open for tribe-mates: <b style="color:var(--text)">${D.reserve}</b> of ${D.slots}</span><button class="btn ghost sm" data-act="defReserve" data-v="-1" ${D.reserve>0?'':'disabled'}>−</button><button class="btn ghost sm" data-act="defReserve" data-v="1" ${D.reserve<D.slots-du.length?'':'disabled'}>＋</button></div>
 ${rows.join('')}<p class="hint" style="margin-top:6px">${D.slots}/${DEF_MAX} slots. More slots unlock with ${ic('gem',12)} crystals, which also come from <b>challenges, events</b>, bosses and the Arena. Free slots can be filled by tribe-mates: each of them can have ${SEND_MAX} defenders out in total, 1 per home.</p>
 ${sent.length?`<h3>My defenders in other homes (${sent.length}/${SEND_MAX})</h3>${sent.map(x=>slotRow(cat(x.k,34),`<b style="font-size:12px">${x.k.name}</b> <span class="hint">at ${x.o.n}'s home</span>`,`<button class="btn ghost sm" data-act="recallSent" data-id="${x.s.id}">Recall</button>`)).join('')}`:''}
 <button class="btn ghost" style="width:100%;margin-top:8px" data-act="defSim" ${S.shield>0||S.hatk?'disabled':''}>🧪 Demo: trigger an attack on my home</button>`]};
SHEETX.defpick=()=>{const free=adultsFree().sort((a,b)=>dpow(b)-dpow(a));return['Choose a defender',`<p class="hint">Defenders stay at home, can't breed or be summoned, and add their ⚔ power to your home defense.</p>${free.slice(0,40).map(k=>krow(k,'defAdd','',`<span class="hint">⚔ ${dpow(k)}</span>`)).join('')||'<p class="hint">No free adults.</p>'}`]};
SHEETX.sendpick=()=>{const free=adultsFree().sort((a,b)=>dpow(b)-dpow(a)),o=OTHERS[S.sendTo];return['Send a defender to '+(o?o.n:''),`<p class="hint">Your kitten guards ${o?o.n:''}'s home until you recall it. You can have ${SEND_MAX} defenders out in total, 1 per home (${S.sent.length}/${SEND_MAX} used).</p>${free.slice(0,40).map(k=>krow(k,'sendDef','',`<span class="hint">⚔ ${dpow(k)}</span>`)).join('')||'<p class="hint">No free adults.</p>'}`]};
SHEETX.otherhome=sh=>{const i=sh.i,w=W.others[i],o=OTHERS[i];if(!w)return['Home',''];const t=TRIBES.find(x=>x.id===o.t),prot=!attackable(w),here=S.sent.find(s=>s.host===i),mine=W.units.reduce((s,u)=>s+dpow(K(u.id)),0);
 const relTxt={mine:'🛡 your tribe',ally:'🤝 treaty partner',enemy:'⚔ at war with you',neutral:'neutral'}[w.rel]||'neutral';
 return[o.n+"'s home",`<div class="card"><div class="row"><div class="grow"><b style="color:${w.c}">${o.n}</b><div class="hint">${t?t.n:'no tribe'} · ${relTxt}</div></div><div style="text-align:right"><b>🏆 ${o.tr}</b><div class="hint">${inRange(o)?'in your trophy range':'out of range'}</div></div></div>
 <div class="hint" style="margin-top:6px">${o.sh>0?'🛡 Shielded: '+fmtH(o.sh):'No shield'} · defense ~${o.dp} · ${o.free} open tribe slot${o.free===1?'':'s'}</div></div>
 ${prot?`${here?`<button class="btn ghost" style="width:100%" data-act="recallSent" data-id="${here.id}">Recall my defender</button>`:`<button class="btn green" style="width:100%" data-act="sendTo" data-i="${i}" ${S.sent.length>=SEND_MAX||o.free<=0?'disabled':''}>🛡 Send a defender</button>`}<div class="hint" style="margin-top:6px">${S.sent.length>=SEND_MAX&&!here?`You already have ${SEND_MAX} defenders out. `:''}${o.free<=0&&!here?'No open slots here. ':''}Each player can deploy ${SEND_MAX} defenders in total, 1 per home. Protected from attacks: tribe-mates, allies and treaty partners.</div>`
 :`<div class="hint" style="margin-bottom:6px">Your summoned kittens' power: <b style="color:var(--text)">⚔ ${mine}</b> (${W.units.length} out). You need at least their defense to win. ${inRange(o)?'🏆 A win gives trophies.':'Out of range: a win gives <b>no trophies</b>.'}${S.shield>0?' <b style="color:var(--gold)">Attacking ends your own shield.</b>':''}</div><button class="btn red" style="width:100%" data-act="atkHome" data-i="${i}" ${o.sh>0?'disabled':''}>${o.sh>0?'🛡 Shielded':'⚔ Attack this home'}</button>`}`]};
const ACT_DEF={
 defPick:()=>{if(defUnits().length>=ownCap())return toast('No free own slot: some are open for tribe-mates');openSheet('defpick')},
 defAdd:d=>{const k=K(d.id);if(!k||defUnits().length>=ownCap())return;k.job='defend';S.def.units.push(k.id);calcVis();openSheet('defense');refreshAll()},
 defDel:d=>{const k=K(d.id);S.def.units=S.def.units.filter(x=>x!==d.id);if(k){k.job=null;placeCat(k,'LIV')}calcVis();renderSheet();refreshAll()},
 defUnlock:()=>{const D=S.def,n=D.slots+1;if(n>DEF_MAX||!spend({gem:DEF_COST[n]}))return;D.slots=n;toast(`🛡 Defense slot ${n} unlocked`);refreshAll()},
 defReserve:d=>{const D=S.def,r=D.reserve+(+d.v);if(r<0||r>D.slots-defUnits().length)return;D.reserve=r;S.guests=S.guests.slice(0,r);renderSheet()},
 guestOut:d=>{S.guests=S.guests.filter(g=>g.id!==d.id);renderSheet()},
 defSim:()=>{startHomeAttack();closeSheet();refreshAll()},
 sendTo:d=>{S.sendTo=+d.i;openSheet('sendpick')},
 sendDef:d=>{const i=S.sendTo,o=OTHERS[i],k=K(d.id);if(!o||!k)return;if(S.sent.length>=SEND_MAX)return toast(`You already have ${SEND_MAX} defenders out`);if(S.sent.some(s=>s.host===i))return toast('1 defender per home');if(o.free<=0)return toast('No open slots at this home');
  k.job='guard';S.sent.push({id:k.id,host:i});o.free--;o.dp+=dpow(k);calcVis();toast(`🛡 ${k.name} now guards ${o.n}'s home`);notify({ico:'🛡',tribe:true,txt:`You sent ${k.name} to defend ${o.n}`});openSheet('otherhome',{i});refreshAll()},
 recallSent:d=>{const s=S.sent.find(x=>x.id===d.id);if(!s)return;const k=K(s.id),o=OTHERS[s.host];if(k){k.job=null;placeCat(k,'HALL');o.dp=Math.max(40,o.dp-dpow(k))}o.free++;S.sent=S.sent.filter(x=>x!==s);calcVis();renderSheet();refreshAll()},
 atkHome:d=>attackHome(+d.i)};
