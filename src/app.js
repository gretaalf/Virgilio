const express = require('express');
const authRoutes = require('./routes/auth.routes');

const app = express();

app.use(express.json());

// Route US-01 (/auth/login)
app.use('/auth', authRoutes);

// Route US-02 (/api/v1/users/me/profile)
const usersRoutes = require('./routes/users');
app.use('/api/v1/users', usersRoutes);

module.exports = app;
