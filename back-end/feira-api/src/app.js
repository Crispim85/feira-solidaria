const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const { getCorsOrigins } = require('./config/env');
const { errorHandler } = require('./utils/errors');

const usuarioRoutes = require('./routers/usuarioRoutes');
const produtoRoutes = require('./routers/produtoRoutes');
const doacaoRoutes = require('./routers/doacaoRoutes');
const mensagemRoutes = require('./routers/mensagemRoutes');
const categoriaRoutes = require('./routers/categoriaRoute');

const app = express();

const allowedOrigins = getCorsOrigins();
app.use(
  cors({
    origin: (origin, callback) => {
      // Permite ferramentas sem header Origin (curl, Insomnia, supertest) e origens configuradas
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
  })
);
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'API Feira Solidária funcionando!' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/usuarios', usuarioRoutes);
app.use('/api/produtos', produtoRoutes);
app.use('/api/doacoes', doacaoRoutes);
app.use('/api/categorias', categoriaRoutes);
app.use('/api/mensagens', mensagemRoutes);

const clientDistDir = path.join(__dirname, 'client', 'dist');
const clientIndexHtml = path.join(clientDistDir, 'index.html');
if (fs.existsSync(clientIndexHtml)) {
  app.use(express.static(clientDistDir));
  app.use((req, res, next) => {
    if (!req.path.startsWith('/api')) {
      return res.sendFile(clientIndexHtml);
    }
    return next();
  });
}

app.use((req, res) => {
  res.status(404).json({ error: 'Rota não encontrada' });
});

app.use(errorHandler);

module.exports = app;
