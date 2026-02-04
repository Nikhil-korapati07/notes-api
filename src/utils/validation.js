// Helper functions for validation

function safeTrim(value) {
  if (typeof value === 'string') {
    return value.trim();
  }
  return value;
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isNil(value) {
  return value === null || value === undefined;
}

function ensureNonEmptyString(value, errorFactory) {
  const trimmed = safeTrim(value);
  if (!isNonEmptyString(trimmed)) {
    throw errorFactory();
  }
  return trimmed;
}

module.exports = {
  safeTrim,
  isNonEmptyString,
  isNil,
  ensureNonEmptyString
};

