// Validation utilities
export const validators = {
  required: (val) => (!val || String(val).trim() === '') ? 'This field is required.' : null,

  email: (val) => {
    if (!val) return 'Email is required.';
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(val) ? null : 'Please enter a valid email address.';
  },

  password: (val) => {
    if (!val) return 'Password is required.';
    if (val.length < 6) return 'Password must be at least 6 characters.';
    return null;
  },

  minLength: (min) => (val) => {
    if (!val) return `This field is required.`;
    if (val.trim().length < min) return `Must be at least ${min} characters.`;
    return null;
  },

  phone: (val) => {
    if (!val) return null; // optional
    const digits = val.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) return 'Enter a valid phone number.';
    return null;
  },

  confirmPassword: (original) => (val) => {
    if (!val) return 'Please confirm your password.';
    if (val !== original) return 'Passwords do not match.';
    return null;
  },

  fullName: (val) => {
    if (!val || val.trim() === '') return 'Full name is required.';
    if (val.trim().length < 2) return 'Name must be at least 2 characters.';
    return null;
  },

  positiveInt: (val) => {
    if (!val && val !== 0) return 'This field is required.';
    const n = Number(val);
    if (!Number.isInteger(n) || n < 1) return 'Must be a whole number greater than 0.';
    if (n > 9999) return 'Worker count seems too high. Please verify.';
    return null;
  },
};

// Validate a full form given schema {fieldName: validatorFn}
export function validateForm(values, schema) {
  const errors = {};
  for (const [field, validate] of Object.entries(schema)) {
    const error = validate(values[field]);
    if (error) errors[field] = error;
  }
  return errors;
}

// Format date string to readable format
export function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
}

// Format file size
export function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1048576).toFixed(1) + ' MB';
}

// Simulate API delay
export function delay(ms = 800) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Read file as data URL
export function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Truncate text
export function truncate(str, max = 80) {
  if (!str || str.length <= max) return str;
  return str.slice(0, max) + '…';
}
