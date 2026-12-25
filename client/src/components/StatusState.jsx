export function StatusState({ loading, error, empty, emptyMessage = 'Nothing found yet.' }) {
  if (loading) {
    return <p className="status-box status-loading">Loading...</p>;
  }

  if (error) {
    return <p className="status-box status-error">{error}</p>;
  }

  if (empty) {
    return <p className="status-box status-empty">{emptyMessage}</p>;
  }

  return null;
}
