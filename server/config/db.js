import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// Create connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'tickets',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Helper to execute queries
export const query = async (sql, params) => {
  const [rows, fields] = await pool.execute(sql, params);
  return rows;
};

export default pool;
