const express = require('express');
const usersRoutes = require('./routes/users');

const app = express();

app.use(express.json());
app.use('/api/v1/users', usersRoutes);

module.exports = app;
