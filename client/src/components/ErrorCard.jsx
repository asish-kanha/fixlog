import { Link } from 'react-router-dom';
import { formatDate } from '../utils/formatDate';

export function ErrorCard({ errorEntry }) {
  const authorName = errorEntry.createdBy?.name || 'Unknown';

  return (
    <article className="card error-card">
      <div className="row-between">
        <Link to={`/errors/${errorEntry._id}`} className="error-title">
          {errorEntry.title}
        </Link>
        <span className="badge">Seen {errorEntry.seenCount}x</span>
      </div>

      {errorEntry.tags && errorEntry.tags.length > 0 && (
        <div className="tag-list">
          {errorEntry.tags.map((tag) => (
            <span key={tag} className="tag">
              #{tag}
            </span>
          ))}
        </div>
      )}

      <p className="muted meta-line">
        Logged by {authorName} on {formatDate(errorEntry.createdAt)}
      </p>
    </article>
  );
}
