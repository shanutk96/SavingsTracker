import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import ErrorBoundary from '../UI/ErrorBoundary';

const Layout = () => {
    const location = useLocation();

    return (
        <>
            <Navbar />
            <main className="container main-content" style={{ flex: 1 }}>
                <ErrorBoundary key={location.pathname}>
                    <Outlet />
                </ErrorBoundary>
            </main>
            <footer style={{
                padding: '2rem',
                textAlign: 'center',
                color: 'var(--color-text-muted)',
                fontSize: '0.875rem',
                borderTop: '1px solid var(--color-border)',
                marginTop: 'auto'
            }}>
                <div className="container">
                    &copy; {new Date().getFullYear()} SavingsTracker. All rights reserved.
                </div>
            </footer>
        </>
    );
};

export default Layout;
