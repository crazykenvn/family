import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { getStoredAuth } from '../api/api';

const ProtectedRoute = () => {
  const location = useLocation();
  const stored = getStoredAuth();
  const hasToken = Boolean(stored?.access_token || stored?.refresh_token);

  if (!hasToken) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
