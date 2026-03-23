const express = require('express');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const router = require('./routes/route');
const db = require('./db');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Test route
app.get('/test', (req, res) => res.json({ ok: true }));

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Blog Articles API',
    version: '1.0.0',
    description: 'CRUD API pour gérer des articles (get, post, put, delete)',
  },
  servers: [
    { url: 'http://localhost:3000', description: 'Serveur local' }
  ],
};

const options = {
  swaggerDefinition,
  apis: ['./routes/*.js', './controllers/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/swagger.json', (req, res) => res.json(swaggerSpec));

app.use('/api/articles', router);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Erreur serveur' });
});

const port = process.env.PORT || 3000;

db.get('SELECT 1', (error) => {
  if (error) {
    console.error('Erreur de connexion SQLite', error);
    process.exit(1);
  }

  app.listen(port, () => {
    console.log(`Server démarré sur http://localhost:${port}`);
    console.log(`Swagger UI: http://localhost:${port}/api-docs`);
    console.log('SQLite ready');
  });
});
