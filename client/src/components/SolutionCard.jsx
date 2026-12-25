import { useState } from 'react';
import { formatDate } from '../utils/formatDate';

export function SolutionCard({
  solution,
  currentUserId,
  onVote,
  onUpdate,
  onDelete,
}) {
  const [editing, setEditing] = useState(false);
  const [cause, setCause] = useState(solution.cause);
  const [steps, setSteps] = useState(solution.steps);
  const [busy, setBusy] = useState(false);

  const isAuthor = solution.createdBy?._id === currentUserId;
  const authorName = solution.createdBy?.name || 'Unknown';

  async function handleSave(event) {
    event.preventDefault();
    setBusy(true);
    try {
      await onUpdate(solution._id, { cause, steps });
      setEditing(false);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    setBusy(true);
    try {
      await onDelete(solution._id);
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="card solution-card">
      <div className="row-between">
        <strong>Score: {solution.score}</strong>
        <span className="muted meta-line">
          By {authorName} on {formatDate(solution.createdAt)}
        </span>
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="form">
          <label className="field">
            <span>Cause</span>
            <textarea
              rows={2}
              value={cause}
              onChange={(e) => setCause(e.target.value)}
              required
            />
          </label>
          <label className="field">
            <span>Fix Steps</span>
            <textarea
              rows={4}
              value={steps}
              onChange={(e) => setSteps(e.target.value)}
              required
            />
          </label>
          <div className="btn-row">
            <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
              Save
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setEditing(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <p>
            <strong>Cause:</strong> {solution.cause}
          </p>
          <p className="steps-text">
            <strong>Fix Steps:</strong> {solution.steps}
          </p>
        </>
      )}

      <div className="row-between solution-actions">
        <div className="btn-row">
          <button
            type="button"
            className={`btn btn-sm ${
              solution.userVote === true ? 'btn-primary' : 'btn-secondary'
            }`}
            onClick={() => onVote(solution._id, true)}
          >
            Worked ({solution.workedCount})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${
              solution.userVote === false ? 'btn-danger' : 'btn-secondary'
            }`}
            onClick={() => onVote(solution._id, false)}
          >
            Didn&apos;t work ({solution.didntWorkCount})
          </button>
        </div>

        {isAuthor && !editing && (
          <div className="btn-row">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setEditing(true)}
            >
              Edit
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={handleDelete}
              disabled={busy}
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
