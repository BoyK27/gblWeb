/** About Us section presenting GBL Tech Space's practical engineering focus. */
export default function AboutSection() {
  return (
    <section id="about" className="section-band about-section">
      <div className="section-inner about-grid">
        <div className="about-heading-col">
          <p className="eyebrow">ABOUT US</p>
          <h2 className="about-title">
            Technology that works in the real world.
          </h2>
        </div>

        <div className="about-copy-col">
          <p className="about-lead">
            We are a technology company based in Cameroon, working across
            software engineering, digital transformation, innovation, commerce
            and education.
          </p>
          <p className="about-body">
            Our focus is practical: build dependable systems, help teams adopt
            the right tools and make it easier for businesses to grow.
          </p>
        </div>
      </div>
    </section>
  );
}
