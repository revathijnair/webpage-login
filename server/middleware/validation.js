const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Normalize string input safely.
 */
function normalizeText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * Validate registration payload.
 */
function validateRegisterInput(body = {}) {
  const errors = {};
  const name = normalizeText(body.name);
  const email = normalizeText(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  const confirmPassword =
    typeof body.confirmPassword === 'string' ? body.confirmPassword : '';

  if (!name) {
    errors.name = 'Full name is required.';
  } else if (name.length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  } else if (name.length > 60) {
    errors.name = 'Name cannot exceed 60 characters.';
  }

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  } else if (password.length > 128) {
    errors.password = 'Password cannot exceed 128 characters.';
  }

  if (body.confirmPassword !== undefined) {
    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: { name, email, password },
  };
}

/**
 * Validate login payload.
 */
function validateLoginInput(body = {}) {
  const errors = {};
  const email = normalizeText(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: { email, password },
  };
}

/**
 * Validate profile update payload.
 */
function validateProfileUpdateInput(body = {}) {
  const errors = {};
  const name = normalizeText(body.name);
  const email = normalizeText(body.email).toLowerCase();
  const jobTitle = normalizeText(body.jobTitle);
  const location = normalizeText(body.location);
  const bio = normalizeText(body.bio);

  if (!name) {
    errors.name = 'Full name is required.';
  } else if (name.length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  } else if (name.length > 60) {
    errors.name = 'Name cannot exceed 60 characters.';
  }

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (jobTitle.length > 80) {
    errors.jobTitle = 'Job title cannot exceed 80 characters.';
  }

  if (location.length > 80) {
    errors.location = 'Location cannot exceed 80 characters.';
  }

  if (bio.length > 300) {
    errors.bio = 'Bio cannot exceed 300 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: { name, email, jobTitle, location, bio },
  };
}

module.exports = {
  validateRegisterInput,
  validateLoginInput,
  validateProfileUpdateInput,
};
