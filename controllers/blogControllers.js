const db = require('../db');

/**
 * @swagger
 * components:
 *   schemas:
 *     Blok:
 *       type: object
 *       required:
 *         - id
 *         - title
 *         - content
 *       properties:
 *         id:
 *           type: integer
 *           description: Identifiant unique du blok
 *         title:
 *           type: string
 *           description: Titre du blok
 *         content:
 *           type: string
 *           description: Contenu du blok
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *       example:
 *         id: 1
 *         title: "Premier blok"
 *         content: "Récit du premier blok"
 *     BlokInput:
 *       type: object
 *       required:
 *         - title
 *         - content
 *       properties:
 *         title:
 *           type: string
 *         content:
 *           type: string
 */

const getAllBloks = (req, res, next) => {
  db.all('SELECT id, title, content, createdAt, updatedAt FROM bloks', [], (err, rows) => {
    if (err) return next(err);
    res.json(rows);
  });
};

const getBlokById = (req, res, next) => {
  db.get('SELECT id, title, content, createdAt, updatedAt FROM bloks WHERE id = ?', [req.params.id], (err, row) => {
    if (err) return next(err);
    if (!row) return res.status(404).json({ error: 'Blok non trouvé' });
    res.json(row);
  });
};

const createBlok = (req, res, next) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: 'title et content sont requis' });
  }
  const createdAt = new Date().toISOString();
  db.run(
    'INSERT INTO bloks (title, content, createdAt) VALUES (?, ?, ?)',
    [title, content, createdAt],
    function (err) {
      if (err) return next(err);
      db.get('SELECT id, title, content, createdAt, updatedAt FROM bloks WHERE id = ?', [this.lastID], (err2, row) => {
        if (err2) return next(err2);
        res.status(201).json(row);
      });
    }
  );
};

const updateBlok = (req, res, next) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: 'title et content sont requis' });
  }
  const updatedAt = new Date().toISOString();
  db.run(
    'UPDATE bloks SET title = ?, content = ?, updatedAt = ? WHERE id = ?',
    [title, content, updatedAt, req.params.id],
    function (err) {
      if (err) return next(err);
      if (this.changes === 0) return res.status(404).json({ error: 'Blok non trouvé' });
      db.get('SELECT id, title, content, createdAt, updatedAt FROM bloks WHERE id = ?', [req.params.id], (err2, row) => {
        if (err2) return next(err2);
        res.json(row);
      });
    }
  );
};

const deleteBlok = (req, res, next) => {
  db.run('DELETE FROM bloks WHERE id = ?', [req.params.id], function (err) {
    if (err) return next(err);
    if (this.changes === 0) return res.status(404).json({ error: 'Blok non trouvé' });
    res.status(204).send();
  });
};

module.exports = { getAllBloks, getBlokById, createBlok, updateBlok, deleteBlok };

