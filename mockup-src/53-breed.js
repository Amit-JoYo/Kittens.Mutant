/* ================= BREEDING GROUPS, COOLDOWN, AUTO BREEDING, ARENA ================= */
const GCOL=['#ff8fc0','#6cc3ff','#ffd166','#58d6a8','#b18cff','#ff9a4a'];
S.groups=[{id:'g1',n:'HP line',c:GCOL[0],auto:true},{id:'g2',n:'Carriers',c:GCOL[1],auto:false}];
S.cg=[];S.cg[3]='g1';S.cg[4]='g1';S.cg[5]='g2';
S.autoB=true;S.autoStat={};S.arena={lv:1,cur:200};S.arSel=[];S.roster.g='';
(function tagStart(){const ad=S.kittens.filter(k=>k.stage==='adult'&&!k.job&&!k.fainted);
 ad.filter(k=>k.hp>=100).sort((a,b)=>b.hp-a.hp).slice(0,6).forEach(k=>k.grp='g1');
 ad.filter(k=>!k.grp&&lvl(k)<=8).slice(0,6).forEach(k=>k.grp='g2')})();
const grpOf=id=>S.groups.find(g=>g.id===id);
const grpChip=id=>{const g=grpOf(id);return g?`<span class="pill" style="color:${g.c};border-color:${g.c};font-size:9px;padding:1px 6px">${g.n}</span>`:''};
const cdTime=k=>Math.round(8+lvl(k)*.25);
const canBreed=k=>k.stage==='adult'&&!k.fainted&&!k.job&&!(k.cd>0);
function beginBreed(i,A,B,gid){const r=breedStats(A,B,S.mutBoost+(S.buffs.pher?.15:0)),g=mixGenes(A,B),T=breedTime(A,B);S.buffs.pher=0;A.job=B.job='nest';
 S.nests[i]={A:A.id,B:B.id,left:T,total:T,child:r.c,mut:r.mut,cos:g,grp:gid||null}}
function finishParents(n){[K(n.A),K(n.B)].forEach(k=>{if(k){k.job=null;k.cd=cdTime(k);placeCat(k,'LIV')}})}
function autoPair(gid){const p=S.kittens.filter(k=>k.grp===gid&&canBreed(k)).sort((a,b)=>lvl(b)-lvl(a));return p.length>=2?[p[0],p[1]]:null}
const pendingLitters=()=>S.nests.filter(Boolean).length+S.eggs.slice(0,baskets().length).filter(Boolean).length;
function autoStatus(g){if(!S.autoB)return'Global switch is off';if(!g.auto)return'Off';const n=S.cg.filter(x=>x===g.id).length;if(!n)return'No condo assigned';return S.autoStat[g.id]||'Ready'}
/* online: only pairs. Litters wait for you to open them (the reveal stays yours). */
function tickAuto(){if(!S.autoB)return false;let ch=false;
 for(let i=0;i<INC[S.inc].nests;i++){const gid=S.cg[i],g=gid&&grpOf(gid);if(!g||!g.auto||S.nests[i])continue;
  if(pendingLitters()>=baskets().length){S.autoStat[gid]='Nursery full: open the litters';continue}
  if(S.kittens.length+pendingLitters()>=INC[S.inc].pop){S.autoStat[gid]='Population full';continue}
  const pr=autoPair(gid);if(!pr){S.autoStat[gid]='Needs 2 rested adults in the group';continue}
  if(S.tuna<40){S.autoStat[gid]='Not enough tuna';continue}
  S.tuna-=40;beginBreed(i,pr[0],pr[1],gid);S.autoStat[gid]='Breeding';ch=true;notify({ico:'🔁',txt:`Auto breeding paired ${pr[0].name} + ${pr[1].name} (${g.n})`})}
 return ch}
/* offline: pairs AND collects, then you get a summary when you return */
function offlineAuto(rounds){const born=[],by={};
 for(let r=0;r<rounds;r++){for(let i=0;i<INC[S.inc].nests;i++){const gid=S.cg[i],g=gid&&grpOf(gid);if(!S.autoB||!g||!g.auto||S.nests[i])continue;
   if(S.kittens.length>=INC[S.inc].pop||S.tuna<40)break;const pr=autoPair(gid);if(!pr)continue;S.tuna-=40;beginBreed(i,pr[0],pr[1],gid);const n=S.nests[i];
   const k=mk(n.child.hp,n.child.atk,n.child.spd,{genes:n.cos.g,stage:'baby',growth:0,grp:gid});S.kittens.push(k);placeCat(k,'NUR');born.push(k);by[g.n]=(by[g.n]||0)+1;
   finishParents(n);S.nests[i]=null}
  S.kittens.forEach(k=>{k.cd=0})}
 const best=born.sort((a,b)=>lvl(b)-lvl(a))[0];
 return{n:born.length,txt:Object.entries(by).map(([n,c])=>n+' ×'+c).join(', '),best:best?`best Lv ${lvl(best)} (${best.hp}/${best.atk}/${best.spd})`:''}}
/* ---------- arena: spend unwanted kittens on a giant monster for bones ---------- */
const arHp=lv=>120+lv*80,arDmg=k=>Math.round(k.atk*3+k.hp/10+k.spd),arBones=k=>Math.max(1,lvl(k))*2;
const arReward=lv=>({gem:1+lv,bone:30*lv,tuna:100*lv,items:{yarn:2+lv,scrap:2+lv,shiny:Math.ceil(lv/2)}});
const arTxt=r=>`${r.gem} 💎 · ${r.bone} 🦴 · ${r.tuna} 🐟 · ${Object.entries(r.items).map(([k,n])=>n+' '+ITEMS[k].i).join(' ')}`;
const arPool=()=>S.kittens.filter(k=>k.stage==='adult'&&!k.fav&&!k.job&&!k.fainted).sort((a,b)=>lvl(a)-lvl(b));
const cgChips=i=>`<div class="hint" style="margin:6px 0 3px">Condo group: kittens born here get the group's color and name</div><div style="display:flex;flex-wrap:wrap;gap:5px"><button class="chip sm ${S.cg[i]?'':'on'}" data-act="cgSet" data-i="${i}" data-g="">None</button>${S.groups.map(g=>`<button class="chip sm" style="border-color:${g.c};${S.cg[i]===g.id?'background:'+g.c+'33':''}" data-act="cgSet" data-i="${i}" data-g="${g.id}">${g.n}</button>`).join('')}</div>`;
SHEETX.groups=()=>['🏷 Breeding groups',`<div class="card"><label class="chk"><input type="checkbox" ${S.autoB?'checked':''} data-chg="autoGlobal"> <b>Auto breeding</b> (global switch)</label><div class="hint" style="margin-top:4px">Pairs the two highest-level rested cats of a group in each condo assigned to it. Parents rest after breeding, longer at higher levels. <b>While you are online</b> it only pairs: you open the litters yourself. <b>While you are away</b> it also collects them, and you get a summary when you return.</div></div>
 ${S.groups.map(g=>{const cats=S.kittens.filter(k=>k.grp===g.id).length,condos_=S.cg.filter(x=>x===g.id).length;return`<div class="card" style="border-color:${g.c}"><div class="row"><button class="chip sm" style="background:${g.c};width:26px;height:26px;padding:0" data-act="grpColor" data-id="${g.id}" title="Change color"></button><input class="in grow" value="${g.n.replace(/"/g,'')}" maxlength="14" data-chg="grpName" data-id="${g.id}"><button class="btn red sm" data-act="grpDel" data-id="${g.id}">✕</button></div>
  <div class="hint" style="margin:6px 0">${cats} cats · ${condos_} condo${condos_===1?'':'s'} · <b style="color:var(--text)">${autoStatus(g)}</b></div><label class="chk"><input type="checkbox" ${g.auto?'checked':''} data-chg="grpAuto" data-id="${g.id}"> Auto breed this group</label>
  <button class="btn ghost sm" style="margin-top:6px" data-act="grpFilter" data-id="${g.id}">Show in Icebox</button></div>`}).join('')}
 <div class="card"><b>New group</b><div class="row" style="margin-top:6px"><input id="grpNew" class="in grow" placeholder="Group name" maxlength="14"><button class="btn gold sm" data-act="grpAdd" ${S.groups.length>=6?'disabled':''}>Create</button></div></div>
 <h3>Condos</h3><div class="hint" style="margin-bottom:4px">Which group does each breeding condo belong to?</div>${Array.from({length:INC[S.inc].nests},(_,i)=>`<div class="row" style="padding:3px 0"><span class="hint" style="width:54px">Condo ${i+1}</span><select class="in grow" data-chg="cgSelect" data-i="${i}"><option value="">No group</option>${S.groups.map(g=>`<option value="${g.id}" ${S.cg[i]===g.id?'selected':''}>${g.n}</option>`).join('')}</select><span class="hint">${S.nests[i]?'💞 busy':'free'}</span></div>`).join('')}`];
SHEETX.arena=()=>{const m=S.arena,hp=arHp(m.lv),pool=arPool(),sel=S.arSel.map(K).filter(Boolean),dmg=sel.reduce((s,k)=>s+arDmg(k),0),bones=sel.reduce((s,k)=>s+arBones(k),0)+Math.round(Math.min(dmg,m.cur)/2);
 return['🐭 Giant Mouse arena',`<div class="card" style="text-align:center"><div style="font-size:54px">🐭</div><b>Giant Mouse · Lv ${m.lv}</b><div class="bar hp" style="margin:6px 0"><i style="width:${m.cur/hp*100}%"></i></div><div class="hint">${Math.round(m.cur)}/${hp} HP. Its damage carries over between fights. When it falls you get a <b>bonus</b>: ${arTxt(arReward(m.lv))}. Then a <b>stronger</b> mouse appears.${m.kills?` Defeated so far: ${m.kills}.`:''}</div></div>
 <div class="hint" style="margin:6px 0">Unwanted kittens fight and <b>do not come back</b>. Each fallen kitten pays bones, which frees room for new babies. Favorites and busy kittens are protected.</div>
 <div class="tabs"><button data-act="arQuick" data-v="6">Lv ≤ 6</button><button data-act="arQuick" data-v="12">Lv ≤ 12</button><button data-act="arQuick" data-v="25">Lv ≤ 25</button><button data-act="arQuick" data-v="0">Clear</button></div>
 <button class="btn red" style="width:100%;margin-bottom:8px" data-act="arGo" ${sel.length?'':'disabled'}>Send ${sel.length} kitten${sel.length===1?'':'s'} · ${dmg} damage · +${bones} ${ic('bone',14)}</button>
 ${pool.slice(0,40).map(k=>krow(k,'arToggle',S.arSel.includes(k.id)?'sel':'',`<span class="hint">${ic('bone',12)}${arBones(k)}</span>`)).join('')||'<p class="hint">No eligible kittens.</p>'}`]};
const ACT_BREED={
 autoGlobal:(d,v)=>{S.autoB=!!v;toast(S.autoB?'🔁 Auto breeding on':'Auto breeding off');renderSheet()},
 grpAuto:(d,v)=>{grpOf(d.id).auto=!!v;renderSheet()},grpName:(d,v)=>{const g=grpOf(d.id);if(g&&v.trim())g.n=v.trim().slice(0,14);renderSheet();renderSheetsAround()},
 grpColor:d=>{const g=grpOf(d.id);g.c=GCOL[(GCOL.indexOf(g.c)+1)%GCOL.length];renderSheet()},
 grpAdd:()=>{const n=($('#grpNew').value||'').trim()||'Group '+(S.groups.length+1);if(S.groups.length>=6)return;S.groups.push({id:'g'+uid().slice(0,4),n:n.slice(0,14),c:GCOL.find(c=>!S.groups.some(g=>g.c===c))||GCOL[0],auto:false});renderSheet()},
 grpDel:d=>{S.groups=S.groups.filter(g=>g.id!==d.id);S.cg=S.cg.map(x=>x===d.id?undefined:x);S.kittens.forEach(k=>{if(k.grp===d.id)k.grp=null});renderSheet()},
 grpFilter:d=>{S.roster.g=d.id;S.roster.f='all';openSheet('roster')},rg:d=>{S.roster.g=d.v;S.roster.lim=40;renderSheet()},
 cgSet:d=>{S.cg[+d.i]=d.g||undefined;renderSheet()},cgSelect:(d,v)=>{S.cg[+d.i]=v||undefined;renderSheet()},
 setGrp:d=>{const k=K(d.id);k.grp=d.g||null;renderSheet()},
 autoFill:()=>{const g=S.cg[S.pick.i],pr=g&&autoPair(g);if(!pr)return toast('Needs 2 rested adults in this condo\'s group');S.pick.A=pr[0].id;S.pick.B=pr[1].id;renderSheet()},
 arToggle:d=>{const i=S.arSel.indexOf(d.id);if(i>=0)S.arSel.splice(i,1);else S.arSel.push(d.id);renderSheet()},
 arQuick:d=>{const n=+d.v;S.arSel=n?arPool().filter(k=>lvl(k)<=n).map(k=>k.id):[];renderSheet()},
 arGo:()=>{const m=S.arena,sel=S.arSel.map(K).filter(Boolean);if(!sel.length)return;const dmg=sel.reduce((s,k)=>s+arDmg(k),0);let bones=sel.reduce((s,k)=>s+arBones(k),0);
  const dealt=Math.min(dmg,m.cur);bones+=Math.round(dealt/2);m.cur-=dmg;S.kittens=S.kittens.filter(k=>!sel.includes(k));S.nests.forEach((n,i)=>{if(n&&(!K(n.A)||!K(n.B)))S.nests[i]=null});S.arSel=[];S.bone+=bones;
  let msg=`🐭 ${sel.length} fell: −${Math.round(dealt)} HP, +${bones} 🦴`;if(m.cur<=0){const lv=m.lv,r=arReward(lv);m.lv++;m.cur=arHp(m.lv);S.gem+=r.gem;S.bone+=r.bone;S.tuna+=r.tuna;Object.entries(r.items).forEach(([k,n])=>addItem(k,n));S.arena.kills=(S.arena.kills||0)+1;
   msg=`🏆 Giant Mouse Lv ${lv} defeated! +${r.gem} 💎 +${r.bone} 🦴 +${r.tuna} 🐟 + materials · a stronger one (Lv ${m.lv}) appears`;notify({ico:'🏆',txt:`Giant Mouse Lv ${lv} defeated`})}
  toast(msg);calcVis();refreshAll()}};
function renderSheetsAround(){}
