import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';
import {
  certificateUrl,
  DEMO_FINGERPRINT,
  DEMO_TEXT,
  extractFingerprint,
  isFingerprint,
  sha256Hex,
} from '../lib/fingerprint';
import LivingFingerprint, { type Mood } from './LivingFingerprint';
import ShareLink from './ShareLink';
import { trackEvent } from '../lib/analytics';

const TYPING_INTERVAL_MS = 90;
const SCRAMBLE_FRAMES = 40;
const SCRAMBLE_INTERVAL_MS = 40;
// Keep in sync with the duration of .fingerprint-progress in index.css
const CALCULATION_MS = 3000;

const VERIFIED_MS = 4000;

const EXAMPLE_FILE_NAMES = [
  'thesis.pdf',
  'contract.pdf',
  'source_code.zip',
  'carbon_report.pdf',
  'lab_report.xml',
];

const MAX_FLYING_CHARACTERS = 28;

type Stage = 'typing' | 'hashing' | 'calculating' | 'verified' | 'live';

const wait = (milliseconds: number) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function flyCharacters(characters: string, from: Element, to: Element) {
  if (prefersReducedMotion()) return;
  const start = from.getBoundingClientRect();
  const end = to.getBoundingClientRect();
  Array.from(characters)
    .slice(0, MAX_FLYING_CHARACTERS)
    .forEach((character, index) => {
      const particle = document.createElement('span');
      particle.textContent = character;
      particle.className = 'flying-character';
      particle.setAttribute('aria-hidden', 'true');
      document.body.append(particle);

      const spread = (size: number) => (Math.random() - 0.5) * size;
      const startX = start.left + start.width / 2 + spread(start.width * 0.6);
      const startY = start.top + start.height / 2 + spread(start.height * 0.5);
      const endX = end.left + end.width / 2 + spread(end.width * 0.4);
      const endY = end.top + end.height / 2 + spread(end.height * 0.4);
      const bend = 60 + Math.random() * 70;
      const place = (x: number, y: number, rotation: number, scale: number) =>
        `translate(${x}px, ${y}px) rotate(${rotation}deg) scale(${scale})`;

      const animation = particle.animate(
        [
          { transform: place(startX, startY, 0, 0.6), opacity: 0 },
          { opacity: 1, offset: 0.2 },
          {
            transform: place(
              (startX + endX) / 2,
              (startY + endY) / 2 - bend,
              spread(260),
              1.5,
            ),
            opacity: 1,
            offset: 0.55,
          },
          { transform: place(endX, endY, spread(500), 0.4), opacity: 0 },
        ],
        {
          duration: 850,
          delay: index * 38,
          easing: 'cubic-bezier(0.4, 0, 0.3, 1)',
          fill: 'both',
        },
      );
      animation.onfinish = () => particle.remove();
      animation.oncancel = () => particle.remove();
    });
}

function scramble(revealed: number): string {
  let result = DEMO_FINGERPRINT.slice(0, revealed);
  while (result.length < DEMO_FINGERPRINT.length) {
    result += Math.floor(Math.random() * 16).toString(16);
  }
  return result;
}

const FileIcon = ({ className }: { className: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

const boxClasses =
  'w-full h-28 lg:h-48 rounded-2xl border bg-black/25 backdrop-blur-sm transition-all duration-300';
const fieldClasses = `${boxClasses} block resize-none p-4 text-white placeholder:text-white/40 outline-none focus:border-cyan-400/60 focus:bg-black/35`;
const verifyClasses =
  'relative overflow-hidden inline-flex items-center justify-center gap-2 min-w-56 rounded-xl border px-8 py-3 text-base font-semibold transition-all duration-300';

export default function FingerprintTool() {
  const [stage, setStage] = useState<Stage>('typing');
  const [demoRun, setDemoRun] = useState(0);
  const [text, setText] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const [fingerprintInput, setFingerprintInput] = useState('');
  const [source, setSource] = useState<'content' | 'fingerprint'>('content');
  const [error, setError] = useState<string | null>(null);

  const cancelDemo = useRef(() => {});
  // Hashing is async. A result only counts if no newer input arrived meanwhile.
  const inputVersion = useRef(0);
  const contentField = useRef<HTMLTextAreaElement>(null);
  const filePicker = useRef<HTMLInputElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const contentBox = useRef<HTMLDivElement>(null);
  const printBox = useRef<HTMLDivElement>(null);
  const fingerprintBox = useRef<HTMLDivElement>(null);
  const verifyLink = useRef<HTMLAnchorElement>(null);

  const isLive = stage === 'live';

  const reset = useCallback(() => {
    inputVersion.current++;
    setText('');
    setFileName(null);
    setFingerprintInput('');
    setSource('content');
    setError(null);
  }, []);

  const goLive = useCallback(() => {
    cancelDemo.current();
    reset();
    setStage('live');
  }, [reset]);

  const fly = useCallback(
    (
      characters: string,
      from: RefObject<HTMLDivElement | null>,
      to: RefObject<HTMLDivElement | null>,
    ) => {
      if (from.current && to.current) {
        flyCharacters(characters, from.current, to.current);
      }
    },
    [],
  );

  const enterFingerprint = useCallback(
    (value: string) => {
      reset();
      const found = extractFingerprint(value);
      if (found) fly(found, fingerprintBox, printBox);
      setFingerprintInput(found ?? value);
      setSource(value === '' ? 'content' : 'fingerprint');
    },
    [reset, fly],
  );

  const enterText = useCallback(
    async (value: string, added: string) => {
      reset();
      setText(value);
      if (value === '') return;
      fly(added.trim(), contentBox, printBox);
      const version = inputVersion.current;
      const fingerprint = await sha256Hex(new TextEncoder().encode(value));
      if (version === inputVersion.current) setFingerprintInput(fingerprint);
    },
    [reset, fly],
  );

  const enterFile = useCallback(
    async (file: File) => {
      reset();
      setFileName(file.name);
      const version = inputVersion.current;
      try {
        const fingerprint = await sha256Hex(await file.arrayBuffer());
        if (version !== inputVersion.current) return;
        setFingerprintInput(fingerprint);
        fly(fingerprint, contentBox, printBox);
      } catch {
        if (version !== inputVersion.current) return;
        reset();
        setError('This file could not be read. Please try another one.');
      }
    },
    [reset, fly],
  );

  const scrollIntoView = () =>
    container.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });

  useEffect(() => {
    if (demoRun === 0) {
      const linked = new URLSearchParams(window.location.search).get('hash');
      if (linked) {
        // The address and the motion setting only exist in the browser, so this
        // cannot be the initial state of the prerendered page
        // eslint-disable-next-line react-hooks/set-state-in-effect
        goLive();
        enterFingerprint(linked);
        scrollIntoView();
        return;
      }
      if (prefersReducedMotion()) {
        goLive();
        return;
      }
    }

    let cancelled = false;
    let stopObserving = () => {};
    cancelDemo.current = () => {
      cancelled = true;
    };

    const becomesVisible = new Promise<void>((resolve) => {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          resolve();
        },
        { threshold: 0.4 },
      );
      if (container.current) observer.observe(container.current);
      stopObserving = () => observer.disconnect();
    });

    async function playDemo() {
      await becomesVisible;
      await wait(600);
      for (let length = 1; length <= DEMO_TEXT.length; length++) {
        if (cancelled) return;
        setText(DEMO_TEXT.slice(0, length));
        await wait(TYPING_INTERVAL_MS);
      }
      await wait(400);
      if (cancelled) return;
      setStage('hashing');
      fly(DEMO_TEXT.replace(' ', ''), contentBox, printBox);
      await wait(900);
      if (cancelled) return;
      fly(DEMO_FINGERPRINT, printBox, fingerprintBox);
      for (let frame = 0; frame <= SCRAMBLE_FRAMES; frame++) {
        if (cancelled) return;
        setFingerprintInput(
          scramble(
            Math.floor((frame / SCRAMBLE_FRAMES) * DEMO_FINGERPRINT.length),
          ),
        );
        await wait(SCRAMBLE_INTERVAL_MS);
      }
      await wait(700);
      if (cancelled) return;
      setStage('calculating');
      await wait(CALCULATION_MS);
      if (cancelled) return;
      setStage('verified');
      await wait(VERIFIED_MS);
      if (!cancelled) goLive();
    }

    playDemo();
    return () => {
      cancelled = true;
      stopObserving();
    };
  }, [demoRun, goLive, enterFingerprint, fly]);

  // Lets a visitor paste right after opening the page, without picking a box
  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest?.('input, textarea')) return;
      const file = event.clipboardData?.files[0];
      const pasted = event.clipboardData?.getData('text') ?? '';
      if (!file && pasted === '') return;
      event.preventDefault();
      goLive();
      scrollIntoView();
      if (file) enterFile(file);
      else if (extractFingerprint(pasted)) enterFingerprint(pasted);
      else enterText(pasted, pasted);
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [goLive, enterFile, enterFingerprint, enterText]);

  const replayDemo = () => {
    reset();
    setStage('typing');
    setDemoRun((run) => run + 1);
  };

  const fingerprint = isLive ? extractFingerprint(fingerprintInput) : null;
  const enteredByFingerprint = isLive && source === 'fingerprint';
  const mood: Mood =
    stage === 'hashing'
      ? 'absorbing'
      : stage === 'calculating'
        ? 'scanning'
        : stage === 'verified'
          ? 'verified'
          : fingerprint
            ? 'ready'
            : 'idle';
  const looksLikeFingerprint = isLive && isFingerprint(text);

  return (
    <div
      ref={container}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        const file = event.dataTransfer.files[0];
        if (!file) return;
        event.preventDefault();
        goLive();
        enterFile(file);
      }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-3 lg:gap-8 items-center">
        <div>
          <div ref={contentBox}>
            <label
              htmlFor="fingerprint-content"
              className="block text-sm font-semibold mb-2 text-white/80"
            >
              Text or file
            </label>
            {enteredByFingerprint ? (
              <button
                type="button"
                onClick={() => {
                  reset();
                  requestAnimationFrame(() => contentField.current?.focus());
                }}
                title="Enter text or a file instead"
                className={`${boxClasses} flex flex-col items-center justify-center gap-3 border-dashed border-white/20 text-white/45 hover:text-white/70 cursor-pointer`}
              >
                <FileIcon className="w-10 h-10" />
                <span className="text-sm">Some file whose fingerprint is:</span>
              </button>
            ) : fileName !== null ? (
              <div
                className={`${boxClasses} flex flex-col items-center justify-center gap-2 border-white/25 px-4`}
              >
                <FileIcon className="w-10 h-10 text-cyan-300/80" />
                <span className="text-sm max-w-full truncate">{fileName}</span>
                <button
                  type="button"
                  onClick={reset}
                  className="text-xs text-white/55 hover:text-white underline underline-offset-4 cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ) : (
              <textarea
                id="fingerprint-content"
                ref={contentField}
                value={text}
                readOnly={!isLive}
                onFocus={() => {
                  if (!isLive) goLive();
                }}
                onChange={(event) => {
                  const { value } = event.target;
                  const typed = value.startsWith(text)
                    ? value.slice(text.length)
                    : '';
                  enterText(value, typed);
                }}
                placeholder={isLive ? 'Type text or drop a file here' : ''}
                className={`${fieldClasses} border-white/25 text-base`}
              />
            )}
          </div>
          <div className="mt-3 lg:h-20">
            <p className="mb-2 text-xs text-white/60">For example</p>
            <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-white/60">
              {EXAMPLE_FILE_NAMES.map((name) => (
                <li key={name} className="flex items-center gap-1">
                  <FileIcon className="h-3.5 w-3.5 text-cyan-300/60" />
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          ref={printBox}
          className="mx-auto w-44 h-54 md:w-60 md:h-74 lg:w-68 lg:h-84"
        >
          <LivingFingerprint
            fingerprint={isLive ? (fingerprint ?? '') : fingerprintInput}
            mood={mood}
          />
        </div>

        <div>
          <div ref={fingerprintBox}>
            <label
              htmlFor="fingerprint-hash"
              className="block text-sm font-semibold mb-2 text-white/80"
            >
              Fingerprint
            </label>
            <textarea
              id="fingerprint-hash"
              value={fingerprintInput}
              readOnly={!isLive}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              onFocus={() => {
                if (!isLive) goLive();
              }}
              onChange={(event) => enterFingerprint(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter') return;
                event.preventDefault();
                verifyLink.current?.click();
              }}
              placeholder={isLive ? 'Or paste a fingerprint here' : ''}
              aria-describedby="fingerprint-hint"
              className={`${fieldClasses} font-mono text-base leading-7 break-all ${
                stage === 'verified'
                  ? 'border-green-400/70'
                  : fingerprint
                    ? 'border-cyan-400/50'
                    : 'border-white/25'
              }`}
            />
          </div>
          <div className="mt-3 lg:h-20">
            <p className="mb-2 text-xs text-white/60">Short link to share</p>
            <ShareLink
              fingerprint={
                stage === 'verified' ? DEMO_FINGERPRINT : fingerprint
              }
              isKnownCertificate={
                stage === 'verified' || fingerprint === DEMO_FINGERPRINT
              }
            />
          </div>
        </div>
      </div>

      <div
        id="fingerprint-hint"
        role="status"
        className="min-h-6 mt-3 text-center text-sm text-white/65"
      >
        {error}
        {looksLikeFingerprint && (
          <>
            This text looks like a fingerprint.{' '}
            <button
              type="button"
              onClick={() => enterFingerprint(text)}
              className="text-cyan-300 underline underline-offset-4 cursor-pointer"
            >
              Use it as the fingerprint
            </button>
          </>
        )}
        {enteredByFingerprint &&
          !fingerprint &&
          `A fingerprint has 64 characters (0-9 and a-f). This has ${fingerprintInput.trim().length}.`}
      </div>

      <div className="mt-3 flex flex-col items-center gap-4">
        {fingerprint ? (
          <a
            ref={verifyLink}
            href={certificateUrl(fingerprint)}
            // matomo_ignore keeps the fingerprint in this URL out of the
            // statistics. The click is counted without it instead.
            onClick={() => trackEvent('Fingerprint lookup', 'Verify')}
            className={`${verifyClasses} matomo_ignore border-cyan-300/60 bg-cyan-500/40 hover:bg-cyan-500/60 text-white`}
          >
            Verify
          </a>
        ) : (
          <button
            type="button"
            disabled
            className={`${verifyClasses} ${
              stage === 'verified'
                ? 'border-green-300/70 bg-green-500/50 text-white'
                : stage === 'calculating'
                  ? 'border-cyan-300/50 bg-white/10 text-white'
                  : 'border-white/20 bg-white/5 text-white/45'
            }`}
          >
            {stage === 'calculating' && (
              <span className="fingerprint-progress absolute inset-y-0 left-0 bg-cyan-500/50" />
            )}
            <span className="relative inline-flex items-center gap-2">
              {stage === 'calculating'
                ? 'Calculating…'
                : stage === 'verified'
                  ? 'Verified'
                  : 'Verify'}
            </span>
          </button>
        )}

        <div className="flex gap-5 text-sm text-white/60">
          {isLive ? (
            <>
              <button
                type="button"
                onClick={() => filePicker.current?.click()}
                className="hover:text-white underline underline-offset-4 cursor-pointer"
              >
                Choose a file
              </button>
              <button
                type="button"
                onClick={replayDemo}
                className="hover:text-white underline underline-offset-4 cursor-pointer"
              >
                Replay the animation
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={goLive}
              className="hover:text-white underline underline-offset-4 cursor-pointer"
            >
              Skip and try it yourself
            </button>
          )}
          <input
            ref={filePicker}
            type="file"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (file) enterFile(file);
            }}
          />
        </div>
      </div>
    </div>
  );
}
