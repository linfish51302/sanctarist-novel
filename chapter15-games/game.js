(() => {
'use strict';

const walk = document.querySelector('#exploration');
const walkStage = document.querySelector('#walk-stage');
const walkCaption = document.querySelector('#walk-caption');
const walkAction = document.querySelector('#walk-action');
const walkBack = document.querySelector('#walk-back');
const walkViews = {
  hall: ['白金與青玉鋪在腳下。沿著長廊走，或停下看看。', '走進祭壇側室', 'crystal'],
  crystal: ['一塊晶石浮在祭壇上方。透明的石心裡，有白焰緩緩轉動。', '凝視白焰晶石', 'white-fire'],
};

function showView(view) {
  walkStage.dataset.view = view;
  const [description, action, target] = walkViews[view];
  walkCaption.textContent = description;
  walkAction.textContent = action;
  walkAction.dataset.walk = target;
  walkAction.hidden = false;
  walkBack.hidden = view === 'hall';

  const group = {
    hall: ['.hall', '.stars', '.columns', '.chamber'],
    crystal: ['.crystal', '.white-fire'],
  };
  for (const [name, selectors] of Object.entries(group)) {
    for (const selector of selectors) walkStage.querySelector(selector).hidden = name !== view;
  }
}

walk.addEventListener('click', event => {
  const button = event.target.closest('[data-walk]');
  if (!button) return;
  const name = button.dataset.walk;
  if (Object.hasOwn(walkViews, name)) {
    showView(name);
    if (walkStage.contains(button) && button.hidden) walkAction.focus({preventScroll:true});
    return;
  }
  const descriptions = {
    stars: '金線在拱頂交織成星圖。往前走一步，星光就換了一個角度。',
    columns: '柱上的紋路刻著翻騰的雷電和烈焰。石面光潔，看不出半點磨蝕。',
    'white-fire': '白焰在晶體裡轉了一圈。柴克想起自己的夢，卻說不出在哪裡見過它。',
  };
  walkCaption.textContent = descriptions[name];
});

const trial = document.querySelector('#trial');
const stage = document.querySelector('#trial-stage');
const caption = document.querySelector('#room-caption');
const clues = document.querySelector('#clue');
const slab = stage.querySelector('.slab');
const dais = document.querySelector('#inspect-dais');
const hint = document.querySelector('#hint');
const stay = document.querySelector('#stay');
const reset = document.querySelector('#reset');
const pushColumn = document.querySelector('#push-column');
const backToRoom = document.querySelector('#back-to-room');
const search = document.querySelector('#search-controls');
const readout = document.querySelector('#torches-readout');
const torchCaption = document.querySelector('#torch-caption');
const inspected = new Set();
let phase = 'dry';
let elapsed = 0;
let visible = false;
let lastTick = 0;
let waterElapsed = 0;
let columnPressed = false;

const torches = Array.from({length:11}, () => {
  const torch = document.createElement('i');
  readout.firstElementChild.append(torch);
  return torch;
});
let renderedTorches = '';
function setTorches(orange, gold = 0) {
  const key = `${orange}:${gold}`;
  if (key === renderedTorches) return;
  renderedTorches = key;
  stage.dataset.orange = orange;
  torches.forEach((torch, i) => {
    const lit = i === 10 ? gold > 0 : i < gold - 1;
    torch.className = lit ? 'lit' : i < orange ? 'orange' : '';
  });
  if (gold === 0) torchCaption.textContent = `牆炬 ${orange}／10，主火炬未燃`;
  else torchCaption.textContent = `牆炬 ${gold - 1}／10，主火炬已燃`;
}

function setPhase(next, description) {
  phase = next;
  stage.dataset.phase = next;
  elapsed = 0;
  caption.textContent = description;
}

function startWater() {
  waterElapsed = 0;
  stage.dataset.water = 'low';
  setPhase('rising', '牆縫猛然噴出水。安娜扶住中央石台，試著穩住身體。');
}
function lookAtColumn() {
  stage.dataset.column = columnPressed ? 'flush' : 'out';
  search.hidden = true;
  hint.hidden = true;
  stay.hidden = true;
  pushColumn.hidden = columnPressed;
  backToRoom.hidden = false;
  caption.textContent = columnPressed
    ? '你剛推回去的石塊還在原位。右側裂縫卻一直有水湧進來。'
    : '安娜伸手按住凸出的石塊。這裡在漏水，右側另一條裂縫也在漏。';
  (columnPressed ? backToRoom : pushColumn).focus({preventScroll:true});
}
function closeColumn() {
  stage.dataset.column = 'off';
  search.hidden = false;
  hint.hidden = false;
  stay.hidden = phase !== 'clue';
  pushColumn.hidden = true;
  backToRoom.hidden = true;
}
function revealSlab() {
  stage.dataset.slab = 'true';
  slab.hidden = false;
  dais.textContent = '按下突起的石板';
  dais.dataset.room = 'slab';
  caption.textContent = '水光從石台底座掃過，照出一塊略微凸起的石板。';
}
function waitTogether() {
  closeColumn();
  setPhase('waiting', '最後一點火光消失。安娜的手還握著你，克里斯就在身旁。');
  setTorches(0);
  search.hidden = true;
  stay.hidden = true;
  hint.hidden = true;
}
function resetRoom() {
  inspected.clear();
  columnPressed = false;
  waterElapsed = 0;
  stage.dataset.water = 'none';
  closeColumn();
  stage.dataset.slab = 'false';
  slab.hidden = true;
  reset.hidden = true;
  finishTrial.hidden = true;
  stay.hidden = true;
  clues.hidden = true;
  search.hidden = false;
  hint.hidden = false;
  readout.hidden = true;
  dais.textContent = '查看石台';
  dais.dataset.room = 'dais';
  setPhase('dry', '來時的通道封上了。四面牆上有三盞橘火，中央的主火炬還暗著。');
  setTorches(3);
}
setTorches(3);

const observations = {
  door: '石門紋絲不動。門楣說要點亮所有火炬，可門邊沒有能動的機關。',
  pillar: '石柱上找不到開關。連克里斯熟悉的綠色數據也沒有出現。',
  dais: '主火炬和圓形石台連成一體。火盆是冷的，底座推不動。',
  torches: '牆上的三盞橘火高過指尖，其餘七盞漆黑。你伸手也夠不到火源。'
};

trial.addEventListener('click', event => {
  const button = event.target.closest('[data-room]');
  if (!button) return;
  const name = button.dataset.room;
  if (name === 'push-column') {
    columnPressed = true;
    if (phase === 'clue') elapsed = 0;
    stage.dataset.column = 'flush';
    caption.textContent = '喀。安娜把石塊推回去了。手邊的水變小，右側裂縫卻還在湧水。水位沒有停。';
    pushColumn.hidden = true;
    backToRoom.focus({preventScroll:true});
    return;
  }
  if (name === 'back-to-room') {
    closeColumn();
    caption.textContent = '水比剛才更深了。';
    trial.querySelector('#search-controls [data-room="pillar"]').focus({preventScroll:true});
    return;
  }
  if (name === 'reset') {
    resetRoom();
    startWater();
    dais.focus({preventScroll:true});
    return;
  }
  if (name === 'torches') readout.hidden = false;
  if (phase === 'dry') {
    if (name === 'hint') {
      caption.textContent = '安娜環顧四周：「石門、石柱、火炬和石台。分頭找找看。」';
      return;
    }
    if (!Object.hasOwn(observations, name)) return;
    inspected.add(name);
    caption.textContent = observations[name];
    if (inspected.size >= 2) elapsed = -850;
  } else if (phase === 'rising') {
    if (name === 'pillar') {
      lookAtColumn();
    } else if (name === 'dais') {
      revealSlab();
      if (stage.contains(button)) slab.focus({preventScroll:true});
    }
    else if (name === 'slab') {
      setPhase('clue', '石板陷了下去，一片石蓋滑開。柴克低頭讀出新露出的文字。');
      clues.hidden = false;
      stay.hidden = false;
      slab.hidden = true;
      dais.textContent = '查看底座銘文';
      dais.dataset.room = 'dais';
      if (button === slab) dais.focus({preventScroll:true});
    } else if (name === 'hint') caption.textContent = '安娜說：「我扶著石台的時候，好像摸到一塊凸起的石板。」';
    else caption.textContent = observations[name];
  } else if (phase === 'clue') {
    if (name === 'pillar') {
      elapsed = 0;
      lookAtColumn();
      return;
    }
    if (name === 'stay') {
      waitTogether();
      trial.querySelector('h2').focus({preventScroll:true});
      return;
    }
    elapsed = 0;
    caption.textContent = name === 'hint'
      ? '安娜伸出手：「既然出口找不到，也許我們可以試著相信這句話。」'
      : name === 'dais' ? '只有那一行字。石蓋後面再沒有其他機關。' : observations[name];
  }
});

trial.querySelector('h2').tabIndex = -1;
new IntersectionObserver(entries => {
  visible = entries[0].intersectionRatio >= .2;
  lastTick = 0;
}, {threshold:0.2}).observe(stage);
document.addEventListener('visibilitychange', () => { lastTick = 0; });

function tick(now) {
  const dt = now - (lastTick || now);
  lastTick = now;
  if (visible && !document.hidden) {
    elapsed += dt;
    if ((phase === 'rising' || phase === 'clue') && stage.dataset.water === 'low') {
      waterElapsed += dt;
      if (waterElapsed >= 3800) stage.dataset.water = 'high';
    }
    if (phase === 'dry' && inspected.size >= 2 && elapsed >= 0) startWater();
    else if (phase === 'clue') {
      const remaining = Math.max(0, 3 - Math.floor(elapsed / 1900));
      setTorches(remaining);
      if (elapsed >= 7400) waitTogether();
    } else if (phase === 'waiting' && elapsed >= 4100) {
      setPhase('igniting', '一點金光從水底亮起。主火炬燃了，火焰正沿著石壁蔓延。');
      readout.hidden = false;
      setTorches(0, 1);
    } else if (phase === 'igniting') {
      setTorches(0, Math.min(11, 1 + Math.floor(elapsed / 255)));
      if (elapsed >= 3050) {
        setPhase('open', '十一盞火炬全亮。白色石門開啟，水流把三兄妹帶向出口。');
        reset.hidden = false;
        finishTrial.hidden = false;
      }
    }
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

const exploreChoice = document.querySelector('#explore-choice');
const exploreResume = document.querySelector('#explore-resume');
const trialChoice = document.querySelector('#trial-choice');
const originalTrial = document.querySelector('#trial-prose');
const afterTrial = document.querySelector('#after-trial');
const recap = document.querySelector('#trial-recap');
const recapButton = document.querySelector('#show-trial-prose');
const finishTrial = document.querySelector('#finish-trial');
const switchToProse = document.querySelector('#switch-to-prose');

exploreChoice.hidden = false;
trialChoice.hidden = false;
originalTrial.hidden = true;
afterTrial.hidden = true;

function goTo(element) {
  element.focus({preventScroll:true});
  element.scrollIntoView({block:'start'});
}
document.querySelector('#leave-explore').addEventListener('click', () => {
  exploreChoice.open = false;
  goTo(exploreResume);
});
document.querySelector('#enter-trial').addEventListener('click', () => {
  trialChoice.hidden = true;
  trial.hidden = false;
  resetRoom();
  startWater();
  goTo(trial.querySelector('h2'));
});

function readOriginal() {
  trialChoice.hidden = true;
  trial.hidden = true;
  originalTrial.hidden = false;
  afterTrial.hidden = false;
  goTo(originalTrial);
}
document.querySelector('#read-trial').addEventListener('click', readOriginal);
switchToProse.addEventListener('click', readOriginal);
finishTrial.addEventListener('click', () => {
  trial.hidden = true;
  recap.hidden = false;
  afterTrial.hidden = false;
  goTo(afterTrial);
});

recapButton.addEventListener('click', () => {
  originalTrial.hidden = !originalTrial.hidden;
  recapButton.setAttribute('aria-expanded', String(!originalTrial.hidden));
  recapButton.textContent = originalTrial.hidden ? '回看火炬之房原文' : '收起火炬之房原文';
  if (!originalTrial.hidden) goTo(originalTrial);
});

})();
