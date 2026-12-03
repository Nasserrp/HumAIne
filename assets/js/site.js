/* HumAIne.ae site script (shared by every page).
   Components: file:// link support, mobile menu, image fallback,
   mosaic hero, event gallery, FAQ accordion. */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
     SLIDES: per mosaic (data-slides="..."), a list of slides.
     map rows (comma separated): 0 = dashed tile, 1 = photo slice,
     2 = lime tile. labels: "row,col" -> text for lime tiles.
     Each slide has its own layout so the lime tiles move on change.
     Any photo used here is automatically left out of the gallery.
     ------------------------------------------------------------------ */
  const SLIDES = {
    home: [
      { photo: 'briefing', map: '001111112,011111111,211111111,001111121,000111111,000021111', labels: { '0,8': '01 idea', '2,0': '02 build', '3,7': '03 pitch', '5,4': 'NOV 26' } },
      { photo: 'build', map: '021111110,011111111,111111112,001111111,000111211,000011111', labels: { '0,1': '01 idea', '2,8': '02 build', '4,6': '03 pitch' } },
      { photo: 'present', map: '011111120,111111111,011121111,001111111,000111112,000011111', labels: { '0,7': '01 idea', '2,4': '02 build', '4,8': '03 pitch' } }
    ],
    hackathons: [
      { photo: 'build', map: '001112,011111,111111,211100', labels: { '0,5': '6 STEPS', '3,0': '2026' } }
    ],
    blitz: [
      { photo: 'present', map: '211111100,111111110,111111111,011111112,011111111,001111110', labels: { '0,0': 'NOV 26', '3,8': 'PITCH' } },
      { photo: 'briefing', map: '011111120,111111111,211111110,011111111,011112111,001111100', labels: { '0,7': 'NOV 26', '2,0': 'BRIEF', '4,5': '1ST: ZAMAN SURFER' } }
    ]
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
    const setOpen = (open, { focus = false } = {}) => {
      bar.classList.toggle('is-open', open);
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
    window.addEventListener('resize', () => { if (window.innerWidth > 900) setOpen(false); }, { passive: true });
  });

  /* ---------- Image fallback: keep the layout, hide broken icons ---------- */
  const guardImage = image => {
    const fail = () => (image.closest('figure, picture, a, li') || image.parentElement)?.classList.add('img-failed');
    image.addEventListener('error', fail, { once: true });
    if (image.complete && image.naturalWidth === 0 && image.getAttribute('src')) fail();
  };
  document.querySelectorAll('main img').forEach(guardImage);

  /* ---------- Mosaic hero ---------- */
  // Background for one photo tile: the photo is scaled to cover the whole
  // grid (like object-fit: cover) and each tile shows its own slice.
  function tileBackground(photo, row, col, cols, rows) {
    const gridAspect = cols / rows;
    const imageAspect = photo.w / photo.h;
    // Size of the photo measured in tiles.
    const bgW = imageAspect > gridAspect ? rows * imageAspect : cols;
    const bgH = imageAspect > gridAspect ? rows : cols / imageAspect;
    const offX = col + (bgW - cols) / 2;
    const offY = row + (bgH - rows) / 2;
    const posX = bgW > 1 ? (offX / (bgW - 1)) * 100 : 0;
    const posY = bgH > 1 ? (offY / (bgH - 1)) * 100 : 0;
    return `url("${largestSrc(photo)}") ${posX.toFixed(3)}% ${posY.toFixed(3)}% / ${(bgW * 100).toFixed(3)}% ${(bgH * 100).toFixed(3)}% no-repeat`;
  }

  function paintTile(tile, slide, index, cols, rows) {
    const row = Math.floor(index / cols);
    const col = index % cols;
    const kind = slide.rows[row][col];
    tile.className = kind === '1' ? 't-photo' : kind === '2' ? 't-lime' : 't-dash';
    tile.textContent = kind === '2' ? (slide.labels[`${row},${col}`] || '') : '';
    tile.style.background = kind === '1' ? tileBackground(PHOTOS[slide.photo], row, col, cols, rows) : '';
  }

  const preload = photo => {
    const image = new Image();
    image.src = largestSrc(photo);
    return image.decode ? image.decode().catch(() => {}) : Promise.resolve();
  };

  document.querySelectorAll('.mosaic[data-slides]').forEach(mosaic => {
    const cols = Number(mosaic.dataset.cols);
    const slides = (SLIDES[mosaic.dataset.slides] || []).map(slide => ({ ...slide, rows: slide.map.split(',') }));
    if (!cols || !slides.length) return;
    const rows = slides[0].rows.length;
    const valid = slides.every(slide => PHOTOS[slide.photo] && slide.rows.length === rows && slide.rows.every(r => r.length === cols));
    if (!valid) {
      console.warn('Mosaic slides do not match the grid size or reference an unknown photo:', mosaic.dataset.slides);
      return;
    }

    const count = cols * rows;
    mosaic.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
    mosaic.querySelector('noscript')?.remove();
    const tiles = Array.from({ length: count }, (_, index) => {
      const tile = document.createElement('div');
      tile.setAttribute('aria-hidden', 'true');
      paintTile(tile, slides[0], index, cols, rows);
      mosaic.append(tile);
      return tile;
    });

    if (slides.length < 2) return;
    slides.slice(1).forEach(slide => preload(PHOTOS[slide.photo]));

    let current = 0;
    let hovered = false;
    let inView = true;
    let busy = false;
    mosaic.addEventListener('mouseenter', () => { hovered = true; });
    mosaic.addEventListener('mouseleave', () => { hovered = false; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => { inView = entries[0].isIntersecting; }).observe(mosaic);
    }

    const fadeTo = next => {
      const out = mosaic.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out' });
      out.onfinish = () => {
        tiles.forEach((tile, index) => paintTile(tile, next, index, cols, rows));
        mosaic.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-in' }).onfinish = () => { busy = false; };
      };
    };

    // Ripple: 3-4 origin tiles flip one after another (~140ms apart);
    // every other tile follows by its distance to the nearest origin
    // (~70ms per tile) plus a little jitter, so the change spreads outward.
    const rippleTo = next => {
      const originCount = 3 + Math.round(Math.random());
      const origins = [];
      while (origins.length < originCount) {
        const pick = Math.floor(Math.random() * count);
        if (!origins.includes(pick)) origins.push(pick);
      }
      let remaining = count;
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
            paintTile(tile, next, index, cols, rows);
            tile.animate([{ transform: 'scale(.7)', opacity: .15 }, { transform: 'scale(1.06)', opacity: 1 }, { transform: 'scale(1)', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => {
              remaining -= 1;
              if (!remaining) busy = false;
            };
          };
        }, delay);
      });
    };

    window.setInterval(() => {
      if (busy || hovered || !inView || document.hidden) return;
      busy = true;
      current = (current + 1) % slides.length;
      const next = slides[current];
      preload(PHOTOS[next.photo]).then(() => (reduceMotion ? fadeTo(next) : rippleTo(next)));
    }, SLIDE_INTERVAL);
  });

  /* ---------- Gallery: every photo not used in any hero mosaic ---------- */
  const heroPhotos = new Set(Object.values(SLIDES).flat().map(slide => slide.photo));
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
