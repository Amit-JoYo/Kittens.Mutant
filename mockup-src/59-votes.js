/* ================= CO-LEADER VOTES for treaties and wars ================= */
const DEMO_X=600; /* demo speed: 1 s = 10 min, so a 24 h vote runs in 2.4 min */
const coLeads=()=>S.tribe.members.filter(m=>m.r!=='leader'&&roleOf(m.r)&&(roleOf(m.r).p.diplo||roleOf(m.r).p.war)).map(m=>m.n);
const needYes=()=>Math.floor(coLeads().length/2)+1;
const isLeader=()=>{const m=myM();return !!m&&m.r==='leader'};
const vtxt=v=>{const n=tOf(v.id).n;switch(v.k){case'propose':return`${TREATY_L[v.lvl].i} ${TREATY_L[v.lvl].n} with ${n}`;case'upgrade':return`${TREATY_L.ally.i} Alliance with ${n}`;case'accept':{const p=S.tribe.tprops.find(x=>x.id===v.id&&x.dir==='in');return`Accept ${p?TREATY_L[p.lvl].n:'the treaty'} from ${n}`}case'end':return`💔 End the treaty with ${n}`;case'war':return`⚔ Declare war on ${n} (starts 12 h later)`;case'cease':return`🕊 Propose a ceasefire to ${n}`}return v.k};
const EXEC={
 propose:v=>{const T=S.tribe;if(T.war.includes(v.id))return toast('At war: propose a ceasefire first');T.tprops.push({id:v.id,lvl:v.lvl,dir:'out',age:0});tNote('📤','Treaty proposed to '+tOf(v.id).n+': '+TREATY_L[v.lvl].n)},
 upgrade:v=>{S.tribe.tprops.push({id:v.id,lvl:'ally',dir:'out',age:0});tNote('📤','Alliance proposed to '+tOf(v.id).n)},
 accept:v=>{const T=S.tribe,p=T.tprops.find(x=>x.id===v.id&&x.dir==='in');if(!p)return;T.tprops=T.tprops.filter(x=>x!==p);const ex=T.treaties.find(t=>t.id===p.id);if(ex)ex.lvl=p.lvl;else T.treaties.push({id:p.id,lvl:p.lvl,since:Date.now(),ending:0});applyRel();tNote(TREATY_L[p.lvl].i,`${tOf(p.id).n} and your tribe signed: ${TREATY_L[p.lvl].n}`)},
 end:v=>{const t=S.tribe.treaties.find(x=>x.id===v.id);if(!t||t.ending)return;t.ending=NOTICE;tNote('⏳','Treaty with '+tOf(v.id).n+' will end in 24 h')},
 war:v=>{const T=S.tribe;if(T.war.includes(v.id)||(T.wp||[]).some(w=>w.id===v.id))return;T.tprops=T.tprops.filter(x=>x.id!==v.id);T.wp=T.wp||[];T.wp.push({id:v.id,left:12*3600,dir:'out'});tNote('⚔','War declared on '+tOf(v.id).n+'. It starts in 12 h, so both sides can prepare');warMsg('⚔ War declared on '+tOf(v.id).n+'. It starts in 12 h')},
 cease:v=>{S.tribe.tprops.push({id:v.id,lvl:'ceasefire',dir:'out',age:0});tNote('📤','Ceasefire proposed to '+tOf(v.id).n)}};
S.tribe.votes=[{vid:'v0',k:'cease',id:'cc',by:'NyaNya',yes:['NyaNya'],no:[],left:20*3600}];S.tribe.voteH=24;
S.tribe.votes.forEach(v=>v.txt=vtxt(v));
/* The one entry point for every diplomatic action: the Leader (or a lone co-leader) acts at once, several co-leaders must vote */
function diploGate(v){const T=S.tribe,me=myM(),cl=coLeads();
 if(isLeader()||cl.length<2){EXEC[v.k](v);refreshAll();return}
 if(T.votes.some(x=>x.k===v.k&&x.id===v.id))return toast('A vote for this is already open');
 const nv={vid:uid(),...v,by:me.n,yes:[me.n],no:[],left:(T.voteH||24)*3600,txt:vtxt(v)};T.votes.push(nv);
 tNote('🗳',`${me.n} proposed: ${nv.txt}. Co-leaders vote for up to ${T.voteH} h`);toast(`🗳 With ${cl.length} co-leaders this needs a vote (${needYes()} of ${cl.length}). The Leader can decide at any time`);
 if(!checkVote(nv))refreshAll()}
function settle(v,pass,why){const T=S.tribe;T.votes=T.votes.filter(x=>x!==v);
 if(pass){tNote('✅',`Vote passed: ${v.txt} (${why})`);EXEC[v.k](v)}else tNote('✖',`Vote failed: ${v.txt} (${why})`);refreshAll()}
function checkVote(v){const M=coLeads().length,need=needYes();
 if(v.yes.length>=need){settle(v,true,'majority');return true}if(v.no.length>M-need){settle(v,false,'majority against');return true}return false}
function voteCast(vid,yes){const T=S.tribe,v=T.votes.find(x=>x.vid===vid),me=myM();if(!v)return;if(!coLeads().includes(me.n))return toast('Only co-leaders vote');
 v.yes=v.yes.filter(n=>n!==me.n);v.no=v.no.filter(n=>n!==me.n);(yes?v.yes:v.no).push(me.n);toast('Vote recorded');if(!checkVote(v))renderTribePage()}
function leaderVote(vid,yes){const v=S.tribe.votes.find(x=>x.vid===vid);if(!v||!isLeader())return;settle(v,yes,'the Leader decided')}
function tickVotes(n){const T=S.tribe;if(!T.in)return;const cl=coLeads();
 T.votes.slice().forEach(v=>{v.left-=DEMO_X;
  cl.forEach(c=>{if(c==='You'||v.yes.includes(c)||v.no.includes(c)||Math.random()>.03)return;const yes=Math.random()<.75;(yes?v.yes:v.no).push(c);tNote('🗳',`${c} voted ${yes?'yes':'no'}: ${v.txt}`)});
  if(checkVote(v))return;if(v.left<=0)settle(v,v.yes.length>=needYes(),'time ran out')});
 if(S.tab==='tribe'&&T.tab==='dip'&&T.votes.length)renderTribePage();
 if(n%120===60&&!T.votes.length&&cl.length>=2&&!isLeader()){const free=TRIBES.filter(t=>!t.mine&&!T.treaties.some(x=>x.id===t.id)&&!T.war.includes(t.id)&&!T.tprops.some(x=>x.id===t.id));if(free.length){const t=rnd(free),v={vid:uid(),k:'propose',id:t.id,lvl:'nap',by:'NyaNya',yes:['NyaNya'],no:[],left:(T.voteH||24)*3600};v.txt=vtxt(v);T.votes.push(v);tNote('🗳','NyaNya proposed: '+v.txt+'. Your vote is needed')}}}
function votesCard(T){const cl=coLeads(),need=needYes(),me=myM(),lead=isLeader(),isCo=cl.includes(me.n);
 const gov=lead?'You are the Leader: your decisions apply immediately, and you can end any vote by approving or declining it.':cl.length<2?'There is only one co-leader, so their decisions apply immediately (a double-lead).':`With ${cl.length} co-leaders, every treaty or war a co-leader proposes needs a <b>vote</b>: ${need} of ${cl.length} must agree within ${T.voteH} h. This protects the tribe from one co-leader acting alone while the Leader is away. The Leader can end any vote by approving or declining.`;
 return`<div class="card" style="${T.votes.length?'border-color:var(--gold)':''}"><b>🗳 Co-leader votes${T.votes.length?` (${T.votes.length})`:''}</b><div class="hint" style="margin:4px 0">${gov}</div>
 ${lead?`<div class="row" style="margin:6px 0"><span class="hint grow">Voting window</span><select class="in" data-chg="tVoteH">${[12,18,24].map(h=>`<option value="${h}" ${T.voteH===h?'selected':''}>${h} h</option>`).join('')}</select></div>`:''}
 ${T.votes.map(v=>`<div class="card" style="border-color:var(--gold);margin:6px 0 0"><b style="font-size:13px">${v.txt}</b><div class="hint">Proposed by ${v.by} · ⏳ ${fmtH(v.left)} left (demo speed)</div><div style="margin:5px 0;display:flex;flex-wrap:wrap;gap:4px">${cl.map(n=>`<span class="pill" style="${v.yes.includes(n)?'color:var(--green);border-color:var(--green)':v.no.includes(n)?'color:var(--red);border-color:var(--red)':''}">${n} ${v.yes.includes(n)?'✔':v.no.includes(n)?'✖':'…'}</span>`).join('')}</div>
  ${lead?`<div class="row"><button class="btn green sm grow" data-act="tLeaderVote" data-vid="${v.vid}" data-v="yes">Approve now</button><button class="btn red sm grow" data-act="tLeaderVote" data-vid="${v.vid}" data-v="no">Decline now</button></div>`
   :isCo?`<div class="row"><button class="btn ${v.yes.includes(me.n)?'green':'ghost'} sm grow" data-act="tVote" data-vid="${v.vid}" data-v="yes">Vote yes</button><button class="btn ${v.no.includes(me.n)?'red':'ghost'} sm grow" data-act="tVote" data-vid="${v.vid}" data-v="no">Vote no</button></div><div class="hint" style="margin-top:4px">Needs ${need} yes of ${cl.length}. It passes or fails as soon as the result is certain.</div>`:'<div class="hint">Only co-leaders vote.</div>'}</div>`).join('')||'<div class="hint">No open votes.</div>'}
 <button class="btn ghost sm" style="margin-top:8px" data-act="tDemoRole">🧪 Demo: view as ${lead?'a co-leader (Officer)':'the Leader'}</button></div>`}
