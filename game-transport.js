(() => {
  'use strict';

  function prefs() {
    try {
      return JSON.parse(localStorage.getItem('tm:cinema:drama:prefs:1')) || {};
    } catch {
      return {};
    }
  }

  function mountSettings(host, options) {
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'game-settings-toggle';
    trigger.setAttribute('aria-label', '播放设置');
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', 'game-playback-settings');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4 7h6m4 0h6M4 17h10m4 0h2"/><circle cx="12" cy="7" r="2"/><circle cx="16" cy="17" r="2"/></svg>';
    host.append(trigger);
    const key = 'tm:game:playback:prefs:1';
    const preferences = {subs:'normal', fastRate:2, haptic:true, ...prefs()};
    try { Object.assign(preferences, JSON.parse(localStorage.getItem(key))); } catch {}
    host.dataset.gameSubs = preferences.subs;
    let drawer = null, closeTimer = 0, covered = [];

    function close() {
      if (!drawer || closeTimer) return;
      drawer.classList.add('is-folding');
      const duration = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 175;
      closeTimer = setTimeout(() => {
        closeTimer = 0;
        host.append(trigger);
        drawer.remove();
        drawer = null;
        covered.forEach(node => node.inert = false);
        covered = [];
        trigger.setAttribute('aria-expanded', 'false');
        trigger.setAttribute('aria-label', '播放设置');
        trigger.focus({preventScroll:true});
        options.onChange();
      }, duration);
    }
    function open() {
      if (drawer) { close(); return; }
      drawer = ClassicMenu.create('settings', {
        game:true, prefs:preferences, close,
        setPref(name, value) {
          preferences[name] = value;
          host.dataset.gameSubs = preferences.subs;
          try { localStorage.setItem(key, JSON.stringify(preferences)); } catch {}
        },
        reset() { options.reset(); close(); }
      });
      drawer.classList.add('game-settings-drawer');
      drawer.id = 'game-playback-settings';
      drawer.setAttribute('role', 'dialog');
      drawer.setAttribute('aria-modal', 'true');
      drawer.setAttribute('aria-label', '播放设置');
      const panel = drawer.querySelector('.sheet');
      panel.setAttribute('role', 'group');
      panel.removeAttribute('aria-modal');
      covered = [...host.children].filter(node => node !== trigger && !node.inert);
      covered.forEach(node => node.inert = true);
      host.append(drawer);
      drawer.prepend(trigger);
      trigger.setAttribute('aria-expanded', 'true');
      trigger.setAttribute('aria-label', '收起播放设置');
      drawer.querySelector('.game-sheet-close').focus({preventScroll:true});
      options.onChange();
      drawer.addEventListener('keydown', event => {
        if (event.key === 'Escape') {event.preventDefault(); close(); return;}
        if (event.key !== 'Tab') return;
        const buttons = [...drawer.querySelectorAll('button:not(:disabled)')].filter(node => node.getClientRects().length);
        if (event.shiftKey && document.activeElement === buttons[0]) {event.preventDefault(); buttons.at(-1)?.focus();}
        else if (!event.shiftKey && document.activeElement === buttons.at(-1)) {event.preventDefault(); buttons[0]?.focus();}
      });
    }
    trigger.addEventListener('click', open);
    return {
      get open() { return !!drawer; }, preferences,
      destroy() {
        clearTimeout(closeTimer);
        covered.forEach(node => node.inert = false);
        drawer?.remove();
        trigger.remove();
      }
    };
  }

  function mount(host, options) {
    const layer = document.createElement('div');
    layer.className = 'gt-host';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<div class="gt-speedFx"><i></i><i></i><i></i></div>' +
      '<div class="gt-pauseMark"><span><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8.6 6.2c0-.9 1-1.45 1.78-.98l9.1 5.58c.74.45.74 1.53 0 1.98l-9.1 5.58c-.78.47-1.78-.08-1.78-.98z"/></svg></span></div>' +
      '<div class="gt-hud" hidden></div>' +
      '<div class="gt-lockZone"><span class="gt-lz-pill"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 10V8a5 5 0 0 1 10 0v2h1.5v11h-13V10zm2 0h6V8a3 3 0 0 0-6 0z"/></svg><span class="gt-lockLabel">下滑锁定</span><span class="gt-lockArmed">松手锁定</span></span></div>';
    host.append(layer);
    const hud = layer.querySelector('.gt-hud');
    const lockZone = layer.querySelector('.gt-lockZone');
    const speedFx = layer.querySelector('.gt-speedFx');
    let pointer = null, timer = 0, rate = 1, locked = false;
    const canControl = () => options.canControl() && !options.suspended?.() && !document.hidden;
    const readPrefs = options.preferences || prefs;
    const fastRate = () => {
      const rate = Number(readPrefs().fastRate);
      return [1.5, 2, 3, 10].includes(rate) ? rate : 2;
    };

    function vibrate(value) {
      if (readPrefs().haptic !== false && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        try { navigator.vibrate?.(value); } catch {}
      }
    }

    function update() {
      if (options.suspended?.()) {
        layer.hidden = true;
        clearTimeout(timer);
        pointer = null;
        if (!locked) setRate(1);
        return;
      }
      const allowed = canControl();
      layer.hidden = !allowed;
      if (!allowed) {
        clearTimeout(timer);
        pointer = null;
        locked = false;
        setRate(1);
      }
      const holding = !!pointer?.held;
      layer.classList.toggle('gt-paused', allowed && options.isPaused());
      layer.classList.toggle('gt-fast', allowed && (holding || locked));
      layer.classList.toggle('gt-locked', locked);
      lockZone.classList.toggle('show', holding);
      lockZone.classList.toggle('armed', !!pointer?.armed);
      hud.classList.toggle('armed', !!pointer?.armed);
      hud.hidden = !holding && !locked;
      if (!hud.hidden) hud.textContent = '▶▶  ' + rate + '×' + (locked ? ' 已锁定 · 轻点解锁' : '');
    }

    function setRate(next) {
      if (rate === next) return;
      rate = next;
      options.onRate(next);
    }

    function isControl(target) {
      return target instanceof Element && !!target.closest('button, a, input, select, textarea, summary, details, .cine-rail, .mq-ring, [role="dialog"]');
    }

    function down(event) {
      if (!canControl() || pointer || event.button !== 0 || isControl(event.target)) return;
      const bounds = GameViewport.rect(host);
      pointer = { id: event.pointerId, x: GameViewport.point(host,event).x, y: GameViewport.point(host,event).y, side: GameViewport.point(host,event).x - bounds.left > bounds.width / 2 ? 'r' : 'l' };
      try { host.setPointerCapture(event.pointerId); } catch {}
      if (locked || options.canHold?.() === false) return;
      timer = setTimeout(() => {
        if (!pointer || pointer.moved || !canControl()) return;
        pointer.held = true;
        options.onClosePanel?.();
        speedFx.dataset.side = pointer.side;
        setRate(fastRate());
        options.onHoldStart?.();
        vibrate(10);
        update();
      }, 260);
    }

    function move(event) {
      if (pointer?.id !== event.pointerId) return;
      const dy = GameViewport.point(host,event).y - pointer.y;
      if (!pointer.held) {
        if (Math.hypot(GameViewport.point(host,event).x - pointer.x, dy) > 10) {
          pointer.moved = true;
          clearTimeout(timer);
        }
        return;
      }
      const bounds = GameViewport.rect(host);
      const armed = dy > 36 && (GameViewport.point(host,event).y - bounds.top > bounds.height * .68 || dy > 86);
      if (armed && !pointer.armed) vibrate(14);
      pointer.armed = armed;
      update();
    }

    function tap() {
      if (options.onClosePanel?.()) return;
      if (locked) {
        locked = false;
        setRate(1);
      } else {
        options.onTapPause();
        vibrate(8);
      }
      update();
    }

    function up(event) {
      if (pointer?.id !== event.pointerId) return;
      clearTimeout(timer);
      const gesture = pointer;
      pointer = null;
      if (!canControl()) return update();
      if (gesture.held) {
        locked = !!gesture.armed;
        if (locked) vibrate([10, 30, 10]);
        else setRate(1);
        update();
      } else if (!gesture.moved) tap();
      else if (GameViewport.point(host,event).y - gesture.y > 60 && Math.abs(GameViewport.point(host,event).x - gesture.x) < 60) options.onClosePanel?.();
    }

    function cancel(event) {
      if (pointer?.id !== event.pointerId) return;
      clearTimeout(timer);
      pointer = null;
      if (!locked) setRate(1);
      update();
    }

    function keydown(event) {
      if (!canControl() || event.repeat || isControl(event.target) || !['Space', 'MediaPlayPause'].includes(event.code)) return;
      event.preventDefault();
      tap();
    }

    const events = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: cancel, lostpointercapture: cancel, keydown };
    for (const [type, handle] of Object.entries(events)) host.addEventListener(type, handle, true);
    document.addEventListener('visibilitychange', update);
    update();
    return {
      update,
      destroy() {
        clearTimeout(timer);
        pointer = null;
        setRate(1);
        document.removeEventListener('visibilitychange', update);
        for (const [type, handle] of Object.entries(events)) host.removeEventListener(type, handle, true);
        layer.remove();
      }
    };
  }

  window.GameTransport = Object.freeze({ mount, mountSettings });
})();
