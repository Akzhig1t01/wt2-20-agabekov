module.exports = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  const dbErrors = {
    '23505': [409, 'A record with this value already exists.'],
    '23503': [err.referencedDelete ? 409 : 400, err.referencedDelete
      ? 'This record has related memberships and cannot be deleted.' : 'Referenced record does not exist.'],
    '23514': [400, 'The values violate a database constraint.'],
    '22P02': [400, 'Invalid identifier or value.']
  };
  const mapped = dbErrors[err.code];
  if (mapped) console.error('Database error:', err.code, err.message);
  const status = mapped ? mapped[0] : Number(err.statusCode || err.status || 500);
  const code = [400, 404, 409, 413, 502, 504].includes(status) ? status : 500;
  const message = mapped ? mapped[1] : err.message;
  const isApi = req.originalUrl.startsWith('/api/');

  if (code === 500) console.error(err.stack || err);

  if (isApi) {
    const body = {
      error: code === 404 ? 'NotFound' : code === 400 ? 'ValidationError' : code === 409 ? 'Conflict' : code === 413 ? 'PayloadTooLarge' : code === 502 ? 'BadGateway' : code === 504 ? 'GatewayTimeout' : 'InternalServerError',
      message: code === 500 ? 'Something went wrong. Please try again later.' : message
    };
    if (err.details) body.details = err.details;
    return res.status(code).json(body);
  }

  if (err.formView && code !== 500) {
    return res.status(code).render(err.formView, {
      title: err.formTitle || 'Check the form',
      heading: err.formHeading || 'Check the form',
      action: err.formAction || '/clubs',
      values: err.formValues || {},
      errors: err.details || { form: message }
    });
  }

  return res.status(code).render('error', {
    title: code === 404 ? 'Page not found' : 'Something went wrong',
    status: code,
    message: code === 500 ? 'Something went wrong. Please try again later.' : message
  });
};
