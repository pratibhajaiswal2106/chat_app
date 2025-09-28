const express = require('express');
const cors = require('cors');
const path = require('path');
const mysql = require('mysql2');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from public
app.use(express.static(path.join(__dirname, 'public')));

// Default route (http://localhost:3000/)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// MySQL Connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'pratibha@2106',
  database: 'chat_app'
});

// Connect to DB
db.connect(err => {
  if (err) {
    console.error('❌ Database connection failed:', err);
    return;
  }
  console.log('✅ Connected to MySQL Database');
});

// API Routes

// 1. Fetch all messages
app.get('/messages', (req, res) => {
  db.query('SELECT * FROM messages ORDER BY timestamp ASC', (err, results) => {
    if (err) {
      console.error('Error fetching messages:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(results);
  });
});

// 2. Insert a new message
app.post('/messages', (req, res) => {
  const { username, message, is_anonymous } = req.body;
  const sql = 'INSERT INTO messages (username, message, is_anonymous) VALUES (?, ?, ?)';
  db.query(sql, [username, message, is_anonymous || 0], (err, result) => {
    if (err) {
      console.error('Error inserting message:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ id: result.insertId, username, message, is_anonymous });
  });
});

// 3. Delete all messages (permanent)
app.delete('/messages', (req, res) => {
  const sql = 'DELETE FROM messages';
  db.query(sql, (err, result) => {
    if (err) {
      console.error('Failed to delete messages:', err);
      return res.status(500).json({ error: err.message });
    }
    res.json({ success: true, affectedRows: result.affectedRows });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
