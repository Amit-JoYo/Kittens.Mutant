/* ================= TRIBE actions ================= */
const ACT_TRIBE={
 tTab:d=>{S.tribe.tab=d.v;if(d.v==='alerts'){}renderTribePage()},tFilter:d=>{S.tribe.filt=d.v;renderTribePage()},tSearch:()=>{S.tribe.search=$('#tSearch').value;renderTribePage()},tNF:d=>{S.tribe.nfilt=d.v;renderTribePage()},
 tAccept:d=>{const t=TLIST.find(x=>x.n===d.n)||{n:d.n,tag:d.n.slice(0,2).toUpperCase(),lv:3,buff:'+5% gather'};joinTribe(t,'member');S.tribe.received=[]},
 tJoin:d=>{const t=TLIST.find(x=>x.n===d.n);if(t.mode==='request'){toast('Request sent to '+t.n+'. A leader will review it');return}joinTribe(t,'recruit')},
 tCreate:()=>{const n=$('#tName').value.trim();if(!n)return toast('Name your tribe first');if(!spend({tuna:500,wood:100}))return;const T=S.tribe;Object.assign(T,{in:true,name:n,tag:n.slice(0,2).toUpperCase(),lv:1,hqXp:5,contrib:0,desc:'A brand new tribe.',mode:'open',buffs:['+2% gather'],members:[{n:'You',r:'leader',pw:900,on:1}],requests:[],invites:[],marks:[],treaties:[],tprops:[],sent:0,allyTre:{},votes:[],voteH:24,tre:{tuna:0,wood:0,gem:0},tab:'over',code:'KTN-'+n.slice(0,2).toUpperCase()+'-'+uid().slice(0,4).toUpperCase()});MYT.n=n;applyRel();toast('Tribe created! Build towers to claim land');refreshAll()},
 tLeave:()=>{S.tribe.in=false;S.tribe.search='';applyRel();toast('You left the tribe');refreshAll()},
 tDonate:d=>{const c={};c[d.r]=+d.n;if(!spend(c))return;const T=S.tribe;T.tre[d.r]+=+d.n;T.contrib+=+d.n*(d.r==='gem'?20:1);T.hqXp+=d.r==='gem'?8:d.r==='wood'?3:2;if(T.hqXp>=100){T.hqXp-=100;T.lv++;T.buffs.push('+2% HP');toast('🎉 Tribe HQ leveled up to '+T.lv);notify({ico:'🎉',tribe:true,txt:'HQ reached level '+T.lv})}else toast('Thanks for donating!');notify({ico:'💝',tribe:true,txt:`You donated ${d.n} ${d.r}`});refreshAll()},
 tPlace:d=>startPlace('struct',d.k),
 tDemolish:d=>{const s=MYT.structs.find(x=>x.id===d.id);if(!s)return;MYT.structs.splice(MYT.structs.indexOf(s),1);const i=PROPS.findIndex(p=>p.s===s);if(i>=0)PROPS.splice(i,1);markCircle(gS,s.x,s.y-10,22,0);recomputeTerr(MYT);buildTerrLayer();toast(TBUILD[s.type].n+' demolished'+(s.type==='tower'?': land cut off from the HQ is lost':''));refreshAll()},
 tAmmo:()=>{const n=S.inv.ammo||0;S.inv.ammo=0;S.tribe.ammo+=n;toast(`🪨 ${n} ammo loaded into the catapults`);notify({ico:'🪨',tribe:true,txt:`You loaded ${n} catapult ammo`});refreshAll()},
 donateAmmo:()=>ACT_TRIBE.tAmmo(),
 tRole:(d,v)=>{S.tribe.members[+d.i].r=v;renderTribePage()},tKick:d=>{const m=S.tribe.members.splice(+d.i,1)[0];notify({ico:'🚪',tribe:true,txt:m.n+' was removed'});toast(m.n+' was removed');renderTribePage()},
 tPerm:(d,v)=>{const r=roleOf(d.id);r.p[d.k]=!!v;toast('Permission updated')},
 tRoleAdd:()=>{const n=$('#tRoleName').value.trim();if(!n)return;S.tribe.roles.splice(S.tribe.roles.length-1,0,{id:'r'+uid().slice(0,4),n,p:perms('mark','ping')});toast('Role “'+n+'” added');renderTribePage()},
 tRoleDel:d=>{S.tribe.roles=S.tribe.roles.filter(r=>r.id!==d.id);renderTribePage()},
 tDescSave:()=>{S.tribe.desc=$('#tDesc').value.trim()||S.tribe.desc;toast('Description saved');renderTribePage()},tMode:(d,v)=>{S.tribe.mode=v},tLang:(d,v)=>{S.tribe.lang=v},tMin:(d,v)=>{S.tribe.minLvl=+v||0},
 tCopy:()=>{toast('Copied: '+S.tribe.code+' (ktn.game/join/'+S.tribe.code+')')},
 tInvite:()=>{const n=$('#tInvName').value.trim();if(!n)return;S.tribe.invites.push(n);notify({ico:'📨',tribe:true,txt:'You invited '+n});toast('Invitation sent to '+n);renderTribePage()},tInvCancel:d=>{S.tribe.invites.splice(+d.i,1);renderTribePage()},
 tReq:d=>{const r=S.tribe.requests.splice(+d.i,1)[0];if(+d.ok){S.tribe.members.push({n:r.n,r:'recruit',pw:r.lvl*60,on:1});notify({ico:'👋',tribe:true,txt:r.n+' joined the tribe'});toast(r.n+' joined as Recruit')}else toast('Request declined');renderTribePage()},
 tMarkDel:d=>{S.tribe.marks=S.tribe.marks.filter(m=>m.id!==d.id);S.marks.forEach(m=>{if(m.id===d.id)m.shared=false});renderTribePage()},
 tNotesAll:()=>{S.notes.forEach(n=>{if(n.tribe)n.read=true});dots();renderTribePage()},
 noteJump:d=>{const n=S.notes.find(x=>x.id===d.id);if(n){n.read=true;jumpTo(n.x,n.y,.6)}}};
function joinTribe(t,role){const T=S.tribe;Object.assign(T,{in:true,name:t.n,tag:t.tag,lv:t.lv,hqXp:40,contrib:0,desc:t.desc||'Welcome!',buffs:[t.buff,'+5% gather'],members:[{n:'StarPaw',r:'leader',pw:9840,on:1},{n:'NyaNya',r:'officer',pw:8410,on:1},{n:'You',r:role,pw:900,on:1},{n:'Miso',r:'member',pw:7200,on:0}],requests:[],treaties:[],tprops:[],sent:0,allyTre:{},votes:[],voteH:24,tab:'over'});MYT.n=t.n;applyRel();notify({ico:'👋',tribe:true,txt:'You joined '+t.n});toast(`Welcome to ${t.n}! Role: ${roleOf(role).n}`);refreshAll()}
