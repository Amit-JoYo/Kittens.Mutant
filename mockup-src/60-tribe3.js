/* ================= TRIBE v7: cannonballs, cut-off timers, HQ loot and repair, wars with a 12 h warning, leader succession ================= */
const CUT_STEP=10; /* demo speed: 1 s = 10 s, so the 5-minute cut-off timer takes 30 s */
const warOn=()=>!!S.tribe.in&&((S.tribe.war||[]).length>0||(S.tribe.wp||[]).length>0);
const WAR_LINES=['catapults are loaded','need defenders at the HQ','repairing the north tower','rally at the HQ in 10','who has spare wood for the forge?','their raiders go for the chain','hold the walls!'];
function warMsg(t){if(S.chat&&S.chat.ch.war)pushMsg('war',{sys:1,t})}
function takeOver(s,tk){const i=MYT.structs.indexOf(s);if(i<0)return;MYT.structs.splice(i,1);const p=PROPS.find(q=>q.s===s);if(p)p.tr=tk;s.cut=false;s.neutral=false;s.cutT=0;tk.structs.push(s);
 tNote('⚑',`${tk.n} captured your neutral ${TBUILD[s.type].n}`,s.x,s.y)}
function hqDestroyed(by){const T=S.tribe,l={...T.tre},ammo=T.ammo+T.dp+T.fo;T.tre={tuna:0,wood:0,gem:0};T.ammo=T.dp=T.fo=0;T.hqHp=25;MYT.structs.forEach(s=>{s.hurt=true});
 const txt=`💥 ${by} destroyed your HQ and took everything stored: ${l.tuna} 🐟 ${l.wood} 🪵 ${l.gem} 💎 and ${ammo} 🪨. Rebuild the HQ and repair the buildings`;
 tNote('💥',txt,MYT.x,MYT.y);warMsg(txt);toast('💥 HQ destroyed! The storage was looted');refreshAll()}
function succession(){const T=S.tribe,L=T.members.find(m=>m.r==='leader');if(!L)return;const rest=T.members.filter(m=>m!==L);if(!rest.length)return;
 const best=Math.min(...rest.map(m=>roleIdx(m.r))),pool=rest.filter(m=>roleIdx(m.r)===best),nl=rnd(pool),how=coLeads().includes(nl.n)?'a co-leader':best<T.roles.length-1?'the highest rank available':'a random member';
 L.r='member';L.on=0;L.seen=30;nl.r='leader';tNote('👑',`${L.n} was offline for 30 days and was demoted. ${nl.n} (${how}) is the new Leader`);if(nl.n==='You')toast('👑 You are now the Leader');refreshAll()}
function tickTribe(n){const T=S.tribe;if(!T.in)return;
 const ok=t=>MYT.structs.filter(s=>s.type===t&&!s.cut&&!s.hurt).length,forges=ok('forge'),depots=ok('depot'),catas=ok('cata');
 if(forges&&n%12===0&&T.tre.wood>=4){const room=depots?60*depots-T.dp:10-T.fo;if(room>0){T.tre.wood-=4;if(depots)T.dp++;else T.fo++}}
 if(depots&&T.dp>0&&T.ammo<10*catas&&n%2===0){const m=Math.min(2,T.dp,10*catas-T.ammo);T.dp-=m;T.ammo+=m}
 MYT.structs.slice().forEach(s=>{if(s.cut){s.cutT=(s.cutT||0)+CUT_STEP;if(s.cutT>=300&&!s.neutral){s.neutral=true;s.neutT=0;tNote('⚪',`${TBUILD[s.type].n} turned neutral after 5 minutes cut off`,s.x,s.y)}
   if(s.neutral){s.neutT+=CUT_STEP;if(s.neutT>=60&&Math.random()<.04)takeOver(s,TRIBES.find(t=>T.war.includes(t.id))||TRIBES[1])}}else if(s.cutT||s.neutral){s.cutT=0;s.neutral=false}});
 (T.wp||[]).slice().forEach(w=>{w.left-=DEMO_X;if(w.left<=0){T.wp=T.wp.filter(x=>x!==w);T.treaties=T.treaties.filter(t=>t.id!==w.id);T.tprops=T.tprops.filter(x=>x.id!==w.id);if(!T.war.includes(w.id))T.war.push(w.id);applyRel();
   tNote('⚔',`The war with ${tOf(w.id).n} has begun`);warMsg(`⚔ The war with ${tOf(w.id).n} has begun`);refreshAll()}});
 if(n%330===200&&!(T.wp||[]).some(w=>w.dir==='in')){const c=TRIBES.filter(t=>!t.mine&&!T.war.includes(t.id)&&!(T.wp||[]).some(w=>w.id===t.id));if(c.length){const t=rnd(c);T.wp.push({id:t.id,left:12*3600,dir:'in'});tNote('⚔',`${t.n} declared war on us. It starts in 12 h`,MYT.x,MYT.y);warMsg(`⚔ ${t.n} declared war on us. It starts in 12 h`)}}
 if(warOn()&&n%29===7&&S.chat.ch.war)pushMsg('war',{f:rnd(['StarPaw','NyaNya','Tofu','Miso']),t:rnd(WAR_LINES)});
 if(S.tab==='tribe'&&(T.tab==='land'||T.tab==='over'))renderTribePage()}
const ACT_TRIBE3={
 tLoad:()=>{const T=S.tribe,n=Math.min(T.fo,10*structCount('cata')-T.ammo);if(n<=0)return;T.fo-=n;T.ammo+=n;tNote('🎯',`You loaded ${n} cannonballs into the catapults`);renderTribePage()},
 tRepair:d=>{const T=S.tribe,s=MYT.structs.find(x=>x.id===d.id);if(!s||!s.hurt||T.tre.wood<30)return;T.tre.wood-=30;s.hurt=false;tNote('🔧',`${TBUILD[s.type].n} repaired`,s.x,s.y);renderTribePage()},
 tRepairHq:()=>{const T=S.tribe;if(T.tre.wood<100)return;T.tre.wood-=100;T.hqHp=100;tNote('🏰','The HQ was rebuilt',MYT.x,MYT.y);refreshAll()},
 tDemoHq:()=>hqDestroyed('Claw Clan'),tDemoSucc:()=>succession()};
