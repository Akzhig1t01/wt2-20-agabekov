const express = require('express');
const path = require('node:path');
const pagesRoutes = require('./routes/pages.routes');
const clubsRoutes = require('./routes/clubs.routes');
const apiRoutes = require('./routes/api.routes');
const calculatorRoutes = require('./routes/calculator.routes');
const historyRoutes = require('./routes/history.routes');
const logger = require('./middlewares/logger');
const notFound = require('./middlewares/not-found');
const errorHandler = require('./middlewares/error-handler');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: false, limit: '10kb' }));
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public'), { index: false }));
app.use(logger);

app.use('/', pagesRoutes);
app.use('/clubs', clubsRoutes);
app.use('/api', apiRoutes);
app.use('/', calculatorRoutes);
app.use('/', historyRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
