import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, loading, isConfigured } = useAuth();
  const location = useLocation();

  if (!isConfigured) {
    return <Navigate to="/login" replace state={{ from: location.pathname, unavailable: true }} />;
  }

  if (loading) {
    return (
      <main className="auth-page" role="status" aria-live="polite">
        <div className="auth-loading">Loading secure session...</div>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}
