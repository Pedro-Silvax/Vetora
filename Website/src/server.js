const app = require('./app');
const { apiPort, db } = require('./config/env');
const { testConnection } = require('./config/database');

async function start() {
  try {
    await testConnection();
    console.log(`Ligado ao MySQL em ${db.host}:${db.port}/${db.database}`);
  } catch (error) {
    console.error(`Sem ligação ao MySQL (${error.code || error.message}). O Docker está a correr?`);
    process.exit(1);
  }

  // 0.0.0.0 para o telemóvel e os ESP32 conseguirem chegar ao servidor pela rede local
  app.listen(apiPort, '0.0.0.0', () => {
    console.log(`Servidor Vetora em http://localhost:${apiPort}`);
  });
}

start();
