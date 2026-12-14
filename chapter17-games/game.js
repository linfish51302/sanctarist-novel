(() => {
  'use strict';

  const byId = id => document.getElementById('ch17-' + id);
  const assetBase = new URL('.', document.currentScript.src);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const doors = byId('doors');
  const room = byId('room');
  const inside = byId('inside');
  const back = byId('back');
  const reset = byId('reset');
  const hallNote = byId('hall-note');
  const windowGlow = byId('window-glow');
  const inspected = new Set();
  const doorDescriptions = ['暗色木門後，是一堵貼著門框的牆。', '推開門，還是一堵牆。', '門後漆黑一片，連房間的輪廓也看不見。'];
  let lastDoor;

  for (const button of doors.querySelectorAll('button')) {
    button.addEventListener('click', () => {
      const index = Number(button.dataset.door);
      lastDoor = button;
      inspected.add(index);
      button.setAttribute('aria-pressed', 'true');
      inside.src = new URL(index === 2 ? 'void.webp' : 'wall.webp', assetBase).href;
      inside.alt = doorDescriptions[index];
      room.hidden = false;
      doors.hidden = true;
      back.hidden = false;
      reset.hidden = true;
      back.focus({preventScroll: true});
      hallNote.textContent = doorDescriptions[index];
    });
  }

  back.addEventListener('click', () => {
    doors.hidden = false;
    room.hidden = true;
    back.hidden = true;
    lastDoor.focus({preventScroll: true});
    if (inspected.size === doorDescriptions.length) {
      windowGlow.hidden = false;
      hallNote.textContent = '「我很遺憾……」';
      hallNote.classList.add('echo');
      reset.hidden = false;
      doors.hidden = true;
      reset.focus({preventScroll: true});
    } else {
      hallNote.textContent = '✦ 再看看其他的門';
    }
  });

  reset.addEventListener('click', () => {
    inspected.clear();
    windowGlow.hidden = true;
    hallNote.classList.remove('echo');
    hallNote.textContent = '✦ 試著推開走廊上的門';
    doors.hidden = false;
    for (const button of doors.querySelectorAll('button')) button.setAttribute('aria-pressed', 'false');
    doors.querySelector('button').focus({preventScroll: true});
    reset.hidden = true;
  });
  back.addEventListener('keydown', event => { if (event.key === 'Escape') back.click(); });

  const city = byId('city');
  const build = byId('build');
  const cityNote = byId('city-note');
  const cityFrames = [...city.querySelectorAll('img')];
  const cityLabels = [
    '年少的克里斯捧著掌中的微光',
    '翡翠綠的程式碼沿教堂地板排出街道',
    '綠光沿街道延伸，橋梁浮起',
    '程式碼化為高低不同的建築',
    '克里斯看著年少的自己，翡翠綠的城市在教堂裡展開'
  ];

  function showCity(index) {
    cityFrames.forEach((image, i) => { image.hidden = i !== index; });
    city.setAttribute('aria-label', cityLabels[index]);
  }

  build.addEventListener('click', async () => {
    if (build.getAttribute('aria-busy') === 'true') return;
    build.setAttribute('aria-busy', 'true');
    build.textContent = '掌心亮起……';
    cityNote.textContent = '';
    await Promise.allSettled(cityFrames.map(frame => frame.decode()));
    showCity(0);
    const finish = () => {
      showCity(cityFrames.length - 1);
      cityNote.textContent = '《雷之演算法》第一次出現。';
      build.textContent = '✦ 再看一次';
      build.removeAttribute('aria-busy');
    };
    if (reducedMotion.matches) {
      finish();
    } else {
      [720, 1570, 2500].forEach((time, index) => setTimeout(() => showCity(index + 1), time));
      setTimeout(finish, 3400);
    }
  });

  const answer = byId('answer');
  const sound = byId('sound');
  const subtitle = byId('subtitle');
  const offhook = byId('offhook');
  const callAudio = byId('call-audio');
  let callPlaying = false;

  sound.addEventListener('click', () => {
    callAudio.muted = !callAudio.muted;
    sound.setAttribute('aria-pressed', String(!callAudio.muted));
    sound.textContent = callAudio.muted ? '音效關閉' : '音效開啟';
  });

  answer.addEventListener('click', () => {
    if (callPlaying) return;
    callPlaying = true;
    answer.setAttribute('aria-busy', 'true');
    answer.textContent = '通話中……';
    offhook.hidden = false;
    subtitle.hidden = false;
    subtitle.textContent = '喂？喬治・米勒。';

    const playSubtitles = () => {
      setTimeout(() => { subtitle.textContent = '「喬……你……快……」'; }, 1550);
      setTimeout(() => { subtitle.textContent = '「……快……」'; }, 3150);
      setTimeout(() => { subtitle.textContent = '話筒另一端一片寂靜。'; }, 3620);
      setTimeout(() => {
        offhook.hidden = true;
        answer.textContent = '✦ 再接一次';
        answer.removeAttribute('aria-busy');
        callPlaying = false;
      }, 4600);
    };
    callAudio.currentTime = 0;
    callAudio.play().then(playSubtitles, playSubtitles);
  });
})();
