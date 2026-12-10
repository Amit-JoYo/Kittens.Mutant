/* ================= utils ================= */
const $=s=>document.querySelector(s);
const rnd=a=>a[Math.floor(Math.random()*a.length)],rf=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rf(a,b+1)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const TAU=Math.PI*2,hyp=Math.hypot;
const uid=()=>Math.random().toString(36).slice(2,9);
const mmss=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const hms=s=>`${Math.floor(s/3600)}:${String(Math.floor(s%3600/60)).padStart(2,'0')}:${String(Math.floor(s%60)).padStart(2,'0')}`;
let _s=1;const srnd=()=>(_s=(_s*16807)%2147483647)/2147483647;
const ic=(n,s=16)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" style="vertical-align:-3px"><use href="#i-${n}"/></svg>`;

/* ================= cosmetics (hybrid allele model) ================= */
const DOM={fur:['Galaxy','Orange','Black','Gray','Choco','Cream'],pattern:['stars','stripes','spots','plain'],ears:['pointy','folded','round'],tail:['fluffy','long','short'],eyes:['green','amber','blue'],aura:['fire','ice','leaf','shock','none']};
const RARE={fur:['Galaxy'],pattern:['stars'],aura:['fire','ice','leaf','shock']};
const SLOTS=Object.keys(DOM);
const FUR={Orange:'#f4a259',Black:'#3d3d55',Gray:'#a3adba',Choco:'#8a5a44',Cream:'#f6e7c8'};
const EYE={green:'#4ad66d',amber:'#ffb703',blue:'#4cc9f0'};
const AURA={fire:'#ff6b3d',ice:'#6bd5ff',leaf:'#7be26b',shock:'#ffe14d'};
const NAMES=['Mochi','Biscuit','Pixel','Nimbus','Tofu','Pepper','Ziggy','Luna','Waffles','Sushi','Cosmo','Miso','Pumpkin','Noodle','Clover','Bandit','Kiko','Ollie','Peach','Taro','Boba','Fudge','Mango','Olive','Rusty','Smokey','Tiger','Willow','Yuki','Zorro'];
const isRare=(s,v)=>(RARE[s]||[]).includes(v),rank=(s,v)=>DOM[s].indexOf(v);
const expressed=(k,s)=>{const[a,b]=k.genes[s];return rank(s,a)<=rank(s,b)?a:b};
const cosRare=k=>SLOTS.filter(s=>isRare(s,expressed(k,s))).length;
function randGenes(rare=false){const g={};SLOTS.forEach(s=>{const c=DOM[s].filter(v=>!isRare(s,v));g[s]=[rnd(c),rnd(c)]});if(rare){const s=rnd(Object.keys(RARE));g[s][0]=rnd(RARE[s])}return g}
function mixGenes(A,B){const g={};SLOTS.forEach(s=>g[s]=[rnd(A.genes[s]),rnd(B.genes[s])]);let mut=null;if(Math.random()<.1){const s=rnd(Object.keys(RARE)),v=rnd(RARE[s]);g[s][ri(0,1)]=v;mut=s+': '+v}return{g,mut}}
function traitsOf(k){const t={};SLOTS.forEach(s=>t[s]=expressed(k,s));const L=k.look;if(L){if(L.fur)t.furHex=L.fur;if(L.eyes)t.eyeHex=L.eyes;if(L.pattern)t.pattern=L.pattern;if(L.aura)t.aura=L.aura;if(L.acc)t.acc=L.acc}return t}
let cid=0;
function catSVG(k,size=96){const t=traitsOf(k),id='c'+(cid++),gal=t.fur==='Galaxy'&&!t.furHex,fur=gal?`url(#g${id})`:(t.furHex||FUR[t.fur]||'#f4a259'),eye=t.eyeHex||EYE[t.eyes]||'#4ad66d';
  const aura=t.aura!=='none'?`<circle cx="50" cy="55" r="48" fill="url(#a${id})"/>`:'';
  const tw=t.tail==='fluffy'?14:8,tp=t.tail==='short'?'M74 78 q13 0 12 -10':'M74 78 C100 78 98 42 84 40';
  let ears='';
  if(t.ears==='pointy')ears=`<polygon points="31,32 35,8 48,25" fill="${fur}"/><polygon points="69,32 65,8 52,25" fill="${fur}"/><polygon points="35,26 36,15 43,24" fill="#ffb3c7"/><polygon points="65,26 64,15 57,24" fill="#ffb3c7"/>`;
  if(t.ears==='round')ears=`<circle cx="34" cy="22" r="10" fill="${fur}"/><circle cx="66" cy="22" r="10" fill="${fur}"/><circle cx="34" cy="22" r="5" fill="#ffb3c7"/><circle cx="66" cy="22" r="5" fill="#ffb3c7"/>`;
  if(t.ears==='folded')ears=`<polygon points="31,32 33,12 50,26" fill="${fur}"/><polygon points="69,32 67,12 50,26" fill="${fur}"/><polygon points="33,12 42,14 36,22" fill="#0003"/><polygon points="67,12 58,14 64,22" fill="#0003"/>`;
  let pat='';
  if(t.pattern==='stripes')pat=`<g clip-path="url(#p${id})" stroke="#0004" stroke-width="3" stroke-linecap="round"><path d="M38 26 v8 M50 24 v9 M62 26 v8"/><path d="M30 60 l8 6 M28 72 l8 4 M70 60 l-8 6 M72 72 l-8 4"/></g>`;
  if(t.pattern==='spots')pat=`<g clip-path="url(#p${id})" fill="#0003"><circle cx="38" cy="34" r="4"/><circle cx="62" cy="48" r="3.5"/><circle cx="40" cy="70" r="5"/><circle cx="64" cy="72" r="4"/></g>`;
  if(t.pattern==='stars')pat=`<g clip-path="url(#p${id})" fill="#fff"><text x="34" y="36" font-size="9">✦</text><text x="58" y="50" font-size="8">✦</text><text x="36" y="74" font-size="10">✦</text><text x="62" y="76" font-size="7">✦</text></g>`;
  let acc='';
  if(t.acc==='bow')acc=`<g transform="translate(66,26) rotate(18)"><polygon points="0,0 -14,-8 -14,8" fill="#ff5fa2"/><polygon points="0,0 14,-8 14,8" fill="#ff5fa2"/><circle r="4" fill="#ffd1e6"/></g>`;
  if(t.acc==='hat')acc=`<rect x="36" y="0" width="28" height="22" rx="3" fill="#2b2b3a"/><rect x="28" y="22" width="44" height="6" rx="3" fill="#2b2b3a"/><rect x="36" y="15" width="28" height="5" fill="#ff5f5f"/>`;
  if(t.acc==='crown')acc=`<polygon points="34,27 36,7 44,19 50,3 56,19 64,7 66,27" fill="#ffc857" stroke="#c98f12" stroke-width="1.5"/>`;
  if(t.acc==='scarf')acc=`<path d="M34 62 Q50 72 66 62 L66 70 Q50 80 34 70Z" fill="#e14b5a"/><rect x="60" y="66" width="8" height="16" rx="3" fill="#e14b5a"/>`;
  return`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100"><defs><linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6a4cff"/><stop offset=".5" stop-color="#c04cff"/><stop offset="1" stop-color="#ff7ac8"/></linearGradient><radialGradient id="a${id}"><stop offset="0" stop-color="${AURA[t.aura]||'#fff'}" stop-opacity="0"/><stop offset=".7" stop-color="${AURA[t.aura]||'#fff'}" stop-opacity=".35"/><stop offset="1" stop-color="${AURA[t.aura]||'#fff'}" stop-opacity="0"/></radialGradient><clipPath id="p${id}"><ellipse cx="50" cy="70" rx="26" ry="22"/><circle cx="50" cy="44" r="20"/></clipPath></defs>
  ${aura}<path d="${tp}" stroke="${fur}" stroke-width="${tw}" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="72" rx="26" ry="22" fill="${fur}"/>${ears}<circle cx="50" cy="46" r="20" fill="${fur}"/>${pat}
  <ellipse cx="42" cy="46" rx="4.4" ry="5.2" fill="${eye}"/><ellipse cx="58" cy="46" rx="4.4" ry="5.2" fill="${eye}"/><ellipse cx="42" cy="46" rx="1.6" ry="4" fill="#111"/><ellipse cx="58" cy="46" rx="1.6" ry="4" fill="#111"/><circle cx="43" cy="44" r="1.2" fill="#fff"/><circle cx="59" cy="44" r="1.2" fill="#fff"/>
  <polygon points="47,53 53,53 50,57" fill="#ff8fab"/><path d="M50 57 q-4 4 -8 1 M50 57 q4 4 8 1" stroke="#0007" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M30 52 l-10 -2 M30 56 l-10 2 M70 52 l10 -2 M70 56 l10 2" stroke="#fff9" stroke-width="1"/>${acc}</svg>`}
const cat=(k,s=60)=>catSVG(k,s);
const imgCache=new Map();
function catImg(k){const t=traitsOf(k),key=[t.fur,t.furHex,t.pattern,t.ears,t.tail,t.eyes,t.eyeHex,t.aura,t.acc].join('|');let e=imgCache.get(key);
  if(!e){const im=new Image();e={im,ok:false};im.onload=()=>{e.ok=true};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(catSVG(k,96));imgCache.set(key,e)}return e.ok?e.im:null}

/* ================= core rules (this block = the future shared engine) ================= */
const SPD_CAP=150;
const lvl=k=>Math.floor(k.hp/10)+k.atk+k.spd;
const speedCut=k=>Math.min(.75,Math.min(k.spd,SPD_CAP)*.005);
const breedTime=(A,B)=>Math.round(10+(lvl(A)+lvl(B))*.1);
const hatchTime=L=>Math.round(6+L*.12);
const growTime=L=>Math.round(50+L*1.2);
function breedStats(A,B,boost){
  const bias=clamp(.8-(lvl(A)+lvl(B))/400,.5,.8);
  const pick=(a,b)=>Math.random()<bias?Math.max(a,b):Math.min(a,b);
  const c={hp:pick(A.hp,B.hp),atk:pick(A.atk,B.atk),spd:pick(A.spd,B.spd)};let mut=null;
  if(Math.random()<.15+boost){const s=rnd(['hp','atk','spd']),add=ri(1,3),v=s==='hp'?add*10:add;c[s]+=v;mut='+'+v+' '+s.toUpperCase()}
  c.spd=Math.min(SPD_CAP,c.spd);return{c,mut}}
const enemyHp=L=>Math.round(L*8),enemyAtk=L=>Math.max(1,Math.round(L*.45));
function sim(sq,defs){const sd=sq.map(s=>({...s})),d=defs.map(x=>({...x}));let rounds=0;
  while(rounds<150){const a=sd.filter(s=>s.hp>0),e=d.filter(x=>x.hp>0);if(!a.length||!e.length)break;
    let dmg=a.reduce((s,x)=>s+Math.max(1,x.atk),0);for(const df of e){if(dmg<=0)break;const h=Math.min(df.hp,dmg);df.hp-=h;dmg-=h}
    const tgt=sd.filter(s=>s.hp>0);d.filter(x=>x.hp>0).forEach((df,i)=>{const t=tgt[i%tgt.length];if(t)t.hp-=df.atk});rounds++}
  return{sq:sd,defs:d,rounds,dead:sd.filter(s=>s.hp<=0).length,win:d.every(x=>x.hp<=0)}}

/* ================= state ================= */
const INC=[{pop:150,nests:8,summon:4,cost:0},{pop:220,nests:12,summon:6,cost:12},{pop:290,nests:16,summon:8,cost:40},{pop:350,nests:20,summon:10,cost:90}];
const mk=(hp,atk,spd,o={})=>({id:uid(),name:rnd(NAMES),hp,atk,spd,cur:hp,genes:randGenes(Math.random()<.05),stage:'adult',growth:100,fainted:false,fav:false,job:null,look:null,room:'LIV',x:0,y:0,path:null,pi:0,wait:0,...o});
const S={tab:'nest',tuna:2400,wood:260,gem:9,bone:90,inc:0,mutBoost:0,kittens:[],nests:Array(20).fill(null),eggs:[null,null,null,null],
  sheet:null,roster:{f:'all',s:'lvl',lim:40},pick:{A:null,B:null,i:0},pickSort:'lvl',sel:[],dress:null,foodAcc:0,auto:false,report:'',
  wardrobe:[],homeMoves:{left:5},ladyOn:true,
  tribe:{in:true,name:'Whisker Warriors',tag:'WW',lv:4,hqXp:62,rank:'Officer',contrib:1240,buffs:['+5% ATK','+10% gather','+5% HP'],tab:'over',search:'',filt:'all',
    members:[['StarPaw','Leader',9840,1],['NyaNya','Officer',8410,1],['You','Officer',5600,1],['Miso','Elder',7200,0],['Biscuit','Member',5300,0],['Tofu','Member',4100,1],['Zuzu','Recruit',900,0]],
    built:{hq:1,wall:3,cat:1,mine:1,buff:1},allies:['Moon Paws'],pending:['Sun Pride'],chat:[['StarPaw','Claw Clan is scouting the east wall!'],['Miso','donated 200 wood to the catapult']]}};
const WARD0=[['fur','#f4a259','Orange'],['fur','#3d3d55','Midnight'],['fur','#a3adba','Ash'],['fur','#8a5a44','Cocoa'],['fur','#f6e7c8','Cream'],['fur','#8ee0c0','Mint'],['fur','#c3a6ff','Lavender'],['pattern','stripes','Stripes'],['pattern','spots','Spots'],['pattern','stars','Stars'],['pattern','plain','Plain'],['aura','fire','Fire aura'],['aura','ice','Frost aura'],['acc','bow','Bow'],['acc','hat','Top hat'],['acc','scarf','Scarf']];
WARD0.forEach(w=>S.wardrobe.push({id:uid(),t:w[0],v:w[1],n:w[2]}));
const K=id=>S.kittens.find(k=>k.id===id);
(function seed(){
  const add=(hp,a,s,o)=>S.kittens.push(mk(hp,a,s,o));
  for(let i=0;i<46;i++)add(10,1,1);
  for(let i=0;i<14;i++)add(ri(5,60)*10,1,ri(1,2));
  for(let i=0;i<12;i++)add(10,ri(8,70),1);
  for(let i=0;i<10;i++)add(10,1,ri(8,90));
  for(let i=0;i<22;i++)add(ri(3,40)*10,ri(3,40),ri(3,40));
  for(let i=0;i<6;i++)add(ri(30,90)*10,ri(40,110),ri(40,100));
  const n=mk(340,42,30,{name:'Nebula',fav:true});n.genes=randGenes(true);n.genes.fur[0]='Galaxy';n.genes.aura[0]='ice';S.kittens.push(n);
  ['Peanut','Beans','Mimi','Tiny','Dot','Pip','Nori','Fig'].forEach((nm,i)=>add(i<2?10:ri(1,5)*10,ri(1,4),1,{name:nm,stage:'baby',growth:ri(5,85)}));
  S.kittens.filter(k=>k.stage==='adult').slice(30,33).forEach(k=>{k.fainted=true;k.cur=0});
  S.kittens.sort(()=>Math.random()-.5);
  const strong=S.kittens.filter(k=>k.stage==='adult'&&!k.fainted&&lvl(k)>30&&!k.fav);
  for(let i=0;i<3;i++){const A=strong[i*2],B=strong[i*2+1];if(!A||!B)break;const r=breedStats(A,B,0);A.job=B.job='nest';S.nests[i]={A:A.id,B:B.id,left:12+i*14,total:40,child:r.c,mut:r.mut,cos:mixGenes(A,B)}}
  S.eggs[0]={stats:{hp:10,atk:1,spd:1},genes:randGenes(),left:0,total:10,src:'bred'};
  S.eggs[1]={stats:{hp:120,atk:24,spd:10},genes:randGenes(true),left:22,total:40,src:'plunder'};
})();
const adultsFree=()=>S.kittens.filter(k=>k.stage==='adult'&&!k.fainted&&!k.job);
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2400)}
function sync(){$('#rTuna').textContent=Math.floor(S.tuna);$('#rWood').textContent=S.wood;$('#rGem').textContent=S.gem;$('#rBone').textContent=S.bone;
  $('#sub').textContent=S.tab==='nest'?`Home · ${S.kittens.length}/${INC[S.inc].pop} kittens`:S.tab==='world'?`World · ${nUnits()} summoned`:`Tribe · ${S.tribe.in?S.tribe.name:'no tribe'}`}
function spend(c){const nm={tuna:'tuna',wood:'wood',gem:'crystals',bone:'bones'};for(const k in c)if(S[k]<c[k]){toast('Not enough '+nm[k]);return false}for(const k in c)S[k]-=c[k];return true}
const stat3=k=>`<div class="stat3"><span class="h">${k.hp}</span><span class="a">${k.atk}</span><span class="s">${k.spd}</span></div>`;
