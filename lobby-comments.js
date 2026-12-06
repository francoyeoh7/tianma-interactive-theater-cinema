(() => {
  'use strict';

  window.createLobbyComments = function (app, trailer) {
    const layer = document.createElement('div');
    layer.className = 'lc-layer';
    layer.hidden = true;
    layer.innerHTML =
      '<div class="lc-curtain" aria-hidden="true"></div>' +
      '<section class="lc-sheet" role="dialog" aria-modal="true" aria-labelledby="lobbyCommentCount">' +
        '<header class="lc-header"><button type="button" aria-label="收起评论"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg></button><h2 id="lobbyCommentCount"></h2></header>' +
        '<div class="lc-scroll"></div><div class="lc-input-area"></div>' +
      '</section>';
    app.append(layer);
    const sheet = layer.querySelector('.lc-sheet'), header = sheet.querySelector('header');
    const closeButton = header.querySelector('button'), title = header.querySelector('h2');
    const list = sheet.querySelector('.lc-scroll'), composer = sheet.querySelector('.lc-input-area');
    const viewport = window.visualViewport;
    const reduced = matchMedia('(prefers-reduced-motion:reduce)');
    let work = '', anchor, dispose, timer, closing = false, dragging = null, siblings = [];

    function fitViewport() {
      if (!work) return;
      const box = app.getBoundingClientRect();
      const top = viewport?.offsetTop || 0;
      const bottom = viewport ? viewport.height + top : innerHeight;
      const inset = Math.max(0, box.bottom - bottom);
      const available = Math.max(100, box.height - inset);
      const keyboardOpen = inset > 90;
      const sheetHeight = Math.round(available * (keyboardOpen ? .79 : .60));
      layer.style.bottom = inset + 'px';
      sheet.style.height = sheetHeight + 'px';
      app.style.setProperty('--lc-scale', String((available - sheetHeight) / box.height));
      app.style.setProperty('--lc-video-width', (box.height * 9 / 16) + 'px');
    }

    function finish(restoreFocus) {
      clearTimeout(timer);
      viewport?.removeEventListener('resize', fitViewport);
      viewport?.removeEventListener('scroll', fitViewport);
      window.removeEventListener('resize', fitViewport);
      dispose?.();
      dispose = null;
      work = '';
      closing = false;
      dragging = null;
      layer.hidden = true;
      app.classList.remove('lc-mounted','lc-open','lc-dragging');
      app.style.removeProperty('--lc-scale');
      app.style.removeProperty('--lc-video-width');
      app.style.removeProperty('--lc-drag-y');
      app.style.removeProperty('--lc-drag-scale');
      siblings.forEach(node => { node.inert = false; });
      siblings = [];
      list.replaceChildren();
      composer.replaceChildren();
      trailer.setCommentsOpen(false);
      if (restoreFocus && anchor?.isConnected) anchor.focus({preventScroll:true});
      anchor = null;
    }

    function close(immediate = false) {
      if (!work) return;
      if (immediate) { finish(false); return; }
      if (closing) return;
      closing = true;
      if (composer.contains(document.activeElement)) document.activeElement.blur();
      app.classList.remove('lc-dragging','lc-open');
      app.style.removeProperty('--lc-drag-y');
      app.style.removeProperty('--lc-drag-scale');
      timer = setTimeout(() => finish(true), reduced.matches ? 0 : 300);
    }

    function open(id, trigger, refresh) {
      if (work) return;
      work = id;
      anchor = trigger;
      trailer.setCommentsOpen(true);
      layer.hidden = false;
      app.classList.add('lc-mounted');
      siblings = [...app.children].filter(node => node !== layer && !node.inert);
      siblings.forEach(node => { node.inert = true; });
      dispose = Community.mountLobbyComments(id, {
        list, composer, onCount(count) { title.textContent = count + '条评论'; refresh(); }
      });
      list.scrollTop = 0;
      fitViewport();
      viewport?.addEventListener('resize', fitViewport);
      viewport?.addEventListener('scroll', fitViewport);
      window.addEventListener('resize', fitViewport);
      sheet.getBoundingClientRect();
      app.classList.add('lc-open');
      closeButton.focus({preventScroll:true});
    }

    function releaseDrag(cancel) {
      if (!dragging) return;
      const delta = dragging.delta;
      const elapsed = performance.now() - dragging.start;
      dragging = null;
      const dismiss = !cancel && (delta > Math.min(110, sheet.offsetHeight * .24) ||
        (delta > 22 && delta / Math.max(1, elapsed) > .48));
      if (dismiss) close();
      else {
        app.classList.remove('lc-dragging');
        app.style.removeProperty('--lc-drag-y');
        app.style.removeProperty('--lc-drag-scale');
      }
    }
    function followDrag(y) {
      const delta = Math.max(0, y - dragging.y);
      dragging.delta = delta;
      app.classList.add('lc-dragging');
      app.style.setProperty('--lc-drag-y', delta + 'px');
      app.style.setProperty('--lc-drag-scale', String(Math.min(1, delta / app.clientHeight)));
    }
    header.addEventListener('pointerdown', event => {
      if (closing || event.button !== 0 || !event.isPrimary || event.target.closest('button')) return;
      header.setPointerCapture(event.pointerId);
      dragging = {id:event.pointerId, y:event.clientY, delta:0, start:performance.now()};
    });
    header.addEventListener('pointermove', event => {
      if (!dragging || event.pointerId !== dragging.id) return;
      followDrag(event.clientY);
    });
    header.addEventListener('pointerup', () => releaseDrag(false));
    header.addEventListener('lostpointercapture', () => releaseDrag(true));
    // The list scrolls natively. A downward pull starting at its top dismisses the sheet.
    let pull = null;
    list.addEventListener('touchstart', event => {
      if (closing || list.scrollTop > 1 || event.touches.length !== 1) { pull = null; return; }
      const point = event.touches[0];
      pull = {x:point.clientX,y:point.clientY,start:performance.now()};
    }, {passive:true});
    list.addEventListener('touchmove', event => {
      if (!pull || event.touches.length !== 1 || !event.cancelable) return;
      const point = event.touches[0];
      if (!dragging) {
        const dy = point.clientY - pull.y;
        if (dy < -3 || Math.abs(point.clientX - pull.x) > Math.max(8,dy)) {pull=null;return;}
        if (dy < 5) return;
        dragging = {y:pull.y,start:pull.start,delta:0};
      }
      event.preventDefault();
      followDrag(point.clientY);
    }, {passive:false});
    for (const eventName of ['touchend','touchcancel']) {
      list.addEventListener(eventName, () => {
        if (pull && dragging) releaseDrag(eventName === 'touchcancel');
        pull = null;
      });
    }
    closeButton.onclick = () => close();
    layer.firstElementChild.onclick = () => close();
    layer.addEventListener('keydown', event => {
      if (event.key === 'Escape') { event.preventDefault(); close(); }
      if (event.key !== 'Tab') return;
      const stops = [...sheet.querySelectorAll('button,input,textarea,[tabindex="0"]')].filter(node => !node.disabled && node.getClientRects().length);
      if (!stops.length) return;
      if (event.shiftKey && document.activeElement === stops[0]) { event.preventDefault(); stops.at(-1).focus(); }
      else if (!event.shiftKey && document.activeElement === stops.at(-1)) { event.preventDefault(); stops[0].focus(); }
    });
    return {open,close,get work() { return work; }};
  };
})();
