const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Erreur d\'ouverture de la base SQLite', err);
    process.exit(1);
  }
});

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titre TEXT NOT NULL,
      contenu TEXT NOT NULL,
      auteur TEXT,
      categorie TEXT DEFAULT 'Général',
      date TEXT,
      tags TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT
    )
  `);
});

module.exports = db;
