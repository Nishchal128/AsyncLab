import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import PublicOnlyRoute from './components/common/PublicOnlyRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Dashboard from './pages/Dashboard';
import PhaseDetail from './pages/PhaseDetail';
import ModuleDetail from './pages/ModuleDetail';
import LessonDetail from './pages/LessonDetail';
import ConceptView from './pages/ConceptView';
import PracticePage from './pages/PracticePage';
import NotFoundPage from './pages/NotFoundPage';
import { legacyPaths, ROUTES } from './router/routes';
import LegacyRouteRedirect from './components/common/LegacyRouteRedirect';
import AppShellLayout from './components/common/AppShellLayout';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route element={<PublicOnlyRoute />}>
            <Route path={ROUTES.login} element={<LoginPage />} />
            <Route path={ROUTES.register} element={<RegisterPage />} />
          </Route>

          <Route path={ROUTES.appRoot} element={<ProtectedRoute />}>
            <Route element={<AppShellLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="phases/:phaseId" element={<PhaseDetail />} />
              <Route path="phases/:phaseId/modules/:moduleOrder" element={<ModuleDetail />} />
              <Route path="phases/:phaseId/modules/:moduleOrder/lessons/:lessonId" element={<LessonDetail />} />
              <Route
                path="phases/:phaseId/modules/:moduleOrder/lessons/:lessonId/concepts/:conceptId"
                element={<ConceptView />}
              />
              <Route
                path="phases/:phaseId/modules/:moduleOrder/lessons/:lessonId/concepts/:conceptId/practice/:practiceId"
                element={<PracticePage />}
              />
            </Route>
          </Route>

          <Route path={legacyPaths.dashboard} element={<LegacyRouteRedirect target="dashboard" />} />
          <Route path={legacyPaths.lesson} element={<LegacyRouteRedirect target="lesson" />} />
          <Route path={legacyPaths.concept} element={<LegacyRouteRedirect target="concept" />} />
          <Route path={legacyPaths.practice} element={<LegacyRouteRedirect target="practice" />} />

          <Route path={ROUTES.root} element={<Navigate to={ROUTES.dashboard} replace />} />
          <Route path={ROUTES.notFound} element={<NotFoundPage />} />
          <Route path="*" element={<Navigate to={ROUTES.notFound} replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
