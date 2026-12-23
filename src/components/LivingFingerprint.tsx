import { useEffect, useRef, useState } from 'react';

export type Mood = 'idle' | 'absorbing' | 'ready' | 'scanning' | 'verified';

interface LivingFingerprintProps {
  fingerprint: string;
  mood: Mood;
}

const RIDGE_COUNT = 10;
const CENTER_X = 130;
const CORE_Y = 138;
const TEXT_REPEATS = 5;
const PLACEHOLDER = '0123456789abcdef'.repeat(4);

const SPEED: Record<Mood, number> = {
  idle: 6,
  absorbing: 150,
  ready: 14,
  scanning: 45,
  verified: 10,
};

const RIDGES = Array.from({ length: RIDGE_COUNT }, (_, index) => {
  const radius = 8 + index * 12;
  const height = radius * 1.17;
  const left = CENTER_X - radius;
  const right = CENTER_X + radius;
  // The legs lean to one side, like the loop pattern of a real fingertip
  return [
    `M ${left - 46} 330`,
    `C ${left - 22} 270 ${left} 215 ${left} ${CORE_Y}`,
    `A ${radius} ${height} 0 0 1 ${right} ${CORE_Y}`,
    `C ${right} 215 ${right - 14} 270 ${right - 38} 330`,
  ].join(' ');
});

function ridgeText(fingerprint: string, ridge: number): string {
  const start = (ridge * 7) % fingerprint.length;
  return (fingerprint.slice(start) + fingerprint.slice(0, start)).repeat(
    TEXT_REPEATS,
  );
}

export default function LivingFingerprint({
  fingerprint,
  mood,
}: LivingFingerprintProps) {
  const svg = useRef<SVGSVGElement>(null);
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
          const offset = (travelled * (1 + ridge * 0.06)) % period;
          path.setAttribute(
            'startOffset',
            String(ridge % 2 === 0 ? offset - period : -offset),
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
    <div className={`living-fingerprint living-fingerprint-${mood}`} aria-hidden="true">
      <span className="living-fingerprint-ripple" />
      <span className="living-fingerprint-ripple living-fingerprint-ripple-late" />
      <svg ref={svg} viewBox="0 0 260 320" className="relative w-full h-full">
        <defs>
          <clipPath id="fingertip">
            <ellipse cx={CENTER_X} cy="160" rx="122" ry="157" />
          </clipPath>
          <linearGradient id="scan-beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="rgb(80 248 243)" stopOpacity="0" />
            <stop offset="1" stopColor="rgb(80 248 243)" stopOpacity="0.55" />
          </linearGradient>
          {RIDGES.map((path, ridge) => (
            <path key={ridge} id={`ridge-${ridge}`} d={path} />
          ))}
        </defs>
        <g clipPath="url(#fingertip)">
          {isMounted &&
            RIDGES.map((_, ridge) => (
              <text
                key={ridge}
                className="living-fingerprint-ridge"
                style={{ transitionDelay: `${ridge * 45}ms` }}
              >
                <textPath href={`#ridge-${ridge}`}>
                  {ridgeText(fingerprint || PLACEHOLDER, ridge)}
                </textPath>
              </text>
            ))}
          <g className="living-fingerprint-beam">
            <rect x="0" y="-70" width="260" height="70" fill="url(#scan-beam)" />
            <rect x="0" y="-1" width="260" height="2" fill="rgb(199 255 251)" />
          </g>
        </g>
      </svg>
      <span className="living-fingerprint-badge">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="5 12.5 10 17.5 19 7" />
        </svg>
      </span>
    </div>
  );
}
