import { useEffect, useState } from 'react';
import LivingFingerprint from '../components/LivingFingerprint';
import { DEMO_FINGERPRINT } from '../lib/fingerprint';
import { loadStatistics } from '../lib/statistics';

// An organization is listed only after it agreed to be named in public
const REFERENCE_CUSTOMERS: string[] = [];

const PROMISES = [
  'Free to verify, without an account or a wallet',
  'Your file never leaves your device',
  'Verifiable forever, even without UVerify',
];

const CheckIcon = () => (
  <svg
    className="w-4 h-4 mt-1 flex-shrink-0 text-green-400"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 8.5l3.2 3.2L13 5" />
  </svg>
);

export default function About() {
  const [certificateCount, setCertificateCount] = useState<number | null>(null);

  useEffect(() => {
    loadStatistics()
      .then((statistics) => setCertificateCount(statistics.totalCertificates))
      .catch(() => setCertificateCount(null));
  }, []);

  return (
    <div className="w-10/12 lg:w-9/12 max-w-6xl flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
      <div className="lg:flex-1">
        <p className="text-sm uppercase tracking-widest text-white/60 mb-4 font-semibold h-xs:hidden">
          Open source · Built on Cardano
        </p>
        <h1 className="text-5xl font-extrabold mb-4 md:text-6xl h-xs:text-2xl h-xs:mb-2">
          Prove authenticity.
          <br />
          Forever.
        </h1>
        <p className="font-light text-lg text-white/80 mb-5 max-w-xl md:text-xl h-xs:text-sm h-xs:mb-3">
          UVerify records a tamper-proof fingerprint of any file on the Cardano
          blockchain. A certificate shows when it was certified, by which
          issuer, and that nothing has changed since.
        </p>
        <ul className="flex flex-col gap-1.5 mb-8 text-base text-white/80 h-xs:hidden">
          {PROMISES.map((promise) => (
            <li key={promise} className="flex items-start gap-2.5">
              <CheckIcon />
              {promise}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href="https://app.uverify.io"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center w-38 h-12 rounded-xl border border-white bg-white text-base font-semibold text-slate-900 hover:bg-white/85 transition duration-200"
          >
            Certify a file
          </a>
          <a
            href="#fingerprint"
            className="inline-flex items-center justify-center w-38 h-12 rounded-xl border border-white/40 bg-white/10 text-base font-semibold text-white hover:bg-white/20 transition duration-200"
          >
            Verify a file
          </a>
          <a
            href="https://docs.uverify.io"
            target="_blank"
            rel="noreferrer"
            className="px-2 py-2.5 text-base font-medium text-white/80 underline underline-offset-4 hover:text-white transition-colors duration-200"
          >
            Read the docs &rarr;
          </a>
        </div>
        <div className="mt-6 min-h-6 text-sm text-white/60 h-xs:hidden">
          {REFERENCE_CUSTOMERS.length > 0 && (
            <p className="mb-1">Used by {REFERENCE_CUSTOMERS.join(' · ')}</p>
          )}
          {certificateCount !== null && (
            <a
              href="#statistics"
              className="hover:text-white transition-colors duration-200"
            >
              <span className="font-semibold text-white/85">
                {certificateCount.toLocaleString('en-US')}
              </span>{' '}
              certificates on Cardano mainnet
            </a>
          )}
        </div>
      </div>
      <a
        href="#fingerprint"
        aria-label="Try the fingerprint lookup"
        className="block flex-shrink-0 w-44 aspect-[678/792] lg:w-80 h-xs:hidden"
      >
        <LivingFingerprint fingerprint={DEMO_FINGERPRINT} mood="ready" glass />
      </a>
    </div>
  );
}
