import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProfileGuard = ({ children }) => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (!user.profileCompleted) return <Navigate to="/dashboard" replace />;

  return children;
};

export default ProfileGuard;