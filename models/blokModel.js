const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./bloks.db', (err) => {
  if (err) {
    console.error('Erreur ouverture DB SQLite', err.message);
  } else {
    console.log('Connecté à SQLite DB.');
    db.run(`CREATE TABLE IF NOT EXISTS bloks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
  }
});

class Blok {
  static all(callback) {
    db.all('SELECT * FROM bloks', [], callback);
  }

  static find(id, callback) {
    db.get('SELECT * FROM bloks WHERE id = ?', [id], callback);
  }

  static create({ title, content }, callback) {
    db.run('INSERT INTO bloks (title, content) VALUES (?, ?)', [title, content], function(err) {
      if (err) return callback(err);
      callback(null, { id: this.lastID, title, content, createdAt: new Date(), updatedAt: new Date() });
    });
  }

  static update(id, { title, content }, callback) {
    db.run('UPDATE bloks SET title = ?, content = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?', [title, content, id], function(err) {
      if (err) return callback(err);
      if (this.changes === 0) return callback(new Error('Blok non trouvé'));
      callback(null, { id: parseInt(id), title, content, updatedAt: new Date() });
    });
  }

  static delete(id, callback) {
    db.run('DELETE FROM bloks WHERE id = ?', [id], function(err) {
      if (err) return callback(err);
      if (this.changes === 0) return callback(new Error('Blok non trouvé'));
      callback(null);
    });
  }
}

module.exports = Blok;
