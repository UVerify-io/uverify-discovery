// Turns the GitHub Projects API response into the roadmap.json of the landing page.
// Usage: node build-roadmap.mjs <api-response.json> <roadmap.json>
import fs from 'node:fs';

const [responsePath, roadmapPath] = process.argv.slice(2);

const raw = JSON.parse(fs.readFileSync(responsePath, 'utf8'));
const items = raw.data?.organization?.projectV2?.items?.nodes ?? [];

// A token without access to the project gets an empty answer and no error.
// Failing here keeps the committed roadmap instead of publishing an empty one.
if (!items.some((node) => node.content?.title)) {
  throw new Error('The API returned no roadmap items');
}

// Map GitHub project status names → internal status keys
const STATUS_MAP = {
  'Done':        'done',
  'Shipped':     'done',
  'Closed':      'done',
  'Complete':    'done',
  'In Progress': 'progress',
  'In Review':   'progress',
  'Review':      'progress',
  'Todo':        'planned',
  'Backlog':     'planned',
  'Planned':     'planned',
  'Coming Next': 'planned',
  'Next':        'planned',
};

const columns = {
  planned:  { status: 'planned',  label: 'Coming Next', color: 'bg-blue-400/20 border-blue-400/30 text-blue-300',   items: [] },
  progress: { status: 'progress', label: 'In Progress', color: 'bg-yellow-400/20 border-yellow-400/30 text-yellow-300', items: [] },
  done:     { status: 'done',     label: 'Shipped',     color: 'bg-green-400/20 border-green-400/30 text-green-300',  items: [] },
};

// Extract the meaningful description from a templated or free-form issue body.
// Templates are detected by their unique first-section heading; we pull only
// the primary content section and drop boilerplate (checboxes, "No response", etc.).
function extractDescription(body) {
  if (!body) return undefined;
  const text = body.trim();
  if (!text) return undefined;

  const TEMPLATE_SECTIONS = [
    // task template
    { start: '### Task description 🔨🔧',              end: '### Anything else?' },
    // feature-request template
    { start: '### 🚀 The feature and your motivation',  end: '### Alternatives' },
    // bug-report template
    { start: '### Current (incorrect 🙈) Behavior',    end: '### Expected Behavior' },
  ];

  for (const { start, end } of TEMPLATE_SECTIONS) {
    const si = text.indexOf(start);
    if (si === -1) continue;
    const after = text.slice(si + start.length);
    const ei = after.indexOf(end);
    const raw = (ei === -1 ? after : after.slice(0, ei)).trim();
    // Drop empty or placeholder-only content
    if (!raw || raw === '_No response_') return undefined;
    return raw;
  }

  // Free-form body — return as-is
  return text;
}

for (const node of items) {
  if (!node.content) continue;

  const title = node.content.title?.trim();
  if (!title) continue;

  const description = extractDescription(node.content.body);

  const issueUrl = node.content.url || undefined;

  const statusField = node.fieldValues.nodes.find(
    (v) => v.field?.name === 'Status'
  );
  const statusName = statusField?.name ?? '';
  const status = STATUS_MAP[statusName] ?? 'planned';

  const item = { title, ...(description && { description }), ...(issueUrl && { issueUrl }) };
  columns[status].items.push(item);
}

const result = {
  updatedAt: new Date().toISOString(),
  columns: Object.values(columns),
};

fs.writeFileSync(roadmapPath, JSON.stringify(result, null, 2));
console.log(
  `Written: done=${columns.done.items.length}, ` +
  `progress=${columns.progress.items.length}, ` +
  `planned=${columns.planned.items.length}`
);
