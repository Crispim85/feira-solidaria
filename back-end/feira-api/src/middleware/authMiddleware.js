const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../config/env');

/**
 * Middleware de autenticação JWT.
 * Espera o cabeçalho Authorization no formato: "Bearer <token>".
 */
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || typeof authHeader !== 'string') {
    return res.status(401).json({ error: 'Token não fornecido' });
  }

  const parts = authHeader.trim().split(/\s+/);
  if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer' || !parts[1]) {
    return res.status(401).json({ error: 'Formato de token inválido' });
  }

  const token = parts[1];

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (!decoded || !decoded.id) {
      return res.status(401).json({ error: 'Token inválido' });
    }
    req.userId = Number(decoded.id);
    req.user = { id: Number(decoded.id), email: decoded.email };
    return next();
  } catch {
    return res.status(401).json({ error: 'Token inválido ou expirado' });
  }
};

module.exports = { authMiddleware };