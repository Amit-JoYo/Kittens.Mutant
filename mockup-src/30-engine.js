/* ================= canvas framework: camera (with world rotation), input, helpers ================= */
const cv=$('#cv'),ctx=cv.getContext('2d'),view=$('#view');
let DPR=Math.min(2,window.devicePixelRatio||1),VW=420,VH=700,ANG=0,ANGT=0,TAP={sx:0,sy:0};
const CAMS={house:{x:750,y:640,z:.55},world:{x:3200,y:3900,z:.5,ang:0}};
let SC={},scene=null,CAM=CAMS.house;
function resize(){const r=view.getBoundingClientRect();VW=Math.max(200,r.width);VH=Math.max(200,r.height);cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR);clampCam()}
new ResizeObserver(resize).observe(view);
function clampCam(){if(!scene)return;if(scene.rot){CAM.z=clamp(CAM.z,.22,1.5);CAM.x=clamp(CAM.x,0,scene.W);CAM.y=clamp(CAM.y,0,scene.H);return}
  const mz=Math.max(VW/scene.W,VH/scene.H)*1.001;CAM.z=clamp(CAM.z,Math.max(.3,mz),1.5);const hw=VW/2/CAM.z,hh=VH/2/CAM.z;CAM.x=clamp(CAM.x,hw,scene.W-hw);CAM.y=clamp(CAM.y,hh,scene.H-hh)}
function toWorld(sx,sy){const dx=(sx-VW/2)/CAM.z,dy=(sy-VH/2)/CAM.z,c=Math.cos(ANG),s=Math.sin(ANG);return{x:CAM.x+dx*c+dy*s,y:CAM.y-dx*s+dy*c}}
function toScreen(x,y){const dx=x-CAM.x,dy=y-CAM.y,c=Math.cos(ANG),s=Math.sin(ANG);return{x:VW/2+(dx*c-dy*s)*CAM.z,y:VH/2+(dx*s+dy*c)*CAM.z}}
/* position of the tap in the frame where entity (ex,ey) is drawn upright: lets hit-tests keep their "sprite above the anchor" shape at any rotation */
function upPt(ex,ey){const p=toScreen(ex,ey);return{x:ex+(TAP.sx-p.x)/CAM.z,y:ey+(TAP.sy-p.y)/CAM.z}}
function focus(x,y,z){CAM.x=x;CAM.y=y;if(z)CAM.z=z;clampCam()}
function setScene(n){scene=SC[n];CAM=CAMS[n];ANG=ANGT=scene.rot?(CAMS.world.ang||0):0;resize()}
function rotateWorld(d){if(!scene||!scene.rot)return;ANGT+=d*Math.PI/2;CAMS.world.ang=ANGT}
function stepCam(dt){ANG+=(ANGT-ANG)*Math.min(1,dt*9);if(Math.abs(ANGT-ANG)<.002)ANG=ANGT}
const depth=(x,y)=>x*Math.sin(ANG)+y*Math.cos(ANG);
function upright(ax,ay,fn){ctx.save();ctx.translate(ax,ay);ctx.rotate(-ANG);ctx.translate(-ax,-ay);fn();ctx.restore()}
const inView=(x,y,m=120)=>hyp(x-CAM.x,y-CAM.y)<hyp(VW,VH)/2/CAM.z+m;
/* pointer input: drag = pan, tap = act, pinch/wheel = zoom */
const ptrs=new Map();let pinch=0,down=null;
const pd=()=>{const a=[...ptrs.values()];return hyp(a[0].x-a[1].x,a[0].y-a[1].y)};
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.offsetX,y:e.offsetY});
  if(ptrs.size===1)down={x:e.offsetX,y:e.offsetY,moved:false,cx:CAM.x,cy:CAM.y};else if(ptrs.size===2){pinch=pd();if(down)down.moved=true}});
cv.addEventListener('pointermove',e=>{const p=ptrs.get(e.pointerId);if(!p)return;p.x=e.offsetX;p.y=e.offsetY;
  if(ptrs.size===2){const d=pd();CAM.z*=d/pinch;pinch=d;clampCam()}
  else if(down){const dx=e.offsetX-down.x,dy=e.offsetY-down.y;if(!down.moved&&hyp(dx,dy)>6)down.moved=true;if(down.moved){const c=Math.cos(ANG),s=Math.sin(ANG);CAM.x=down.cx-(dx*c+dy*s)/CAM.z;CAM.y=down.cy-(-dx*s+dy*c)/CAM.z;clampCam()}}});
const endPtr=e=>{const was=ptrs.size===1&&down&&!down.moved;ptrs.delete(e.pointerId);if(was&&e.type==='pointerup'){TAP={sx:e.offsetX,sy:e.offsetY};const w=toWorld(e.offsetX,e.offsetY);scene.tap(w.x,w.y)}if(ptrs.size===0){down=null;pinch=0}};
cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',endPtr);
cv.addEventListener('wheel',e=>{e.preventDefault();const b=toWorld(e.offsetX,e.offsetY);CAM.z*=e.deltaY<0?1.12:.89;clampCam();const a=toWorld(e.offsetX,e.offsetY);CAM.x+=b.x-a.x;CAM.y+=b.y-a.y;clampCam()},{passive:false});
/* drawing helpers */
function drawCat(g,k,x,y,size,o={}){const im=catImg(k);g.save();g.translate(x,y);shadow(g,0,0,size*.32,size*.1);if(o.rot)g.rotate(o.rot);
  g.translate(0,o.bob?-Math.abs(Math.sin(o.bob))*size*.07:0);if(o.face<0)g.scale(-1,1);if(o.dim)g.globalAlpha=.5;
  if(im)g.drawImage(im,-size/2,-size*.93,size,size);else ell(g,0,-size*.4,size*.28,size*.28,'#bbb');g.restore()}
const catSize=k=>k.stage==='baby'?28+k.growth*.18:48;
function pill(g,text,x,y,o={}){const z=CAM.z,fs=(o.fs||11)/Math.max(z,.55);g.font=`800 ${fs}px "Segoe UI",system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';
  const w=g.measureText(text).width+fs*.9,h=fs*1.55;g.fillStyle=o.bg||'rgba(8,12,30,.78)';rrect(g,x-w/2,y-h/2,w,h,h/2);g.fill();if(o.bd){g.strokeStyle=o.bd;g.lineWidth=1.2/z;g.stroke()}g.fillStyle=o.fg||'#fff';g.fillText(text,x,y+.5/z)}
function hpBar(g,x,y,w,f,col='#58d6a8'){g.fillStyle='rgba(0,0,0,.65)';g.fillRect(x-w/2-1,y-1,w+2,6);g.fillStyle=col;g.fillRect(x-w/2,y,w*clamp(f,0,1),4)}
function floatTxt(list,x,y,txt,col='#fff'){list.push({x,y,txt,col,t:0})}
function drawFloats(g,list,dt){for(let i=list.length-1;i>=0;i--){const f=list[i];f.t+=dt;if(f.t>1.1){list.splice(i,1);continue}upright(f.x,f.y,()=>{g.globalAlpha=1-f.t/1.1;g.font=`900 ${15/Math.max(CAM.z,.55)}px "Segoe UI",sans-serif`;g.textAlign='center';g.lineWidth=3;g.strokeStyle='rgba(0,0,0,.7)';g.strokeText(f.txt,f.x,f.y-f.t*34);g.fillStyle=f.col;g.fillText(f.txt,f.x,f.y-f.t*34);g.globalAlpha=1})}}
function frameBegin(){ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,VW,VH);ctx.fillStyle='#0d1226';ctx.fillRect(0,0,VW,VH);ctx.translate(VW/2,VH/2);ctx.scale(CAM.z,CAM.z);ctx.rotate(ANG);ctx.translate(-CAM.x,-CAM.y)}
function vignette(){ctx.setTransform(DPR,0,0,DPR,0,0);const g=ctx.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.45,VW/2,VH/2,Math.max(VW,VH)*.78);g.addColorStop(0,'rgba(8,10,30,0)');g.addColorStop(1,'rgba(8,10,30,.38)');ctx.fillStyle=g;ctx.fillRect(0,0,VW,VH)}
