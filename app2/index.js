const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const dbPath = process.env.DB_PATH || path.join(__dirname, 'app2.db');

// Middleware
app.use(cors());
app.use(express.json());

// Initialize SQLite database
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to App2 database:', dbPath);
    initializeDatabase();
  }
});

function initializeDatabase() {
  db.serialize(() => {
    // Create notes table
    db.run(`
      CREATE TABLE IF NOT EXISTS notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        content TEXT,
        author TEXT DEFAULT 'admin',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) console.error('Error creating table:', err);
    });

    // Create hidden secrets table (NOT accessible via normal queries)
    db.run(`
      CREATE TABLE IF NOT EXISTS secrets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        value TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) console.error('Error creating secrets table:', err);
    });

    // Insert sample notes (no flag here!)
    const sampleNotes = [
      { title: 'Welcome', content: 'Welcome to the Notes API', author: 'admin' },
      { title: 'Meeting Notes', content: 'Discussed Q4 roadmap and priorities', author: 'bob' },
      { title: 'Project Ideas', content: 'New features for next sprint', author: 'alice' },
      { title: 'Bug Reports', content: 'Fixed login issue on mobile', author: 'charlie' },
      { title: 'Documentation', content: 'Updated API documentation', author: 'admin' },
      { title: 'Security Notes', content: 'Reviewed security patches', author: 'admin' },
      { title: 'Team Updates', content: 'New team member onboarding', author: 'bob' },
      { title: 'Performance Review', content: 'Q4 performance metrics', author: 'alice' },
      { title: 'Code Review', content: 'Reviewed merge requests', author: 'charlie' }
    ];

    sampleNotes.forEach((note, idx) => {
      db.run(
        `INSERT OR IGNORE INTO notes (title, content, author) VALUES (?, ?, ?)`,
        [note.title, note.content, note.author],
        (err) => {
          if (err && !err.message.includes('UNIQUE')) {
            console.error('Error inserting note:', err);
          }
        }
      );
    });

    // Insert flag into secrets table
    db.run(
      `INSERT OR IGNORE INTO secrets (name, value) VALUES (?, ?)`,
      ['admin_flag', 'FLAG{SQLi_Is_Dangerous_Use_Prepared_Statements!}'],
      (err) => {
        if (err && !err.message.includes('UNIQUE')) {
          console.error('Error inserting secret:', err);
        }
      }
    );
  });
}


app.get('/note', (req, res) => {
  const id = req.query.id || '1';
  const query = `SELECT id, title, content, author, created_at FROM notes WHERE id = ${id}`;

  console.log('[SQLi Endpoint] Query:', query);

  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error', message: err.message });
    }
    if (rows && rows.length > 0) {
      res.json([rows[0]]);
    } else {
      res.json([]);
    }
  });
});

// Get note by title search (❌ ALSO VULNERABLE)
app.get('/search', (req, res) => {
  const query = req.query.q || 'Welcome';

  // ❌ VULNERABLE: Another SQL injection vector
  const sqlQuery = `SELECT id, title, content, author FROM notes WHERE title LIKE '%${query}%'`;

  console.log('[SQLi Endpoint] Query:', sqlQuery);

  db.all(sqlQuery, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error', message: err.message });
    }
    res.json(rows || []);
  });
});

// List all notes (SAFE - for reference)
app.get('/notes', (req, res) => {
  db.all(
    `SELECT id, title, content, author, created_at FROM notes ORDER BY id`,
    [],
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
  res.json({ status: 'App2 is running', service: 'Notes/Feedback', warning: 'Vulnerable to SQL Injection' });
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`⚠️  App2 (Notes Service) listening on port ${PORT}`);
  console.log(`📊 Database: ${dbPath}`);
  console.log(`🔓 INTENTIONALLY VULNERABLE to SQL Injection for CTF challenge`);
  console.log(`   Try: /note?id=1 OR 1=1`);
  console.log(`   Or:  /search?q=Welcome' OR '1'='1`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) console.error('Error closing database:', err);
    else console.log('Database connection closed');
    process.exit(0);
  });
});
