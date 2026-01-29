const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const dbPath = process.env.DB_PATH || path.join(__dirname, 'app1.db');

// Middleware
app.use(cors());
app.use(express.json());

// Initialize SQLite database
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to App1 database:', dbPath);
    initializeDatabase();
  }
});

function initializeDatabase() {
  db.serialize(() => {
    // Create users table
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        email TEXT,
        department TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) console.error('Error creating table:', err);
    });

    // Insert sample data
    const sampleUsers = [
      { username: 'alice', email: 'alice@example.com', department: 'Engineering' },
      { username: 'bob', email: 'bob@example.com', department: 'Sales' },
      { username: 'charlie', email: 'charlie@example.com', department: 'Marketing' }
    ];

    sampleUsers.forEach(user => {
      db.run(
        `INSERT OR IGNORE INTO users (username, email, department) VALUES (?, ?, ?)`,
        [user.username, user.email, user.department],
        (err) => {
          if (err && err.message.includes('UNIQUE')) {
            // Already exists, skip
          } else if (err) {
            console.error('Error inserting user:', err);
          }
        }
      );
    });
  });
}

// API Endpoints

// Get user by ID (SAFE - using parameterized query)
app.get('/user', (req, res) => {
  const id = req.query.id || 1;

  // ✅ SAFE: Using parameterized query with ?
  db.get(
    `SELECT id, username, email, department, created_at FROM users WHERE id = ?`,
    [id],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: 'Database error', message: err.message });
      }
      if (!row) {
        return res.json({ error: 'User not found' });
      }
      res.json(row);
    }
  );
});

// List all users
app.get('/users', (req, res) => {
  db.all(
    `SELECT id, username, email, department, created_at FROM users ORDER BY id`,
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error', message: err.message });
      }
      res.json(rows || []);
    }
  );
});

// Search users by username (SAFE)
app.get('/search', (req, res) => {
  const query = req.query.q || '';

  // ✅ SAFE: Using parameterized query
  db.all(
    `SELECT id, username, email, department FROM users WHERE username LIKE ?`,
    [`%${query}%`],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error', message: err.message });
      }
      res.json(rows || []);
    }
  );
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'App1 is running', service: 'User Profiles' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`✅ App1 (Profiles Service) listening on port ${PORT}`);
  console.log(`📊 Database: ${dbPath}`);
  console.log(`🛡️  All endpoints use parameterized queries (SAFE)`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) console.error('Error closing database:', err);
    else console.log('Database connection closed');
    process.exit(0);
  });
});
