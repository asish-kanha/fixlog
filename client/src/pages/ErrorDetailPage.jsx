import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { deleteError, getErrorById, updateError } from '../api/errorApi';
import {
  addSolution,
  deleteSolution,
  updateSolution,
  voteOnSolution,
} from '../api/solutionApi';
import { SolutionCard } from '../components/SolutionCard';
import { StatusState } from '../components/StatusState';
import { useAuth } from '../hooks/useAuth';
import { formatDate } from '../utils/formatDate';

export function ErrorDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [errorEntry, setErrorEntry] = useState(null);
  const [solutions, setSolutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');

  const [editingError, setEditingError] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [cause, setCause] = useState('');
  const [steps, setSteps] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function loadDetail() {
    setLoading(true);
    setPageError('');
    try {
      const data = await getErrorById(id);
      setErrorEntry(data.errorEntry);
      setEditTitle(data.errorEntry.title);
      setSolutions(data.solutions);
    } catch (err) {
      setPageError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDetail();
  }, [id]);

  async function handleSaveTitle(event) {
    event.preventDefault();
    try {
      const updated = await updateError(id, { title: editTitle });
      setErrorEntry(updated);
      setEditingError(false);
    } catch (err) {
      setPageError(err.message);
    }
  }

  async function handleDeleteError() {
    try {
      await deleteError(id);
      navigate('/errors');
    } catch (err) {
      setPageError(err.message);
    }
  }

  async function handleAddSolution(event) {
    event.preventDefault();
    setSubmitting(true);
    setPageError('');
    try {
      await addSolution(id, { cause, steps });
      setCause('');
      setSteps('');
      await loadDetail();
    } catch (err) {
      setPageError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVote(solutionId, worked) {
    try {
      await voteOnSolution(solutionId, worked);
      await loadDetail();
    } catch (err) {
      setPageError(err.message);
    }
  }

  async function handleUpdateSolution(solutionId, updates) {
    setPageError('');
    try {
      await updateSolution(solutionId, updates);
      await loadDetail();
    } catch (err) {
      setPageError(err.message);
    }
  }

  async function handleDeleteSolution(solutionId) {
    setPageError('');
    try {
      await deleteSolution(solutionId);
      await loadDetail();
    } catch (err) {
      setPageError(err.message);
    }
  }

  if (loading) {
    return <StatusState loading />;
  }

  if (!errorEntry) {
    return <StatusState error={pageError || 'Error not found'} />;
  }

  const isAuthor = errorEntry.createdBy?._id === user.id;

  return (
    <div>
      <StatusState error={pageError} />

      <section className="card">
        <div className="row-between">
          {editingError ? (
            <form onSubmit={handleSaveTitle} className="inline-form">
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                required
              />
              <button type="submit" className="btn btn-primary btn-sm">
                Save
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setEditingError(false)}
              >
                Cancel
              </button>
            </form>
          ) : (
            <h1>{errorEntry.title}</h1>
          )}
          <span className="badge">Seen {errorEntry.seenCount}x</span>
        </div>

        <p className="muted meta-line">
          Logged by {errorEntry.createdBy?.name || 'Unknown'} on{' '}
          {formatDate(errorEntry.createdAt)}
        </p>

        {errorEntry.tags?.length > 0 && (
          <div className="tag-list">
            {errorEntry.tags.map((tag) => (
              <span key={tag} className="tag">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <pre className="raw-box">{errorEntry.rawText}</pre>

        {isAuthor && !editingError && (
          <div className="btn-row">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setEditingError(true)}
            >
              Edit Title
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={handleDeleteError}
            >
              Delete Error
            </button>
          </div>
        )}
      </section>

      <section className="card">
        <h2>Add a Solution</h2>
        <form onSubmit={handleAddSolution} className="form">
          <label className="field">
            <span>Root Cause</span>
            <textarea
              rows={2}
              value={cause}
              onChange={(e) => setCause(e.target.value)}
              placeholder="Why did this happen?"
              required
            />
          </label>
          <label className="field">
            <span>Fix Steps</span>
            <textarea
              rows={4}
              value={steps}
              onChange={(e) => setSteps(e.target.value)}
              placeholder="Step-by-step instructions to fix it..."
              required
            />
          </label>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Posting...' : 'Post Solution'}
          </button>
        </form>
      </section>

      <section>
        <h2>Solutions ({solutions.length})</h2>
        <StatusState
          empty={solutions.length === 0}
          emptyMessage="No solutions yet. Be the first to add one above!"
        />
        {solutions.map((solution) => (
          <SolutionCard
            key={solution._id}
            solution={solution}
            currentUserId={user.id}
            onVote={handleVote}
            onUpdate={handleUpdateSolution}
            onDelete={handleDeleteSolution}
          />
        ))}
      </section>
    </div>
  );
}
