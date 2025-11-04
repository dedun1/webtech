const sqlite3 = require('sqlite3').verbose();

// Create or connect to a local database file
const db = new sqlite3.Database('./database.db', (err) => {
  if (err) {
    console.error('Error connecting to the database:', err.message);
  } else {
    console.log('✅ Connected to the SQLite database.');
  }
});

// Create USER table if it doesn’t exist
db.run(`
  CREATE TABLE IF NOT EXISTS USER (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    NAME TEXT NOT NULL,
    EMAIL TEXT UNIQUE NOT NULL,
    ROLE TEXT NOT NULL,
    PASSWORD TEXT NOT NULL
  )
`, (err) => {
  if (err) {
    console.error('Error creating USER table:', err.message);
  } else {
    console.log('✅ USER table ready.');
  }
});

module.exports = { db };
