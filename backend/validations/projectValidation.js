export const validateCreateProject = (req, res, next) => {
  const { name, description, baseUrl } = req.body;

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Project name must be at least 2 characters',
    });
  }

  if (name.trim().length > 100) {
    return res.status(400).json({
      success: false,
      message: 'Project name cannot exceed 100 characters',
    });
  }

  if (!baseUrl || typeof baseUrl !== 'string') {
    return res.status(400).json({
      success: false,
      message: 'Base URL is required',
    });
  }

  try {
    new URL(baseUrl.trim());
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: 'Base URL must be a valid URL',
    });
  }

  if (description !== undefined && description !== null) {
    if (typeof description !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Description must be a string',
      });
    }

    if (description.trim().length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Description cannot exceed 500 characters',
      });
    }
  }

  req.body.name = name.trim();
  req.body.baseUrl = baseUrl.trim();
  req.body.description = typeof description === 'string' ? description.trim() : '';

  next();
};

export const validateUpdateProject = (req, res, next) => {
  const { name, description, baseUrl } = req.body;

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Project name must be at least 2 characters',
      });
    }

    if (name.trim().length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Project name cannot exceed 100 characters',
      });
    }

    req.body.name = name.trim();
  }

  if (baseUrl !== undefined) {
    if (typeof baseUrl !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Base URL must be a string',
      });
    }

    try {
      new URL(baseUrl.trim());
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: 'Base URL must be a valid URL',
      });
    }

    req.body.baseUrl = baseUrl.trim();
  }

  if (description !== undefined) {
    if (typeof description !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Description must be a string',
      });
    }

    if (description.trim().length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Description cannot exceed 500 characters',
      });
    }

    req.body.description = description.trim();
  }

  next();
};
