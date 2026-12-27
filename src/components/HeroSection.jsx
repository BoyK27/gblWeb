import { scrollToSection } from '../utils/scrollToSection';
import HeroArchitecture3D from './HeroArchitecture3D';

/** Hero section with headline, primary actions, and interactive 3D architecture visual. */
export default function HeroSection() {
  const handleScroll = (event, targetId) => {
    event.preventDefault();
    scrollToSection(targetId, 550);
  };

  return (
    <section id="home" className="section-band hero-section">
      <div className="section-inner hero-inner">
        <div className="hero-composition">
          <div className="hero-message">
            <h1 className="hero-title">
              Building Technology,
              <span className="hero-title-accent">Creating Possibilities</span>
            </h1>
            <p className="hero-lead">
              GBL TECH SPACE builds software, modernises IT and helps
              organisations put technology to work across Africa and beyond.
            </p>
            <div className="hero-actions">
              <a
                href="#services"
                className="btn btn--primary"
                onClick={(event) => handleScroll(event, 'services')}
              >
                Explore services
              </a>
              <a
                href="#contact"
                className="btn btn--outline"
                onClick={(event) => handleScroll(event, 'contact')}
              >
                Work with us <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>

          <HeroArchitecture3D />
        </div>

        <div className="hero-positioning">
          <p>BUILT FOR AFRICA AND BEYOND</p>
        </div>
      </div>
    </section>
  );
}
