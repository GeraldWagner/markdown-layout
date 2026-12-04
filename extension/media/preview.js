(function () {
  'use strict';

  const DARK_CLASS = 'vscode-dark';
  const SOURCE_SUFFIX = '.drawio.svg';
  const DARK_SUFFIX = '-dark.drawio.svg';

  function isDark() {
    return document.body.classList.contains(DARK_CLASS);
  }

  function update() {
    const dark = isDark();
    const images = document.querySelectorAll(`img[src$="${SOURCE_SUFFIX}"]`);

    for (const image of images) {
      const light = image.dataset.mdLight || image.getAttribute('src');
      if (!light || image.dataset.mdDarkMissing === '1') {
        continue;
      }

      const darkSource = light.replace(/\.drawio\.svg$/, DARK_SUFFIX);
      image.dataset.mdLight = light;
      image.dataset.mdDark = darkSource;

      const target = dark ? darkSource : light;
      if (image.getAttribute('src') === target) {
        continue;
      }

      image.addEventListener(
        'error',
        () => {
          image.dataset.mdDarkMissing = '1';
          image.src = light;
        },
        { once: true },
      );
      image.src = target;
    }
  }

  function boot() {
    update();
    window.addEventListener('vscode.markdown.updateContent', update);

    if (document.body) {
      new MutationObserver(update).observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['class'],
      });
    }

    setTimeout(update, 100);
    setTimeout(update, 500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
