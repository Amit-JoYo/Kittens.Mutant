/* ================= NEIGHBOURHOODS: independent maps you can teleport between ================= */
const ENEMY0_N=ENEMY0.length;
const NBS=[{id:'n1',n:'Maple Row',seed:777,pop:312,tint:null},{id:'n2',n:'Cedar Park',seed:1313,pop:287,tint:'rgba(255,190,80,.17)'},{id:'n3',n:'Harbor Lane',seed:4242,pop:341,tint:'rgba(80,160,255,.15)'},{id:'n4',n:'Willow Court',seed:9001,pop:198,tint:'rgba(150,255,170,.13)'},{id:'n5',n:'Brick Alley',seed:5150,pop:96,tint:'rgba(255,120,120,.12)'}];
S.nb='n1';S.homeNb='n1';S.nbSeed=777;S.nbTint=null;S.homes={};
const curNb=()=>NBS.find(n=>n.id===S.nb);
const AWAY=()=>S.nb!==S.homeNb;
function withSeed(seed,fn){const old=Math.random;let s=seed%2147483647||1;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};try{fn()}finally{Math.random=old}}
function setAway(){const t=TRIBES[0],away=AWAY();t.mine=!away;t.rel=away?'neutral':'mine';t.n=away?'Dusk Hunters':(S.tribe.in?S.tribe.name:'Whisker Warriors')}
function enterNb(id){const nb=NBS.find(n=>n.id===id);if(!nb||id===S.nb)return;
 if(W.units.length)return toast('Recall all kittens first');if(S.homeMoves.left<=0)return toast('No home moves left today (5 per day)');if(S.homeCd>0)return toast('Teleport cooldown: '+mmss(S.homeCd));if(S.hatk)return toast('Your home is under attack');
 S.homeMoves.left--;S.homeCd=HOME_CD;S.homes[S.nb]={...S.home};if(!AWAY())S.homeStructs=MYT.structs;
 S.sent.forEach(s=>{const k=K(s.id);if(k){k.job=null;placeCat(k,'HALL')}});S.sent=[];S.guests=[];
 PROPS.length=0;OTHERS.length=0;ENEMY0.length=ENEMY0_N;gS.fill(0);gB.fill(0);gBr.fill(0);gC.fill(0);
 Object.assign(W,{enemies:[],forts:[],nodes:[],blk:[],picks:[],others:[],fx:[],engs:[],raid:null,lady:null,tc:null,selId:null,place:null,ground:null});S.pings=[];S.stickers=[];S.sig=null;
 S.nb=id;S.nbSeed=nb.seed;S.nbTint=nb.tint;setAway();S.home=S.homes[id]?{...S.homes[id]}:{x:3200,y:4180};
 withSeed(nb.seed,()=>initWorld());applyRel();
 closeSheet();calcVis();if(S.tab!=='world')ACT.nav({t:'world'});focus(S.home.x,S.home.y-80,.5);refreshAll();
 toast(`🗺 Welcome to ${nb.n}`+(AWAY()?'. Your tribe base is in '+NBS.find(n=>n.id===S.homeNb).n:'. Welcome back to your tribe'));notify({ico:'🗺',txt:'You moved to the '+nb.n+' neighbourhood'})}
SHEETX.nbs=()=>['🗺 Neighbourhoods',`<p class="hint">The world is made of <b>independent neighbourhoods</b>. Each has its own map, enemies, resources, tribes and events, and is <b>not affected by the others</b>. Its layout is random when it is created, then stays the same. There is <b>no player limit</b> for now.</p>
 ${NBS.map(n=>{const here=n.id===S.nb,home=n.id===S.homeNb;return`<div class="card" style="${here?'border-color:var(--accent)':''}"><div class="row"><div class="grow"><b>${n.n}</b> ${here?'<span class="pill easy">you are here</span>':''}${home?' <span class="pill">🛡 your tribe</span>':''}<div class="hint">👥 ${n.pop} players · seed ${n.seed}</div></div>${here?'':`<button class="btn gold sm" data-act="nbGo" data-id="${n.id}">Teleport</button>`}</div></div>`}).join('')}
 <p class="hint">Teleporting moves your home like a normal teleport: <b>all kittens must be recalled</b>, it uses one of your 5 daily moves and starts the ${HOME_CD} s cooldown. Your <b>tribe base stays in its own neighbourhood</b>, so tribe land, buildings and raids only work there. Treaties, votes and chat still work everywhere. (The mockup keeps the main streets and ponds the same and varies the rest. The real game builds fully random layouts.)</p>`];
const ACT_NB={nbGo:d=>enterNb(d.id)};
