const { calculateAttendance } = require('../lib/calculator');
const { validateAttendance } = require('../lib/validate');
const { addHistory } = require('../lib/storage');

function show(req, res) {
  return res.render('calculator', {
    title: 'Attendance calculator',
    values: {},
    result: null,
    errors: {}
  });
}

async function calculate(req, res) {
  const validation = validateAttendance(req.body);

  if (!validation.ok) {
    return res.status(400).render('calculator', {
      title: 'Attendance calculator',
      values: req.body,
      result: null,
      errors: validation.errors
    });
  }

  const result = calculateAttendance(validation.values);
  await addHistory(validation.values, result);

  return res.render('calculator', {
    title: 'Attendance calculator',
    values: validation.values,
    result,
    errors: {}
  });
}

async function apiCalculate(req, res, next) {
  const validation = validateAttendance(req.query);

  if (!validation.ok) {
    const error = new Error('Please check the calculator values.');
    error.statusCode = 400;
    error.details = validation.errors;
    return next(error);
  }

  const result = calculateAttendance(validation.values);
  await addHistory(validation.values, result);

  return res.json({
    input: validation.values,
    result,
    calculatedAt: new Date().toISOString()
  });
}

module.exports = { show, calculate, apiCalculate };
