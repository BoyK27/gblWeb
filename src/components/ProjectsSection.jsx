import { useCallback, useEffect, useRef, useState } from 'react';
import { PROJECTS } from '../data/siteContent';

const AUTO_SLIDE_INTERVAL_MS = 3500;
const SLIDE_DURATION_MS = 720;

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Projects section with continuous auto-sliding, scroll-snapping horizontal gallery. */
export default function ProjectsSection() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const slideRefs = useRef([]);
  const rafRef = useRef(null);
  const timerRef = useRef(null);
  const settleTimerRef = useRef(null);
  const isAnimatingRef = useRef(false);
  const pendingStepRef = useRef(null);
  const manualCooldownUntilRef = useRef(0);

  const [isFocusWithin, setIsFocusWithin] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [isPageVisible, setIsPageVisible] = useState(
    () => typeof document === 'undefined' || !document.hidden,
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [announcement, setAnnouncement] = useState('');

  const totalProjects = PROJECTS.length;

  const getTrackMetrics = useCallback(() => {
    const track = trackRef.current;
    const first = slideRefs.current[0];
    const second = slideRefs.current[1];
    const cloneStart = slideRefs.current[totalProjects];
    if (!track || !first || !second || !cloneStart) return null;

    const step = second.offsetLeft - first.offsetLeft;
    const loopWidth = cloneStart.offsetLeft - first.offsetLeft;
    if (step <= 0 || loopWidth <= 0) return null;

    return { track, step, loopWidth };
  }, [totalProjects]);

  const cancelActiveAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    isAnimatingRef.current = false;
    pendingStepRef.current = null;
    const track = trackRef.current;
    if (track) {
      delete track.dataset.animating;
    }
  }, []);

  const normalizeWrapIfNeeded = useCallback(() => {
    const metrics = getTrackMetrics();
    if (!metrics) return;
    const { track, loopWidth } = metrics;

    if (track.scrollLeft >= loopWidth - 2) {
      track.dataset.animating = 'true';
      track.scrollLeft -= loopWidth;
      requestAnimationFrame(() => {
        if (!isAnimatingRef.current && trackRef.current) {
          delete trackRef.current.dataset.animating;
        }
      });
    }
  }, [getTrackMetrics]);

  const slideByStep = useCallback(
    (direction, { userInitiated = false } = {}) => {
      const metrics = getTrackMetrics();
      if (!metrics) return;
      const { track, step, loopWidth } = metrics;

      let baseSlot;
      if (isAnimatingRef.current && pendingStepRef.current !== null) {
        baseSlot = pendingStepRef.current;
        cancelActiveAnimation();
      } else {
        baseSlot = Math.round(track.scrollLeft / step);
      }

      if (prefersReducedMotion) {
        const nextLogical =
          (((baseSlot + direction) % totalProjects) + totalProjects) %
          totalProjects;
        track.dataset.animating = 'true';
        track.scrollLeft = nextLogical * step;
        requestAnimationFrame(() => {
          if (trackRef.current) {
            delete trackRef.current.dataset.animating;
          }
        });
        if (userInitiated) {
          const project = PROJECTS[nextLogical];
          setAnnouncement(
            `Showing project ${nextLogical + 1} of ${totalProjects}: ${project.title}`,
          );
        }
        return;
      }

      track.dataset.animating = 'true';

      let startLeft = track.scrollLeft;
      let startSlot = baseSlot;

      if (direction > 0 && startLeft >= loopWidth - 2) {
        startLeft -= loopWidth;
        track.scrollLeft = startLeft;
        startSlot -= totalProjects;
      } else if (direction < 0 && startLeft <= 2) {
        startLeft += loopWidth;
        track.scrollLeft = startLeft;
        startSlot += totalProjects;
      }

      const targetSlot = startSlot + direction;
      const targetLeft = targetSlot * step;
      pendingStepRef.current = targetSlot;
      isAnimatingRef.current = true;

      let startTime = null;

      const animateFrame = (timestamp) => {
        if (startTime === null) startTime = timestamp;
        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / SLIDE_DURATION_MS, 1);
        const eased = easeInOutCubic(progress);

        track.scrollLeft = startLeft + (targetLeft - startLeft) * eased;

        if (progress < 1) {
          rafRef.current = requestAnimationFrame(animateFrame);
          return;
        }

        rafRef.current = null;
        isAnimatingRef.current = false;
        pendingStepRef.current = null;

        let finalLeft = targetLeft;
        if (finalLeft >= loopWidth - 1) {
          finalLeft -= loopWidth;
        } else if (finalLeft < 0) {
          finalLeft += loopWidth;
        }
        track.scrollLeft = finalLeft;

        requestAnimationFrame(() => {
          if (!isAnimatingRef.current && trackRef.current) {
            delete trackRef.current.dataset.animating;
          }
        });

        if (userInitiated) {
          const logicalIndex =
            ((Math.round(finalLeft / step) % totalProjects) + totalProjects) %
            totalProjects;
          const project = PROJECTS[logicalIndex];
          setAnnouncement(
            `Showing project ${logicalIndex + 1} of ${totalProjects}: ${project.title}`,
          );
        }
      };

      rafRef.current = requestAnimationFrame(animateFrame);
    },
    [
      cancelActiveAnimation,
      getTrackMetrics,
      prefersReducedMotion,
      totalProjects,
    ],
  );

  // Respect prefers-reduced-motion changes dynamically
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return undefined;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event) => setPrefersReducedMotion(event.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  // Pause auto-slide when off-screen (battery & CPU friendly)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.15 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Pause auto-slide when tab is hidden
  useEffect(() => {
    const onVisibility = () => setIsPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Normalize wrap point after manual touch/trackpad scroll settles
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    const supportsScrollEnd = 'onscrollend' in window;

    const onSettle = () => {
      if (isAnimatingRef.current) return;
      normalizeWrapIfNeeded();
    };

    const onScroll = () => {
      if (supportsScrollEnd || isAnimatingRef.current) return;
      clearTimeout(settleTimerRef.current);
      settleTimerRef.current = setTimeout(onSettle, 160);
    };

    if (supportsScrollEnd) {
      track.addEventListener('scrollend', onSettle);
    } else {
      track.addEventListener('scroll', onScroll, { passive: true });
    }

    return () => {
      clearTimeout(settleTimerRef.current);
      if (supportsScrollEnd) {
        track.removeEventListener('scrollend', onSettle);
      } else {
        track.removeEventListener('scroll', onScroll);
      }
    };
  }, [normalizeWrapIfNeeded]);

  // Continuous auto-slide scheduler
  const autoSlideActive =
    !isFocusWithin &&
    isInView &&
    isPageVisible &&
    !prefersReducedMotion;

  useEffect(() => {
    if (!autoSlideActive) {
      clearInterval(timerRef.current);
      return undefined;
    }

    timerRef.current = setInterval(() => {
      if (Date.now() < manualCooldownUntilRef.current) return;
      slideByStep(1, { userInitiated: false });
    }, AUTO_SLIDE_INTERVAL_MS);

    return () => clearInterval(timerRef.current);
  }, [autoSlideActive, slideByStep]);

  useEffect(() => cancelActiveAnimation, [cancelActiveAnimation]);

  const handleManualStep = (direction) => {
    manualCooldownUntilRef.current = Date.now() + AUTO_SLIDE_INTERVAL_MS;
    slideByStep(direction, { userInitiated: true });
  };

  const handleManualScrollIntent = () => {
    manualCooldownUntilRef.current = Date.now() + AUTO_SLIDE_INTERVAL_MS;
    if (isAnimatingRef.current) {
      cancelActiveAnimation();
    }
  };

  const handleRegionBlur = (event) => {
    if (
      event.relatedTarget &&
      event.currentTarget.contains(event.relatedTarget)
    ) {
      return;
    }
    setIsFocusWithin(false);
  };

  const renderCard = (project, index, isClone = false) => (
    <article
      key={isClone ? `${project.id}-clone` : project.id}
      ref={(el) => {
        const slot = isClone ? totalProjects + index : index;
        slideRefs.current[slot] = el;
      }}
      className="project-card"
      role={isClone ? undefined : 'group'}
      aria-roledescription={isClone ? undefined : 'slide'}
      aria-label={isClone ? undefined : `${index + 1} of ${totalProjects}`}
      aria-hidden={isClone ? 'true' : undefined}
    >
      <div
        className={`project-card__media project-card__media--${project.mediaVariant}`}
        aria-hidden="true"
      >
        <div className="project-card__picture">
          <picture>
            <source
              media="(min-width: 64rem)"
              srcSet={project.diagrams.desktop}
            />
            <source
              media="(min-width: 48rem)"
              srcSet={project.diagrams.tablet}
            />
            <img src={project.diagrams.mobile} alt="" />
          </picture>
        </div>
      </div>

      <div className="project-card__summary">
        <p className="project-card__tag">{project.category}</p>
        <h3 className="project-card__title">{project.title}</h3>
        <p className="project-card__desc">{project.description}</p>
      </div>
    </article>
  );

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="section-band projects-section"
    >
      <div
        className="section-inner projects-inner"
        role="region"
        aria-roledescription="carousel"
        aria-labelledby="projects-heading"
        onFocus={(event) => {
          if (event.target.matches?.(':focus-visible')) {
            setIsFocusWithin(true);
          }
        }}
        onBlur={handleRegionBlur}
      >
        <div className="projects-header">
          <div className="projects-intro">
            <p className="eyebrow projects-eyebrow">PROJECTS</p>
            <h2 id="projects-heading" className="projects-title">
              What we can build
            </h2>
            <p className="projects-lead">
              Concept projects in engineering, digital transformation, and
              education.
            </p>
          </div>

          <div className="projects-controls">
            <button
              type="button"
              className="carousel-btn"
              aria-label="Previous project"
              onClick={() => handleManualStep(-1)}
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              className="carousel-btn"
              aria-label="Next project"
              onClick={() => handleManualStep(1)}
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>

        <p className="visually-hidden" role="status" aria-live="polite">
          {announcement}
        </p>

        <div
          ref={trackRef}
          className="projects-track"
          tabIndex={0}
          role="group"
          aria-label="Project slides"
          onPointerDown={handleManualScrollIntent}
          onWheel={handleManualScrollIntent}
          onKeyDown={handleManualScrollIntent}
        >
          {PROJECTS.map((project, index) => renderCard(project, index, false))}
          {PROJECTS.map((project, index) => renderCard(project, index, true))}
        </div>
      </div>
    </section>
  );
}
