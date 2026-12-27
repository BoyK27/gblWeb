import { useCallback, useEffect, useRef, useState } from 'react';
import { PROJECTS } from '../data/siteContent';

/** Projects section with accessible scroll-snapping horizontal gallery. */
export default function ProjectsSection() {
  const trackRef = useRef(null);
  const slideRefs = useRef([]);
  const pendingStopRef = useRef(null);
  const settleTimerRef = useRef(null);
  const lastSettledIndexRef = useRef(0);
  const [announcement, setAnnouncement] = useState('');

  const getSnapStops = useCallback(() => {
    const track = trackRef.current;
    if (!track) return [0];

    const maxScrollLeft = Math.max(0, track.scrollWidth - track.clientWidth);
    const stops = [];

    for (let i = 0; i < PROJECTS.length; i += 1) {
      const card = slideRefs.current[i];
      if (!card) continue;
      const clamped = Math.min(card.offsetLeft, maxScrollLeft);
      if (stops.length === 0 || Math.abs(clamped - stops[stops.length - 1]) > 2) {
        stops.push(clamped);
      }
    }

    return stops.length > 0 ? stops : [0];
  }, []);

  const getNearestStopIndex = useCallback(
    (scrollLeft, stops) => {
      let bestIndex = 0;
      let bestDistance = Infinity;

      for (let i = 0; i < stops.length; i += 1) {
        const dist = Math.abs(stops[i] - scrollLeft);
        if (dist < bestDistance) {
          bestDistance = dist;
          bestIndex = i;
        }
      }

      return bestIndex;
    },
    [],
  );

  const handleSettle = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const stops = getSnapStops();
    const settledIndex = getNearestStopIndex(track.scrollLeft, stops);

    if (
      pendingStopRef.current !== null &&
      Math.abs(track.scrollLeft - stops[pendingStopRef.current]) > 4
    ) {
      return;
    }

    pendingStopRef.current = null;

    if (settledIndex !== lastSettledIndexRef.current) {
      lastSettledIndexRef.current = settledIndex;
      const activeProject = PROJECTS[settledIndex] || PROJECTS[0];
      setAnnouncement(
        `Showing project ${settledIndex + 1} of ${PROJECTS.length}: ${activeProject.title}`,
      );
    }
  }, [getNearestStopIndex, getSnapStops]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    const supportsScrollEnd = 'onscrollend' in window;

    const onScrollEnd = () => {
      handleSettle();
    };

    const onScroll = () => {
      if (supportsScrollEnd) return;
      clearTimeout(settleTimerRef.current);
      settleTimerRef.current = setTimeout(handleSettle, 140);
    };

    if (supportsScrollEnd) {
      track.addEventListener('scrollend', onScrollEnd);
    } else {
      track.addEventListener('scroll', onScroll, { passive: true });
    }

    return () => {
      clearTimeout(settleTimerRef.current);
      if (supportsScrollEnd) {
        track.removeEventListener('scrollend', onScrollEnd);
      } else {
        track.removeEventListener('scroll', onScroll);
      }
    };
  }, [handleSettle]);

  const scrollByStep = (direction) => {
    const track = trackRef.current;
    if (!track) return;

    const stops = getSnapStops();
    const currentIndex =
      pendingStopRef.current !== null
        ? pendingStopRef.current
        : getNearestStopIndex(track.scrollLeft, stops);

    const nextIndex = (currentIndex + direction + stops.length) % stops.length;
    pendingStopRef.current = nextIndex;

    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    track.scrollTo({
      left: stops[nextIndex],
      behavior: prefersReduced ? 'auto' : 'smooth',
    });

    if (prefersReduced) {
      handleSettle();
    }
  };

  return (
    <section id="projects" className="section-band projects-section">
      <div
        className="section-inner projects-inner"
        role="region"
        aria-roledescription="carousel"
        aria-labelledby="projects-heading"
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
              onClick={() => scrollByStep(-1)}
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              className="carousel-btn"
              aria-label="Next project"
              onClick={() => scrollByStep(1)}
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
        >
          {PROJECTS.map((project, index) => (
            <article
              key={project.id}
              ref={(el) => {
                slideRefs.current[index] = el;
              }}
              className="project-card"
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${PROJECTS.length}`}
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
          ))}
        </div>
      </div>
    </section>
  );
}
