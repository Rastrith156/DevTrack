import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import DashboardPage from './pages/DashboardPage.jsx';
import ProjectDetailsPage from './pages/ProjectDetailsPage.jsx';
import ProjectFormPage from './pages/ProjectFormPage.jsx';

function AppLayout() {
  const location = useLocation();

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/" aria-label="DevTrack home">
          <span className="brand-mark" aria-hidden="true">D</span>
          <span>DevTrack</span>
        </Link>
        <nav className="topbar-actions" aria-label="Main navigation">
          <Link className="button button-primary" to="/projects/new">
            <span aria-hidden="true">+</span> New project
          </Link>
        </nav>
      </header>
      <main className="page-content">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route
            path="/projects/new"
            element={<ProjectFormPage key={location.pathname} />}
          />
          <Route
            path="/projects/:id/edit"
            element={<ProjectFormPage key={location.pathname} />}
          />
          <Route
            path="/projects/:id"
            element={<ProjectDetailsPage key={location.pathname} />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="page-footer">
        Keep your projects moving forward.
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;
