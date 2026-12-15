import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getApiErrorMessage, getHealth, getProjects } from '../api/projects.js';
import ProjectCard from '../components/ProjectCard.jsx';
import StatCard from '../components/StatCard.jsx';

function DashboardPage() {
  const location = useLocation();
  const [projects, setProjects] = useState([]);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(() => (
    Promise.allSettled([
      getHealth(),
      getProjects(),
    ])
  ), []);

  const applyDashboardResults = useCallback(([healthResult, projectsResult]) => {
    if (healthResult.status === 'fulfilled') {
      setHealth(healthResult.value.database || 'Unknown');
    } else {
      setHealth('Unavailable');
    }

    if (projectsResult.status === 'fulfilled') {
      const projectList = projectsResult.value.data;
      setProjects(Array.isArray(projectList) ? projectList : []);
    } else {
      setError(getApiErrorMessage(projectsResult.reason));
    }

    setLoading(false);
  }, []);

  const retryDashboard = () => {
    setLoading(true);
    setError('');
    fetchDashboard().then(applyDashboardResults);
  };

  useEffect(() => {
    let active = true;

    fetchDashboard().then((results) => {
      if (active) {
        applyDashboardResults(results);
      }
    });

    return () => {
      active = false;
    };
  }, [applyDashboardResults, fetchDashboard]);

  const stats = [
    { label: 'Total projects', value: projects.length, tone: 'default' },
    {
      label: 'Active',
      value: projects.filter((project) => project.status === 'active').length,
      tone: 'active',
    },
    {
      label: 'On hold',
      value: projects.filter((project) => project.status === 'on-hold').length,
      tone: 'on-hold',
    },
    {
      label: 'Completed',
      value: projects.filter((project) => project.status === 'completed').length,
      tone: 'completed',
    },
  ];

  return (
    <>
      <section className="welcome-panel">
        <div>
          <p className="eyebrow">PROJECT OVERVIEW</p>
          <h1>Your projects, in one place.</h1>
          <p className="welcome-copy">
            Plan the work, keep track of progress, and move every project forward.
          </p>
        </div>
        <Link className="button button-primary welcome-action" to="/projects/new">
          <span aria-hidden="true">+</span> Create project
        </Link>
      </section>

      <div className="api-health" role="status" aria-live="polite">
        <span
          className={`health-dot${health === 'Connected' ? ' is-connected' : ''}`}
          aria-hidden="true"
        />
        <span>Database: {health || (loading ? 'Checking…' : 'Unavailable')}</span>
      </div>

      {location.state?.successMessage && (
        <p className="feedback feedback-success" role="status">
          {location.state.successMessage}
        </p>
      )}

      <section className="dashboard-stats" aria-label="Project statistics">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>

      <section className="projects-section" aria-labelledby="projects-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">YOUR WORKSPACE</p>
            <h2 id="projects-heading">Projects</h2>
          </div>
          <span className="project-count">
            {projects.length} {projects.length === 1 ? 'project' : 'projects'}
          </span>
        </div>

        {loading ? (
          <div className="state-panel" role="status">Loading your projects…</div>
        ) : error ? (
          <div className="state-panel state-panel-error" role="alert">
            <h3>Projects could not be loaded</h3>
            <p>{error}</p>
            <button
              className="button button-secondary"
              onClick={retryDashboard}
              type="button"
            >
              Try again
            </button>
          </div>
        ) : projects.length === 0 ? (
          <div className="state-panel empty-state">
            <span className="empty-state-mark" aria-hidden="true">✦</span>
            <h3>Your next big thing starts here</h3>
            <p>Create a project to organize your work and track its progress.</p>
            <Link className="button button-primary" to="/projects/new">
              Create your first project
            </Link>
          </div>
        ) : (
          <div className="project-grid">
            {projects.map((project) => (
              <ProjectCard key={project._id} project={project} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export default DashboardPage;
