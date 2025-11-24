/**
 * Reference implementation for the Vogue.ai Backend
 * 
 * Dependencies: 
 * npm install express pg cors body-parser dotenv
 */

const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' })); // Increased limit for Base64 images

// Database Connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL, // e.g. postgres://user:pass@localhost:5432/vogue_db
});

// --- Auth Routes ---

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    // In production: Compare hashed password (e.g., bcrypt.compare)
    const result = await pool.query(
      'SELECT id, email, name, password_hash FROM users WHERE email = $1', 
      [email]
    );

    if (result.rows.length === 0) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];

    // Simple password check (Replace with hash check in prod)
    if (user.password_hash !== password) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }

    res.json({ id: user.id, email: user.email, name: user.name });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/auth/signup', async (req, res) => {
  const { email, password, name } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO users (email, password_hash, name) VALUES ($1, $2, $3) RETURNING id, email, name',
      [email, password, name] // In production: Hash password before saving
    );
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') { // Unique violation
        return res.status(400).json({ error: 'User already exists' });
    }
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// --- History Routes ---

app.get('/api/history/:userId', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, user_id, timestamp, original_image, analysis_json 
       FROM history_items 
       WHERE user_id = $1 
       ORDER BY timestamp DESC`,
      [req.params.userId]
    );
    
    // Map DB fields to frontend types
    const history = result.rows.map(row => ({
        id: row.id,
        userId: row.user_id,
        timestamp: parseInt(row.timestamp),
        originalImage: row.original_image,
        analysis: row.analysis_json
    }));

    res.json(history);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/history', async (req, res) => {
  const { userId, originalImage, analysis } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO history_items (user_id, timestamp, original_image, analysis_json) 
       VALUES ($1, $2, $3, $4) 
       RETURNING id`,
      [userId, Date.now(), originalImage, analysis]
    );
    
    res.json({ 
        id: result.rows[0].id, 
        userId, 
        originalImage, 
        analysis,
        timestamp: Date.now() 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// --- Feedback Routes ---

app.post('/api/feedback', async (req, res) => {
  const { historyItemId, outfitIndex, rating, comment } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO feedback (history_item_id, outfit_index, rating, comment, timestamp)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
       [historyItemId, outfitIndex, rating, comment, Date.now()]
    );
    res.json({ success: true, id: result.rows[0].id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error saving feedback' });
  }
});

// --- Dataset Export Route ---
// Exports data for Fine-Tuning (Unsloth/Alpaca format)
// Privacy: Strips User IDs and Names. Only exports input context and output recommendation + feedback.
app.get('/api/dataset/export', async (req, res) => {
  try {
    // Join history with feedback
    const query = `
      SELECT 
        h.analysis_json,
        f.outfit_index,
        f.rating,
        f.comment
      FROM history_items h
      JOIN feedback f ON h.id = f.history_item_id
    `;
    
    const result = await pool.query(query);
    
    const dataset = result.rows.map(row => {
      const analysis = row.analysis_json;
      const outfit = analysis.outfits[row.outfit_index];
      
      // Construct Instruction/Input/Output format common for LLM fine-tuning
      return {
        instruction: "You are an expert fashion stylist. Given an analysis of a clothing item, suggest a complete outfit.",
        input: `Item Analysis: ${analysis.itemAnalysis}`,
        output: `Style: ${outfit.style}\nTitle: ${outfit.title}\nDescription: ${outfit.description}\nReasoning: ${outfit.reasoning}`,
        feedback_score: row.rating === 'like' ? 1 : 0,
        feedback_comment: row.comment || ""
      };
    });

    res.json(dataset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error exporting dataset' });
  }
});

app.listen(port, () => {
  console.log(`Vogue.ai Backend running on port ${port}`);
});