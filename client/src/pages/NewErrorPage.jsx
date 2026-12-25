import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { createError } from '../api/errorApi';
import { StatusState } from '../components/StatusState';

export function NewErrorPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [rawText, setRawText] = useState(location.state?.rawText || '');
  const [tagsInput, setTagsInput] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    const tags = tagsInput
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);

    try {
      const created = await createError({ title, rawText, tags });
      navigate(`/errors/${created._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="card">
      <h1>Save a New Error</h1>
      <p className="muted">
        Add a clear title, the raw error text, and optional tags so teammates can find it.
      </p>

      <StatusState error={error} />

      <form onSubmit={handleSubmit} className="form">
        <label className="field">
          <span>Title</span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Mongoose connection refused on 27017"
            minLength={3}
            required
          />
        </label>

        <label className="field">
          <span>Raw Error Text</span>
          <textarea
            rows={7}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Paste the full error or stack trace..."
            minLength={5}
            required
          />
        </label>

        <label className="field">
          <span>Tags (comma separated)</span>
          <input
            type="text"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="mongodb, express, cors"
          />
        </label>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : 'Save Error'}
        </button>
      </form>
    </div>
  );
}
