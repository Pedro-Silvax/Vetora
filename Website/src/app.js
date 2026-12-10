const express = require('express');
const cors = require('cors');
const healthRoutes = require('./routes/healthRoutes');
const clienteRoutes = require('./routes/clienteRoutes');

const app = express();


// Necessário para a app quando corre no browser (expo web); a app nativa não depende de CORS
app.use(cors());
app.use(express.json());

app.use('/api/health', healthRoutes);

app.use('/api', (req, res) => {
  res.status(404).json({ message: 'Rota não encontrada' });
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ message: 'Erro interno do servidor' });
});


//TODO: Pagina de Configurações do Cliente
app.use('/api/clientes', clienteRoutes);

module.exports = app;
