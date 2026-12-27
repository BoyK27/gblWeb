import { STORE_CATEGORIES } from '../data/siteContent';
import { scrollToSection } from '../utils/scrollToSection';

/** GBL Store hardware, infrastructure, and licensing procurement section. */
export default function StoreSection() {
  const handleProcurementClick = (event) => {
    event.preventDefault();
    scrollToSection('contact', 550);
  };

  return (
    <section id="store" className="section-band store-section">
      <div className="section-inner store-inner">
        <div className="store-overview">
          <div className="store-intro">
            <p className="eyebrow">GBL STORE</p>
            <h2 className="store-title">Technology for the way you work</h2>
            <p className="store-lead">
              Source the hardware and software your organisation needs, with
              guidance on what fits your budget and setup.
            </p>
          </div>

          <a
            href="#contact"
            className="btn btn--primary btn--compact"
            onClick={handleProcurementClick}
          >
            Ask about procurement <span aria-hidden="true">↗</span>
          </a>
        </div>

        <ul className="store-grid">
          {STORE_CATEGORIES.map((category) => (
            <li key={category.id} className="store-card">
              <h3 className="store-card__title">{category.title}</h3>
              <p className="store-card__desc">{category.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
