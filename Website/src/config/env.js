const path = require('path');
const dotenv = require('dotenv');

// Um único .env na raiz do repositório, partilhado com o docker-compose
dotenv.config({ path: path.resolve(__dirname, '../../../.env'), quiet: true });

const requiredVars = ['MYSQL_DATABASE', 'MYSQL_USER', 'MYSQL_PASSWORD'];
const missingVars = requiredVars.filter((name) => !process.env[name]);
if (missingVars.length > 0) {
  throw new Error(`Faltam variáveis no .env: ${missingVars.join(', ')}`);
}

module.exports = {
  apiPort: Number(process.env.API_PORT) || 3000,
  db: {
    host: process.env.MYSQL_HOST || 'localhost',
    port: Number(process.env.MYSQL_PORT) || 3306,
    database: process.env.MYSQL_DATABASE,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
  },
};
