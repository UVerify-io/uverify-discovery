import { useEffect, useState } from 'react';
import DonutChart from '../components/DonutChart';
import {
  LAST_KNOWN_CERTIFICATES,
  loadStatistics,
  type Statistics as StatisticsData,
} from '../lib/statistics';

const CATEGORY_COLORS: Record<string, string> = {
  'Cross-Chain Attestation': '#60A5FA',
  Identity: '#22D3EE',
  'Connected Goods': '#4ADE80',
  Notary: '#A78BFA',
  'Student Certification': '#F472B6',
  Other: '#94A3B8',
};

const CATEGORY_LABELS: Record<string, string> = {
  'Student Certification': 'Academic',
};

function lovelaceToAda(lovelace: number): string {
  const ada = lovelace / 1_000_000;
  if (ada >= 1000) return `${(ada / 1000).toFixed(1)}k`;
  return ada.toFixed(1);
}

// One category can hold almost every certificate. Rounding to whole percent
// would then show the others as 0%, as if nobody used them.
function formatShare(value: number, total: number): string {
  if (value === 0) return '0%';
  if (value === total) return '100%';
  const share = (value / total) * 100;
  if (share < 0.1) return '<0.1%';
  if (share > 99.9) return '>99.9%';
  if (share < 10 || share > 90) return `${share.toFixed(1)}%`;
  return `${Math.round(share)}%`;
}

export default function Statistics() {
  const [statistics, setStatistics] = useState<StatisticsData | null>(null);
  const [isUnavailable, setIsUnavailable] = useState(false);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

  useEffect(() => {
    loadStatistics()
      .then(setStatistics)
      .catch(() => setIsUnavailable(true));
  }, []);

  const categories = Object.entries(statistics?.categories ?? {})
    .sort(([, a], [, b]) => b - a)
    .map(([key, value]) => ({
      label: CATEGORY_LABELS[key] ?? key,
      value,
      color: CATEGORY_COLORS[key] ?? CATEGORY_COLORS['Other'],
    }));
  const total = statistics?.totalCertificates ?? 0;
  const transactionFees = statistics?.transactionFeesLovelace ?? null;

  return (
    <div className="w-11/12 md:w-10/12 lg:w-8/12 flex flex-col items-center">
      <h1 className="text-3xl md:text-4xl font-extrabold mb-2 text-center h-xs:text-xl h-xs:mb-1">
        Certified on Mainnet
      </h1>
      <p className="text-white/50 text-sm mb-8 text-center h-xs:mb-4">
        {isUnavailable
          ? 'UVerify usage on Cardano mainnet'
          : 'Real-time UVerify usage statistics on Cardano mainnet'}
      </p>

      {/* Reserved height matches the loaded chart layout so the spinner→chart
          swap does not shift the sections below it while the user scrolls */}
      <div className="w-full flex items-center justify-center min-h-[590px] md:min-h-[300px]">
        {isUnavailable ? (
          <div className="flex flex-col items-center gap-5 text-center">
            <div className="pointer-events-none opacity-60">
              <DonutChart
                segments={[
                  {
                    label: 'Certificates',
                    value: 1,
                    color: CATEGORY_COLORS['Other'],
                  },
                ]}
                size={260}
                thickness={55}
                centerText={LAST_KNOWN_CERTIFICATES.count}
                centerCaption="CERTIFICATES"
              />
            </div>
            <div>
              <p className="text-sm font-semibold text-white/80">
                As of {LAST_KNOWN_CERTIFICATES.date}
              </p>
              <p className="mt-1 flex items-center justify-center gap-2.5 text-sm text-white/60">
                <span
                  aria-hidden="true"
                  className="relative flex h-2 w-2 shrink-0"
                >
                  <span className="absolute h-full w-full rounded-full bg-yellow-400 opacity-75 motion-safe:animate-ping" />
                  <span className="relative h-2 w-2 rounded-full bg-yellow-400 shadow-[0_0_10px_2px_rgb(255_190_32/0.7)]" />
                </span>
                Live statistics are not available right now.
              </p>
            </div>
          </div>
        ) : statistics === null ? (
          <div className="flex items-center gap-3 text-white/50">
            <svg
              className="animate-spin w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v8H4z"
              />
            </svg>
            Fetching chain data…
          </div>
        ) : (
          <div className="flex flex-col md:flex-row items-center gap-10 md:gap-16 w-full justify-center">
            <DonutChart
              segments={categories}
              size={260}
              thickness={55}
              hoveredLabel={hoveredLabel}
              onHoverChange={setHoveredLabel}
            />

            <div className="flex flex-col gap-3 min-w-[220px]">
              <div className="flex flex-col gap-2">
                {categories.map((category) => {
                  const isHovered = hoveredLabel === category.label;
                  return (
                    <div
                      key={category.label}
                      onMouseEnter={() => setHoveredLabel(category.label)}
                      onMouseLeave={() => setHoveredLabel(null)}
                      className="flex items-center gap-3 px-3 py-2 rounded-xl cursor-default transition-all duration-250"
                      style={{
                        background: isHovered
                          ? `${category.color}18`
                          : 'rgba(255,255,255,0.005)',
                        border: `1px solid ${isHovered ? category.color + 'aa' : category.color + '35'}`,
                        boxShadow: isHovered
                          ? `0 0 14px ${category.color}40, inset 0 0 8px ${category.color}12`
                          : 'none',
                      }}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0 transition-all duration-250"
                        style={{
                          background: category.color,
                          boxShadow: isHovered
                            ? `0 0 8px ${category.color}, 0 0 16px ${category.color}88`
                            : `0 0 4px ${category.color}99`,
                        }}
                      />
                      <span
                        className="text-sm flex-1 transition-colors duration-200"
                        style={{
                          color: isHovered
                            ? 'rgba(255,255,255,0.95)'
                            : 'rgba(255,255,255,0.75)',
                        }}
                      >
                        {category.label}
                      </span>
                      <span
                        className="text-sm font-bold tabular-nums transition-colors duration-200"
                        style={{
                          color: isHovered
                            ? category.color
                            : 'rgba(255,255,255,0.9)',
                        }}
                      >
                        {category.value.toLocaleString('en-US')}
                      </span>
                      <span
                        className="text-xs tabular-nums w-12 text-right transition-colors duration-200"
                        style={{
                          color: isHovered
                            ? `${category.color}cc`
                            : 'rgba(255,255,255,0.6)',
                        }}
                      >
                        {formatShare(category.value, total)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-3 h-xs:hidden">
                <div
                  className="rounded-xl px-3 py-3 transition-all duration-200"
                  style={{
                    background: 'rgba(255,255,255,0.005)',
                    border: '1px solid rgba(255,255,255,0.10)',
                    backdropFilter: 'blur(8px)',
                  }}
                >
                  <p className="text-2xl font-extrabold">
                    {total.toLocaleString('en-US')}
                  </p>
                  <p className="text-xs text-white/50 mt-0.5">
                    Certificates issued
                  </p>
                </div>
                {transactionFees !== null && (
                  <div
                    className="rounded-xl px-3 py-3 transition-all duration-200"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      backdropFilter: 'blur(8px)',
                    }}
                  >
                    <p className="text-2xl font-extrabold">
                      ₳{lovelaceToAda(transactionFees)}
                    </p>
                    <p className="text-xs text-white/50 mt-0.5">
                      tx fees contributed
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs text-white/40 h-xs:hidden">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400" />
                </span>
                Live · Cardano mainnet
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
