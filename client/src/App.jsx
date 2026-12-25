import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { LookupPage } from './pages/LookupPage';
import { NewErrorPage } from './pages/NewErrorPage';
import { ErrorDetailPage } from './pages/ErrorDetailPage';
import { ErrorsListPage } from './pages/ErrorsListPage';
import { TopErrorsPage } from './pages/TopErrorsPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <main className="container main-content">
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <LookupPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/errors"
              element={
                <ProtectedRoute>
                  <ErrorsListPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/errors/new"
              element={
                <ProtectedRoute>
                  <NewErrorPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/errors/:id"
              element={
                <ProtectedRoute>
                  <ErrorDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/top"
              element={
                <ProtectedRoute>
                  <TopErrorsPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
