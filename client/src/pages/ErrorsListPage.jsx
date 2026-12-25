import { useEffect, useState } from 'react';
import { listErrors } from '../api/errorApi';
import { ErrorCard } from '../components/ErrorCard';
import { StatusState } from '../components/StatusState';

export function ErrorsListPage() {
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState('');
  const [page, setPage] = useState(1);
  const [errors, setErrors] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  async function fetchList(nextPage, nextQuery, nextTag) {
    setLoading(true);
    setLoadError('');
    try {
      const data = await listErrors({
        q: nextQuery,
        tag: nextTag,
        page: nextPage,
        limit: 10,
      });
      setErrors(data.errors);
      setMeta(data.meta);
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchList(page, query, tag);
  }, [page]);

  function handleSearch(event) {
    event.preventDefault();
    if (page !== 1) {
      setPage(1);
    } else {
      fetchList(1, query, tag);
    }
  }

  return (
    <div>
      <section className="card">
        <h1>Browse Errors</h1>
        <form onSubmit={handleSearch} className="search-row">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search keyword..."
          />
          <input
            type="text"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            placeholder="Filter by tag (e.g. cors)"
          />
          <button type="submit" className="btn btn-primary">
            Search
          </button>
        </form>
      </section>

      <StatusState
        loading={loading}
        error={loadError}
        empty={!loading && !loadError && errors.length === 0}
        emptyMessage="No errors match your search."
      />

      {!loading &&
        errors.map((item) => <ErrorCard key={item._id} errorEntry={item} />)}

      {meta.totalPages > 1 && (
        <div className="row-between pagination">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>
          <span className="muted">
            Page {meta.page} of {meta.totalPages} ({meta.total} total)
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={page >= meta.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
