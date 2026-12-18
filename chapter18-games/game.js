(() => {
  'use strict';

  const $ = id => document.getElementById('ch18-' + id);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

  function film(frame, labels) {
    const plates = Array.from(frame.querySelectorAll('img'));
    let current = 0;
    return {
      show(index, fade = 0) {
        if (index !== current) {
          const previous = plates[current];
          const next = plates[index];
          next.hidden = false;
          current = index;
          if (fade && next.animate) {
            const transition = next.animate([{opacity: 0}, {opacity: 1}], {duration: fade, easing: 'ease-in-out'});
            transition.finished.then(() => { previous.hidden = true; });
          } else {
            previous.hidden = true;
          }
        }
        frame.setAttribute('aria-label', labels[index]);
      }
    };
  }

  const barrier = film($('barrier'), [
    '一點金色電流從柴克指節閃過，洞口的綠色光牆仍然完好',
    '柴克將金雷聚攏在右拳',
    '金色雷光撞上翡翠綠的光牆',
    '光牆上出現細小裂痕，仍然封住洞口'
  ]);
  const charge = $('charge');
  const chargeNote = $('charge-note');
  const instructions = '按住聚雷，鬆手出拳。也可輕點播放。';
  let chargingSince = 0;
  let pointer = null;
  let holdTimer;
  let ignoreClick = false;
  let striking = false;

  function beginCharge() {
    barrier.show(1);
    charge.textContent = '雷光正在凝聚……';
    charge.setAttribute('aria-busy', 'true');
    chargeNote.textContent = '把注意力集中在掌心。';
  }

  async function strike(automatic) {
    if (striking) return;
    striking = true;
    beginCharge();
    if (!reducedMotion.matches) {
      if (automatic) await wait(570);
      barrier.show(2);
      await wait(285);
    }
    barrier.show(3);
    charge.textContent = '✦ 再試一次';
    chargeNote.textContent = '光牆裂了幾道細痕，依然封住洞口。';
    charge.removeAttribute('aria-busy');
    striking = false;
  }

  charge.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || striking || pointer !== null) return;
    pointer = event.pointerId;
    chargingSince = performance.now();
    ignoreClick = false;
    charge.setPointerCapture(pointer);
    holdTimer = setTimeout(beginCharge, 180);
  });
  charge.addEventListener('pointerup', event => {
    if (event.pointerId !== pointer) return;
    clearTimeout(holdTimer);
    pointer = null;
    ignoreClick = true;
    strike(performance.now() - chargingSince < 270);
  });

  function cancelCharge(event) {
    if (event.pointerId !== pointer) return;
    clearTimeout(holdTimer);
    pointer = null;
    ignoreClick = false;
    barrier.show(0);
    charge.removeAttribute('aria-busy');
    charge.textContent = '✦ 凝聚雷光';
    chargeNote.textContent = instructions;
  }
  charge.addEventListener('pointercancel', cancelCharge);
  charge.addEventListener('lostpointercapture', cancelCharge);
  charge.addEventListener('click', event => {
    if (event.detail === 0 || !ignoreClick) strike(true);
    ignoreClick = false;
  });

  const farewell = film($('farewell'), [
    '艾克和黑金足球仍在安娜面前，霧裡的樹林清楚可見',
    '艾克的肩膀、衣角和黑金足球開始化為光點',
    '艾克與足球已消失，光點在沼澤中聚成一道弧',
    '沼澤中只剩安娜和聚成的白色光門'
  ]);
  const watch = $('watch');
  const farewellNote = $('farewell-note');

  watch.addEventListener('click', async () => {
    if (watch.hasAttribute('aria-busy')) return;
    watch.setAttribute('aria-busy', 'true');
    watch.textContent = '……';
    farewellNote.textContent = '';
    farewell.show(0);
    if (!reducedMotion.matches) {
      for (const [index, duration] of [[1, 650], [2, 1250], [3, 1240]]) {
        await wait(duration);
        farewell.show(index, 580);
      }
      await wait(580);
    } else {
      farewell.show(3);
    }
    watch.textContent = '✦ 再看一次';
    farewellNote.textContent = '白光映在安娜臉上。她沒有回頭。';
    watch.removeAttribute('aria-busy');
  });
})();
