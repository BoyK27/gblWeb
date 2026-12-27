import { INSIGHTS } from '../data/siteContent';

/** Insights editorial advice grid. */
export default function InsightsSection() {
  return (
    <section id="insights" className="section-band insights-section">
      <div className="section-inner insights-inner">
        <div className="insights-intro">
          <p className="eyebrow">INSIGHTS</p>
          <h2 className="insights-title">Practical technology advice</h2>
          <p className="insights-lead">
            Short reads for teams making decisions about technology.
          </p>
        </div>

        <ul className="insights-grid">
          {INSIGHTS.map((item) => (
            <li key={item.id}>
              <article className="insight-card">
                <p className="insight-card__tag">{item.category}</p>
                <h3 className="insight-card__title">{item.title}</h3>
                <p className="insight-card__body">{item.body}</p>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
