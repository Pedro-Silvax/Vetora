const mysql = require('mysql2/promise');
const { db } = require('./env');

// Pool partilhado por toda a API: reaproveita ligações em vez de abrir uma por pedido
const pool = mysql.createPool({
  host: db.host,
  port: db.port,
  database: db.database,
  user: db.user,
  password: db.password,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  // As datas ficam como texto 'YYYY-MM-DD HH:MM:SS' para não serem convertidas para UTC pelo driver
  dateStrings: true,
  // O MySQL do Docker não tem SSL configurado; sem isto o MySQL 8 recusa a autenticação.
  // Só é aceitável em rede local: em produção configura-se SSL e retira-se esta opção.
  allowPublicKeyRetrieval: true,
});

async function testConnection() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
  } finally {
    connection.release();
  }
}

module.exports = { pool, testConnection };
