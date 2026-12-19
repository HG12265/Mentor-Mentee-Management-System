import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import { AppRoutes } from './routes/AppRoutes';

const getBasename = () => {
  if (typeof window !== 'undefined' && window.location.pathname.startsWith('/mentor')) {
    return '/mentor';
  }
  return '/';
};

export function App() {
  return (
    <BrowserRouter basename={getBasename()}>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
