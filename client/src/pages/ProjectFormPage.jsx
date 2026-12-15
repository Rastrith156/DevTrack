import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createProject, getApiErrorMessage, getProject, updateProject } from '../api/projects.js';
import ProjectForm from '../components/ProjectForm.jsx';

function ProjectFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!id) {
      return undefined;
    }

    let active = true;

    getProject(id)
      .then((response) => {
        if (active) {
          setProject(response.data);
        }
      })
      .catch((error) => {
        if (active) {
          setLoadError(getApiErrorMessage(error));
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

  async function handleSubmit(projectData) {
    setSubmitting(true);
    setSubmitError('');

    try {
      const response = isEditing
        ? await updateProject(id, projectData)
        : await createProject(projectData);

      navigate(`/projects/${response.data._id}`, {
        state: { successMessage: response.message },
      });
    } catch (error) {
      setSubmitError(getApiErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  const pageTitle = isEditing ? 'Edit project' : 'Create a project';

  return (
    <section className="form-page">
      <Link className="back-link" to={isEditing && project ? `/projects/${project._id}` : '/'}>
        <span aria-hidden="true">←</span> {isEditing ? 'Back to project' : 'Back to projects'}
      </Link>
      <div className="page-heading">
        <p className="eyebrow">{isEditing ? 'PROJECT SETTINGS' : 'NEW WORKSPACE'}</p>
        <h1 className="page-title">{pageTitle}</h1>
        <p className="page-subtitle">
          {isEditing
            ? 'Update the details and current status of this project.'
            : 'Add a few details to get your project organized.'}
        </p>
      </div>

      {loading ? (
        <div className="state-panel" role="status">Loading project…</div>
      ) : loadError ? (
        <div className="state-panel state-panel-error" role="alert">
          <h2>Project could not be loaded</h2>
          <p>{loadError}</p>
          <Link className="button button-secondary" to="/">Return to projects</Link>
        </div>
      ) : (
        <section className="form-card">
          {submitError && <p className="feedback feedback-error" role="alert">{submitError}</p>}
          <ProjectForm
            initialProject={project}
            onSubmit={handleSubmit}
            submitLabel={isEditing ? 'Save changes' : 'Create project'}
            submitting={submitting}
          />
        </section>
      )}
    </section>
  );
}

export default ProjectFormPage;
