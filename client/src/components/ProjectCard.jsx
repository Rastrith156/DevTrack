import { Link } from 'react-router-dom';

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

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function ProjectCard({ project }) {
  const statusLabel = STATUS_LABELS[project.status] || project.status;

  return (
    <article className="project-card">
      <div className="project-card-meta">
        <span className={`status-badge status-${project.status}`}>{statusLabel}</span>
        <time dateTime={project.createdAt}>{formatDate(project.createdAt)}</time>
      </div>
      <h3 className="project-card-title">
        <Link to={`/projects/${project._id}`}>{project.name}</Link>
      </h3>
      <p className="project-card-description">
        {project.description || 'No description provided.'}
      </p>
      <Link className="project-card-link" to={`/projects/${project._id}`}>
        View project <span aria-hidden="true">→</span>
      </Link>
    </article>
  );
}

export default ProjectCard;
