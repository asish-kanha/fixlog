import { useEffect, useState } from 'react';
import { getTopErrors } from '../api/errorApi';
import { ErrorCard } from '../components/ErrorCard';
import { StatusState } from '../components/StatusState';

export function TopErrorsPage() {
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    async function loadTop() {
      setLoading(true);
      setLoadError('');
      try {
        const data = await getTopErrors(10);
        setErrors(data);
      } catch (err) {
        setLoadError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadTop();
  }, []);

  return (
    <div>
      <section className="card">
        <h1>Most Repeated Errors</h1>
        <p className="muted">
          Errors ranked by how many times teammates have looked them up.
        </p>
      </section>

      <StatusState
        loading={loading}
        error={loadError}
        empty={!loading && !loadError && errors.length === 0}
        emptyMessage="No errors logged yet."
      />

      {!loading &&
        errors.map((item) => <ErrorCard key={item._id} errorEntry={item} />)}
    </div>
  );
}
