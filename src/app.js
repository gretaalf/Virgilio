const express = require('express');

const app = express();
app.use(express.json());

// Route US-02 (/api/v1/users/me/profile)
const usersRoutes = require('./routes/users');
app.use('/api/v1/users', usersRoutes);

module.exports = app;
