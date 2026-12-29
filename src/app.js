const express = require('express');

const app = express();
app.use(express.json());

// Le route US-02 (/api/v1/users/me/profile) verranno aggiunte nella fase GREEN

module.exports = app;
