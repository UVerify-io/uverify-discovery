import FingerprintTool from '../components/FingerprintTool';
import { certificateUrl, DEMO_FINGERPRINT } from '../lib/fingerprint';

export default function TryIt() {
  return (
    <div className="w-11/12 lg:w-9/12 max-w-6xl py-8">
      <h1 className="text-3xl md:text-4xl font-extrabold mb-2 text-center h-xs:text-xl">
        Every file has a fingerprint
      </h1>
      <p className="text-white/65 text-sm mb-6 text-center max-w-xl mx-auto">
        Enter a text, drop a file or paste a fingerprint you already have, and
        check whether it is certified on Cardano. Your file never leaves your
        browser.
      </p>
      <FingerprintTool />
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
