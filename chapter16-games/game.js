(() => {
  'use strict';

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const scenes = [
    {
      key: 'reach',
      timing: [1000, 1600],
      reducedMotionStill: 0,
      labels: [
        '安娜的指尖穿過迦勒的牛仔袖，袖子沒有被拉動',
        '安娜合攏手指，掌心空空，迦勒已跑出她的手邊',
        '安娜停下，迦勒繼續朝遠處跑'
      ],
      activeText: '伸手……',
      repeatText: '✦ 再看一次',
      ending: '安娜抓了個空。迦勒沒有回頭。'
    },
    {
      key: 'shield',
      timing: [300, 760, 1160],
      labels: [
        '克里斯撐起程式盾保護安娜，斷裂的混凝土正在墜落',
        '混凝土撞上護盾，粗糙斷面映出綠光',
        '碎裂的混凝土沿著盾外飛散，揚起水泥灰',
        '碎石滑落，克里斯仍撐著盾，安娜望向白色裂縫'
      ],
      activeText: '撐住……',
      repeatText: '✦ 再撐一次',
      ending: '碎石滑落。白光就在前面。'
    }
  ];

  for (const scene of scenes) {
    const button = document.querySelector('#ch16-' + scene.key);
    const note = document.querySelector('#ch16-' + scene.key + '-note');
    const frame = document.querySelector('.ch16-game .' + scene.key + '-frame');
    const stills = [...frame.querySelectorAll('img')];
    let current = 0;
    let playing = false;
    let holdTimer;
    let startedWithHold = false;

    function show(index) {
      stills[current].hidden = true;
      current = index;
      stills[current].hidden = false;
      frame.setAttribute('aria-label', scene.labels[current]);
    }

    function finish(index = stills.length - 1) {
      show(index);
      playing = false;
      button.removeAttribute('aria-busy');
      button.textContent = scene.repeatText;
      note.textContent = scene.ending;
    }

    async function play() {
      if (playing) return;
      playing = true;
      button.setAttribute('aria-busy', 'true');
      button.textContent = scene.activeText;
      note.textContent = '';
      await Promise.allSettled(stills.map(still => still.decode()));
      show(0);
      if (reducedMotion.matches) {
        finish(scene.reducedMotionStill);
        return;
      }
      scene.timing.slice(0, -1).forEach((delay, index) => {
        setTimeout(() => show(index + 1), delay);
      });
      setTimeout(finish, scene.timing.at(-1));
    }

    if (scene.key === 'shield') {
      button.addEventListener('pointerdown', event => {
        if (!event.isPrimary || event.button !== 0) return;
        startedWithHold = playing;
        if (playing) return;
        button.setPointerCapture(event.pointerId);
        holdTimer = setTimeout(() => {
          startedWithHold = true;
          play();
        }, 225);
      });
      for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        button.addEventListener(event, () => clearTimeout(holdTimer));
      }
    }
    button.addEventListener('click', event => {
      if (event.detail === 0 || !startedWithHold) play();
    });
  }

  const room = document.querySelector('.ch16-game .home-frame');
  const hotspots = [...room.querySelectorAll('.hotspot')];
  const homeNote = document.querySelector('#ch16-home-note');
  const homeReset = document.querySelector('#ch16-home-reset');
  const objects = {
    bag: {position: '27% 83%', text: '紅色小書包。還放在他記得的地方。'},
    photos: {position: '29% 25%', text: '牆上的照片，連相框的位置都一樣。'},
    clock: {position: '69% 11%', text: '凌晨三點。指針停在那裡，走廊一點聲音也沒有。'}
  };
  let lastHotspot;

  for (const hotspot of hotspots) {
    hotspot.addEventListener('click', () => {
      lastHotspot = hotspot;
      const key = hotspot.dataset.item;
      room.dataset.view = key;
      room.classList.add('viewing');
      room.style.setProperty('--origin', objects[key].position);
      homeNote.textContent = objects[key].text;
      homeReset.hidden = false;
      homeReset.focus({preventScroll: true});
      for (const marker of hotspots) marker.hidden = true;
    });
  }

  function leaveDetail() {
    room.classList.remove('viewing');
    delete room.dataset.view;
    for (const marker of hotspots) marker.hidden = false;
    homeNote.textContent = '✦ 再看一眼這間屋子';
    homeReset.hidden = true;
    lastHotspot?.focus({preventScroll: true});
  }
  homeReset.addEventListener('click', leaveDetail);
  homeReset.addEventListener('keydown', event => {
    if (event.key === 'Escape') leaveDetail();
  });
})();
