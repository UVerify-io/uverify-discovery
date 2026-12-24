import FingerprintTool from '../components/FingerprintTool';
import { certificateUrl, DEMO_FINGERPRINT } from '../lib/fingerprint';

const STEPS = [
  {
    title: 'Take the fingerprint',
    description:
      'Your browser calculates it from your file or text. The file itself is never uploaded.',
  },
  {
    title: 'Sign one transaction',
    description:
      'Fingerprint and metadata are stored on Cardano, typically for under 0.5 ADA. Your first certificate costs about 2 ADA, including a refundable deposit.',
  },
  {
    title: 'Share the proof link',
    description:
      'Anyone can check the file against its certificate. No account, no login.',
  },
];

export default function HowItWorks() {
  return (
    <div className="w-11/12 xl:w-9/12 max-w-6xl py-2">
      <h1 className="text-3xl md:text-4xl font-extrabold mb-2 text-center h-xs:text-xl">
        How it works
      </h1>
      <p className="text-white/65 text-sm mb-6 text-center max-w-xl mx-auto">
        Every file has a unique fingerprint. Enter a text, drop a file or paste
        a fingerprint you already have, and check whether it is certified on
        Cardano.
      </p>
      <FingerprintTool />
      <ol className="mt-8 pt-6 border-t border-white/10 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
        {STEPS.map(({ title, description }, index) => (
          <li key={title} className="flex items-start gap-4">
            <span className="flex-shrink-0 w-8 h-8 rounded-full bg-white/10 border border-white/30 flex items-center justify-center text-sm font-bold">
              {index + 1}
            </span>
            <div>
              <h2 className="font-bold text-base mb-1">{title}</h2>
              <p className="text-white/70 text-sm leading-snug">
                {description}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-center text-sm text-white/60">
        &ldquo;Hello World&rdquo; was the first certificate UVerify recorded on
        Cardano mainnet.{' '}
        <a
          href={certificateUrl(DEMO_FINGERPRINT)}
          className="text-cyan-300 underline underline-offset-4"
        >
          See it
        </a>
      </p>
    </div>
  );
}
