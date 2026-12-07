(() => {
const domain = document.querySelector('#domain');
const domainToggle = document.querySelector('#domain-toggle');
function toggleDomain(){
  const active = domain.toggleAttribute('data-active');
  domainToggle.textContent = active ? '收起領域' : '啟動領域';
  domain.querySelector('.hotspot').setAttribute('aria-label', active ? '收起領域' : '展開領域');
  document.querySelector('#domain-status').textContent = active
    ? '翡翠資料沿著石磚、柱列與穹頂展開。'
    : '輕點克里斯的手，展開領域。';
}
domainToggle.onclick = toggleDomain;
domain.querySelector('.hotspot').onclick = toggleDomain;

const canvas = document.querySelector('#bow');
const ink = canvas.getContext('2d');
const startPanel = document.querySelector('#bow-ready');
const statusLine = document.querySelector('#arrow-status');
const retry = document.querySelector('#again');
const demon = new Image();
demon.src = new URL('demon.webp', document.currentScript.src).href;
const greenArrow = new Image();
greenArrow.src = new URL('green-arrow.webp', document.currentScript.src).href;
const width = canvas.width, height = canvas.height;
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const bow = {x: 365, y: 292, top: -12, bottom: 576};
const targetStart = {x: 917, y: 146};
const targetEnd = {x: 822, y: 351};
const flightTime = 265;
const nockedArrowLength = 172;
const distantArrowLength = 39;
let phase = 'idle', clock = 0, prev = 0, charge = 0;
let aim = {...targetStart};
let drag = null, keyboard = false, shot = null, impact = null;

function enemyAt(time){
  const t = clamp((time - 460) / 5050, 0, 1);
  return {
    x: targetStart.x + (targetEnd.x - targetStart.x) * t,
    y: targetStart.y + (targetEnd.y - targetStart.y) * t * t + Math.sin(t*Math.PI)*-30,
    size: 89 + 31*t
  };
}
function begin(){
  phase = 'ready';
  clock = 0;
  prev = performance.now();
  charge = 0;
  aim = {...targetStart};
  shot = impact = drag = null;
  keyboard = false;
  retry.hidden = true;
  startPanel.hidden = true;
  statusLine.textContent = '惡魔從二樓躍下。拉弓，跟住牠。';
  canvas.classList.add('is-aiming');
  canvas.tabIndex = 0;
  canvas.focus({preventScroll:true});
}
document.querySelector('#start').onclick = begin;
retry.onclick = begin;

function point(event){
  const box = canvas.getBoundingClientRect();
  return {x: (event.clientX-box.left)*width/box.width, y: (event.clientY-box.top)*height/box.height};
}
function nockPosition(){
  return {x:bow.x-14-77*charge,y:bow.y};
}
function fire(){
  if(phase!=='ready')return;
  if(charge<.48){
    charge = 0;
    statusLine.textContent = '再往左拉一點，等弓弦繃緊。';
    return;
  }
  const nock = nockPosition();
  const distance = Math.hypot(aim.x-nock.x,aim.y-nock.y);
  const direction = {x:(aim.x-nock.x)/distance,y:(aim.y-nock.y)/distance};
  shot = {
    start:clock,
    to:{...aim},
    direction,
    tip:{x:nock.x+direction.x*nockedArrowLength,y:nock.y+direction.y*nockedArrowLength}
  };
  charge = 0;
  phase = 'firing';
  canvas.classList.remove('is-aiming');
  statusLine.textContent = '綠箭穿過會堂。';
}
canvas.onpointerdown = event=>{
  if(phase!=='ready'||keyboard||!event.isPrimary||event.button!==0)return;
  event.preventDefault();
  drag = {start:point(event), aim:{...aim}};
  canvas.setPointerCapture(event.pointerId);
};
canvas.onpointermove = event=>{
  if(!drag||phase!=='ready')return;
  const at = point(event);
  const dx = at.x - drag.start.x, dy = at.y - drag.start.y;
  charge = clamp(-dx/115,0,1);
  aim = {x:clamp(drag.aim.x+dx*.65,615,965),y:clamp(drag.aim.y+dy*1.42,105,425)};
};
canvas.onpointerup = ()=>{
  if(!drag)return;
  drag=null;
  fire();
};
function cancel(){
  drag=null;
  keyboard=false;
  if(phase==='ready')charge=0;
}
canvas.onpointercancel=cancel;
canvas.oncontextmenu=event=>event.preventDefault();
canvas.onlostpointercapture=()=>{if(drag)cancel()};
canvas.onblur=cancel;
canvas.onkeydown = event=>{
  if(phase!=='ready')return;
  const delta={ArrowLeft:[-16,0],ArrowRight:[16,0],ArrowUp:[0,-16],ArrowDown:[0,16]}[event.key];
  if(delta){
    event.preventDefault();
    aim={x:clamp(aim.x+delta[0],615,965),y:clamp(aim.y+delta[1],105,425)};
  }else if(event.code==='Space'){
    event.preventDefault();
    if(!drag)keyboard=true;
  }
};
canvas.onkeyup=event=>{
  if(event.code==='Space'&&keyboard){
    event.preventDefault();
    keyboard=false;
    fire();
  }
};
function line(points, color, w, glow=0){
  ink.beginPath();
  ink.moveTo(points[0].x,points[0].y);
  for(const p of points.slice(1))ink.lineTo(p.x,p.y);
  ink.strokeStyle=color;
  ink.lineWidth=w;
  ink.shadowColor=color;
  ink.shadowBlur=glow;
  ink.stroke();
  ink.shadowBlur=0;
}
function drawArrow(from,to,length,trail=0){
  const angle=Math.atan2(to.y-from.y,to.x-from.x);
  ink.save();
  ink.translate(from.x,from.y);
  ink.rotate(angle);
  if(trail>0){
    const fade=ink.createLinearGradient(-trail,0,length*.55,0);
    fade.addColorStop(0,'rgba(64,240,169,0)');
    fade.addColorStop(.62,'rgba(58,239,161,.26)');
    fade.addColorStop(1,'rgba(192,255,222,.76)');
    ink.strokeStyle=fade;
    ink.lineWidth=3;
    ink.shadowColor='#49ffab';
    ink.shadowBlur=12;
    ink.beginPath();
    ink.moveTo(-trail,0);
    ink.lineTo(length*.55,0);
    ink.stroke();
    ink.shadowBlur=0;
    for(let i=0;i<13;i++){
      const fraction=(i+1)/14;
      const drift=Math.sin(i*11+clock*.02)*9*fraction;
      ink.globalAlpha=(1-fraction)*.65;
      ink.fillStyle=i%3===0?'#e0fff0':'#5bfac2';
      ink.fillRect(-trail*fraction,drift,i%4===0?2.2:1.2,1.25);
    }
    ink.globalAlpha=1;
  }
  if(greenArrow.complete&&greenArrow.naturalWidth){
    const imageHeight=length*greenArrow.naturalHeight/greenArrow.naturalWidth;
    ink.drawImage(greenArrow,0,-imageHeight/2,length,imageHeight);
  }else{
    line([{x:0,y:0},{x:length,y:0}],'#64ffd1',2.5,7);
  }
  ink.restore();
}
function drawEnemy(enemy){
  if(demon.complete&&demon.naturalWidth){
    const w=enemy.size*demon.naturalWidth/demon.naturalHeight;
    ink.drawImage(demon,enemy.x-w/2,enemy.y-enemy.size/2,w,enemy.size);
  }
}
function drawHit(){
  if(!impact)return;
  const t=clamp((clock-impact.start)/670,0,1);
  if(t===1)return;
  const halo=ink.createRadialGradient(impact.x,impact.y,0,impact.x,impact.y,85*t+12);
  halo.addColorStop(0,'rgba(126, 255, 196,'+(.7*(1-t))+')');
  halo.addColorStop(1,'transparent');
  ink.fillStyle=halo;
  ink.fillRect(impact.x-100,impact.y-100,200,200);
  for(let i=0;i<38;i++){
    const angle=i*2.39996, distance=(25+(i*23)%78)*t;
    ink.fillStyle=i%3===0?'#c3ad8e':'#81ffc1';
    ink.globalAlpha=(1-t)*(.55+(i%5)*.09);
    ink.fillRect(impact.x+Math.cos(angle)*distance,impact.y+Math.sin(angle)*distance+32*t*t,2.2,2.2);
  }
  ink.globalAlpha=1;
}
function finish(success,enemy){
  canvas.classList.remove('is-aiming');
  canvas.tabIndex = -1;
  phase=success?'hit':'miss';
  if(success)impact={x:enemy.x,y:enemy.y,start:clock};
  statusLine.textContent=success?'命中。惡魔化成數據與灰沙。安娜回頭：「漂亮！」':'射偏了。再試一箭，瞄準半空中的惡魔。';
  retry.textContent=success?'再玩一次':'再試一箭';
  retry.hidden=false;
}
function animate(now){
  const dt=Math.min(45,now-(prev||now));
  prev=now;
  ink.clearRect(0,0,width,height);
  if(phase!=='idle'){
    clock+=dt;
    if(keyboard&&phase==='ready')charge=clamp(charge+dt/520,0,1);
    const enemy=enemyAt(clock);
    if(phase==='firing'){
      const t=clamp((clock-shot.start)/flightTime,0,1);
      const front={x:shot.tip.x+(shot.to.x-shot.tip.x)*t,y:shot.tip.y+(shot.to.y-shot.tip.y)*t};
      // Perspective makes the arrow shrink faster near the viewer and level off in the distance.
      const length=nockedArrowLength/(1+t*(nockedArrowLength/distantArrowLength-1));
      const tail={x:front.x-shot.direction.x*length,y:front.y-shot.direction.y*length};
      drawArrow(tail,front,length,Math.min(106,Math.hypot(front.x-shot.tip.x,front.y-shot.tip.y)*.75));
      if(t===1)finish(Math.hypot(shot.to.x-enemy.x,(shot.to.y-enemy.y)*.88)<enemy.size*.41,enemy);
    }
    if(phase!=='hit')drawEnemy(enemy);
    if(phase==='ready'){
      const nock=nockPosition();
      line([{x:bow.x-12,y:bow.top},nock,{x:bow.x-42,y:bow.bottom}],'rgba(217,202,166,.71)',1.6);
      drawArrow(nock,aim,nockedArrowLength);
      ink.beginPath();
      ink.arc(aim.x,aim.y,9,0,2*Math.PI);
      ink.strokeStyle=charge>=.48?'#9ff4c7':'#e8d2a4';
      ink.lineWidth=1.4;
      ink.stroke();
      if(clock>5750)finish(false,enemy);
    }
    drawHit();
  }
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

})();
