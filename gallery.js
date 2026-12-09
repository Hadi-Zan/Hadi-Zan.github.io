const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

for (const gallery of document.querySelectorAll('[data-gallery]')) {
  const controls = gallery.querySelector('[data-gallery-controls]');
  if (!controls) continue;

  const track = gallery.querySelector('.gallery-track');
  const buttons = [...controls.querySelectorAll('button')];
  const slides = [...track.children];

  function select(index) {
    buttons.forEach((button, position) => button.setAttribute('aria-pressed', String(position === index)));
  }

  function show(index, animate) {
    track.scrollTo({ left: slides[index].offsetLeft, behavior: animate && !reducedMotion.matches ? 'smooth' : 'instant' });
    select(index);
  }

  controls.hidden = false;
  gallery.classList.add('is-enhanced');

  buttons.forEach((button, index) => button.addEventListener('click', () => show(index, true)));
  track.addEventListener('scroll', () => select(Math.min(slides.length - 1, Math.round(track.scrollLeft / track.clientWidth))), { passive: true });

  controls.addEventListener('keydown', (event) => {
    const current = buttons.indexOf(event.target);
    if (current === -1) return;

    let next;
    switch (event.key) {
      case 'ArrowLeft': next = Math.max(0, current - 1); break;
      case 'ArrowRight': next = Math.min(buttons.length - 1, current + 1); break;
      case 'Home': next = 0; break;
      case 'End': next = buttons.length - 1; break;
      default: return;
    }

    event.preventDefault();
    show(next, false);
    buttons[next].focus({ preventScroll: true });
  });
}

function initializeViewer() {
  const viewer = document.querySelector('.image-viewer');
  if (!viewer?.showModal) return;

  const title = viewer.querySelector('#viewer-title');
  const canvas = viewer.querySelector('.viewer-canvas');
  const picture = viewer.querySelector('.viewer-image');
  const original = viewer.querySelector('.viewer-original');
  const position = viewer.querySelector('.viewer-position');
  const previous = viewer.querySelector('[data-viewer-previous]');
  const next = viewer.querySelector('[data-viewer-next]');
  const zoom = viewer.querySelector('[data-viewer-zoom]');
  let items = [];
  let index = 0;

  function fitImage() {
    canvas.classList.remove('is-zoomed');
    canvas.style.removeProperty('--zoom-width');
    canvas.scrollTo(0, 0);
    canvas.tabIndex = -1;
    zoom.textContent = 'Zoom in';
  }

  function show(offset) {
    index = (index + offset + items.length) % items.length;
    const item = items[index];
    fitImage();
    title.textContent = item.dataset.imageLabel;
    picture.alt = item.querySelector('img').alt;
    picture.src = item.href;
    original.href = item.href;
    position.textContent = items.length > 1 ? `${index + 1} of ${items.length}` : '';
    previous.hidden = next.hidden = items.length < 2;
  }

  for (const group of document.querySelectorAll('[data-image-group]')) {
    const images = [...group.querySelectorAll('a[data-image-label]')];
    group.addEventListener('click', (event) => {
      const link = event.target.closest('a[data-image-label]');
      if (!images.includes(link) || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;

      event.preventDefault();
      items = images;
      index = images.indexOf(link);
      show(0);
      link.focus({ preventScroll: true });
      viewer.showModal();
    });
  }

  previous.addEventListener('click', () => show(-1));
  next.addEventListener('click', () => show(1));
  zoom.addEventListener('click', () => {
    if (canvas.classList.contains('is-zoomed')) {
      fitImage();
      return;
    }

    const fitWidth = picture.getBoundingClientRect().width;
    if (fitWidth <= 0) return;
    canvas.style.setProperty('--zoom-width', `${Math.round(fitWidth * 2)}px`);
    canvas.classList.add('is-zoomed');
    canvas.tabIndex = 0;
    zoom.textContent = 'Fit image';
  });
  viewer.addEventListener('keydown', (event) => {
    if (event.target === canvas && canvas.classList.contains('is-zoomed')) return;
    if (items.length < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    show(event.key === 'ArrowLeft' ? -1 : 1);
  });
  viewer.addEventListener('click', (event) => {
    if (event.target !== viewer) return;
    const bounds = viewer.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close();
  });
}

initializeViewer();
