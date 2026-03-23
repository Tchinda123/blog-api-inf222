const db = require('../db');

/**
 * @swagger
 * components:
 *   schemas:
 *     Article:
 *       type: object
 *       required:
 *         - titre
 *         - contenu
 *         - auteur
 *       properties:
 *         id:
 *           type: integer
 *         titre:
 *           type: string
 *         contenu:
 *           type: string
 *         auteur:
 *           type: string
 *         categorie:
 *           type: string
 *         date:
 *           type: string
 *           format: date
 *         tags:
 *           type: array
 *           items:
 *             type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

// GET /api/articles
const getAllArticles = (req, res, next) => {
  db.all('SELECT id, titre, contenu, auteur, categorie, date, tags, createdAt, updatedAt FROM articles', [], (err, rows) => {
    if (err) return next(err);
    const articles = rows.map(row => ({
      ...row,
      tags: row.tags ? JSON.parse(row.tags) : []
    }));
    res.json(articles);
  });
};

// GET /api/articles/:id
const getArticleById = (req, res, next) => {
  db.get('SELECT id, titre, contenu, auteur, categorie, date, tags, createdAt, updatedAt FROM articles WHERE id = ?', [req.params.id], (err, row) => {
    if (err) return next(err);
    if (!row) return res.status(404).json({ error: 'Article non trouvé' });
    const article = {
      ...row,
      tags: row.tags ? JSON.parse(row.tags) : []
    };
    res.json(article);
  });
};

// POST /api/articles
const createArticle = (req, res, next) => {
  const { titre, contenu, auteur, categorie = 'Général', date, tags = [] } = req.body;
  
  if (!titre || !contenu || !auteur) {
    return res.status(400).json({ error: 'titre, contenu et auteur sont obligatoires' });
  }
  
  const createdAt = new Date().toISOString();
  const tagsJson = JSON.stringify(Array.isArray(tags) ? tags : []);
  
  db.run(
    'INSERT INTO articles (titre, contenu, auteur, categorie, date, tags, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [titre, contenu, auteur, categorie, date || null, tagsJson, createdAt],
    function (err) {
      if (err) return next(err);
      db.get('SELECT id, titre, contenu, auteur, categorie, date, tags, createdAt, updatedAt FROM articles WHERE id = ?', [this.lastID], (err2, row) => {
        if (err2) return next(err2);
        const article = {
          ...row,
          tags: row.tags ? JSON.parse(row.tags) : []
        };
        res.status(201).json(article);
      });
    }
  );
};

// PUT /api/articles/:id
const updateArticle = (req, res, next) => {
  const { titre, contenu, auteur, categorie, date, tags = [] } = req.body;
  
  if (!titre || !contenu) {
    return res.status(400).json({ error: 'titre et contenu sont obligatoires' });
  }
  
  const updatedAt = new Date().toISOString();
  const tagsJson = JSON.stringify(Array.isArray(tags) ? tags : []);
  
  db.run(
    'UPDATE articles SET titre = ?, contenu = ?, auteur = ?, categorie = ?, date = ?, tags = ?, updatedAt = ? WHERE id = ?',
    [titre, contenu, auteur || null, categorie || 'Général', date || null, tagsJson, updatedAt, req.params.id],
    function (err) {
      if (err) return next(err);
      if (this.changes === 0) return res.status(404).json({ error: 'Article non trouvé' });
      
      db.get('SELECT id, titre, contenu, auteur, categorie, date, tags, createdAt, updatedAt FROM articles WHERE id = ?', [req.params.id], (err2, row) => {
        if (err2) return next(err2);
        const article = {
          ...row,
          tags: row.tags ? JSON.parse(row.tags) : []
        };
        res.json(article);
      });
    }
  );
};

// DELETE /api/articles/:id
const deleteArticle = (req, res, next) => {
  db.run('DELETE FROM articles WHERE id = ?', [req.params.id], function (err) {
    if (err) return next(err);
    if (this.changes === 0) return res.status(404).json({ error: 'Article non trouvé' });
    res.status(204).send();
  });
};

// GET /api/articles/search?query=...
const searchArticles = (req, res, next) => {
  const query = req.query.query || '';
  if (!query) {
    return res.json([]);
  }
  
  const searchTerm = `%${query}%`;
  db.all(
    'SELECT id, titre, contenu, auteur, categorie, date, tags, createdAt, updatedAt FROM articles WHERE titre LIKE ? OR contenu LIKE ? OR auteur LIKE ?',
    [searchTerm, searchTerm, searchTerm],
    (err, rows) => {
      if (err) return next(err);
      const articles = rows.map(row => ({
        ...row,
        tags: row.tags ? JSON.parse(row.tags) : []
      }));
      res.json(articles);
    }
  );
};

module.exports = { getAllArticles, getArticleById, createArticle, updateArticle, deleteArticle, searchArticles };
