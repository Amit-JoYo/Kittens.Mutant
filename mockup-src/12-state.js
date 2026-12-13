/* ================= v6: house layout, items, recipes, shared state ================= */
while(S.eggs.length<12)S.eggs.push(null); // "litters": mystery newborn baskets/carriers (the name is kept from the first prototype)
S.nests.length=20;
const CW=360,CH=340,HCOLS=4,HROWS=4,HW=HCOLS*CW+80,HH=HROWS*CH+80;
const cellXY=i=>({x:40+(i%HCOLS)*CW,y:40+Math.floor(i/HCOLS)*CH});
const FLOORS=[{n:'Wood',c:'#b88a58',p:'wood'},{n:'Tiles',c:'#bcd8e8',p:'tile'},{n:'Pink carpet',c:'#c98aa8',p:'carpet'},{n:'Checker',c:'#e6e0d2',p:'check'},{n:'Slate',c:'#7a8a96',p:'stone'},{n:'Mint carpet',c:'#8fcfae',p:'carpet'}];
const WALLS=[{n:'Lilac',c:'#7a5a8a'},{n:'Butter',c:'#e0b858'},{n:'Sky',c:'#6a9ac0'},{n:'Mint',c:'#7ab8a0'},{n:'Peach',c:'#e8a090'},{n:'Charcoal',c:'#4a4e5c'}];
const ROOMT={
 LIV:{n:'Living room',i:'🛋',f:0,w:0,d:'Cats lounge and play here.',cost:{wood:60}},
 KIT:{n:'Kitchen',i:'🍲',f:3,w:1,d:'Bowls for hungry babies, plus the Icebox (roster).',cost:{wood:80}},
 NUR:{n:'Nursery',i:'🧺',f:2,w:4,d:'2 birth baskets: newborn litters wait here until their eyes open.',cost:{wood:80}},
 TREE:{n:'Cat tree',i:'🌳',f:0,w:3,d:'5 breeding condos (more unlock with the Incubator).',cost:{wood:150}},
 BED:{n:'Bedroom',i:'🛏',f:2,w:4,d:'Cozy beds for sleepy cats.',cost:{wood:60}},
 VET:{n:'Vet corner',i:'🏥',f:1,w:2,d:'Revive and heal kittens.',cost:{wood:100}},
 PLAY:{n:'Play room',i:'🎡',f:5,w:3,d:'Wheel and scratching posts.',cost:{wood:60}},
 WARD:{n:'Wardrobe',i:'👗',f:2,w:0,d:'Store looks and dress up kittens.',cost:{wood:80}},
 FACT:{n:'Workshop',i:'🏭',f:4,w:5,d:'Craft items from materials you collect.',cost:{wood:200,gem:2}},
 STORE:{n:'Storage',i:'📦',f:0,w:5,d:'Your inventory chest.',cost:{wood:80}},
 HALL:{n:'Entrance hall',i:'🚪',f:0,w:1,d:'Front door to the world, and the Incubator.',uniq:1},
 EMPTY:{n:'Empty plot',i:'🌱',f:0,w:0,d:'Build a new room here.'}};
const mkCell=(type,dec=[])=>({type,floor:ROOMT[type].f,wall:ROOMT[type].w,decor:dec});
S.house={v:0,cells:[
 mkCell('LIV',[{k:'rug',x:180,y:250},{k:'plant',x:330,y:130}]),mkCell('KIT',[{k:'plant',x:30,y:310}]),mkCell('NUR',[{k:'lamp',x:190,y:300}]),mkCell('WARD'),
 mkCell('TREE'),mkCell('TREE'),mkCell('BED',[{k:'rug',x:180,y:300}]),mkCell('VET'),
 mkCell('TREE'),mkCell('TREE'),mkCell('PLAY'),mkCell('FACT'),
 mkCell('STORE'),mkCell('HALL',[{k:'plant',x:40,y:130}]),mkCell('EMPTY'),mkCell('EMPTY')]};
const DECOR={rug:{n:'Rug',i:'🟣',cost:{wood:10}},plant:{n:'Plant',i:'🪴',cost:{wood:10}},lamp:{n:'Lamp',i:'💡',cost:{wood:15}},paint:{n:'Painting',i:'🖼',cost:{wood:15}},cbed:{n:'Cat bed',i:'🛏',cost:{wood:20}},post:{n:'Scratch post',i:'🪵',cost:{wood:25}},tank:{n:'Fish tank',i:'🐠',cost:{wood:40,gem:1}},shelf:{n:'Bookshelf',i:'📚',cost:{wood:30}}};
const hVer=()=>{S.house.v++};
const walkable=i=>{const t=S.house.cells[i].type;return t!=='EMPTY'&&t!=='TREE'};
const hCells=type=>S.house.cells.map((c,i)=>c.type===type?i:-1).filter(i=>i>=0);
let _cc=null,_cv=-1;
function condos(){if(_cv!==S.house.v){_cc=[];_cv=S.house.v;S.house.cells.forEach((c,i)=>{if(c.type==='TREE')for(let s=0;s<5;s++)_cc.push({cell:i,slot:s})});_bb=[];S.house.cells.forEach((c,i)=>{if(c.type==='NUR')for(let s=0;s<2;s++)_bb.push({cell:i,slot:s})})}return _cc}
let _bb=[];function baskets(){condos();return _bb}
/* ---------- items & inventory ---------- */
const ITEMS={
 yarn:{n:'Yarn',i:'🧶',k:'Material'},scrap:{n:'Scrap metal',i:'🔩',k:'Material'},feather:{n:'Feather',i:'🪶',k:'Material'},catnip:{n:'Catnip',i:'🌿',k:'Material'},cardboard:{n:'Cardboard',i:'📦',k:'Material'},shiny:{n:'Shiny bits',i:'✨',k:'Material'},leather:{n:'Chew leather',i:'🥾',k:'Material'},
 ammo:{n:'Catapult ammo',i:'🪨',k:'Tribe',d:'Donate to the tribe: loaded catapults add defense.'},
 pher:{n:'Pheromone spray',i:'🧪',k:'Consumable',d:'Next breeding: +15% mutation chance.'},
 tonic:{n:'Speed tonic',i:'⚡',k:'Consumable',d:'Summoned kittens move 50% faster for 3 minutes.'},
 treat:{n:'Healing treat',i:'🍖',k:'Consumable',d:'Heals every summoned kitten by 50%.'},
 capsule:{n:'Look capsule',i:'💊',k:'Consumable',d:'Unlocks a random look in your wardrobe.'},
 cozy:{n:'Cozy bed kit',i:'🛏',k:'Decor',d:'Adds a free cat-bed decor to your house stock.'}};
S.inv={yarn:6,scrap:9,feather:5,catnip:4,cardboard:6,shiny:3,leather:2,pher:1,treat:2};
S.invCap=120;S.invTab='All';S.buffs={pher:0,tonic:0};S.decorStock={};
const invTotal=()=>Object.values(S.inv).reduce((a,b)=>a+b,0);
function addItem(id,n=1){const room=S.invCap-invTotal();if(room<=0){toast('🎒 Inventory full: '+ITEMS[id].n+' lost');return 0}n=Math.min(n,room);S.inv[id]=(S.inv[id]||0)+n;return n}
const RECIPES=[
 {id:'ammo',out:'ammo',n:3,in:{scrap:3,cardboard:1},t:20},{id:'pher',out:'pher',n:1,in:{catnip:2,feather:1},t:25},{id:'tonic',out:'tonic',n:1,in:{feather:2,catnip:1},t:20},
 {id:'treat',out:'treat',n:2,in:{catnip:1,leather:1},t:15},{id:'capsule',out:'capsule',n:1,in:{shiny:3,yarn:2},t:35},{id:'cozy',out:'cozy',n:1,in:{yarn:4,cardboard:2},t:25}];
S.fact={slots:2,q:[{rid:'treat',left:8,total:15}]};
const NODE_DROP={tuna:['catnip'],wood:['yarn','cardboard'],gem:['shiny'],bone:['scrap','cardboard']};
const EDROP={dog:['leather','catnip'],rac:['scrap','shiny'],crow:['feather','shiny'],rat:['yarn','cardboard'],off:['shiny','scrap']};
/* ---------- notifications, bookmarks, pings, stickers ---------- */
S.notes=[];S.marks=[];S.pings=[];S.stickers=[];S.sig=null;
const PINGS={danger:{i:'⚠️',n:'Danger',c:'#ff5a5a'},help:{i:'🆘',n:'Need help',c:'#ff9a3c'},notice:{i:'👁',n:'Notice',c:'#6cc3ff'},attack:{i:'⚔️',n:'Attack here',c:'#ff6b9d'},gather:{i:'⛏️',n:'Gather here',c:'#58d6a8'},go:{i:'➡️',n:'Gather at',c:'#ffd166'}};
const STICKERS=['😺','😹','😾','🙀','❤️','👍','🎉','💀','🐟','🔥','😴','🤝'];
function notify(o){S.notes.unshift({id:uid(),t:Date.now(),read:false,tribe:false,...o});if(S.notes.length>200)S.notes.pop();dots&&dots()}
const ago=t=>{const s=Math.max(0,(Date.now()-t)/1000);return s<60?'now':s<3600?Math.floor(s/60)+'m':Math.floor(s/3600)+'h'};
