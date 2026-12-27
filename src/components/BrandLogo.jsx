import logoDarkB from '../assets/figma/logo-dark-b.svg';
import logoDarkG from '../assets/figma/logo-dark-g.svg';
import logoDarkL from '../assets/figma/logo-dark-l.svg';
import logoLightB from '../assets/figma/logo-light-b.svg';
import logoLightG from '../assets/figma/logo-light-g.svg';
import logoLightL from '../assets/figma/logo-light-l.svg';
import logoLightMobileB from '../assets/figma/logo-light-mobile-b.svg';
import logoLightMobileG from '../assets/figma/logo-light-mobile-g.svg';
import logoLightMobileL from '../assets/figma/logo-light-mobile-l.svg';

/** Renders the GBL Tech Space lettermark and wordmark for light or dark surfaces. */
export default function BrandLogo({ variant = 'light', compactMobile = false }) {
  const isDark = variant === 'dark';

  const gDesktop = isDark ? logoDarkG : logoLightG;
  const bDesktop = isDark ? logoDarkB : logoLightB;
  const lDesktop = isDark ? logoDarkL : logoLightL;

  const gMobile = isDark || !compactMobile ? gDesktop : logoLightMobileG;
  const bMobile = isDark || !compactMobile ? bDesktop : logoLightMobileB;
  const lMobile = isDark || !compactMobile ? lDesktop : logoLightMobileL;

  const classes = [
    'brand-logo',
    isDark ? 'brand-logo--dark' : '',
    compactMobile ? 'brand-logo--compact-mobile' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={classes}>
      <span className="brand-logo__mark" aria-hidden="true">
        <span className="brand-logo__letter brand-logo__letter--g">
          <picture>
            {compactMobile && !isDark ? (
              <source media="(min-width: 48rem)" srcSet={gDesktop} />
            ) : null}
            <img src={gMobile} alt="" />
          </picture>
        </span>
        <span className="brand-logo__letter brand-logo__letter--b">
          <picture>
            {compactMobile && !isDark ? (
              <source media="(min-width: 48rem)" srcSet={bDesktop} />
            ) : null}
            <img src={bMobile} alt="" />
          </picture>
        </span>
        <span className="brand-logo__letter brand-logo__letter--l">
          <picture>
            {compactMobile && !isDark ? (
              <source media="(min-width: 48rem)" srcSet={lDesktop} />
            ) : null}
            <img src={lMobile} alt="" />
          </picture>
        </span>
      </span>
      <span className="brand-logo__wordmark">
        <span className="visually-hidden">GBL </span>TECH SPACE
      </span>
    </span>
  );
}
