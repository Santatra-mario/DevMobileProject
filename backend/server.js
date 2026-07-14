require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' })); // 10mb pour accepter les photos en base64

// Petit middleware de log (utile pour déboguer depuis le mobile)
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// ---------------------------------------------------------------
// GET /api/medecins  -> liste tous les médecins, ou filtre via ?search=
// ---------------------------------------------------------------
app.get('/api/medecins', async (req, res) => {
  const { search } = req.query;

  try {
    let result;
    if (search && search.trim() !== '') {
      // On recherche sur le nom (insensible à la casse) OU sur la date de naissance
      // La date peut être tapée en format YYYY-MM-DD, on la caste en texte pour comparer
      result = await pool.query(
        `SELECT * FROM medecin
         WHERE LOWER(nom) LIKE LOWER($1)
            OR CAST(daneais AS TEXT) LIKE $1
         ORDER BY idmed ASC`,
        [`%${search}%`]
      );
    } else {
      result = await pool.query('SELECT * FROM medecin ORDER BY idmed ASC');
    }
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur lors de la récupération des médecins.' });
  }
});

// ---------------------------------------------------------------
// GET /api/medecins/:id -> récupère un médecin précis
// ---------------------------------------------------------------
app.get('/api/medecins/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM medecin WHERE idmed = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Médecin non trouvé.' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur lors de la récupération du médecin.' });
  }
});

// ---------------------------------------------------------------
// POST /api/medecins -> crée un nouveau médecin
// ---------------------------------------------------------------
app.post('/api/medecins', async (req, res) => {
  const { nom, daneais, photo } = req.body;

  if (!nom || !daneais) {
    return res.status(400).json({ error: 'Les champs "nom" et "daneais" sont obligatoires.' });
  }

  try {
    const result = await pool.query(
      'INSERT INTO medecin (nom, daneais, photo) VALUES ($1, $2, $3) RETURNING *',
      [nom, daneais, photo || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur lors de la création du médecin." });
  }
});

// ---------------------------------------------------------------
// PUT /api/medecins/:id -> met à jour un médecin existant
// ---------------------------------------------------------------
app.put('/api/medecins/:id', async (req, res) => {
  const { id } = req.params;
  const { nom, daneais, photo } = req.body;

  if (!nom || !daneais) {
    return res.status(400).json({ error: 'Les champs "nom" et "daneais" sont obligatoires.' });
  }

  try {
    const result = await pool.query(
      'UPDATE medecin SET nom = $1, daneais = $2, photo = $3 WHERE idmed = $4 RETURNING *',
      [nom, daneais, photo || null, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Médecin non trouvé.' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur lors de la mise à jour du médecin." });
  }
});

// ---------------------------------------------------------------
// DELETE /api/medecins/:id -> supprime un médecin
// ---------------------------------------------------------------
app.delete('/api/medecins/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM medecin WHERE idmed = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Médecin non trouvé.' });
    }
    res.json({ message: 'Médecin supprimé avec succès.', deleted: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur lors de la suppression du médecin." });
  }
});

// Route de test
app.get('/', (req, res) => {
  res.send('API Projet 2 - Gestion des médecins ✅');
});

// Gestion des routes non trouvées
app.use((req, res) => {
  res.status(404).json({ error: 'Route non trouvée.' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Serveur démarré sur http://0.0.0.0:${PORT}`);
});
