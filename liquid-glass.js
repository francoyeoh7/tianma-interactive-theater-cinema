(() => {
  'use strict';
  const images = [...document.querySelectorAll('.liquid-glass-map')];
  if (!images.length) return;
  const isChromium = Boolean(
    window.chrome ||
    (navigator.userAgentData?.brands || []).some(b => /Chrom|Edge|Opera/i.test(b.brand)) ||
    /Chrome\/|Edg\/|CriOS\/|OPR\//i.test(navigator.userAgent)
  );
  const supportsSvgBackdrop = isChromium &&
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('backdrop-filter', 'url(#glass)');

  fetch('media/liquid-glass-map.png')
    .then(res => (res.ok ? res.blob() : Promise.reject(new Error('map load failed'))))
    .then(blob => {
      const objUrl = URL.createObjectURL(blob);
      for (const el of images) {
        el.setAttribute('href', objUrl);
        el.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', objUrl);
      }
      if (supportsSvgBackdrop) {
        document.documentElement.classList.add('liquid-glass-ready');
      }
    })
    .catch(() => {});
})();
