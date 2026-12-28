
function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value;
}

function validateField(value, rules) {
  if (value === undefined || value === null || value === '') {
    return rules.required ? 'This field is required.' : null;
  }

  if (rules.type === 'string') {
    if (typeof value !== 'string') return 'Enter text.';
    const text = value.trim();

    if (rules.min !== undefined && text.length < rules.min) {
      return `Minimum length is ${rules.min} characters.`;
    }

    if (rules.max !== undefined && text.length > rules.max) {
      return `Maximum length is ${rules.max} characters.`;
    }

    return null;
  }

  if (rules.type === 'number' || rules.type === 'integer') {
    const number = Number(value);

    if (!Number.isFinite(number)) return 'Enter a valid number.';

    if (rules.type === 'integer' && !Number.isInteger(number)) {
      return 'Enter a whole number.';
    }

    if (rules.min !== undefined && number < rules.min) {
      return `Minimum value is ${rules.min}.`;
    }

    if (rules.max !== undefined && number > rules.max) {
      return `Maximum value is ${rules.max}.`;
    }

    return null;
  }

  if (rules.type === 'date') {
    if (typeof value !== 'string' || !isValidDate(value)) {
      return 'Enter a valid date in YYYY-MM-DD format.';
    }

    return null;
  }

  if (rules.type === 'enum') {
    if (!rules.values.includes(value)) {
      return 'Choose a valid option.';
    }

    return null;
  }

  return 'Unsupported validation type.';
}

module.exports = (schema) => (req, res, next) => {
  const errors = {};

  for (const [field, rules] of Object.entries(schema)) {
    const error = validateField((req.body || {})[field], rules);

    if (error) errors[field] = error;
  }

  if (Object.keys(errors).length === 0) {
    return next();
  }

  const error = new Error('Please check these fields.');
  error.statusCode = 400;
  error.details = errors;
  error.formView = 'clubs/form';
  error.formTitle = req.params.id ? 'Edit club' : 'New club';
  error.formHeading = req.params.id ? 'Edit club' : 'Add a club';
  error.formAction = req.params.id
    ? `/clubs/${req.params.id}`
    : '/clubs';
  error.formValues = req.params.id
    ? { ...req.body, id: req.params.id }
    : req.body;

  return next(error);
};
