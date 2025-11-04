require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const { signUp, login } = require('./authController');

const app = express();
app.use(bodyParser.json());

// Routes
app.post('/signup', signUp);
app.post('/login', login);

// Start server
app.listen(3000, () => {
  console.log('🚀 Server running on http://localhost:3000');
});
