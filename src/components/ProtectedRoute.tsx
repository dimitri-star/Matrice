import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredUserType?: 'developer' | 'architect';
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requiredUserType 
}) => {
  const { user } = useAuth();

  console.log('🛡️ ProtectedRoute check:', {
    hasUser: !!user,
    userEmail: user?.email,
    userType: user?.userType,
    requiredUserType
  });

  if (!user) {
    console.log('❌ Pas d\'utilisateur, redirection vers /auth');
    return <Navigate to="/auth" replace />;
  }

  if (requiredUserType && user.userType !== requiredUserType) {
    console.log('❌ Mauvais type d\'utilisateur, redirection vers /auth');
    return <Navigate to="/auth" replace />;
  }

  console.log('✅ Accès autorisé');
  return <>{children}</>;
};
