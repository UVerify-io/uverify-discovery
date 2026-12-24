const BuildingIcon = () => (
  <svg
    className="w-7 h-7"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
    <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
    <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
    <line x1="10" y1="6" x2="14" y2="6" />
    <line x1="10" y1="10" x2="14" y2="10" />
    <line x1="10" y1="14" x2="14" y2="14" />
    <line x1="10" y1="18" x2="14" y2="18" />
  </svg>
);

const CodeIcon = () => (
  <svg
    className="w-7 h-7"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="16 18 22 12 16 6" />
    <polyline points="8 6 2 12 8 18" />
  </svg>
);

const SparklesIcon = () => (
  <svg
    className="w-7 h-7"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M10 4 11.8 9.2 17 11l-5.2 1.8L10 18l-1.8-5.2L3 11l5.2-1.8Z" />
    <path d="M18.5 3v4M16.5 5h4M18.5 16v4M16.5 18h4" />
  </svg>
);

function ResourceLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="text-white/85 underline underline-offset-2 decoration-white/40 hover:text-white transition-colors duration-200"
    >
      {children}
    </a>
  );
}

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  accent: string;
  items: React.ReactNode[];
}

function FeatureCard({ icon, title, accent, items }: FeatureCardProps) {
  return (
    <div
      className={`flex flex-col p-6 rounded-2xl border bg-black/25 backdrop-blur-sm h-xs:p-4 ${accent}`}
    >
      <span className="mb-4 h-xs:mb-2 text-white/60">{icon}</span>
      <h3 className="font-bold text-lg mb-4 h-xs:text-base h-xs:mb-2">
        {title}
      </h3>
      <ul className="flex flex-col gap-2.5">
        {items.map((item, index) => (
          <li key={index} className="flex items-start gap-2.5 text-sm text-white/65 h-xs:text-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-white/35 mt-1.5 flex-shrink-0" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Features() {
  return (
    <div className="w-11/12 md:w-10/12 lg:w-10/12 flex flex-col items-center py-8">
      <h1 className="text-3xl md:text-4xl font-extrabold mb-2 text-center h-xs:text-xl h-xs:mb-1">
        Why UVerify?
      </h1>
      <p className="text-white/45 text-sm mb-8 text-center h-xs:mb-4 h-xs:text-xs">
        A platform anyone can build on, and deploy from.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
        <FeatureCard
          icon={<BuildingIcon />}
          title="Enterprise-Ready"
          accent="border-purple-400/20"
          items={[
            'White-label your own certificate UI with full branding control',
            'Build on UVerify as a platform and earn fees when others use your templates',
            'Bind a KERI identity to your wallet, so people can see who issued a certificate',
            'Fee sponsorship available for eligible organizations',
            'Batch issuance: up to 50 small certificates for about 1 ADA',
            'Built on Cardano: open, auditable, and permanent',
          ]}
        />
        <FeatureCard
          icon={<CodeIcon />}
          title="Human Developer Friendly"
          accent="border-cyan-400/20"
          items={[
            'Public REST API: no key needed, free and unlimited lookups',
            'SDKs for TypeScript, Python, and Java',
            'Custom UI templating engine for any certificate design',
            'Short share links with preview cards for social media',
            'Turn certificates into CIP-68 NFTs',
            'Fully open source: self-host the entire stack',
          ]}
        />
        <FeatureCard
          icon={<SparklesIcon />}
          title="LLM First"
          accent="border-green-400/20"
          items={[
            <>
              Agents verify any hash with a{' '}
              <ResourceLink href="https://docs.uverify.io/api-docs">
                single GET request
              </ResourceLink>
              , without a key or wallet
            </>,
            <>
              <ResourceLink href="/llms.txt">llms.txt</ResourceLink> with a
              ready-to-use recipe,{' '}
              <ResourceLink href="https://docs.uverify.io/llms-full.txt">
                llms-full.txt
              </ResourceLink>{' '}
              with the complete docs
            </>,
            <>
              <ResourceLink href="https://api.uverify.io/v1/api-docs">
                OpenAPI specification
              </ResourceLink>{' '}
              for tool calling
            </>,
            <>
              <ResourceLink href="https://github.com/UVerify-io/uverify-claude-skill">
                Claude skill
              </ResourceLink>{' '}
              that knows the SDK, the API and custom templates
            </>,
            <>
              <ResourceLink href="https://docs.uverify.io/templates/built-in#agentreceipt">
                Agent receipts
              </ResourceLink>{' '}
              prove which terms an AI agent accepted
            </>,
          ]}
        />
      </div>

      <a
        href="https://docs.uverify.io"
        target="_blank"
        rel="noreferrer"
        className="mt-6 text-sm text-white/70 hover:text-white transition-colors duration-200 underline underline-offset-4 h-xs:mt-3"
      >
        Full documentation at docs.uverify.io &rarr;
      </a>
    </div>
  );
}
