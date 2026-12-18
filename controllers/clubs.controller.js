const service = require('../services/clubs.service');

function listOptions(query) {
  return {
    q: query.q || '',
    category: query.category || '',
    sort: query.sort === undefined ? 'name' : query.sort,
    order: query.order === undefined ? 'asc' : query.order
  };
}

async function list(req, res) {
  const options = listOptions(req.query);
  const clubs = await service.list(options);

  if (req.baseUrl === '/api') return res.json(clubs);

  return res.render('clubs/list', {
    title: 'Clubs',
    clubs,
    filters: options,
    message: req.query.msg || ''
  });
}

function newForm(req, res) {
  return res.render('clubs/form', {
    title: 'New club',
    heading: 'Add a club',
    action: '/clubs',
    values: {},
    errors: {}
  });
}

async function create(req, res) {
  try {
    const club = await service.create(req.body);
    return res.redirect(303, `/clubs/${club.id}?msg=created`);
  } catch (error) {
    error.formView = 'clubs/form';
    error.formTitle = 'New club';
    error.formHeading = 'Add a club';
    error.formAction = '/clubs';
    error.formValues = req.body;
    throw error;
  }
}

function show(req, res) {
  if (req.baseUrl === '/api') return res.json(req.club);
  return res.render('clubs/show', {
    title: req.club.name,
    club: req.club,
    message: req.query.msg || ''
  });
}

function editForm(req, res) {
  return res.render('clubs/form', {
    title: 'Edit club',
    heading: 'Edit club',
    action: `/clubs/${req.club.id}`,
    values: req.club,
    errors: {}
  });
}

async function update(req, res) {
  try {
    await service.update(req.club.id, req.body);
    return res.redirect(303, `/clubs/${req.club.id}?msg=updated`);
  } catch (error) {
    error.formView = 'clubs/form';
    error.formTitle = 'Edit club';
    error.formHeading = 'Edit club';
    error.formAction = `/clubs/${req.club.id}`;
    error.formValues = { ...req.body, id: req.club.id };
    throw error;
  }
}

async function remove(req, res) {
  await service.remove(req.club.id);
  return res.redirect(303, '/clubs?msg=deleted');
}

module.exports = { list, newForm, create, show, editForm, update, remove };
