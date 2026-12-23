import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks';

export function CustomerProtectedRoute({ children }) {
  const { currentUser, isCustomer } = useAuth();
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (!isCustomer) {
    return <Navigate to="/unauthorized" replace />;
  }
  return children;
}

export function AdminProtectedRoute({ children }) {
  const { currentUser, isAdmin } = useAuth();
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }
  if (!isAdmin) {
    return <Navigate to="/unauthorized" replace />;
  }
  return children;
}

export function GuestOnlyRoute({ children }) {
  const { currentUser, isAdmin } = useAuth();
  if (currentUser) {
    return <Navigate to={isAdmin ? '/admin/dashboard' : '/account'} replace />;
  }
  return children;
}
