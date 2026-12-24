import { useEffect, useState } from 'react';
import { trackEvent } from '../lib/analytics';
import { isCertified, shortLink } from '../lib/fingerprint';

// Typing changes the fingerprint with every key, so wait for a pause
const LOOKUP_DELAY_MS = 600;

interface ShareLinkProps {
  fingerprint: string | null;
  isKnownCertificate: boolean;
}

export default function ShareLink({
  fingerprint,
  isKnownCertificate,
}: ShareLinkProps) {
  const [lookup, setLookup] = useState<{
    fingerprint: string;
    certified: boolean | null;
  } | null>(null);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  useEffect(() => {
    if (!fingerprint || isKnownCertificate) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      const certified = await isCertified(fingerprint, controller.signal);
      if (!controller.signal.aborted) setLookup({ fingerprint, certified });
    }, LOOKUP_DELAY_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [fingerprint, isKnownCertificate]);

  const certified =
    isKnownCertificate ||
    (lookup?.fingerprint === fingerprint ? lookup?.certified : null);
  const link = fingerprint && certified ? shortLink(fingerprint) : null;

  const copy = async (address: string) => {
    try {
      await navigator.clipboard.writeText(`https://${address}`);
      setCopiedLink(address);
      setTimeout(() => setCopiedLink(null), 2000);
      trackEvent('Fingerprint lookup', 'Share');
    } catch {
      setCopiedLink(null);
    }
  };

  return (
    <div
      role="status"
      className={`flex h-11 items-center justify-between gap-2 rounded-xl border pl-4 pr-1.5 text-sm transition-colors duration-300 ${
        link ? 'border-cyan-400/50 bg-cyan-500/10' : 'border-white/15'
      }`}
    >
      {link ? (
        <>
          <a
            href={`https://${link}`}
            className="matomo_ignore truncate font-mono text-[13px] text-cyan-200 hover:text-white"
          >
            {link}
          </a>
          <button
            type="button"
            onClick={() => copy(link)}
            className="shrink-0 cursor-pointer rounded-lg border border-cyan-300/50 bg-cyan-500/30 px-3 py-1 font-semibold hover:bg-cyan-500/50"
          >
            {copiedLink === link ? 'Copied' : 'Share'}
          </button>
        </>
      ) : fingerprint && certified === false ? (
        <span className="text-white/65">
          Not certified yet.{' '}
          <a
            href="https://app.uverify.io"
            className="text-cyan-300 underline underline-offset-4"
          >
            Certify it
          </a>
        </span>
      ) : (
        <span className="font-mono text-white/40">go.uverify.io/…</span>
      )}
    </div>
  );
}
