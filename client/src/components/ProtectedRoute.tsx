import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; // Adjust path if your AuthContext.tsx is elsewhere
import { Loader } from 'lucide-react';

const ProtectedRoute: React.FC = () => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    // Display a loading indicator while checking authentication status
    // You can replace this with a more sophisticated spinner or loading component
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Loader size={30} className='text-white animate-spin'/>
      </div>
    );
  }

  if (!user) {
    // User is not authenticated, redirect them to the /login page
    // Pass the current location via state so they can be redirected back
    // to the page they were trying to access after successful login.
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // User is authenticated, render the child component (Outlet)
  return <Outlet />;
};

export default ProtectedRoute;