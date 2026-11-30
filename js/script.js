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
        ? `<a href="${show.ticketLink}" class="btn-tickets" target="_blank" rel="noopener">More info</a>`
        : `<span class="btn-tickets disabled">More info</span>`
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

// ========== INIT ==========
document.addEventListener('DOMContentLoaded', async () => {
  await loadNav();
  setActiveNav();
  renderUpcomingShows('upcoming-shows');
  renderPosterWall('poster-wall');
  renderProjects('projects-list');
  renderMediaWall('media-wall');
  renderReleasesWall('releases-wall');
});
