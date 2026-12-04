(function () {
  'use strict';

  const DARK_CLASS = 'vscode-dark';
  const SOURCE_SUFFIX = '.drawio.svg';
  const DARK_SUFFIX = '-dark.drawio.svg';

  function isDark() {
    return document.body.classList.contains(DARK_CLASS);
  }

  function wrapTables() {
    for (const table of document.querySelectorAll('.markdown-body table:not(.frontmatter)')) {
      if (table.parentElement?.classList.contains('md-table-wrap')) {
        continue;
      }

      const headers = [...table.querySelectorAll('thead th')].map((th) => th.textContent.trim());
      for (const row of table.querySelectorAll('tbody tr')) {
        [...row.children].forEach((cell, index) => {
          if (cell.tagName === 'TD') {
            cell.dataset.label = headers[index] || '';
          }
        });
      }

      const wrapper = document.createElement('div');
      wrapper.className = 'md-table-wrap';
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    }
  }

  function wrapFigures() {
    for (const image of document.querySelectorAll(`img[src$="${SOURCE_SUFFIX}"]`)) {
      const paragraph = image.closest('p');
      // Never write the class when it is already there. A classList.add() on
      // an unchanged class still produced a mutation in the VS Code webview
      // and could keep the observer's update loop alive forever.
      if (paragraph && !paragraph.classList.contains('md-figure')) {
        paragraph.classList.add('md-figure');
      }
    }
  }

  function swapImages() {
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

  function update() {
    wrapTables();
    wrapFigures();
    swapImages();
  }

  let scheduled = false;

  function schedule() {
    if (scheduled) {
      return;
    }
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      update();
    });
  }

  function boot() {
    update();
    window.addEventListener('vscode.markdown.updateContent', schedule);

    if (document.body) {
      // Content changes (new headings, tables, images) only need childList.
      // Theme changes are a class change on <body>. Keeping them in separate
      // observers stops update()'s own class writes from re-triggering it.
      new MutationObserver(schedule).observe(document.body, {
        childList: true,
        subtree: true,
      });
      new MutationObserver(schedule).observe(document.body, {
        attributes: true,
        attributeFilter: ['class'],
      });
    }

    setTimeout(schedule, 100);
    setTimeout(schedule, 500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
