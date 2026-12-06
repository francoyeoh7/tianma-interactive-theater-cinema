(() => {
  'use strict';

  const params = new URLSearchParams(location.search);
  const skipByParam = params.get('preload') === '0';

  const norm = src => String(src || '').split('?')[0].replace(/^\.\//, '');
  const blobUrls = new Map();
  const rawBuffers = new Map();

  const MANIFEST = [
    ['media/mask/case-film.mp4', 'video/mp4', 86.33],
    ['media/mask/case-mix.m4a', 'audio/mp4', 3.85, true],
    ['media/mask/act1.mp4', 'video/mp4', 1.74],
    ['media/mask/act2.mp4', 'video/mp4', 6.71],
    ['media/mask/ally.mp4', 'video/mp4', 7.44],
    ['media/launch/room-portrait.webp', 'image/webp', 0.05],
    ['media/launch/room-landscape.webp', 'image/webp', 0.07],
    ['media/banners/b-mask.mp4', 'video/mp4', 1.02],
    ['media/banners/b-quarry.mp4', 'video/mp4', 0.98],
    ['media/banners/b-detroit.mp4', 'video/mp4', 1.21],
    ['media/banners/b-wolf.mp4', 'video/mp4', 0.80],
    ['media/banners/b-walking.mp4', 'video/mp4', 0.63],
    ['media/banners/b-untildawn.mp4', 'video/mp4', 0.65],
    ['media/lobby-trailers/deadcity.mp4', 'video/mp4', 2.45],
    ['media/lobby-trailers/metro.mp4', 'video/mp4', 2.11],
    ['media/lobby-trailers/woods.mp4', 'video/mp4', 1.05],
    ...Array.from({ length: 20 }, (_, i) => [`media/cg-drama/cg-${i + 1}.mp4`, 'video/mp4', 0.56])
  ];

  let doneCount = 0;
  let loadedBytes = 0;
  let totalBytes = MANIFEST.reduce((sum, item) => sum + item[2] * 1024 * 1024, 0);
  let resolveReady;
  const readyPromise = new Promise(res => { resolveReady = res; });

  function url(src) {
    if (!src) return src;
    return blobUrls.get(norm(src)) || src;
  }

  function arrayBuffer(src) {
    const hit = rawBuffers.get(norm(src));
    return hit ? hit.slice(0) : null;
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
    if (skipByParam) {
      resolveReady(true);
      return;
    }

    const gate = buildGate();
    const trackEl = gate.querySelector('.mv-track');
    const pctEl = gate.querySelector('.mv-pct');
    const metaEl = gate.querySelector('.mv-meta');
    const labelEl = gate.querySelector('.mv-label');
    let dismissed = false;

    function dismiss() {
      if (dismissed) return;
      dismissed = true;
      resolveReady(true);
      gate.classList.add('gone');
      setTimeout(() => gate.remove(), 460);
      window.dispatchEvent(new CustomEvent('mediavaultready'));
    }

    gate.querySelector('.mv-skip').onclick = dismiss;

    function updateUI() {
      const pct = Math.min(100, Math.round((loadedBytes / Math.max(1, totalBytes)) * 100));
      const mb = (loadedBytes / 1024 / 1024).toFixed(1);
      trackEl.style.setProperty('--mv-pct', pct + '%');
      pctEl.textContent = pct + '%';
      metaEl.textContent = doneCount + ' / ' + MANIFEST.length + ' · ' + mb + ' MB';
      if (doneCount >= MANIFEST.length) {
        trackEl.classList.add('is-complete');
        trackEl.style.setProperty('--mv-pct', '100%');
        pctEl.textContent = '100%';
        labelEl.textContent = '高清素材就绪，进入剧场';
      }
    }

    const queue = [...MANIFEST];
    const CONCURRENCY = 4;

    async function fetchOne([src, mime, estMb, keepBuffer]) {
      const key = norm(src);
      const estBytes = estMb * 1024 * 1024;
      let itemLoaded = 0;
      try {
        const res = await fetch(src);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const realLen = Number(res.headers.get('content-length')) || 0;
        if (realLen > 0) totalBytes += (realLen - estBytes);

        if (res.body && res.body.getReader) {
          const reader = res.body.getReader();
          const chunks = [];
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            chunks.push(value);
            itemLoaded += value.byteLength;
            loadedBytes += value.byteLength;
            updateUI();
          }
          const blob = new Blob(chunks, { type: mime });
          blobUrls.set(key, URL.createObjectURL(blob));
          if (keepBuffer) rawBuffers.set(key, await blob.arrayBuffer());
        } else {
          const ab = await res.arrayBuffer();
          itemLoaded = ab.byteLength;
          loadedBytes += itemLoaded;
          const blob = new Blob([ab], { type: mime });
          blobUrls.set(key, URL.createObjectURL(blob));
          if (keepBuffer) rawBuffers.set(key, ab);
        }
      } catch {
        loadedBytes += Math.max(0, estBytes - itemLoaded);
      } finally {
        doneCount++;
        updateUI();
      }
    }

    async function worker() {
      while (queue.length) {
        const item = queue.shift();
        if (item) await fetchOne(item);
      }
    }

    await Promise.all(Array.from({ length: CONCURRENCY }, worker));
    setTimeout(dismiss, 380);
  }

  window.MediaVault = {
    url,
    arrayBuffer,
    ready: readyPromise,
    stats: () => ({ count: blobUrls.size, total: MANIFEST.length, loadedMB: Number((loadedBytes / 1024 / 1024).toFixed(2)) })
  };

  if (document.body) startPreload();
  else document.addEventListener('DOMContentLoaded', startPreload, { once: true });
})();
