const express = require('express');
const routes = require('./routes/urlRoutes');

const app = express();

app.use(express.json());

app.get('/health', (req, res) =>
  res.json({ status: 'ok', createdBy: 'Tanmay Sood' })
);

app.use('/', routes);

// Catch-all 404
app.use((req, res) => res.status(404).json({ error: 'Not found' }));

module.exports = app;
