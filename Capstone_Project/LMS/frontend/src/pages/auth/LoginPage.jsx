import React from 'react';
import { Navigate } from 'react-router-dom';

/**
 * Legacy URL. The canonical student entry point is /student-login;
 * this route keeps old links/bookmarks working.
 */
export default function LoginPage() {
  return <Navigate to="/student-login" replace />;
}
