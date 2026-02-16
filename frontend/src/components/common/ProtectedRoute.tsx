import React from 'react';
import type { ReactNode } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROUTES } from '../../router/routes';

interface ProtectedRouteProps {
    children?: ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
    const { isAuthenticated, isAuthLoading } = useAuth();

    if (isAuthLoading) {
        return <div className="loading">Checking session...</div>;
    }

    if (!isAuthenticated) {
        return <Navigate to={ROUTES.login} replace />;
    }

    if (children) {
        return <>{children}</>;
    }

    return <Outlet />;
};

export default ProtectedRoute;
