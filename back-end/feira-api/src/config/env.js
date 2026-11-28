const fs = require('fs');
const path = require('path');

let envLoaded = false;
let warnedDevSecret = false;

/**
 * Carrega variáveis de um arquivo .env local caso exista, sem sobrescrever
 * variáveis já definidas no ambiente do processo.
 */
function loadLocalEnv() {
  if (envLoaded) return;
  envLoaded = true;

  const envPath = path.resolve(__dirname, '..', '..', '.env');
  if (!fs.existsSync(envPath)) return;

  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;

    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadLocalEnv();

const NODE_ENV = process.env.NODE_ENV || 'development';
const PORT = Number(process.env.PORT) || 3001;

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.trim().length > 0) {
    if (NODE_ENV === 'production' && secret.trim().length < 16) {
      throw new Error('JWT_SECRET deve ter pelo menos 16 caracteres em produção.');
    }
    return secret;
  }

  if (NODE_ENV === 'production') {
    throw new Error('Variável de ambiente JWT_SECRET é obrigatória em produção.');
  }

  if (NODE_ENV === 'test') {
    return 'test-jwt-secret-feira-solidaria';
  }

  if (!warnedDevSecret) {
    warnedDevSecret = true;
    console.warn('[AVISO] JWT_SECRET não definido no .env; usando chave temporária apenas para desenvolvimento local.');
  }
  return 'dev-local-jwt-secret-feira-solidaria';
}

function getCorsOrigins() {
  const raw = process.env.CORS_ORIGIN;
  if (!raw || raw.trim() === '') {
    return ['http://localhost:5173', 'http://127.0.0.1:5173'];
  }
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

module.exports = {
  NODE_ENV,
  PORT,
  getJwtSecret,
  getCorsOrigins,
};
