(() => {
  'use strict';

  const params = new URLSearchParams(location.search);
  const skipByParam = params.get('preload') === '0';

  const blobUrls = new Map();
  const rawBuffers = new Map();
  const base = new URL('.', document.baseURI);
  const mix = 'media/mask/case-mix.m4a';

  // Shipped bytes weight progress even when a host omits Content-Length.
  function videos(folder, clips) {
    return Object.entries(clips).map(([name, size]) => [folder + name + '.mp4', size]);
  }
  const MANIFEST = [
    ...videos('media/banners/', {'b-mask':1073318,'b-quarry':1023880,'b-detroit':1265302,'b-wolf':838239,'b-walking':658583,'b-untildawn':683937}),
    ...videos('media/lobby-trailers/', {deadcity:2564630,metro:2207518,woods:1096300,archive:2770973,island:1018216,dawn:1564809,quarry:2026701,detroit:3033030,untildawn:1420376,wolf:2146852,walking:2171262}),
    ...[579197,426172,305115,897057,330876,587865,560590,543087,1083540,794442,479466,1156286,1097798,495542,303628,719495,236642,273377,532424,600713]
      .map((size, i) => ['media/cg-drama/cg-' + (i + 1) + '.mp4', size]),
    ...videos('media/mask/', {act1:1739123,act2:6713573,ally:7444147,'title-standoff':877348,'source-credits':14807254,'case-film':90520050}),
    [mix, 4034985],
    ...videos('media/sintel/', {pv:2696846,intro:1727641,approach:1751925,rescue:1961611,retreat:2220101,tracks:1162528,shelter:1585894}),
    ...videos('media/relay/', {arrival:810335,roof:723060,vault:593767,beacon:1227184,archive:1192345,dark:1852075,dawn:624405,sync:2239764}),
    ...videos('media/anthology/', {
      'echo-pv':742512,'echo-intro':170233,'echo-mid':163773,'echo-good':166773,'echo-bad':168789,
      'orbit-pv':862943,'orbit-intro':209493,'orbit-mid':189493,'orbit-good':198864,'orbit-bad':161353,
      'tide-pv':1028592,'tide-intro':220639,'tide-mid':222754,'tide-good':221221,'tide-bad':221861
    }),
    ['media/game-harbor-pv.mp4', 445915],
    ...Object.entries({echo:255708,harbor:270733,mask:231792,orbit:221409,relay:231792,sintel:294691,tide:277863})
      .map(([name, size]) => ['media/title-music/' + name + '.m4a', size]),
    ['media/launch/room-portrait.webp', 44390], ['media/launch/room-landscape.webp', 70268]
  ];
  const totalBytes = MANIFEST.reduce((sum, [, size]) => sum + size, 0);
  const failures = new Set();
  const cacheRevision = 'media-20261207-a';
  let cacheHits = 0;
  let status = 'loading';
  let cachedBytes = 0;
  let resolveReady;
  const readyPromise = new Promise(resolve => { resolveReady = resolve; });

  function keyOf(src) {
    if (!src) return '';
    try {
      const parsed = new URL(src, base);
      if (parsed.origin === base.origin && parsed.pathname.startsWith(base.pathname))
        return parsed.pathname.slice(base.pathname.length);
    } catch {}
    return '';
  }
  function url(src) {
    return blobUrls.get(keyOf(src)) || src;
  }
  function arrayBuffer(src) {
    return rawBuffers.get(keyOf(src))?.slice(0) || null;
  }
  function stats() {
    return {status, count: blobUrls.size, total: MANIFEST.length, failed: failures.size,
      cacheHits, loadedMB: Number((cachedBytes / 1048576).toFixed(2)), totalBytes};
  }
  function openCache() {
    return new Promise(resolve => {
      let settled = false;
      function complete(db) {
        if (settled) { db?.close(); return; }
        settled = true;
        clearTimeout(timeout);
        resolve(db);
      }
      const timeout = setTimeout(() => complete(null), 1500);
      try {
        const open = indexedDB.open('tm-vault:' + base.pathname, 1);
        open.onupgradeneeded = () => open.result.createObjectStore('media');
        open.onsuccess = () => complete(open.result);
        open.onerror = open.onblocked = () => complete(null);
      } catch { complete(null); }
    });
  }
  function cachedMedia(db, src, blob) {
    if (!db) return Promise.resolve(null);
    return new Promise(resolve => {
      try {
        const tx = db.transaction('media', blob ? 'readwrite' : 'readonly');
        const store = tx.objectStore('media');
        const request = blob ? store.put({revision: cacheRevision, blob}, src) : store.get(src);
        tx.oncomplete = () => resolve(request.result?.revision === cacheRevision ? request.result.blob : null);
        tx.onerror = tx.onabort = () => resolve(null);
      } catch { resolve(null); }
    });
  }
  function finish(result) {
    if (status !== 'loading') return;
    status = result;
    resolveReady(result === 'complete');
    window.dispatchEvent(new CustomEvent('mediavaultready', { detail: stats() }));
  }

  const SKIP_SVG =
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="m6 5 5 5-5 5M11.5 5l5 5-5 5"/>' +
    '</svg>';

  function buildGate() {
    const style = document.createElement('style');
    style.textContent = `
#mediaVaultGate {
  position: fixed; inset: 0; z-index: 9999; overflow: hidden;
  background: #04070e; color: #f8f2e6; container-type: size;
  font-family: var(--ui-font, "OPPO Sans 4.0", "Noto Sans SC", system-ui, sans-serif);
  transition: opacity 0.44s cubic-bezier(0.22, 1, 0.36, 1), transform 0.44s cubic-bezier(0.22, 1, 0.36, 1);
}
#mediaVaultGate.gone { opacity: 0; transform: scale(1.03); pointer-events: none; }
#mediaVaultGate .mv-art {
  position: absolute; left: 50%; top: 44%; max-width: none; height: auto;
  mask-image: linear-gradient(#000 76%, transparent 100%);
  -webkit-mask-image: linear-gradient(#000 76%, transparent 100%);
}
#mediaVaultGate .mv-art-land { display: none; }
#mediaVaultGate .mv-art-port {
  width: max(100%, 63.637cqh); aspect-ratio: 448 / 704;
  transform: translate(-50%, -45.2%);
}
@container (min-aspect-ratio: 1/1) {
  #mediaVaultGate .mv-art-port { display: none; }
  #mediaVaultGate .mv-art-land {
    display: block; width: max(100%, 157.143cqh); aspect-ratio: 704 / 448;
    transform: translate(-50%, -44.4%);
  }
}
#mediaVaultGate .mv-vignette {
  position: absolute; inset: 0; pointer-events: none;
  background:
    linear-gradient(180deg, rgba(3, 6, 14, .22), transparent 22% 56%, rgba(3, 5, 11, .58) 88%, #03050a),
    radial-gradient(ellipse 88% 72% at 50% 44%, transparent 44%, rgba(2, 4, 10, .45));
}

/* Official NetEase Tianma logo projected cleanly inside the dark luxury cinema screen */
#mediaVaultGate .mv-screen-brand {
  position: absolute; left: 50%; top: 44%; transform: translate(-50%, -50%);
  z-index: 4; width: clamp(58px, min(20cqw, 10cqh), 100px);
  display: grid; place-items: center; pointer-events: none;
  animation: mv-brand-in 0.7s cubic-bezier(0.16, 1, 0.3, 1) both;
}
@container (min-aspect-ratio: 1/1) {
  #mediaVaultGate .mv-screen-brand { width: clamp(56px, min(12cqw, 15cqh), 122px); }
}
@keyframes mv-brand-in {
  from { opacity: 0; }
  to   { opacity: .96; }
}
#mediaVaultGate .mv-logo {
  position: relative; width: 100%; height: auto; display: block;
}
#mediaVaultGate .mv-test-mark {
  position: absolute; z-index: 5; pointer-events: none;
  top: calc(26px + env(safe-area-inset-top)); left: max(18px, env(safe-area-inset-left));
  color: #e5ded3; font-size: 11px; font-weight: 500; line-height: 16px; letter-spacing: .08em;
  text-shadow: 0 1px 4px #080a10;
}

/* Designer top-right frosted gold-rimmed Skip button */
#mediaVaultGate .mv-skip {
  position: absolute;
  top: calc(16px + env(safe-area-inset-top));
  right: max(16px, env(safe-area-inset-right));
  z-index: 7;
  display: inline-flex; align-items: center; gap: 4px;
  height: 36px; padding: 0 13px 0 15px; border-radius: 999px;
  background: rgba(12, 16, 28, 0.56);
  border: 1px solid rgba(245, 212, 152, 0.32);
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  backdrop-filter: blur(18px) saturate(160%);
  box-shadow: inset 0 1px 0 rgba(255, 240, 208, 0.24), 0 6px 20px rgba(0, 0, 0, 0.45);
  color: #f8e9cc; font: 500 13px/1 var(--ui-font); letter-spacing: 0.06em;
  cursor: pointer; transition: transform 0.16s ease, background 0.18s ease, border-color 0.18s ease;
}
#mediaVaultGate .mv-skip:active { transform: scale(0.94); background: rgba(245, 212, 152, 0.18); }
#mediaVaultGate .mv-skip svg { width: 14px; height: 14px; color: #f6cf8a; }

/* Art-Deco Sapphire & Champagne-Gold Cinema Progress Console */
#mediaVaultGate .mv-hud {
  position: absolute; left: 50%; bottom: calc(30px + env(safe-area-inset-bottom));
  transform: translateX(-50%); z-index: 6;
  width: min(86%, 360px); display: grid; gap: 9px;
}
@container (min-aspect-ratio: 1/1) {
  #mediaVaultGate .mv-hud { width: min(72%, 620px); bottom: calc(22px + env(safe-area-inset-bottom)); gap: 7px; }
}
#mediaVaultGate .mv-row {
  display: flex; align-items: baseline; justify-content: space-between; gap: 12px;
}
#mediaVaultGate .mv-label {
  font: 400 13.5px/1.3 var(--ui-font); letter-spacing: 0.04em;
  color: rgba(244, 236, 224, 0.88); text-shadow: 0 1px 8px rgba(0, 0, 0, 0.9);
}
#mediaVaultGate .mv-pct {
  font: 600 16px/1 ui-monospace, "SF Mono", "DIN Alternate", var(--ui-font);
  font-variant-numeric: tabular-nums; letter-spacing: 0.04em;
  color: #fce7bc; text-shadow: 0 0 12px rgba(245, 203, 134, 0.65), 0 1px 6px rgba(0, 0, 0, 0.9);
}
#mediaVaultGate .mv-track-shell {
  position: relative; padding: 2.5px; border-radius: 999px;
  background: linear-gradient(180deg, rgba(245, 212, 152, 0.22), rgba(96, 165, 250, 0.08));
  border: 1px solid rgba(245, 212, 152, 0.20);
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.82), 0 6px 22px rgba(0, 0, 0, 0.6);
}
#mediaVaultGate .mv-track {
  position: relative; height: 7px; border-radius: 999px;
  background: rgba(8, 12, 22, 0.92); overflow: visible;
}
#mediaVaultGate .mv-track::before {
  content: ''; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: 2;
  background: repeating-linear-gradient(90deg, transparent 0, transparent calc(10% - 1px), rgba(255, 240, 210, 0.09) calc(10% - 1px), rgba(255, 240, 210, 0.09) 10%);
}
#mediaVaultGate .mv-fill {
  position: relative; height: 100%; width: var(--mv-pct, 0%); border-radius: 999px;
  background: linear-gradient(90deg, #1d4ed8 0%, #60a5fa 34%, #f5cb86 78%, #fff6d8 100%);
  box-shadow: 0 0 14px rgba(120, 186, 255, 0.68), 0 0 24px rgba(245, 203, 134, 0.45);
  overflow: hidden; transition: width 0.08s linear;
}
#mediaVaultGate .mv-fill::after {
  content: ''; position: absolute; inset: 0;
  background: linear-gradient(110deg, transparent 22%, rgba(255, 255, 255, 0.56) 50%, transparent 78%);
  background-size: 200% 100%; animation: mv-sweep 1.2s linear infinite;
}
@keyframes mv-sweep { from { background-position: 150% 0; } to { background-position: -150% 0; } }
#mediaVaultGate .mv-head {
  position: absolute; top: 50%; left: var(--mv-pct, 0%);
  width: 11px; height: 11px; transform: translate(-50%, -50%) rotate(45deg);
  border-radius: 2.5px; background: #fffdf5; border: 1.5px solid #f5cb86;
  box-shadow: 0 0 12px #fff6d8, 0 0 20px rgba(96, 165, 250, 0.9);
  pointer-events: none; z-index: 4; transition: left 0.08s linear;
}
#mediaVaultGate .mv-meta {
  text-align: right; font: 400 11.5px/1.2 var(--ui-font);
  color: rgba(214, 224, 240, 0.46); font-variant-numeric: tabular-nums;
}
#mediaVaultGate .mv-track.is-complete :is(.mv-fill, .mv-head) { transition: none; }
@media (prefers-reduced-motion: reduce) {
  #mediaVaultGate { transition: opacity .12s; }
  #mediaVaultGate.gone { transform: none; }
  #mediaVaultGate .mv-screen-brand, #mediaVaultGate .mv-fill::after { animation: none; }
}
`;
    document.head.append(style);

    const gate = document.createElement('section');
    gate.id = 'mediaVaultGate';
    gate.setAttribute('aria-label', '正在预加载本地视频资源');
    gate.innerHTML =
      '<img class="mv-art mv-art-port" src="media/launch/vault-opening.webp" alt="">' +
      '<img class="mv-art mv-art-land" src="media/launch/vault-landscape.webp" alt="">' +
      '<div class="mv-vignette" aria-hidden="true"></div>' +
      '<span class="mv-test-mark">测试版专用</span>' +
      '<div class="mv-screen-brand">' +
        '<img class="mv-logo" src="media/launch/tianma-projection.svg" alt="网易天马">' +
      '</div>' +
      '<button type="button" class="mv-skip"><span>跳过</span>' + SKIP_SVG + '</button>' +
      '<div class="mv-hud">' +
        '<div class="mv-row"><span class="mv-label">正在载入影院高清素材…</span><span class="mv-pct">0%</span></div>' +
        '<div class="mv-track-shell"><div class="mv-track"><div class="mv-fill"></div><i class="mv-head" aria-hidden="true"></i></div></div>' +
        '<div class="mv-meta">0 / ' + MANIFEST.length + ' · 0.0 MB</div>' +
      '</div>';
    document.body.append(gate);
    return gate;
  }

  async function startPreload() {
    if (skipByParam) { finish('skipped'); return; }

    const gate = buildGate();
    const track = gate.querySelector('.mv-track');
    const percentage = gate.querySelector('.mv-pct');
    const meta = gate.querySelector('.mv-meta');
    const label = gate.querySelector('.mv-label');
    const requests = new Map();
    let next = 0, paintTimer = 0, dismissTimer = 0;

    function dismiss(result) {
      if (status !== 'loading') return;
      clearTimeout(paintTimer);
      clearTimeout(dismissTimer);
      for (const request of requests.values()) request.controller.abort();
      gate.classList.add('gone');
      setTimeout(() => gate.remove(), 460);
      finish(result);
    }
    gate.querySelector('.mv-skip').onclick = () => dismiss('skipped');
    const db = await openCache();

    function paint() {
      paintTimer = 0;
      let loaded = cachedBytes;
      for (const r of requests.values()) loaded += r.bytes;
      const complete = blobUrls.size === MANIFEST.length;
      const pct = complete ? 100 : Math.min(99, Math.floor(100 * loaded / totalBytes));
      track.style.setProperty('--mv-pct', pct + '%');
      percentage.textContent = pct + '%';
      meta.textContent = blobUrls.size + ' / ' + MANIFEST.length + ' · ' + (loaded / 1048576).toFixed(1) + ' MiB';
      if (complete) {
        track.classList.add('is-complete');
        label.textContent = '高清素材就绪，进入剧场';
      }
    }
    function schedulePaint() {
      if (!paintTimer && status === 'loading') paintTimer = setTimeout(paint, 100);
    }
    async function fetchOne(src, size) {
      const controller = new AbortController();
      const request = {controller, bytes: 0, lastReceived: performance.now()};
      requests.set(src, request);
      const idle = setInterval(() => {
        if (performance.now() - request.lastReceived > 20000) controller.abort();
      }, 5000);
      try {
        let blob = await cachedMedia(db, src);
        if (status !== 'loading') return;
        if (blob?.size === size) {
          if (src === mix) {
            const buffer = await blob.arrayBuffer();
            if (status !== 'loading') return;
            rawBuffers.set(src, buffer);
          }
          blobUrls.set(src, URL.createObjectURL(blob));
          cachedBytes += size;
          cacheHits++;
          return;
        }
        const response = await fetch(src + '?mv=' + cacheRevision + '-' + size, {signal: controller.signal});
        if (response.status !== 200 || /text\/html/i.test(response.headers.get('content-type') || ''))
          throw new Error('Incomplete media response');
        const mime = src.endsWith('.m4a') ? 'audio/mp4' : src.endsWith('.mp4') ? 'video/mp4' : 'image/webp';
        let body = response;
        if (response.body?.getReader && typeof ReadableStream === 'function') {
          const reader = response.body.getReader();
          const stream = new ReadableStream({
            async pull(output) {
              const {done, value} = await reader.read();
              if (done) { output.close(); return; }
              request.lastReceived = performance.now();
              request.bytes += value.byteLength;
              schedulePaint();
              output.enqueue(value);
            },
            cancel(reason) { return reader.cancel(reason); }
          });
          body = new Response(stream, {headers: {'Content-Type': mime}});
        }
        const data = await body.blob();
        if (data.size !== size) throw new Error('Unexpected media size');
        blob = data.type === mime ? data : data.slice(0, data.size, mime);
        const buffer = src === mix ? await blob.arrayBuffer() : null;
        if (status !== 'loading') return;
        blobUrls.set(src, URL.createObjectURL(blob));
        if (buffer) rawBuffers.set(src, buffer);
        cachedBytes += blob.size;
        request.bytes = 0;
        await cachedMedia(db, src, blob);
      } catch {
        controller.abort();
        if (status === 'loading') failures.add(src);
      } finally {
        clearInterval(idle);
        requests.delete(src);
        schedulePaint();
      }
    }
    async function worker() {
      while (status === 'loading' && next < MANIFEST.length) {
        const [src, size] = MANIFEST[next++];
        await fetchOne(src, size);
        if (!blobUrls.has(src) && status === 'loading') {
          failures.delete(src);
          await fetchOne(src, size);
        }
      }
    }
    await Promise.all(Array.from({length: 3}, worker));
    db?.close();
    if (status !== 'loading') return;
    clearTimeout(paintTimer);
    paint();
    if (failures.size) label.textContent = '部分素材将在播放时加载';
    dismissTimer = setTimeout(() => dismiss(failures.size ? 'partial' : 'complete'), failures.size ? 850 : 300);
  }

  window.MediaVault = {url, arrayBuffer, ready: readyPromise, stats};

  if (document.body) startPreload();
  else document.addEventListener('DOMContentLoaded', startPreload, { once: true });
})();
