const mysql = require('mysql2');

const pool = mysql.createPool({
  host: 'localhost',
  user: 'ezra',
  password: '12345',
  database: 'moodtune',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

console.log('✅ MySQL connection pool created');

module.exports = pool;
