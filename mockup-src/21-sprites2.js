/* ================= extra sprites: rescue carrier + territory tower ================= */
function carrierSpr(rare){return spr('carrier'+(rare?1:0),80,80,40,74,g=>{shadow(g,40,74,30,6);
  if(rare){const gl=g.createRadialGradient(40,44,2,40,44,36);gl.addColorStop(0,'rgba(190,140,255,.55)');gl.addColorStop(1,'rgba(190,140,255,0)');g.fillStyle=gl;g.fillRect(0,0,80,80)}
  box3d(g,10,32,60,40,10,rare?'#9a7ad0':'#c89a62');g.fillStyle='rgba(0,0,0,.35)';[[24,44],[34,44],[44,44],[54,44]].forEach(h=>g.fillRect(h[0],h[1],5,12));
  g.fillStyle='#fff8e0';g.font='bold 22px sans-serif';g.textAlign='center';g.fillText('?',40,28)})}
function terrTowerSpr(c){return spr('terr'+c,70,150,35,142,g=>{shadow(g,35,142,26,6);box3d(g,16,56,38,84,0,'#a49a8e');g.fillStyle='rgba(0,0,0,.14)';for(let y=64;y<138;y+=12)g.fillRect(16,y,38,1);
  g.fillStyle='#8a8076';for(let i=0;i<4;i++)g.fillRect(12+i*13,44,9,14);g.fillStyle=c;g.beginPath();g.moveTo(14,46);g.lineTo(35,8);g.lineTo(56,46);g.closePath();g.fill();
  g.fillStyle='#fff';g.fillRect(34,0,2,14);g.fillStyle=c;g.beginPath();g.moveTo(36,1);g.lineTo(54,6);g.lineTo(36,12);g.closePath();g.fill();g.fillStyle='#ffe9a8';g.fillRect(28,76,14,22)})}
