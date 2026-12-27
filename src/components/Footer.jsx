import { FOOTER_LINKS } from '../data/siteContent';
import { scrollToSection } from '../utils/scrollToSection';
import BrandLogo from './BrandLogo';

/** Site footer with brand signature, quick navigation, and back-to-top link. */
export default function Footer() {
  const handleScroll = (event, targetId, duration = 550) => {
    event.preventDefault();
    scrollToSection(targetId, duration);
  };

  return (
    <footer className="section-band site-footer">
      <div className="section-inner footer-inner">
        <div className="footer-nav-row">
          <div className="footer-signature">
            <BrandLogo variant="dark" />
            <p className="footer-tagline">
              Building Technology. Creating Possibilities.
            </p>
          </div>

          <nav aria-label="Footer">
            <ul className="footer-links">
              {FOOTER_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    className="footer-link"
                    onClick={(event) => handleScroll(event, link.id, 550)}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="footer-rule" aria-hidden="true" />

        <div className="footer-baseline">
          <p className="footer-copy">© GBL TECH SPACE</p>
          <a
            href="#top"
            className="footer-top-link"
            onClick={(event) => handleScroll(event, 'top', 500)}
          >
            Back to top <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
