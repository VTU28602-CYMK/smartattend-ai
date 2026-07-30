import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Spinner from './ui/Spinner';

export default function ProtectedRoute({ children, roles = null }) {
  const { user, profile, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center min-h-screen"><Spinner size={32} /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && profile && !roles.includes(profile.role)) return <Navigate to="/dashboard" replace />;
  return children;
}
