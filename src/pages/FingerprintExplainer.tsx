import type { MetaFunction } from 'react-router';
import FingerprintTool from '../components/FingerprintTool';
import Footer from '../components/Footer';
import SiteHeader from '../components/SiteHeader';
import { certificateUrl, DEMO_FINGERPRINT } from '../lib/fingerprint';
import { pageMeta } from '../lib/siteMeta';

const QUESTIONS = [
  {
    question: 'What is a fingerprint?',
    answer:
      'A fingerprint is the SHA-256 hash of a text or file: 64 characters calculated from its exact content. The same content always gives the same fingerprint. Change a single character and the fingerprint is completely different.',
  },
  {
    question: 'Does my file get uploaded?',
    answer:
      'No. Your browser calculates the fingerprint on your device. Only the fingerprint is used to look up a certificate, and nobody can turn it back into your file.',
  },
  {
    question: 'What does the Verify button do?',
    answer:
      'It opens the certificate page for the fingerprint. If somebody recorded it with UVerify, you see when that happened, which wallet signed it and the attached information. If not, the page tells you that no certificate exists.',
  },
  {
    question: 'I only have a fingerprint. Can I look it up?',
    answer:
      'Yes. Paste the 64 characters into the fingerprint box. You can also link to a lookup with https://uverify.io/fingerprint/?hash= followed by the fingerprint.',
  },
];

export const meta: MetaFunction = () => [
  ...pageMeta({
    title: 'Look up a Fingerprint | UVerify',
    description:
      'See how a text or file becomes a SHA-256 fingerprint, then look up its certificate on Cardano. Paste text, drop a file or enter a hash you already have.',
    path: '/fingerprint/',
  }),
  {
    'script:ld+json': {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: QUESTIONS.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    },
  },
];

export default function FingerprintExplainer() {
  return (
    <div className="min-h-screen bg-explanation-gradient text-white">
      <SiteHeader />
      <main className="max-w-5xl mx-auto px-6 pt-28 pb-16">
        <h1 className="text-3xl md:text-4xl font-extrabold mb-3 text-center">
          Every file has a fingerprint
        </h1>
        <p className="text-white/70 mb-10 text-center max-w-2xl mx-auto">
          Enter a text, drop a file or paste a fingerprint you already have.
          Then check whether it is certified on Cardano.
        </p>

        <FingerprintTool />

        <p className="mt-10 text-center text-sm text-white/65">
          The example is real. &ldquo;Hello World&rdquo; was the first
          certificate UVerify recorded on Cardano mainnet.{' '}
          <a
            href={certificateUrl(DEMO_FINGERPRINT)}
            className="text-cyan-300 underline underline-offset-4"
          >
            See its certificate
          </a>
        </p>

        <dl className="mt-16 grid md:grid-cols-2 gap-x-12 gap-y-8">
          {QUESTIONS.map(({ question, answer }) => (
            <div key={question}>
              <dt className="font-bold mb-1.5">{question}</dt>
              <dd className="text-sm text-white/70 leading-relaxed break-words">
                {answer}
              </dd>
            </div>
          ))}
        </dl>
      </main>
      <div className="pb-10 text-white/55">
        <Footer />
      </div>
    </div>
  );
}
