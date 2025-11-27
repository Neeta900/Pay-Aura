// test-db.js
const pool = require('./db');

(async () => {
  try {
    const [rows] = await pool.query('SELECT NOW() AS now');
    console.log('DB connected, server time:', rows[0].now);
    // Check tables exist
    const [tables] = await pool.query("SHOW TABLES LIKE 'users'");
    console.log('Users table found:', tables.length > 0);
    process.exit(0);
  } catch (err) {
    console.error('DB connection failed:', err.message || err);
    process.exit(1);
  }
})();
