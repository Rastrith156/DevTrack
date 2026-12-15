import { useState } from 'react';
import { Link } from 'react-router-dom';

const PROJECT_STATUSES = [
  { value: 'active', label: 'Active' },
  { value: 'on-hold', label: 'On hold' },
  { value: 'completed', label: 'Completed' },
];

function ProjectForm({ initialProject, onSubmit, submitLabel, submitting }) {
  const [name, setName] = useState(initialProject?.name || '');
  const [description, setDescription] = useState(initialProject?.description || '');
  const [status, setStatus] = useState(initialProject?.status || 'active');
  const [validationError, setValidationError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();

    const trimmedName = name.trim();
    if (!trimmedName) {
      setValidationError('Project name is required.');
      return;
    }

    setValidationError('');
    await onSubmit({
      name: trimmedName,
      description: description.trim(),
      status,
    });
  }

  return (
    <form className="project-form" onSubmit={handleSubmit}>
      <div className="form-field">
        <label htmlFor="project-name">Project name <span aria-hidden="true">*</span></label>
        <input
          autoComplete="off"
          id="project-name"
          name="name"
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Website redesign"
          required
          value={name}
        />
      </div>

      <div className="form-field">
        <label htmlFor="project-description">Description</label>
        <textarea
          id="project-description"
          name="description"
          onChange={(event) => setDescription(event.target.value)}
          placeholder="What is this project about?"
          rows="4"
          value={description}
        />
        <span className="field-hint">A short description helps keep the project clear.</span>
      </div>

      <div className="form-field">
        <label htmlFor="project-status">Status</label>
        <select
          id="project-status"
          name="status"
          onChange={(event) => setStatus(event.target.value)}
          value={status}
        >
          {PROJECT_STATUSES.map((projectStatus) => (
            <option key={projectStatus.value} value={projectStatus.value}>
              {projectStatus.label}
            </option>
          ))}
        </select>
      </div>

      {validationError && <p className="feedback feedback-error" role="alert">{validationError}</p>}

      <div className="form-actions">
        <Link className="button button-secondary" to="/">Cancel</Link>
        <button className="button button-primary" disabled={submitting} type="submit">
          {submitting ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  );
}

export default ProjectForm;
