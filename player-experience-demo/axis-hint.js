(() => {
  const app = document.getElementById('app');
  const panel = document.getElementById('panel');
  const hint = document.createElement('span');
  const key = 'tianma.test.axis-hint.v2';
  let seen = false;
  try { seen = localStorage.getItem(key) === '1'; } catch {}
  hint.setAttribute('role', 'status');
  hint.style.cssText = 'position:fixed;z-index:120;pointer-events:none;color:#fff;background:rgba(20,20,22,.84);border:1px solid #ffffff28;border-radius:14px;padding:7px 12px;font:12px/1.5 system-ui;transform:translateX(-50%);white-space:nowrap;backdrop-filter:blur(12px)';
  document.body.append(hint);
  hint.hidden = true;
  let timer;
  function finish() {
    clearTimeout(timer);
    hint.hidden = true;
    seen = true;
    try { localStorage.setItem(key, '1'); } catch {}
  }
  function position() {
    const box = panel.getBoundingClientRect();
    hint.style.left = (box.left + box.width / 2) + 'px';
    hint.style.top = Math.max(10, box.top - 39) + 'px';
  }
  function update() {
    const open = app.dataset.mode === 'viewer' && app.classList.contains('paneled');
    if (!open) { if (!hint.hidden) finish(); return; }
    if (seen || !hint.hidden) return;
    hint.textContent = '横拖预览，松手回看';
    hint.hidden = false;
    position();
    timer = setTimeout(finish, 6500);
  }
  panel.addEventListener('pointerdown', () => { if (!hint.hidden) finish(); }, {capture:true, passive:true});
  new MutationObserver(update).observe(app, {attributes:true, attributeFilter:['class','data-mode']});
  new ResizeObserver(() => { if (!hint.hidden) position(); }).observe(panel);
  window.MediaVault.ready.then(() => {
    window.Theater.openWork('metro');
    update();
  });
})();
