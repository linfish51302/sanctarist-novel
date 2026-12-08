(() => {
'use strict';

const manuscript = document.querySelector('#manuscript');
const manuscriptNotes = [
  ['傑西把泛黃的手稿推向三兄妹。', '翻看手稿'],
  ['安德烈之劍。六芒星刻在劍柄中央。', '翻到下一張'],
  ['寇德薩拉。圖旁留著建築剖面和幾處修改痕跡。安德烈之劍最後一次出現在這裡。', '闔上手稿']
];
function turnPage() {
  const state = (Number(manuscript.dataset.state) + 1) % manuscriptNotes.length;
  const [caption, action] = manuscriptNotes[state];
  manuscript.dataset.state = state;
  manuscript.querySelector(".sketch").setAttribute("aria-hidden", String(state !== 2));
  manuscript.querySelector('.status').textContent = caption;
  manuscript.querySelector('.advance').textContent = '✦ ' + action;
  manuscript.querySelector('.hotspot').setAttribute('aria-label', action);
}
manuscript.querySelector('.hotspot').addEventListener('click', turnPage);
manuscript.querySelector('.advance').addEventListener('click', turnPage);

const fall = document.querySelector('#fall');
const grip = fall.querySelector('.advance');
const fallStatus = fall.querySelector('.status');
let fallTimer;
function beginFall() {
  fall.dataset.state = 'holding';
  fallStatus.textContent = '翡翠色程式碼沿著手臂交織。不要放開！';
  grip.textContent = '抓緊';
  playFallData();
  fallTimer = setTimeout(() => {
    fall.dataset.state = 'landed';
    finishFallData();
    fallStatus.textContent = '屏障在觸地時碎成光點。三個人都平安落地。';
    grip.textContent = '再玩一次';
  }, 2050);
}
function resetFall(caption = '狂風裡，克里斯伸出了手。') {
  clearTimeout(fallTimer);
  clearFallData();
  fall.dataset.state = 'ready';
  fallStatus.textContent = caption;
  grip.textContent = '✦ 抓住克里斯';
}
grip.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary || fall.dataset.state !== 'ready') return;
  grip.setPointerCapture(event.pointerId);
  beginFall();
});
function releaseGrip() {
  if (fall.dataset.state === 'holding') resetFall('手滑開了。再試一次，抓緊到落地。');
}
grip.addEventListener('pointerup', releaseGrip);
grip.addEventListener('pointercancel', releaseGrip);
grip.addEventListener('lostpointercapture', releaseGrip);
grip.addEventListener('click', event => {
  if (fall.dataset.state === 'landed') {
    if (event.detail === 0 || !gripJustHeld) resetFall();
  } else if (event.detail === 0 && fall.dataset.state === 'ready') {
    beginFall();
  }
});
let gripJustHeld = false;
grip.addEventListener('pointerdown', () => {
  gripJustHeld = fall.dataset.state === 'holding';
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && fall.dataset.state === 'holding') resetFall();
});

const wall = document.querySelector('#wall');
const wallAdvance = wall.querySelector('.advance');
const wallSteps = [
  ['「你還是我弟弟。」克里斯說。', '柴克貼上右手'],
  ['柴克的掌心貼著石面。石牆沒有反應。', '安娜覆上手'],
  ['安娜覆上柴克的手。石牆仍然沉靜。', '克里斯覆上手'],
  ['克里斯覆上手。金紋這才從掌心旁的石縫浮起。', '寇德薩拉'],
  ['三兄妹的手仍疊在一起，金色符文沿石牆亮起。', '寇德薩拉'],
  ['視野被金光吞沒。三兄妹一起跨了過去。', '再玩一次']
];
function showWallStep(state) {
  const [caption, action] = wallSteps[state];
  wall.dataset.state = state;
  wall.querySelector('.wall-hands').setAttribute('aria-label', wallFrames[state]);
  wall.querySelector('.status').textContent = caption;
  wallAdvance.textContent = '✦ ' + action;
  wallAdvance.setAttribute('aria-disabled', String(state === 4));
}
wallAdvance.addEventListener('click', () => {
  const current = Number(wall.dataset.state);
  if (current === 4) return;
  const next = (current + 1) % wallSteps.length;
  showWallStep(next);
  if (next === 4) setTimeout(() => showWallStep(5), 2100);
});

const wallFrames = [
  '耶路撒冷風化的石牆，還沒有人碰觸',
  '柴克右手貼上石面',
  '安娜將手覆在柴克的手上',
  '克里斯從上方覆上手，三兄妹一起觸碰石面',
  '柴克、安娜與克里斯並肩疊手，金色圓形符文照亮三人的臉與石牆',
  '金光淹沒石牆前的三兄妹'
];

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const fallData = document.querySelector('#fall-data');
const greenInk = fallData.getContext('2d');
let fallFrame = 0;
const glyphs = '01ACDFE7<>[]/∷';

function clearFallData() {
  cancelAnimationFrame(fallFrame);
  greenInk.clearRect(0, 0, fallData.width, fallData.height);
}

function drawFallData(elapsed) {
  greenInk.clearRect(0, 0, fallData.width, fallData.height);
  greenInk.save();
  greenInk.globalCompositeOperation = 'lighter';
  greenInk.translate(480, 270);
  const progress = Math.min(elapsed / 1950, 1);
  const reveal = Math.min(elapsed / 330, 1);

  // Broken bands of data follow the curved surface of Chris's shield.
  for (let band = 0; band < 11; band++) {
    const radiusX = 180 + band * 21 + progress * 50;
    const radiusY = 91 + band * 11 + progress * 26;
    greenInk.save();
    greenInk.rotate(-.22);
    greenInk.strokeStyle = `rgba(116, 255, 165, ${reveal * (.08 + band % 3 * .055)})`;
    greenInk.lineWidth = 1;
    greenInk.setLineDash([24 + band * 2, 9, 2, 21]);
    greenInk.lineDashOffset = -elapsed * (.07 + band * .01);
    greenInk.beginPath();
    greenInk.ellipse(16, 28, radiusX, radiusY, 0, -.9, 2.95);
    greenInk.stroke();
    greenInk.restore();
  }

  // Each family of characters travels from the center toward a joined hand.
  greenInk.font = '11px monospace';
  greenInk.shadowColor = '#5eff99';
  greenInk.shadowBlur = 7;
  for (let i = 0; i < 115; i++) {
    const outward = ((i * 29 + elapsed * (.19 + (i % 6) * .035)) % 200) / 200;
    const side = i % 2 ? 1 : -1;
    const lane = Math.floor(i / 2) % 7 - 3;
    const fromCenter = 48 + outward * (158 + progress * 30);
    const x = side * fromCenter;
    const y = 39 + side * 14 + lane * 7 + Math.sin(outward * Math.PI) * (22 + side * 10);
    const alpha = Math.sin(outward * Math.PI) * (i % 7 === 0 ? .8 : .37) * reveal;
    greenInk.fillStyle = `rgba(148, 255, 188, ${alpha})`;
    greenInk.fillText(glyphs[(i + Math.floor(elapsed / 85)) % glyphs.length], x, y);
    if (i % 13 === 0) greenInk.fillRect(x - 2, y + 3, 20, 1);
  }
  greenInk.restore();
}

function playFallData() {
  clearFallData();
  if (reducedMotion.matches) {
    drawFallData(1100);
    return;
  }
  const start = performance.now();
  function animate(now) {
    drawFallData(now - start);
    fallFrame = requestAnimationFrame(animate);
  }
  fallFrame = requestAnimationFrame(animate);
}

function finishFallData() {
  clearFallData();
  if (reducedMotion.matches) return;
  const start = performance.now();
  function scatter(now) {
    const elapsed = now - start;
    greenInk.clearRect(0, 0, fallData.width, fallData.height);
    if (elapsed >= 750) return;
    const travel = elapsed / 750;
    greenInk.save();
    greenInk.shadowColor = '#53f8a1';
    greenInk.shadowBlur = 8;
    for (let i = 0; i < 70; i++) {
      const angle = i * 2.39996;
      const distance = (70 + i % 11 * 25) * travel;
      greenInk.fillStyle = `rgba(165,255,195,${(1 - travel) * (.3 + .1 * (i % 5))})`;
      greenInk.fillRect(480 + Math.cos(angle) * distance * 1.6, 363 + Math.sin(angle) * distance * .55, i % 5 === 0 ? 4 : 2, 2);
    }
    greenInk.restore();
    fallFrame = requestAnimationFrame(scatter);
  }
  fallFrame = requestAnimationFrame(scatter);
}

for (const game of [manuscript, fall, wall]) game.hidden = false;

})();
