const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateName(value) {
  const trimmed = (value || '').trim();
  if (!trimmed) return 'Full name is required.';
  if (trimmed.length < 2) return 'Name must be at least 2 characters.';
  if (trimmed.length > 60) return 'Name cannot exceed 60 characters.';
  return '';
}

export function validateEmail(value) {
  const trimmed = (value || '').trim();
  if (!trimmed) return 'Email address is required.';
  if (!EMAIL_REGEX.test(trimmed)) return 'Enter an email address in the format you@example.com.';
  return '';
}

export function validatePassword(value, { isLogin = false } = {}) {
  if (!value) return 'Password is required.';
  if (!isLogin && value.length < 6) {
    return 'Password must be at least 6 characters.';
  }
  if (value.length > 128) {
    return 'Password cannot exceed 128 characters.';
  }
  return '';
}

export function validateConfirmPassword(confirmPassword, password) {
  if (!confirmPassword) return 'Please confirm your password.';
  if (confirmPassword !== password) return 'Passwords do not match.';
  return '';
}

export function validateProfileField(field, value) {
  const trimmed = (value || '').trim();
  if (field === 'name') return validateName(value);
  if (field === 'email') return validateEmail(value);
  if (field === 'jobTitle' && trimmed.length > 80) {
    return 'Job title cannot exceed 80 characters.';
  }
  if (field === 'location' && trimmed.length > 80) {
    return 'Location cannot exceed 80 characters.';
  }
  if (field === 'bio' && trimmed.length > 300) {
    return 'Bio cannot exceed 300 characters.';
  }
  return '';
}
