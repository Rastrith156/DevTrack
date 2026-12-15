import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { deleteProject, getApiErrorMessage, getProject } from '../api/projects.js';

const STATUS_LABELS = {
  active: 'Active',
  'on-hold': 'On hold',
  completed: 'Completed',
};

function formatDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable';
  }

  return date.toLocaleString(undefined, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function ProjectDetailsPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;

    getProject(id)
      .then((response) => {
        if (active) {
          setProject(response.data);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(getApiErrorMessage(requestError));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  async function handleDelete() {
    if (!window.confirm(`Delete "${project.name}"? This cannot be undone.`)) {
      return;
    }

    setDeleting(true);
    setDeleteError('');

    try {
      const response = await deleteProject(id);
      navigate('/', { state: { successMessage: response.message } });
    } catch (requestError) {
      setDeleteError(getApiErrorMessage(requestError));
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return <div className="state-panel" role="status">Loading project…</div>;
  }

  if (error || !project) {
    return (
      <section className="detail-page">
        <Link className="back-link" to="/">← Back to projects</Link>
        <div className="state-panel state-panel-error" role="alert">
          <h1>Project could not be loaded</h1>
          <p>{error || 'Project not found.'}</p>
          <Link className="button button-secondary" to="/">Return to projects</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="detail-page">
      <Link className="back-link" to="/">← Back to projects</Link>
      {location.state?.successMessage && (
        <p className="feedback feedback-success" role="status">
          {location.state.successMessage}
        </p>
      )}
      <article className="detail-card">
        <div className="detail-header">
          <div>
            <p className="eyebrow">PROJECT DETAILS</p>
            <h1 className="page-title">{project.name}</h1>
            <span className={`status-badge status-${project.status}`}>
              {STATUS_LABELS[project.status] || project.status}
            </span>
          </div>
          <div className="detail-actions">
            <Link className="button button-secondary" to={`/projects/${id}/edit`}>
              Edit project
            </Link>
            <button
              className="button button-danger"
              disabled={deleting}
              onClick={handleDelete}
              type="button"
            >
              {deleting ? 'Deleting…' : 'Delete project'}
            </button>
          </div>
        </div>

        {deleteError && <p className="feedback feedback-error" role="alert">{deleteError}</p>}

        <div className="detail-description">
          <h2>Description</h2>
          <p>{project.description || 'No description provided.'}</p>
        </div>

        <dl className="detail-meta">
          <div>
            <dt>Created</dt>
            <dd>{formatDate(project.createdAt)}</dd>
          </div>
          <div>
            <dt>Last updated</dt>
            <dd>{formatDate(project.updatedAt)}</dd>
          </div>
        </dl>
      </article>
    </section>
  );
}

export default ProjectDetailsPage;
