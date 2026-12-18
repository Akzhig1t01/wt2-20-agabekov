module.exports = (err, req, res, next) => {
  const status = Number(err.statusCode || err.status || 500);
  const code = [400, 404, 409, 413].includes(status) ? status : 500;
  const isApi = req.originalUrl.startsWith('/api/');

  if (code === 500) console.error(err.stack || err);

  if (isApi) {
    const body = {
      error: code === 404 ? 'NotFound' : code === 400 ? 'ValidationError' : code === 409 ? 'Conflict' : code === 413 ? 'PayloadTooLarge' : 'InternalServerError',
      message: code === 500 ? 'Something went wrong. Please try again later.' : err.message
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
      errors: err.details || { form: err.message }
    });
  }

  return res.status(code).render('error', {
    title: code === 404 ? 'Page not found' : 'Something went wrong',
    status: code,
    message: code === 500 ? 'Something went wrong. Please try again later.' : err.message
  });
};
