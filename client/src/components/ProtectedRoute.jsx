import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { StatusState } from './StatusState';

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="container">
        <StatusState loading />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
