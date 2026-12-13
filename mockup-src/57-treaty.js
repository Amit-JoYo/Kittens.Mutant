/* ================= TREATIES: non-aggression, alliance, war, gifts ================= */
const TREATY_L={
 nap:{n:'Non-aggression pact',i:'🕊',c:'#6cc3ff',perks:['No attacks between your tribes','No friendly fire: catapults, raids and units ignore each other','Cross each other’s land freely']},
 ally:{n:'Alliance',i:'🤝',c:'#58d6a8',perks:['Everything in the pact','Joint defense: allied defenders join your raids (+30 defense each)','Joint attacks: shared “Attack here” pings, allies can join the same raid','Allied chat and shared pings','Treasury gifts to your ally']}};
const TACC={mp:true,np:true,sp:false,cc:false};
const GIFT_CAP=1000,GIFT_VAL={tuna:1,wood:1,gem:20},NOTICE=90;
const tOf=id=>TRIBES.find(t=>t.id===id)||{n:id,c:'#aaa'};
const tagOf=id=>(TLIST.find(t=>t.n===tOf(id).n)||{tag:id.toUpperCase()}).tag;
function hasAlliance(){return S.tribe.in&&S.tribe.treaties.some(t=>t.lvl==='ally')}
function allyDef(){return S.tribe.in?S.tribe.treaties.filter(t=>t.lvl==='ally').length*30:0}
function applyRel(){const T=S.tribe;TRIBES.forEach(t=>{if(t.mine)return;const war=(T.war||[]).includes(t.id),tr=T.in&&T.treaties.some(x=>x.id===t.id);t.rel=war?'enemy':tr?'ally':'neutral'});
 W.others.forEach(o=>{const t=TRIBES.find(x=>x.id===o.t);if(t)o.rel=t.rel})}
function tNote(ico,txt,x,y){notify({ico,tribe:true,txt,x,y});chatSystem('tribe',ico+' '+txt)}
function resolveProp(p){const T=S.tribe,n=tOf(p.id).n;T.tprops=T.tprops.filter(x=>x!==p);
 if(p.lvl==='ceasefire'){T.war=T.war.filter(x=>x!==p.id);applyRel();tNote('🕊',n+' accepted the ceasefire. The war is over');return}
 if(p.lvl==='ally'&&!TACC[p.id]){tNote('✖',n+' declined the alliance'+(p.id==='cc'?': you are at war':': they only offer a non-aggression pact'));return}
 if(T.war.includes(p.id)){tNote('✖',n+' declined: you are at war');return}
 const ex=T.treaties.find(t=>t.id===p.id);if(ex)ex.lvl=p.lvl;else T.treaties.push({id:p.id,lvl:p.lvl,since:Date.now(),ending:0});
 applyRel();tNote(TREATY_L[p.lvl].i,`${n} accepted: ${TREATY_L[p.lvl].n}`)}
function tickTreaties(){const T=S.tribe;if(!T.in)return;let ch=false;
 T.tprops.forEach(p=>{if(p.dir==='out'&&!p.hold&&++p.age>=8){resolveProp(p);ch=true}});
 T.treaties.slice().forEach(t=>{if(t.ending&&--t.ending<=0){T.treaties=T.treaties.filter(x=>x!==t);applyRel();tNote('💔','The treaty with '+tOf(t.id).n+' has ended');ch=true}});
 if(ch&&S.tab==='tribe')renderTribePage();else if(S.tab==='tribe'&&T.treaties.some(t=>t.ending))renderTribePage()}
const pillLvl=l=>`<span class="pill" style="color:${TREATY_L[l].c};border-color:${TREATY_L[l].c}">${TREATY_L[l].i} ${TREATY_L[l].n}</span>`;
function tabDip(T){const dp=can('diplo'),wr=can('war');
 const free=TRIBES.filter(t=>!t.mine&&!T.treaties.some(x=>x.id===t.id)&&!T.tprops.some(x=>x.id===t.id)&&!T.war.includes(t.id));
 let h=`<div class="card"><b>🤝 Treaties</b><div class="hint" style="margin:4px 0">Tribes can sign treaties without joining each other. Both levels stop <b>friendly fire</b>.</div>${Object.entries(TREATY_L).map(([k,L])=>`<div class="hint" style="margin-top:3px"><b style="color:${L.c}">${L.i} ${L.n}</b>: ${L.perks.join(' · ')}</div>`).join('')}</div>`;
 T.treaties.forEach(t=>{const o=tOf(t.id),ally=t.lvl==='ally',left=Math.max(0,GIFT_CAP-T.sent),tre=T.allyTre[t.id]||{tuna:0,wood:0,gem:0};
  h+=`<div class="card" style="border-color:${TREATY_L[t.lvl].c}"><div class="row"><div class="grow"><b style="color:${o.c}">${o.n}</b> <span class="pill">${tagOf(t.id)}</span><div class="hint">Signed ${Math.max(1,Math.round((Date.now()-t.since)/864e5))} d ago</div></div>${pillLvl(t.lvl)}</div>
  ${t.ending?`<div class="hint" style="color:var(--gold);margin:6px 0">⏳ Ending in <b>${mmss(t.ending)}</b> (demo speed, real notice is 24 h). You stay protected until then.</div><button class="btn ghost sm" data-act="tEndCancel" data-id="${t.id}" ${dp?'':'disabled'}>Keep the treaty</button>`:`<div class="row" style="margin-top:6px;flex-wrap:wrap">${t.lvl==='nap'?`<button class="btn gold sm" data-act="tUpgrade" data-id="${t.id}" ${dp&&!T.tprops.some(x=>x.id===t.id)?'':'disabled'}>Propose alliance</button>`:''}<button class="btn red sm" data-act="tEnd" data-id="${t.id}" ${dp?'':'disabled'}>End treaty (24 h notice)</button></div>`}
  ${ally?`<div style="margin-top:8px"><div class="row" style="flex-wrap:wrap"><button class="btn sm" data-act="tAllyChat">💬 Allied chat</button><button class="btn sm" data-act="tAllyPing" ${can('ping')?'':'disabled'}>⚔ Call allies (ping)</button></div>
  <div class="hint" style="margin:8px 0 4px">🎁 Gift to the ${o.n} treasury · ${left} of ${GIFT_CAP} left for you today · they hold ${tre.tuna} 🐟 ${tre.wood} 🪵 ${tre.gem} 💎 from us</div>
  <div class="row" style="flex-wrap:wrap"><button class="btn ghost sm" data-act="tGift" data-id="${t.id}" data-r="tuna" data-n="100" ${left>=100?'':'disabled'}>🐟 100</button><button class="btn ghost sm" data-act="tGift" data-id="${t.id}" data-r="wood" data-n="50" ${left>=50?'':'disabled'}>🪵 50</button><button class="btn ghost sm" data-act="tGift" data-id="${t.id}" data-r="gem" data-n="1" ${left>=20?'':'disabled'}>💎 1</button></div><div class="hint" style="margin-top:4px">Treasury gifts only. Nothing goes to individual players. Everything is logged.</div></div>`:''}</div>`});
 const inc=T.tprops.filter(p=>p.dir==='in'),out=T.tprops.filter(p=>p.dir==='out');
 if(inc.length)h+=`<div class="card" style="border-color:var(--gold)"><b>📨 Proposals for you</b>${inc.map(p=>`<div class="row" style="margin-top:6px"><span class="grow"><b style="color:${tOf(p.id).c}">${tOf(p.id).n}</b> offers<br>${pillLvl(p.lvl)}</span><button class="btn green sm" data-act="tPropAccept" data-id="${p.id}" ${dp?'':'disabled'}>Accept</button><button class="btn red sm" data-act="tPropCancel" data-id="${p.id}">✕</button></div>`).join('')}</div>`;
 if(out.length)h+=`<div class="card"><b>⏳ Waiting for an answer</b>${out.map(p=>`<div class="row" style="margin-top:6px"><span class="grow">${tOf(p.id).n} · ${p.lvl==='ceasefire'?'ceasefire':TREATY_L[p.lvl].n}</span><span class="pill mid">pending</span><button class="btn ghost sm" data-act="tPropCancel" data-id="${p.id}">Cancel</button></div>`).join('')}</div>`;
 h+=`<div class="card"><b>Propose a treaty</b><div class="row" style="margin-top:6px;flex-wrap:wrap"><select id="tTr" class="in grow">${free.map(t=>`<option value="${t.id}">${t.n}</option>`).join('')||'<option value="">No tribe available</option>'}</select><select id="tTl" class="in"><option value="nap">🕊 Non-aggression</option><option value="ally">🤝 Alliance</option></select><button class="btn sm" data-act="tPropose" ${dp&&free.length?'':'disabled'}>Send</button></div>${dp?'':'<div class="hint">Needs the “Propose & end treaties” permission.</div>'}</div>`;
 h+=`<div class="card"><b>⚔ Wars</b>${T.war.map(id=>`<div class="row" style="margin-top:6px"><span class="grow"><b style="color:${tOf(id).c}">${tOf(id).n}</b><div class="hint">At war · raids on our land · war points ${T.pts}</div></div>${T.tprops.some(x=>x.id===id)?'<span class="pill mid">ceasefire sent</span>':`<button class="btn ghost sm" data-act="tCease" data-id="${id}" ${wr?'':'disabled'}>Ceasefire</button>`}</div>`).join('')||'<div class="hint" style="margin-top:4px">No wars right now.</div>'}
 <div class="row" style="margin-top:8px"><select id="tWar" class="in grow">${TRIBES.filter(t=>!t.mine&&!T.war.includes(t.id)).map(t=>`<option value="${t.id}">${t.n}</option>`).join('')}</select><button class="btn red sm" data-act="tWar" ${wr?'':'disabled'}>Declare war</button></div>${wr?'<div class="hint" style="margin-top:4px">You can’t declare war on a tribe you have a treaty with: end it first.</div>':'<div class="hint" style="margin-top:4px">Needs the “Declare war & ceasefire” permission.</div>'}</div>`;
 return h}
const ACT_TREATY={
 tPropose:()=>{const T=S.tribe,id=$('#tTr').value,lvl=$('#tTl').value;if(!id||!can('diplo'))return;if(T.war.includes(id))return toast('At war: propose a ceasefire first');
  T.tprops.push({id,lvl,dir:'out',age:0});tNote('📤','Treaty proposed to '+tOf(id).n+': '+TREATY_L[lvl].n);renderTribePage()},
 tUpgrade:d=>{S.tribe.tprops.push({id:d.id,lvl:'ally',dir:'out',age:0});tNote('📤','Alliance proposed to '+tOf(d.id).n);renderTribePage()},
 tPropAccept:d=>{const p=S.tribe.tprops.find(x=>x.id===d.id&&x.dir==='in');if(!p)return;S.tribe.tprops=S.tribe.tprops.filter(x=>x!==p);
  const ex=S.tribe.treaties.find(t=>t.id===p.id);if(ex)ex.lvl=p.lvl;else S.tribe.treaties.push({id:p.id,lvl:p.lvl,since:Date.now(),ending:0});applyRel();tNote(TREATY_L[p.lvl].i,`${tOf(p.id).n} and your tribe signed: ${TREATY_L[p.lvl].n}`);refreshAll()},
 tPropCancel:d=>{S.tribe.tprops=S.tribe.tprops.filter(x=>x.id!==d.id);renderTribePage()},
 tEnd:d=>{const t=S.tribe.treaties.find(x=>x.id===d.id);if(!t||t.ending)return;t.ending=NOTICE;tNote('⏳','Treaty with '+tOf(d.id).n+' will end in 24 h');renderTribePage()},
 tEndCancel:d=>{const t=S.tribe.treaties.find(x=>x.id===d.id);if(t)t.ending=0;tNote('🤝','You kept the treaty with '+tOf(d.id).n);renderTribePage()},
 tGift:d=>{const T=S.tribe,v=+d.n*GIFT_VAL[d.r];if(T.sent+v>GIFT_CAP)return toast('Daily gift limit reached');const c={};c[d.r]=+d.n;if(!spend(c))return;T.sent+=v;
  const a=T.allyTre[d.id]=T.allyTre[d.id]||{tuna:0,wood:0,gem:0};a[d.r]+=+d.n;tNote('🎁',`You gifted ${d.n} ${d.r} to ${tOf(d.id).n}`);pushMsg('ally',{f:'Selene ['+tagOf(d.id)+']',t:'Thank you! 💖'});refreshAll()},
 tWar:()=>{const T=S.tribe,id=$('#tWar').value;if(!id||!can('war'))return;if(T.treaties.some(t=>t.id===id))return toast('End the treaty first (24 h notice)');
  T.tprops=T.tprops.filter(x=>x.id!==id);T.war.push(id);applyRel();tNote('⚔','War declared on '+tOf(id).n);renderTribePage()},
 tCease:d=>{S.tribe.tprops.push({id:d.id,lvl:'ceasefire',dir:'out',age:0});tNote('📤','Ceasefire proposed to '+tOf(d.id).n);renderTribePage()},
 tDipOpen:()=>{ACT.nav({t:'tribe'});S.tribe.tab='dip';renderTribePage()},
 tAllyChat:()=>{ACT.nav({t:'chat'});S.chat.tab='ally';S.chat.open=null;renderChatPage();dots()},
 tAllyPing:()=>{S.sigScope='ally';ACT.nav({t:'world'});startSig('ping','attack');toast('Tap the map: the ping goes to your tribe and your allies')}};
