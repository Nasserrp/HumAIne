/* HumAIne.ae site script (shared by every page).
   Components: file:// link support, mobile menu, image fallback,
   mosaic hero, event gallery, FAQ accordion. */
(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // "Stop animations" in the accessibility menu (can change at any time).
  const motionStopped = () => root.classList.contains('a11y-motion');

  /* ------------------------------------------------------------------
     PHOTOS: every event photo, listed once. This is the single source
     for the hero mosaics and the gallery.
     base: path without extension. Each photo has base.jpg and
     base-800.webp; "large" photos also have base-1600.webp
     (see _tools/optimize_images.py).
     ------------------------------------------------------------------ */
  const DIR = 'assets/images/events/blitz-2026/';
  const PHOTOS = {
    briefing: { base: DIR + 'opening-briefing', w: 900, h: 600, alt: 'Organizers introducing the HumAIne AMIC Blitz Hackathon challenge to students at Al Mawakeb School' },
    build: { base: DIR + 'student-project-build', w: 1600, h: 1067, large: true, alt: 'Students developing their projects on laptops during the Blitz Hackathon build session' },
    present: { base: DIR + 'student-team-with-judges', w: 900, h: 600, alt: 'A student team presenting its project at the front of the room while the judging panel watches' },
    research: { base: DIR + 'team-research', w: 1600, h: 1067, large: true, alt: 'Three students discussing their project around a laptop' },
    active: { base: DIR + 'active-build-session', w: 1600, h: 1067, large: true, alt: 'Participants collaborating on laptops during the build session' },
    pitch: { base: DIR + 'team-pitch', w: 1600, h: 1201, large: true, alt: 'A student presenting a project with a laptop to seated participants and judges' },
    participants: { base: DIR + 'event-participants', w: 900, h: 676, alt: 'Participants posing together during the AMIC Blitz Hackathon' },
    awards: { base: DIR + 'award-ceremony', w: 1600, h: 1201, large: true, alt: 'Students and organizers holding awards and certificates at the end of the hackathon' },
    group: { base: DIR + 'closing-group-photo', w: 1600, h: 1201, large: true, alt: 'Participants with their certificates and medals in the closing group photo' }
  };

  /* ------------------------------------------------------------------
     SLIDES: per mosaic (data-slides="..."), one entry per layout:
       lg  >= 900px  (desktop)
       md  600-899px (tablet; falls back to sm, then lg)
       sm  < 600px   (phone)
     A layout has cols, overlap (how many bottom rows the page title
     overlaps on tablet/phone) and a list of slides.
     map rows (comma separated): 0 = dashed tile, 1 = photo slice,
     2 = lime tile. labels: "row,col" -> text for lime tiles.
     The photo is cropped to the box around its own tiles, gaps included,
     so nothing looks stretched. focus: [x, y] (0-1) picks which part of
     the photo stays in view when it has to be cropped (default centre).
     Any photo used here is automatically left out of the gallery.
     ------------------------------------------------------------------ */
  const SLIDES = {
    home: {
      lg: {
        cols: 9,
        slides: [
          { photo: 'briefing', map: '001111112,011111111,211111111,001111121,000111111,000021111', labels: { '0,8': '01 idea', '2,0': '02 build', '3,7': '03 pitch', '5,4': 'NOV 26' } },
          { photo: 'build', map: '021111110,011111111,111111112,001111111,000111211,000011111', labels: { '0,1': '01 idea', '2,8': '02 build', '4,6': '03 pitch' } },
          { photo: 'present', map: '011111120,111111111,011121111,001111111,000111112,000011111', labels: { '0,7': '01 idea', '2,4': '02 build', '4,8': '03 pitch' } }
        ]
      },
      // Bottom-left steps stay empty for "Ideas become / projects."
      md: {
        cols: 8,
        overlap: 2,
        slides: [
          { photo: 'briefing', map: '00111121,01111111,21111111,00000011,00001121', labels: { '0,6': '01 idea', '2,0': '02 build', '4,6': '03 pitch' } },
          { photo: 'build', map: '02111111,11111111,11111112,00000011,00001211', labels: { '0,1': '01 idea', '2,7': '02 build', '4,5': '03 pitch' } },
          { photo: 'present', map: '01111120,11111111,11121111,00000011,00001112', labels: { '0,6': '01 idea', '2,3': '02 build', '4,7': '03 pitch' } }
        ]
      },
      sm: {
        cols: 6,
        overlap: 2,
        slides: [
          { photo: 'briefing', map: '011112,111111,211111,111121,000000,000002', labels: { '0,5': 'idea', '2,0': 'build', '3,4': 'pitch' } },
          { photo: 'build', map: '121111,111111,111112,111211,000000,000020', labels: { '0,1': 'idea', '2,5': 'build', '3,3': 'pitch' } },
          { photo: 'present', map: '111210,111111,121111,111112,000000,000002', labels: { '0,3': 'idea', '2,1': 'build', '3,5': 'pitch' } }
        ]
      }
    },
    hackathons: {
      lg: { cols: 6, slides: [{ photo: 'build', map: '001112,011111,111111,211100', labels: { '0,5': '3 PHASES', '3,0': '2026' } }] },
      sm: { cols: 6, overlap: 1, slides: [{ photo: 'build', map: '001112,011111,211111,000000', labels: { '0,5': 'build', '2,0': '2026' } }] }
    },
    blitz: {
      lg: {
        cols: 9,
        slides: [
          { photo: 'present', map: '211111100,111111110,111111111,011111112,011111111,001111110', labels: { '0,0': 'NOV 26', '3,8': 'PITCH' } },
          { photo: 'briefing', map: '011111120,111111111,211111110,011111111,011112111,001111100', labels: { '0,7': 'NOV 26', '2,0': 'BRIEF', '4,5': '1ST: ZAMAN SURFER' } }
        ]
      },
      md: {
        cols: 8,
        overlap: 1,
        slides: [
          { photo: 'present', map: '21111111,11111111,11111112,11111111,00000000', labels: { '0,0': 'NOV 26', '2,7': 'PITCH' } },
          { photo: 'briefing', map: '11111120,11111111,21111111,11111111,00000000', labels: { '0,6': 'NOV 26', '2,0': 'BRIEF' } }
        ]
      },
      sm: {
        cols: 6,
        overlap: 2,
        slides: [
          { photo: 'present', map: '211111,111111,111112,111111,000000,000002', labels: { '0,0': 'nov 26', '2,5': 'pitch' } },
          { photo: 'briefing', map: '111120,111111,211111,111111,000000,000020', labels: { '0,4': 'nov 26', '2,0': 'brief' } }
        ]
      }
    }
  };

  const SLIDE_INTERVAL = 6000;

  const largestSrc = photo => photo.large ? `${photo.base}-1600.webp` : `${photo.base}-800.webp`;

  /* ---------- Local preview: map clean URLs to files ---------- */
  if (location.protocol === 'file:') {
    const localPages = {
      '/': 'index.html',
      '/about/': 'pages/about.html',
      '/hackathon/': 'pages/hackathon.html',
      '/blitz-hackathon-2026/': 'pages/blitz-hackathon-2026.html',
      '/contact/': 'pages/contact.html',
      '/privacy/': 'pages/privacy.html',
      '/terms/': 'pages/terms.html'
    };
    document.querySelectorAll('a[href^="/"]').forEach(link => {
      const destination = new URL(link.getAttribute('href'), 'https://humaine.ae');
      const localPage = localPages[destination.pathname];
      if (localPage) link.href = `${localPage}${destination.search}${destination.hash}`;
    });
  }

  // Legal pages stay static: no reveals, no cursor effect (styles.css freezes them).
  const isLegalPage = Boolean(document.querySelector('.legal-page'));
  if (isLegalPage) document.documentElement.classList.add('legal-document');

  /* ---------- Same-page links ----------
     Pages use <base href="/">, which would send "#section" links to the
     homepage. Point them at the current page instead. */
  const here = location.href.split('#')[0];
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.href = here + link.getAttribute('href');
  });

  /* ---------- Mobile menu ---------- */
  document.querySelectorAll('.topbar').forEach(bar => {
    const button = bar.querySelector('.menu-btn');
    const menu = bar.querySelector('.links');
    if (!button || !menu) return;
    const label = button.querySelector('.menu-btn-label');
    const links = [...menu.querySelectorAll('a')];
    const isOpen = () => bar.classList.contains('is-open');
    // Sheet footer (only shown when the menu is a full-height sheet).
    const foot = document.createElement('div');
    foot.className = 'menu-foot';
    foot.innerHTML = '<img src="assets/images/logoextended-320.png" alt="" width="120" height="57" loading="lazy">'
      + '<a href="https://www.instagram.com/humaine.ae/" target="_blank" rel="noopener noreferrer">@humaine.ae <span aria-hidden="true">↗</span><span class="visually-hidden"> on Instagram (opens in a new tab)</span></a>';
    menu.append(foot);
    links.push(foot.querySelector('a'));
    const setOpen = (open, { focus = false } = {}) => {
      bar.classList.toggle('is-open', open);
      root.classList.toggle('nav-open', open);
      if (open) document.dispatchEvent(new CustomEvent('humaine:overlay', { detail: 'nav' }));
      button.setAttribute('aria-expanded', String(open));
      if (label) label.textContent = open ? 'close' : 'menu';
      if (open && focus) links[0]?.focus();
    };
    button.addEventListener('click', () => setOpen(!isOpen(), { focus: true }));
    // Following a link closes the menu (matters for same-page links).
    menu.addEventListener('click', event => { if (event.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', event => {
      if (!isOpen()) return;
      if (event.key === 'Escape') {
        setOpen(false);
        button.focus();
        return;
      }
      // Keep keyboard focus inside the open menu: button -> links -> button.
      if (event.key === 'Tab') {
        const items = [button, ...links];
        const first = items[0];
        const last = items.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
    document.addEventListener('click', event => {
      if (!bar.contains(event.target)) setOpen(false);
    });
    window.addEventListener('resize', () => { if (window.innerWidth >= 900 && isOpen()) setOpen(false); }, { passive: true });
    document.addEventListener('humaine:overlay', event => { if (event.detail !== 'nav' && isOpen()) setOpen(false); });
  });

  /* ---------- Sticky top bar height (for anchor offsets and panels) ---------- */
  const topbar = document.querySelector('.topbar');
  if (topbar) {
    const setBarHeight = () => root.style.setProperty('--topbar-h', `${topbar.offsetHeight}px`);
    setBarHeight();
    if ('ResizeObserver' in window) new ResizeObserver(setBarHeight).observe(topbar);
  }

  /* ---------- Accessibility menu ----------
     One button in the top bar (CSS pins it to the left edge on wide
     screens) opens a non-modal panel (a bottom sheet on phones). Settings
     are saved in localStorage and applied as classes on <html>; the inline
     script in each page's <head> re-applies them before first paint. */
  const A11Y_KEY = 'humaine:a11y';
  const A11Y_SWITCHES = [
    { key: 'contrast', title: 'High contrast', hint: 'Brighter text and borders, full-colour photos, no background grid' },
    { key: 'motion', title: 'Stop animations', hint: 'Pauses the photo slideshow, blinking cursor and pointer effects' },
    { key: 'font', title: 'Readable font', hint: 'Replaces the code-style font in labels and menus' },
    { key: 'spacing', title: 'Text spacing', hint: 'More room between lines, words and letters' },
    { key: 'links', title: 'Highlight links', hint: 'Underlines every link and outlines buttons' }
  ];
  const A11Y_SIZES = [
    { value: '', label: 'Default', size: '1rem' },
    { value: 'lg', label: 'Large', size: '1.25rem' },
    { value: 'xl', label: 'Larger', size: '1.5rem' }
  ];
  const readA11y = () => {
    try { return JSON.parse(localStorage.getItem(A11Y_KEY)) || {}; } catch { return {}; }
  };
  let a11y = readA11y();
  const applyA11y = () => {
    [...root.classList].filter(name => name.startsWith('a11y-')).forEach(name => root.classList.remove(name));
    Object.entries(a11y).forEach(([key, value]) => {
      if (value) root.classList.add(`a11y-${key}${value === true ? '' : `-${value}`}`);
    });
    root.classList.toggle('a11y-on', Object.values(a11y).some(Boolean));
    try {
      if (Object.values(a11y).some(Boolean)) localStorage.setItem(A11Y_KEY, JSON.stringify(a11y));
      else localStorage.removeItem(A11Y_KEY);
    } catch { /* storage blocked: settings last for this page only */ }
  };
  root.classList.toggle('a11y-on', Object.values(a11y).some(Boolean));

  if (topbar) {
    const icon = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"><circle cx="12" cy="4.5" r="1.8" fill="currentColor" stroke="none"/><path d="M4 8.5c2.7.8 5.3 1.2 8 1.2s5.3-.4 8-1.2M12 9.7V14m0 0-3 7m3-7 3 7"/></svg>';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'a11y-btn';
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', 'a11y-panel');
    button.setAttribute('aria-label', 'Accessibility settings');
    button.title = 'Accessibility settings';
    button.innerHTML = `${icon}<span class="a11y-dot" aria-hidden="true"></span>`;
    topbar.append(button);

    const scrim = document.createElement('div');
    scrim.className = 'a11y-scrim';
    scrim.hidden = true;
    const panel = document.createElement('div');
    panel.className = 'a11y-panel';
    panel.id = 'a11y-panel';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-labelledby', 'a11y-title');
    panel.innerHTML = `
      <div class="a11y-head">
        <div><p class="prompt" aria-hidden="true">~$ a11y --settings</p><h2 id="a11y-title">Accessibility</h2></div>
        <button type="button" class="a11y-close" aria-label="Close accessibility settings">×</button>
      </div>
      <div class="a11y-body">
        <fieldset class="a11y-group">
          <legend>text_size</legend>
          <div class="a11y-seg">
            ${A11Y_SIZES.map(size => `<button type="button" data-size="${size.value}" aria-pressed="false"><span style="font-size:${size.size}" aria-hidden="true">Aa</span><small>${size.label}</small></button>`).join('')}
          </div>
        </fieldset>
        <div>
          <p class="a11y-sub" aria-hidden="true">display</p>
          <ul class="a11y-list">
            ${A11Y_SWITCHES.map(item => `<li><button type="button" class="a11y-switch" role="switch" aria-checked="false" data-key="${item.key}"><span><b>${item.title}</b><small>${item.hint}</small></span><span class="a11y-track" aria-hidden="true"></span></button></li>`).join('')}
          </ul>
        </div>
        <div class="a11y-foot">
          <p aria-live="polite" class="a11y-count"></p>
          <button type="button" class="a11y-reset">Reset all</button>
        </div>
      </div>`;
    document.body.append(scrim, panel);

    const sizeButtons = [...panel.querySelectorAll('[data-size]')];
    const switches = [...panel.querySelectorAll('.a11y-switch')];
    const count = panel.querySelector('.a11y-count');
    const sync = () => {
      sizeButtons.forEach(item => {
        item.setAttribute('aria-pressed', String((a11y.text || '') === item.dataset.size));
        item.setAttribute('aria-label', `Text size: ${item.querySelector('small').textContent}`);
      });
      switches.forEach(item => item.setAttribute('aria-checked', String(Boolean(a11y[item.dataset.key]))));
      const active = Object.values(a11y).filter(Boolean).length;
      count.textContent = active ? `${active} setting${active > 1 ? 's' : ''} on` : 'site defaults';
    };
    const update = changes => {
      a11y = { ...a11y, ...changes };
      Object.keys(a11y).forEach(key => { if (!a11y[key]) delete a11y[key]; });
      applyA11y();
      sync();
    };
    sizeButtons.forEach(item => item.addEventListener('click', () => update({ text: item.dataset.size })));
    switches.forEach(item => item.addEventListener('click', () => update({ [item.dataset.key]: !a11y[item.dataset.key] })));
    panel.querySelector('.a11y-reset').addEventListener('click', () => {
      a11y = {};
      applyA11y();
      sync();
    });

    const isOpen = () => !panel.hidden;
    const setOpen = (open, { returnFocus = true } = {}) => {
      if (open === isOpen()) return;
      panel.hidden = !open;
      scrim.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
      if (open) {
        document.dispatchEvent(new CustomEvent('humaine:overlay', { detail: 'a11y' }));
        sync();
        (sizeButtons.find(item => item.getAttribute('aria-pressed') === 'true') || sizeButtons[0]).focus();
      } else if (returnFocus) {
        button.focus();
      }
    };
    button.addEventListener('click', event => {
      event.stopPropagation();
      setOpen(!isOpen());
    });
    panel.querySelector('.a11y-close').addEventListener('click', () => setOpen(false));
    scrim.addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && isOpen()) setOpen(false);
    });
    document.addEventListener('click', event => {
      if (isOpen() && !panel.contains(event.target) && !button.contains(event.target)) setOpen(false, { returnFocus: false });
    });
    document.addEventListener('humaine:overlay', event => { if (event.detail !== 'a11y') setOpen(false, { returnFocus: false }); });
    sync();
  }

  /* ---------- Image fallback: keep the layout, hide broken icons ---------- */
  const guardImage = image => {
    const fail = () => (image.closest('figure, picture, a, li') || image.parentElement)?.classList.add('img-failed');
    image.addEventListener('error', fail, { once: true });
    if (image.complete && image.naturalWidth === 0 && image.getAttribute('src')) fail();
  };
  document.querySelectorAll('main img').forEach(guardImage);

  /* ---------- Mosaic hero ----------
     The tile grid is rebuilt when the layout (lg / md / sm) changes, and
     photo slices are re-measured on every resize. Each photo tile shows
     the part of the photo that sits under it, measured in pixels with the
     4px gaps counted, so the image is never stretched across the gaps. */
  const layoutQuery = { sm: window.matchMedia('(max-width: 599px)'), md: window.matchMedia('(max-width: 899px)') };
  const currentLayout = () => (layoutQuery.sm.matches ? 'sm' : layoutQuery.md.matches ? 'md' : 'lg');

  const preload = photo => {
    const image = new Image();
    image.src = largestSrc(photo);
    return image.decode ? image.decode().catch(() => {}) : Promise.resolve();
  };

  function prepareLayout(layout) {
    const slides = layout.slides.map(slide => {
      const rows = slide.map.split(',');
      // Box around this slide's photo tiles: the photo is fitted to it.
      let r0 = Infinity, r1 = -1, c0 = Infinity, c1 = -1;
      rows.forEach((row, r) => [...row].forEach((kind, c) => {
        if (kind !== '1') return;
        r0 = Math.min(r0, r); r1 = Math.max(r1, r);
        c0 = Math.min(c0, c); c1 = Math.max(c1, c);
      }));
      return { ...slide, rows, labels: slide.labels || {}, box: { r0, r1, c0, c1 } };
    });
    return { cols: layout.cols, rows: slides[0].rows.length, overlap: layout.overlap || 0, slides };
  }

  function initMosaic(mosaic) {
    const config = SLIDES[mosaic.dataset.slides];
    if (!config) return;
    const host = mosaic.parentElement;
    const layouts = {};
    for (const name of ['lg', 'md', 'sm']) {
      const source = config[name] || (name === 'md' ? config.sm : null) || config.lg;
      if (!source) return;
      const layout = prepareLayout(source);
      const valid = layout.slides.every(slide => PHOTOS[slide.photo] && slide.rows.length === layout.rows && slide.rows.every(r => r.length === layout.cols));
      if (!valid) {
        console.warn('Mosaic slides do not match the grid size or reference an unknown photo:', mosaic.dataset.slides, name);
        return;
      }
      layouts[name] = layout;
    }
    mosaic.querySelector('noscript')?.remove();

    let layoutName = '';
    let layout = null;
    let tiles = [];
    let painted = []; // slide index each tile currently shows
    let current = 0;
    let metrics = { tile: 0, pitch: 0 };
    let lastWidth = 0;

    const measure = () => {
      const gap = parseFloat(getComputedStyle(mosaic).columnGap) || 0;
      const width = mosaic.clientWidth;
      const tile = (width - (layout.cols - 1) * gap) / layout.cols;
      metrics = { tile, pitch: tile + gap };
      host.style.setProperty('--mosaic-pitch', `${metrics.pitch.toFixed(2)}px`);
      host.style.setProperty('--mosaic-overlap', String(layout.overlap));
    };

    const photoBackground = (slide, row, col) => {
      const photo = PHOTOS[slide.photo];
      const { tile, pitch } = metrics;
      const { r0, r1, c0, c1 } = slide.box;
      const boxW = (c1 - c0 + 1) * pitch - (pitch - tile);
      const boxH = (r1 - r0 + 1) * pitch - (pitch - tile);
      const scale = Math.max(boxW / photo.w, boxH / photo.h);
      const bgW = photo.w * scale;
      const bgH = photo.h * scale;
      const [fx, fy] = slide.focus || [0.5, 0.5];
      const x = (col - c0) * pitch + (bgW - boxW) * fx;
      const y = (row - r0) * pitch + (bgH - boxH) * fy;
      return `url("${largestSrc(photo)}") ${(-x).toFixed(2)}px ${(-y).toFixed(2)}px / ${bgW.toFixed(2)}px ${bgH.toFixed(2)}px no-repeat`;
    };

    const paintTile = (index, slideIndex) => {
      const tile = tiles[index];
      const slide = layout.slides[slideIndex];
      const row = Math.floor(index / layout.cols);
      const col = index % layout.cols;
      const kind = slide.rows[row][col];
      tile.className = kind === '1' ? 't-photo' : kind === '2' ? 't-lime' : 't-dash';
      tile.textContent = kind === '2' ? (slide.labels[`${row},${col}`] || '') : '';
      tile.style.background = kind === '1' ? photoBackground(slide, row, col) : '';
      painted[index] = slideIndex;
    };

    const build = () => {
      layoutName = currentLayout();
      layout = layouts[layoutName];
      current %= layout.slides.length;
      mosaic.style.gridTemplateColumns = `repeat(${layout.cols}, minmax(0, 1fr))`;
      mosaic.replaceChildren();
      tiles = Array.from({ length: layout.cols * layout.rows }, () => {
        const tile = document.createElement('div');
        tile.setAttribute('aria-hidden', 'true');
        mosaic.append(tile);
        return tile;
      });
      painted = [];
      measure();
      lastWidth = mosaic.clientWidth;
      tiles.forEach((_, index) => paintTile(index, current));
    };

    let busy = false;
    build();
    const onResize = () => {
      if (currentLayout() !== layoutName) {
        if (!busy) build();
        return;
      }
      if (mosaic.clientWidth === lastWidth) return;
      lastWidth = mosaic.clientWidth;
      measure();
      tiles.forEach((_, index) => paintTile(index, painted[index] ?? current));
    };
    if ('ResizeObserver' in window) new ResizeObserver(onResize).observe(mosaic);
    else window.addEventListener('resize', onResize, { passive: true });
    Object.values(layoutQuery).forEach(query => query.addEventListener?.('change', onResize));

    const slideCount = () => layout.slides.length;
    if (Math.max(...Object.values(layouts).map(l => l.slides.length)) < 2) return;
    new Set(Object.values(layouts).flatMap(l => l.slides.map(slide => slide.photo))).forEach(id => preload(PHOTOS[id]));

    let hovered = false;
    let inView = true;
    mosaic.addEventListener('mouseenter', () => { hovered = true; });
    mosaic.addEventListener('mouseleave', () => { hovered = false; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => { inView = entries[0].isIntersecting; }).observe(mosaic);
    }

    const done = () => {
      busy = false;
      if (currentLayout() !== layoutName) build();
    };

    const fadeTo = next => {
      const out = mosaic.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out' });
      out.onfinish = () => {
        tiles.forEach((_, index) => paintTile(index, next));
        mosaic.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-in' }).onfinish = done;
      };
    };

    // Ripple: 3-4 origin tiles flip one after another (~140ms apart);
    // every other tile follows by its distance to the nearest origin
    // (~70ms per tile) plus a little jitter, so the change spreads outward.
    const rippleTo = next => {
      const count = tiles.length;
      const cols = layout.cols;
      const originCount = 3 + Math.round(Math.random());
      const origins = [];
      while (origins.length < originCount) {
        const pick = Math.floor(Math.random() * count);
        if (!origins.includes(pick)) origins.push(pick);
      }
      let remaining = count;
      const own = tiles;
      tiles.forEach((tile, index) => {
        const row = Math.floor(index / cols);
        const col = index % cols;
        let delay = Infinity;
        origins.forEach((origin, order) => {
          const distance = Math.hypot(row - Math.floor(origin / cols), col - (origin % cols));
          delay = Math.min(delay, distance * 70 + order * 140);
        });
        delay += Math.random() * 45;
        window.setTimeout(() => {
          tile.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.7)', opacity: .15 }], { duration: 160, easing: 'ease-in' }).onfinish = () => {
            if (own === tiles) paintTile(index, next);
            tile.animate([{ transform: 'scale(.7)', opacity: .15 }, { transform: 'scale(1.06)', opacity: 1 }, { transform: 'scale(1)', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => {
              remaining -= 1;
              if (!remaining) done();
            };
          };
        }, delay);
      });
    };

    window.setInterval(() => {
      // "Stop animations" pauses the slideshow entirely (WCAG 2.2.2).
      if (busy || hovered || !inView || document.hidden || motionStopped() || slideCount() < 2) return;
      busy = true;
      current = (current + 1) % slideCount();
      const next = current;
      preload(PHOTOS[layout.slides[next].photo]).then(() => (reduceMotion ? fadeTo(next) : rippleTo(next)));
    }, SLIDE_INTERVAL);
  }

  document.querySelectorAll('.mosaic[data-slides]').forEach(initMosaic);

  /* ---------- Gallery: every photo not used in any hero mosaic ---------- */
  const heroPhotos = new Set(Object.values(SLIDES).flatMap(config => Object.values(config).flatMap(layout => layout.slides.map(slide => slide.photo))));
  document.querySelectorAll('[data-gallery]').forEach(list => {
    let items = Object.entries(PHOTOS).filter(([id]) => !heroPhotos.has(id));
    // Keep the count a multiple of 3 so the 3-column grid has no gaps.
    const usable = items.length - (items.length % 3);
    if (usable !== items.length) console.warn(`Gallery: ${items.length % 3} photo(s) left out to keep a full grid.`);
    items = items.slice(0, usable);
    if (!items.length) {
      list.closest('section')?.setAttribute('hidden', '');
      return;
    }
    items.forEach(([, photo]) => {
      const item = document.createElement('li');
      const figure = document.createElement('figure');
      const picture = document.createElement('picture');
      const source = document.createElement('source');
      source.type = 'image/webp';
      source.srcset = photo.large ? `${photo.base}-800.webp 800w, ${photo.base}-1600.webp 1600w` : `${photo.base}-800.webp ${Math.min(photo.w, 800)}w`;
      source.sizes = '(max-width: 900px) 90vw, 30vw';
      const image = document.createElement('img');
      image.src = `${photo.base}.jpg`;
      image.alt = photo.alt;
      image.width = photo.w;
      image.height = photo.h;
      image.loading = 'lazy';
      image.decoding = 'async';
      picture.append(source, image);
      figure.append(picture);
      item.append(figure);
      list.append(item);
      guardImage(image);
    });
  });

  /* ---------- FAQ accordion (first answer open) ---------- */
  document.querySelectorAll('.faq').forEach(faq => {
    const buttons = [...faq.querySelectorAll('button[aria-controls]')];
    const setOpen = (button, open) => {
      button.setAttribute('aria-expanded', String(open));
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      if (panel) panel.hidden = !open;
      const sign = button.querySelector('span');
      if (sign) sign.textContent = open ? '[–]' : '[+]';
    };
    buttons.forEach((button, index) => {
      setOpen(button, index === 0);
      button.addEventListener('click', () => setOpen(button, button.getAttribute('aria-expanded') !== 'true'));
    });
  });

  /* ---------- Cursor effect: grid spotlight + line/vertex trail ----------
     Only for a mouse (fine pointer) and when motion is allowed. Both hide
     over text, links, photos and cards so they never get in the way. */
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  if (!reduceMotion && finePointer && !isLegalPage) {
    const blockers = 'a, button, p, h1, h2, h3, h4, li, dl, img, figure, summary, .btn, .mosaic, .t-lime, .t-card, .step, .project, .card3, .cta, .faq, .status, .dash-strip, .log-row, .topbar .links';

    const light = document.createElement('div');
    light.className = 'grid-light';
    light.setAttribute('aria-hidden', 'true');
    document.body.prepend(light);

    const canvas = document.createElement('canvas');
    canvas.className = 'cursor-trail';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.append(canvas);
    const context = canvas.getContext('2d');
    const points = [];
    let blocked = false;
    let drawing = false;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * ratio);
      canvas.height = Math.round(window.innerHeight * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = () => {
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let index = 0; index < points.length; index += 1) {
        const point = points[index];
        point.life -= 0.028;
        if (index > 0) {
          const previous = points[index - 1];
          context.beginPath();
          context.moveTo(previous.x, previous.y);
          context.lineTo(point.x, point.y);
          context.strokeStyle = `rgba(204,255,85,${Math.max(0, point.life * 0.34)})`;
          context.lineWidth = 1;
          context.stroke();
        }
        context.fillStyle = `rgba(204,255,85,${Math.max(0, point.life * 0.75)})`;
        context.fillRect(point.x - 2, point.y - 2, 4, 4);
      }
      while (points.length && points[0].life <= 0) points.shift();
      if (points.length) requestAnimationFrame(draw);
      else drawing = false;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      blocked = event.target instanceof Element && Boolean(event.target.closest(blockers));
      // The spotlight layer spans the whole document, so use page coordinates.
      light.style.setProperty('--mouse-x', `${event.pageX}px`);
      light.style.setProperty('--mouse-y', `${event.pageY}px`);
      light.classList.toggle('is-active', !blocked);
      if (blocked) {
        points.length = 0;
        return;
      }
      points.push({ x: event.clientX, y: event.clientY, life: 1 });
      if (points.length > 22) points.shift();
      if (!drawing) {
        drawing = true;
        requestAnimationFrame(draw);
      }
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => {
      light.classList.remove('is-active');
    });

    resize();
  }

  /* ---------- Scroll reveal + step sequence ----------
     Text blocks fade up as they enter the viewport (70ms stagger per
     section); step lists slide in one item at a time. Content is only
     hidden once JS has confirmed it can reveal it again. */
  if (!reduceMotion && !isLegalPage && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('motion-ready');

    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -7% 0px' });

    const revealSelector = [
      '.lead', '.big-copy', '.sec-head .body', '.facts', '.corner', '.faq', '.dash-strip',
      // Older pages (rules live in styles.css)
      '.section-head > p', '.intro-copy', '.about-copy', '.contact-methods', '.sponsor-contact-card'
    ].join(', ');
    document.querySelectorAll('main > section, main > .page-head').forEach(block => {
      block.querySelectorAll(revealSelector).forEach((item, index) => {
        // Skip anything already on screen at load, so the first view never flickers.
        if (item.getBoundingClientRect().top < window.innerHeight * 0.9) return;
        item.classList.add('reveal-item');
        item.style.setProperty('--reveal-delay', `${Math.min(index, 4) * 70}ms`);
        revealObserver.observe(item);
      });
    });

    const sequenceObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const list = entry.target;
        list.classList.add('sequence-visible');
        sequenceObserver.unobserve(list);
        // Once in place, drop the staggered delays so hover feedback is instant.
        window.setTimeout(() => list.classList.remove('sequence', 'sequence-visible'), 900);
      });
    }, { threshold: 0.18 });
    document.querySelectorAll('main .steps').forEach(list => {
      if (list.getBoundingClientRect().top < window.innerHeight * 0.9) return;
      list.classList.add('sequence');
      sequenceObserver.observe(list);
    });
  }
})();
