(function () {
  'use strict';

  const DARK_CLASS = 'vscode-dark';
  const SOURCE_SUFFIX = '.drawio.svg';
  const DARK_SUFFIX = '-dark.drawio.svg';
  const FORCE_LIGHT_CLASS = 'md-force-light';
  const FORCE_DARK_CLASS = 'md-force-dark';
  const CONTENT_IMAGE_SELECTOR = `.markdown-body img[src$="${SOURCE_SUFFIX}"]`;
  const ZOOM_LABEL = 'Diagramm im Vollbild öffnen';
  const EDIT_TITLE = 'In draw.io bearbeiten';
  const EDIT_LABEL = '✎ Bearbeiten';

  // Bound once per element. The observer re-runs update() on every DOM change,
  // so listeners must never be stacked.
  const boundFigures = new WeakSet();
  const boundSwaps = new WeakSet();

  let lightbox = null;
  let lastTrigger = null;
  let lastImage = null;
  let inertTarget = null;
  let priorAriaHidden = null;

  function isDark() {
    const classes = document.body.classList;
    // Check the light high-contrast class first: it must never count as dark.
    if (classes.contains('vscode-high-contrast-light')) {
      return false;
    }
    return classes.contains(DARK_CLASS) || classes.contains('vscode-high-contrast');
  }

  /**
   * The extension host writes markdownLayout.previewTheme into a runtime CSS
   * custom property. auto follows the workbench; light/dark force only the
   * Markdown preview, never the VS Code UI or chat.
   */
  function forcedTheme() {
    const value = window.getComputedStyle(document.documentElement)
      .getPropertyValue('--md-preview-theme')
      .trim()
      .toLowerCase();
    return value === 'light' || value === 'dark' ? value : 'auto';
  }

  function applyForcedTheme() {
    const mode = forcedTheme();
    const wantLight = mode === 'light';
    const wantDark = mode === 'dark';

    if (document.body.dataset.mdPreviewTheme !== mode) {
      document.body.dataset.mdPreviewTheme = mode;
    }
    if (document.body.classList.contains(FORCE_LIGHT_CLASS) !== wantLight) {
      document.body.classList.toggle(FORCE_LIGHT_CLASS, wantLight);
    }
    if (document.body.classList.contains(FORCE_DARK_CLASS) !== wantDark) {
      document.body.classList.toggle(FORCE_DARK_CLASS, wantDark);
    }
  }

  function effectiveDark() {
    const mode = forcedTheme();
    if (mode === 'light') {
      return false;
    }
    if (mode === 'dark') {
      return true;
    }
    return isDark();
  }

  /**
   * The original relative Markdown path of a diagram. VS Code keeps it in
   * data-src while src points at the webview resource URL. Only relative
   * .drawio.svg paths may become edit links; remote and absolute paths stay
   * untouched so the preview never turns them into editor links by accident.
   */
  function relativeDiagramHref(value) {
    const source = String(value || '').trim();
    if (!source || source.startsWith('/') || source.startsWith('\\') || source.startsWith('//')) {
      return null;
    }
    if (/^[a-z][a-z0-9+.-]*:/i.test(source)) {
      return null;
    }
    if (!/\.drawio\.svg$/i.test(source)) {
      return null;
    }
    return source;
  }

  function diagramHref(image) {
    const current = relativeDiagramHref(image && image.dataset ? image.dataset.mdCurrent : '');
    if (current) {
      return current;
    }
    const direct = relativeDiagramHref(image && image.dataset ? image.dataset.src : '');
    if (direct) {
      return direct;
    }
    const link = image ? image.closest('a') : null;
    return link
      ? relativeDiagramHref(link.getAttribute('href') || link.dataset.href || '')
      : null;
  }

  /** The edit link is focusable; the image itself must not be a second button. */
  function clearImageActivation(image) {
    for (const attribute of ['role', 'tabindex', 'aria-label']) {
      if (image.hasAttribute(attribute)) {
        image.removeAttribute(attribute);
      }
    }
    if (!image.classList.contains('md-zoomable')) {
      image.classList.add('md-zoomable');
    }
  }

  function wrapTables() {
    for (const table of document.querySelectorAll('.markdown-body table:not(.frontmatter)')) {
      // A table already inside the two-layer card must not be wrapped again.
      if (table.closest('.md-table-wrap')) {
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

      const scroll = document.createElement('div');
      scroll.className = 'md-table-scroll';

      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(scroll);
      scroll.appendChild(table);
    }
  }

  function createLightbox() {
    if (lightbox && lightbox.isConnected) {
      return lightbox;
    }

    // A full preview content replacement can detach the node while the
    // variable still points at it. Rebuild once instead of leaving a dead
    // lightbox behind.
    if (lightbox && document.body) {
      document.body.classList.remove('md-lightbox-open');
      lastTrigger = null;
      lastImage = null;
      setBodyInert(false);
    }

    lightbox = document.createElement('div');
    lightbox.className = 'md-lightbox';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', 'Diagramm-Vollbild');

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.className = 'md-lightbox-close';
    closeButton.setAttribute('aria-label', 'Schließen');
    closeButton.textContent = '×';

    const editLink = document.createElement('a');
    editLink.className = 'md-lightbox-edit';
    editLink.title = EDIT_TITLE;
    editLink.textContent = EDIT_LABEL;
    editLink.hidden = true;

    const enlarged = document.createElement('img');
    enlarged.alt = '';

    lightbox.appendChild(closeButton);
    lightbox.appendChild(editLink);
    lightbox.appendChild(enlarged);
    document.body.appendChild(lightbox);

    closeButton.addEventListener('click', closeLightbox);
    // The built-in preview link handler must see the click. Let it bubble; the
    // short delay only closes the overlay once the editor has taken over.
    editLink.addEventListener('pointerdown', () => {
      window.setTimeout(closeLightbox, 120);
    });
    lightbox.addEventListener('click', (event) => {
      // Only the backdrop itself closes; clicks on the enlarged image do not.
      if (event.target === lightbox) {
        closeLightbox();
      }
    });

    // While the dialog is open, Tab must cycle inside it. Only the close
    // button and the edit link are tabbable today, but the query keeps the
    // trap correct if the lightbox grows more controls later.
    lightbox.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeLightbox();
        return;
      }
      if (event.key !== 'Tab') {
        return;
      }

      const focusable = [...lightbox.querySelectorAll(
        'button:not([disabled]):not([hidden]), [href]:not([hidden]), '
        + 'input:not([disabled]):not([hidden]), select:not([disabled]):not([hidden]), '
        + 'textarea:not([disabled]):not([hidden]), [tabindex]:not([tabindex="-1"]):not([hidden])',
      )];
      if (!focusable.length) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      const inside = lightbox.contains(active);

      if (event.shiftKey) {
        if (!inside || active === first) {
          event.preventDefault();
          last.focus();
        }
      } else if (!inside || active === last) {
        event.preventDefault();
        first.focus();
      }
    });

    return lightbox;
  }

  function setBodyInert(on) {
    const body = document.querySelector('.markdown-body');
    if (!body) {
      return;
    }

    if (on) {
      inertTarget = body;
      priorAriaHidden = body.getAttribute('aria-hidden');
      body.inert = true;
      body.setAttribute('aria-hidden', 'true');
      return;
    }

    if (inertTarget && inertTarget.isConnected) {
      inertTarget.inert = false;
      if (priorAriaHidden === null) {
        inertTarget.removeAttribute('aria-hidden');
      } else {
        inertTarget.setAttribute('aria-hidden', priorAriaHidden);
      }
    }
    inertTarget = null;
    priorAriaHidden = null;
  }

  function updateLightboxEdit(image) {
    if (!lightbox) {
      return;
    }
    const editLink = lightbox.querySelector('.md-lightbox-edit');
    if (!editLink) {
      return;
    }

    const href = diagramHref(image);
    if (!href) {
      editLink.removeAttribute('href');
      editLink.removeAttribute('data-href');
      editLink.hidden = true;
      return;
    }

    editLink.href = href;
    editLink.dataset.href = href;
    editLink.hidden = false;
  }

  function refreshLightboxImage() {
    if (!lightbox || !lastImage) {
      return;
    }
    const enlarged = lightbox.querySelector('img');
    if (!enlarged) {
      return;
    }

    const src = lastImage.currentSrc || lastImage.src;
    if (src && enlarged.getAttribute('src') !== src) {
      enlarged.src = src;
    }
    if (enlarged.alt !== lastImage.alt) {
      enlarged.alt = lastImage.alt || '';
    }
    updateLightboxEdit(lastImage);
  }

  function openLightbox(image, trigger) {
    const box = createLightbox();
    const enlarged = box.querySelector('img');
    const closeButton = box.querySelector('.md-lightbox-close');

    enlarged.src = image.currentSrc || image.src;
    enlarged.alt = image.alt || '';
    lastTrigger = trigger || image;
    lastImage = image;
    updateLightboxEdit(image);

    box.classList.add('is-open');
    document.body.classList.add('md-lightbox-open');
    setBodyInert(true);
    closeButton.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('is-open')) {
      return;
    }

    lightbox.classList.remove('is-open');
    document.body.classList.remove('md-lightbox-open');

    // Drop inert before focusing the trigger; a trigger inside an inert
    // subtree cannot receive focus.
    setBodyInert(false);
    lastImage = null;

    const trigger = lastTrigger;
    lastTrigger = null;
    if (trigger && typeof trigger.focus === 'function') {
      trigger.focus();
    }
  }

  function onKeydown(event) {
    if (event.key === 'Escape') {
      closeLightbox();
    }
  }

  function addZoomButton(figure, image) {
    let button = figure.querySelector('.md-zoom-button');
    if (!button) {
      button = document.createElement('button');
      button.type = 'button';
      button.className = 'md-zoom-button';
      button.setAttribute('aria-label', ZOOM_LABEL);
      button.setAttribute('title', 'Vollbild');
      button.textContent = '⤢';
      figure.appendChild(button);
    }

    if (boundFigures.has(figure)) {
      return;
    }
    boundFigures.add(figure);
    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      openLightbox(image, button);
    });
  }

  function wrapFigures() {
    for (const image of document.querySelectorAll(CONTENT_IMAGE_SELECTOR)) {
      const paragraph = image.closest('p');
      // Never write the class when it is already there. A classList.add() on
      // an unchanged class still produced a mutation in the VS Code webview
      // and could keep the observer's update loop alive forever.
      if (paragraph && !paragraph.classList.contains('md-figure')) {
        paragraph.classList.add('md-figure');
      }

      let link = image.closest('a');
      if (!link) {
        const href = relativeDiagramHref(image.dataset.src);
        if (href) {
          link = document.createElement('a');
          link.className = 'md-diagram-link';
          link.href = href;
          // The built-in preview link handler reads data-href. Adding it here
          // makes the dynamically wrapped image behave like a rendered link.
          link.dataset.href = href;
          link.title = EDIT_TITLE;
          image.parentNode.insertBefore(link, image);
          link.appendChild(image);
        }
      }

      // The wrapping link is focusable, so the image must not stay a second
      // button/tab stop. The zoom button below remains the lightbox trigger.
      clearImageActivation(image);

      if (paragraph) {
        addZoomButton(paragraph, image);
      }
    }
  }

  // Markdown references the light base SVG. The dark theme swaps only the
  // displayed file (base -> -dark); there is no -light file and no adaptive
  // third variant.
  function baseSource(source) {
    return String(source || '').replace(/-dark(\.drawio\.svg)(?=$|[?#])/i, '$1');
  }

  function variantSource(source, dark) {
    const base = baseSource(source);
    return dark ? base.replace(/\.drawio\.svg(?=$|[?#])/i, DARK_SUFFIX) : base;
  }

  function variantHref(baseHref, dark) {
    return dark ? baseHref.replace(/\.drawio\.svg$/i, DARK_SUFFIX) : baseHref;
  }

  function updateDiagramLink(image, href) {
    const link = image.closest('a.md-diagram-link');
    if (!link) {
      return;
    }
    if (link.getAttribute('href') !== href) {
      link.href = href;
    }
    if (link.dataset.href !== href) {
      link.dataset.href = href;
    }
  }

  function bindImageFallback(image) {
    if (boundSwaps.has(image)) {
      return;
    }
    boundSwaps.add(image);

    image.addEventListener('error', () => {
      // Only a missing dark variant needs a fallback. The light base is the
      // fallback, so a failed base load must not retry anything.
      if (image.dataset.mdAttempt !== 'dark') {
        return;
      }

      image.dataset.mdDarkMissing = '1';
      delete image.dataset.mdAttempt;
      image.src = variantSource(image.getAttribute('src') || image.src || '', false);

      const baseHref = image.dataset.mdBase;
      if (baseHref) {
        image.dataset.mdCurrent = baseHref;
        updateDiagramLink(image, baseHref);
        if (lightbox && lastImage === image) {
          updateLightboxEdit(image);
        }
      }
    });

    image.addEventListener('load', () => {
      delete image.dataset.mdAttempt;
    });
  }

  function swapImages() {
    const dark = effectiveDark();

    for (const image of document.querySelectorAll(CONTENT_IMAGE_SELECTOR)) {
      const link = image.closest('a.md-diagram-link');
      const baseHref = image.dataset.mdBase
        || relativeDiagramHref(image.dataset.src)
        || (link ? relativeDiagramHref(link.getAttribute('href') || link.dataset.href || '') : null);
      if (!baseHref) {
        continue;
      }
      image.dataset.mdBase = baseHref;

      const missing = dark && image.dataset.mdDarkMissing === '1';
      const useDark = dark && !missing;
      const href = variantHref(baseHref, useDark);

      const current = image.getAttribute('src') || '';
      const target = variantSource(current, useDark);
      if (current && current !== target) {
        bindImageFallback(image);
        if (useDark) {
          image.dataset.mdAttempt = 'dark';
        } else {
          delete image.dataset.mdAttempt;
        }
        // 1. The displayed image switches first. The edit targets below then
        // follow exactly that file.
        image.src = target;
      }

      // 2. The wrapping link must edit the displayed variant, not always the
      // light base.
      image.dataset.mdCurrent = href;
      updateDiagramLink(image, href);

      // 3. The open lightbox mirrors the same file.
      if (lightbox && lastImage === image) {
        updateLightboxEdit(image);
      }
    }
  }

  function update() {
    applyForcedTheme();
    wrapTables();
    wrapFigures();
    swapImages();
    // Content updates replace the body children, so make sure the lightbox
    // still exists. Appending it once triggers one observer round; the next
    // call sees a connected node and stops.
    if (document.body) {
      createLightbox();
    }
    // If content is replaced while the dialog is open, keep the enlarged
    // image in sync, but never close the dialog.
    if (lightbox && lightbox.classList.contains('is-open')) {
      refreshLightboxImage();
    }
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

    if (document.body) {
      document.addEventListener('keydown', onKeydown);
      window.addEventListener('vscode.markdown.updateContent', schedule);

      // Content changes (new headings, tables, images) only need childList.
      // Theme changes are a class change on <body>. Keeping them in separate
      // observers stops update()'s own image/link writes from re-triggering it.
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
