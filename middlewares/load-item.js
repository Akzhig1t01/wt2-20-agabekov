const service = require('../services/clubs.service');

module.exports = async (req, res, next) => {
  const club = await service.findById(req.params.id);

  if (!club) {
    const error = new Error('Club not found.');
    error.statusCode = 404;
    throw error;
  }

  req.club = club;
  res.locals.club = club;
  next();
};
