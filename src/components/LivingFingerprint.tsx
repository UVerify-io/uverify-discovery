import { useEffect, useId, useRef, useState } from 'react';

export type Mood = 'idle' | 'absorbing' | 'ready' | 'scanning' | 'verified';

interface LivingFingerprintProps {
  fingerprint: string;
  mood: Mood;
  glass?: boolean;
}

const TEXT_REPEATS = 3;
const PLACEHOLDER = '0123456789abcdef'.repeat(4);

const SPEED: Record<Mood, number> = {
  idle: 14,
  absorbing: 340,
  ready: 32,
  scanning: 110,
  verified: 24,
};

// A loop pattern. All arcs share the centre (416, 583) and their radii grow in
// steps of 56. Every path runs left to right so its text stands upright.
const RIDGES = [
  { ring: 0, path: 'M 377 759 C 377 690 394 636 416 582' },
  { ring: 0, path: 'M 382 811 L 391 860' },
  {
    ring: 1,
    path: 'M 334 866 C 326 826 322 790 322 750 C 322 670 345 602 365 559 A 56 56 0 0 1 472 583 C 472 625 434 660 434 750 C 434 790 439 820 445 852',
  },
  {
    ring: 2,
    path: 'M 274 845 C 269 815 266 785 266 750 C 266 665 290 590 315 536 A 112 112 0 0 1 528 583 C 528 640 490 670 490 750 C 490 785 494 812 500 842',
  },
  {
    ring: 3,
    path: 'M 212 805 L 210 750 C 210 660 235 575 264 512 A 168 168 0 0 1 584 594',
  },
  { ring: 3, path: 'M 553 817 C 542 755 544 712 571 648' },
  {
    ring: 4,
    path: 'M 180 585 C 187 555 200 515 213 488 A 224 224 0 0 1 640 583 C 640 670 602 700 602 772',
  },
  { ring: 4, path: 'M 153 740 Q 154 690 164 641' },
  {
    ring: 5,
    path: 'M 107 650 C 119 585 138 516 162 465 A 280 280 0 0 1 600 372',
  },
  { ring: 5, path: 'M 637 411 A 280 280 0 0 1 696 567' },
  { ring: 6, path: 'M 81 528 C 100 445 140 380 197 329' },
  { ring: 6, path: 'M 240 298 A 336 336 0 0 1 690 389' },
  { ring: 7, path: 'M 102 351 A 392 392 0 0 1 635 258' },
  { ring: 8, path: 'M 204 189 A 448 448 0 0 1 515 147' },
];

function ridgeText(fingerprint: string, ridge: number): string {
  const start = (ridge * 7) % fingerprint.length;
  return (fingerprint.slice(start) + fingerprint.slice(0, start)).repeat(
    TEXT_REPEATS,
  );
}

export default function LivingFingerprint({
  fingerprint,
  mood,
  glass = false,
}: LivingFingerprintProps) {
  const svg = useRef<SVGSVGElement>(null);
  // The hero and the lookup both show a print, so the SVG ids must differ
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const moodRef = useRef(mood);
  moodRef.current = mood;
  // The ridge text is decoration. Leaving it out of the prerendered HTML keeps
  // hundreds of random characters away from crawlers.
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => setIsMounted(true), []);

  useEffect(() => {
    const element = svg.current;
    if (!isMounted || !element) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const paths = Array.from(element.querySelectorAll('textPath'));
    let period = 0;
    let frame = 0;
    let previousTime = 0;
    let travelled = 0;
    let speed = SPEED.idle;

    const draw = (time: number) => {
      const seconds = Math.min((time - previousTime) / 1000, 0.1);
      previousTime = time;
      period ||= paths[0].getComputedTextLength() / TEXT_REPEATS;
      speed += (SPEED[moodRef.current] - speed) * Math.min(seconds * 5, 1);
      travelled += speed * seconds;
      if (period > 0) {
        paths.forEach((path, ridge) => {
          const offset = (travelled * (1 + RIDGES[ridge].ring * 0.08)) % period;
          path.setAttribute(
            'startOffset',
            String(RIDGES[ridge].ring % 2 === 0 ? offset - period : -offset),
          );
        });
      }
      frame = requestAnimationFrame(draw);
    };

    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      previousTime = performance.now();
      frame = requestAnimationFrame(draw);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [isMounted]);

  return (
    <div
      className={`living-fingerprint living-fingerprint-${mood} ${glass ? 'living-fingerprint-glass' : ''}`}
      aria-hidden="true"
    >
      <span className="living-fingerprint-ripple" />
      <span className="living-fingerprint-ripple living-fingerprint-ripple-late" />
      <svg
        ref={svg}
        viewBox="50 106 678 792"
        className="relative w-full h-full"
      >
        <defs>
          <mask
            id={`${id}-mask`}
            maskUnits="userSpaceOnUse"
            x="50"
            y="106"
            width="678"
            height="792"
          >
            {RIDGES.map(({ path }) => (
              <path
                key={path}
                className="living-fingerprint-ridge"
                d={path}
                stroke="white"
              />
            ))}
          </mask>
          <linearGradient id={`${id}-beam`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="white" stopOpacity="0" />
            <stop offset="1" stopColor="white" stopOpacity="0.95" />
          </linearGradient>
          {glass && (
            <>
              <linearGradient
                id={`${id}-glass`}
                gradientUnits="userSpaceOnUse"
                x1="150"
                y1="130"
                x2="640"
                y2="880"
              >
                <stop offset="0" stopColor="#ffffff" stopOpacity="0.32" />
                <stop offset="0.55" stopColor="#8cf0fa" stopOpacity="0.15" />
                <stop offset="1" stopColor="#ffffff" stopOpacity="0.08" />
              </linearGradient>
              {/* Hides everything but the outer edge of each ridge, which
                  leaves a thin border like the one on the glass buttons */}
              <mask
                id={`${id}-edge`}
                maskUnits="userSpaceOnUse"
                x="50"
                y="106"
                width="678"
                height="792"
              >
                <rect x="50" y="106" width="678" height="792" fill="white" />
                {RIDGES.map(({ path }) => (
                  <path
                    key={path}
                    className="living-fingerprint-ridge"
                    style={{ strokeWidth: 30 }}
                    d={path}
                    stroke="black"
                  />
                ))}
              </mask>
            </>
          )}
        </defs>
        {RIDGES.map(({ ring, path }, ridge) => (
          <path
            key={path}
            id={`${id}-ridge-${ridge}`}
            className="living-fingerprint-ridge living-fingerprint-ridge-line"
            style={{
              transitionDelay: `${ring * 50}ms`,
              ...(glass && { stroke: `url(#${id}-glass)` }),
            }}
            d={path}
          />
        ))}
        {glass && (
          <g mask={`url(#${id}-edge)`}>
            {RIDGES.map(({ path }) => (
              <path
                key={path}
                className="living-fingerprint-ridge living-fingerprint-edge"
                d={path}
              />
            ))}
          </g>
        )}
        <g mask={`url(#${id}-mask)`}>
          <rect
            className="living-fingerprint-beam"
            x="50"
            y="-114"
            width="678"
            height="220"
            fill={`url(#${id}-beam)`}
          />
        </g>
        {isMounted &&
          RIDGES.map(({ ring, path }, ridge) => (
            <text
              key={path}
              className="living-fingerprint-text"
              dy="0.35em"
              style={{ transitionDelay: `${ring * 50}ms` }}
            >
              <textPath href={`#${id}-ridge-${ridge}`}>
                {ridgeText(fingerprint || PLACEHOLDER, ridge)}
              </textPath>
            </text>
          ))}
      </svg>
      <span className="living-fingerprint-badge">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="5 12.5 10 17.5 19 7" />
        </svg>
      </span>
    </div>
  );
}
