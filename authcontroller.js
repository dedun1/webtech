require('dotenv').config();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { db } = require('./database.js');

// Helper to create JWT token
const signToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
};

// POST /signup
const signUp = (req, res) => {
  const name = req.body.name;
  const email = req.body.email;
  const password = req.body.password;
  const role = 'user'; // default role

  if (!name || !email || !password) {
    return res.status(400).send('Please provide name, email, and password.');
  }

  // Hash password
  bcrypt.hash(password, 10, (err, hashedPassword) => {
    if (err) {
      console.error(err);
      return res.status(500).send('Error hashing password.');
    }

    const query = `
      INSERT INTO USER (NAME, EMAIL, ROLE, PASSWORD)
      VALUES ('${name}', '${email}', '${role}', '${hashedPassword}')
    `;

    db.run(query, function (err) {
      if (err) {
        console.error(err.message);
        if (err.message.includes('UNIQUE constraint')) {
          return res.status(400).send('Email already exists.');
        }
        return res.status(500).send('Database error.');
      }

      const token = signToken(this.lastID, role);
      res.status(201).json({
        message: 'Registration successful',
        token,
        user: { id: this.lastID, name, email, role }
      });
    });
  });
};

// POST /login
const login = (req, res) => {
  const email = req.body.email;
  const password = req.body.password;

  if (!email || !password) {
    return res.status(400).send('Please provide email and password.');
  }

  const query = `SELECT * FROM USER WHERE EMAIL='${email}'`;

  db.get(query, (err, row) => {
    if (err) {
      console.error(err);
      return res.status(500).send('Database error');
    }

    if (!row) {
      return res.status(401).send('Invalid credentials');
    }

    bcrypt.compare(password, row.PASSWORD, (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).send('Error verifying password.');
      }

      if (!result) {
        return res.status(401).send('Invalid credentials');
      }

      const token = signToken(row.ID, row.ROLE);
      res.status(200).json({
        message: 'Login successful',
        token,
        user: { id: row.ID, name: row.NAME, email: row.EMAIL, role: row.ROLE }
      });
    });
  });
};

module.exports = { signUp, login };