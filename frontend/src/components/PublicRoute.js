import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { getStoredAuth } from '../api/api';

const PublicRoute = () => {
  const stored = getStoredAuth();
  const hasToken = Boolean(stored?.access_token || stored?.refresh_token);

  if (hasToken) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default PublicRoute;
