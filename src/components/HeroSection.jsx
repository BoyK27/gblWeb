import heroArchDesktop from "../assets/figma/hero-architecture-desktop.svg";
import heroArchMobile from "../assets/figma/hero-architecture-mobile.svg";
import heroArchTablet from "../assets/figma/hero-architecture-tablet.svg";
import { scrollToSection } from "../utils/scrollToSection";

/** Hero section with headline, primary actions, and systems architecture visual. */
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
              Building Technology.
              <span className="hero-title-accent">Creating Possibilities.</span>
            </h1>
            <p className="hero-lead">
              GBL TECH SPACE builds software, modernises IT and helps
              organisations put technology to work across Africa and beyond.
            </p>
            <div className="hero-actions">
              <a
                href="#services"
                className="btn btn--primary"
                onClick={(event) => handleScroll(event, "services")}
              >
                Explore services
              </a>
              <a
                href="#contact"
                className="btn btn--outline"
                onClick={(event) => handleScroll(event, "contact")}
              >
                Work with us <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>

          <div
            className="hero-diagram"
            role="img"
            aria-label="System architecture diagram highlighting engineering, infrastructure, and scale"
          >
            <div className="hero-diagram__media" aria-hidden="true">
              <picture>
                <source media="(min-width: 64rem)" srcSet={heroArchDesktop} />
                <source media="(min-width: 48rem)" srcSet={heroArchTablet} />
                <img src={heroArchMobile} alt="" />
              </picture>
            </div>
            <p className="hero-diagram__label-top" aria-hidden="true">
              SYSTEM ARCHITECTURE
            </p>
            <p className="hero-diagram__label-bottom" aria-hidden="true">
              {"ENGINEERING  /  INFRASTRUCTURE  /  SCALE"}
            </p>
          </div>
        </div>

        <div className="hero-positioning">
          <p>BUILT FOR AFRICA AND BEYOND</p>
        </div>
      </div>
    </section>
  );
}
