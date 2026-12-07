const path = require('path');
const Database = require('better-sqlite3');

// Store the SQLite database file inside the database/ folder
const dbPath = path.join(__dirname, 'internships.db');

// Open connection to SQLite database (creates the file automatically if missing)
const db = new Database(dbPath);

// Enable WAL mode for better performance and data integrity
db.pragma('journal_mode = WAL');
// Enforce foreign key constraints (e.g. applications -> internships)
db.pragma('foreign_keys = ON');

/**
 * Create the internships and applications tables if they do not already exist.
 */
function initializeDatabase() {
  const createInternshipsTableSQL = `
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

  const createApplicationsTableSQL = `
    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      internship_id INTEGER NOT NULL,
      applicant_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      education TEXT NOT NULL,
      skills TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (internship_id) REFERENCES internships(id) ON DELETE CASCADE
    )
  `;

  db.exec(createInternshipsTableSQL);
  db.exec(createApplicationsTableSQL);
}

// Ensure the tables exist whenever the database module is loaded
initializeDatabase();

module.exports = {
  db,
  initializeDatabase
};
