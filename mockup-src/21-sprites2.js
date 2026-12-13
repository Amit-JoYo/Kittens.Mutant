/* ================= extra sprites: rescue carrier + territory tower ================= */
function carrierSpr(rare){return spr('carrier'+(rare?1:0),80,80,40,74,g=>{shadow(g,40,74,30,6);
  if(rare){const gl=g.createRadialGradient(40,44,2,40,44,36);gl.addColorStop(0,'rgba(190,140,255,.55)');gl.addColorStop(1,'rgba(190,140,255,0)');g.fillStyle=gl;g.fillRect(0,0,80,80)}
  box3d(g,10,32,60,40,10,rare?'#9a7ad0':'#c89a62');g.fillStyle='rgba(0,0,0,.35)';[[24,44],[34,44],[44,44],[54,44]].forEach(h=>g.fillRect(h[0],h[1],5,12));
  g.fillStyle='#fff8e0';g.font='bold 22px sans-serif';g.textAlign='center';g.fillText('?',40,28)})}
function terrTowerSpr(c){return spr('terr'+c,70,150,35,142,g=>{shadow(g,35,142,26,6);box3d(g,16,56,38,84,0,'#a49a8e');g.fillStyle='rgba(0,0,0,.14)';for(let y=64;y<138;y+=12)g.fillRect(16,y,38,1);
  g.fillStyle='#8a8076';for(let i=0;i<4;i++)g.fillRect(12+i*13,44,9,14);g.fillStyle=c;g.beginPath();g.moveTo(14,46);g.lineTo(35,8);g.lineTo(56,46);g.closePath();g.fill();
  g.fillStyle='#fff';g.fillRect(34,0,2,14);g.fillStyle=c;g.beginPath();g.moveTo(36,1);g.lineTo(54,6);g.lineTo(36,12);g.closePath();g.fill();g.fillStyle='#ffe9a8';g.fillRect(28,76,14,22)})}
function forgeSpr(c){return spr('forge'+c,100,110,50,102,g=>{shadow(g,50,102,40,7);box3d(g,14,46,72,52,8,'#8a8076');g.fillStyle=c;g.beginPath();g.moveTo(8,48);g.lineTo(50,22);g.lineTo(92,48);g.closePath();g.fill();
  g.fillStyle='#5a524a';g.fillRect(66,6,12,34);g.fillStyle='#2e2a26';g.fillRect(64,2,16,8);const gl=g.createRadialGradient(34,82,2,34,82,24);gl.addColorStop(0,'#ffb347');gl.addColorStop(1,'rgba(255,120,40,0)');g.fillStyle=gl;g.fillRect(8,56,52,48);g.fillStyle='#1a1410';g.fillRect(24,68,22,26);g.fillStyle='#ff9a3c';g.fillRect(28,76,14,14);
  [[64,86],[74,90],[70,78]].forEach(p=>{g.fillStyle='#3a3a44';g.beginPath();g.arc(p[0],p[1],6,0,6.3);g.fill();g.fillStyle='#8a8a96';g.beginPath();g.arc(p[0]-2,p[1]-2,2,0,6.3);g.fill()})})}
function depotSpr(c){return spr('depot'+c,90,90,45,82,g=>{shadow(g,45,82,36,6);box3d(g,10,40,70,40,8,'#a8814f');g.fillStyle='rgba(0,0,0,.3)';for(let x=16;x<78;x+=12)g.fillRect(x,46,2,28);g.fillStyle=c;g.fillRect(10,36,70,6);
  const ball=(x,y)=>{g.fillStyle='#3a3a44';g.beginPath();g.arc(x,y,7,0,6.3);g.fill();g.fillStyle='#8a8a96';g.beginPath();g.arc(x-2,y-2,2.4,0,6.3);g.fill()};ball(30,28);ball(46,28);ball(62,28);ball(38,17);ball(54,17);ball(46,7)})}
