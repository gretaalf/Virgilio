const express = require('express');

const authRoutes = require('./routes/auth.routes');
const usersRoutes = require('./routes/users');

const app = express();

app.use(express.json());

// Route US-01 (/auth/login)
app.use('/auth', authRoutes);

// Route US-02 (/api/v1/users/me/profile) + US-03 (/api/v1/users/me/preferences)
app.use('/api/v1/users', usersRoutes);

module.exports = app;
