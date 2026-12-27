import { useEffect, useRef, useState } from 'react';

const VERTICAL_GRID_LINES = [
  12.52, 39.6467, 66.7733, 93.9, 121.027, 148.153, 175.28, 202.407, 229.533,
  256.66, 283.787, 310.913, 338.04, 365.167, 392.293, 419.42, 446.547, 473.673,
  500.8, 527.927, 555.053, 582.18, 609.307,
];

const HORIZONTAL_GRID_LINES = [
  12.52, 39.6467, 66.7733, 93.9, 121.027, 148.153, 175.28, 202.407, 229.533,
  256.66, 283.787, 310.913, 338.04, 365.167, 392.293, 419.42, 446.547, 473.673,
];

const CIRCUIT_BRANCHES = [
  {
    id: 'branch-nw',
    d: 'M33.3867 115.81H148.153L199.277 155.457',
    node: { x: 30.2567, y: 112.68 },
    delay: '0s',
  },
  {
    id: 'branch-ne',
    d: 'M544.62 112.68H489.323L435.07 161.717',
    node: { x: 541.49, y: 109.55 },
    delay: '1.1s',
  },
  {
    id: 'branch-sw',
    d: 'M86.5967 390.207H165.89L235.793 344.3',
    node: { x: 83.4667, y: 387.077 },
    delay: '2.2s',
  },
  {
    id: 'branch-se',
    d: 'M580.093 302.567H515.407L451.763 256.66',
    node: { x: 576.963, y: 299.437 },
    delay: '3.3s',
  },
];

const TOP_SURFACE_GRID = [
  'M154.152 133.025L335.692 212.318M154.152 152.848L335.692 73.555',
  'M176.845 123.113L358.385 202.407M176.845 162.76L358.385 83.4667',
  'M199.538 113.202L381.077 192.495M199.538 172.672L381.077 93.3783',
  'M222.23 103.29L403.77 182.583M222.23 182.583L403.77 103.29',
  'M244.923 93.3783L426.462 172.672M244.923 192.495L426.462 113.202',
  'M267.615 83.4667L449.155 162.76M267.615 202.407L449.155 123.113',
  'M290.307 73.555L471.847 152.848M290.307 212.318L471.847 133.025',
];

const GRID_SVG_PATH = [
  ...VERTICAL_GRID_LINES.map((x) => `M${x} 0V492.453`),
  ...HORIZONTAL_GRID_LINES.map((y) => `M0 ${y}H626`),
].join('');

/**
 * Interactive 3D isometric stack built from the exact Figma hero architecture
 * layers, separating grid, infrastructure, platform, engineering, and core jewel
 * across true CSS 3D Z planes with pointer parallax and telemetry signal pulses.
 */
export default function HeroArchitecture3D() {
  const containerRef = useRef(null);
  const stageRef = useRef(null);
  const rafRef = useRef(null);
  const targetTiltRef = useRef({ rx: 0, ry: 0 });
  const currentTiltRef = useRef({ rx: 0, ry: 0 });

  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(
    () => typeof document === 'undefined' || !document.hidden,
  );
  const [isHovered, setIsHovered] = useState(false);
  const [isInspected, setIsInspected] = useState(false);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { threshold: 0.05 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVisibilityChange = () => {
      setPageVisible(!document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () =>
      document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      stage.style.setProperty('--tilt-rx', '0deg');
      stage.style.setProperty('--tilt-ry', '0deg');
      return undefined;
    }

    let running = false;

    const tick = () => {
      const curr = currentTiltRef.current;
      const target = targetTiltRef.current;

      curr.rx += (target.rx - curr.rx) * 0.12;
      curr.ry += (target.ry - curr.ry) * 0.12;

      stage.style.setProperty('--tilt-rx', `${curr.rx.toFixed(3)}deg`);
      stage.style.setProperty('--tilt-ry', `${curr.ry.toFixed(3)}deg`);

      const stillMoving =
        Math.abs(target.rx - curr.rx) > 0.02 ||
        Math.abs(target.ry - curr.ry) > 0.02;

      if (stillMoving) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        curr.rx = target.rx;
        curr.ry = target.ry;
        stage.style.setProperty('--tilt-rx', `${curr.rx.toFixed(3)}deg`);
        stage.style.setProperty('--tilt-ry', `${curr.ry.toFixed(3)}deg`);
        running = false;
        rafRef.current = null;
      }
    };

    const scheduleTick = () => {
      if (!running) {
        running = true;
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    const container = containerRef.current;
    if (!container) return undefined;

    const onPointerMove = (event) => {
      if (event.pointerType === 'touch') return;
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      targetTiltRef.current = {
        rx: -ny * 10,
        ry: nx * 12,
      };
      scheduleTick();
    };

    const onPointerLeave = () => {
      targetTiltRef.current = { rx: 0, ry: 0 };
      scheduleTick();
    };

    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerleave', onPointerLeave);

    return () => {
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const isPaused = !inView || !pageVisible;
  const isExpanded = isHovered || isInspected;

  return (
    <div
      ref={containerRef}
      className="hero-diagram"
      role="img"
      aria-label="Interactive 3D system architecture diagram highlighting engineering, infrastructure, and scale"
      data-paused={isPaused ? 'true' : 'false'}
      data-expanded={isExpanded ? 'true' : 'false'}
      onPointerEnter={(event) => {
        if (event.pointerType !== 'touch') setIsHovered(true);
      }}
      onPointerLeave={() => setIsHovered(false)}
      onPointerDown={(event) => {
        if (event.pointerType === 'touch') {
          setIsInspected((prev) => !prev);
        }
      }}
    >
      <div className="hero-diagram__media" aria-hidden="true">
        <div className="hero-arch-scene">
          <div ref={stageRef} className="hero-arch-stage">
            <div className="hero-arch-drift">
              {/* Plane 0: Architectural floor grid, telemetry circuit traces, and anchor nodes */}
            <div className="hero-arch-plane hero-arch-plane--grid">
              <svg
                className="hero-arch-svg"
                viewBox="0 0 626 492.453"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d={GRID_SVG_PATH}
                  stroke="#1A3946"
                  vectorEffect="non-scaling-stroke"
                />

                {/* Isometric drop aura beneath bottom layer */}
                <path
                  className="hero-arch-shadow"
                  d="M131.46 312L313 232.7L494.54 312L313 391.3L131.46 312Z"
                  fill="#041118"
                />

                {CIRCUIT_BRANCHES.map((branch) => (
                  <g key={branch.id}>
                    <path
                      d={branch.d}
                      stroke="#487C84"
                      strokeDasharray="4.5 4.5"
                      vectorEffect="non-scaling-stroke"
                    />
                    <path
                      className="hero-arch-pulse"
                      style={{ '--pulse-delay': branch.delay }}
                      d={branch.d}
                      stroke="#80E3CC"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      pathLength="100"
                      vectorEffect="non-scaling-stroke"
                    />
                    <rect
                      className="hero-arch-node"
                      style={{ '--pulse-delay': branch.delay }}
                      x={branch.node.x}
                      y={branch.node.y}
                      width="6.26"
                      height="6.26"
                      fill="#7ADFC9"
                    />
                  </g>
                ))}

                {/* Bottom vertical telemetry bus */}
                <path
                  d="M313 332.823V394.38"
                  stroke="#7ADFC9"
                  strokeDasharray="4 4"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  className="hero-arch-bus-pulse"
                  d="M313 394.38V332.823"
                  stroke="#DDF6F2"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  pathLength="100"
                  vectorEffect="non-scaling-stroke"
                />
                <rect
                  className="hero-arch-node"
                  style={{ '--pulse-delay': '1.65s' }}
                  x="309.87"
                  y="393.337"
                  width="6.26"
                  height="6.26"
                  fill="#7ADFC9"
                />
              </svg>
            </div>

            {/* Plane 1: Infrastructure block (bottom isometric slab) */}
            <div className="hero-arch-plane hero-arch-plane--bottom">
              <div className="hero-arch-block hero-arch-block--bottom">
                <svg
                  className="hero-arch-svg"
                  viewBox="0 0 626 492.453"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M131.46 276.483L313 197.19L494.54 276.483L313 355.777L131.46 276.483Z"
                    fill="#123743"
                    stroke="#3B6373"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d="M131.46 276.483L313 355.777V375.6L131.46 296.307V276.483Z"
                    fill="#12323F"
                    stroke="#3B6373"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d="M313 355.777L494.54 276.483V296.307L313 375.6V355.777Z"
                    fill="#193F4C"
                    stroke="#3B6373"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    className="hero-arch-edge-glow hero-arch-edge-glow--bottom"
                    d="M131.46 276.483L313 355.777L494.54 276.483"
                    stroke="#80E3CC"
                    strokeWidth="1.4"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </div>
            </div>

            {/* Plane 2: Platform / Integration block (middle isometric slab) */}
            <div className="hero-arch-plane hero-arch-plane--middle">
              <div className="hero-arch-block hero-arch-block--middle">
                <svg
                  className="hero-arch-svg"
                  viewBox="0 0 626 492.453"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M131.46 209.71L313 130.417L494.54 209.71L313 289.003L131.46 209.71Z"
                    fill="#164A51"
                    stroke="#4DB8A4"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d="M131.46 209.71L313 289.003V308.827L131.46 229.533V209.71Z"
                    fill="#104351"
                    stroke="#4DB8A4"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d="M313 289.003L494.54 209.71V229.533L313 308.827V289.003Z"
                    fill="#1A6768"
                    stroke="#4DB8A4"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    className="hero-arch-edge-glow hero-arch-edge-glow--middle"
                    d="M131.46 209.71L313 289.003L494.54 209.71"
                    stroke="#84E8D0"
                    strokeWidth="1.5"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </div>
            </div>

            {/* Plane 3: Engineering / Application block (top isometric slab) */}
            <div className="hero-arch-plane hero-arch-plane--top">
              <div className="hero-arch-block hero-arch-block--top">
                <svg
                  className="hero-arch-svg"
                  viewBox="0 0 626 492.453"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M131.46 142.937L313 63.6433L494.54 142.937L313 222.23L131.46 142.937Z"
                    fill="#ABCFE2"
                    stroke="#ACECF1"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d="M131.46 142.937L313 222.23V242.053L131.46 162.76V142.937Z"
                    fill="#30667D"
                    stroke="#ACECF1"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d="M313 222.23L494.54 142.937V162.76L313 242.053V222.23Z"
                    fill="#438BA1"
                    stroke="#ACECF1"
                    vectorEffect="non-scaling-stroke"
                  />
                  {TOP_SURFACE_GRID.map((d) => (
                    <path
                      key={d}
                      d={d}
                      stroke="#638D9D"
                      strokeWidth="0.7"
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                  <path
                    className="hero-arch-edge-glow hero-arch-edge-glow--top"
                    d="M131.46 142.937L313 222.23L494.54 142.937"
                    stroke="#F1FFFB"
                    strokeWidth="1.5"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </div>
            </div>

            {/* Plane 4: Floating central processor core */}
            <div className="hero-arch-plane hero-arch-plane--core">
              <div className="hero-arch-block hero-arch-block--core">
                <svg
                  className="hero-arch-svg"
                  viewBox="0 0 626 492.453"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    className="hero-arch-core-halo"
                    d="M242 142.937L313 112.4L384 142.937L313 173.47L242 142.937Z"
                    fill="#80E3CC"
                  />
                  <path
                    d="M252.487 142.937L313 116.853L373.513 142.937L313 169.02L252.487 142.937Z"
                    fill="#DDF6F2"
                    stroke="#F1FFFB"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    className="hero-arch-core-gem"
                    d="M276.483 142.937L313 127.287L349.517 142.937L313 158.587L276.483 142.937Z"
                    fill="#2AA797"
                    stroke="#123C47"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </div>
            </div>
            </div>
          </div>
        </div>
      </div>

      <p className="hero-diagram__label-top" aria-hidden="true">
        SYSTEM ARCHITECTURE
      </p>
      <p className="hero-diagram__label-bottom" aria-hidden="true">
        {'ENGINEERING  /  INFRASTRUCTURE  /  SCALE'}
      </p>
    </div>
  );
}
