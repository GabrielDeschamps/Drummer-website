// Sticky header
const header = document.getElementById('header');
if (header) {
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
  });
}

// Mobile navigation
const navToggle = document.getElementById('navToggle');
const nav = document.getElementById('nav');

if (navToggle && nav) {
  navToggle.addEventListener('click', () => {
    nav.classList.toggle('open');
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
    });
  });
}

const SHOW_FACEBOOK_ICON = `<svg class="btn-tickets-fb-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z"/></svg>`;

// ========== RENDER FUNCTIONS ==========
function renderUpcomingShows(containerId) {
  const container = document.getElementById(containerId);
  if (!container || typeof upcomingShows === 'undefined') return;

  container.innerHTML = upcomingShows.map(show => `
    <div class="show-row">
      <div class="show-date">${show.date}</div>
      <div class="show-info">
        <div class="show-venue">${show.band}</div>
        <div class="show-location">${show.location}</div>
      </div>
      ${show.ticketLink && show.ticketLink !== '#'
        ? `<a href="${show.ticketLink}" class="btn-tickets" target="_blank" rel="noopener" aria-label="Facebook event"><span class="btn-tickets-label">More info</span><span class="btn-tickets-icon">${SHOW_FACEBOOK_ICON}</span></a>`
        : `<span class="btn-tickets disabled" aria-hidden="true"><span class="btn-tickets-label">More info</span><span class="btn-tickets-icon">${SHOW_FACEBOOK_ICON}</span></span>`
      }
    </div>
  `).join('');
}

function renderPosterWall(containerId) {
  const container = document.getElementById(containerId);
  if (!container || typeof pastPosters === 'undefined') return;

  container.innerHTML = pastPosters.map((poster, index) => `
    <div class="poster-tile" data-index="${index}">
      <img src="${poster.image}" alt="${poster.name}" loading="lazy">
      <div class="poster-overlay">
        <span class="poster-name">${poster.name}</span>
        <span class="poster-year">${poster.year}</span>
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.poster-tile').forEach(tile => {
    tile.addEventListener('click', () => {
      const index = tile.dataset.index;
      openLightbox(pastPosters[index]);
    });
  });

  initPosterHorizontalScroll();
}

function initPosterHorizontalScroll() {
  const section = document.querySelector('.poster-scroll-section');
  const pin = section && section.querySelector('.poster-scroll-pin');
  const wall = document.getElementById('poster-wall');
  if (!section || !pin || !wall || section.dataset.posterScrollBound === '1') return;
  section.dataset.posterScrollBound = '1';

  const desktopQuery = window.matchMedia('(min-width: 901px)');
  let ticking = false;

  const resetLayout = () => {
    section.style.height = '';
    wall.style.transform = '';
  };

  const viewportHeight = () => window.innerHeight;

  const measureScrollDistance = () => {
    return Math.max(0, wall.scrollWidth - pin.clientWidth);
  };

  // Horizontal scrub only while the pin fills the viewport (sticky locked).
  // Before that, normal vertical scroll brings the posters fully on screen.
  const updateSectionHeight = () => {
    if (!desktopQuery.matches) {
      resetLayout();
      return;
    }
    const distance = measureScrollDistance();
    section.style.height = `${viewportHeight() + distance}px`;
  };

  const updateTransform = () => {
    if (!desktopQuery.matches) {
      wall.style.transform = '';
      return;
    }

    const distance = measureScrollDistance();
    const pinTop = pin.getBoundingClientRect().top;

    // Still scrolling the stage into view — keep posters locked
    if (pinTop > 1 || distance <= 0) {
      wall.style.transform = 'translate3d(0, 0, 0)';
      return;
    }

    const sectionTop = section.offsetTop;
    const maxScroll = Math.max(1, section.offsetHeight - viewportHeight());
    const progress = Math.min(1, Math.max(0, (window.scrollY - sectionTop) / maxScroll));

    wall.style.transform = `translate3d(${-progress * distance}px, 0, 0)`;
  };

  const onScrollOrResize = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      updateSectionHeight();
      updateTransform();
      ticking = false;
    });
  };

  updateSectionHeight();
  updateTransform();

  window.addEventListener('scroll', onScrollOrResize, { passive: true });
  window.addEventListener('resize', onScrollOrResize);
  if (typeof desktopQuery.addEventListener === 'function') {
    desktopQuery.addEventListener('change', onScrollOrResize);
  } else if (typeof desktopQuery.addListener === 'function') {
    desktopQuery.addListener(onScrollOrResize);
  }

  // Recalc once images settle so track width is accurate
  wall.querySelectorAll('img').forEach(img => {
    if (img.complete) return;
    img.addEventListener('load', onScrollOrResize, { once: true });
  });
}

function renderProjects(containerId) {
  const container = document.getElementById(containerId);
  if (!container || typeof projects === 'undefined') return;

  container.innerHTML = projects.map(project => `
    <div class="project-row">
      <div class="project-period">${project.period}</div>
      <div class="project-name">${project.name}</div>
    </div>
  `).join('');
}

function renderMediaWall(containerId) {
  const container = document.getElementById(containerId);
  if (!container || typeof mediaImages === 'undefined') return;

  container.innerHTML = mediaImages.map(item => `
    <div class="media-tile">
      <img src="${item.image}" alt="${item.alt}" loading="lazy">
    </div>
  `).join('');
}

function renderReleasesWall(containerId) {
  const container = document.getElementById(containerId);
  if (!container || typeof releases === 'undefined') return;

  container.innerHTML = releases.map((release, index) => `
    <div class="release-tile" data-index="${index}">
      <img src="${release.image}" alt="${release.albumname}" loading="lazy">
      <div class="release-info">
        <span class="release-band">${release.bandname}</span>
        <span class="release-album">${release.albumname}</span>
        <span class="release-year">${release.year}</span>
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.release-tile').forEach(tile => {
    tile.addEventListener('click', () => {
      const index = tile.dataset.index;
      openLightbox(releases[index]);
    });
  });
}

// ========== LIGHTBOX ==========
const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightboxImage');
const lightboxName = document.getElementById('lightboxName');
const lightboxYear = document.getElementById('lightboxYear');
const lightboxClose = document.getElementById('lightboxClose');

function openLightbox(item) {
  if (!lightbox) return;

  lightboxImage.src = item.image;
  lightboxImage.alt = item.albumname || item.name || '';

  const lightboxAlbum = document.getElementById('lightboxAlbum');

  if (item.bandname) {
    // Releases – three lines
    lightboxName.textContent = item.bandname;
    if (lightboxAlbum) lightboxAlbum.textContent = item.albumname;
    lightboxYear.textContent = item.year;
  } else {
    // Posters – two lines
    lightboxName.textContent = item.name || '';
    if (lightboxAlbum) lightboxAlbum.textContent = '';
    lightboxYear.textContent = item.year || '';
  }

  lightbox.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  if (!lightbox) return;
  lightbox.classList.remove('active');
  document.body.style.overflow = '';
}

if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
if (lightbox) {
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLightbox();
});

// ========== ACTIVE NAV ==========
function setActiveNav() {
  let currentPage = window.location.pathname.split('/').pop() || 'index.html';

  // Handle Cloudflare Pages (removes .html)
  if (currentPage === '' || currentPage === '/') {
    currentPage = 'index.html';
  } else if (!currentPage.endsWith('.html')) {
    currentPage = currentPage + '.html';
  }

  document.querySelectorAll('.nav a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || href.endsWith('/' + currentPage)) {
      link.classList.add('active');
    }
  });
}

// ========== NIGHT SKY ==========
function initNightSky() {
  const start = document.querySelector('.about-hero, .shows-hero')
    || document.querySelector('.projects-section')
    || document.querySelector('main')
    || document.querySelector('footer');
  if (!start) return;

  document.body.classList.add('has-night-sky');

  const sky = document.createElement('div');
  sky.className = 'night-sky';
  sky.setAttribute('aria-hidden', 'true');

  const specs = [
    { density: 95, min: 0.35, max: 0.75, shift: 0.55, seed: 140, speed: [4, 9] },
    { density: 46, min: 0.5, max: 1.05, shift: 1, seed: 70, speed: [6, 13] },
    { density: 16, min: 0.7, max: 1.3, shift: 1.6, seed: 28, speed: [8, 16] },
  ];

  const layers = specs.map((spec) => {
    const canvas = document.createElement('canvas');
    canvas.className = 'night-sky-layer';
    sky.appendChild(canvas);
    return { canvas, spec, particles: [], width: 0, height: 0 };
  });

  document.body.prepend(sky);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canTrack = window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduced;

  function makeParticles(spec, width, height) {
    const count = Math.max(10, Math.round(spec.density * width * height / 1e6));
    let seed = spec.seed * 97 + width + height;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const particles = [];
    for (let i = 0; i < count; i += 1) {
      const angle = rand() * Math.PI * 2;
      const speed = spec.speed[0] + rand() * (spec.speed[1] - spec.speed[0]);
      particles.push({
        x: rand() * width,
        y: rand() * height,
        r: spec.min + rand() * (spec.max - spec.min),
        alpha: (0.35 + rand() * 0.65) * 0.55,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        phase: rand() * Math.PI * 2,
        twinkle: 0.35 + rand() * 0.9,
        cool: rand() > 0.82,
      });
    }
    return particles;
  }

  function placeSky() {
    const top = Math.round(start.getBoundingClientRect().top + window.scrollY);
    let bottom = 0;
    [...document.body.children].forEach((el) => {
      if (el === sky || el.tagName === 'SCRIPT') return;
      bottom = Math.max(bottom, el.getBoundingClientRect().bottom + window.scrollY);
    });
    sky.style.top = `${top}px`;
    sky.style.height = `${Math.max(0, Math.round(bottom) - top)}px`;
  }

  function viewBox() {
    const skyH = sky.clientHeight;
    const height = Math.max(1, Math.min(window.innerHeight, skyH || window.innerHeight));
    const skyTop = sky.getBoundingClientRect().top;
    let top = Math.max(0, -skyTop);
    const maxTop = Math.max(0, skyH - height);
    if (top > maxTop) top = maxTop;
    return { top, height, width: Math.max(1, sky.clientWidth) };
  }

  function fit(layer, width, height) {
    if (layer.width === width && layer.height === height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    layer.canvas.width = Math.round(width * dpr);
    layer.canvas.height = Math.round(height * dpr);
    layer.canvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
    layer.width = width;
    layer.height = height;
    layer.particles = makeParticles(layer.spec, width, height);
  }

  function draw(layer, dt, time, pushX, pushY) {
    const { canvas, spec, particles, width, height } = layer;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, width, height);
    const mx = pushX * spec.shift;
    const my = pushY * spec.shift;
    particles.forEach((particle) => {
      if (dt) {
        particle.x += (particle.vx + mx) * dt;
        particle.y += (particle.vy + my) * dt;
        if (particle.x < 0) particle.x += width;
        else if (particle.x >= width) particle.x -= width;
        if (particle.y < 0) particle.y += height;
        else if (particle.y >= height) particle.y -= height;
      }
      const flicker = reduced ? 1 : 0.82 + 0.18 * Math.sin(time * particle.twinkle + particle.phase);
      const alpha = particle.alpha * flicker;
      ctx.fillStyle = particle.cool
        ? `rgba(186, 206, 224, ${alpha})`
        : `rgba(236, 238, 242, ${alpha})`;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  let pushX = 0;
  let pushY = 0;
  let lastMouseX = null;
  let lastMouseY = null;
  let lastTime = 0;
  let frameId = 0;

  function frame(now) {
    const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0;
    lastTime = now;
    if (dt) {
      pushX *= 0.94;
      pushY *= 0.94;
    }
    placeSky();
    const box = viewBox();
    layers.forEach((layer) => {
      layer.canvas.style.top = `${box.top}px`;
      layer.canvas.style.height = `${box.height}px`;
      fit(layer, box.width, box.height);
      draw(layer, reduced ? 0 : dt, now / 1000, pushX, pushY);
    });
    if (!reduced) frameId = requestAnimationFrame(frame);
  }

  frame(performance.now());
  document.addEventListener('visibilitychange', () => {
    if (reduced) return;
    if (document.hidden) {
      cancelAnimationFrame(frameId);
      frameId = 0;
      return;
    }
    lastTime = 0;
    frameId = requestAnimationFrame(frame);
  });

  if (!canTrack) return;

  window.addEventListener('pointermove', (event) => {
    if (event.pointerType && event.pointerType !== 'mouse') return;
    if (lastMouseX !== null) {
      const dx = event.clientX - lastMouseX;
      const dy = event.clientY - lastMouseY;
      pushX = Math.max(-36, Math.min(36, pushX - dx * 0.7));
      pushY = Math.max(-36, Math.min(36, pushY - dy * 0.7));
    }
    lastMouseX = event.clientX;
    lastMouseY = event.clientY;
  });
}

// ========== INIT ==========
document.addEventListener('DOMContentLoaded', async () => {
  await loadNav();
  setActiveNav();
  renderUpcomingShows('upcoming-shows');
  initNightSky();
  renderPosterWall('poster-wall');
  renderProjects('projects-list');
  renderMediaWall('media-wall');
  renderReleasesWall('releases-wall');
});
