/* =========================================================
   PORTFOLIO DIANE LANAU
   JavaScript simple et commenté
   Fonctions : menu mobile, animations au scroll, retour en haut,
   lightbox de galerie pour la page projet.
========================================================= */

const burger = document.querySelector('.burger');
const navLinks = document.querySelector('.nav-links');
const backToTop = document.querySelector('.back-to-top');
const revealElements = document.querySelectorAll('.reveal');
const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}

if (!window.location.hash) {
  window.addEventListener('load', () => {
    window.scrollTo(0, 0);
  });
}

// =========================
// MENU BURGER MOBILE
// =========================
if (burger && navLinks) {
  burger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    burger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  // Ferme le menu mobile quand on clique sur un lien.
  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
    });
  });
}

// =========================
// ANIMATIONS AU SCROLL
// =========================
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

revealElements.forEach((element) => revealObserver.observe(element));

// =========================
// BOUTON RETOUR EN HAUT
// =========================
window.addEventListener('scroll', () => {
  if (!backToTop) return;

  if (window.scrollY > 450) {
    backToTop.classList.add('visible');
  } else {
    backToTop.classList.remove('visible');
  }
});

if (backToTop) {
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// =========================
// LIEN ACTIF DANS LE MENU
// =========================
const sections = [...document.querySelectorAll('main section[id]')];

const activeLinkObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navAnchors.forEach((link) => link.classList.remove('active'));
        const activeLink = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
        if (activeLink) activeLink.classList.add('active');
      }
    });
  },
  { threshold: 0.45 }
);

sections.forEach((section) => activeLinkObserver.observe(section));

// Défilement indépendant pour chaque galerie.
document.querySelectorAll('.project-gallery').forEach((gallery) => {
  const track = gallery.querySelector('.project-gallery-track');
  const slides = [...track.children];
  const controls = document.createElement('div');
  controls.className = 'project-gallery-controls';
  controls.innerHTML = `
    <button type="button" aria-label="Image précédente">←</button>
    <span aria-live="polite"></span>
    <button type="button" aria-label="Image suivante">→</button>
  `;
  gallery.appendChild(controls);

  const [previous, counter, next] = controls.children;
  const slideOffset = (slide) => slide.offsetLeft - slides[0].offsetLeft;
  const currentIndex = () => slides.findLastIndex(
    (slide) => slideOffset(slide) <= track.scrollLeft + track.clientWidth / 2
  );

  const updateControls = () => {
    const index = currentIndex();
    const position = `${index + 1} / ${slides.length}`;
    if (counter.textContent !== position) counter.textContent = position;
    previous.setAttribute('aria-disabled', String(index === 0));
    next.setAttribute('aria-disabled', String(index === slides.length - 1));
  };

  const move = (direction) => {
    const target = slides[currentIndex() + direction];
    if (!target) return;
    track.scrollTo({
      left: slideOffset(target),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
  };

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('scroll', updateControls, { passive: true });
  new ResizeObserver(updateControls).observe(track);
  updateControls();
});

// Agrandissement des photos.
const galleryItems = document.querySelectorAll('.gallery-item, .photo-slot');

if (galleryItems.length > 0) {
  const lightbox = document.createElement('dialog');
  lightbox.className = 'lightbox';
  lightbox.setAttribute('aria-label', 'Image agrandie');
  lightbox.innerHTML = `
    <button type="button" class="lightbox-close" aria-label="Fermer l'image agrandie" autofocus>×</button>
    <div class="lightbox-content">
      <img alt="" />
      <p class="lightbox-caption"></p>
    </div>
  `;
  document.body.appendChild(lightbox);

  const lightboxImage = lightbox.querySelector('img');
  const lightboxCaption = lightbox.querySelector('.lightbox-caption');

  galleryItems.forEach((item) => {
    const img = item.querySelector('img');
    const caption = item.querySelector('span, figcaption')?.textContent || img.alt;
    item.setAttribute('aria-label', `Agrandir : ${caption}`);

    if (item.tagName === 'FIGURE') {
      item.tabIndex = 0;
      item.setAttribute('role', 'button');
      item.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          item.click();
        }
      });
    }

    item.addEventListener('click', () => {
      lightboxImage.src = img.src;
      lightboxImage.alt = img.alt;
      lightboxCaption.textContent = caption;
      lightbox.showModal();
    });
  });

  lightbox.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) lightbox.close();
  });
}

// La molette sélectionne une carte projet à chaque cran.
const radio = document.querySelector('.portfolio-radio');
const stations = [...document.querySelectorAll('#projets .project-card')];

if (radio && stations.length > 0) {
  const cabinet = radio.querySelector('.radio-cabinet');
  const tuner = radio.querySelector('.radio-tuner');
  const channel = radio.querySelector('.radio-channel');
  const project = radio.querySelector('.radio-project');
  const link = radio.querySelector('.radio-link');
  const firstAngle = -120;
  const sweep = 240;
  const lastStation = stations.length - 1;
  let stationIndex = -1;
  let dialAngle = firstAngle;
  let drag;
  let moved = false;

  const tune = (angle) => {
    dialAngle = Math.min(firstAngle + sweep, Math.max(firstAngle, angle));
    const progress = (dialAngle - firstAngle) / sweep;
    cabinet.style.setProperty('--dial-angle', `${dialAngle}deg`);
    cabinet.style.setProperty('--tuning-position', `${progress * 100}%`);

    const index = Math.round(progress * lastStation);
    if (stationIndex === index) return;
    stationIndex = index;
    const station = stations[index];
    const title = station.querySelector('h3').textContent.trim();
    channel.textContent = `Canal ${index + 1} / ${stations.length}`;
    project.textContent = title;
    link.href = station.querySelector('a').href;
    link.setAttribute('aria-label', `Ouvrir le projet ${title}`);
  };

  const selectStation = (index) => {
    tune(firstAngle + sweep * index / Math.max(1, lastStation));
  };

  const pointerAngle = (event, center) => Math.atan2(
    event.clientY - center.y, event.clientX - center.x
  ) * 180 / Math.PI;

  tuner.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || drag) return;
    const box = tuner.getBoundingClientRect();
    const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    drag = { id: event.pointerId, center, angle: pointerAngle(event, center) };
    moved = false;
    tuner.setPointerCapture(event.pointerId);
  });

  tuner.addEventListener('pointermove', (event) => {
    if (drag?.id !== event.pointerId) return;
    const angle = pointerAngle(event, drag.center);
    const delta = (angle - drag.angle + 540) % 360 - 180;
    if (!moved && Math.abs(delta) < 6) return;
    moved = true;
    drag.angle = angle;
    tune(dialAngle + delta);
  });

  tuner.addEventListener('lostpointercapture', () => {
    if (moved) selectStation(stationIndex);
    drag = undefined;
  });

  tuner.addEventListener('click', (event) => {
    if (moved && event.detail > 0) return;
    selectStation((stationIndex + 1) % stations.length);
  });

  tuner.addEventListener('keydown', (event) => {
    const offsets = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };
    const offset = offsets[event.key];
    if (!offset) return;
    event.preventDefault();
    selectStation(Math.min(lastStation, Math.max(0, stationIndex + offset)));
  });

  selectStation(0);
  radio.hidden = false;
}

const rocketLink = document.querySelector('.mission-rocket');
const flightButton = document.querySelector('.rocket-toggle');

if (rocketLink && flightButton) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const setFlight = (running) => {
    rocketLink.dataset.flight = running ? 'running' : 'paused';
    flightButton.textContent = running ? 'Mettre la fusée en pause' : 'Lancer la fusée';
  };

  setFlight(!reducedMotion.matches);
  flightButton.hidden = false;
  flightButton.addEventListener('click', () => setFlight(rocketLink.dataset.flight !== 'running'));
  reducedMotion.addEventListener('change', (event) => setFlight(!event.matches));
}
