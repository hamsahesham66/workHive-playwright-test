export const SAMPLE_TODOS = [
  'Review API logs',
  'Verify checkout flow',
  'Audit error boundaries',
] as const;

export const RESERVED_FILTER_TITLES = ['All', 'Active', 'Completed'] as const;

export const XSS_AND_SPECIAL_TITLES = [
  '<script>window.__xssTriggered = true;</script>',
  '<img src="x" onerror="window.__xssTriggered = true">',
  'Fix "quotes" & <brackets> / slashes \\',
  'Ship release 🚀 — café naïve 日本語',
] as const;
