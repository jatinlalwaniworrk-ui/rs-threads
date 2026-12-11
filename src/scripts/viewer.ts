// Product page photo viewer: clicking a gallery tile opens it full screen.
// Arrows, arrow keys or a swipe move between photos; Esc, the close button or a click beside the photo closes it.

const dialog = document.querySelector<HTMLDialogElement>('[data-viewer]');

if (dialog) {
  const slides = [...dialog.querySelectorAll<HTMLElement>('[data-viewer-slide]')];
  const count = dialog.querySelector<HTMLElement>('[data-viewer-count]');
  let current = 0;

  const show = (index: number) => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.hidden = i !== current;
      const video = slide.querySelector('video');
      if (!video) return;
      if (i === current && dialog.open) video.play().catch(() => {});
      else video.pause();
    });
    if (count) {
      count.textContent = (count.dataset.template ?? '{n} / {total}')
        .replace('{n}', String(current + 1))
        .replace('{total}', String(slides.length));
    }
  };

  document.querySelectorAll<HTMLElement>('[data-viewer-open]').forEach((button) => {
    button.addEventListener('click', () => {
      dialog.showModal();
      show(Number(button.dataset.viewerOpen));
    });
  });

  // A swipe ends in a click on the same spot; ignore that click so it doesn't close the viewer.
  let swipeStart: number | null = null;
  let swiped = false;

  dialog.addEventListener('pointerdown', (event) => {
    swiped = false;
    swipeStart = event.pointerType === 'mouse' ? null : event.clientX;
  });
  dialog.addEventListener('pointerup', (event) => {
    if (swipeStart === null) return;
    const dx = event.clientX - swipeStart;
    swipeStart = null;
    if (Math.abs(dx) > 50 && slides.length > 1) {
      swiped = true;
      show(current + (dx < 0 ? 1 : -1));
    }
  });

  dialog.addEventListener('click', (event) => {
    if (swiped) { swiped = false; return; }
    const target = event.target as Element;
    const step = target.closest<HTMLElement>('[data-viewer-step]');
    if (step) { show(current + Number(step.dataset.viewerStep)); return; }
    // Close on the close button, or on the dark area around the photo (not on the photo or video itself).
    if (target.closest('[data-viewer-close]') || !target.closest('img, video, button')) dialog.close();
  });

  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });

  dialog.addEventListener('close', () => {
    dialog.querySelectorAll('video').forEach((video) => video.pause());
  });
}

// Gallery videos play on their own unless the visitor's device asks for reduced motion.
if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll<HTMLVideoElement>('.gallery video').forEach((video) => {
    video.removeAttribute('autoplay');
    video.pause();
  });
}
