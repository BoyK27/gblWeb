import { SERVICES } from '../data/siteContent';
import { scrollToSection } from '../utils/scrollToSection';

/** Dark Services index listing the five core capabilities. */
export default function ServicesSection() {
  const handleContactClick = (event) => {
    event.preventDefault();
    scrollToSection('contact', 550);
  };

  return (
    <section id="services" className="section-band services-section">
      <div className="section-inner services-inner">
        <div className="services-intro">
          <p className="eyebrow eyebrow--dark services-eyebrow">SERVICES</p>
          <h2 className="services-title">From software to skills</h2>
          <p className="services-lead">
            Five capabilities to help organisations build, modernise and grow.
          </p>
        </div>

        <ul className="services-list">
          {SERVICES.map((service) => (
            <li key={service.id} className="service-row">
              <h3 className="service-row__title">{service.title}</h3>
              <p className="service-row__desc">{service.description}</p>
            </li>
          ))}
        </ul>

        <a
          href="#contact"
          className="btn btn--mint"
          onClick={handleContactClick}
        >
          Discuss your project <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
