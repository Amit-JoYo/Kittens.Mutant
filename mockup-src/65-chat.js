/* ================= CHAT: server, tribe, private, friends, groups ================= */
const BOT_LINES=['lol nice','on my way!','who needs a vacuum lair squad?','Galaxy fur finally!! 🌌','selling nothing, trading 1 per week haha','that raid was close','anyone up for the boss?','👍','brb feeding babies','my litter just opened... 10/1/1 again 😭','need wood for a catapult','ping me when the siege starts'];
const BOT_NAMES=['Kito','Lynx','Mew','Toro','Nori','Zuzu','Cleo','Oreo','Pip','Rex'];
S.chat={tab:'server',open:null,stk:false,pick:[],ch:{
 server:{n:'Server · Whiskerton #1',m:[{f:'Toro',t:'gm all! anyone hunting the Lv 80 dog?',ts:Date.now()-900000},{f:'Cleo',t:'trading is limited to 1 kitten a week now',ts:Date.now()-600000},{f:'Pip',t:'😹',ts:Date.now()-300000}],u:0},
 tribe:{n:'Tribe',m:[{f:'StarPaw',t:'Claw Clan is scouting the east wall!',ts:Date.now()-500000},{f:'Miso',t:'donated 200 wood to the catapult',ts:Date.now()-200000}],u:0},
 ally:{n:'Allies',m:[{f:'Selene [MP]',t:'Moon Paws has your back on the east side',ts:Date.now()-700000},{f:'Orion [MP]',t:'sent a few defenders to your walls',ts:Date.now()-300000}],u:0},
 war:{n:'War room',m:[{f:'StarPaw',t:'We are at war with Claw Clan. Keep the catapults loaded and the wall repaired',ts:Date.now()-600000},{f:'NyaNya',t:'forge is making cannonballs, the depot is filling',ts:Date.now()-240000}],u:0},
 'dm:StarPaw':{n:'StarPaw',type:'dm',m:[{f:'StarPaw',t:'can you lend a squad for the fort tonight?',ts:Date.now()-400000}],u:1},
 'dm:NyaNya':{n:'NyaNya',type:'dm',m:[{f:'You',t:'thanks for the tip!',ts:Date.now()-800000}],u:0},
 'grp:g1':{n:'Raid squad',type:'grp',members:['StarPaw','Miso','Tofu'],m:[{f:'Miso',t:'siege starts in 2h, stage at the center',ts:Date.now()-100000}],u:1}},
 friends:[{n:'StarPaw',on:1},{n:'NyaNya',on:1},{n:'Kito',on:0},{n:'Mew',on:1}]};
const chUnread=()=>Object.entries(S.chat.ch).reduce((s,[id,c])=>s+((S.tab==='chat'&&curCh()===id)?0:c.u),0);
const curCh=()=>S.chat.tab==='server'?'server':S.chat.tab==='tribe'?'tribe':S.chat.tab==='ally'?'ally':S.chat.tab==='war'?'war':S.chat.open;
function pushMsg(id,msg){const c=S.chat.ch[id];if(!c)return;c.m.push({ts:Date.now(),...msg});if(c.m.length>80)c.m.shift();if(!(S.tab==='chat'&&curCh()===id))c.u++;dots&&dots();if(S.tab==='chat')renderChatPage()}
function chatSystem(id,text,jump){pushMsg(id,{sys:1,t:text,...(jump||{})})}
function botReply(id){const c=S.chat.ch[id];if(!c)return;const who=c.type==='dm'?c.n:c.type==='grp'?rnd(c.members):rnd(BOT_NAMES);setTimeout(()=>pushMsg(id,{f:who,t:rnd(BOT_LINES)}),1200+Math.random()*1800)}
function tickChat(n){if(n%14===0)pushMsg('server',{f:rnd(BOT_NAMES),t:rnd(BOT_LINES)});if(n%31===0&&S.tribe.in)pushMsg('tribe',{f:rnd(['StarPaw','NyaNya','Miso','Tofu']),t:rnd(BOT_LINES)});
 if(n%47===20&&S.tribe.in){const by=rnd(['StarPaw','NyaNya','Tofu']),type=rnd(['danger','help','notice','attack','gather']),x=MYT.x+rf(-700,700),y=MYT.y+rf(-600,400);addPing(type,x,y,by)}
 if(hasAlliance()){const a=S.tribe.treaties.find(t=>t.lvl==='ally'),at=tOf(a.id);if(n%37===11)pushMsg('ally',{f:rnd(['Selene','Orion','Nox'])+' ['+tagOf(a.id)+']',t:rnd(BOT_LINES)});
  if(n%83===40)addPing(rnd(['danger','help','attack']),at.x+rf(-500,500),at.y+rf(-400,500),'Selene ['+tagOf(a.id)+']','ally')}}
function chatBody(id){const c=S.chat.ch[id];c.u=0;const last=c.m.slice(-40);
 return`<div class="card" style="padding:6px;max-height:${S.chat.stk?250:380}px;overflow-y:auto" id="cLog">${last.map(m=>m.sys?`<div class="msg sys"><div class="b">${m.t}${m.x!=null?` <button class="btn ghost sm" style="padding:2px 8px" data-act="jumpXY" data-x="${m.x}" data-y="${m.y}">Jump</button>`:''}</div></div>`:`<div class="msg ${m.f==='You'?'me':''}"><div class="b">${m.f!=='You'?`<div class="nm">${m.f}</div>`:''}${STICKERS.includes(m.t)?`<span class="stk">${m.t}</span>`:m.t.replace(/</g,'&lt;')}<div class="hint" style="font-size:9px">${ago(m.ts)}</div></div></div>`).join('')||'<div class="hint">No messages yet. Say meow!</div>'}</div>
 ${S.chat.stk?`<div class="card" style="padding:6px">${STICKERS.map(e=>`<button class="chip stk" style="padding:3px 7px" data-act="cSticker" data-e="${e}">${e}</button>`).join('')}</div>`:''}
 <div class="row"><button class="btn ghost sm" data-act="cStk">😺</button><input id="cMsg" class="in grow" placeholder="Message ${c.n}…"><button class="btn" data-act="cSend">Send</button></div>`}
function renderChatPage(){const p=$('#page'),C=S.chat;p.style.display='block';const st=p.scrollTop,prev=$('#cMsg')?$('#cMsg').value:'';const un=id=>C.ch[id]?C.ch[id].u:0;
 const dms=Object.entries(C.ch).filter(([id,c])=>c.type==='dm'),grps=Object.entries(C.ch).filter(([id,c])=>c.type==='grp'),dmU=dms.reduce((s,[i,c])=>s+c.u,0),gU=grps.reduce((s,[i,c])=>s+c.u,0);
 let h=`<div class="tabs">${[['server','🌍 Server',un('server')],['tribe','🛡 Tribe',un('tribe')],...(hasAlliance()?[['ally','🤝 Allies',un('ally')]]:[]),...(warOn()?[['war','⚔ War',un('war')]]:[]),['dm','✉ Private',dmU],['grp','👥 Groups',gU],['fr','⭐ Friends',0]].map(t=>`<button class="${C.tab===t[0]?'on':''}" data-act="cTab" data-v="${t[0]}">${t[1]}${t[2]?` (${t[2]})`:''}</button>`).join('')}</div>`;
 if(C.tab==='ally'&&!hasAlliance())C.tab='server';
 if(C.tab==='war'&&!warOn())C.tab='server';
 if(C.tab==='server')h+=chatBody('server');
 else if(C.tab==='war')h+=chatBody('war');
 else if(C.tab==='ally')h+=chatBody('ally');
 else if(C.tab==='tribe')h+=S.tribe.in?chatBody('tribe'):'<div class="card hint">Join a tribe to use tribe chat. Open the Tribe tab to search or create one.</div>';
 else if(C.tab==='dm'||C.tab==='grp'){const list=C.tab==='dm'?dms:grps;
  if(C.open&&C.ch[C.open]&&(C.ch[C.open].type===C.tab))h+=`<div class="row" style="margin-bottom:6px"><button class="btn ghost sm" data-act="cBack">‹ Back</button><b>${C.ch[C.open].n}</b>${C.ch[C.open].type==='grp'?`<span class="hint">· ${C.ch[C.open].members.join(', ')}</span>`:''}</div>`+chatBody(C.open);
  else{h+=list.map(([id,c])=>`<div class="lrow" data-act="cOpen" data-id="${id}"><div style="font-size:22px">${c.type==='dm'?'✉':'👥'}</div><div class="grow"><b style="font-size:12px">${c.n}</b><div class="hint">${c.m.length?(c.m[c.m.length-1].f||'')+': '+c.m[c.m.length-1].t.slice(0,40):'No messages'}</div></div>${c.u?`<span class="pill" style="color:var(--red);border-color:var(--red)">${c.u}</span>`:''}</div>`).join('')||'<div class="hint">Nothing here yet.</div>';
   if(C.tab==='dm')h+=`<div class="card" style="margin-top:8px"><b>New private message</b><div class="row" style="margin-top:6px"><input id="cDmName" class="in grow" placeholder="Player name"><button class="btn gold sm" data-act="cDmNew">Open</button></div></div>`;
   else h+=`<div class="card" style="margin-top:8px"><b>Create a group</b><div class="hint" style="margin:4px 0">Pick friends to add:</div><div>${S.chat.friends.map(f=>`<label class="chk"><input type="checkbox" ${C.pick.includes(f.n)?'checked':''} data-chg="cPick" data-n="${f.n}"> ${f.n}</label>`).join('')}</div><div class="row" style="margin-top:6px"><input id="cGrpName" class="in grow" placeholder="Group name"><button class="btn gold sm" data-act="cGrpNew">Create</button></div></div>`}}
 else h+=`<div class="card"><b>Friends</b>${C.friends.map(f=>`<div class="row" style="padding:5px 0;border-bottom:1px solid var(--line)"><span style="width:8px;height:8px;border-radius:50%;background:${f.on?'#58d6a8':'#555'}"></span><span class="grow">${f.n} <span class="hint">${f.on?'online':'offline'}</span></span><button class="btn ghost sm" data-act="cDm" data-n="${f.n}">Message</button><button class="btn red sm" data-act="cFrDel" data-n="${f.n}">✕</button></div>`).join('')||'<div class="hint">No friends yet.</div>'}<div class="row" style="margin-top:8px"><input id="cFrName" class="in grow" placeholder="Add friend by name"><button class="btn gold sm" data-act="cFrAdd">Add</button></div></div>`;
 p.innerHTML=h;p.scrollTop=st;const m=$('#cMsg');if(m&&prev)m.value=prev;const lg=$('#cLog');if(lg)lg.scrollTop=1e9}
const ACT_CHAT={
 cTab:d=>{S.chat.tab=d.v;S.chat.open=null;renderChatPage();dots()},cOpen:d=>{S.chat.open=d.id;renderChatPage();dots()},cBack:()=>{S.chat.open=null;renderChatPage();dots()},
 cSend:()=>{const id=curCh(),i=$('#cMsg');if(!id||!i)return;const v=i.value.trim();if(!v)return;i.value='';pushMsg(id,{f:'You',t:v});if(id!=='tribe'||Math.random()<.5)botReply(id)},
 cStk:()=>{S.chat.stk=!S.chat.stk;renderChatPage()},cSticker:d=>{const id=curCh();pushMsg(id,{f:'You',t:d.e});S.chat.stk=false;if(id!=='tribe')botReply(id)},
 cFrAdd:()=>{const n=$('#cFrName').value.trim();if(!n||S.chat.friends.some(f=>f.n===n))return;S.chat.friends.push({n,on:Math.random()<.5});toast('Friend request accepted: '+n);renderChatPage()},cFrDel:d=>{S.chat.friends=S.chat.friends.filter(f=>f.n!==d.n);renderChatPage()},
 cDm:d=>{ACT_CHAT.cDmOpen(d.n)},cDmNew:()=>{const n=$('#cDmName').value.trim();if(n)ACT_CHAT.cDmOpen(n)},
 cDmOpen:n=>{const id='dm:'+n;if(!S.chat.ch[id])S.chat.ch[id]={n,type:'dm',m:[],u:0};S.chat.tab='dm';S.chat.open=id;renderChatPage()},
 cPick:(d,v)=>{const p=S.chat.pick;if(v&&!p.includes(d.n))p.push(d.n);if(!v)S.chat.pick=p.filter(x=>x!==d.n)},
 cGrpNew:()=>{const n=$('#cGrpName').value.trim()||'New group';if(!S.chat.pick.length)return toast('Pick at least one friend');const id='grp:'+uid();S.chat.ch[id]={n,type:'grp',members:[...S.chat.pick],m:[{sys:1,t:'Group created',ts:Date.now()}],u:0};S.chat.pick=[];S.chat.open=id;renderChatPage()}};
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='cMsg')ACT_CHAT.cSend()});
