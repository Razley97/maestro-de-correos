import React, { useEffect, useState } from 'react';
import { useLocation, Navigate } from 'react-router-dom';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const location = useLocation();

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const tokenFromSearchParams = searchParams.get('token') ?? ''; // Provide default value of an empty string

    if (tokenFromSearchParams) {
      localStorage.setItem('token', tokenFromSearchParams);
    }
  }, [location.search]);

  if (!localStorage.getItem('token')) {
    return <Navigate to="/" />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
