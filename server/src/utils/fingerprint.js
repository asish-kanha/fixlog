const crypto = require('crypto');

// Normalizes an error message or stack trace so variable runtime details
// (timestamps, IDs, paths, line numbers) do not change the fingerprint.
// Regex order matters: more specific patterns run before general ones.
function normalizeErrorText(rawText) {
  let text = String(rawText).toLowerCase();

  // 1. ISO and common log timestamps (run before numbers so dates are not split)
  text = text.replace(
    /\b\d{4}-\d{2}-\d{2}[t ]\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:z|[+-]\d{2}:?\d{2})?\b/g,
    '<timestamp>'
  );

  // 2. UUIDs (run before ObjectIds and general numbers)
  text = text.replace(
    /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/g,
    '<uuid>'
  );

  // 3. MongoDB ObjectIds (24-char hex strings)
  text = text.replace(/\b[0-9a-f]{24}\b/g, '<objectid>');

  // 4. Memory addresses like 0x7fff5fbff8c0
  text = text.replace(/\b0x[0-9a-f]+\b/g, '<addr>');

  // 5. Windows and Unix file paths with optional :line:col (run before standalone :line:col)
  text = text.replace(/[a-z]:\\[^\s:()]+(?::\d+(?::\d+)?)?/g, '<path>');
  text = text.replace(/(?:\/[\w.-]+)+(?::\d+(?::\d+)?)?/g, '<path>');

  // 6. Standalone line and column numbers like :42:15, :42, or "line 42"
  text = text.replace(/:\d+:\d+\b/g, ':<line>');
  text = text.replace(/:\d+\b/g, ':<line>');
  text = text.replace(/\bline \d+\b/g, 'line <line>');

  // 7. Long numbers (4+ digits: ports, PIDs, epoch times) while keeping 3-digit HTTP codes (404, 500)
  text = text.replace(/\b\d{4,}\b/g, '<num>');

  // 8. Collapse repeated spaces, tabs, and newlines into single spaces
  text = text.replace(/\s+/g, ' ').trim();

  return text;
}

// Returns a deterministic SHA-256 hex digest for normalized error text.
function createFingerprint(rawText) {
  const normalizedText = normalizeErrorText(rawText);
  const fingerprint = crypto.createHash('sha256').update(normalizedText).digest('hex');

  return { normalizedText, fingerprint };
}

module.exports = { normalizeErrorText, createFingerprint };
