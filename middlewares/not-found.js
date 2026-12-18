module.exports = (req, res, next) => {
  const error = new Error('The page you are looking for does not exist.');
  error.statusCode = 404;
  next(error);
};
