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

// Chaque canal reprend le titre et le lien d’une carte projet.
const radio = document.querySelector('.portfolio-radio');
const stations = [...document.querySelectorAll('#projets .project-card')];

if (radio && stations.length > 0) {
  const dial = radio.querySelector('#radio-dial');
  const channel = radio.querySelector('.radio-channel');
  const project = radio.querySelector('.radio-project');
  const link = radio.querySelector('.radio-link');
  dial.max = stations.length;

  const tuneRadio = () => {
    const station = stations[dial.valueAsNumber - 1];
    const title = station.querySelector('h3').textContent.trim();
    channel.textContent = `Canal ${dial.value} / ${stations.length}`;
    project.textContent = title;
    link.href = station.querySelector('a').href;
    dial.setAttribute('aria-valuetext', `Canal ${dial.value}, ${title}`);
  };

  dial.addEventListener('input', tuneRadio);
  tuneRadio();
  radio.hidden = false;
}
