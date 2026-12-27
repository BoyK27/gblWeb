/**
 * Eased vertical scroll matching Figma's ease-in-and-out 550ms scroll interactions
 * while honoring prefers-reduced-motion and accounting for the pinned header height.
 */
let activeAnimationId = null;

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function scrollToSection(sectionId, durationMs = 550) {
  if (activeAnimationId !== null) {
    cancelAnimationFrame(activeAnimationId);
    activeAnimationId = null;
  }

  let targetY = 0;

  if (sectionId !== 'top') {
    const target = document.getElementById(sectionId);
    if (!target) return;

    const header = document.querySelector('.site-header');
    const headerOffset = header ? header.getBoundingClientRect().height : 0;
    targetY = Math.max(
      0,
      window.scrollY + target.getBoundingClientRect().top - headerOffset,
    );
  }

  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || durationMs <= 0) {
    window.scrollTo({ top: targetY, behavior: 'auto' });
    return;
  }

  const startY = window.scrollY;
  const distance = targetY - startY;
  if (Math.abs(distance) < 1) return;

  let startTime = null;

  const step = (timestamp) => {
    if (startTime === null) startTime = timestamp;
    const elapsed = timestamp - startTime;
    const progress = Math.min(elapsed / durationMs, 1);
    const eased = easeInOutCubic(progress);

    window.scrollTo(0, startY + distance * eased);

    if (progress < 1) {
      activeAnimationId = requestAnimationFrame(step);
    } else {
      activeAnimationId = null;
    }
  };

  activeAnimationId = requestAnimationFrame(step);
}
