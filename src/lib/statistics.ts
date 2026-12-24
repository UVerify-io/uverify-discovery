export interface Statistics {
  categories: Record<string, number>;
  totalCertificates: number;
  transactionFeesLovelace: number | null;
}

// Shown greyed out while the API does not answer. Update both values together.
export const LAST_KNOWN_CERTIFICATES = {
  count: '600,000+',
  date: 'December 2026',
};

const STATISTIC_URL = 'https://api.uverify.io/api/v1/statistic';

let pending: Promise<Statistics> | undefined;

async function request(path: string): Promise<Response> {
  const response = await fetch(`${STATISTIC_URL}/${path}`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response;
}

// The hero and the statistics section show the same numbers, so they share one request
export function loadStatistics(): Promise<Statistics> {
  pending ??= Promise.all([
    request('certificate/by-category').then(
      (response) => response.json() as Promise<Record<string, number>>,
    ),
    request('tx-fees').then((response) => response.text()),
  ]).then(([categories, fees]) => {
    const totalCertificates = Object.values(categories).reduce(
      (sum, count) => sum + count,
      0,
    );
    if (!(totalCertificates > 0)) throw new Error('No statistics returned');
    const transactionFeesLovelace = parseInt(fees, 10);
    return {
      categories,
      totalCertificates,
      transactionFeesLovelace: Number.isNaN(transactionFeesLovelace)
        ? null
        : transactionFeesLovelace,
    };
  });
  return pending;
}
