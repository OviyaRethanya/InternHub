const path = require('path');
const Database = require('better-sqlite3');

// Store the SQLite database file inside the database/ folder
const dbPath = path.join(__dirname, 'internships.db');

// Open connection to SQLite database (creates the file automatically if missing)
const db = new Database(dbPath);

// Enable WAL mode for better performance and data integrity
db.pragma('journal_mode = WAL');

/**
 * Create the internships table if it does not already exist.
 */
function initializeDatabase() {
  const createTableSQL = `
    CREATE TABLE IF NOT EXISTS internships (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      company TEXT NOT NULL,
      domain TEXT NOT NULL,
      location TEXT NOT NULL,
      stipend NUMERIC NOT NULL CHECK (stipend >= 0),
      duration TEXT NOT NULL,
      description TEXT NOT NULL,
      skills TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `;

  db.exec(createTableSQL);
}

// Ensure the table exists whenever the database module is loaded
initializeDatabase();

module.exports = {
  db,
  initializeDatabase
};

