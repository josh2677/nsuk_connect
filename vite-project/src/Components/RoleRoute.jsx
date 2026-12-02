import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RoleRoute = ({ allow = [], children }) => {
  const { user } = useAuth();

  // Not logged in → login page
  if (!user) return <Navigate to="/login" replace />;

  // Logged in but wrong role → their own dashboard
  if (allow.length && !allow.includes(user.role)) {
    const home =
      user.role === 'admin'
        ? '/admin-dashboard'
        : user.role === 'staff'
        ? '/staff-dashboard'
        : user.role === 'security'
        ? '/security-dashboard'
        : '/dashboard';
    return <Navigate to={home} replace />;
  }

  return children;
};

export default RoleRoute;