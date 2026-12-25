import { useState } from 'react';
import { Link } from 'react-router-dom';
import { lookupError } from '../api/errorApi';
import { ErrorCard } from '../components/ErrorCard';
import { StatusState } from '../components/StatusState';

export function LookupPage() {
  const [rawText, setRawText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLookup(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await lookupError(rawText);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const noMatches =
    result && !result.exactMatch && result.similarMatches.length === 0;

  return (
    <div>
      <section className="card">
        <h1>Check an Error</h1>
        <p className="muted">
          Paste an error message or stack trace to see if someone already solved it.
        </p>

        <form onSubmit={handleLookup} className="form">
          <label className="field">
            <span>Error Message or Stack Trace</span>
            <textarea
              rows={6}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste your error here..."
              minLength={5}
              required
            />
          </label>
          <div className="btn-row">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Searching...' : 'Check FixLog'}
            </button>
          </div>
        </form>
      </section>

      <StatusState loading={loading} error={error} />

      {result && !loading && (
        <section>
          {result.exactMatch && (
            <div>
              <h2>Exact Match Found</h2>
              <ErrorCard errorEntry={result.exactMatch} />
            </div>
          )}

          {result.similarMatches.length > 0 && (
            <div>
              <h2>Similar Errors</h2>
              {result.similarMatches.map((item) => (
                <ErrorCard key={item._id} errorEntry={item} />
              ))}
            </div>
          )}

          {noMatches && (
            <div className="card">
              <StatusState
                empty
                emptyMessage="No matching errors found in FixLog yet."
              />
              <Link
                to="/errors/new"
                state={{ rawText }}
                className="btn btn-primary"
              >
                Save as New Error
              </Link>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
