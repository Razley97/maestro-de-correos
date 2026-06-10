import React, { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';

interface GuestRouteProps {
  children: ReactNode;
}

const GuestRoute: React.FC<GuestRouteProps> = ({ children }) => {
  const token = localStorage.getItem('token');

  if (token) {
    return <Navigate to="/tracking" />;
  } else {
    return <>{children}</>;
  }
};

export default GuestRoute;
