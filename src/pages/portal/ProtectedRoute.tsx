import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import type { AdminRole } from '../../types/database';

interface ProtectedRouteProps {
  allowedRoles?: AdminRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { session, adminProfile, loading, isConfigured, hasRole } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#111111] text-white flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 rounded-full border-4 border-[#FFD000] border-t-transparent animate-spin mx-auto" />
          <p className="text-sm text-zinc-300 font-medium">
            Verifying executive session &amp; database permissions...
          </p>
        </div>
      </div>
    );
  }

  if (!isConfigured || !session || !adminProfile || !adminProfile.is_active) {
    return <Navigate to="/portal/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && !hasRole(allowedRoles)) {
    return (
      <div className="p-8 max-w-xl mx-auto">
        <div className="bg-red-50 border border-red-300 rounded-2xl p-6 text-red-950 space-y-2">
          <h2 className="font-display font-black text-lg">Insufficient Role Permissions</h2>
          <p className="text-sm">
            Your executive role (<strong>{adminProfile.role}</strong>) is not authorised to access
            this administrative module. Database Row Level Security also enforces this restriction
            server-side.
          </p>
        </div>
      </div>
    );
  }

  return <Outlet />;
};
