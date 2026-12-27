/** Client feedback placeholder section. */
export default function TestimonialsSection() {
  return (
    <section id="testimonials" className="section-band testimonials-section">
      <div className="section-inner testimonials-layout">
        <div className="testimonials-heading">
          <p className="eyebrow">CLIENT FEEDBACK</p>
          <h2 className="testimonials-title">Client testimonials</h2>
        </div>

        <div className="testimonial-card">
          <p className="testimonial-card__quote" aria-hidden="true">
            “
          </p>
          <div className="testimonial-card__body">
            <h3 className="testimonial-card__title">Testimonials pending</h3>
            <p className="testimonial-card__text">
              Client feedback will be featured here once approved for
              publication.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
