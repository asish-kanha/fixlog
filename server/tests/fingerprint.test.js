const { normalizeErrorText, createFingerprint } = require('../src/utils/fingerprint');

describe('fingerprint utility', () => {
  it('replaces timestamps, UUIDs, ObjectIds, and memory addresses', () => {
    const input =
      '2026-12-25T08:56:14.123Z Error for user 507f1f77bcf86cd799439011 req 550e8400-e29b-41d4-a716-446655440000 at 0x7fff5fbff8c0';

    const normalized = normalizeErrorText(input);

    expect(normalized).toBe(
      '<timestamp> error for user <objectid> req <uuid> at <addr>'
    );
  });

  it('replaces Windows and Unix file paths and standalone line numbers', () => {
    const winInput = 'TypeError at C:\\Users\\dev\\app\\index.js:42:15';
    const unixInput = 'TypeError at /home/ubuntu/app/index.js:99:3';
    const lineInput = 'SyntaxError on line 18 at :12:4';

    expect(normalizeErrorText(winInput)).toBe('typeerror at <path>');
    expect(normalizeErrorText(unixInput)).toBe('typeerror at <path>');
    expect(normalizeErrorText(lineInput)).toBe('syntaxerror on line <line> at :<line>');
  });

  it('replaces long numbers but preserves HTTP status codes and error names', () => {
    const input = 'HTTP 500 Internal Server Error on port 54321 pid 98765 (404 fallback)';

    const normalized = normalizeErrorText(input);

    expect(normalized).toContain('http 500');
    expect(normalized).toContain('404 fallback');
    expect(normalized).toContain('port <num>');
    expect(normalized).toContain('pid <num>');
  });

  it('produces identical fingerprints for the same error with different runtime details', () => {
    const first = `2026-01-01T10:00:00Z TypeError: Cannot read properties of undefined
      at /app/src/user.js:12:5
      request 123e4567-e89b-12d3-a456-426614174000`;

    const second = `2026-12-25T23:59:59Z   TypeError: Cannot read properties of undefined
      at /var/www/api/src/user.js:99:18
      request 987fcdeb-51a2-43d1-9876-543210fedcba`;

    const fp1 = createFingerprint(first);
    const fp2 = createFingerprint(second);

    expect(fp1.normalizedText).toBe(fp2.normalizedText);
    expect(fp1.fingerprint).toBe(fp2.fingerprint);
    expect(fp1.fingerprint).toHaveLength(64);
  });
});
