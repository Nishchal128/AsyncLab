import React from 'react';
import { Link } from 'react-router-dom';
import { routePaths } from '../router/routes';

const NotFoundPage: React.FC = () => {
  return (
    <div className="loading" style={{ minHeight: '100vh' }}>
      <div>
        <h1>404</h1>
        <p>Page not found.</p>
        <Link to={routePaths.dashboard()}>Go to dashboard</Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
