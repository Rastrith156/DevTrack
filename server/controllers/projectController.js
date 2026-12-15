import Project from '../models/Project.js';

const STATUS_CODES = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  SERVER_ERROR: 500,
};

const isInvalidObjectId = (value) => {
  const OBJECT_ID_LENGTH = 24;

  return (
    typeof value !== 'string' ||
    value.length !== OBJECT_ID_LENGTH ||
    !/^[0-9a-fA-F]+$/.test(value)
  );
};

const isMongooseValidationError = (error) => error?.name === 'ValidationError';

const isCastError = (error) => error?.name === 'CastError';

const ALLOWED_PROJECT_FIELDS = new Set(['name', 'description', 'status']);
const ALLOWED_PROJECT_STATUSES = new Set(['active', 'on-hold', 'completed']);

const extractProjectFields = (body, { partial = false } = {}) => {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Project data must be a JSON object.' };
  }

  const unknownKeys = Object.keys(body).filter(
    (key) =>
      key.startsWith('$') ||
      key.includes('.') ||
      !ALLOWED_PROJECT_FIELDS.has(key),
  );

  if (unknownKeys.length > 0) {
    return { error: `Unknown project fields: ${unknownKeys.join(', ')}.` };
  }

  const fields = {};

  for (const key of Object.keys(body)) {
    if (typeof body[key] !== 'string') {
      return { error: `${key} must be a string.` };
    }

    fields[key] = body[key].trim();

    if (key === 'name' && !fields.name) {
      return { error: 'Project name cannot be empty.' };
    }

    if (key === 'status' && !ALLOWED_PROJECT_STATUSES.has(fields.status)) {
      return { error: 'Status must be one of: active, on-hold, completed.' };
    }
  }

  if (!partial && !Object.prototype.hasOwnProperty.call(fields, 'name')) {
    return { error: 'Project name is required.' };
  }

  if (partial && Object.keys(fields).length === 0) {
    return { error: 'At least one project field is required.' };
  }

  return { fields };
};

const sendErrorResponse = (res, statusCode, message) => {
  res.status(statusCode).json({ success: false, message });
};

export async function createProject(req, res) {
  try {
    const { fields, error } = extractProjectFields(req.body);

    if (error) {
      sendErrorResponse(res, STATUS_CODES.BAD_REQUEST, error);
      return;
    }

    const project = await Project.create(fields);

    res.status(STATUS_CODES.CREATED).json({
      success: true,
      message: 'Project created successfully.',
      data: project,
    });
  } catch (error) {
    if (isMongooseValidationError(error)) {
      const firstIssue = Object.values(error.errors)[0]?.message || 'Invalid project data.';

      sendErrorResponse(res, STATUS_CODES.BAD_REQUEST, firstIssue);
      return;
    }

    console.error('createProject failed:', error);
    sendErrorResponse(
      res,
      STATUS_CODES.SERVER_ERROR,
      'Failed to create the project. Please try again later.',
    );
  }
}

export async function getProjects(_req, res) {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });

    res.status(STATUS_CODES.OK).json({
      success: true,
      message: 'Projects retrieved successfully.',
      data: projects,
    });
  } catch (error) {
    console.error('getProjects failed:', error);
    sendErrorResponse(
      res,
      STATUS_CODES.SERVER_ERROR,
      'Failed to retrieve the projects. Please try again later.',
    );
  }
}

export async function getProjectById(req, res) {
  const { id } = req.params;

  if (isInvalidObjectId(id)) {
    sendErrorResponse(
      res,
      STATUS_CODES.BAD_REQUEST,
      'Invalid project ID format. A MongoDB ObjectId must be 24 hexadecimal characters.',
    );
    return;
  }

  try {
    const project = await Project.findById(id);

    if (!project) {
      sendErrorResponse(res, STATUS_CODES.NOT_FOUND, 'Project not found.');
      return;
    }

    res.status(STATUS_CODES.OK).json({
      success: true,
      message: 'Project retrieved successfully.',
      data: project,
    });
  } catch (error) {
    console.error('getProjectById failed:', error);
    sendErrorResponse(
      res,
      STATUS_CODES.SERVER_ERROR,
      'Failed to retrieve the project. Please try again later.',
    );
  }
}

export async function updateProject(req, res) {
  const { id } = req.params;

  if (isInvalidObjectId(id)) {
    sendErrorResponse(
      res,
      STATUS_CODES.BAD_REQUEST,
      'Invalid project ID format. A MongoDB ObjectId must be 24 hexadecimal characters.',
    );
    return;
  }

  const { fields, error } = extractProjectFields(req.body, { partial: true });

  if (error) {
    sendErrorResponse(res, STATUS_CODES.BAD_REQUEST, error);
    return;
  }

  try {
    const project = await Project.findByIdAndUpdate(
      id,
      { $set: fields },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!project) {
      sendErrorResponse(res, STATUS_CODES.NOT_FOUND, 'Project not found.');
      return;
    }

    res.status(STATUS_CODES.OK).json({
      success: true,
      message: 'Project updated successfully.',
      data: project,
    });
  } catch (error) {
    if (isMongooseValidationError(error) || isCastError(error)) {
      const firstIssue =
        error?.errors && Object.values(error.errors)[0]?.message
          ? Object.values(error.errors)[0].message
          : error?.message ||
            'Invalid project data.';

      sendErrorResponse(res, STATUS_CODES.BAD_REQUEST, firstIssue);
      return;
    }

    console.error('updateProject failed:', error);
    sendErrorResponse(
      res,
      STATUS_CODES.SERVER_ERROR,
      'Failed to update the project. Please try again later.',
    );
  }
}

export async function deleteProject(req, res) {
  const { id } = req.params;

  if (isInvalidObjectId(id)) {
    sendErrorResponse(
      res,
      STATUS_CODES.BAD_REQUEST,
      'Invalid project ID format. A MongoDB ObjectId must be 24 hexadecimal characters.',
    );
    return;
  }

  try {
    const project = await Project.findByIdAndDelete(id);

    if (!project) {
      sendErrorResponse(res, STATUS_CODES.NOT_FOUND, 'Project not found.');
      return;
    }

    res.status(STATUS_CODES.OK).json({
      success: true,
      message: 'Project deleted successfully.',
      data: project,
    });
  } catch (error) {
    console.error('deleteProject failed:', error);
    sendErrorResponse(
      res,
      STATUS_CODES.SERVER_ERROR,
      'Failed to delete the project. Please try again later.',
    );
  }
}
