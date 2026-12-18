(() => {
  'use strict';

  const byId = id => document.getElementById('ch19-' + id);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

  const scenes = [
    {
      section: 'gate',
      button: 'look',
      timing: [620, 710, 1000, 680],
      labels: [
        '三兄妹站在緊閉的主殿門前',
        '視線抬向銀黑門扉上方泛光的金色水晶',
        '基路伯從水晶下方的金光中顯現',
        '基路伯展開一對金色羽翼',
        '張開的羽翼照亮主殿門前，三兄妹一起抬頭'
      ],
      note: '金色羽翼展開，光灑向石柱。',
      action: '抬頭……'
    },
    {
      section: 'trial',
      button: 'step',
      timing: [620, 1160, 950],
      labels: [
        '柴克握著帶有金色雷光的右拳，望向遠處的基路伯',
        '金雷熄滅，柴克倒在純白地面，基路伯仍在前方',
        '基路伯蹲下，輕輕托起柴克握緊的拳頭',
        '基路伯主動將臉頰靠上柴克的拳頭'
      ],
      note: '基路伯托住柴克的手，將臉頰輕輕靠了上去。',
      action: '向前……'
    }
  ];

  for (const scene of scenes) {
    const frame = byId(scene.section);
    const button = byId(scene.button);
    const note = byId(scene.section + '-note');
    const stills = Array.from(frame.querySelectorAll('img'));

    function show(index) {
      stills.forEach((image, position) => { image.hidden = position !== index; });
      frame.setAttribute('aria-label', scene.labels[index]);
    }

    button.addEventListener('click', async () => {
      if (button.hasAttribute('aria-busy')) return;
      button.setAttribute('aria-busy', 'true');
      button.textContent = scene.action;
      note.textContent = '';
      await Promise.allSettled(stills.map(image => image.decode()));
      show(0);
      if (!reducedMotion.matches) {
        if (scene.section === 'trial') frame.classList.add('approach');
        for (const [index, duration] of scene.timing.entries()) {
          await wait(duration);
          frame.classList.remove('approach');
          show(index + 1);
        }
      } else {
        show(stills.length - 1);
      }
      note.textContent = scene.note;
      button.textContent = '✦ 再看一次';
      button.removeAttribute('aria-busy');
    });
  }
})();
